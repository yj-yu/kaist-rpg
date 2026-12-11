#!/usr/bin/env python3
"""Fit recorded business names to plausible street-facing walls in the packed city."""
import argparse
from collections import Counter, defaultdict
from math import hypot
from pathlib import Path
import unicodedata

from shapely import STRtree
from shapely.geometry import LineString, Point
from shapely.ops import nearest_points

from fill_daejeon_buildings import city_version, footprint, read_json, tile_key
from import_daejeon_chunks import REVISION, write_json

SOURCE = "SEMAS commercial district data via KoreaWorld RPG"
SNAPSHOT = "2026-09-30"


def shop_name(value):
    return " ".join("".join(c for c in unicodedata.normalize("NFC", value)
                            if c.isprintable()).split())[:36]


def sides(points):
    winding = 1 if sum(a[0]*b[1] - b[0]*a[1] for a,b in zip(points,points[1:]+points[:1])) > 0 else -1
    for i,(a,b) in enumerate(zip(points,points[1:]+points[:1])):
        dx,dz = b[0]-a[0],b[1]-a[1]
        length = hypot(dx,dz)
        if length >= 2.8:
            yield i,a,b,length,(winding*dz/length,-winding*dx/length)


def front(building, site, road_tree, roads):
    options = []
    for edge,a,b,length,normal in sides(building["p"]):
        midpoint = Point((a[0]+b[0])/2,(a[1]+b[1])/2)
        road_ids = road_tree.query(midpoint,predicate="dwithin",distance=55)
        street_distance = None
        for i in road_ids:
            street = nearest_points(midpoint,roads[i])[1]
            dx,dz = street.x-midpoint.x,street.y-midpoint.y
            distance = hypot(dx,dz)
            if distance > 0 and (dx*normal[0]+dz*normal[1])/distance > .40:
                street_distance = min(street_distance if street_distance is not None else distance,distance)
        if street_distance is None:
            continue
        along = ((site.x-a[0])*(b[0]-a[0])+(site.y-a[1])*(b[1]-a[1]))/length
        span = min(length-.3, max(.3,along))
        x,z = a[0]+(b[0]-a[0])*span/length,a[1]+(b[1]-a[1])*span/length
        cost = hypot(site.x-x,site.y-z) + .28 * street_distance
        options.append((cost,edge,a,b,length,normal,span))
    return min(options,default=None)


def fit_wall(shops, edge):
    _,a,b,length,normal,_ = edge
    ordered = sorted(shops,key=lambda entry:(entry[0],entry[1]["id"]))[:3]
    ordered.sort(key=lambda entry:(entry[2],entry[1]["id"]))
    if not ordered:
        return
    span = (length-.5)/len(ordered)
    if span < 1.6:
        yield from fit_wall(ordered[:max(1,int((length-.5)/1.6))],edge)
        return
    width = min(4.8,span-.18)
    if len(ordered) == 1:
        centers = [min(length-.25-width/2,max(.25+width/2,ordered[0][2]))]
    else:
        centers = [.25+span*(i+.5) for i in range(len(ordered))]
    for (_,shop,_),center in zip(ordered,centers):
        x = a[0]+(b[0]-a[0])*center/length
        z = a[1]+(b[1]-a[1])*center/length
        yield {**shop,"p":[round(x,2),round(z,2)],"n":[round(v,4) for v in normal],"w":round(width,2)}


def add_streetfronts(directory, staging):
    index_file = directory/"index.json"
    index = read_json(index_file)
    if "storefronts" in index:
        raise ValueError("Start with the packed tiles before assigning a different business snapshot.")
    manifest = read_json(staging/"manifest.json")
    if manifest["sourceRevision"] != REVISION or manifest["missingMacros"]:
        raise ValueError("Expected the complete, pinned KoreaWorld snapshot.")
    tiles, shapes, buildings, roads = {}, [], [], []
    for key in index["keys"]:
        tile = tiles[key] = read_json(directory/"tiles"/(key+".json"))
        for building in tile["b"]:
            if building["h"] < 2.6 or building["style"] == "utility":
                continue
            shape = footprint(building)
            if not shape.is_empty:
                shapes.append(shape)
                buildings.append(building)
        roads.extend(LineString(r["p"]) for r in tile["r"]
                     if r["t"] != "motorway" and not (r["sourceFlags"] & 1))
    building_tree = STRtree(shapes)
    road_tree = STRtree(roads)
    groups, wall_info = defaultdict(list), {}
    seen = set()
    counts = Counter()
    for region in manifest["regions"]:
        for record in region["chunks"]:
            for source in read_json(staging/record["file"])["signs"]:
                name = shop_name(source["name"])
                if not name or not 0 <= source["category"] < 6:
                    continue
                counts["sourceRecords"] += 1
                point = Point(source["p"])
                candidates = sorted((round(shapes[i].distance(point),3),i)
                                    for i in building_tree.query(point,predicate="dwithin",distance=6))
                if not candidates:
                    continue
                distance,i = candidates[0]
                if len(candidates)>1 and candidates[1][0]-distance < 1.4:
                    counts["ambiguousBuilding"] += 1
                    continue
                building = buildings[i]
                # Business registrations in residential towers can be home offices.
                if building["style"] in {"housing","tower"} and building["fl"] >= 7 and distance > 0:
                    continue
                if source["category"] == 5 and distance > 0 and building["style"] != "shop":
                    continue
                ident = building["id"]
                if (ident,name) in seen:
                    continue
                wall = front(building,point,road_tree,roads)
                if not wall:
                    continue
                seen.add((ident,name))
                _,edge,*rest = wall
                wall_info[ident,edge] = (i,*rest)
                cost = distance + (2 if source["category"]==5 else 0)
                groups[ident,edge].append((cost,{"id":source["id"],"b":ident,"name":name,
                                                "c":source["category"]},wall[-1]))
    changed = set()
    for wall, candidates in sorted(groups.items()):
        i,*_ = wall_info[wall]
        key = tile_key(*buildings[i]["c"])
        # The catalogue follows the building owner, even if the wall crosses a tile edge.
        placed = list(fit_wall(candidates,wall_info[wall]))
        if placed and key in tiles:
            tiles[key].setdefault("s",[]).extend(placed)
            changed.add(key)
            counts["attached"] += len(placed)
    if not changed:
        raise ValueError("No source businesses could be associated with a street-facing wall.")
    for key in sorted(changed):
        write_json(directory/"tiles"/(key+".json"),tiles[key])
    index["storefronts"] = {"source":SOURCE,"snapshot":SNAPSHOT,"sourceRevision":REVISION,
                            "changedTiles":len(changed),"counts":dict(counts)}
    index["version"] = city_version(directory,index)
    write_json(index_file,index)
    print(index["storefronts"])


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("stage",type=Path)
    p.add_argument("city",type=Path,default=Path("content/daejeon"),nargs="?")
    args = p.parse_args()
    add_streetfronts(args.city,args.stage)
