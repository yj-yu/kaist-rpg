"""Sample roof colours of every Daejeon building from aerial imagery (koreaworld sample-rooftop-colors 방식).

Esri World Imagery z17 타일(약 1 m/px)을 미리 내려받아 두고(--imagery, {z}/{x}/{y}.jpg),
건물 외곽선을 1 px 안쪽으로 줄인 자리의 화소에서 그림자(어두운 25%)와 반사(밝은 5%)를 빼고 중앙값을 잡는다.
항공사진의 옅은 안개를 걷어내고(검은점 보정, 채도 1.15배) 4-4-4비트 색(16진수 세 자리)으로 줄여
content/daejeon/roofs/<tile>.json {"v": 지도판, "r": {건물 id: "rgb"}}에 쓴다. 사진 자체는 저장소에 넣지 않는다.
항공사진은 정사 보정이 안 되어 높은 건물의 지붕이 한쪽으로 밀려 있다. z13 구역(약 4 km)마다 높이 15~60 m 건물에서
"지붕 안 색이 가장 고른" 기울기(높이 1 m당 화소 이동)를 찾아, 건물 높이만큼 외곽선을 옮겨 표본을 뜬다.

Usage: python3 tools/build_daejeon_roof_colors.py --imagery /tmp/esri [--out content/daejeon/roofs]
Needs: Pillow, numpy
"""
import argparse, glob, json, math, os, collections
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument('--imagery', required=True)
ap.add_argument('--tiles', default='content/daejeon/tiles')
ap.add_argument('--out', default='content/daejeon/roofs')
ap.add_argument('--zoom', type=int, default=17)
a = ap.parse_args()

KX = 111320 * math.cos(math.radians(36.37))
Z = a.zoom
N = 2 ** Z


def to_px(x, z):
    lat, lon = 36.37 - z / 110574, 127.361 + x / KX
    px = (lon + 180) / 360 * N * 256
    py = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * N * 256
    return px, py


cache = collections.OrderedDict()


def tile(tx, ty):
    k = (tx, ty)
    if k in cache:
        cache.move_to_end(k)
        return cache[k]
    p = f'{a.imagery}/{Z}/{tx}/{ty}.jpg'
    try:
        im = np.asarray(Image.open(p).convert('RGB'))
    except Exception:
        im = None
    cache[k] = im
    if len(cache) > 400:
        cache.popitem(last=False)
    return im


def patch(x0, y0, w, h):
    """Mosaic of imagery pixels [x0, x0+w) x [y0, y0+h) in global pixel space (None where missing)."""
    out = np.zeros((h, w, 3), np.uint8)
    ok = np.zeros((h, w), bool)
    for ty in range(y0 // 256, (y0 + h - 1) // 256 + 1):
        for tx in range(x0 // 256, (x0 + w - 1) // 256 + 1):
            im = tile(tx, ty)
            if im is None:
                continue
            ax, ay = max(x0, tx * 256), max(y0, ty * 256)
            bx, by = min(x0 + w, tx * 256 + 256), min(y0 + h, ty * 256 + 256)
            out[ay - y0:by - y0, ax - x0:bx - x0] = im[ay - ty * 256:by - ty * 256, ax - tx * 256:bx - tx * 256]
            ok[ay - y0:by - y0, ax - x0:bx - x0] = True
    return out, ok


def calibrate(rgb):
    c = np.clip((rgb - 10.0) / (245.0 - 10.0), 0, 1)
    l = c.mean()
    c = np.clip(l + (c - l) * 1.15, 0, 1)
    return c


def sample(poly, off=(0, 0), stat=False):
    pts = [(p[0] + off[0], p[1] + off[1]) for p in (to_px(x, z) for x, z in poly)]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    x0, y0 = int(math.floor(min(xs))) - 1, int(math.floor(min(ys))) - 1
    w, h = int(math.ceil(max(xs))) - x0 + 2, int(math.ceil(max(ys))) - y0 + 2
    if w > 600 or h > 600:
        return None
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).polygon([(px - x0, py - y0) for px, py in pts], fill=255)
    m = np.asarray(mask) > 0
    if m.sum() >= 30:  # 1 px 안쪽(처마, 난간 그림자, 외곽선 어긋남 피하기)
        m = np.asarray(mask.filter(ImageFilter.MinFilter(3))) > 0
    img, ok = patch(x0, y0, w, h)
    m &= ok
    if m.sum() < 4:
        return None
    px = img[m].astype(np.float64)
    lum = px @ np.array([.299, .587, .114])
    if stat:
        return lum.std() if len(lum) >= 12 else None
    lo, hi = np.percentile(lum, 25), np.percentile(lum, 95)
    sel = px[(lum >= lo) & (lum <= hi)]
    if len(sel) < 3:
        sel = px
    c = calibrate(np.median(sel, axis=0))
    q = np.clip(np.round(c * 15), 0, 15).astype(int)
    return '%x%x%x' % tuple(q)


def region(b):
    px, py = to_px(*b['c'])
    return int(px // 256) >> 4, int(py // 256) >> 4


# 1) 구역별 기울기 찾기
keys0 = sorted(os.path.basename(f)[:-5] for f in glob.glob(a.tiles + '/*.json'))
tall = collections.defaultdict(list)
for key in keys0:
    for b in json.load(open(f'{a.tiles}/{key}.json'))['b']:
        if 15 <= b.get('h', 0) <= 60:
            tall[region(b)].append(b)
GRID = [k * .08 for k in range(-5, 6)]


def fit(blds):
    import random
    random.seed(1)
    blds = random.sample(blds, min(60, len(blds)))
    best = None
    for lx in GRID:
        for ly in GRID:
            sc = [sample(b['p'], (lx * b['h'], ly * b['h']), True) for b in blds]
            sc = [v for v in sc if v is not None]
            if len(sc) < 10:
                continue
            v = float(np.median(sc))
            if best is None or v < best[0]:
                best = (v, lx, ly)
    return best


allt = [b for v in tall.values() for b in v]
g = fit(allt)
LEAN = {'*': (g[1], g[2])}
print('global lean px/m', LEAN['*'], flush=True)
for r, blds in tall.items():
    if len(blds) >= 40:
        f = fit(blds)
        if f:
            LEAN[r] = (f[1], f[2])
print('regions', len(LEAN) - 1, flush=True)


index = json.load(open(os.path.join(os.path.dirname(a.tiles), 'index.json')))
os.makedirs(a.out, exist_ok=True)
keys = sorted(os.path.basename(f)[:-5] for f in glob.glob(a.tiles + '/*.json'))
done = skipped = 0
hist = collections.Counter()
written = []
for i, key in enumerate(keys):
    t = json.load(open(f'{a.tiles}/{key}.json'))
    r = {}
    for b in t['b']:
        lx, ly = LEAN.get(region(b), LEAN['*'])
        h = b.get('h', 0)
        c = sample(b['p'], (lx * h, ly * h))
        if c:
            r[b['id']] = c
            hist[c] += 1
            done += 1
        else:
            skipped += 1
    if r:
        with open(f'{a.out}/{key}.json', 'w') as f:
            json.dump({'v': index['version'], 'r': r}, f, separators=(',', ':'), ensure_ascii=False)
        written.append(key)
    if i % 300 == 0:
        print(i, len(keys), done, skipped, flush=True)
json.dump({'schema': 1, 'version': index['version'], 'source': 'Esri World Imagery z%d' % Z, 'lean': {('%d_%d' % k if k != '*' else k): v for k, v in LEAN.items()}, 'keys': written},
          open(f'{a.out}/index.json', 'w'), separators=(',', ':'))
print('sampled', done, 'skipped', skipped, 'tiles', len(written))
print('top colours', hist.most_common(20))
