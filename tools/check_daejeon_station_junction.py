"""Rebuild two short walks on one surveyed endpoint-to-segment candidate near Daejeon Station.

Input road coordinates are rounded to decimetres. A small offset demonstrates proximity at
that resolution, not a physical survey of kerbs, crossings or road levels.
"""
import argparse
import json
import math
from pathlib import Path
import subprocess

from osgeo import ogr
from build_daejeon_destinations import Inventory, REVISION, ROOT, line, lonlat


def toward(start, end, distance):
    length = math.dist(start, end)
    if length < distance:
        raise ValueError("The requested walk would leave its source segment")
    return [a + distance * (b-a)/length for a, b in zip(start, end)]


def build(directory):
    city = Inventory(directory)
    stem = city.roads["kr:r:80:274:7"]
    through = city.roads["kr:r:80:274:15"]
    if any(r["sourceFlags"] or r["t"] == "motorway" or r["tags"]["width"] < 3 for r in (stem, through)):
        raise ValueError("Unsupported road class, structure flag or width")
    endpoint, approach = stem["p"][:2]
    left, right = through["p"][:2]
    direction = [b-a for a, b in zip(left, right)]
    length = math.dist(left, right)
    fraction = sum((p-a)*d for p, a, d in zip(endpoint, left, direction)) / length**2
    projection = [a + fraction*d for a, d in zip(left, direction)]
    offset = math.dist(endpoint, projection)
    if not 0 < fraction < 1 or endpoint in through["p"] or offset > .15:
        raise ValueError("Expected an endpoint within 0.15 m of a segment interior")
    cosine = sum((q-p)*d for q, p, d in zip(approach, endpoint, direction)) / (math.dist(approach,endpoint)*length)
    angle = math.degrees(math.acos(min(1, abs(cosine))))
    if angle < 50:
        raise ValueError("This is a shallow merge rather than a T-shaped candidate")
    point = ogr.Geometry(ogr.wkbPoint)
    point.AddPoint_2D(*endpoint)
    if any(line(r["p"]).Distance(point) < 6 for r in city.roads.values() if r["id"] not in (stem["id"], through["id"])):
        raise ValueError("Another surveyed road is present at this candidate")

    features = json.loads((ROOT/"data/daejeon/priority-regions.geojson").read_bytes())["features"]
    area = next(f for f in features if f["properties"]["id"] == "station-market")
    boundary = ogr.CreateGeometryFromJson(json.dumps(area["geometry"]))
    flagged = [line(r["p"]).Buffer(r["tags"]["width"]/2+1) for r in city.roads.values() if r["sourceFlags"]]
    walks = {}
    for suffix, side in [("toward-first-vertex", left), ("toward-second-vertex", right)]:
        # Keep the original endpoint. The next target is on the through road 12 m
        # from its perpendicular foot. No extra graph edge or source vertex is created.
        points = [[round(x, 6) for x in p] for p in [toward(endpoint, approach, 12), endpoint, toward(projection, side, 12)]]
        path = line(points)
        tiles = city.crossed(points)
        clearance = city.clearance(path)
        if not tiles or clearance < 2 or not boundary.Contains(line(lonlat(points))) or any(path.Intersects(c) for c in flagged):
            raise ValueError(f"Walk leaves the district, enters an obstacle or lacks tile data: {suffix}")
        walks[suffix] = [{"id": suffix, "x": points[0][0], "z": points[0][1],
                          "route": {"points": points, "lengthM": round(path.Length(), 3),
                                    "tiles": tiles, "clearanceAtLeastM": math.floor(clearance*10)/10}}]
    measured = subprocess.run(["node", str(ROOT/"tools/check_daejeon_route_ground.cjs")],
                              input=json.dumps(walks), text=True, capture_output=True, check=True)
    return {
        "schema": 1, "sourceRevision": REVISION, "district": "station-market",
        "stem": {"id": stem["id"], "endpointIndex": 0, "widthM": round(stem["tags"]["width"], 1)},
        "through": {"id": through["id"], "segmentIndex": 0, "widthM": round(through["tags"]["width"], 1)},
        "endpoint": endpoint, "projectedPoint": [round(x, 6) for x in projection],
        "endpointToSegmentM": round(offset, 6), "intersectionAngleDegrees": round(angle, 2),
        "walks": json.loads(measured.stdout),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("city", type=Path, help="Directory of the nine station preview chunks or the complete import")
    args = parser.parse_args()
    print(json.dumps(build(args.city), ensure_ascii=False, indent=2))
