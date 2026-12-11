#!/usr/bin/env python3
"""Add mapped footprints missing from the packed Daejeon tiles."""
import argparse
from collections import Counter
import hashlib
import json
from math import floor
from pathlib import Path
import re

import osmium
from shapely import STRtree, from_wkb, make_valid, set_precision
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import transform

from import_daejeon_chunks import KX, SIZE, write_json

PBF_DATE = "2026-12-10"
PBF_URL = "https://download.geofabrik.de/asia/south-korea/south-korea-261210.osm.pbf"
STORE_TYPES = {"commercial", "retail", "supermarket", "kiosk"}
CIVIC_TYPES = {"school", "university", "hospital", "kindergarten", "public", "civic", "government"}
UTILITY_TYPES = {"industrial", "warehouse", "service", "garages", "barn", "farm_auxiliary"}
MATERIALS = {"brick", "concrete", "glass", "metal", "wood", "stone", "plaster"}
ROOFS = {"flat", "gabled", "hipped"}
COLORS = {
    "white": "#e5e2da", "grey": "#9a9da1", "gray": "#9a9da1",
    "red": "#a45449", "brown": "#846b59", "beige": "#cfbea6",
    "black": "#44484c", "blue": "#637ca0", "green": "#638268",
    "yellow": "#c4a965", "orange": "#b57d53", "silver": "#bcc0c3",
}


def project(lon, lat):
    return (lon - 127.361) * KX, (36.37 - lat) * 110574


def read_json(path):
    return json.loads(path.read_bytes())


def city_version(directory, index):
    h = hashlib.sha256((directory / index["terrain"]["file"]).read_bytes())
    h.update((directory / index["cover"]).read_bytes())
    for key in index["keys"]:
        path = directory / "tiles" / (key + ".json")
        h.update(path.name.encode("ascii"))
        h.update(path.read_bytes().replace(b"\r\n",b"\n"))
    return h.hexdigest()[:16]


def tile_key(x, z):
    return f"{floor(x / SIZE)}_{floor(z / SIZE)}"


def key_order(key):
    return tuple(map(int, key.split("_")))


def polygon_parts(geometry):
    if geometry.geom_type == "Polygon":
        if geometry.area > 0:
            yield geometry
    elif hasattr(geometry, "geoms"):
        for part in geometry.geoms:
            yield from polygon_parts(part)


def number(text, *, metres=False):
    if not text:
        return None
    pattern = r"\s*(\d+(?:\.\d+)?)\s*(?:m)?\s*" if metres else r"\s*(\d+(?:\.\d+)?)\s*"
    match = re.fullmatch(pattern, text, re.I)
    return float(match.group(1)) if match else None


def color(value):
    if re.fullmatch(r"#[a-fA-F0-9]{6}", value):
        return value.lower()
    return COLORS.get(value.lower())


def properties(tags):
    kind = tags["building"]
    style = ("shop" if kind in STORE_TYPES or tags.get("shop") not in (None,"no","vacant")
             else "civic" if kind in CIVIC_TYPES else "utility" if kind in UTILITY_TYPES
             else "tower" if kind in {"office", "hotel", "apartments"} else "housing")
    levels = number(tags.get("building:levels"))
    height = number(tags.get("height") or tags.get("building:height"), metres=True)
    if levels and levels > 80:
        levels = None
    if height and not 2 <= height <= 350:
        height = None
    fields = {}
    for name, value in (
        ("material", tags.get("building:material") if tags.get("building:material") in MATERIALS else None),
        ("wallColor", color(tags.get("building:colour",""))),
        ("roofColor", color(tags.get("roof:colour",""))),
        ("roofShape", tags.get("roof:shape") if tags.get("roof:shape") in ROOFS else None),
    ):
        if value:
            fields[name] = value
    return style, levels, height, fields


def ring(linear_ring):
    return [[round(x,1),round(z,1)] for x,z,*_ in list(linear_ring.coords)[:-1]]


def footprint(b):
    try:
        return make_valid(Polygon(b["p"], b.get("holes", [])))
    except ValueError:
        return Polygon()


def extract_osm(source, bounds):
    """Keep positive-area building polygons and the Daejeon administrative relation."""
    factory = osmium.geom.WKBFactory()
    shapes = []
    boundary = None
    x0,z0,x1,z1 = bounds
    extent = box(127.361+x0/KX,36.37-z1/110574,127.361+x1/KX,36.37-z0/110574)
    for area in osmium.FileProcessor(source).with_areas().with_filter(osmium.filter.EntityFilter(osmium.osm.AREA)):
        tags = area.tags
        kind = tags.get("building")
        admin = tags.get("boundary") == "administrative" and tags.get("admin_level") == "4" and tags.get("name") == "대전광역시"
        if not admin and (not kind or kind in {"no","roof","construction","demolished","ruins"} or
                          tags.get("location") == "underground" or tags.get("layer","").startswith("-")):
            continue
        try:
            wgs = from_wkb(factory.create_multipolygon(area))
        except (RuntimeError, ValueError):
            continue
        if wgs.is_empty or not extent.intersects(box(*wgs.bounds)):
            continue
        local = make_valid(transform(project,wgs))
        if admin:
            boundary = (area.orig_id(),local)
        else:
            prefix = "w" if area.from_way() else "r"
            style, levels, height, fields = properties(tags)
            for i, part in enumerate(polygon_parts(local)):
                poly = set_precision(part.simplify(.15,preserve_topology=True),.1,mode="valid_output")
                if poly.geom_type != "Polygon" or not 8 <= poly.area <= 80_000:
                    continue
                shapes.append((f"osm:{prefix}{area.orig_id()}:{i}",poly,style,levels,height,fields))
    if not boundary:
        raise ValueError("The OSM extract has no Daejeon municipal relation.")
    return shapes, boundary


def extract_overture(source):
    with source.open(encoding="utf-8") as lines:
        for line in lines:
            record = json.loads(line.lstrip("\x1e"))
            props = record["properties"]
            datasets = props.get("sources") or []
            if (props.get("is_underground") or not datasets or
                any(s.get("dataset")=="OpenStreetMap" for s in datasets)):
                continue
            kind = (props.get("class") or props.get("subtype") or "yes").lower()
            tags = {"building":kind,
                    "building:levels":str(props.get("num_floors") or ""),
                    "height":str(props.get("height") or "")}
            style, levels, height, fields = properties(tags)
            local = make_valid(transform(project,shape(record["geometry"])))
            for i, part in enumerate(polygon_parts(local)):
                poly = set_precision(part.simplify(.20,preserve_topology=True),.1)
                if poly.geom_type == "Polygon" and 20 <= poly.area <= 80_000:
                    yield (f"ov:{record['id']}:{i}",poly,style,levels,height,fields)


def digest_file(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(2**20), b""):
            h.update(block)
    return h.hexdigest()


def fill(directory, source, overture=None, release=None):
    index_file = directory / "index.json"
    index = read_json(index_file)
    if "buildingCoverage" in index:
        raise ValueError("Start with the packed baseline before applying a different source extract.")
    if index["tileSize"] != SIZE:
        raise ValueError("Unsupported Daejeon tile size")
    tiles = {k:read_json(directory / "tiles" / (k+".json")) for k in index["keys"]}
    existing, references = [], []
    major_roads = {}
    for t in tiles.values():
        for b in t["b"]:
            shape = footprint(b)
            if not shape.is_empty:
                existing.append(shape)
                references.append(b)
        for road in t["r"]:
            width = road["tags"]["width"]
            if width >= 4 and not (road["sourceFlags"] & 1):
                major_roads[(road["id"],road["offset"])] = LineString(road["p"]).buffer(min(6,width*.24),cap_style="flat")
    existing_tree = STRtree(existing)
    road_shapes = list(major_roads.values())
    road_tree = STRtree(road_shapes)
    candidates, (boundary_id, boundary) = extract_osm(source,index["bounds"])
    print(json.dumps({"osmCandidates":len(candidates),"boundaryRelation":boundary_id}),flush=True)
    if overture:
        candidates.extend(extract_overture(overture))
    candidates.sort(key=lambda c:(c[0].startswith("ov:"),-c[1].area,c[0]))
    municipal = boundary.intersection(box(*index["bounds"]))
    preserved = box(*index["preservedBounds"])
    known = STRtree([row[1] for row in candidates])
    accepted, changed, appearances = set(), set(), set()
    counts = Counter()
    for i, (identifier,poly,style,levels,height,fields) in enumerate(candidates):
        center = poly.representative_point()
        if not municipal.covers(center) or poly.intersects(preserved):
            counts["outsideOrPreserved"] += 1
            continue
        matches = [(int(j), poly.intersection(existing[j]).area)
                   for j in existing_tree.query(poly,predicate="intersects")]
        matches.sort(key=lambda item:(-item[1],references[item[0]]["id"]))
        if matches and matches[0][1] > .6:
            j, overlap = matches[0]
            match = references[j]
            if overlap >= .72 * max(poly.area, existing[j].area) and match["id"] not in appearances and fields:
                match["appearance"] = {**fields,"source":identifier}
                appearances.add(match["id"])
                changed.add(tile_key(*match["c"]))
                counts["enriched"] += 1
            counts["alreadyCoveredOrOverlapping"] += 1
            continue
        if any(poly.intersection(road_shapes[j]).area > min(2,poly.area*.1)
               for j in road_tree.query(poly,predicate="intersects")):
            counts["roadConflict"] += 1
            continue
        if any(j in accepted and poly.intersection(candidates[j][1]).area > .6
               for j in known.query(poly,predicate="intersects")):
            counts["duplicateSource"] += 1
            continue
        steps = max(1,round(levels or ((height or 3.5)/3.3)))
        center_xz = [round(center.x,3),round(center.y,3)]
        provider = "overture" if identifier.startswith("ov:") else "osm"
        height_source = provider+"-height" if height else provider+"-levels" if levels else "estimated"
        item = {"id":identifier,"p":ring(poly.exterior),"c":center_xz,
                "h":round(height or max(3.2,steps*3.3),2),"fl":steps,"style":style,
                "heightSource":height_source}
        if poly.interiors:
            item["holes"] = [ring(interior) for interior in poly.interiors]
        if fields:
            item["appearance"] = {**fields,"source":identifier}
        k = tile_key(*center_xz)
        tiles.setdefault(k,{"b":[],"r":[]})["b"].append(item)
        accepted.add(i)
        changed.add(k)
        counts["added"] += 1
        counts[provider+"Added"] += 1
    if not accepted:
        raise ValueError("No missing footprints could be verified against the baseline.")
    for k in sorted(changed,key=key_order):
        write_json(directory/"tiles"/(k+".json"),tiles[k])
    index["keys"] = sorted(tiles,key=key_order)
    index["counts"]["buildings"] += counts["added"]
    index["buildingCoverage"] = {
        "source":"OpenStreetMap contributors / Geofabrik", "date":PBF_DATE, "url":PBF_URL,
        "sha256":digest_file(source),"municipalRelation":boundary_id,
        "changedTiles":len(changed),"counts":dict(counts),
    }
    if overture:
        index["buildingCoverage"]["overture"] = {"release":release,"sha256":digest_file(overture),
                                               "url":"https://docs.overturemaps.org/"}
    index["version"] = city_version(directory,index)
    write_json(index_file,index)
    print(json.dumps(index["buildingCoverage"],ensure_ascii=False))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("osm",type=Path)
    parser.add_argument("city",type=Path,default=Path("content/daejeon"),nargs="?")
    parser.add_argument("--overture",type=Path,help="GeoJSON sequence of Overture building records")
    parser.add_argument("--release",help="Version of the optional Overture extract")
    args = parser.parse_args()
    if bool(args.overture) != bool(args.release):
        parser.error("--overture and --release are required together")
    fill(args.city,args.osm,args.overture,args.release)
