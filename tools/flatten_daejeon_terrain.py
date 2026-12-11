#!/usr/bin/env python3
"""대전 25 m 고도 격자(content/daejeon/terrain.png)에서 건물과 나무 높이 둔덕을 걷어 낸다.

Terrarium z12 타일은 도심에서 큰 건물 지붕과 가로수 수관 높이가 섞인 값이라 시청 앞 광장,
정부청사 남쪽처럼 평지에 5~10 m 둔덕이 생긴다. 시가지 칸에서 형태학 열기(최솟값 뒤 최댓값,
반경 R 칸)를 해 좁은 둔덕만 깎고, 넓은 산과 언덕은 남긴다. 결과는 부드럽게 이어 붙인다.

사용: python3 tools/flatten_daejeon_terrain.py [--radius 3] [--min-bump 1.0] [--dry-run]
원본은 git 기록에 있고, 같은 입력에 두 번 돌려도 결과가 거의 같다(열기는 멱등).
"""
import argparse, json, os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, 'content', 'daejeon')
BUILT, TREE = 50, 10


def decode(rgb):
    r, g = rgb[..., 0].astype(np.int32), rgb[..., 1].astype(np.int32)
    return ((r * 256 + g) - 32768) / 10.0


def encode(h, like):
    v = np.clip(np.round(h * 10).astype(np.int64) + 32768, 0, 65535)
    out = like.copy()
    out[..., 0] = (v >> 8).astype(np.uint8)
    out[..., 1] = (v & 255).astype(np.uint8)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--radius', type=int, default=6, help='열기 반경(칸, 25 m)')
    ap.add_argument('--min-bump', type=float, default=1.0)
    ap.add_argument('--dry-run', action='store_true')
    a = ap.parse_args()
    index = json.load(open(os.path.join(DIR, 'index.json')))
    rgb = np.array(Image.open(os.path.join(DIR, index['terrain']['file'])).convert('RGB'))
    cover = np.array(Image.open(os.path.join(DIR, index['cover'])).convert('RGB'))[..., 0]
    h = decode(rgb)
    size = 2 * a.radius + 1
    foot = np.ones((size, size), bool)
    opened = ndimage.grey_dilation(ndimage.grey_erosion(h, footprint=foot), footprint=foot)
    bump = h - opened
    # 시가지 비율: 반경 4칸 안 built-up 칸 비율. 나무 칸은 시가지에 둘러싸인 공원, 가로수만.
    urban = ndimage.uniform_filter((cover == BUILT).astype(float), size=9)
    eligible = ((cover == BUILT) | ((cover == TREE) & (urban > .45)) | ((cover != TREE) & (urban > .3)))
    weight = np.clip((bump - a.min_bump) / 2.0, 0, 1) * eligible
    weight = ndimage.gaussian_filter(weight, 1.0)
    flat = h - np.minimum(bump, 30.0) * np.clip(weight, 0, 1)
    changed = np.abs(flat - h) > .3
    print(f'cells changed {changed.sum()} of {h.size}; max cut {np.max(h - flat):.1f} m; '
          f'mean cut where changed {np.mean((h - flat)[changed]) if changed.any() else 0:.2f} m')
    for name, lat, lon in [('시청 광장', 36.349067, 127.385330), ('정부청사 남쪽', 36.3597, 127.3856), ('캠코 앞', 36.3576, 127.3874)]:
        x = (lon - 127.361) * 111320 * np.cos(np.radians(36.37)); z = (36.37 - lat) * 110574
        b = index['terrain']['bounds']; i = int(round((x - b[0]) / 25)); j = int(round((z - b[1]) / 25))
        win = (slice(j - 2, j + 3), slice(i - 2, i + 3))
        print(f'{name}: before {h[win].min():.1f}..{h[win].max():.1f}  after {flat[win].min():.1f}..{flat[win].max():.1f}')
    if not a.dry_run:
        path = os.path.join(DIR, index['terrain']['file'])
        Image.fromarray(encode(flat, rgb)).save(path, optimize=True)
        import hashlib
        # 타일을 다시 묶지 않으므로 index.version 대신 terrain.rev로 브라우저 캐시를 바꾼다.
        index['terrain']['rev'] = hashlib.sha256(open(path, 'rb').read()).hexdigest()[:10]
        # 자료 검사(audit_daejeon_storefronts.py)는 지형까지 묶은 index.version을 확인하므로 같이 고친다.
        h = hashlib.sha256(open(path, 'rb').read())
        h.update(open(os.path.join(DIR, index['cover']), 'rb').read())
        for key in index['keys']:
            h.update((key + '.json').encode('ascii'))
            h.update(open(os.path.join(DIR, 'tiles', key + '.json'), 'rb').read().replace(b'\r\n', b'\n'))
        index['version'] = h.hexdigest()[:16]
        index['terrain']['flattened'] ={'tool': 'tools/flatten_daejeon_terrain.py', 'radius': a.radius, 'minBump': a.min_bump}
        open(os.path.join(DIR, 'index.json'), 'w').write(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
        print('wrote', index['terrain']['file'], index['terrain']['rev'])


if __name__ == '__main__':
    main()
