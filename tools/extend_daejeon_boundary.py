"""Decode the municipal boundary tiles beyond the original rectangular study area."""
import argparse
import json
import math
import shutil
import subprocess
from pathlib import Path
from import_daejeon_chunks import BBOX, REVISION, SIZE, read_macro, source_xy, write_chunk, write_json


def partition(value, first, last, parts):
    # Match import_daejeon_chunks' integer slice boundaries at all twelve jobs.
    value = min(max(value, first), last)
    for i in range(parts):
        if value < first + (last - first + 1) * (i + 1) // parts:
            return i
    raise ValueError("Invalid source grid")


def extend(staging, koreaworld, priorities, output):
    audited = json.loads(priorities.read_bytes())
    manifest = json.loads((staging / "manifest.json").read_bytes())
    actual = subprocess.check_output(["git", "-C", str(koreaworld), "rev-parse", "HEAD"], text=True).strip()
    if {actual, audited["sourceRevision"], manifest["sourceRevision"]} != {REVISION}:
        raise ValueError("KoreaWorld source revisions differ")
    if audited["missingSourceMacros"] or manifest["missingMacros"]:
        raise ValueError("Incomplete source checkout")
    if audited["manifestTiles"] != sum(len(r["chunks"]) for r in manifest["regions"]):
        raise ValueError("Municipal audit does not describe this staging dataset")
    w, s, e, n = BBOX
    xmin, zmin = (math.floor(v / SIZE) for v in source_xy(w, n))
    xmax, zmax = (math.floor(v / SIZE) for v in source_xy(e, s))
    zones = {r["id"]: r for r in manifest["regions"]}
    selected = audited["cityIntersectingTilesOutsideImportGrid"]
    extra = {"checked": selected, "nonempty": [], "empty": [], "buildings": 0, "roads": 0, "signs": 0}
    if len(set(map(tuple, selected))) != len(selected):
        raise ValueError("Duplicated supplemental tile")
    shutil.copytree(staging, output)
    buffers = {}
    for tx, tz in selected:
        if xmin <= tx <= xmax and zmin <= tz <= zmax:
            raise ValueError(f"Supplemental tile {(tx, tz)} already inside original grid")
        key = tx // 32, tz // 32
        if key not in buffers:
            buffers[key] = [read_macro(koreaworld, kind, *key) for kind in ("m", "r")]
            if any(buf is None for buf in buffers[key]):
                raise ValueError(f"Missing macro at {key}")
        entry = write_chunk(output, *buffers[key], tx, tz)
        if entry is None:
            extra["empty"].append([tx, tz])
            continue
        col, row = partition(tx, xmin, xmax, 4), partition(tz, zmin, zmax, 3)
        zones[f"zone-{row * 4 + col + 1:02d}"]["chunks"].append(entry)
        extra["nonempty"].append([tx, tz])
        for k in ("buildings", "roads", "signs"):
            extra[k] += entry[k]
    for region in manifest["regions"]:
        region["chunks"].sort(key=lambda r: (r["tx"], r["tz"]))
    manifest["municipalSupplement"] = extra
    write_json(output / "manifest.json", manifest)
    return extra


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ("staging", "koreaworld", "priority_audit", "output"):
        parser.add_argument(arg, type=Path)
    args = parser.parse_args()
    print(json.dumps(extend(args.staging, args.koreaworld, args.priority_audit, args.output)))
