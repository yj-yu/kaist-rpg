#!/usr/bin/env python3
"""교차로 앞에서 끊긴 대전 도로 끝점을 상대 도로 중심선까지 늘인다.

KoreaWorld 도로 중 약 570곳은 끝점이 옆 도로 가장자리에 2~6 m 못 미쳐 끝나서, 게임에서
교차로 앞이 잘린 것처럼 보였다(끝점이 상대 차도 가장자리에서 0.3~8 m, 끝 방향과 40도 안).
끝점을 상대 도로 중심선에 내린 수선의 발까지 늘이면 daejeon-roads.js가 교차로로 알아본다.
같은 타일 안에서 끝나는 연장만 하고, 다리는 건드리지 않는다.
쓰는 법: python3 tools/close_daejeon_road_gaps.py [--dry-run]  (그 뒤 build_daejeon_bridge_decks.py)
"""
import argparse, glob, json, math, os
from collections import defaultdict

ap = argparse.ArgumentParser()
ap.add_argument('--dir', default='content/daejeon')
ap.add_argument('--dry-run', action='store_true')
a = ap.parse_args()

HALF = {'motorway': 10, 'primary': 8, 'secondary': 6, 'tertiary': 4, 'residential': 2.5}
tiles, frags = {}, defaultdict(list)
for f in sorted(glob.glob(os.path.join(a.dir, 'tiles', '*.json'))):
    key = os.path.basename(f)[:-5]
    tiles[key] = json.load(open(f))
    for r in tiles[key].get('r', []):
        frags[r['id']].append((key, r))

half = lambda r: (r.get('tags', {}).get('width') or 2 * HALF.get(r['t'], 3)) / 2
seg = defaultdict(list)
for rid, fs in frags.items():
    for key, r in fs:
        p = r['p']
        for i in range(len(p) - 1):
            A, B = p[i], p[i + 1]
            for gx in range(int(min(A[0], B[0]) // 25), int(max(A[0], B[0]) // 25) + 1):
                for gz in range(int(min(A[1], B[1]) // 25), int(max(A[1], B[1]) // 25) + 1):
                    seg[(gx, gz)].append((A, B, r))


def foot(p, A, B):
    dx, dz = B[0] - A[0], B[1] - A[1]
    l2 = dx * dx + dz * dz
    t = 0 if not l2 else max(0, min(1, ((p[0] - A[0]) * dx + (p[1] - A[1]) * dz) / l2))
    q = (A[0] + t * dx, A[1] + t * dz)
    return math.dist(p, q), q


def near(p, me, radius=1):
    gx, gz = int(p[0] // 25), int(p[1] // 25)
    for dx in range(-radius, radius + 1):
        for dz in range(-radius, radius + 1):
            for s in seg[(gx + dx, gz + dz)]:
                if s[2]['id'] != me['id']:
                    yield s


closed, skipped = 0, 0
for rid, fs in frags.items():
    fs.sort(key=lambda kr: kr[1].get('offset', 0))
    if fs[0][1].get('sourceFlags', 0) & 1:
        continue
    for end in (0, 1):
        key, r = fs[0] if end == 0 else fs[-1]
        p = r['p']
        P, Q = (p[0], p[1]) if end == 0 else (p[-1], p[-2])
        if any(foot(P, A, B)[0] < .5 for A, B, _ in near(P, r)):
            continue  # already joined
        L = math.dist(P, Q)
        if L < .5:
            continue
        ux, uz = (P[0] - Q[0]) / L, (P[1] - Q[1]) / L
        best = None
        for A, B, o in near(P, r):
            if o.get('sourceFlags', 0) & 1:
                continue
            d, q = foot(P, A, B)
            gap = d - half(o)
            if d < .5 or gap < .3 or gap > 8:
                continue
            if ((q[0] - P[0]) * ux + (q[1] - P[1]) * uz) / d < math.cos(math.radians(40)):
                continue
            if best is None or d < best[0]:
                best = (d, q)
        if not best:
            continue
        tx, tz = map(int, key.split('_'))
        q = [round(best[1][0], 2), round(best[1][1], 2)]
        if not (tx * 500 <= q[0] <= tx * 500 + 500 and tz * 500 <= q[1] <= tz * 500 + 500):
            skipped += 1
            continue
        if end == 0:
            r['p'].insert(0, q)
            if 'offset' in r:
                r['offset'] = round(r['offset'] - best[0], 3)
        else:
            r['p'].append(q)
        r['gapClosed'] = r.get('gapClosed', 0) + 1
        closed += 1
print({'closed': closed, 'outside tile': skipped})

if not a.dry_run:
    for key, t in tiles.items():
        path = os.path.join(a.dir, 'tiles', key + '.json')
        text = json.dumps(t, ensure_ascii=False, separators=(',', ':')) + '\n'
        if open(path).read() != text:
            open(path, 'w').write(text)
    print('tiles written; run tools/build_daejeon_bridge_decks.py to refresh decks and index.version')
