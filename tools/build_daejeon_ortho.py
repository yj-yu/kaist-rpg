"""국토지리정보원 정사영상(GeoTIFF, Korea TM 중부원점 GRS80)을 게임 타일(500 m) 바닥 그림으로 바꾼다.

정사영상 파일(국토정보플랫폼 map.ngii.go.kr, data.go.kr 15059919, 이용허락범위 제한 없음)을 받아 두고
  python3 tools/build_daejeon_ortho.py 파일.tif [파일.tif ...] [--size 512] [--out content/daejeon/ortho]
게임 좌표(x = (lon-127.361)*111320*cos 36.37°, z = (36.37-lat)*110574)의 타일마다 size px JPEG를 만들고
(512면 약 1 m/px), 원본 범위가 타일을 다 덮을 때만 쓴다. 여러 도엽을 주면 이어 붙인다.
index.json에 keys와 출처를 적는다. 원본 tif는 저장소에 넣지 않는다. pyproj, numpy, Pillow 필요.
"""
import argparse, json, math, os, sys
import numpy as np
from PIL import Image
from pyproj import Transformer

Image.MAX_IMAGE_PIXELS = None
TM = "+proj=tmerc +lat_0=38 +lon_0=127 +k=1 +x_0=200000 +y_0=600000 +ellps=GRS80 +units=m +no_defs"
KX = 111320 * math.cos(math.radians(36.37))
KZ = 110574
TILE = 500


def read(path):
    im = Image.open(path)
    tags = im.tag_v2
    tie, scale = tags[33922], tags[33550]
    geo = str(tags.get(34737, ""))
    if "KOREA TM" not in geo.upper() and "Korea" not in geo:
        print("경고: 좌표계 이름을 확인하세요:", geo, file=sys.stderr)
    return {"im": im.convert("RGB"), "x0": tie[3], "y0": tie[4], "px": scale[0], "py": scale[1], "path": path}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("tifs", nargs="+")
    ap.add_argument("--size", type=int, default=512)
    ap.add_argument("--quality", type=int, default=80)
    ap.add_argument("--out", default="content/daejeon/ortho")
    a = ap.parse_args()
    to_tm = Transformer.from_crs("EPSG:4326", TM, always_xy=True)
    to_ll = Transformer.from_crs(TM, "EPSG:4326", always_xy=True)
    srcs = [read(p) for p in a.tifs]
    # 원본 배열을 한 번에 들고 있으면 커서, 도엽마다 따로 표본을 뜬다.
    arrays = [np.asarray(s["im"]) for s in srcs]
    tiles = set()
    for s in srcs:
        w, h = s["im"].size
        for fx, fy in ((0, 0), (1, 0), (0, 1), (1, 1)):
            lon, lat = to_ll.transform(s["x0"] + fx * w * s["px"], s["y0"] - fy * h * s["py"])
            tiles.add((math.floor((lon - 127.361) * KX / TILE), math.floor((36.37 - lat) * KZ / TILE)))
    txs = [t[0] for t in tiles]; tzs = [t[1] for t in tiles]
    os.makedirs(a.out, exist_ok=True)
    idx_path = os.path.join(a.out, "index.json")
    index = json.load(open(idx_path)) if os.path.exists(idx_path) else {"keys": []}
    keys = set(index["keys"])
    n = a.size
    g = (np.arange(n) + .5) / n * TILE
    written = 0
    for tx in range(min(txs), max(txs) + 1):
        for tz in range(min(tzs), max(tzs) + 1):
            gx, gz = np.meshgrid(tx * TILE + g, tz * TILE + g)
            lon = 127.361 + gx / KX
            lat = 36.37 - gz / KZ
            X, Y = to_tm.transform(lon, lat)
            out = np.zeros((n, n, 3), np.float32)
            got = np.zeros((n, n), bool)
            for s, arr in zip(srcs, arrays):
                h, w = arr.shape[:2]
                c = (X - s["x0"]) / s["px"] - .5
                r = (s["y0"] - Y) / s["py"] - .5
                inside = (c >= 0) & (r >= 0) & (c < w - 1) & (r < h - 1) & ~got
                if not inside.any():
                    continue
                # 겹선형 보간. 512 px(약 1 m)로 줄일 때 원본 2x2 평균을 먼저 하면 덜 거칠다.
                ci, ri = c[inside], r[inside]
                c0, r0 = np.floor(ci).astype(int), np.floor(ri).astype(int)
                fc, fr = (ci - c0)[:, None], (ri - r0)[:, None]
                v = (arr[r0, c0] * (1 - fc) * (1 - fr) + arr[r0, c0 + 1] * fc * (1 - fr) +
                     arr[r0 + 1, c0] * (1 - fc) * fr + arr[r0 + 1, c0 + 1] * fc * fr)
                out[inside] = v
                got |= inside
            if got.mean() < .995:
                continue
            key = f"{tx}_{tz}"
            Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(os.path.join(a.out, key + ".jpg"), quality=a.quality, optimize=True)
            keys.add(key)
            written += 1
    index.update({
        "keys": sorted(keys), "size": n, "tile": TILE,
        "source": "국토지리정보원 정사영상(국토정보플랫폼, data.go.kr 15059919), 이용허락범위 제한 없음",
        "tool": "tools/build_daejeon_ortho.py",
    })
    json.dump(index, open(idx_path, "w"), ensure_ascii=False, indent=1)
    print(written, "tiles written,", len(keys), "in index")


if __name__ == "__main__":
    main()
