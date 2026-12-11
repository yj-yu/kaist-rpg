#!/usr/bin/env python3
"""대전 시내 큰 지도(M 키 지도)의 바탕 그림 타일과 검색 목록을 만든다.

사용: python3 tools/build_daejeon_mapraster.py [--levels 0,1]

입력(모두 저장소 안):
  content/daejeon/cover.png, terrain.png   25 m 토지 피복(ESA WorldCover), 지형(Copernicus GLO-30) -> 바탕색과 음영
  content/daejeon/green/<tx>_<tz>.json      공원, 단지, 물, 숲 면(Overture, © OpenStreetMap contributors)
  content/daejeon/tiles/<tx>_<tz>.json      도로, 건물 윤곽
  content/daejeon/{destinations,placesigns,metro}.json, bus/routes.json, bldreg/, shops/  검색 목록
출력:
  content/daejeon/map/<level>/<col>_<row>.jpg  512 px JPEG. 단계 0은 16 m/px, 1은 4 m/px.
  (더 가까운 확대는 게임이 tiles/*.json을 직접 그린다. 1.6 m/px 단계는 25 MB라 넣지 않았다.)
  content/daejeon/map/index.json               단계별 m/px, 칸 크기, 있는 칸 목록
  content/daejeon/map/search.json              [이름, 영어 이름 또는 "", x, z, 종류] 목록(검색창에 처음 글자를 칠 때 받는다)
좌표는 게임 세계 좌표(m, x 동쪽, z 남쪽).
"""
import argparse, glob, json, math, os, re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DJ = os.path.join(ROOT, 'content', 'daejeon')
OUT = os.path.join(DJ, 'map')
PX = 512
SS = 2  # 계단 현상을 줄이려고 두 배로 그린 뒤 줄인다.
LEVELS = [16.0, 4.0, 1.6]

COVER = {10: (191, 208, 166), 20: (200, 212, 174), 30: (212, 226, 184), 40: (228, 233, 198), 50: (232, 229, 220),
         60: (230, 224, 207), 70: (240, 240, 240), 80: (169, 205, 224), 90: (196, 220, 203), 95: (196, 220, 203), 100: (210, 220, 200)}
GREEN = {'apartments': (233, 228, 218), 'campus': (236, 230, 214), 'industrial': (228, 225, 226), 'school': (239, 227, 204),
         'park': (201, 219, 176), 'cemetery': (209, 220, 192), 'farmland': (228, 233, 200), 'wood': (188, 204, 166),
         'scrub': (200, 212, 174), 'grass': (207, 224, 182), 'garden': (207, 224, 182), 'golf': (195, 220, 165),
         'construction': (221, 214, 196), 'sand': (238, 227, 196), 'water': (169, 205, 224), 'plaza': (238, 234, 226),
         'parking': (220, 216, 208), 'playground': (214, 230, 192), 'turf': (185, 216, 157), 'dirt': (224, 207, 174),
         'court': (207, 224, 182), 'clay': (224, 185, 147), 'track': (224, 185, 147), 'railway': (217, 211, 207)}
ROAD = {'motorway': ((196, 150, 84), (242, 200, 121), 20), 'primary': ((198, 170, 112), (246, 220, 156), 18),
        'secondary': ((184, 176, 160), (255, 250, 236), 14), 'tertiary': ((184, 178, 166), (255, 255, 255), 8),
        'residential': ((196, 191, 181), (252, 251, 247), 5)}
ORDER = ['residential', 'tertiary', 'secondary', 'primary', 'motorway']
BUILD_FILL, BUILD_LINE = (207, 196, 178), (160, 150, 134)


def load(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def base_image(bounds, step):
    """25 m 칸 바탕색(피복) x 지형 음영."""
    cover = np.asarray(Image.open(os.path.join(DJ, 'cover.png')).convert('RGB'))[:, :, 0]
    rgb = np.zeros(cover.shape + (3,), np.float32)
    rgb[:] = COVER[50]
    for code, col in COVER.items():
        rgb[cover == code] = col
    t = np.asarray(Image.open(os.path.join(DJ, 'terrain.png')).convert('RGB')).astype(np.float32)
    h = ((t[:, :, 0] * 256 + t[:, :, 1]) - 32768) / 10.0
    gz, gx = np.gradient(h, step)
    # 북서쪽 빛. z는 남쪽이 +.
    lx, lz, ly = -0.5, -0.5, 0.707
    n = np.sqrt(gx * gx + gz * gz + 1)
    shade = (-gx * lx - gz * lz + ly) / n
    shade = np.clip(shade / 0.707, 0.55, 1.15)
    mult = 1 + (shade - 1) * 0.55
    rgb = np.clip(rgb * mult[:, :, None], 0, 255).astype(np.uint8)
    return Image.fromarray(rgb, 'RGB')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--levels', default='0,1')
    ap.add_argument('--quality', type=int, default=74)
    args = ap.parse_args()
    idx = load(os.path.join(DJ, 'index.json'))
    bounds = idx['bounds']
    x0, z0, x1, z1 = bounds
    step = idx['coverProvenance']['step']
    base = base_image(bounds, step)
    classes = load(os.path.join(DJ, 'green', 'index.json'))['classes']
    tsize = idx['tileSize']
    cache = {}

    def tile(kind, tx, tz):
        key = (kind, tx, tz)
        if key not in cache:
            p = os.path.join(DJ, kind, f'{tx}_{tz}.json')
            if len(cache) > 3000:
                cache.clear()
            cache[key] = load(p) if os.path.exists(p) else None
        return cache[key]

    os.makedirs(OUT, exist_ok=True)
    meta = {'schema': 1, 'bounds': bounds, 'px': PX, 'levels': [], 'source': 'tools/build_daejeon_mapraster.py',
            'attribution': '© OpenStreetMap contributors (ODbL), Overture Maps, ESA WorldCover 2021 (CC BY 4.0), Copernicus DEM'}
    old = os.path.join(OUT, 'index.json')
    if os.path.exists(old):
        prev = load(old)
        meta['levels'] = prev.get('levels', [])
    want = [int(v) for v in args.levels.split(',') if v != '']
    for lv in want:
        mpp = LEVELS[lv]
        span = PX * mpp
        cols, rows = math.ceil((x1 - x0) / span), math.ceil((z1 - z0) / span)
        d = os.path.join(OUT, str(lv))
        os.makedirs(d, exist_ok=True)
        for f in glob.glob(os.path.join(d, '*.jpg')):
            os.remove(f)
        have = []
        S = PX * SS
        sc = S / span
        for r in range(rows):
            for c in range(cols):
                ax, az = x0 + c * span, z0 + r * span
                # 바탕: 25 m 그림을 잘라 키운다.
                bx, bz = (ax - x0) / step, (az - z0) / step
                img = base.transform((S, S), Image.Transform.EXTENT, (bx, bz, bx + span / step, bz + span / step),
                                     resample=Image.Resampling.BILINEAR, fillcolor=(214, 222, 200)).convert('RGB')
                dr = ImageDraw.Draw(img)
                P = lambda x, z: ((x - ax) * sc, (z - az) * sc)
                txs = range(math.floor(ax / tsize), math.floor((ax + span) / tsize) + 1)
                tzs = range(math.floor(az / tsize), math.floor((az + span) / tsize) + 1)
                drawn = False
                for tx in txs:
                    for tz in tzs:
                        g = tile('green', tx, tz)
                        for a in (g or {}).get('a', []):
                            col = GREEN.get(classes[a[0]])
                            if not col or len(a) < 3:
                                continue
                            ring = a[2]
                            pts = [P(ring[i], ring[i + 1]) for i in range(0, len(ring) - 1, 2)]
                            if len(pts) >= 3:
                                dr.polygon(pts, fill=col)
                roads = {t: [] for t in ORDER}
                blds = []
                for tx in txs:
                    for tz in tzs:
                        t = tile('tiles', tx, tz)
                        if not t:
                            continue
                        for rd in t['r']:
                            if rd['t'] in roads:
                                roads[rd['t']].append(rd)
                        blds.extend(t['b'])
                if mpp >= 10:
                    roads['residential'] = []
                for casing in (True, False):
                    for t in ORDER:
                        line, fill, dw = ROAD[t]
                        for rd in roads[t]:
                            w = (rd.get('tags') or {}).get('width') or dw
                            wpx = w * sc
                            if mpp >= 10:
                                wpx = max(wpx, {'motorway': 3.2, 'primary': 2.8, 'secondary': 2.2, 'tertiary': 1.4}.get(t, 1) * SS)
                            else:
                                wpx = max(wpx, (2.4 if t != 'residential' else 1.6) * SS)
                            if casing:
                                wpx += 1.4 * SS
                            pts = [P(*p) for p in rd['p']]
                            dr.line(pts, fill=line if casing else fill, width=max(1, round(wpx)), joint='curve')
                            drawn = True
                if mpp < 10:
                    for b in blds:
                        pts = [P(*p) for p in b['p']]
                        if len(pts) >= 3:
                            dr.polygon(pts, fill=BUILD_FILL, outline=BUILD_LINE if mpp < 3 else None,
                                       width=1)
                            drawn = True
                if lv == 2 and not drawn:
                    continue
                out = img.resize((PX, PX), Image.Resampling.LANCZOS)
                out.save(os.path.join(d, f'{c}_{r}.jpg'), quality=args.quality, optimize=True, progressive=False)
                have.append(f'{c}_{r}')
            print('level', lv, 'row', r, '/', rows, flush=True)
        entry = {'level': lv, 'mpp': mpp, 'cols': cols, 'rows': rows, 'tiles': have if lv == 2 else None}
        meta['levels'] = [e for e in meta['levels'] if e['level'] != lv] + [entry]
        meta['levels'].sort(key=lambda e: e['level'])
    build_search(bounds)
    with open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, separators=(',', ':'))


JUNK = re.compile(r'^(\d|[가-힣]{1,2}동$|.*\d+-\d+|다세대|다가구|단독|근린|공동주택|주택|창고|.*\(?\d+동\)?$|[A-Za-z]?\d)')


def build_search(bounds):
    out = []
    seen = set()

    def add(name, en, x, z, kind):
        name = (name or '').strip()
        if not name or len(name) < 2:
            return
        key = (name, kind, round(x / 150), round(z / 150))
        if key in seen:
            return
        seen.add(key)
        out.append([name, en or '', round(x), round(z), kind])

    for p in load(os.path.join(DJ, 'destinations.json'))['places']:
        add(p['label'], p.get('en'), p['x'], p['z'], 'area')
    for t in load(os.path.join(DJ, 'placesigns.json'))['t']:
        add(t[1], t[2], t[3], t[4], 'place')
    for s in load(os.path.join(DJ, 'bus', 'routes.json'))['stops']:
        add(s[2], s[3] if len(s) > 3 else '', s[0], s[1], 'bus')
    # 건축물대장 건물 이름(단지, 빌딩). 같은 이름 건물은 가운데 한 점으로.
    groups = {}
    for f in glob.glob(os.path.join(DJ, 'bldreg', '*_*.json')):
        tx, tz = map(int, os.path.basename(f)[:-5].split('_'))
        names = {k: v[6] for k, v in load(f).get('b', {}).items() if len(v) > 6 and v[6]}
        if not names:
            continue
        tp = os.path.join(DJ, 'tiles', f'{tx}_{tz}.json')
        if not os.path.exists(tp):
            continue
        for b in load(tp)['b']:
            n = names.get(b['id'])
            if n and not JUNK.match(n):
                g = groups.setdefault((n, round(b['c'][0] / 600), round(b['c'][1] / 600)), [0, 0, 0])
                g[0] += b['c'][0]; g[1] += b['c'][1]; g[2] += 1
    for (n, _, _), g in groups.items():
        add(n, '', g[0] / g[2], g[1] / g[2], 'building')
    for f in glob.glob(os.path.join(DJ, 'shops', '*_*.json')):
        for s in load(f).get('s', []):
            add(s['name'], '', s['p'][0], s['p'][1], 'shop')
    with open(os.path.join(OUT, 'search.json'), 'w', encoding='utf-8') as f:
        json.dump({'schema': 1, 'kinds': ['area', 'place', 'bus', 'building', 'shop'], 'p': out}, f,
                  ensure_ascii=False, separators=(',', ':'))
    print('search', len(out))


if __name__ == '__main__':
    main()
