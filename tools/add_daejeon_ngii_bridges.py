"""국가기본공간정보 교량(A07101)에 맞춰 평지로 깔린 도로 구간을 다리로 바꾼다.

KoreaWorld 도로는 OSM bridge 표시가 있는 곳만 다리(sourceFlags & 1)라서, 표시가 빠진
하천 교량 수십 곳이 강바닥 지형을 따라 내려간다. 국토지리정보원 기본공간정보(2015,
EPSG:5179, 공공누리 1유형) 교량 면과 겹치는 길이가 다리 길이의 절반 이상인 도로를 찾아
그 구간만 잘라 다리 조각으로 만든다.

  - 다리 조각 id는 원래 id + '~b<n>', offset은 0부터, bridgeEnds는 다리 양 끝, ngii는 교량 이름.
  - 앞뒤 조각은 원래 id와 원래 offset(원래 도로 거리)을 그대로 쓴다.
  - 원본 shapefile은 저장소에 넣지 않는다(내려받은 자료). 다시 돌려도 결과가 같다.

순서: tools/close_daejeon_road_gaps.py → 이 도구 → tools/build_daejeon_bridge_decks.py
(다리 상판, 경사로, index.version을 다시 계산한다).

  python3 tools/add_daejeon_ngii_bridges.py --shp /tmp/ngii/NF_A_A07101/NF_A_A07101
  python3 tools/add_daejeon_ngii_bridges.py --shp /tmp/ngii/NF_A_A09000/NF_A_A09000 --names '육교|고가|구름다리'
  (A09000 지하차도 층에는 고가교, 육교도 섞여 있다.)
  python3 tools/add_daejeon_ngii_bridges.py --kind underpass --shp /tmp/ngii/NF_A_A09000/NF_A_A09000 --exclude '육교|고가|구름다리'
  python3 tools/add_daejeon_ngii_bridges.py --kind tunnel --shp /tmp/ngii/NF_A_A11101/NF_A_A11101
  python3 tools/build_daejeon_sunk_roads.py   # 낮춘 노면 높이(sunk)와 index.sunk
"""
import argparse, copy, glob, json, math, os, re
from collections import defaultdict

import shapefile
from pyproj import Transformer
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

ap = argparse.ArgumentParser()
ap.add_argument('--dir', default='content/daejeon')
ap.add_argument('--shp', required=True, help='NF_A_A07101 shapefile path without extension')
ap.add_argument('--min-length', type=float, default=15.0)
ap.add_argument('--kind', default='bridge', choices=['bridge', 'underpass', 'tunnel'],
                help='underpass/tunnel pieces get sunkKind + sunkEnds; run tools/build_daejeon_sunk_roads.py after')
ap.add_argument('--exclude', default='', help='regex on NAME to skip')
ap.add_argument('--names', default='', help='regex on NAME (e.g. 육교|고가|구름다리 for the A09000 layer)')
ap.add_argument('--dry-run', action='store_true')
a = ap.parse_args()

T = Transformer.from_crs(5179, 4326, always_xy=True)
K = math.cos(math.radians(36.37))


def game(x, y):
    lon, lat = T.transform(x, y)
    return ((lon - 127.361) * 111320 * K, (36.37 - lat) * 110574)


index = json.load(open(os.path.join(a.dir, 'index.json')))
B = index['bounds']
tiles, frags = {}, defaultdict(list)
for f in sorted(glob.glob(os.path.join(a.dir, 'tiles', '*.json'))):
    key = os.path.basename(f)[:-5]
    tiles[key] = json.load(open(f))
    for r in tiles[key].get('r', []):
        if len(r['p']) > 1:
            frags[r['id']].append((key, r))


def length(p):
    return sum(math.dist(p[i], p[i + 1]) for i in range(len(p) - 1))


def cut(p, s0, s1):
    """Polyline p between in-line distances s0 and s1."""
    out, acc = [], 0.0
    for i in range(len(p) - 1):
        A, Bp = p[i], p[i + 1]
        l = math.dist(A, Bp)
        if l == 0:
            continue
        lo, hi = max(s0, acc), min(s1, acc + l)
        if hi > lo:
            ta, tb = (lo - acc) / l, (hi - acc) / l
            pa = [round(A[0] + (Bp[0] - A[0]) * ta, 2), round(A[1] + (Bp[1] - A[1]) * ta, 2)]
            pb = [round(A[0] + (Bp[0] - A[0]) * tb, 2), round(A[1] + (Bp[1] - A[1]) * tb, 2)]
            if not out:
                out.append(pa)
            out.append(pb)
        acc += l
    return out


def point_at(p, s):
    acc = 0.0
    for i in range(len(p) - 1):
        l = math.dist(p[i], p[i + 1])
        if acc + l >= s and l > 0:
            t = (s - acc) / l
            return [round(p[i][0] + (p[i + 1][0] - p[i][0]) * t, 2), round(p[i][1] + (p[i + 1][1] - p[i][1]) * t, 2)]
        acc += l
    return list(p[-1])


lines = [(rid, key, r) for rid, fs in frags.items() for key, r in fs if not r.get('sourceFlags', 0) & 1 and not r.get('sunkKind')]
tree = STRtree([LineString(r['p']) for _, _, r in lines])
geoms = tree.geometries

sf = shapefile.Reader(a.shp, encoding='cp949')
fields = [x[0] for x in sf.fields[1:]]
plans = defaultdict(list)  # rid -> [(sa, sb, name)]
stats = defaultdict(int)
for sr in sf.iterShapeRecords():
    rec = dict(zip(fields, sr.record))
    L = float(rec.get('LENG') or 0)
    if L < a.min_length or len(sr.shape.points) < 3:
        continue
    if a.names and not re.search(a.names, rec.get('NAME') or ''):
        continue
    if a.exclude and re.search(a.exclude, rec.get('NAME') or ''):
        continue
    P = Polygon([game(*q) for q in sr.shape.points]).buffer(0)
    c = P.centroid
    if not (B[0] < c.x < B[2] and B[1] < c.y < B[3]):
        continue
    stats['ngii bridges'] += 1
    by_id = defaultdict(list)
    for i in tree.query(P):
        rid, key, r = lines[i]
        g = geoms[i]
        inter = g.intersection(P)
        if inter.length < 8 or inter.length < min(.5 * L, .5 * g.length):
            continue
        if a.kind != 'bridge' and inter.length < min(.5 * L, 40):
            continue  # side streets inside an underpass outline stay at grade
        off = r.get('offset', 0)
        parts = getattr(inter, 'geoms', [inter])
        ss = [off + g.project(Point(q)) for part in parts for q in part.coords]
        by_id[rid].append((min(ss), max(ss)))
    for rid, iv in by_id.items():
        sa, sb = min(x for x, _ in iv), max(y for _, y in iv)
        if sb - sa >= (8 if a.kind == 'bridge' else min(40, .5 * L)):
            plans[rid].append((sa, sb, rec.get('NAME') or ''))
            stats['spans'] += 1

SUF = {'bridge': '~b', 'underpass': '~u', 'tunnel': '~t'}[a.kind]
made = {r['id'] for k_, t in tiles.items() for r in t.get('r', []) if SUF in r['id']}
for rid, spans in plans.items():
    spans.sort()
    for n, (sa, sb, name) in enumerate(spans):
        fs = frags[rid]
        pieces = []  # (key, original, s_start, s_end)
        for key, r in fs:
            off = r.get('offset', 0)
            pieces.append((key, r, off, off + length(r['p'])))
        # end points of the bridge chord in world space
        def world(s):
            for key, r, s0, s1 in pieces:
                if s0 - .01 <= s <= s1 + .01:
                    return point_at(r['p'], s - s0)
            return None
        A, Bp = world(sa), world(sb)
        if A is None or Bp is None:
            continue
        k = 0
        while f'{rid}{SUF}{k}' in made:
            k += 1
        bid = f'{rid}{SUF}{k}'
        made.add(bid)
        keep = []
        for key, r, s0, s1 in pieces:
            if s1 <= sa + .5 or s0 >= sb - .5:
                keep.append((key, r))
                continue
            t = tiles[key]['r']
            at = next(i for i, x in enumerate(t) if x is r)
            new = []
            for lo, hi, kind in ((s0, sa, 'road'), (max(s0, sa), min(s1, sb), 'bridge'), (sb, s1, 'road')):
                if hi - lo < .5:
                    continue
                q = copy.deepcopy(r)
                q.pop('deck', None); q.pop('ramp', None); q.pop('bridgeEnds', None)
                q['p'] = cut(r['p'], lo - s0, hi - s0)
                if kind == 'bridge':
                    q['id'], q['offset'] = bid, round(lo - sa, 2)
                    if a.kind == 'bridge':
                        q['sourceFlags'] = q.get('sourceFlags', 0) | 1
                        q['bridgeEnds'] = [A, Bp]
                    else:
                        q['sunkKind'], q['sunkEnds'] = a.kind, [A, Bp]
                    q['ngii'] = name
                else:
                    q['offset'] = round(lo, 2)
                new.append(q)
            t[at:at + 1] = new
            keep += [(key, q) for q in new if q['id'] == rid]
            stats['fragments split'] += 1
        frags[rid] = keep
        stats['bridges added'] += 1

print(dict(stats))
if not a.dry_run:
    n = 0
    for key, t in tiles.items():
        path = os.path.join(a.dir, 'tiles', key + '.json')
        text = json.dumps(t, ensure_ascii=False, separators=(',', ':')) + '\n'
        if open(path).read() != text:
            open(path, 'w').write(text)
            n += 1
    prev = index.get('ngiiBridges', {}).get('runs', [])
    me = {'shp': os.path.basename(a.shp), 'names': a.names, 'kind': a.kind}
    old = [x for x in prev if {k: x.get(k, '' if k != 'kind' else 'bridge') for k in me} == me]
    if old and not stats.get('spans'):
        stats = {k: v for k, v in old[-1].items() if k not in me}  # rerun with nothing new keeps the first run's counts
    index['ngiiBridges'] = {'runs': [x for x in prev if x not in old] + [{**me, **stats}],'tool': 'tools/add_daejeon_ngii_bridges.py', 'source': '국토지리정보원 기본공간정보 교량(A07101), 지하차도(A09000), 터널(A11101), 2015',
                            'license': '공공누리 1유형'}
    open(os.path.join(a.dir, 'index.json'), 'w').write(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
    print('tiles written', n, '; now run', 'tools/build_daejeon_bridge_decks.py' if a.kind == 'bridge' else 'tools/build_daejeon_sunk_roads.py, then the deck tool')
