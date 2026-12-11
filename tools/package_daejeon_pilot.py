#!/usr/bin/env python3
"""Publish a reproducible subset of the #62 import without changing source geometry."""
import argparse
import json
import math
import shutil
from pathlib import Path

REVISION = "1bead1e4679fa0e8941d913acea26faf318873a3"
# KoreaWorld source tile containing Daejeon Station and the adjacent eight tiles.
CENTER = (80, 273)
STATION = (127.4341, 36.3324)


def nearest_point(point, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]
    length2 = dx * dx + dz * dz
    if not length2:
        return a
    t = max(0, min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / length2))
    return (a[0] + t * dx, a[1] + t * dz)


def inside_or_close(point, ring, clearance=2.0):
    x, z = point
    inside = False
    for i, a in enumerate(ring):
        b = ring[i - 1]
        if math.dist(point, nearest_point(point, a, b)) < clearance:
            return True
        if (a[1] > z) != (b[1] > z):
            if x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]):
                inside = not inside
    return inside


def select_entry(center, tiles, origin):
    target = ((STATION[0] - origin[0]) * 111320 * math.cos(math.radians(origin[1])),
              (origin[1] - STATION[1]) * 110574)
    xmin, zmin, xmax, zmax = center["bounds"]
    candidates = []
    for road in tiles[CENTER]["r"]:
        for a, b in zip(road["p"], road["p"][1:]):
            point = tuple(round(v, 1) for v in nearest_point(target, a, b))
            if xmin < point[0] < xmax and zmin < point[1] < zmax:
                candidates.append((math.dist(target, point), road["id"], point))
    rings = [b["p"] for tile in tiles.values() for b in tile["b"]]
    for _, rid, point in sorted(candidates):
        if all(not inside_or_close(point, ring) for ring in rings):
            return {"id": "daejeon-station", "x": point[0], "z": point[1],
                    "label": "대전역 일대", "en": "Daejeon Station area", "roadId": rid}
    raise ValueError("No unobstructed road entry inside the center tile")


def package(staging, output):
    manifest = json.loads((staging / "manifest.json").read_text())
    if (manifest["schema"], manifest["sourceRevision"], manifest["origin"]) != (
            1, REVISION, [127.361, 36.37]):
        raise ValueError("Unexpected source schema, revision or coordinate origin")
    if manifest["missingMacros"]:
        raise ValueError("Incomplete source checkout")
    selected = {(CENTER[0] + x, CENTER[1] + z) for x in (-1, 0, 1) for z in (-1, 0, 1)}
    tiles, records, regions = {}, {}, []
    for region in manifest["regions"]:
        entries = []
        for entry in region["chunks"]:
            key = (entry["tx"], entry["tz"])
            if key not in selected:
                continue
            filename = f"chunks/{key[0]}_{key[1]}.json"
            if entry["file"] != filename or key in tiles:
                raise ValueError(f"Invalid or duplicated tile {key}")
            tile = json.loads((staging / filename).read_text())
            for array, count in (("b", "buildings"), ("r", "roads"), ("signs", "signs")):
                if len(tile[array]) != entry[count]:
                    raise ValueError(f"{filename}: {count} mismatch")
            tiles[key] = tile
            records[key] = entry
            entries.append(entry)
        if entries:
            regions.append({"id": region["id"], "chunks": entries})
    if set(tiles) != selected:
        raise ValueError(f"Missing tiles: {sorted(selected - set(tiles))}")

    manifest["regions"] = regions
    manifest["preview"] = [select_entry(records[CENTER], tiles, manifest["origin"])]
    manifest["attribution"].append("Small Enterprise and Market Service commercial district data (KOGL Type 1)")
    manifest["licenseFile"] = "ATTRIBUTION.md"
    manifest["limitations"] = [s for s in manifest["limitations"] if not s.startswith("Staging only")]
    manifest["limitations"].append("Published subset: nine source tiles in the Daejeon Station area.")
    (output / "chunks").mkdir(parents=True, exist_ok=True)
    for entry in records.values():
        shutil.copyfile(staging / entry["file"], output / entry["file"])
    (output / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("staging", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    package(args.staging, args.output)
