"""Bake Mapzen Terrarium samples into the existing KAIST local-metre projection."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import gzip
import hashlib
import json
import math
from pathlib import Path
import struct
from urllib.request import urlopen

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE_BOUNDS = (127.22, 36.18, 127.56, 36.51)
ZOOM, STEP, HALO = 12, 48, 550
URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{}/{}/{}.png"


def build(cache, output, offline):
    lon0, lat0 = json.loads((ROOT / "campus.json").read_text())["origin"]
    east_scale = 111320 * math.cos(math.radians(lat0))
    west, south, east, north = SOURCE_BOUNDS
    x0 = STEP * math.floor(((west - lon0) * east_scale - HALO) / STEP)
    z0 = STEP * math.floor(((lat0 - north) * 110574 - HALO) / STEP)
    # Two source centerlines extend outside their owning boundary tiles.
    # Include their furthest posts before projecting the DEM into the game.
    x0 = min(x0, STEP * math.floor(-13404.4 / STEP))  # kr:r:42:239:10
    z0 = min(z0, STEP * math.floor(-16205.1 / STEP))  # kr:r:63:234:2
    x1 = STEP * math.ceil(((east - lon0) * east_scale + HALO) / STEP)
    z1 = STEP * math.ceil(((lat0 - south) * 110574 + HALO) / STEP)
    lon = lon0 + np.arange(x0, x1 + 1, STEP) / east_scale
    lat = lat0 - np.arange(z0, z1 + 1, STEP) / 110574
    extent = 256 * 2**ZOOM
    # Terrarium pixels are area samples: the first pixel centre is at pixel 0.5.
    u = (lon + 180) / 360 * extent - .5
    v = (1 - np.arcsinh(np.tan(np.deg2rad(lat))) / np.pi) * extent / 2 - .5
    tx0, tx1 = int(u.min()) // 256, (int(u.max()) + 1) // 256
    ty0, ty1 = int(v.min()) // 256, (int(v.max()) + 1) // 256
    tiles = [(x, y) for y in range(ty0, ty1+1) for x in range(tx0, tx1+1)]
    mosaic = np.empty(((ty1-ty0+1)*256, (tx1-tx0+1)*256), dtype=np.float32)
    cache.mkdir(parents=True, exist_ok=True)

    def read_tile(coord):
        x, y = coord
        file = cache / f"{ZOOM}-{x}-{y}.png"
        if not file.exists():
            if offline:
                raise FileNotFoundError(file)
            with urlopen(URL.format(ZOOM, x, y), timeout=30) as response:
                data = response.read()
            tmp = file.with_suffix(".tmp")
            tmp.write_bytes(data)
            tmp.replace(file)
        with Image.open(file) as img:
            if img.size != (256, 256) or img.mode not in ("RGB", "RGBA"):
                raise ValueError(f"Invalid terrain tile: {file}")
            rgb = np.asarray(img.convert("RGB"), dtype=np.float32)
        heights = rgb[:,:,0] * 256 + rgb[:,:,1] + rgb[:,:,2] / 256 - 32768
        if not np.isfinite(heights).all() or heights.min() <= -32768:
            raise ValueError(f"Missing elevation in {file}")
        return x, y, heights, hashlib.sha256(file.read_bytes()).hexdigest()

    hashes = {}
    with ThreadPoolExecutor(max_workers=6) as pool:
        for x, y, data, digest in pool.map(read_tile, tiles):
            ox, oy = (x-tx0)*256, (y-ty0)*256
            mosaic[oy:oy+256, ox:ox+256] = data
            hashes[f"{ZOOM}/{x}/{y}"] = digest
    u -= tx0*256
    v -= ty0*256
    ix, iz = np.floor(u).astype(int), np.floor(v).astype(int)[:, None]
    fx, fz = u-ix, v[:,None]-iz
    values = ((1-fz)*((1-fx)*mosaic[iz,ix] + fx*mosaic[iz,ix+1]) +
              fz*((1-fx)*mosaic[iz+1,ix] + fx*mosaic[iz+1,ix+1]))
    dm = np.rint(values*10)
    if dm.max() > 32767 or dm.min() < -32767:
        raise ValueError("Elevation exceeds signed decimetre range")
    rows, cols = dm.shape
    header = struct.pack("<4sHHHHii2d", b"KDEM", 1, cols, rows, STEP, x0, z0, lon0, lat0)
    raw = header + dm.astype("<i2").tobytes()
    output.mkdir(parents=True, exist_ok=True)
    (output / "daejeon-dem.bin.gz").write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))
    info = {"provider":"Mapzen Terrain Tiles on AWS", "url":URL.replace("{}", "{z}",1).replace("{}", "{x}",1).replace("{}", "{y}",1),
            "attribution":"Mapzen. Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.",
            "sourceBounds":SOURCE_BOUNDS, "origin":[lon0,lat0], "bounds":[x0,z0,x1,z1],
            "spacingMeters":STEP, "cols":cols, "rows":rows, "minMeters":int(dm.min())/10,
            "maxMeters":int(dm.max())/10, "uncompressedSha256":hashlib.sha256(raw).hexdigest(),"tileSha256":hashes}
    (output / "daejeon-dem-sources.json").write_text(json.dumps(info,indent=2)+"\n")
    print(f"{len(tiles)} tiles, {cols} × {rows} posts, {info['minMeters']} to {info['maxMeters']} m")


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--cache", type=Path, required=True)
    args.add_argument("--output", type=Path, default=ROOT/"content/city")
    args.add_argument("--offline", action="store_true")
    p = args.parse_args()
    build(p.cache, p.output, p.offline)
