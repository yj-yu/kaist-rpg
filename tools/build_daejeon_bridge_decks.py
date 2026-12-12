#!/usr/bin/env python3
"""대전 다리와 고가 상판 높이, 접속 경사로를 타일 도로 자료에 적는다.

KoreaWorld 다리 구간(sourceFlags & 1)은 양 끝 땅높이를 이은 선이어서, 맨땅 추정 지형
(Copernicus GLO-30 bare-earth) 위에서는 1,856개 중 1,671개가 땅에서 1 m도 안 떠 있었다.
여기서는 다리 밑으로 지나는 길, 물(cover 80), 다리 길이로 필요한 높이를 정하고
(차 밑 5.5 m + 상판 1.5 m, 물 위 6 m, 그 밖은 1.2 m + 길이 4%, 최대 6 m),
경사 5%로 다듬은 상판 높이를 다리 끝점(노드)끼리 맞춘다. 끝점이 땅보다 높으면
이어지는 길에 5% 접속 경사로(ramp)를 붙인다.

근거: 국토지리정보원 정밀도로지도(유성대로 구간) 교량 링크는 같은 자리 지형보다
약 6.5 m 높다(일반 도로 링크와의 지오이드 차 25.5 m를 뺀 값, 120 m 교량 6개).

출력(타일 도로 항목에 더함):
  deck: [dy, ...]  bridgeEnds 두 점을 잇는 현을 고르게 나눈 자리의 높이(양 끝 땅높이 직선 대비, m)
  ramp: [[s, d0, dy, len], ...]  원래 도로 거리 s(=offset+길 안 거리)에서 dy만큼 올라가
        d0+|s'-s| 가 len이 될 때까지 부드럽게 내려온다.
쓰는 법: python3 tools/build_daejeon_bridge_decks.py [--dry-run]
타일을 고친 뒤 index.version을 다시 계산한다.
"""
import argparse, glob, hashlib, json, math, os
from collections import defaultdict
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--dir', default='content/daejeon')
ap.add_argument('--dry-run', action='store_true')
a = ap.parse_args()

index = json.load(open(os.path.join(a.dir, 'index.json')))
T = index['terrain']
cols, rows, step = T['cols'], T['rows'], T['step']
X0, Z0 = T['bounds'][0], T['bounds'][1]
px = Image.open(os.path.join(a.dir, T['file'])).convert('RGBA').load()
cover = Image.open(os.path.join(a.dir, index['cover'])).convert('RGBA').load()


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


def water(x, z):
    return cover[min(cols - 1, max(0, round((x - X0) / step))), min(rows - 1, max(0, round((z - Z0) / step)))][0] == 80


GRADE, RAMP_GRADE = .05, .05
UNDER_ROAD, OVER_WATER, MAX_PLAIN = 7.0, 6.0, 6.0
HALF = {'motorway': 10, 'primary': 8, 'secondary': 6, 'tertiary': 4, 'residential': 2.5}

# ---- source roads from tile fragments
tiles, frags = {}, defaultdict(list)
for f in sorted(glob.glob(os.path.join(a.dir, 'tiles', '*.json'))):
    key = os.path.basename(f)[:-5]
    tiles[key] = json.load(open(f))
    for r in tiles[key].get('r', []):
        r.pop('deck', None); r.pop('ramp', None)
        frags[r['id']].append(r)


def length(p):
    return sum(math.dist(p[i], p[i + 1]) for i in range(len(p) - 1))


roads = {}
runs = {}
for rid, fs in frags.items():
    # A source road cut by a bridge (tools/add_daejeon_ngii_bridges.py) leaves a gap in offset:
    # each contiguous run is its own road here, so the bridge ends become nodes.
    fs.sort(key=lambda r: r.get('offset', 0))
    k, run = 0, [fs[0]]
    for r in fs[1:]:
        prev = run[-1]
        if r.get('offset', 0) - (prev.get('offset', 0) + length(prev['p'])) > 1.0 and math.dist(prev['p'][-1], r['p'][0]) > 1.0:
            runs[rid if not k else f'{rid}@{k}'] = run
            k, run = k + 1, [r]
        else:
            run.append(r)
    runs[rid if not k else f'{rid}@{k}'] = run
for rid, fs in runs.items():
    first, last = fs[0], fs[-1]
    roads[rid] = {
        'id': rid, 'frags': fs, 'bridge': bool(first.get('sourceFlags', 0) & 1), 't': first['t'],
        'half': (first.get('tags', {}).get('width') or 2 * HALF.get(first['t'], 3)) / 2,
        's0': first.get('offset', 0), 'a': first['p'][0],
        's1': last.get('offset', 0) + length(last['p']), 'b': last['p'][-1],
    }

# ---- nodes: endpoints within 1 m
grid, nodes = defaultdict(list), []


def node_of(p):
    k = (round(p[0] / 2), round(p[1] / 2))
    for dx in (-1, 0, 1):
        for dz in (-1, 0, 1):
            for n in grid[(k[0] + dx, k[1] + dz)]:
                if math.dist(nodes[n]['p'], p) < 1.0:
                    return n
    nodes.append({'p': p, 'ends': []})
    grid[k].append(len(nodes) - 1)
    return len(nodes) - 1


for r in roads.values():
    if r['s1'] - r['s0'] < .5:
        continue
    r['na'], r['nb'] = node_of(r['a']), node_of(r['b'])
    nodes[r['na']]['ends'].append((r['id'], 0))
    nodes[r['nb']]['ends'].append((r['id'], 1))

# ---- segments of non-bridge roads for crossing tests
seg = defaultdict(list)
for r in roads.values():
    if r['bridge']:
        continue
    for fr in r['frags']:
        p = fr['p']
        for i in range(len(p) - 1):
            A, B = p[i], p[i + 1]
            for gx in range(int(min(A[0], B[0]) // 50), int(max(A[0], B[0]) // 50) + 1):
                for gz in range(int(min(A[1], B[1]) // 50), int(max(A[1], B[1]) // 50) + 1):
                    seg[(gx, gz)].append((A, B, r))


def under_road(x, z, me):
    best = None
    for (A, B, r) in seg[(int(x // 50), int(z // 50))]:
        if r['na'] in (me['na'], me['nb']) or r['nb'] in (me['na'], me['nb']):
            continue  # roads that meet the bridge at its ends are approaches, not underpasses
        dx, dz = B[0] - A[0], B[1] - A[1]
        l2 = dx * dx + dz * dz
        t = 0 if not l2 else max(0, min(1, ((x - A[0]) * dx + (z - A[1]) * dz) / l2))
        if math.hypot(x - A[0] - t * dx, z - A[1] - t * dz) < r['half'] + 1.5:
            return True
    return False


# ---- bridge decks
def chord(r):
    a_, b_ = r['frags'][0]['bridgeEnds']
    return a_, b_, math.dist(a_, b_)


decks = {}
for r in roads.values():
    if not r['bridge'] or 'na' not in r:
        continue
    A, B, L = chord(r)
    n = max(2, int(math.ceil(L / 5)) + 1)
    us = [i / (n - 1) for i in range(n)]
    pts = [(A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u) for u in us]
    g = [ground(*p) for p in pts]
    ga, gb = ground(*A), ground(*B)
    need = []
    for (x, z), gy, u in zip(pts, g, us):
        if L < 25:
            c = 0.0
        elif under_road(x, z, r):
            c = UNDER_ROAD
        elif water(x, z):
            c = OVER_WATER
        else:
            c = min(MAX_PLAIN, 1.2 + .04 * L)
        need.append(gy + c)
    env = [max(need[j] - GRADE * abs(us[i] - us[j]) * L for j in range(n)) for i in range(n)]
    decks[r['id']] = {'us': us, 'env': env, 'ga': ga, 'gb': gb, 'L': L}

# Node heights: the highest deck end that meets there.
ny = {}
for rid, d in decks.items():
    r = roads[rid]
    for nid, y in ((r['na'], max(d['env'][0], d['ga'])), (r['nb'], max(d['env'][-1], d['gb']))):
        ny[nid] = max(ny.get(nid, -1e9), y)

stats = defaultdict(int)
for rid, d in decks.items():
    r = roads[rid]
    YA, YB = ny[r['na']], ny[r['nb']]
    dy = []
    for u, e in zip(d['us'], d['env']):
        y = max(e, YA + (YB - YA) * u)
        dy.append(round(y - (d['ga'] + (d['gb'] - d['ga']) * u), 2))
    # resample evenly, about one sample per 10 m
    m = max(2, int(math.ceil(d['L'] / 10)) + 1)
    def at(u):
        f = u * (len(dy) - 1); i = min(len(dy) - 2, int(f))
        return dy[i] + (dy[i + 1] - dy[i]) * (f - i)
    dy = [round(at(i / (m - 1)), 2) for i in range(m)]
    if max(dy) > .3:
        for fr in r['frags']:
            fr['deck'] = dy
        stats['lifted'] += 1
    stats['bridges'] += 1

# ---- approach ramps
ramps = defaultdict(list)  # rid -> [s, d0, dy, len]


def ramp_from(nid, lift):
    lenR = max(20.0, min(180.0, lift / RAMP_GRADE))
    todo = [(nid, None, 0.0)]
    seen = set()
    while todo:
        n, came, d0 = todo.pop()
        ends = [(rid, e) for rid, e in nodes[n]['ends'] if not roads[rid]['bridge'] and rid != came]
        if came is not None and len(ends) != 1:
            continue  # chain only through simple continuations
        for rid, e in ends:
            if (rid, e) in seen:
                continue
            seen.add((rid, e))
            r = roads[rid]
            s = r['s0'] if e == 0 else r['s1']
            ramps[rid].append([round(s, 2), round(d0, 2), round(lift, 2), round(lenR, 1)])
            far = d0 + (r['s1'] - r['s0'])
            if far < lenR:
                todo.append((r['nb'] if e == 0 else r['na'], rid, far))


for nid, y in ny.items():
    p = nodes[nid]['p']
    lift = y - ground(*p)
    if lift > .3:
        ramp_from(nid, lift)
        stats['ramped nodes'] += 1
for rid, rs in ramps.items():
    for fr in roads[rid]['frags']:
        fr['ramp'] = rs
    stats['ramped roads'] += 1
print(dict(stats))

if not a.dry_run:
    for key, t in tiles.items():
        path = os.path.join(a.dir, 'tiles', key + '.json')
        text = json.dumps(t, ensure_ascii=False, separators=(',', ':')) + '\n'
        if open(path).read() != text:
            open(path, 'w').write(text)
    ip = os.path.join(a.dir, 'index.json')
    h = hashlib.sha256(open(os.path.join(a.dir, index['terrain']['file']), 'rb').read())
    h.update(open(os.path.join(a.dir, index['cover']), 'rb').read())
    for key in index['keys']:
        h.update((key + '.json').encode('ascii'))
        h.update(open(os.path.join(a.dir, 'tiles', key + '.json'), 'rb').read().replace(b'\r\n', b'\n'))
    index['version'] = h.hexdigest()[:16]
    index['bridgeDecks'] = {'tool': 'tools/build_daejeon_bridge_decks.py', **stats}
    open(ip, 'w').write(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
    print('version', index['version'])
