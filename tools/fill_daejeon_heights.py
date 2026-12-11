"""Replace placeholder heights of gap-filled Daejeon buildings (koreaworld fill-building-heights 방식).

fill_daejeon_buildings.py로 더한 OSM, Overture 외곽선 가운데 높이도 층수도 없던 건물(heightSource "estimated",
일괄 3.3 m 단층)은 실제와 맞는 경우가 드물다. 다음 순서로 고친다.
  1. 같은 용도(style)이고 바닥 넓이 구간이 같은, 반경 80 m 안의 실측 건물(KoreaWorld, VWorld 층수 기반)이 5동 이상이면 그 중앙 높이
  2. 없으면 대전 전체에서 같은 용도, 넓이 구간의 중앙 높이
고친 건물은 heightSource를 "estimated-neighbours" 또는 "estimated-citywide"로 바꿔 추정임을 남긴다.
넓이 40 m2 미만(창고, 부속 건물)은 단층 그대로 둔다. 타일을 고친 뒤 index.version을 다시 계산한다.

Usage: python3 tools/fill_daejeon_heights.py [--dir content/daejeon] [--dry-run]
"""
import argparse, glob, hashlib, json, os, statistics, collections, math

ap = argparse.ArgumentParser()
ap.add_argument('--dir', default='content/daejeon')
ap.add_argument('--dry-run', action='store_true')
a = ap.parse_args()
BINS = [0, 40, 80, 150, 300, 600, 1200, 1e18]


def area(p):
    return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) / 2


def bin_of(x):
    for i in range(len(BINS) - 1):
        if x < BINS[i + 1]:
            return i
    return len(BINS) - 2


tiles = {}
for f in sorted(glob.glob(os.path.join(a.dir, 'tiles', '*.json'))):
    tiles[os.path.basename(f)[:-5]] = json.load(open(f))
surveyed = collections.defaultdict(list)  # (style, bin) -> list of (x, z, h)
grid = collections.defaultdict(list)
CELL = 80
todo = []
for key, t in tiles.items():
    for b in t['b']:
        ar = area(b['p'])
        k = (b.get('style'), bin_of(ar))
        if b.get('heightSource') == 'estimated':
            todo.append((key, b, k, ar))
            continue
        if not str(b['id']).startswith('kr:'):
            continue
        surveyed[k].append(b['h'])
        grid[(math.floor(b['c'][0] / CELL), math.floor(b['c'][1] / CELL))].append((b['c'][0], b['c'][1], k, b['h']))
city = {k: statistics.median(v) for k, v in surveyed.items() if len(v) >= 20}
counts = collections.Counter()
changed = set()
for key, b, k, ar in todo:
    if ar < 40:
        counts['keptSmall'] += 1
        continue
    x, z = b['c']
    gi, gj = math.floor(x / CELL), math.floor(z / CELL)
    near = [h for di in (-1, 0, 1) for dj in (-1, 0, 1) for (bx, bz, bk, h) in grid.get((gi + di, gj + dj), [])
            if bk == k and (bx - x) ** 2 + (bz - z) ** 2 <= CELL * CELL]
    if len(near) >= 5:
        h, src = statistics.median(near), 'estimated-neighbours'
    elif k in city:
        h, src = city[k], 'estimated-citywide'
    else:
        counts['noEvidence'] += 1
        continue
    fl = max(1, round(h / 3.3))
    h = round(max(3.2, fl * 3.3 if abs(h - fl * 3.3) > 1.2 else h), 1)
    counts[src] += 1
    counts['raised' if h > b['h'] + .5 else 'same'] += 1
    b['h'], b['fl'], b['heightSource'] = h, fl, src
    changed.add(key)
print(dict(counts), 'tiles changed', len(changed))
if not a.dry_run and changed:
    for key in changed:
        with open(os.path.join(a.dir, 'tiles', key + '.json'), 'w') as f:
            json.dump(tiles[key], f, ensure_ascii=False, separators=(',', ':'))
    ip = os.path.join(a.dir, 'index.json')
    index = json.load(open(ip))
    h = hashlib.sha256(open(os.path.join(a.dir, index['terrain']['file']), 'rb').read())
    h.update(open(os.path.join(a.dir, index['cover']), 'rb').read())
    for key in index['keys']:
        h.update((key + '.json').encode('ascii'))
        h.update(open(os.path.join(a.dir, 'tiles', key + '.json'), 'rb').read().replace(b'\r\n', b'\n'))
    index['version'] = h.hexdigest()[:16]
    index['heightsFilled'] = {'tool': 'tools/fill_daejeon_heights.py', **counts}
    open(ip, 'w').write(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
    print('version', index['version'])
