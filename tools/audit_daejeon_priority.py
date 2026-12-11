"""Compare a KoreaWorld staging manifest with Daejeon's city and priority polygons, offline."""
import argparse
from collections import Counter
import json
import math
from pathlib import Path

from import_daejeon_chunks import BBOX, REVISION, SIZE, local_xy, source_xy

ROOT = Path(__file__).resolve().parents[1]
REGIONS = ROOT / "data/daejeon/priority-regions.geojson"


def tile(x, z):
    return math.floor(x / SIZE), math.floor(z / SIZE)


def extent(points):
    xs, zs = zip(*points)
    return min(xs), min(zs), max(xs), max(zs)


def cells(bounds):
    x0, z0, x1, z1 = bounds
    left, top = tile(x0, z0)
    right, bottom = tile(x1, z1)
    return {(x, z) for x in range(left, right + 1) for z in range(top, bottom + 1)}


def in_box(x, z, box):
    return box[0] <= x <= box[2] and box[1] <= z <= box[3]


def ring_contains(ring, x, z):
    """Return None on the boundary (including horizontal edges), otherwise inside/outside."""
    inside = False
    for (ax, az), (bx, bz) in zip(ring, ring[1:]):
        if min(az, bz) <= z <= max(az, bz) and min(ax, bx) <= x <= max(ax, bx):
            if abs((bx - ax) * (z - az) - (bz - az) * (x - ax)) <= 1e-8:
                return None
        if (az > z) != (bz > z) and x < ax + (bx - ax) * (z - az) / (bz - az):
            inside = not inside
    return inside


class Shape:
    def __init__(self, feature):
        self.props = feature["properties"]
        geometry = feature["geometry"]
        if geometry["type"] not in ("MultiPolygon", "Polygon"):
            raise ValueError(f"Unexpected geometry {geometry['type']}")
        polygons = geometry["coordinates"]
        if geometry["type"] == "Polygon":
            polygons = [polygons]
        self.polygons = []
        for polygon in polygons:
            rings = [[source_xy(*point) for point in ring] for ring in polygon]
            self.polygons.append((extent(rings[0]), rings))

    def contains(self, x, z):
        for box, rings in self.polygons:
            if not in_box(x, z, box):
                continue
            shell = ring_contains(rings[0], x, z)
            if shell is None:
                return True
            if shell:
                holes = [ring_contains(hole, x, z) for hole in rings[1:]]
                if None in holes or not any(holes):
                    return True
        return False


def segment_hits_box(a, b, box):
    """Clip a segment to an axis-aligned closed box in source metres."""
    low, high = 0., 1.
    for axis in range(2):
        delta = b[axis] - a[axis]
        near, far = box[axis] - a[axis], box[axis + 2] - a[axis]
        if delta == 0:
            if near > 0 or far < 0:
                return False
            continue
        times = sorted((near / delta, far / delta))
        low, high = max(low, times[0]), min(high, times[1])
        if low > high:
            return False
    return True


def boundary_cells(shape):
    result = set()
    for _, rings in shape.polygons:
        for ring in rings:
            for a, b in zip(ring, ring[1:]):
                west, north, east, south = extent((a, b))
                # A segment on a grid line touches the cells on both sides.
                for x in range(math.ceil(west / SIZE) - 1, math.floor(east / SIZE) + 1):
                    for z in range(math.ceil(north / SIZE) - 1, math.floor(south / SIZE) + 1):
                        box = (x * SIZE, z * SIZE, (x + 1) * SIZE, (z + 1) * SIZE)
                        if segment_hits_box(a, b, box):
                            result.add((x, z))
    return result


def inventory(manifest):
    bounds = tuple(manifest.get("sourceBounds", []))
    if (manifest.get("schema") != 1 or manifest.get("source") != "yj-yu/koreaworld-rpg"
            or manifest.get("sourceRevision") != REVISION or manifest.get("chunkSizeSourceMeters") != SIZE
            or manifest.get("origin") != [127.361, 36.37] or bounds not in (BBOX, (127.22, 36.20, 127.56, 36.51))):
        raise ValueError("Manifest revision, bounds, projection, schema or tile size differs from importer")
    west, south, east, north = bounds
    candidates = cells((*source_xy(west, north), *source_xy(east, south)))
    records = {}
    for region in manifest["regions"]:
        for row in region["chunks"]:
            key = (row["tx"], row["tz"])
            if key not in candidates or key in records:
                raise ValueError(f"Repeated or out-of-bounds manifest tile {key}")
            records[key] = (region["id"], row)
    return candidates, records


def audit(manifest, geometry):
    city, *zones = [Shape(f) for f in geometry["features"]]
    if city.props["id"] != "daejeon-city":
        raise ValueError("Expected the city outline first")
    candidates, records = inventory(manifest)
    boundary = boundary_cells(city)
    study = candidates | boundary
    for bounds, _ in city.polygons:
        study.update(cells(bounds))
    per_zone = {zone.props["id"]: set() for zone in zones}
    parts = {kind: Counter() for kind in ("interior", "boundary", "exterior")}
    city_counts = Counter()
    outside_grid, overlaps = [], []
    for key in sorted(study):
        x, z = ((v + .5) * SIZE for v in key)
        in_city = city.contains(x, z)
        within_grid, present = key in candidates, key in records
        kind = "boundary" if key in boundary else ("interior" if in_city else "exterior")
        status = "present" if present else ("absent" if within_grid else "outsideImportGrid")
        if within_grid or kind != "exterior":
            parts[kind][status] += 1
        if not within_grid and kind != "exterior":
            outside_grid.append(key)
        if not in_city:
            continue
        city_counts[status] += 1
        selected = [zone.props["id"] for zone in zones if zone.contains(x, z)]
        for name in selected:
            per_zone[name].add(key)
        if len(selected) > 1:
            overlaps.append({"tile": key, "areas": selected})

    def reference(point, zone):
        x, z = source_xy(*point)
        key = tile(x, z)
        job, row = records.get(key, (None, None))
        return {"wgs84": point, "localXZ": local_xy(x, z), "sourceTile": key,
                "pointInArea": zone.contains(x, z), "pointInCity": city.contains(x, z),
                "tileCenterInAreaAndCity": key in per_zone[zone.props["id"]],
                "importJob": job, "inImportGrid": key in candidates, "present": row is not None,
                "records": {k: row[k] for k in ("buildings", "roads", "signs")} if row else None}

    areas = []
    all_priority = set().union(*per_zone.values())
    for zone in zones:
        p = zone.props
        keys = per_zone[p["id"]]
        present = sorted(keys & records.keys())
        areas.append({"id": p["id"], "name": p["name"], "district": p["district"],
                      "tileCenters": len(keys), "present": len(present),
                      "absentFromManifest": sorted((keys & candidates) - records.keys()),
                      "outsideImportGrid": sorted(keys - candidates),
                      "importJobs": dict(sorted(Counter(records[k][0] for k in present).items())),
                      "centroid": reference(p["centroid"], zone),
                      "members": [{"dong": member["name"], "code": member["code"],
                                   **reference(member["point"], zone)} for member in p["members"]]})
    return {"sourceRevision": manifest["sourceRevision"], "tileSizeSourceMeters": SIZE,
            "importGridSlots": len(candidates), "manifestTiles": len(records),
            "missingSourceMacros": manifest["missingMacros"],
            "cityTileGeometry": {name: {k: value[k] for k in ("present", "absent", "outsideImportGrid")}
                                 for name, value in parts.items()},
            "cityIntersectingTilesOutsideImportGrid": outside_grid, "cityTileCenters": dict(city_counts),
            "uniquePriorityCityTileCenters": len(all_priority),
            "unassignedCityTileCenters": sum(city_counts.values()) - len(all_priority),
            "priorityTileCenterOverlaps": overlaps, "areas": areas}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("--regions", type=Path, default=REGIONS)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    result = audit(json.loads(args.manifest.read_text()), json.loads(args.regions.read_text()))
    output = json.dumps(result, ensure_ascii=False, indent=2)
    if args.output:
        args.output.write_text(output + "\n", encoding="utf-8")
    else:
        print(output)


if __name__ == "__main__":
    main()
