"""Verify surveyed, ground-level links between different Daejeon priority areas."""
import argparse
import json
import math
from pathlib import Path
import subprocess

from osgeo import ogr
from build_daejeon_destinations import Inventory, KX, LAT, LON, REVISION, ROOT, line

# Each entry is a source road ID and the indices of its first and last vertices.
# Adjacent runs must share exactly the same stored vertex; never snap or fill gaps.
LINKS = [
    ("noeun", "yuseong-center", [("kr:r:60:267:6", 13, 0), ("kr:r:61:267:16", 9, 8)]),
    ("dunsan-tanbang", "wolpyeong-galma", [("kr:r:70:269:14", 1, 0), ("kr:r:70:270:13", 7, 5)]),
    ("daedeok-songchon", "yongjeon-gayang", [("kr:r:80:267:19", 2, 0), ("kr:r:80:268:3", 6, 4)]),
]


def to_metres(coords):
    if isinstance(coords[0], (int, float)):
        lon, lat = coords
        return [(lon - LON) * KX, (LAT - lat) * 110574]
    return [to_metres(part) for part in coords]


def inside_distance(area, coordinates):
    point = ogr.Geometry(ogr.wkbPoint)
    point.AddPoint_2D(*coordinates)
    if not area.Contains(point):
        raise ValueError("Endpoint is outside the designated area")
    distance = area.Boundary().Distance(point)
    if distance < 100:
        raise ValueError("Endpoint too close to area boundary")
    return round(distance, 1)


def source_path(roads, spans):
    points, ids, widths = [], [], []
    for rid, first, last in spans:
        road = roads[rid]
        width = road["tags"]["width"]
        if road["sourceFlags"] != 0 or width < 3 or road["t"] == "motorway":
            raise ValueError(f"Unsupported road grade, width or class: {rid}")
        direction = 1 if last > first else -1
        vertices = [road["p"][i] for i in range(first, last+direction, direction)]
        if points and points[-1] != vertices[0]:
            raise ValueError(f"No shared surveyed vertex at {rid}")
        points.extend(vertices[1:] if points else vertices)
        ids.extend([rid] * (len(vertices)-1))
        widths.extend([width] * (len(vertices)-1))
    return points, ids, widths


def build(directory, regions):
    city = Inventory(directory)
    places = {p["id"]:p for p in json.loads((ROOT/"content/daejeon/destinations.json").read_bytes())["places"]}
    areas = {}
    for f in json.loads(regions.read_bytes())["features"]:
        geo = f["geometry"]
        geo["coordinates"] = to_metres(geo["coordinates"])
        areas[f["properties"]["id"]] = ogr.CreateGeometryFromJson(json.dumps(geo))
    flagged = [line(r["p"]).Buffer(r["tags"]["width"]/2 + 1)
               for r in city.roads.values() if r["sourceFlags"]]
    walks = {}
    for start, end, spans in LINKS:
        points, ids, widths = source_path(city.roads, spans)
        path = line(points)
        clearance = city.clearance(path)
        tiles = city.crossed(points)
        if clearance < 2 or len(tiles) < 2 or any(path.Intersects(corridor) for corridor in flagged):
            raise ValueError(f"{start}: path intersects a flagged structure, footprint buffer or missing tile")
        endpoints = []
        for name, coordinates in [(start, points[0]), (end, points[-1])]:
            p = places[name]
            anchor = [p["x"], p["z"]]
            endpoints.append({"area": name, "point": coordinates,
                              "insideBoundaryM": inside_distance(areas[name], coordinates),
                              "distanceToPublishedEntryM": round(math.dist(anchor, coordinates), 1)})
        label = places[start]["label"]+" → "+places[end]["label"]
        english = places[start]["en"]+" → "+places[end]["en"]
        key = start+"--"+end
        walks[key] = [{"id":key, "label":label, "en":english, "x":points[0][0], "z":points[0][1],
                       "roadId":ids[0], "endpoints":endpoints,
                       "route":{"points":points, "roadIds":ids, "tiles":tiles, "minimumRoadWidthM":round(min(widths), 1),
                                "clearanceAtLeastM":math.floor(clearance*10)/10, "lengthM":round(path.Length(),1)}}]
    run = subprocess.run(["node", str(ROOT/"tools/check_daejeon_route_ground.cjs")], input=json.dumps(walks),
                         text=True, capture_output=True)
    if run.returncode:
        raise ValueError(run.stderr)
    return {"schema":1, "sourceRevision":REVISION, "walks":json.loads(run.stdout)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("city", type=Path)
    parser.add_argument("regions", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.write_text(json.dumps(build(args.city, args.regions), ensure_ascii=False, indent=2)+"\n",
                           encoding="utf-8")
