#!/usr/bin/env python3
"""Audit staged Daejeon data without redistributing source geometry."""
import argparse
import json
import math
from pathlib import Path
from collections import Counter
from import_daejeon_chunks import BBOX, REVISION, SIZE, local_xy, source_xy

def check(root, extra_slots=()):
    manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
    if manifest["sourceRevision"] != REVISION or manifest["schema"] != 1:
        raise ValueError("Unexpected source revision/schema")
    if manifest["missingMacros"]:
        raise ValueError(f"Missing macros: {manifest['missingMacros']}")
    if len(manifest["regions"]) != 12:
        raise ValueError("Expected twelve regions")
    w,s,e,n = BBOX
    x0,z0 = source_xy(w,n)
    x1,z1 = source_xy(e,s)
    expected = {(x,z) for x in range(math.floor(x0/SIZE),math.floor(x1/SIZE)+1)
                      for z in range(math.floor(z0/SIZE),math.floor(z1/SIZE)+1)}
    expected.update(extra_slots)
    seen, ids, region_ids = set(), set(), set()
    counts = Counter()
    zones = []
    for zone in manifest["regions"]:
        if zone["id"] in region_ids:
            raise ValueError("Duplicate region")
        region_ids.add(zone["id"])
        count = Counter()
        for record in zone["chunks"]:
            tx,tz = record["tx"],record["tz"]
            key = (tx,tz)
            if key in seen or key not in expected:
                raise ValueError(f"Duplicate/outside slot {key}")
            seen.add(key)
            filename = f"chunks/{tx}_{tz}.json"
            if record["file"] != filename:
                raise ValueError("Unexpected chunk filename")
            if record["bounds"] != [*local_xy(tx*SIZE,tz*SIZE),*local_xy((tx+1)*SIZE,(tz+1)*SIZE)]:
                raise ValueError(f"Incorrect bounds {key}")
            chunk = json.loads((root/filename).read_text(encoding="utf-8"))
            for field,label,min_points in (("b","buildings",3),("r","roads",2),("signs","signs",1)):
                rows = chunk[field]
                if len(rows) != record[label]:
                    raise ValueError(f"Count mismatch {key} {field}")
                count[label] += len(rows)
                for row in rows:
                    uid = row["id"]
                    if uid in ids:
                        raise ValueError(f"Duplicate feature {uid}")
                    ids.add(uid)
                    pts = [row["p"]] if field == "signs" else row["p"]
                    if len(pts) < min_points or any(len(p)!=2 or not all(math.isfinite(v) for v in p) for p in pts):
                        raise ValueError(f"Invalid points {uid}")
                    if field == "b":
                        area = sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(pts,pts[1:]+pts[:1]))/2
                        if area < 1 or not math.isfinite(row["h"]) or row["h"] <= 0:
                            raise ValueError(f"Invalid building {uid}")
                    if field == "r":
                        width = row["tags"]["width"]
                        if not math.isfinite(width) or width <= 0 or any(a==b for a,b in zip(pts,pts[1:])):
                            raise ValueError(f"Invalid road {uid}")
                        count["road_meters"] += sum(math.dist(a,b) for a,b in zip(pts,pts[1:]))
            count["chunks"] += 1
            count["building_cap_slots"] += len(chunk["b"]) >= 440
            count["road_cap_slots"] += len(chunk["r"]) >= 1200
        zones.append({"id":zone["id"],**dict(count)})
        counts.update(count)
    actual_files = {p.name for p in (root/"chunks").glob("*.json")}
    if actual_files != {f"{x}_{z}.json" for x,z in seen}:
        raise ValueError("Unindexed or missing chunk files")
    if not counts["buildings"] or not counts["roads"]:
        raise ValueError("Empty city geometry")
    return {"sourceRevision":REVISION,"expectedSlots":len(expected),
            "nonemptySlots":len(seen),"emptySlots":len(expected-seen),
            "totals":dict(counts),"regions":zones,
            "limitations":["Empty slots are not proof of missing data or completeness",
                           "Geometry checks do not establish road connectivity or facade accuracy",
                           "Source cap counts are lower bounds after decoder filtering"]}

if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root",type=Path)
    parser.add_argument("--report",type=Path)
    args=parser.parse_args()
    result=json.dumps(check(args.root),ensure_ascii=False,indent=2,allow_nan=False)+"\n"
    if args.report:
        args.report.write_text(result,encoding="utf-8")
    print(result,end="")
