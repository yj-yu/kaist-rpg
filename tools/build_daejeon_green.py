#!/usr/bin/env python3
"""Overture Maps base 면 자료(토지이용, 녹지, 물, 주차장)로 대전 타일별 바닥, 녹지 파일을 만든다.

사용:
  python3 tools/build_daejeon_green.py fetch [release] [rawdir]   # 익명 S3 → rawdir/land_use, water, roadnames.parquet
  python3 tools/build_daejeon_green.py build [rawdir]             # → content/daejeon/green/<tx>_<tz>.json, index.json

거리 시설 원자료(infrastructure.parquet의 주차장 면, land.parquet의 숲, 풀밭)는
tools/build_daejeon_street.py fetch가 받은 폴더(STREET_RAW, 기본 data/raw/overture-daejeon)에서 읽는다.

출력 형식(캠퍼스 좌표계, m, 소수 1자리):
  a   면   [[cls, ang, [x,z,x,z,...], [구멍 고리]...]]   우선순위가 낮은 것(넓은 단지)부터, 위에 그릴 것이 뒤에.
          cls는 index.json의 classes 순서. ang은 주차장, 경작지 줄 방향(도, 정수).
  f   숲 칸 ESA WorldCover 나무 덮개(10) 중 지도 면이 없는 25 m 칸. 20x20 칸 비트를 16진수 문자열(행 우선, 북쪽부터).
  rs  가로수 수종 길 [[kind, x,z,x,z,...]]  이름 붙은 간선 도로 중심선(이름별 수종, 조사 근거는 아래 SPECIES_BY_ROAD).
  index.json의 species(도로 이름 → 수종)와 northGinkgo(이름 → 이 z보다 북쪽은 은행)는 street 층의 도로 이름 n이 있을 때 쓴다.
출처: Overture Maps Foundation(base, transportation), © OpenStreetMap contributors (ODbL), ESA WorldCover 2021 (CC BY 4.0).
"""
import json, math, os, sys, hashlib, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'content', 'daejeon', 'green')
W, S, E, N = 127.215, 36.174, 127.563, 36.515
KX = 111320 * math.cos(math.radians(36.37))
TILE = 500
CELL = 25

CLASSES = ['apartments', 'residential', 'campus', 'industrial', 'school', 'park', 'cemetery', 'farmland', 'wood',
           'scrub', 'grass', 'garden', 'golf', 'construction', 'sand', 'water', 'plaza', 'parking', 'playground',
           'turf', 'dirt', 'court', 'clay', 'track', 'railway']
C = {name: i for i, name in enumerate(CLASSES)}

# 가로수 수종 kind(build_daejeon_street.py와 같음): 0 활엽, 1 은행, 2 침엽, 3 벚, 4 느티, 5 메타세쿼이아, 6 플라타너스, 7 이팝.
# 근거: 대전 가로수 연구(대전역, 충남대, 대덕연구단지 도로의 은행나무와 양버즘나무, koreascience JAKO201107764315281),
# 둔산 택지 가로수 메타세쿼이아와 양버즘나무(JAKO201821142176775), 유성 온천로 이팝나무 터널(다음 기사),
# 대전천, 유등천, 갑천 천변 벚꽃길. 그 밖의 도로는 같은 이름의 도로가 같은 수종을 갖도록 이름에서 정한다(추정).
SPECIES_BY_ROAD = {
    '대덕대로': 5, '둔산대로': 5, '둔산로': 6, '둔산남로': 6, '둔산북로': 6, '둔산중로': 6, '한밭대로': 6,
    '청사로': 7, '시청대로': 7, '계룡로': 1, '중앙로': 1, '대전로': 6, '대학로': 1, '온천로': 7, '온천북로': 7,
    '온천동로': 7, '유성대로': 7, '엑스포로': 3, '동서대로': 1, '계백로': 6, '대종로': 1, '계족로': 3,
    '한누리대로': 4, '유등로': 3, '대전천북로': 3, '대전천남로': 3, '대전천서로': 3, '대전천동로': 3,
    '유등천동로': 3, '유등천서로': 3, '갑천로': 3, '갑천도시고속도로': 3, '도안대로': 7, '도안동로': 7,
    '도안북로': 7, '도안중로': 7, '월드컵대로': 4, '노은로': 4, '노은동로': 4, '테크노중앙로': 7,
    '신탄진로': 1, '우암로': 6, '동대전로': 1, '충무로': 1, '대흥로': 1, '보문로': 6, '문정로': 6,
    '갈마로': 1, '신갈마로': 4, '도솔로': 4, '도산로': 6, '옥천로': 1, '대둔산로': 1, '산내로': 3,
    '현충원로': 3, '가정로': 3, '과학로': 1, '배재로': 1, '문화로': 7, '오정로': 6,
}
# 대덕대로는 갑천 북쪽(대덕연구단지, 엑스포)이 은행나무 길이다.
NORTH_GINKGO = {'대덕대로': 36.368}


def project(lon, lat):
    return (lon - 127.361) * KX, (36.37 - lat) * 110574


def fetch(rel, raw):
    import pyarrow.dataset as ds, pyarrow.fs as pafs, pyarrow.parquet as pq
    s3 = pafs.S3FileSystem(anonymous=True, region='us-west-2')
    os.makedirs(raw, exist_ok=True)
    box = lambda: ((ds.field('bbox', 'xmin') < E) & (ds.field('bbox', 'xmax') > W) & (ds.field('bbox', 'ymin') < N) & (ds.field('bbox', 'ymax') > S))
    for typ in ['land_use', 'water']:
        d = ds.dataset(f'overturemaps-us-west-2/release/{rel}/theme=base/type={typ}/', filesystem=s3, format='parquet')
        pq.write_table(d.to_table(filter=box(), columns=['id', 'subtype', 'class', 'names', 'source_tags', 'bbox', 'geometry']), os.path.join(raw, typ + '.parquet'))
    d = ds.dataset(f'overturemaps-us-west-2/release/{rel}/theme=transportation/type=segment/', filesystem=s3, format='parquet')
    pq.write_table(d.to_table(filter=box() & (ds.field('subtype') == 'road'), columns=['id', 'class', 'names', 'geometry']), os.path.join(raw, 'roadnames.parquet'))
    json.dump({'release': rel}, open(os.path.join(raw, 'release.json'), 'w'))


def land_use_class(sub, cls, tags):
    if cls == 'residential':
        return 'apartments' if tags.get('residential') == 'apartments' else 'residential'
    if cls in ('garages',):
        return 'parking'
    if cls in ('industrial', 'commercial', 'retail', 'brownfield', 'institutional', 'farmyard', 'military', 'base', 'range',
               'training_area', 'military_school', 'landfill', 'quarry'):
        return 'construction' if cls in ('brownfield', 'landfill', 'quarry') else 'industrial'
    if cls in ('school', 'kindergarten', 'education', 'driving_school'):
        return 'school'
    if cls in ('university', 'college', 'hospital', 'religious'):
        return 'campus'
    if cls in ('park', 'village_green', 'recreation_ground', 'dog_park', 'zoo', 'theme_park', 'camp_site', 'national_park'):
        return 'park'
    if cls in ('grass', 'meadow'):
        return 'grass'
    if cls in ('garden', 'flowerbed', 'orchard', 'vineyard', 'greenhouse_horticulture'):
        return 'garden'
    if cls in ('cemetery', 'grave_yard'):
        return 'cemetery'
    if cls in ('farmland', 'aquaculture'):
        return 'farmland'
    if cls in ('construction', 'greenfield'):
        return 'construction'
    if cls in ('pedestrian', 'plaza'):
        return 'plaza' if tags.get('surface') not in ('grass',) else 'grass'
    if cls == 'playground':
        return 'playground'
    if cls == 'track':
        return 'track'
    if cls == 'stadium':
        return 'turf'
    if cls in ('golf_course', 'green', 'tee', 'rough'):
        return 'golf'
    if cls == 'bunker':
        return 'sand'
    if cls == 'water_hazard':
        return 'water'
    if cls == 'railway':
        return 'railway'
    if cls == 'traffic_island':
        return 'grass'
    if cls == 'beach_resort':
        return 'sand'
    if cls == 'pitch':
        return 'pitch'
    return None


LAND_CLASS = {'wood': 'wood', 'forest': 'wood', 'scrub': 'scrub', 'heath': 'scrub', 'shrubbery': 'garden', 'grassland': 'scrub',
              'grass': 'grass', 'sand': 'sand', 'wetland': 'scrub', 'bare_rock': 'construction'}
WATER = {'river', 'pond', 'water', 'reservoir', 'basin', 'canal', 'lake', 'stream', 'swimming_pool', 'wastewater'}

# 위에 덮어 그릴 순서(낮을수록 먼저, 아래에).
PRIORITY = {'wood': 0, 'scrub': 1, 'farmland': 1, 'industrial': 2, 'residential': 2, 'apartments': 3, 'campus': 3,
            'cemetery': 3, 'school': 4, 'park': 4, 'golf': 4, 'construction': 4, 'grass': 5, 'garden': 6, 'sand': 6,
            'water': 7, 'railway': 7, 'plaza': 8, 'parking': 8, 'playground': 9, 'turf': 9, 'dirt': 9, 'court': 10,
            'clay': 10, 'track': 10}


def pitch_class(tags, in_school):
    surface, sport = tags.get('surface', ''), tags.get('sport', '')
    if surface in ('artificial_turf', 'grass'):
        return 'turf'
    if sport == 'tennis':
        return 'clay' if surface in ('clay', 'dirt', 'sand', 'ground') else 'court'
    if surface in ('sand', 'dirt', 'ground', 'earth', 'compacted', 'clay', 'fine_gravel', 'gravel'):
        return 'dirt'
    if sport in ('soccer', 'football', 'baseball', 'multi', 'softball', 'gateball', 'athletics', ''):
        return 'dirt' if in_school or sport in ('baseball', 'gateball', 'softball') else 'turf'
    if surface in ('tartan',):
        return 'track'
    return 'court'


def build(raw, street_raw):
    import pyarrow.parquet as pq
    from shapely import wkb, make_valid
    from shapely.geometry import box, Polygon, MultiPolygon, LineString
    from shapely.ops import transform
    from shapely.strtree import STRtree
    from PIL import Image

    proj = lambda g: transform(lambda xs, ys, zs=None: project(xs, ys), g)
    polys = []  # (cls, geom, angle)

    def add(cls, g, angle=0):
        if g.is_empty:
            return
        g = make_valid(g)
        g = g.simplify(0.5, preserve_topology=True)
        if g.is_empty or g.area < 12:
            return
        polys.append((cls, g, angle))

    def axis_angle(g):
        r = g.minimum_rotated_rectangle
        if r.geom_type != 'Polygon':
            return 0
        c = list(r.exterior.coords)
        e = max(((c[i], c[i + 1]) for i in range(4)), key=lambda p: math.dist(*p))
        return int(round(math.degrees(math.atan2(e[1][1] - e[0][1], e[1][0] - e[0][0])))) % 180

    rows = pq.read_table(os.path.join(raw, 'land_use.parquet')).to_pylist()
    schools = []
    pending_pitch = []
    for r in rows:
        tags = dict(r['source_tags'] or [])
        g = wkb.loads(r['geometry'])
        if g.geom_type not in ('Polygon', 'MultiPolygon'):
            continue
        cls = land_use_class(r['subtype'], r['class'], tags)
        if not cls:
            continue
        g = proj(g)
        if cls == 'pitch':
            pending_pitch.append((g, tags))
            continue
        if cls == 'school':
            schools.append(g)
        add(cls, g, axis_angle(g) if cls in ('farmland', 'parking') else 0)
    tree = STRtree(schools)
    for g, tags in pending_pitch:
        c = g.representative_point()
        in_school = any(schools[i].contains(c) for i in tree.query(c))
        add(pitch_class(tags, in_school), g)
    for r in pq.read_table(os.path.join(street_raw, 'land.parquet')).to_pylist():
        cls = LAND_CLASS.get(r['class'])
        g = wkb.loads(r['geometry'])
        if cls and g.geom_type in ('Polygon', 'MultiPolygon'):
            add(cls, proj(g))
    for r in pq.read_table(os.path.join(street_raw, 'infrastructure.parquet')).to_pylist():
        if r['class'] not in ('parking', 'parking_space'):
            continue
        tags = dict(r['source_tags'] or [])
        if tags.get('parking') in ('underground', 'multi-storey', 'rooftop'):
            continue
        g = wkb.loads(r['geometry'])
        if g.geom_type in ('Polygon', 'MultiPolygon'):
            g = proj(g)
            add('parking', g, axis_angle(g))
    for r in pq.read_table(os.path.join(raw, 'water.parquet')).to_pylist():
        g = wkb.loads(r['geometry'])
        if r['class'] in WATER and g.geom_type in ('Polygon', 'MultiPolygon'):
            add('water', proj(g))
    print('polygons', collections.Counter(p[0] for p in polys))

    tiles = collections.defaultdict(lambda: collections.defaultdict(list))
    counts = collections.Counter()

    def flat(ring):
        pts = list(ring.coords)[:-1]
        return [round(v, 1) for p in pts for v in p]

    order = sorted(range(len(polys)), key=lambda i: (PRIORITY[polys[i][0]], -polys[i][1].area))
    for i in order:
        cls, g, angle = polys[i]
        x0, z0, x1, z1 = g.bounds
        for tx in range(math.floor(x0 / TILE), math.floor(x1 / TILE) + 1):
            for tz in range(math.floor(z0 / TILE), math.floor(z1 / TILE) + 1):
                piece = g.intersection(box(tx * TILE, tz * TILE, (tx + 1) * TILE, (tz + 1) * TILE))
                if piece.is_empty:
                    continue
                parts = [piece] if piece.geom_type == 'Polygon' else [p for p in getattr(piece, 'geoms', []) if p.geom_type == 'Polygon']
                for p in parts:
                    if p.area < (6 if cls in ('court', 'playground') else 20):
                        continue
                    p = p.simplify(0.4, preserve_topology=True)
                    if p.is_empty or p.geom_type != 'Polygon':
                        continue
                    rings = [flat(p.exterior)] + [flat(h) for h in p.interiors if Polygon(h).area > 20]
                    if len(rings[0]) < 6:
                        continue
                    tiles[(tx, tz)]['a'].append([C[cls], angle] + rings)
                    counts[cls] += 1

    # ESA 나무 덮개 중 지도 면이 덮지 않은 칸(산, 하천변 숲).
    index = json.load(open(os.path.join(ROOT, 'content', 'daejeon', 'index.json')))
    bx0, bz0 = index['terrain']['bounds'][:2]
    cover = Image.open(os.path.join(ROOT, 'content', 'daejeon', index['cover'])).convert('RGB')
    cols, rws = cover.size
    px = cover.load()
    covered = [p[1] for p in polys if p[0] not in ('wood', 'scrub')]
    ctree = STRtree(covered)
    from shapely.geometry import Point
    n = TILE // CELL
    forest_tiles = collections.defaultdict(lambda: [0] * (n * n))
    for v in range(rws):
        for u in range(cols):
            if px[u, v][0] != 10:
                continue
            x, z = bx0 + u * CELL, bz0 + v * CELL
            tx, tz = math.floor(x / TILE), math.floor(z / TILE)
            i, j = int((x - tx * TILE) // CELL), int((z - tz * TILE) // CELL)
            forest_tiles[(tx, tz)][j * n + i] = 1
    for (tx, tz), bits in forest_tiles.items():
        for k in range(n * n):
            if not bits[k]:
                continue
            c = Point(tx * TILE + (k % n + .5) * CELL, tz * TILE + (k // n + .5) * CELL)
            if any(covered[i].contains(c) for i in ctree.query(c)):
                bits[k] = 0
        if any(bits):
            s = ''.join(str(b) for b in bits)
            tiles[(tx, tz)]['f'] = '%0100x' % int(s, 2)
            counts['forestCells'] += sum(bits)

    # 이름 붙은 간선 도로의 가로수 수종.
    for r in pq.read_table(os.path.join(raw, 'roadnames.parquet')).to_pylist():
        name = ((r['names'] or {}).get('primary') or '').strip()
        kind = SPECIES_BY_ROAD.get(name)
        if kind is None or r['class'] not in ('primary', 'secondary', 'tertiary', 'trunk', 'motorway'):
            continue
        g = wkb.loads(r['geometry'])
        if g.geom_type != 'LineString':
            continue
        if name in NORTH_GINKGO and g.centroid.y > NORTH_GINKGO[name]:
            kind = 1
        line = proj(g).simplify(2)
        x0, z0, x1, z1 = line.bounds
        for tx in range(math.floor((x0 - 30) / TILE), math.floor((x1 + 30) / TILE) + 1):
            for tz in range(math.floor((z0 - 30) / TILE), math.floor((z1 + 30) / TILE) + 1):
                piece = line.intersection(box(tx * TILE - 30, tz * TILE - 30, (tx + 1) * TILE + 30, (tz + 1) * TILE + 30))
                for p in ([piece] if piece.geom_type == 'LineString' else getattr(piece, 'geoms', [])):
                    if p.geom_type == 'LineString' and p.length > 5:
                        tiles[(tx, tz)]['rs'].append([kind] + [round(v) for c in p.coords for v in c])
                        counts['speciesLines'] += 1

    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith('.json'):
            os.remove(os.path.join(OUT, f))
    keys, digest, total = [], hashlib.sha256(), 0
    for (tx, tz), fields in sorted(tiles.items()):
        name = f'{tx}_{tz}'
        body = json.dumps(dict(fields), ensure_ascii=False, separators=(',', ':'))
        open(os.path.join(OUT, name + '.json'), 'w').write(body)
        digest.update(body.encode())
        keys.append(name)
        total += len(body)
    rel = json.load(open(os.path.join(raw, 'release.json'))).get('release') if os.path.exists(os.path.join(raw, 'release.json')) else None
    out = {'schema': 1, 'version': digest.hexdigest()[:16], 'tileSize': TILE, 'cell': CELL, 'classes': CLASSES,
           'species': SPECIES_BY_ROAD, 'northGinkgo': {k: round((36.37 - v) * 110574) for k, v in NORTH_GINKGO.items()},
           'source': {'overture': rel, 'cover': 'ESA WorldCover 2021'}, 'counts': dict(counts), 'keys': keys}
    open(os.path.join(OUT, 'index.json'), 'w').write(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
    print(len(keys), 'tiles', round(total / 1e6, 2), 'MB', dict(counts))


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'build'
    raw = sys.argv[3 if cmd == 'fetch' else 2] if len(sys.argv) > (3 if cmd == 'fetch' else 2) else os.path.join(ROOT, 'data', 'raw', 'green')
    if cmd == 'fetch':
        fetch(sys.argv[2] if len(sys.argv) > 2 else '2026-11-18.0', raw)
    else:
        build(raw, os.environ.get('STREET_RAW', os.path.join(ROOT, 'data', 'raw', 'overture-daejeon')))
