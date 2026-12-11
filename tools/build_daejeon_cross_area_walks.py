"""Verify surveyed, continuous road links between different Daejeon priority areas."""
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
    ("station-market", "daeheung-eunhaeng-seonhwa",
     [("kr:r:80:274:12", 1, 0), ("kr:r:79:274:8", 1, 0), ("kr:r:79:274:25", 1, 0)]),
]

# KoreaWorld flag 1 is inferred from proximity to a bridge. This itinerary stays on
# its surveyed centerline across the whole span. The two lateral roads cross it
# or its approach in plan; their relative levels are unknown and never form turns.
STATION_BRIDGE = "kr:r:79:274:8"
STATION_CROSSINGS = {"kr:r:79:274:14", "kr:r:79:274:51"}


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


def source_path(roads, spans, bridge=None):
    points, ids, widths = [], [], []
    for rid, first, last in spans:
        road = roads[rid]
        width = road["tags"]["width"]
        if road["sourceFlags"] != int(rid == bridge) or width < 3 or road["t"] == "motorway":
            raise ValueError(f"Unsupported road grade, width or class: {rid}")
        direction = 1 if last > first else -1
        vertices = [road["p"][i] for i in range(first, last+direction, direction)]
        if points and points[-1] != vertices[0]:
            raise ValueError(f"No shared surveyed vertex at {rid}")
        points.extend(vertices[1:] if points else vertices)
        ids.extend([rid] * (len(vertices)-1))
        widths.extend([width] * (len(vertices)-1))
    return points, ids, widths


def check_structures(path, points, ids, flagged, bridge):
    touched = {rid for rid, (_, corridor) in flagged.items() if path.Intersects(corridor)}
    if not bridge:
        if touched:
            raise ValueError(f"Ground route overlaps flagged roads: {sorted(touched)}")
        return None
    if touched != STATION_CROSSINGS | {bridge} or ids.count(bridge) != 1:
        raise ValueError("Unexpected flagged road or incomplete bridge crossing")
    i = ids.index(bridge)
    road = flagged[bridge][0]
    ends = points[i:i+2]
    if not 0 < i < len(ids)-1 or ends not in (road["p"], road["p"][::-1]):
        raise ValueError("The route must follow the entire bridge between its approaches")
    for rid in STATION_CROSSINGS:
        lateral, corridor = flagged[rid]
        crossing = path.Intersection(line(lateral["p"]))
        if crossing.GetGeometryName() != "POINT" or crossing.IsEmpty():
            raise ValueError(f"Unexpected centerline geometry at {rid}")
        # No route start, end or change of road inside the lateral road ribbon.
        if any(corridor.Intersects(ogr.CreateGeometryFromWkt(f"POINT ({x} {z})")) for x,z in points):
            raise ValueError(f"Route changes road inside the crossing at {rid}")
    return {"bridgeRoadId": bridge, "sourceFlags": road["sourceFlags"],
            "lengthM": round(line(ends).Length(),1),
            "crossedRoadIdsWithoutTurns": sorted(STATION_CROSSINGS),
            "verticalReference": "game DEM; deck and crossing levels unmeasured"}


def build(directory, regions):
    city = Inventory(directory)
    places = {p["id"]:p for p in json.loads((ROOT/"content/daejeon/destinations.json").read_bytes())["places"]}
    areas = {}
    for f in json.loads(regions.read_bytes())["features"]:
        geo = f["geometry"]
        geo["coordinates"] = to_metres(geo["coordinates"])
        areas[f["properties"]["id"]] = ogr.CreateGeometryFromJson(json.dumps(geo))
    flagged = {r["id"]: (r, line(r["p"]).Buffer(r["tags"]["width"]/2 + 1))
               for r in city.roads.values() if r["sourceFlags"]}
    walks = {}
    for start, end, spans in LINKS:
        bridge = STATION_BRIDGE if (start,end) == ("station-market","daeheung-eunhaeng-seonhwa") else None
        points, ids, widths = source_path(city.roads, spans, bridge)
        path = line(points)
        clearance = city.clearance(path)
        tiles = city.crossed(points)
        structure = check_structures(path, points, ids, flagged, bridge)
        if clearance < 2 or len(tiles) < 2:
            raise ValueError(f"{start}: path intersects a footprint buffer or missing tile")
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
        if structure:
            walks[key][0]["route"]["structure"] = structure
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
