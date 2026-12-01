"""Bake gameplay parking rows from the shipped map. Requires Node and Shapely 2.

Each row records the two ends at the aisle, its signed depth and the bay count.
Mapped aisles take precedence. Unmapped layouts are fitted to the lot's long
axis, leaving a drive aisle. Dimensions and counts are illustrative.
"""
import json
import math
from pathlib import Path
import subprocess

from shapely import STRtree, union_all
from shapely.geometry import LineString, Polygon
from shapely.prepared import prep

ROOT = Path(__file__).resolve().parents[1]
WIDTH = {"service": 4.2, "residential": 5.7, "unclassified": 6.4, "living_street": 4.8,
         "tertiary": 7, "secondary": 9, "primary": 11, "cycleway": 2.8, "pedestrian": 4, "steps": 1.8}


def road_width(r):
    if r.get("width"):
        return r["width"]
    if r.get("lanes"):
        return r["lanes"] * 3.12 + .4
    if r.get("service") == "parking_aisle":
        return 4.5
    if r.get("footway") == "sidewalk":
        return 3.5 if r.get("segregated") == "yes" else 2.35
    return WIDTH.get(r["t"], 2.1)


def long_axis(poly):
    ring = list(poly.minimum_rotated_rectangle.exterior.coords)
    a, b = max(zip(ring, ring[1:]), key=lambda v: math.dist(*v))
    span = math.dist(a, b)
    u = ((b[0]-a[0])/span, (b[1]-a[1])/span)
    return u


def rows_for_lot(lot, free, aisles, street):
    paint = []
    if free.is_empty:
        return paint
    occupied = []
    available = prep(free)

    def row(a, b, offset, depth, pitch):
        dx, dz = b[0]-a[0], b[1]-a[1]
        length = math.hypot(dx, dz)
        count = int(length / pitch)
        if not count:
            return
        ux, uz = dx/length, dz/length
        margin = (length-count*pitch)*.5
        def point(i, d):
            t = margin+i*pitch
            return (round(a[0]+ux*t-uz*d, 2), round(a[1]+uz*t+ux*d, 2))
        def flush(first, end):
            if first == end:
                return
            quad = Polygon([point(first,offset), point(end,offset), point(end,offset+depth), point(first,offset+depth)])
            occupied.append(quad)
            paint.append([*point(first,offset), *point(end,offset), depth, end-first])
        first = 0
        prior = prep(union_all(occupied)) if occupied else None
        for i in range(count):
            cell = Polygon([point(i,offset),point(i+1,offset),point(i+1,offset+depth),point(i,offset+depth)])
            if not available.covers(cell) or prior and prior.intersects(cell):
                flush(first,i)
                first = i+1
        flush(first,count)

    for line, half in aisles:
        coords = list(line.simplify(.35).coords)
        for a,b in zip(coords,coords[1:]):
            for sign in (1,-1):
                row(a,b,sign*(half+.36),sign*4.85,2.55)
    if paint:
        return paint

    # Rims and isolated roadside bays often have a road beside, rather than in, their polygon.
    ux,uz = long_axis(lot)
    coords = list(lot.exterior.coords)
    along = [x*ux+z*uz for x,z in coords]
    across = [-x*uz+z*ux for x,z in coords]
    lo,hi = min(across)+.24,max(across)-.24
    def endpoints(d):
        return [(ux*t-uz*d,uz*t+ux*d) for t in [min(along)+.18,max(along)-.18]]
    width = hi-lo
    if width < 2.0:
        return paint
    if street or width < 9.7:
        # Try small offsets on irregular rims; never squeeze a perpendicular bay into a parallel strip.
        depth, pitch = (2.0,5.9) if width < 4.75 else (4.65,2.55)
        if depth <= width:
            slack = width-depth
            for fraction in (.5,.18,.82):
                row(*endpoints(lo+slack*fraction),0,depth,pitch)
    else:
        # Keep through access, including for narrow single-loaded lots.
        pairs = int((width+0.1)/15.4)
        if not pairs:
            row(*endpoints(lo),0,4.85,2.55)
        for i in range(pairs):
            centre = lo + (i+.5)*width/pairs
            for sign in (1,-1):
                row(*endpoints(centre),sign*2.85,sign*4.78,2.55)
    return paint


def main():
    # Use the same road tags and stable geometry-keyed lookup as the running game.
    script = """global.window=global;require('./campus-road-data.js');
const d=require('./campus.json');for(const r of d.r)Object.assign(r,KaistRoadData.forRoad(r));
for(const a of d.a)Object.assign(a,KaistRoadData.forArea(a));
console.log(JSON.stringify({r:d.r,a:d.a,b:d.b,c:d.campus,extra:KaistRoadData.areas}));"""
    data = json.loads(subprocess.check_output(["node","-e",script],cwd=ROOT))
    campus = union_all([Polygon(p).buffer(0) for p in data["c"]])
    obstacles, aisles = [], []
    for r in data["r"]:
        if len(r["p"]) < 2 or r.get("tu") or r.get("indoor") or r.get("layer",0) != 0:
            continue
        path = LineString(r["p"])
        half = road_width(r)/2
        obstacles.append(path.buffer(half+.17))
        if r.get("service") == "parking_aisle" or r["t"] == "service" and not r.get("area"):
            aisles.append((path, half))
    obstacles += [Polygon(b["p"]).buffer(.45) for b in data["b"] if b.get("in")]
    for a in data["a"]+data["extra"]:
        if a["t"] in ("grass","garden","water","shrubbery","bicycle_parking","grass_median","footway","pedestrian") and len(a["p"])>=3:
            obstacles.append(Polygon(a["p"],a.get("holes")).buffer(.13))
    tree = STRtree(obstacles)
    aisle_tree = STRtree([p for p,_ in aisles])
    result, modeled, eligible = [], 0, 0
    for a in data["a"]:
        if a["t"] != "parking" or a.get("parking") in ("underground","multi-storey") or a.get("appearance") == "e8-parking":
            continue
        lot = Polygon(a["p"],a.get("holes")).buffer(0)
        if lot.geom_type != "Polygon" or not campus.covers(lot.representative_point()):
            continue
        eligible += 1
        free = lot.buffer(-.12).difference(union_all([obstacles[i] for i in tree.query(lot,predicate="intersects")]))
        nearby = [aisles[i] for i in aisle_tree.query(lot.buffer(3),predicate="intersects")]
        nearby.sort(key=lambda x: -x[0].intersection(lot).length)
        rows = rows_for_lot(lot,free,nearby,a.get("parking")=="street_side")
        result.extend(rows)
        modeled += bool(rows)
    dest = ROOT / "content/ground/parking-rows.json"
    dest.write_text(json.dumps(result,separators=(",",":"))+"\n")
    print(f"{modeled}/{eligible} lots, {len(result)} rows, {sum(r[-1] for r in result)} bays")


if __name__ == "__main__":
    main()
