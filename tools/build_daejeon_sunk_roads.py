"""지하차도와 터널 조각(sunkKind)의 낮춘 노면 높이를 적는다.

tools/add_daejeon_ngii_bridges.py --kind underpass|tunnel 이 만든 조각(id~uN, id~tN)마다
  sunk: [dy, ...]  sunkEnds 두 점을 잇는 현을 고르게(약 10 m) 나눈 자리의 노면 높이,
                   양 끝 땅높이 직선 대비(m, 음수면 내려감)
를 적고, 지형 구멍을 내는 데 쓰도록 index.json에 sunk 목록(id, kind, t, tags, ends, dy, p)을 둔다.

  지하차도: 양 끝에서 6.5% 경사로 내려가 가운데는 땅보다 7 m 아래(차 4.5 m + 덮개 구조).
  터널: 양 끝 입구 땅높이를 곧게 잇는다.

이 도구 다음에 tools/build_daejeon_bridge_decks.py를 돌려 index.version을 다시 계산한다.
"""
import argparse, glob, json, math, os
from collections import defaultdict
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--dir', default='content/daejeon')
a = ap.parse_args()

index = json.load(open(os.path.join(a.dir, 'index.json')))
T = index['terrain']
cols, rows, step = T['cols'], T['rows'], T['step']
X0, Z0 = T['bounds'][0], T['bounds'][1]
px = Image.open(os.path.join(a.dir, T['file'])).convert('RGBA').load()


def H(i, j):
    r, g, _, _ = px[min(cols - 1, max(0, i)), min(rows - 1, max(0, j))]
    return ((r * 256 + g) - 32768) / 10


def ground(x, z):
    tx, tz = (x - X0) / step, (z - Z0) / step
    i, j = int(math.floor(tx)), int(math.floor(tz))
    u, v = tx - i, tz - j
    p, q, r_ = H(i, j), H(i + 1, j), H(i, j + 1)
    if u + v <= 1:
        return p + u * (q - p) + v * (r_ - p)
    d = H(i + 1, j + 1)
    return d + (1 - u) * (r_ - d) + (1 - v) * (q - d)


DEPTH, GRADE = 7.0, .065

tiles, pieces = {}, defaultdict(list)
for f in sorted(glob.glob(os.path.join(a.dir, 'tiles', '*.json'))):
    key = os.path.basename(f)[:-5]
    tiles[key] = json.load(open(f))
    for r in tiles[key].get('r', []):
        if r.get('sunkKind'):
            pieces[r['id']].append(r)

out = []
for rid, fs in sorted(pieces.items()):
    fs.sort(key=lambda r: r.get('offset', 0))
    kind = fs[0]['sunkKind']
    A, B = fs[0]['sunkEnds']
    dx, dz = B[0] - A[0], B[1] - A[1]
    L = math.hypot(dx, dz)
    if L < 1:
        continue
    ga, gb = ground(*A), ground(*B)
    # ground along the real centreline, keyed by chord position t
    pts = []
    for r in fs:
        p = r['p']
        for i in range(len(p) - 1):
            l = math.dist(p[i], p[i + 1])
            n = max(1, int(l // 5))
            for k in range(n + 1):
                x = p[i][0] + (p[i + 1][0] - p[i][0]) * k / n
                z = p[i][1] + (p[i + 1][1] - p[i][1]) * k / n
                pts.append((max(0, min(1, ((x - A[0]) * dx + (z - A[1]) * dz) / (L * L))), ground(x, z)))
    pts.sort()
    m = max(2, int(math.ceil(L / 10)) + 1)

    def g_at(t):
        # mean ground of centreline samples within 12 m of chord position t
        near = [g for u, g in pts if abs(u - t) * L <= 12]
        return sum(near) / len(near) if near else ga + (gb - ga) * t

    dy = []
    for i in range(m):
        t = i / (m - 1)
        line = ga + (gb - ga) * t
        if kind == 'tunnel':
            y = line
        else:
            d = min(t, 1 - t) * L
            k = min(1.0, d * GRADE / DEPTH)
            y = g_at(t) - DEPTH * k * k * (3 - 2 * k) if t not in (0, 1) else line
        dy.append(round(y - line, 2))
    for r in fs:
        r['sunk'] = dy
    poly = []
    for r in fs:
        for q in r['p']:
            if not poly or math.dist(poly[-1], q) > .05:
                poly.append(q)
    out.append({'id': rid, 'kind': kind, 't': fs[0]['t'], 'tags': fs[0].get('tags', {}), 'ends': [A, B],
                'dy': dy, 'p': poly, 'name': fs[0].get('ngii', '')})

n = 0
for key, t in tiles.items():
    path = os.path.join(a.dir, 'tiles', key + '.json')
    text = json.dumps(t, ensure_ascii=False, separators=(',', ':')) + '\n'
    if open(path).read() != text:
        open(path, 'w').write(text)
        n += 1
index['sunk'] = out
open(os.path.join(a.dir, 'index.json'), 'w').write(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
print({'sunk roads': len(out), 'underpass': sum(o['kind'] == 'underpass' for o in out),
       'tunnel': sum(o['kind'] == 'tunnel' for o in out), 'tiles written': n})
print('now run tools/build_daejeon_bridge_decks.py')
