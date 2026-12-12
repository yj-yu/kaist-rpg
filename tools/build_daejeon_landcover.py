#!/usr/bin/env python3
"""Resample pinned KoreaWorld land cover to the Daejeon terrain grid (Pillow)."""

import argparse
from collections import Counter
import json
from math import floor
from pathlib import Path
import struct
import subprocess
import zlib

from PIL import Image

from import_daejeon_chunks import KX, REVISION, SIZE, source_xy, write_json


MACRO = 32 * SIZE
SOURCE = "https://esa-worldcover.org/en/data-access"
LICENSE = "https://creativecommons.org/licenses/by/4.0/"
# KoreaWorld combines several ESA classes. Use a representative class for each
# combination instead of attempting to reconstruct the original classification.
ESA_CLASS = {0: 50, 1: 10, 2: 30, 10: 90, 11: 40, 12: 60, 13: 80, 255: 255}
TRANSLATE = bytes(ESA_CLASS.get(i, 255) for i in range(256))


def macro_data(koreaworld, gx, gz):
    relpath = f"public/korea/lc_{gx}_{gz}.bin"
    payload = subprocess.check_output(
        ["git", "-C", str(koreaworld), "cat-file", "blob", f"{REVISION}:{relpath}"]
    )
    raw = zlib.decompress(payload, -15)
    if len(raw) < 8:
        raise ValueError(f"Truncated KoreaWorld land cover macro {relpath}")
    magic, n, step = struct.unpack_from("<4sHH", raw)
    if magic != b"SKLC" or step != 40 or n * step != MACRO or len(raw) != 8 + n * n:
        raise ValueError(f"Invalid KoreaWorld land cover macro {relpath}")
    return raw[8:].translate(TRANSLATE)


def source_pixel(value):
    tile = floor(value / MACRO)
    return tile, floor((value - tile * MACRO) / 40)


def build(koreaworld, terrain_metadata, output):
    terrain = json.loads(terrain_metadata.read_text(encoding="utf-8"))
    x0, z0, x1, z1 = terrain["bounds"]
    step = terrain["step"]
    cols, rows = terrain["cols"], terrain["rows"]
    if step <= 0 or x0 + (cols - 1) * step != x1 or z0 + (rows - 1) * step != z1:
        raise ValueError("Inconsistent Daejeon terrain bounds and grid dimensions")

    xs = [source_pixel(source_xy(127.361 + x / KX, 36.37)[0]) for x in range(x0, x1 + 1, step)]
    zs = [source_pixel(source_xy(127.361, 36.37 - z / 110574)[1]) for z in range(z0, z1 + 1, step)]
    gx_values, gz_values = sorted({gx for gx, _ in xs}), sorted({gz for gz, _ in zs})
    tiles = {(gx, gz): macro_data(koreaworld, gx, gz) for gx in gx_values for gz in gz_values}
    raster = bytearray()
    for gz, pz in zs:
        tile_row = {gx: tiles[gx, gz] for gx in gx_values}
        row_offset = pz * (MACRO // 40)
        raster.extend(tile_row[gx][row_offset + px] for gx, px in xs)

    output.mkdir(parents=True, exist_ok=True)
    classification = Image.frombytes("L", (cols, rows), bytes(raster))
    zero = Image.new("L", (cols, rows))
    target = output / "cover.png"
    temporary = target.with_suffix(".tmp.png")
    Image.merge("RGB", (classification, zero, zero)).save(temporary, compress_level=9)
    temporary.replace(target)
    write_json(output / "cover.json", {
        "bounds": terrain["bounds"], "step": step, "cols": cols, "rows": rows,
        "file": target.name, "source": "ESA WorldCover 2021 v200 via KoreaWorld RPG",
        "sourceUrl": SOURCE, "sourceRevision": REVISION, "license": LICENSE,
        "attribution": "© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium",
        "encoding": "Red channel uses representative ESA class codes; green and blue unused",
        "limitation": "Classifications resampled from simplified 40 m source cells. Water is visual only.",
    })
    print(f"{target}: {cols} × {rows}. Samples by class: {dict(sorted(Counter(raster).items()))}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("koreaworld", type=Path)
    parser.add_argument("terrain_metadata", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    build(args.koreaworld, args.terrain_metadata, args.output)
