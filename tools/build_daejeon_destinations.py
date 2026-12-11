"""Pick inspectable, two-tile walking routes from the full KoreaWorld import. Requires GDAL/GEOS and Node."""
import argparse
from bisect import bisect_right
from collections import defaultdict
import json
import math
from pathlib import Path
import subprocess

from osgeo import ogr
from build_road_data import LAT, LON, KX

ROOT = Path(__file__).resolve().parents[1]
REVISION = "1bead1e4679fa0e8941d913acea26faf318873a3"
NAMES = {"yuseong-center": "Central Yuseong", "noeun": "Noeun", "doryong-sinseong": "Doryong / Sinseong",
         "gwanpyeong-jeonmin": "Gwanpyeong / Jeonmin", "dunsan-tanbang": "Dunsan / Tanbang",
         "wolpyeong-galma": "Wolpyeong / Galma", "doan-gwanjeo": "Doan / Gwanjeo",
         "daeheung-eunhaeng-seonhwa": "Daeheung / Eunhaeng / Seonhwa", "station-market": "Daejeon Station / Jungang Market",
         "yongjeon-gayang": "Yongjeon / Gayang", "daedeok-songchon": "Daedeok / Songchon", "junggu-south": "Southern Jung-gu"}
STATION = [[6659.5, 4192.1], [6441.3, 4283.7], [6401.0, 4297.9]]  # tests/daejeon-city-entry.js
STATION_ROAD = "kr:r:80:274:2"


def line(points):
    result = ogr.Geometry(ogr.wkbLineString)
    for x, z in points:
        result.AddPoint_2D(x, z)
    return result


def lonlat(points):
    return [(LON + x / KX, LAT - z / 110574) for x, z in points]


def grid_keys(x0, x1, z0, z1, margin=0):
    for x in range(math.floor((x0-margin)/100), math.floor((x1+margin)/100)+1):
        for z in range(math.floor((z0-margin)/100), math.floor((z1+margin)/100)+1):
            yield x, z


class Inventory:
    def __init__(self, root):
        manifest = json.loads((root / "manifest.json").read_bytes())
        if manifest["sourceRevision"] != REVISION or manifest["chunkSizeSourceMeters"] != 500:
            raise ValueError("Unrecognized KoreaWorld source revision or grid")
        self.tiles, self.roads, self.footprints = {}, {}, defaultdict(list)
        xaxis, zaxis = {}, {}
        for region in manifest["regions"]:
            for t in region["chunks"]:
                key = t["tx"], t["tz"]
                if key in self.tiles:
                    raise ValueError(f"Repeated tile {key}")
                self.tiles[key] = t
                xaxis[t["tx"]], zaxis[t["tz"]] = t["bounds"][:2]
                chunk = json.loads((root / t["file"]).read_bytes())
                for b in chunk["b"]:
                    p = ogr.Geometry(ogr.wkbPolygon)
                    ring = ogr.Geometry(ogr.wkbLinearRing)
                    for x, z in b["p"] + [b["p"][0]]:
                        ring.AddPoint_2D(x, z)
                    p.AddGeometry(ring)
                    for cell in grid_keys(*p.GetEnvelope()):
                        self.footprints[cell].append((b["id"], p))
                for r in chunk["r"]:
                    self.roads[r["id"]] = r
        self.axes = [sorted((coordinate, index) for index, coordinate in axis.items()) for axis in (xaxis, zaxis)]

    def at(self, point):
        k = []
        for value, axis in zip(point, self.axes):
            i = bisect_right(axis, (value, math.inf)) - 1
            if i < 0:
                return None
            k.append(axis[i][1])
        key = tuple(k)
        if key in self.tiles:
            w, n, e, s = self.tiles[key]["bounds"]
            if w <= point[0] < e and n <= point[1] < s:
                return key
        return None

    def crossed(self, points):
        sequence = []
        for a, b in zip(points, points[1:]):
            t = {0., 1.}
            for i, axis in enumerate(self.axes):
                delta = b[i] - a[i]
                if delta:
                    t.update((edge-a[i])/delta for edge, _ in axis if min(b[i],a[i]) < edge < max(b[i],a[i]))
            ordered = sorted(t)
            # Require the cells at both ends and in every interval between grid lines.
            for f in [0., *((u+v)/2 for u,v in zip(ordered, ordered[1:])), 1.]:
                tile = self.at([a[i]+(b[i]-a[i])*f for i in (0, 1)])
                if tile is None:
                    return []
                if not sequence or tile != sequence[-1]:
                    sequence.append(tile)
        return sequence

    def clearance(self, path):
        found = {uid: p for key in grid_keys(*path.GetEnvelope(), margin=30)
                 for uid, p in self.footprints[key]}
        # Cache only local candidates. 30 is a lower bound when no footprint is within 30 m.
        return min([30., *(p.Distance(path) for p in found.values())])


def proposals(features, city):
    output = {}
    for feature in features:
        p = feature["properties"]
        if p["id"] not in NAMES:
            continue
        area = ogr.CreateGeometryFromJson(json.dumps(feature["geometry"]))
        lon, lat = p["members"][0]["point"]
        anchor = [(lon-LON)*KX, (LAT-lat)*110574]
        near = []
        station = p["id"] == "station-market"
        for r in city.roads.values():
            if r["sourceFlags"] or r["tags"]["width"] < 3 or r["t"] == "motorway":
                continue
            if station and r["id"] != STATION_ROAD:
                continue
            points = r["p"]
            if station:
                if not all((a,b) in zip(points, points[1:]) or (b,a) in zip(points, points[1:])
                           for a,b in zip(STATION, STATION[1:])):
                    raise ValueError("The shipped station route changed")
                near.append((0., r["id"], STATION))
                continue
            for a, b in zip(points, points[1:]):
                if not 80 <= math.dist(a,b) <= 650:
                    continue
                if math.dist(b,anchor) < math.dist(a,anchor):
                    a,b = b,a
                distance = math.dist(a,anchor)
                if distance > 1500 or city.at(a) == city.at(b):
                    continue
                near.append((distance, r["id"], [a,b]))
        options = []
        for _, rid, points in sorted(near):
            tiles = city.crossed(points)
            if len(tiles) < 2 or any(abs(a[0]-b[0])+abs(a[1]-b[1]) != 1 for a,b in zip(tiles,tiles[1:])):
                continue
            if not area.Contains(line(lonlat(points))):
                continue
            clear = city.clearance(line(points))
            if clear < 2:
                continue
            x,z = points[0]
            options.append({"id":p["id"],"label":p["name"],"en":NAMES[p["id"]],"x":x,"z":z,
                            "roadId":"kr:r:80:273:0" if station else rid,
                            "route":{"points":points, "roadIds":[rid]*(len(points)-1), "tiles":tiles,
                                     "lengthM":round(sum(math.dist(a,b) for a,b in zip(points,points[1:])),1),
                                     "clearanceAtLeastM":math.floor(clear*10)/10}})
            if len(options) == 16:
                break
        if not options:
            raise ValueError("No two-tile source road route in " + p["name"])
        output[p["id"]] = options
    if set(output) != set(NAMES):
        raise ValueError("Missing or extra priority area")
    return output


def southern_walk(city, features):
    approach = city.roads["kr:r:63:304:0"]
    continuation = city.roads["kr:r:62:304:0"]
    if approach["p"][-1] != continuation["p"][0]:
        raise ValueError("Giseong road ends no longer share a source vertex")
    points = approach["p"][-2:] + continuation["p"][1:]
    path = line(points)
    tiles = city.crossed(points)
    municipality = next(f for f in features if f["properties"]["id"] == "daejeon-city")
    within = ogr.CreateGeometryFromJson(json.dumps(municipality["geometry"])).Contains(line(lonlat(points)))
    if not within or tiles != [(63, 304), (62, 304)]:
        raise ValueError("Giseong walk leaves its published tiles or municipal boundary")
    clearance = city.clearance(path)
    if clearance < 2 or any(r["sourceFlags"] or r["t"] == "motorway" for r in (approach, continuation)):
        raise ValueError("Giseong route no longer follows clear ground roads")
    return {"id":"giseong-southern-road", "kind":"local-walk", "label":"서구 기성동 남부 도로", "en":"Southern Giseong-dong road",
            "x":points[0][0], "z":points[0][1], "roadId":approach["id"],
            "route":{"points":points, "roadIds":[approach["id"]] + [continuation["id"]]*(len(points)-2),
                     "tiles":tiles, "lengthM":round(path.Length(),1),
                     "minimumRoadWidthM":min(r["tags"]["width"] for r in (approach,continuation)),
                     "clearanceAtLeastM":math.floor(clearance*10)/10}}


def build(root, regions):
    features = json.loads(regions.read_bytes())["features"]
    city = Inventory(root)
    candidates = proposals(features, city)
    southern = southern_walk(city, features)
    candidates[southern["id"]] = [southern]
    checked = subprocess.run(["node", str(ROOT/"tools/check_daejeon_route_ground.cjs")],
                             input=json.dumps(candidates), text=True, capture_output=True)
    if checked.returncode:
        raise ValueError(checked.stderr)
    routes = json.loads(checked.stdout)
    return {"schema":1, "sourceRevision":REVISION, "places":[r for r in routes if r["id"] in NAMES],
            "localWalks":[r for r in routes if r["id"] == southern["id"]]}


if __name__ == "__main__":
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("city", type=Path, help="Directory containing the complete imported manifest and chunks")
    ap.add_argument("regions",type=Path,help="priority-regions.geojson from the attributed 12-area audit")
    ap.add_argument("output",type=Path)
    args=ap.parse_args()
    args.output.write_text(json.dumps(build(args.city,args.regions),indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
