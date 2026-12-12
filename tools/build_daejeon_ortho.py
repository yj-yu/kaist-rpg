"""국토지리정보원 정사영상(GeoTIFF, Korea TM 중부원점 GRS80)을 게임 타일(500 m) 바닥 그림으로 바꾼다.

정사영상(국토정보플랫폼 map.ngii.go.kr, data.go.kr 15059919, 이용허락범위 제한 없음) 1:5000 도엽 tif를
한 폴더(또는 여러 경로)에 모아 두고
  python3 tools/build_daejeon_ortho.py 폴더나_파일 [...] [--size 512] [--quality 75] [--out content/daejeon/ortho]
게임 좌표(x = (lon-127.361)*111320*cos 36.37°, z = (36.37-lat)*110574)의 타일마다 size px JPEG를 만든다.
도엽은 구마다 나눠 올라오므로, 타일에 걸친 도엽 가운데 대전 도엽 목록(tools/daejeon_ortho_sheets.txt,
대전 경계에 닿는 1:5000 도엽 119장)에 든 것이 다 모였을 때만 그 타일을 쓴다. 이미 쓴 타일은 건너뛴다(--force로 다시).
대전 밖이라 영영 안 올 자리는 둘레 평균색으로 메운다. 도엽 번호는 위도 2자리 + 경도 끝 1자리
+ 1:50000 번호(1°를 4x4, 01~16) + 1:5000 번호(15'를 10x10, 001~100). 원본 tif는 저장소에 넣지 않는다.
pyproj, numpy, Pillow 필요.
"""
import argparse, glob, hashlib, json, math, os, re, sys
from collections import OrderedDict
import numpy as np
from PIL import Image
from pyproj import Transformer

Image.MAX_IMAGE_PIXELS = None
TM = "+proj=tmerc +lat_0=38 +lon_0=127 +k=1 +x_0=200000 +y_0=600000 +ellps=GRS80 +units=m +no_defs"
KX = 111320 * math.cos(math.radians(36.37))
KZ = 110574
TILE = 500
HERE = os.path.dirname(os.path.abspath(__file__))


def sheet_of(lat, lon):
    la, lo = math.floor(lat), math.floor(lon)
    r50, c50 = int((la + 1 - lat) // .25), int((lon - lo) // .25)
    top, left = la + 1 - r50 * .25, lo + c50 * .25
    r5, c5 = int((top - lat) // .025), int((lon - left) // .025)
    return f"{la}{lo % 10}{r50 * 4 + c50 + 1:02d}{r5 * 10 + c5 + 1:03d}"


def header(path):
    im = Image.open(path)
    t = im.tag_v2
    tie, scale = t[33922], t[33550]
    w, h = im.size
    m = re.search(r"(\d{8})", os.path.basename(path))
    return {"path": path, "x0": tie[3], "y0": tie[4], "px": scale[0], "py": scale[1], "w": w, "h": h,
            "sheet": m.group(1) if m else None}


class Cache:
    def __init__(self, n=6):
        self.n, self.d = n, OrderedDict()

    def get(self, s):
        p = s["path"]
        if p in self.d:
            self.d.move_to_end(p)
            return self.d[p]
        arr = np.asarray(Image.open(p).convert("RGB"))
        self.d[p] = arr
        if len(self.d) > self.n:
            self.d.popitem(last=False)
        return arr


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("inputs", nargs="+")
    ap.add_argument("--size", type=int, default=512)
    ap.add_argument("--quality", type=int, default=75)
    ap.add_argument("--out", default="content/daejeon/ortho")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    paths = []
    for p in a.inputs:
        paths += sorted(glob.glob(os.path.join(p, "**", "*.tif"), recursive=True)) if os.path.isdir(p) else [p]
    srcs = [header(p) for p in paths]
    # 같은 도엽이 둘이면 마지막 것(보통 더 최근 촬영)을 쓴다.
    by_sheet = {}
    for s in srcs:
        by_sheet[s["sheet"] or s["path"]] = s
    srcs = list(by_sheet.values())
    wanted = set(open(os.path.join(HERE, "daejeon_ortho_sheets.txt")).read().split())
    have = {s["sheet"] for s in srcs}
    print(len(srcs), "sheets given,", len(have & wanted), "of", len(wanted), "Daejeon sheets", file=sys.stderr)
    to_tm = Transformer.from_crs("EPSG:4326", TM, always_xy=True)
    to_ll = Transformer.from_crs(TM, "EPSG:4326", always_xy=True)
    tiles = set()
    for s in srcs:
        for fx in np.linspace(0, 1, 6):
            for fy in np.linspace(0, 1, 6):
                lon, lat = to_ll.transform(s["x0"] + fx * s["w"] * s["px"], s["y0"] - fy * s["h"] * s["py"])
                tiles.add((math.floor((lon - 127.361) * KX / TILE), math.floor((36.37 - lat) * KZ / TILE)))
    os.makedirs(a.out, exist_ok=True)
    idx_path = os.path.join(a.out, "index.json")
    index = json.load(open(idx_path)) if os.path.exists(idx_path) else {"keys": []}
    keys = set(index["keys"])
    cache = Cache()
    n = a.size
    g = (np.arange(n) + .5) / n * TILE
    written = waiting = 0
    for tx, tz in sorted(tiles):
        key = f"{tx}_{tz}"
        if key in keys and not a.force:
            continue
        # 이 타일에 걸친 대전 도엽이 다 왔는지 본다.
        need = set()
        for fx in (.02, .5, .98):
            for fz in (.02, .5, .98):
                need.add(sheet_of(36.37 - (tz + fz) * TILE / KZ, 127.361 + (tx + fx) * TILE / KX))
        if (need & wanted) - have:
            waiting += 1
            continue
        gx, gz = np.meshgrid(tx * TILE + g, tz * TILE + g)
        X, Y = to_tm.transform(127.361 + gx / KX, 36.37 - gz / KZ)
        out = np.zeros((n, n, 3), np.float32)
        got = np.zeros((n, n), bool)
        for s in srcs:
            c = (X - s["x0"]) / s["px"] - .5
            r = (s["y0"] - Y) / s["py"] - .5
            inside = (c >= 0) & (r >= 0) & (c < s["w"] - 1) & (r < s["h"] - 1) & ~got
            if not inside.any():
                continue
            arr = cache.get(s)
            ci, ri = c[inside], r[inside]
            c0, r0 = np.floor(ci).astype(int), np.floor(ri).astype(int)
            fc, fr = (ci - c0)[:, None], (ri - r0)[:, None]
            v = (arr[r0, c0] * (1 - fc) * (1 - fr) + arr[r0, c0 + 1] * fc * (1 - fr) +
                 arr[r0 + 1, c0] * (1 - fc) * fr + arr[r0 + 1, c0 + 1] * fc * fr)
            # 도엽 가장자리의 빈 칸(검정, 흰색 테두리)은 받지 않는다.
            blank = (v.sum(1) < 6) | (v.min(1) > 250)
            idx = np.flatnonzero(inside)
            o = out.reshape(-1, 3)
            o[idx[~blank]] = v[~blank]
            gflat = got.reshape(-1)
            gflat[idx[~blank]] = True
        cover = got.mean()
        if cover < .02:
            continue
        if cover < 1:
            out[~got] = out[got].mean(0)
        Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(os.path.join(a.out, key + ".jpg"), quality=a.quality, optimize=True)
        keys.add(key)
        written += 1
    index.update({
        "keys": sorted(keys, key=lambda k: tuple(map(int, k.split("_")))), "size": n, "tile": TILE,
        "sheets": sorted(set(index.get("sheets", [])) | (have & wanted)),
        "source": "국토지리정보원 정사영상(국토정보플랫폼, data.go.kr 15059919), 이용허락범위 제한 없음",
        "tool": "tools/build_daejeon_ortho.py",
    })
    index["version"] = hashlib.sha256("|".join(index["keys"]).encode()).hexdigest()[:10]
    json.dump(index, open(idx_path, "w"), ensure_ascii=False, indent=1)
    print(written, "tiles written,", waiting, "waiting for neighbour sheets,", len(keys), "in index")


if __name__ == "__main__":
    main()
