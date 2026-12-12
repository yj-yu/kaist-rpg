#!/usr/bin/env python3
"""Check independently sourced neighborhood positions against the imported geometry."""
import argparse
import json
from math import hypot
from pathlib import Path

from import_daejeon_chunks import local_xy, source_xy


def segment_distance(point, a, b):
    x, z = point[0] - a[0], point[1] - a[1]
    dx, dz = b[0] - a[0], b[1] - a[1]
    length_squared = dx * dx + dz * dz
    along = max(0, min(1, (x * dx + z * dz) / length_squared)) if length_squared else 0
    return hypot(x - along * dx, z - along * dz)


def check(staging, fixtures):
    zones = sorted(fixtures.glob("zone-*.json"))
    if len(zones) != 12:
        raise ValueError(f"Expected 12 neighborhood fixtures, found {len(zones)}")
    count = 0
    for path in zones:
        fixture = json.loads(path.read_text(encoding="utf-8"))
        if path.stem != fixture["zone"] or not fixture["checkpoints"]:
            raise ValueError(f"Invalid neighborhood fixture: {path}")
        for p in fixture["checkpoints"]:
            point = local_xy(*source_xy(p["longitude"], p["latitude"]))
            if not p["source"].startswith("https://"):
                raise ValueError(f"Missing source for {p['name']}")
            for field, kind in (("buildingId", "b"), ("roadId", "r")):
                record = p[field]
                parts = record.split(":")
                tile = staging / "chunks" / ("_".join(parts[-3:-1]) + ".json")
                geometry = next(f["p"] for f in json.loads(tile.read_text(encoding="utf-8"))[kind]
                                if f["id"] == record)
                segments = zip(geometry, geometry[1:] + (geometry[:1] if kind == "b" else []))
                distance = min(segment_distance(point, a, b) for a, b in segments)
                if distance > 400:
                    raise ValueError(f"{record} is {distance:.1f} m from {p['name']}")
            count += 1
    print(f"{count} geographic checkpoints across {len(zones)} neighborhoods")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("staging", type=Path)
    parser.add_argument("--fixtures", type=Path, default=Path("tests/daejeon/zones"))
    args = parser.parse_args()
    check(args.staging, args.fixtures)
