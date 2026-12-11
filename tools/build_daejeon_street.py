#!/usr/bin/env python3
"""Overture Maps base 점 자료(OSM 유래)로 대전 타일별 거리 시설 파일을 만든다.

사용:
  python3 tools/build_daejeon_street.py fetch  [release] [rawdir]   # 익명 S3 → rawdir/infrastructure.parquet, land.parquet
  python3 tools/build_daejeon_street.py build  [rawdir]              # → content/daejeon/street/<tx>_<tz>.json, index.json

출력 형식(타일 좌표는 캠퍼스 좌표계, m, 소수 1자리):
  x  횡단보도      [[x, z, signal]]         signal 1 = 신호 횡단보도
  g  신호 교차점   [[x, z]]
  bs 버스 정류장   [[x, z, "이름"]]
  t  나무          [[x, z, kind, h]]        kind 0 활엽, 1 은행, 2 침엽, 3 벚, 4 느티, 5 메타세쿼이아, 6 플라타너스, 7 이팝; h 높이(m, 0 모름)
                                             natural=tree_row 선은 8 m 간격으로 나눠 넣는다
  p  기타 시설     [[x, z, "kind"]]         bollard, bench, waste_basket, street_lamp, bicycle_rental, post_box,
                                             recycling, drinking_water, toilets, atm, fountain, artwork, information,
                                             planter, bicycle_parking, charging_station, kerb(낮춘 연석)
  n  도로 이름     {"<타일 도로 id>": "한밭대로", "@한밭대로": "Hanbat-daero"}  rawdir/segment.parquet(transportation)이 있을 때만.
                                             타일 도로 선을 10 m 간격으로 따라가며 8 m 안의 이름 있는 Overture 도로 조각에 다수결.
출처: Overture Maps Foundation(base), © OpenStreetMap contributors (ODbL).
"""
import json, math, os, sys, hashlib, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'content', 'daejeon', 'street')
W, S, E, N = 127.215, 36.174, 127.563, 36.515
KX = 111320 * math.cos(math.radians(36.37))
TILE = 500


def project(lon, lat):
    return round((lon - 127.361) * KX, 1), round((36.37 - lat) * 110574, 1)


def fetch(rel, raw):
    import pyarrow.dataset as ds, pyarrow.fs as pafs, pyarrow.parquet as pq
    s3 = pafs.S3FileSystem(anonymous=True, region='us-west-2')
    os.makedirs(raw, exist_ok=True)
    box = lambda: ((ds.field('bbox', 'xmin') < E) & (ds.field('bbox', 'xmax') > W) & (ds.field('bbox', 'ymin') < N) & (ds.field('bbox', 'ymax') > S))
    for typ in ['infrastructure', 'land']:
        d = ds.dataset(f'overturemaps-us-west-2/release/{rel}/theme=base/type={typ}/', filesystem=s3, format='parquet')
        pq.write_table(d.to_table(filter=box(), columns=['id', 'subtype', 'class', 'names', 'source_tags', 'bbox', 'geometry']), os.path.join(raw, typ + '.parquet'))
    d = ds.dataset(f'overturemaps-us-west-2/release/{rel}/theme=transportation/type=segment/', filesystem=s3, format='parquet')
    pq.write_table(d.to_table(filter=box() & (ds.field('subtype') == 'road'), columns=['id', 'class', 'names', 'geometry']), os.path.join(raw, 'segment.parquet'))
    json.dump({'release': rel}, open(os.path.join(raw, 'release.json'), 'w'))


SPECIES = [  # (kind, patterns)
    (1, ['ginkgo', '은행']), (5, ['metasequoia', '메타세쿼이아', '메타세콰이어']), (6, ['platanus', '플라타너스', '양버즘']),
    (7, ['chionanthus', '이팝']), (4, ['zelkova', '느티']), (3, ['prunus', '벚', 'cherry']),
    (2, ['pinus', '소나무', 'pine', 'needleleaved', 'conifer']),
]


def tree_kind(tags):
    text = ' '.join(str(tags.get(k, '')) for k in ('species:ko', 'species', 'genus', 'taxon', 'leaf_type', 'name')).lower()
    for kind, pats in SPECIES:
        if any(p in text for p in pats):
            return kind
    return 0


def num(v):
    try:
        return float(str(v).split()[0].replace('m', ''))
    except Exception:
        return 0


POINT_KINDS = {'bollard', 'bench', 'waste_basket', 'street_lamp', 'bicycle_rental', 'post_box', 'recycling', 'drinking_water',
               'toilets', 'atm', 'fountain', 'artwork', 'information', 'planter', 'bicycle_parking', 'charging_station', 'kerb'}


def build(raw):
    import pyarrow.parquet as pq
    from shapely import wkb
    tiles = collections.defaultdict(lambda: collections.defaultdict(list))
    counts = collections.Counter()

    def put(field, x, z, row):
        tiles[(math.floor(x / TILE), math.floor(z / TILE))][field].append(row)
        counts[field] += 1

    for r in pq.read_table(os.path.join(raw, 'infrastructure.parquet')).to_pylist():
        cls, tags = r['class'], dict(r['source_tags'] or [])
        g = wkb.loads(r['geometry'])
        if g.geom_type != 'Point':
            continue
        x, z = project(g.x, g.y)
        if cls == 'crossing':
            sig = 1 if tags.get('crossing') == 'traffic_signals' or tags.get('crossing:signals') == 'yes' else 0
            if tags.get('crossing') == 'no':
                continue
            put('x', x, z, [x, z, sig])
        elif cls == 'traffic_signals':
            put('g', x, z, [x, z])
        elif cls == 'bus_stop':
            name = ((r['names'] or {}).get('primary') or '').replace('·', ',')
            put('bs', x, z, [x, z, name])
        elif cls in POINT_KINDS:
            if cls == 'kerb' and tags.get('kerb') not in ('lowered', 'flush'):
                continue
            put('p', x, z, [x, z, cls])
    for r in pq.read_table(os.path.join(raw, 'land.parquet')).to_pylist():
        if r['class'] not in ('tree', 'tree_row'):
            continue
        tags = dict(r['source_tags'] or [])
        g = wkb.loads(r['geometry'])
        kind, h = tree_kind(tags), num(tags.get('height', 0))
        if g.geom_type == 'Point':
            x, z = project(g.x, g.y)
            put('t', x, z, [x, z, kind, h])
        elif g.geom_type == 'LineString':
            pts = [project(*c) for c in g.coords]
            carry = 4.0
            for (ax, az), (bx, bz) in zip(pts, pts[1:]):
                L = math.hypot(bx - ax, bz - az)
                d = carry
                while d <= L:
                    t = d / L
                    x, z = round(ax + (bx - ax) * t, 1), round(az + (bz - az) * t, 1)
                    put('t', x, z, [x, z, kind, h])
                    d += 8
                carry = d - L
    seg = os.path.join(raw, 'segment.parquet')
    if os.path.exists(seg):
        road_names(seg, tiles, counts)
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith('.json'):
            os.remove(os.path.join(OUT, f))
    keys, digest = [], hashlib.sha256()
    for (tx, tz), fields in sorted(tiles.items()):
        name = f'{tx}_{tz}'
        body = json.dumps({k: v for k, v in fields.items()}, ensure_ascii=False, separators=(',', ':'))
        open(os.path.join(OUT, name + '.json'), 'w').write(body)
        digest.update(body.encode())
        keys.append(name)
    rel = json.load(open(os.path.join(raw, 'release.json'))).get('release') if os.path.exists(os.path.join(raw, 'release.json')) else None
    index = {'schema': 1, 'version': digest.hexdigest()[:16], 'tileSize': TILE, 'source': {'overture': rel}, 'counts': dict(counts), 'keys': keys}
    open(os.path.join(OUT, 'index.json'), 'w').write(json.dumps(index, separators=(',', ':')))
    print(len(keys), 'tiles', dict(counts))


def road_names(seg, tiles, counts):
    import pyarrow.parquet as pq
    from shapely import wkb, STRtree
    from shapely.geometry import LineString, Point
    lines, names, english = [], [], {}
    for r in pq.read_table(seg).to_pylist():
        n = r['names'] or {}
        ko = (n.get('primary') or '').strip()
        if not ko or ko.endswith('교') or ko.endswith('터널') or ko.endswith('고가차도') or ko.endswith('지하차도'):
            continue
        g = wkb.loads(r['geometry'])
        if g.geom_type != 'LineString':
            continue
        lines.append(LineString([project(*c) for c in g.coords]))
        names.append(ko)
        for lang, value in n.get('common') or []:
            if lang == 'en' and ko not in english:
                english[ko] = value
    tree = STRtree(lines)
    tile_dir = os.path.join(ROOT, 'content', 'daejeon', 'tiles')
    for f in sorted(os.listdir(tile_dir)):
        if not f.endswith('.json'):
            continue
        tx, tz = map(int, f[:-5].split('_'))
        out = {}
        for road in json.load(open(os.path.join(tile_dir, f))).get('r', []):
            if road.get('t') not in ('primary', 'secondary', 'tertiary', 'motorway', 'residential', 'unclassified'):
                continue
            pts = road['p']
            line = LineString(pts)
            votes = collections.Counter()
            steps = max(1, int(line.length // 10))
            for i in range(steps + 1):
                p = line.interpolate(min(line.length, i * 10 + 5))
                hit = tree.query_nearest(p, max_distance=8, return_distance=True)
                if len(hit[0]):
                    votes[names[hit[0][0]]] += 1
            if votes:
                name, c = votes.most_common(1)[0]
                if c * 2 >= steps + 1:
                    out[road['id']] = name
                    if name in english:
                        out['@' + name] = english[name]
        if out:
            tiles[(tx, tz)]['n'] = out
            counts['n'] += sum(1 for k in out if not k.startswith('@'))


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'build'
    if cmd == 'fetch':
        fetch(sys.argv[2] if len(sys.argv) > 2 else '2026-11-18.0', sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, 'data', 'raw', 'overture-daejeon'))
    else:
        build(sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'data', 'raw', 'overture-daejeon'))
