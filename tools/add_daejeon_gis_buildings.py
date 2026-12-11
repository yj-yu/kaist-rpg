#!/usr/bin/env python3
"""대전 타일에 빠진 건물을 국토교통부 GIS건물통합정보(VWorld AL_D010)로 채운다.

대전역 일대를 재 보니 GIS건물통합정보 건물 4,578채 중 1,715채(37%)가 타일에 없었다.
타일 건물과 겹치는 넓이가 그 건물의 10% 미만이고, 도로 중심선 띠를 덮지 않으며, 20 m2 넘는
외곽선만 더한다. 층수는 지상층수(A26), 높이는 A16(없으면 층수 x 용도별 층높이),
용도(A9)는 타일 style(housing, shop, utility, tower, civic)로 옮긴다.
출처: 국토교통부_GIS건물통합정보(공공데이터포털, 이용허락범위 제한 없음), VWorld AL_D010_30_20261209.
쓰는 법: python3 tools/add_daejeon_gis_buildings.py /path/AL_D010_30_20261209 [--dry-run]
그 뒤 python3 tools/build_daejeon_bridge_decks.py 로 index.version을 다시 계산한다.
"""
import argparse, glob, json, math, os
from collections import Counter, defaultdict
import pyproj, shapefile
from shapely.geometry import Polygon, LineString
from shapely.strtree import STRtree

ap = argparse.ArgumentParser()
ap.add_argument('shp')
ap.add_argument('--dir', default='content/daejeon')
ap.add_argument('--dry-run', action='store_true')
a = ap.parse_args()

index = json.load(open(os.path.join(a.dir, 'index.json')))
B = index['bounds']
C = index['preservedBounds']
tr = pyproj.Transformer.from_crs(5186, 4326, always_xy=True)
COS = math.cos(36.37 * math.pi / 180)


def P(e, n):
    lon, lat = tr.transform(e, n)
    return (round((lon - 127.361) * 111320 * COS, 1), round((36.37 - lat) * 110574, 1))


SHOP = {'제1종근린생활시설', '제2종근린생활시설', '판매시설', '숙박시설', '위락시설', '근린생활시설', '업무시설'}
UTIL = {'공장', '창고시설', '위험물저장및처리시설', '자동차관련시설', '동.식물 관련시설', '분뇨.쓰레기처리시설', '발전시설'}
CIVIC = {'교육연구시설', '노유자시설', '종교시설', '문화및집회시설', '의료시설', '운동시설', '운수시설', '교정및군사시설',
         '방송통신시설', '관광휴게시설', '수련시설', '교육연구및복지시설', '묘지관련시설'}


def style_of(use, fl, area):
    if use in SHOP:
        return 'shop'
    if use in UTIL:
        return 'utility'
    if use in CIVIC:
        return 'civic'
    if use == '공동주택':
        return 'tower' if fl >= 5 else 'housing'
    if use == '단독주택':
        return 'housing'
    return 'housing' if area < 300 and fl <= 3 else 'utility'


STOREY = {'housing': 3.0, 'tower': 2.9, 'shop': 3.5, 'utility': 4.5, 'civic': 3.8}

tiles, ours = {}, []
for f in sorted(glob.glob(os.path.join(a.dir, 'tiles', '*.json'))):
    key = os.path.basename(f)[:-5]
    tiles[key] = json.load(open(f))
    for b in tiles[key]['b']:
        if b['id'].startswith('gis:'):
            continue
        try:
            ours.append(Polygon(b['p']).buffer(0))
        except Exception:
            pass
for b in json.load(open('campus.json'))['b']:
    try:
        ours.append(Polygon(b['p']).buffer(0))
    except Exception:
        pass
for t in tiles.values():  # rerunnable: drop earlier additions
    t['b'] = [b for b in t['b'] if not b['id'].startswith('gis:')]
roads = []
for t in tiles.values():
    for r in t.get('r', []):
        w = (r.get('tags', {}).get('width') or 5) / 2 - 1
        if w > .5:
            roads.append(LineString(r['p']).buffer(w, cap_style=2))
tree, rtree = STRtree(ours), STRtree(roads)
print('existing', len(ours), 'road bands', len(roads))

added, stats = [], Counter()
seen = {}
r = shapefile.Reader(a.shp, encoding='cp949', encodingErrors='replace')
for sr in r.iterShapeRecords(fields=['A9', 'A16', 'A21', 'A26']):
    s = sr.shape
    if not s.points:
        continue
    pts = s.points[:s.parts[1]] if len(s.parts) > 1 else s.points
    ring = [P(*q) for q in pts]
    g = Polygon(ring)
    if not g.is_valid:
        g = g.buffer(0)
    if g.is_empty or g.geom_type != 'Polygon' or g.area < 20:
        stats['tiny'] += 1
        continue
    cx, cz = g.centroid.x, g.centroid.y
    if not (B[0] < cx < B[2] and B[1] < cz < B[3]) or (C[0] - 30 < cx < C[2] + 30 and C[1] - 30 < cz < C[3] + 30):
        stats['outside'] += 1
        continue
    cov = sum(g.intersection(ours[i]).area for i in tree.query(g))
    if cov > .1 * g.area or cov > 12:
        stats['have'] += 1
        continue
    if any(g.intersection(roads[i]).area > max(4, .08 * g.area) for i in rtree.query(g)):
        stats['on road'] += 1
        continue
    if any(g.intersection(o).area > 4 for o in added):
        stats['dup'] += 1
        continue
    rec = sr.record
    fl = int(rec['A26'] or 0) or (2 if g.area > 150 else 1)
    st = style_of(rec['A9'] or '', fl, g.area)
    h = float(rec['A16'] or 0)
    if not (2.5 <= h <= 4.5 * fl + 6):
        h = round(fl * STOREY[st] + .6, 1)
    ext = [list(p) for p in g.exterior.coords[:-1]]
    key = f"{math.floor(cx / 500)}_{math.floor(cz / 500)}"
    if key not in tiles:
        stats['no tile'] += 1
        continue
    gid = 'gis:' + (rec['A21'] or str(len(added)))
    seen[gid] = seen.get(gid, 0) + 1
    if seen[gid] > 1:  # multipart buildings share one A21
        gid += f'#{seen[gid]}'
    tiles[key]['b'].append({'id': gid, 'p': ext, 'c': [round(cx, 1), round(cz, 1)],
                            'h': h, 'style': st, 'fl': fl, 'heightSource': 'gis'})
    added.append(g)
    stats['added'] += 1
    stats['added ' + st] += 1
print(dict(stats))

if not a.dry_run:
    n = 0
    for key, t in tiles.items():
        path = os.path.join(a.dir, 'tiles', key + '.json')
        text = json.dumps(t, ensure_ascii=False, separators=(',', ':')) + '\n'
        if open(path).read() != text:
            open(path, 'w').write(text)
            n += 1
    index['counts']['buildings'] = sum(len(t['b']) for t in tiles.values())
    index['gisBuildings'] = {'tool': 'tools/add_daejeon_gis_buildings.py', 'source': 'AL_D010_30_20261209',
                             'license': '공공데이터포털 국토교통부_GIS건물통합정보, 이용허락범위 제한 없음', **stats}
    open(os.path.join(a.dir, 'index.json'), 'w').write(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
    print('tiles written', n, '; now run tools/build_daejeon_bridge_decks.py for index.version')
