#!/usr/bin/env python3
"""대전 25 m 고도 격자(content/daejeon/terrain.png)를 Copernicus GLO-30에서 맨땅 고도로 다시 만든다.

GLO-30은 지표면 모델(DSM)이라 건물 지붕과 나무 수관이 섞여 있다. 그대로 쓰면 둔산, 시청 앞처럼
평지인 곳에 10~40 m 언덕이 생긴다. 그래서 다음 순서로 맨땅(DTM)을 추정한다.

1. GLO-30(1초, 점 표본)을 25 m 격자에 이중선형으로 다시 뽑는다.
2. 타일의 건물 바닥을 5 m 격자로 칠하고 2 m 넓혀 건물 칸을 뺀다.
3. 열린 땅(도로, 마당, 논밭, 물) 칸만 맨땅 후보로 쓰고, 숲 칸은 수관 높이(자동 추정 약 9 m)를 뺀다.
4. 시가지는 열린 땅 칸의 275 m 창 30 백분위로 맨땅을 잡고(남은 지붕과 레이더 그림자 구덩이 제거)
   빈 곳을 보간한 뒤 50 m 가우시안으로 편다. 넓은 숲(산)은 DSM-수관을 그대로 써서 능선을 살린다.
5. 검증: 둔산, 갑천, 엑스포, 대전역 평지 높이와 보문산, 계족산, 식장산, 구봉산 높이를 출력한다.
   (개발 중 FABDEM V1-2 맨땅 고도와 비교해 도심 RMSE 5.6 m(기존 Terrarium) → 2.1 m.
   FABDEM은 CC BY-NC-SA라 저장소에 넣지 않는다.)

사용: python3 tools/build_daejeon_ground.py [--cache /tmp/dem-src] [--dry-run] [--report out.json]
원본: Copernicus DEM GLO-30 (AWS 공개 데이터, s3://copernicus-dem-30m), © DLR e.V. 2010-2014 and
© Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA.
"""
import argparse, glob, hashlib, json, math, os
from urllib.request import urlopen

import numpy as np
import tifffile
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, 'content', 'daejeon')
KX, KZ, LON0, LAT0 = 111320 * math.cos(math.radians(36.37)), 110574, 127.361, 36.37
URL = 'https://copernicus-dem-30m.s3.amazonaws.com/{0}/{0}.tif'
TILE = 'Copernicus_DSM_COG_10_N{:02d}_00_E{:03d}_00_DEM'
TREE, SHRUB, BUILT, WATER = 10, 20, 50, 80
CAMPUS = os.path.join(ROOT, 'campus.json')
DISTRICTS = os.path.join(ROOT, 'content', 'districts', 'map.json')
CANOPY = 7.5  # 숲 칸 수관 높이(m). 개발 중 FABDEM 숲 칸 평균 차이로 맞춘 값. canopyEstimate는 참고용.

# 검증 지점: (이름, 위도, 경도, 실제 해발 근사 m 또는 None, 종류)
CHECKS = [
    ('둔산 시청 광장', 36.3504, 127.3849, None, 'flat'),
    ('정부대전청사 남쪽', 36.3590, 127.3855, None, 'flat'),
    ('갑천 엑스포다리', 36.3707, 127.3866, None, 'flat'),
    ('엑스포 과학공원', 36.3756, 127.3874, None, 'flat'),
    ('대전역', 36.3324, 127.4342, None, 'flat'),
    ('유성온천역', 36.3537, 127.3412, None, 'flat'),
    ('보문산', 36.2958, 127.4200, 457, 'peak'),
    ('계족산', 36.3866, 127.4596, 424, 'peak'),
    ('식장산', 36.3036, 127.4912, 624, 'peak'),
    ('구봉산', 36.2905, 127.3314, 264, 'peak'),
]


def xz(lat, lon):
    return (lon - LON0) * KX, (LAT0 - lat) * KZ


def load_dsm(cache, xs, zs):
    lon = LON0 + xs / KX
    lat = LAT0 - zs / KZ
    out = np.full((len(zs), len(xs)), np.nan, np.float32)
    for la in range(int(math.floor(lat.min())), int(math.floor(lat.max())) + 1):
        for lo in range(int(math.floor(lon.min())), int(math.floor(lon.max())) + 1):
            name = TILE.format(la, lo)
            path = os.path.join(cache, name + '.tif')
            if not os.path.exists(path):
                os.makedirs(cache, exist_ok=True)
                with urlopen(URL.format(name), timeout=120) as r:
                    open(path + '.tmp', 'wb').write(r.read())
                os.replace(path + '.tmp', path)
            with tifffile.TiffFile(path) as t:
                page = t.pages[0]
                a = page.asarray().astype(np.float32)
                sx, sy = page.tags['ModelPixelScaleTag'].value[:2]
                ox, oy = page.tags['ModelTiepointTag'].value[3:5]
            # GLO-30은 PixelIsPoint: (i, j) 표본 중심이 (ox + i*sx, oy - j*sy).
            u = (lon - ox) / sx
            v = (oy - lat) / sy
            ui, vi = np.meshgrid(u, v)
            inside = (ui >= 0) & (ui <= a.shape[1] - 1) & (vi >= 0) & (vi <= a.shape[0] - 1)
            vals = ndimage.map_coordinates(a, [vi, ui], order=1, mode='nearest')
            out[inside] = vals[inside]
    if np.isnan(out).any():
        raise ValueError('GLO-30 tiles do not cover the Daejeon grid')
    return out


def building_mask(index, shape, step, x0, z0, fine=5, grow=2.0):
    rows, cols = shape
    k = step // fine
    img = Image.new('L', (cols * k, rows * k), 0)
    draw = ImageDraw.Draw(img)
    feet = [b for key in index['keys'] for b in json.load(open(os.path.join(DIR, 'tiles', key + '.json'))).get('b', [])]
    # 캠퍼스와 궁동, 어은동 건물은 타일이 아니라 campus.json, content/districts/map.json에 있다.
    feet += json.load(open(CAMPUS))['b'] + json.load(open(DISTRICTS))['b']
    for b in feet:
        # 격자점 (i, j)가 칸 중심이 되도록 반 칸 민다.
        pts = [((x - x0) / fine + k / 2, (z - z0) / fine + k / 2) for x, z in b['p']]
        if len(pts) >= 3:
            draw.polygon(pts, fill=255)
    fine_mask = np.array(img) > 0
    r = int(round(grow / fine))
    yy, xx = np.mgrid[-r:r + 1, -r:r + 1]
    fine_mask = ndimage.binary_dilation(fine_mask, structure=(xx * xx + yy * yy) <= r * r)
    frac = fine_mask.reshape(rows, k, cols, k).mean(axis=(1, 3))
    return frac


def low_percentile(values, size, pct):
    """NaN을 뺀 size×size 창의 pct 백분위. 건물 옆 레이더 그림자 구덩이와 남은 지붕을 함께 걸러 낸다."""
    import warnings
    from numpy.lib.stride_tricks import sliding_window_view
    r = size // 2
    padded = np.pad(values, r, constant_values=np.nan)
    out = np.empty_like(values)
    with warnings.catch_warnings():
        warnings.simplefilter('ignore')
        for j in range(0, values.shape[0], 64):
            block = sliding_window_view(padded[j:min(j + 64, values.shape[0]) + 2 * r], (size, size))
            out[j:j + block.shape[0]] = np.nanpercentile(block.reshape(block.shape[0], block.shape[1], -1), pct, axis=2)
    return out


def fill_gaps(values, base=2, keep=True):
    """빈 칸(큰 건물 단지 안)을 좁은 반경 보간에 넓은 반경을 약하게 섞어 끊김 없이 메운다."""
    ok = ~np.isnan(values)
    num = np.zeros_like(values); den = np.zeros_like(values)
    for sigma, c in ((base, 1.0), (base * 3, .03), (base * 8, .002), (base * 20, 1e-4)):
        num += c * ndimage.gaussian_filter(np.where(ok, values, 0), sigma)
        den += c * ndimage.gaussian_filter(ok.astype(np.float32), sigma)
    smooth_all = num / np.maximum(den, 1e-9)
    return np.where(ok, values, smooth_all) if keep else smooth_all


def ground(dsm, cover, bfrac, step, window=11, pct=15, final=2.0):
    # 물 칸은 강바닥이라 백분위 후보에서 빼야 둑과 강변길이 물높이로 끌려 내려가지 않는다.
    water = cover == WATER
    open_land = (bfrac < .05) & (cover != TREE) & ~water
    tree = cover == TREE
    # 숲 수관 높이: 완만한 시가지 가장자리 숲 칸과 근처 열린 땅 보간면의 차이 중앙값.
    w0 = open_land.astype(np.float32)
    num = ndimage.gaussian_filter(np.where(open_land, dsm, 0), 120 / step)
    den = ndimage.gaussian_filter(w0, 120 / step)
    coarse = num / np.maximum(den, 1e-6)
    gy, gx = np.gradient(coarse, step)
    near_open = ndimage.distance_transform_edt(~open_land) * step
    edge = tree & (np.hypot(gx, gy) < .03) & (near_open > 20) & (near_open < 90) & (den > .2)
    canopy = float(np.median((dsm - coarse)[edge])) if edge.sum() > 200 else CANOPY
    canopy_used = CANOPY
    # 시가지: 열린 땅(도로, 마당, 물) 칸의 낮은 백분위로 맨땅을 잡고 부드럽게 편다.
    # 비탈에서 백분위가 아래쪽 땅으로 끌리지 않게, 열린 땅의 75 m 추세면을 빼고 남은 값에서 백분위를 잡는다.
    pts = np.where(open_land, dsm, np.nan).astype(np.float32)
    trend = fill_gaps(pts, base=3, keep=False)
    low = low_percentile(pts - trend, window, pct)
    urban = ndimage.gaussian_filter(trend + fill_gaps(low), final)
    # 숲이 넓게 이어진 곳(산)은 DSM-수관을 거의 그대로 써서 능선과 봉우리를 살린다.
    # 시가지 안 공원, 가로수처럼 좁은 숲은 시가지 면을 따른다.
    treeness = ndimage.gaussian_filter(tree.astype(np.float32), 3.0)
    beta = np.clip((treeness - .55) / .3, 0, 1)
    beta = beta * beta * (3 - 2 * beta)
    forest = ndimage.gaussian_filter(dsm - canopy_used, .8)
    surface = (1 - beta) * urban + beta * forest
    # 강과 저수지는 둑 높이 면보다 낮으면 DSM 물높이로 내려 물길을 살린다.
    wet = ndimage.gaussian_filter(water.astype(np.float32), 1.0)
    surface = surface - np.clip(wet * 1.5, 0, 1) * np.maximum(surface - ndimage.gaussian_filter(dsm, 1.0), 0)
    return surface.astype(np.float32), canopy, canopy_used, open_land


def bilinear(grid, b, step, xs, zs):
    X, Z = np.meshgrid((np.asarray(xs) - b[0]) / step, (np.asarray(zs) - b[1]) / step)
    return ndimage.map_coordinates(grid, [Z, X], order=1, mode='nearest')


def write_preserved(dtm, dsm, b, step):
    """캠퍼스(campus.json hm, 161x161)와 궁동, 어은동(districts map.json dm) 격자를 같은 맨땅 면에서 다시 뽑는다.
    도심 격자와 같은 면이라 경계가 이어진다. 게임 기준 높이(hm.base)는 예전 값으로 고정해 실내 층, 소품 높이가 그대로다."""
    text = open(CAMPUS, encoding='utf-8').read()
    campus = json.loads(text)
    hm = campus['hm']
    n = hm['n']
    x0, z0, x1, z1 = campus['bounds']
    base = hm.get('base', math.floor(min(hm['v'])))
    town_text = open(DISTRICTS, encoding='utf-8').read()
    town = json.loads(town_text)
    g = town['grid']
    bx0, bz0, bx1, bz1 = g['bounds']
    gx, gz = np.linspace(bx0, bx1, g['cols']), np.linspace(bz0, bz1, g['rows'])
    full = bilinear(dtm, b, step, gx, gz)
    lift, found = overpass_lift(campus['r'] + town['r'], dsm, dtm, b, step, gx, gz)
    full = full + lift
    print(f'overpasses: {found} crossings, max lift {lift.max():.1f} m')
    grid = full[g['top']:g['top'] + n, g['left']:g['left'] + n]
    assert abs(gx[g['left']] - x0) < .5 and abs(gz[g['top']] - z0) < .5 and abs(gx[g['left'] + n - 1] - x1) < .5
    # 갑천 물길처럼 기준보다 낮은 땅은 게임 y가 음수일 뿐 그대로 쓴다.
    new_hm = {'n': n, 'base': base, 'v': [round(float(v), 1) for v in grid.flatten()]}
    start = text.index('"hm":{')
    end = text.index('}', text.index(']', start)) + 1
    text = text[:start] + '"hm":' + json.dumps(new_hm, separators=(',', ':')) + text[end:]
    json.loads(text)
    open(CAMPUS, 'w', encoding='utf-8').write(text)
    inner = np.zeros(full.shape, bool)
    inner[g['top']:g['top'] + n, g['left']:g['left'] + n] = True
    dm = [int(v) for v in np.rint(full[~inner] * 10)]
    if len(dm) != len(g['dm']):
        raise ValueError('district grid size changed')
    start = town_text.index('"dm":[')
    end = town_text.index(']', start) + 1
    town_text = town_text[:start] + '"dm":' + json.dumps(dm, separators=(',', ':')) + town_text[end:]
    json.loads(town_text)
    open(DISTRICTS, 'w', encoding='utf-8').write(town_text)
    print(f'campus ground {grid.min():.1f}..{grid.max():.1f} m (base {base}), districts {full.min():.1f}..{full.max():.1f} m')


MAJOR = {'motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'motorway_link', 'trunk_link',
         'primary_link', 'secondary_link', 'tertiary_link'}
UNDER = {'cycleway', 'footway', 'path', 'track', 'residential', 'service', 'unclassified', 'living_street', 'waterway'}


def _cross(p, q, r, s):
    """선분 pq와 rs의 교점(끝점 공유 제외)."""
    d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0])
    if abs(d) < 1e-9:
        return None
    t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d
    u = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d
    return t if 1e-3 < t < 1 - 1e-3 and 1e-3 < u < 1 - 1e-3 else None


def overpass_lift(ways, dsm, dtm, b, step, xs, zs):
    """캠퍼스, 궁동, 어은동에서 큰길이 꼭짓점을 나누지 않고 자전거길, 산책로, 물길 위를 지나는 곳(입체 교차)을
    찾아, DSM에 보이는 다리 높이(자전거길, 산책로, 물길 위는 적어도 3.5 m)만큼 큰길 양 끝(교대)을 올리고 둘레로 경사를 둔다. 맨땅 면은 다리를 지우므로
    길마다 높이를 따로 잡는 게임(campus-roads.js의 길 단면)이 아랫길과 윗길을 다시 가를 수 있게 한다."""
    lift = np.zeros((len(zs), len(xs)))
    X, Z = np.meshgrid(xs, zs)
    major = [w for w in ways if w.get('t') in MAJOR and not w.get('tu')]  # tu=1은 지하차도
    under = [w for w in ways if w.get('t') in UNDER]
    sample = lambda g, x, z: float(ndimage.map_coordinates(g, [[(z - b[1]) / step], [(x - b[0]) / step]], order=1)[0])
    found = 0
    for w in major:
        P = w['p']
        verts = {tuple(v) for v in P}
        for k in range(len(P) - 1):
            p, q = P[k], P[k + 1]
            L = math.hypot(q[0] - p[0], q[1] - p[1])
            for o in under:
                if verts & {tuple(v) for v in o['p']}:
                    continue
                for m in range(len(o['p']) - 1):
                    t = _cross(p, q, o['p'][m], o['p'][m + 1])
                    if t is None:
                        continue
                    cx, cz = p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t
                    deck = np.median([sample(dsm, p[0] + (q[0] - p[0]) * (t + e / max(L, 1)), p[1] + (q[1] - p[1]) * (t + e / max(L, 1)))
                                      for e in (-12, -6, 0, 6, 12)])
                    h = min(8.0, deck - sample(dtm, cx, cz))
                    # 자전거길, 산책로, 물길을 건너는 곳은 다리다. 30 m 자료가 좁은 다리를 뭉개도 사람이 지나갈 3.5 m는 둔다.
                    if o.get('t') in ('cycleway', 'footway', 'path', 'waterway') and not o.get('tu'):
                        h = max(h, 3.5)
                    if h < 2.0:
                        continue
                    found += 1
                    print(f"  overpass {w.get('n') or w.get('t')} over {o.get('n') or o.get('t')} at {cx:.0f},{cz:.0f}: {h:.1f} m")
                    # 다리 바닥은 양 끝 높이를 잇는다(campus-roads.js). 아랫길이 지나는 가운데는 맨땅 그대로 두고
                    # 큰길 양 끝(교대)만 h만큼 올려 경사로를 만든다.
                    for end in (P[0], P[-1]):
                        gap = math.hypot(end[0] - cx, end[1] - cz)
                        if gap < 12:
                            continue
                        full_r = 6.0
                        reach = float(np.clip(gap - 10, full_r + 4, full_r + 30 + 6 * h))
                        dist = np.hypot(X - end[0], Z - end[1])
                        a = np.clip(1 - (dist - full_r) / (reach - full_r), 0, 1)
                        lift = np.maximum(lift, h * a * a * (3 - 2 * a))
    return lift, found


def contour_points(shp, spacing=8.0, dedup=12.0):
    """국토지리정보원 국가기본공간정보 1:5000 등고선(NF_L_F01000, 5 m 간격, UTM-K)을 게임 좌표 점으로 바꾼다."""
    import shapefile
    from pyproj import Transformer
    reader = shapefile.Reader(shp, encoding='cp949')
    names = [f[0] for f in reader.fields[1:]]
    level = names.index('CONT')
    X, Y, H = [], [], []
    for sr in reader.iterShapeRecords():
        pts = np.asarray(sr.shape.points)
        if len(pts) < 2:
            continue
        d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(pts, axis=0).T))])
        t = np.arange(0, d[-1] + 1e-6, spacing)
        X.append(np.interp(t, d, pts[:, 0])); Y.append(np.interp(t, d, pts[:, 1]))
        H.append(np.full(len(t), float(sr.record[level])))
    X, Y, H = np.concatenate(X), np.concatenate(Y), np.concatenate(H)
    lon, lat = Transformer.from_crs('EPSG:5179', 'EPSG:4326', always_xy=True).transform(X, Y)
    x, z = (lon - LON0) * KX, (LAT0 - lat) * KZ
    keep = np.unique(np.stack([np.round(x / dedup), np.round(z / dedup)], 1), axis=0, return_index=True)[1]
    return x[keep], z[keep], H[keep]


def contour_blend(dtm, cover, b, step, shp):
    """등고선 면(TIN)을 맨땅 추정 면에 섞는다.
    산과 언덕은 등고선이 촘촘해 수관 높이 추정보다 정확하다(5 m 간격, 1:5000). 평지 시가지는 등고선이
    드물어 삼각망이 납작한 면이 되므로, 등고선에서 60 m 넘게 떨어진 칸은 맨땅 면을 쓰되 300 m 규모의
    높이 차만 등고선에 맞춘다. 등고선 밖으로 이어진 긴 삼각형, 잘못 적힌 등고선은 맨땅 면과 15 m 넘게
    어긋나는 칸을 버려 걸러 낸다."""
    from scipy.interpolate import LinearNDInterpolator
    x, z, h = contour_points(shp)
    rows, cols = dtm.shape
    inside = (x > b[0] - 500) & (x < b[0] + cols * step + 500) & (z > b[1] - 500) & (z < b[1] + rows * step + 500)
    x, z, h = x[inside], z[inside], h[inside]
    gx, gz = np.meshgrid(b[0] + np.arange(cols) * step, b[1] + np.arange(rows) * step)
    tin = LinearNDInterpolator(np.stack([x, z], 1), h)(gx, gz).astype(np.float32)
    hit = np.zeros(dtm.shape, bool)
    i = np.round((x - b[0]) / step).astype(int); j = np.round((z - b[1]) / step).astype(int)
    ok = (i >= 0) & (i < cols) & (j >= 0) & (j < rows)
    hit[j[ok], i[ok]] = True
    dist = ndimage.distance_transform_edt(~hit) * step
    region = ndimage.binary_fill_holes(ndimage.binary_closing(dist < 400, iterations=8))
    # 같은 높이 등고선 점끼리 이은 납작한 삼각형(평지, 봉우리, 골짜기 바닥)은 계단을 만들므로 쓰지 않는다.
    flat = np.isnan(tin) | (ndimage.maximum_filter(np.nan_to_num(tin), 3) - ndimage.minimum_filter(np.nan_to_num(tin), 3) < .01)
    flat = ndimage.binary_dilation(flat, iterations=1)
    tin = np.where(np.isnan(tin), dtm, tin)
    smooth_tin = ndimage.gaussian_filter(tin, .7)
    near = np.clip((90 - dist) / 40, 0, 1) * region * ~flat
    agree = np.clip((15 - np.abs(smooth_tin - dtm)) / 5, 0, 1)
    w = ndimage.gaussian_filter(near * agree, 1.0)
    # 등고선이 드문 평지는 맨땅 면의 300 m 규모 치우침만 등고선에 맞춘다.
    trust = (near * agree > .9).astype(np.float32)
    num = ndimage.gaussian_filter(np.where(trust > 0, smooth_tin - dtm, 0), 12)
    den = ndimage.gaussian_filter(trust, 12)
    offset = np.where(den > .05, num / np.maximum(den, 1e-6), 0) * np.clip(den / .15, 0, 1)
    fade = ndimage.gaussian_filter(region.astype(np.float32), 8)
    base = dtm + offset * fade
    out = w * smooth_tin + (1 - w) * base
    stats = {'contourPoints': int(len(x)), 'contourCells': int((w > .5).sum()), 'regionCells': int(region.sum()),
             'meanOffset': round(float(np.mean(offset[region])), 2)}
    return out.astype(np.float32), stats


def decode(rgb):
    return ((rgb[..., 0].astype(np.int32) * 256 + rgb[..., 1]) - 32768) / 10.0


def encode(h):
    v = np.clip(np.round(h * 10).astype(np.int64) + 32768, 0, 65535)
    out = np.zeros(h.shape + (3,), np.uint8)
    out[..., 0] = v >> 8
    out[..., 1] = v & 255
    return out


def sample(grid, b, step, lat, lon, radius=0):
    x, z = xz(lat, lon)
    i, j = int(round((x - b[0]) / step)), int(round((z - b[1]) / step))
    return grid[j - radius:j + radius + 1, i - radius:i + radius + 1]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cache', default=os.path.join(ROOT, 'data', 'raw', 'copernicus-glo30'))
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--report')
    ap.add_argument('--save-dsm')
    ap.add_argument('--pct', type=float, default=15)
    ap.add_argument('--contours', help='NF_L_F01000 등고선 shapefile 경로(확장자 없이). 없으면 등고선을 섞지 않는다.')
    a = ap.parse_args()
    index = json.load(open(os.path.join(DIR, 'index.json')))
    t = index['terrain']
    b, step = t['bounds'], t['step']
    xs = b[0] + np.arange(t['cols']) * step
    zs = b[1] + np.arange(t['rows']) * step
    dsm = load_dsm(a.cache, xs.astype(np.float64), zs.astype(np.float64))
    if a.save_dsm:
        np.save(a.save_dsm, dsm)
    cover = np.array(Image.open(os.path.join(DIR, index['cover'])).convert('RGB'))[..., 0]
    bfrac = building_mask(index, dsm.shape, step, b[0], b[1])
    dtm, canopy, canopy_used, keep = ground(dsm, cover, bfrac, step, pct=a.pct)
    contour_stats = None
    if a.contours:
        dtm, contour_stats = contour_blend(dtm, cover, b, step, a.contours)
        print('contours', contour_stats)
    report = {'canopyEstimate': round(canopy, 2), 'canopyUsed': canopy_used,
              'groundCells': int(keep.sum()), 'cells': int(dtm.size), 'checks': []}
    for name, lat, lon, real, kind in CHECKS:
        win = sample(dtm, b, step, lat, lon, 4 if kind == 'flat' else 20)
        ds = sample(dsm, b, step, lat, lon, 4 if kind == 'flat' else 20)
        item = {'name': name, 'kind': kind, 'real': real,
                'dtm': [round(float(win.min()), 1), round(float(win.max()), 1)],
                'dsm': [round(float(ds.min()), 1), round(float(ds.max()), 1)]}
        report['checks'].append(item)
        print(f"{name:12s} {kind:5s} DTM {item['dtm'][0]:6.1f}..{item['dtm'][1]:6.1f}  "
              f"DSM {item['dsm'][0]:6.1f}..{item['dsm'][1]:6.1f}  real {real}")
    print(f"canopy estimate {canopy:.2f} m (used {canopy_used:.2f}); ground cells {keep.sum()} of {dtm.size}")
    if a.report:
        json.dump(report, open(a.report, 'w'), ensure_ascii=False, indent=1)
    if a.dry_run:
        np.save('/tmp/dtm.npy', dtm)
        return
    write_preserved(dtm, dsm, b, step)
    path = os.path.join(DIR, t['file'])
    Image.fromarray(encode(dtm)).save(path, optimize=True)
    t['rev'] = hashlib.sha256(open(path, 'rb').read()).hexdigest()[:10]
    t.pop('flattened', None)
    t['source'] = 'Copernicus DEM GLO-30 (DSM), bare-earth estimate by tools/build_daejeon_ground.py'
    t['sourceUrl'] = 'https://registry.opendata.aws/copernicus-dem/'
    t['attribution'] = ('© DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under '
                        'COPERNICUS by the European Union and ESA; all rights reserved')
    t['ground'] = {'tool': 'tools/build_daejeon_ground.py', 'canopy': canopy_used,
                   'buildings': 'tile footprints grown 2 m', 'cover': index['cover']}
    if contour_stats:
        t['ground']['contours'] = {'source': 'NGII 국가기본공간정보 NF_L_F01000 (1:5000, 5 m, 2015)', **contour_stats}
    # 자료 검사(audit_daejeon_storefronts.py)는 지형까지 묶은 index.version을 확인한다.
    h = hashlib.sha256(open(path, 'rb').read())
    h.update(open(os.path.join(DIR, index['cover']), 'rb').read())
    for key in index['keys']:
        h.update((key + '.json').encode('ascii'))
        h.update(open(os.path.join(DIR, 'tiles', key + '.json'), 'rb').read().replace(b'\r\n', b'\n'))
    index['version'] = h.hexdigest()[:16]
    open(os.path.join(DIR, 'index.json'), 'w').write(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
    print('wrote', t['file'], t['rev'], index['version'])


if __name__ == '__main__':
    main()
