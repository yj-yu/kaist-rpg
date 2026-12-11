#!/usr/bin/env python3
"""대전 타일 건물에 붙일 용도 단서(Overture buildings, land_use)를 타일별 작은 파일로 만든다.

사용:
  python3 tools/build_daejeon_building_meta.py fetch [release] [rawdir]   # 익명 S3 → rawdir/buildings.parquet, land_use.parquet
  python3 tools/build_daejeon_building_meta.py build [rawdir]             # → content/daejeon/bldmeta/<tx>_<tz>.json, index.json

출력(타일마다, 단서가 있는 건물만):
  {"b": {"<건물 id>": [cls, dong, complex, zone]}, "c": [["단지 이름", brand], ...]}
  cls     Overture 건물 class 묶음 번호(CLASSES 참고, 0 모름)
  dong    아파트 동 번호(이름이 "101" 또는 "101동"일 때, 0 없음)
  complex 같은 타일 "c" 목록의 번호 + 1(이름 있는 주거 단지 land_use 안, 0 없음)
  zone    건물 가운데가 든 land_use 묶음 번호(ZONES 참고, 0 없음)
  brand   단지 이름에서 찾은 아파트 상표 번호(BRANDS 참고, 0 모름). 색 띠와 지붕 장식 고르기에만 쓴다.
출처: Overture Maps Foundation(buildings, base), © OpenStreetMap contributors (ODbL).
"""
import json, math, os, sys, re, glob, hashlib, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TILES = os.path.join(ROOT, 'content', 'daejeon', 'tiles')
OUT = os.path.join(ROOT, 'content', 'daejeon', 'bldmeta')
W, S, E, N = 127.215, 36.174, 127.563, 36.515
KX = 111320 * math.cos(math.radians(36.37))

CLASSES = {
    'apartments': 1, 'dormitory': 1, 'house': 2, 'detached': 2, 'terrace': 2, 'semidetached_house': 2,
    'commercial': 3, 'retail': 3, 'hotel': 3, 'supermarket': 3, 'office': 4,
    'school': 5, 'kindergarten': 5, 'university': 6, 'college': 6,
    'industrial': 7, 'warehouse': 7, 'factory': 7, 'manufacture': 7, 'greenhouse': 8,
    'church': 9, 'cathedral': 9, 'chapel': 9, 'temple': 9, 'religious': 9,
    'hospital': 10, 'public': 11, 'government': 11, 'civic': 11, 'post_office': 11, 'fire_station': 11,
    'library': 11, 'train_station': 12, 'transportation': 12, 'parking': 13, 'garage': 13, 'garages': 13,
    'roof': 14, 'shelter': 14, 'carport': 14, 'stadium': 15, 'sports_hall': 15, 'residential': 16,
    'barn': 7, 'cowshed': 7, 'shed': 14, 'service': 7,
}
ZONES = {
    'residential': 1, 'commercial': 2, 'retail': 2, 'industrial': 3, 'school': 4, 'kindergarten': 4,
    'university': 4, 'college': 4, 'hospital': 5, 'religious': 6, 'military': 7, 'military_school': 7,
    'railway': 8, 'stadium': 9, 'recreation_ground': 9, 'garages': 3, 'farmland': 10, 'farmyard': 10,
}
# 상표 번호(JS의 BRAND 표와 같은 순서). 이름의 일부로 찾는다.
BRANDS = ['', '푸르지오', '힐스테이트', '자이', '래미안', '더샵', 'e편한세상|이편한세상', '롯데캐슬', '아이파크',
          '꿈에그린', '리슈빌', '예미지', '휴플러스|한신', '센트럴|센트레빌', '데시앙', '스위첸', '어울림', 'LH|주공|휴먼시아|국민임대|행복',
          '크로바', '목련', '한마루', '무궁화', '국화', '수정|샘머리', '엑스포', '한빛', '둥지|가람|청솔|열매|나래']


def project(lon, lat):
    return (lon - 127.361) * KX, (36.37 - lat) * 110574


def fetch(rel, raw):
    import pyarrow.dataset as ds, pyarrow.fs as pafs, pyarrow.parquet as pq
    s3 = pafs.S3FileSystem(anonymous=True, region='us-west-2')
    os.makedirs(raw, exist_ok=True)
    f = ((ds.field('bbox', 'xmin') < E) & (ds.field('bbox', 'xmax') > W) & (ds.field('bbox', 'ymin') < N) & (ds.field('bbox', 'ymax') > S))
    for theme, typ, cols in [('buildings', 'building', ['id', 'subtype', 'class', 'names', 'height', 'num_floors', 'roof_shape', 'sources', 'bbox', 'geometry']),
                             ('base', 'land_use', ['id', 'subtype', 'class', 'names', 'bbox', 'geometry'])]:
        d = ds.dataset(f'overturemaps-us-west-2/release/{rel}/theme={theme}/type={typ}/', filesystem=s3, format='parquet')
        pq.write_table(d.to_table(filter=f, columns=cols), os.path.join(raw, ('buildings' if typ == 'building' else typ) + '.parquet'))
    json.dump({'release': rel}, open(os.path.join(raw, 'release.json'), 'w'))


def local(geom):
    from shapely.ops import transform
    return transform(lambda x, y, z=None: project(x, y), geom)


def brand_of(name):
    for i, pat in enumerate(BRANDS):
        if i and re.search(pat, name):
            return i
    return 0


def build(raw):
    import pyarrow.parquet as pq
    from shapely import from_wkb, STRtree, Polygon
    blds = pq.read_table(os.path.join(raw, 'buildings.parquet'), columns=['class', 'names', 'geometry']).to_pylist()
    ov_geom, ov_info = [], []
    for r in blds:
        name = (r['names'] or {}).get('primary') or ''
        m = re.fullmatch(r'\s*(?:[^\d\s]*\s*)?(\d{3,4})\s*동?\s*', name)
        dong = int(m.group(1)) if m and 100 <= int(m.group(1)) <= 1999 else 0
        cls = CLASSES.get(r['class'] or '', 0)
        if not cls and not dong:
            continue
        g = local(from_wkb(r['geometry']))
        if not g.is_valid:
            g = g.buffer(0)
        ov_geom.append(g)
        ov_info.append((cls, dong))
    btree = STRtree(ov_geom)
    lus = pq.read_table(os.path.join(raw, 'land_use.parquet'), columns=['id', 'class', 'names', 'geometry']).to_pylist()
    lu_geom, lu_info = [], []
    for r in lus:
        zone = ZONES.get(r['class'] or '', 0)
        name = (r['names'] or {}).get('primary') or ''
        if not zone:
            continue
        g = local(from_wkb(r['geometry']))
        if g.geom_type not in ('Polygon', 'MultiPolygon'):
            continue
        if not g.is_valid:
            g = g.buffer(0)
        lu_geom.append(g)
        lu_info.append((zone, name if zone == 1 else '', g.area))
    ltree = STRtree(lu_geom)
    os.makedirs(OUT, exist_ok=True)
    for old in glob.glob(os.path.join(OUT, '*.json')):
        os.remove(old)
    keys, counts = [], collections.Counter()
    for path in sorted(glob.glob(os.path.join(TILES, '*.json'))):
        key = os.path.basename(path)[:-5]
        tile = json.load(open(path))
        out, complexes = {}, []
        for b in tile['b']:
            try:
                poly = Polygon(b['p'])
                if not poly.is_valid:
                    poly = poly.buffer(0)
            except Exception:
                continue
            if poly.area < 1:
                continue
            cls = dong = 0
            best = 0
            for i in btree.query(poly):
                inter = poly.intersection(ov_geom[i]).area
                score = inter / max(1e-6, max(poly.area, ov_geom[i].area))
                if score > .4 and inter > best:
                    best = inter
                    cls, dong = ov_info[i]
            zone, cx = 0, 0
            pt = poly.representative_point()
            smallest = None
            for i in ltree.query(pt):
                if lu_geom[i].contains(pt) and (smallest is None or lu_info[i][2] < lu_info[smallest][2]):
                    smallest = i
            if smallest is not None:
                zone, name, _ = lu_info[smallest]
                if name:
                    entry = [name, brand_of(name)]
                    if entry not in complexes:
                        complexes.append(entry)
                    cx = complexes.index(entry) + 1
            if cls or dong or zone:
                out[b['id']] = [cls, dong, cx, zone]
                counts['cls'] += bool(cls); counts['dong'] += bool(dong); counts['zone'] += bool(zone); counts['complex'] += bool(cx)
        if out:
            data = {'b': out}
            if complexes:
                data['c'] = complexes
            with open(os.path.join(OUT, key + '.json'), 'w') as fh:
                json.dump(data, fh, ensure_ascii=False, separators=(',', ':'))
            keys.append(key)
    blob = ''.join(open(os.path.join(OUT, k + '.json')).read() for k in keys)
    rel = json.load(open(os.path.join(raw, 'release.json'))).get('release', '') if os.path.exists(os.path.join(raw, 'release.json')) else ''
    index = {'schema': 1, 'version': hashlib.sha1(blob.encode()).hexdigest()[:16], 'source': {'overture': rel},
             'counts': dict(counts), 'keys': keys}
    json.dump(index, open(os.path.join(OUT, 'index.json'), 'w'), separators=(',', ':'))
    print(len(keys), 'tiles', dict(counts))


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'build'
    if cmd == 'fetch':
        fetch(sys.argv[2] if len(sys.argv) > 2 else '2026-11-18.0', sys.argv[3] if len(sys.argv) > 3 else '/tmp/ov-bld')
    else:
        build(sys.argv[2] if len(sys.argv) > 2 else '/tmp/ov-bld')
