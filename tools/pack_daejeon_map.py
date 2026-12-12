#!/usr/bin/env python3
"""Package the audited KoreaWorld import and Terrarium DEM for KAIST's tile loader."""
import argparse
from collections import defaultdict
from hashlib import sha256
import json
from math import floor, hypot, ceil
from pathlib import Path
from shutil import copyfile

from import_daejeon_chunks import REVISION, SIZE, write_json


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def tile_at(x, z):
    return floor(x / SIZE), floor(z / SIZE)


def inside(x, z, bounds):
    x0, z0, x1, z1 = bounds
    return x0 <= x < x1 and z0 <= z < z1


def overlaps(points, bounds):
    xs, zs = zip(*points)
    x0, z0, x1, z1 = bounds
    return min(xs) <= x1 and max(xs) >= x0 and min(zs) <= z1 and max(zs) >= z0


def road_fragments(p, city, exclusion):
    """Cut centerlines at tile and campus edges while keeping cumulative length."""
    total = 0
    previous_tile, run, offset = None, None, 0
    for a, b in zip(p, p[1:]):
        dx, dz = b[0] - a[0], b[1] - a[1]
        length = hypot(dx, dz)
        if not length:
            continue
        cuts = {0., 1.}
        for start, end, edge0, edge1, limit0, limit1 in (
            (a[0], b[0], exclusion[0], exclusion[2], city[0], city[2]),
            (a[1], b[1], exclusion[1], exclusion[3], city[1], city[3]),
        ):
            if start == end:
                continue
            lo, hi = sorted((start, end))
            edges = [edge0, edge1, limit0, limit1]
            edges.extend(range((floor(lo / SIZE) + 1) * SIZE, ceil(hi), SIZE))
            for edge in edges:
                if lo < edge < hi:
                    cuts.add((edge - start) / (end - start))
        def point(t):
            return [round(a[0] + dx * t, 3), round(a[1] + dz * t, 3)]
        times = sorted(cuts)
        for begin, end in zip(times, times[1:]):
            x, z = point((begin + end) / 2)
            tile = tile_at(x, z) if inside(x, z, city) and not inside(x, z, exclusion) else None
            start, finish = point(begin), point(end)
            if start == finish:
                continue
            if tile != previous_tile:
                if run:
                    yield previous_tile, offset, run
                run = [start] if tile is not None else None
                previous_tile, offset = tile, total + begin * length
            if run is not None:
                run.append(finish)
        total += length
    if run:
        yield previous_tile, offset, run


def pack(staging, terrain_folder, cover_folder, legacy_map, output):
    manifest = read_json(staging / "manifest.json")
    if manifest["sourceRevision"] != REVISION or manifest["missingMacros"]:
        raise ValueError("A complete, pinned KoreaWorld import is required.")
    terrain = read_json(terrain_folder / "terrain.json")
    terrain_asset = terrain_folder / terrain["file"]
    cover = read_json(cover_folder / "cover.json")
    cover_asset = cover_folder / cover["file"]
    if any(cover[key] != terrain[key] for key in ("bounds", "step", "cols", "rows")):
        raise ValueError("Land-cover grid must match the terrain grid.")
    city = terrain["bounds"]
    legacy = read_json(legacy_map)["grid"]["bounds"]
    tiles = defaultdict(lambda: {"b": [], "r": []})
    counts = {"buildings": 0, "sourceRoads": 0, "roadFragments": 0}
    for zone in manifest["regions"]:
        for record in zone["chunks"]:
            chunk = read_json(staging / record["file"])
            for b in chunk["b"]:
                if not inside(*b["c"], city) or overlaps(b["p"], legacy):
                    continue
                tile = tiles[tile_at(*b["c"])]
                tile["b"].append({key: b[key] for key in ("id", "p", "c", "h", "style", "fl")})
                counts["buildings"] += 1
            for r in chunk["r"]:
                bridge = r["sourceFlags"] & 1
                source_road = False
                for tile, offset, run in road_fragments(r["p"], city, legacy):
                    road = {**r, "p": run, "offset": round(offset, 3)}
                    if bridge:
                        road["bridgeEnds"] = [r["p"][0], r["p"][-1]]
                    tiles[tile]["r"].append(road)
                    counts["roadFragments"] += 1
                    source_road = True
                counts["sourceRoads"] += source_road
    tiles_folder = output / "tiles"
    tiles_folder.mkdir(parents=True, exist_ok=True)
    version = sha256(terrain_asset.read_bytes())
    version.update(cover_asset.read_bytes())
    keys = []
    for (x, z), tile in sorted(tiles.items()):
        key = f"{x}_{z}"
        path = tiles_folder / f"{key}.json"
        write_json(path, tile)
        version.update(path.name.encode("ascii"))
        version.update(path.read_bytes().replace(b"\r\n",b"\n"))
        keys.append(key)
    copyfile(terrain_asset, output / terrain["file"])
    copyfile(cover_asset, output / cover["file"])
    index = {
        "schema": 1,
        "version": version.hexdigest()[:16],
        "tileSize": SIZE,
        "bounds": city,
        "preservedBounds": legacy,
        "keys": keys,
        "counts": counts,
        "sourceRevision": manifest["sourceRevision"],
        "terrain": terrain,
        "cover": cover["file"],
        "coverProvenance": cover,
    }
    write_json(output / "index.json", index)
    print(json.dumps({**counts, "tiles": len(keys), "version": index["version"]}))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("staging", type=Path)
    parser.add_argument("terrain", type=Path)
    parser.add_argument("cover", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--legacy-map", type=Path, default=Path("content/districts/map.json"))
    args = parser.parse_args()
    pack(args.staging, args.terrain, args.cover, args.legacy_map, args.output)
