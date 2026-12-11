#!/usr/bin/env python3
"""Resample AWS Terrarium elevation into the Daejeon world grid (requires Pillow)."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import math
from pathlib import Path
from urllib.request import urlopen

from PIL import Image

from import_daejeon_chunks import BBOX, KX, SIZE, local_xy, source_xy, write_json


STEP = 25
ZOOM = 12
TILE_PIXELS = 256
WORLD_PIXELS = (2 ** ZOOM) * TILE_PIXELS
SOURCE = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium"
SPIKE_DEVIATION = 35
SPIKE_PASSES = 2


def world_bounds():
    west, south, east, north = BBOX
    x0, z0 = local_xy(*source_xy(west, north))
    x1, z1 = local_xy(*source_xy(east, south))
    return [
        math.floor(x0 / SIZE) * SIZE,
        math.floor(z0 / SIZE) * SIZE,
        math.ceil(x1 / SIZE) * SIZE,
        math.ceil(z1 / SIZE) * SIZE,
    ]


def pixel_x(x):
    lon = 127.361 + x / KX
    return (lon + 180) / 360 * WORLD_PIXELS - 0.5


def pixel_y(z):
    lat = 36.37 - z / 110574
    return (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * WORLD_PIXELS - 0.5


def tile_image(cache, xy):
    x, y = xy
    path = cache / f"{ZOOM}-{x}-{y}.png"
    if path.is_file():
        payload = path.read_bytes()
    else:
        with urlopen(f"{SOURCE}/{ZOOM}/{x}/{y}.png", timeout=45) as response:
            payload = response.read()
    with Image.open(BytesIO(payload)) as tile:
        if tile.format != "PNG" or tile.size != (TILE_PIXELS, TILE_PIXELS):
            raise ValueError(f"Invalid Terrarium tile {ZOOM}/{x}/{y}")
        raster = tile.convert("RGB")
    if not path.is_file():
        temporary = path.with_suffix(".tmp")
        temporary.write_bytes(payload)
        temporary.replace(path)
    return xy, raster


def mosaic(cache, xs, ys):
    # Include the neighbors required for despiking and interpolation at tile edges.
    tx0 = (math.floor(xs[0]) - SPIKE_PASSES) // TILE_PIXELS
    ty0 = (math.floor(ys[0]) - SPIKE_PASSES) // TILE_PIXELS
    tx1 = (math.floor(xs[-1]) + 1 + SPIKE_PASSES) // TILE_PIXELS
    ty1 = (math.floor(ys[-1]) + 1 + SPIKE_PASSES) // TILE_PIXELS
    keys = [(x, y) for y in range(ty0, ty1 + 1) for x in range(tx0, tx1 + 1)]
    image = Image.new("RGB", ((tx1 - tx0 + 1) * TILE_PIXELS, (ty1 - ty0 + 1) * TILE_PIXELS))
    with ThreadPoolExecutor(max_workers=8) as pool:
        for (x, y), tile in pool.map(lambda key: tile_image(cache, key), keys):
            image.paste(tile, ((x - tx0) * TILE_PIXELS, (y - ty0) * TILE_PIXELS))
    return image, tx0 * TILE_PIXELS, ty0 * TILE_PIXELS


def elevation_values(image):
    # Terrarium RGB values store elevation in metres with 1/256 m precision.
    rgb = image.tobytes()
    heights = [rgb[i] * 256 + rgb[i + 1] + rgb[i + 2] / 256 - 32768 for i in range(0, len(rgb), 3)]
    width, rows = image.size
    # As in the campus DEM import, use a local median to repair spikes.
    # Apply the correction before resampling so a bad source pixel cannot affect four cells.
    for _ in range(SPIKE_PASSES):
        corrected = heights[:]
        for y in range(1, rows - 1):
            start = y * width
            for i in range(start + 1, start + width - 1):
                window = (
                    heights[i - width - 1:i - width + 2]
                    + heights[i - 1:i + 2]
                    + heights[i + width - 1:i + width + 2]
                )
                height = heights[i]
                if height <= 0:  # Daejeon is inland; negative source values are holes.
                    window = [value for value in window if value > 0]
                if not window:
                    continue
                median = sorted(window)[len(window) // 2]
                if height <= 0 or abs(height - median) > SPIKE_DEVIATION:
                    corrected[i] = median
        heights = corrected
    return heights


def sample(image, xs, ys):
    elevation = elevation_values(image)
    width = image.width
    columns = [(math.floor(x), x % 1) for x in xs]
    # Rows increase southward. R and G store the high and low bytes of dm + 32768.
    pixels = bytearray(len(xs) * len(ys) * 3)
    offset = 0
    for y in ys:
        top, v = math.floor(y) * width, y % 1
        bottom = top + width
        for x, u in columns:
            a = elevation[top + x] * (1 - u) + elevation[top + x + 1] * u
            b = elevation[bottom + x] * (1 - u) + elevation[bottom + x + 1] * u
            dm = round((a * (1 - v) + b * v) * 10) + 32768
            if not 32768 < dm <= 65535:
                raise ValueError(f"Invalid Daejeon terrain height {(dm - 32768) / 10} m")
            pixels[offset] = dm >> 8
            pixels[offset + 1] = dm & 255
            offset += 3
    return Image.frombytes("RGB", (len(xs), len(ys)), bytes(pixels))


def build(output, cache):
    x0, z0, x1, z1 = bounds = world_bounds()
    xs = [pixel_x(x) for x in range(x0, x1 + 1, STEP)]
    ys = [pixel_y(z) for z in range(z0, z1 + 1, STEP)]
    cache.mkdir(parents=True, exist_ok=True)
    source, left, top = mosaic(cache, xs, ys)
    terrain = sample(source, [x - left for x in xs], [y - top for y in ys])

    output.mkdir(parents=True, exist_ok=True)
    temporary = output / "terrain.tmp.png"
    terrain.save(temporary, compress_level=9)
    temporary.replace(output / "terrain.png")
    write_json(output / "terrain.json", {
        "bounds": bounds, "step": STEP, "cols": len(xs), "rows": len(ys), "file": "terrain.png",
        "source": "Mapzen Terrain Tiles on AWS (Terrarium z12)",
        "sourceUrl": "https://registry.opendata.aws/terrain-tiles/",
        "attribution": "https://github.com/tilezen/joerd/blob/master/docs/attribution.md",
    })
    print(f"{output / 'terrain.png'}: {len(xs)} x {len(ys)} samples at {STEP} m")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--cache", type=Path, default=Path(__file__).resolve().parent.parent / "data/raw/daejeon-dem")
    args = parser.parse_args()
    build(args.output, args.cache)
