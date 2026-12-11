#!/usr/bin/env python3
"""Import KoreaWorld's surveyed nationwide map into KAIST-local 500m chunks.

Input: a local checkout of yj-yu/koreaworld-rpg at the revision below.
Output is a staging dataset, not yet the live KAIST renderer.
Decoder adapted from KoreaWorld scripts/palaces/dump-korea-{buildings,roads}.mjs.
MIT: Copyright (c) 2026 Youngjae Yu and SeoulWorld RPG Contributors.
See KoreaWorld LICENSE and docs/ASSETS.md for the distinct data licenses.
"""
import argparse
import json
import math
import struct
import subprocess
import zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

REVISION = "1bead1e4679fa0e8941d913acea26faf318873a3"
# The bounding rectangle includes urban Daejeon and surrounding areas;
# it is NOT an official municipal boundary. Order: west, south, east, north.
BBOX = (127.22, 36.20, 127.56, 36.51)
SIZE = 500
SX = 111320 * math.cos(math.radians(37.5665))
KX = 111320 * math.cos(math.radians(36.37))
STYLES = {1: "tower", 2: "housing", 3: "shop", 4: "civic", 6: "utility"}
ROAD_TYPES = ["motorway", "primary", "secondary", "tertiary", "residential"]

def source_xy(lon, lat):
    return (lon - 126.9780) * SX, (37.5665 - lat) * 110950

def local_xy(x, z):
    lon, lat = 126.9780 + x / SX, 37.5665 - z / 110950
    return [round((lon - 127.361) * KX, 1), round((36.37 - lat) * 110574, 1)]

def read_macro(root, kind, gx, gz):
    p = root / "public" / "korea" / f"{kind}_{gx}_{gz}.bin"
    if not p.exists():
        return None
    data = zlib.decompress(p.read_bytes(), -15)
    magic = b"SKRB" if kind == "m" else b"SKRR"
    if data[:4] != magic or len(data) < 4104:
        raise ValueError(f"Invalid macro {p}")
    return data

def slot(data, tx, tz):
    if data is None:
        return None
    i = (tz % 32) * 32 + tx % 32
    start, end = struct.unpack_from("<II", data, 4 + i * 4)
    if not 4104 <= start <= end <= len(data):
        raise ValueError(f"Invalid slot offsets {(tx, tz, start, end)}")
    return memoryview(data)[start:end] if end > start + 2 else None

def buildings(data, tx, tz):
    b = slot(data, tx, tz)
    if b is None:
        return [], []
    n, = struct.unpack_from("<H", b)
    o = 2
    out = []
    for i in range(n):
        hdr, h8, yaw = struct.unpack_from("<HBB", b, o)
        o += 4
        nv, kind = hdr & 15, (hdr >> 4) & 7
        h = max(3.5, h8 * .5) if h8 <= 180 else 90 + (h8 - 180) * 5
        def dc(q, base):
            return base - 250 + q / 64
        if nv:
            pts = []
            for _ in range(nv):
                qx, qz = struct.unpack_from("<HH", b, o)
                o += 4
                pts.append((dc(qx, tx*SIZE), dc(qz, tz*SIZE)))
        else:
            qx, qz, hw, hd = struct.unpack_from("<HHBB", b, o)
            o += 6
            cx, cz = dc(qx, tx*SIZE), dc(qz, tz*SIZE)
            a = yaw * math.pi / 256
            ux, uz = math.cos(a)*hw*.25, math.sin(a)*hw*.25
            nx, nz = -math.sin(a)*hd*.25, math.cos(a)*hd*.25
            pts = [(cx+s*ux+t*nx, cz+s*uz+t*nz) for s,t in
                   [(-1,-1),(1,-1),(1,1),(-1,1)]]
        p = [local_xy(*q) for q in pts]
        if len(set(map(tuple,p))) < 3:
            continue
        area = sum(a[0]*c[1]-c[0]*a[1] for a,c in zip(p,p[1:]+p[:1]))
        if abs(area) < 2:
            continue
        if area < 0:
            p.reverse()
        style = STYLES.get(kind,"housing")
        c = [round(sum(q[j] for q in p)/len(p),1) for j in (0,1)]
        out.append({"id":f"kr:{tx}:{tz}:{i}","p":p,"c":c,"h":h,
                    "style":style,"fl":max(1,round(h/(3.0 if kind==1 else 3.5))),
                    "heightSource":"koreaworld-mixed-measured-estimated",
                    "sourceKind":kind,"roofIndex":(hdr>>8)&15})
    # Current SKRB slots also store surveyed commercial names after geometry.
    ns = b[o]; o += 1
    signs = []
    for i in range(ns):
        qx,qz,category,length = struct.unpack_from("<HHBB", b, o)
        o += 6
        if o+length > len(b):
            raise ValueError("Truncated sign name")
        name = bytes(b[o:o+length]).decode("utf-8"); o += length
        signs.append({"id":f"kr:s:{tx}:{tz}:{i}", "p":local_xy(tx*SIZE-250+qx/64,tz*SIZE-250+qz/64),"name":name,"category":category})
    if len(b)-o not in (0,1) or (len(b)-o == 1 and b[o] != 0):
        raise ValueError(f"Unexpected building slot length {(tx,tz,o,len(b))}")
    return out, signs

def roads(data, tx, tz):
    b = slot(data, tx, tz)
    if b is None:
        return []
    n, = struct.unpack_from("<H", b)
    o = 2
    out = []
    for i in range(n):
        c, flags, w10, np = struct.unpack_from("<BBHH", b, o)
        o += 6
        pts = []
        for _ in range(np):
            x,z = struct.unpack_from("<hh", b, o)
            o += 4
            pt = local_xy(tx*SIZE+250+x*.1,tz*SIZE+250+z*.1)
            if not pts or pt != pts[-1]:
                pts.append(pt)
        if len(pts) >= 2:
            out.append({"id":f"kr:r:{tx}:{tz}:{i}","p":pts,
                        "t":ROAD_TYPES[c] if c < len(ROAD_TYPES) else "unclassified",
                        "sourceClass":c,"sourceFlags":flags,"tags":{"width":w10*.1}})
    if o != len(b):
        raise ValueError(f"Unexpected road slot length {(tx,tz,o,len(b))}")
    return out

def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, separators=(",",":"))+"\n",encoding="utf-8")
    tmp.replace(path)

def write_chunk(output, building_macro, road_macro, tx, tz):
    b, signs = buildings(building_macro, tx, tz)
    r = roads(road_macro, tx, tz)
    if not (b or signs or r):
        return None
    name = f"chunks/{tx}_{tz}.json"
    write_json(output / name, {"b": b, "r": r, "signs": signs})
    return {"file": name, "tx": tx, "tz": tz,
            "bounds": [*local_xy(tx*SIZE, tz*SIZE), *local_xy((tx+1)*SIZE, (tz+1)*SIZE)],
            "buildings": len(b), "roads": len(r), "signs": len(signs)}

def export(root, output, workers):
    actual = subprocess.check_output(["git","-C",str(root),"rev-parse","HEAD"],text=True).strip()
    if actual != REVISION:
        raise ValueError(f"Expected KoreaWorld {REVISION}, found {actual}")
    w,s,e,n = BBOX
    x0,z0 = source_xy(w,n)
    x1,z1 = source_xy(e,s)
    xs = range(math.floor(x0/SIZE), math.floor(x1/SIZE)+1)
    zs = range(math.floor(z0/SIZE), math.floor(z1/SIZE)+1)
    macros = {}
    for gx,gz in sorted({(x//32,z//32) for x in xs for z in zs}):
        for k in ("m","r"):
            macros[k,gx,gz] = read_macro(root,k,gx,gz)
    # 4 columns x 3 rows, twelve independent import jobs with disjoint slot ownership.
    def job(region):
        col,row = region%4, region//4
        xx = list(xs)[len(xs)*col//4:len(xs)*(col+1)//4]
        zz = list(zs)[len(zs)*row//3:len(zs)*(row+1)//3]
        records = []
        for tx in xx:
            for tz in zz:
                m,r = (macros[k,tx//32,tz//32] for k in ("m","r"))
                record = write_chunk(output, m, r, tx, tz)
                if record is not None:
                    records.append(record)
        return {"id":f"zone-{region+1:02d}","chunks":records}
    with ThreadPoolExecutor(max_workers=min(12,workers)) as pool:
        regions = list(pool.map(job,range(12)))
    missing = [f"{k}_{gx}_{gz}" for (k,gx,gz),v in macros.items() if v is None]
    manifest = {"schema":1,"source":"yj-yu/koreaworld-rpg","sourceRevision":actual,
                "sourceBounds":BBOX,"origin":[127.361,36.37],"chunkSizeSourceMeters":SIZE,
                "regions":regions,"missingMacros":missing,
                "attribution":["VWorld / MOLIT (KOGL Type 1)","Overture Maps / OSM (ODbL-1.0)",
                               "MOIS road-name address map (KOGL Type 1)"],
                "limitations":["Rectangular study extent, not administrative boundary",
                  "Source heights include estimates; road names, DEM and facade evidence not imported",
                  "Source road runs may extend beyond their owning tile; retain full run",
                  "Source dataset caps dense tiles at 440 buildings and 1200 roads; coverage is not complete",
                  "Staging only; campus exclusion, collision and runtime streaming pending"]}
    write_json(output/"manifest.json",manifest)
    print(json.dumps({"regions":len(regions),"chunks":sum(len(r["chunks"]) for r in regions),
                      "buildings":sum(c["buildings"] for r in regions for c in r["chunks"]),
                      "roads":sum(c["roads"] for r in regions for c in r["chunks"]),
                      "missingMacros":missing}))

if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("koreaworld",type=Path)
    ap.add_argument("--output",type=Path,default=Path("content/daejeon-staging"))
    ap.add_argument("--workers",type=int,default=12)
    args = ap.parse_args()
    if args.workers < 1:
        ap.error("--workers must be positive")
    export(args.koreaworld,args.output,args.workers)
