#!/usr/bin/env python3
"""Check the supplemental building and wall-mounted sign data shipped in tiles."""
import argparse
from collections import Counter
import hashlib
import json
from math import floor, hypot
from pathlib import Path


def read(path):
    return json.loads(path.read_bytes())


def on_wall(building, sign):
    p = building["p"]
    x,z = sign["p"]
    nx,nz = sign["n"]
    winding = 1 if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))>0 else -1
    for a,b in zip(p,p[1:]+p[:1]):
        dx,dz = b[0]-a[0],b[1]-a[1]
        length = hypot(dx,dz)
        if length < sign["w"]:
            continue
        along = ((x-a[0])*dx+(z-a[1])*dz)/length
        depth = ((x-a[0])*dz-(z-a[1])*dx)/length
        if (abs(depth) <= .03 and sign["w"]/2-.03 <= along <= length-sign["w"]/2+.03
                and winding*(nx*dz-nz*dx)/length > .99):
            return True
    return False


def audit(directory):
    index = read(directory/"index.json")
    tile_size = index["tileSize"]
    files = sorted(p.stem for p in (directory/"tiles").glob("*.json"))
    if files != sorted(set(index["keys"])) or len(files) != len(index["keys"]):
        raise ValueError("Tile inventory disagrees with manifest")
    buildings,signs = set(),set()
    counts = Counter()
    digest = hashlib.sha256((directory/index["terrain"]["file"]).read_bytes())
    digest.update((directory/index["cover"]).read_bytes())
    legacy = digest.copy() if not (index.get("buildingCoverage") or index.get("storefronts")) else None
    for key in index["keys"]:
        path = directory/"tiles"/(key+".json")
        data = path.read_bytes()
        digest.update(path.name.encode("ascii"))
        canonical = data.replace(b"\r\n",b"\n")
        digest.update(canonical)
        if legacy:
            legacy.update(path.name.encode("ascii"))
            legacy.update(canonical.replace(b"\n",b"\r\n"))
        tile = json.loads(data)
        by_id = {b["id"]:b for b in tile["b"]}
        if len(by_id) != len(tile["b"]) or buildings.intersection(by_id):
            raise ValueError(f"Duplicate building IDs in {key}")
        buildings.update(by_id)
        counts["buildings"] += len(by_id)
        for ident,b in by_id.items():
            if ident.startswith(("osm:","ov:")):
                if (len(b["p"])<3 or not 2<=b["h"]<=350 or
                    key != "_".join(str(floor(v/tile_size)) for v in b["c"])):
                    raise ValueError(f"Invalid supplemental footprint {ident} in {key}")
                counts["osmAdded" if ident.startswith("osm:") else "overtureAdded"] += 1
        if tile.get("s"):
            counts["storefrontTiles"] += 1
        for sign in tile.get("s",[]):
            if (sign["id"] in signs or sign["b"] not in by_id or not sign["name"].strip()
                    or not 1.2<=sign["w"]<=4.8 or not on_wall(by_id[sign["b"]],sign)):
                raise ValueError(f"Invalid storefront {sign['id']} in {key}")
            signs.add(sign["id"])
    counts["storefronts"] = len(signs)
    if index["version"] not in {h.hexdigest()[:16] for h in (digest,legacy) if h is not None}:
        raise ValueError("Packed tile bytes disagree with manifest version")
    if counts["buildings"] != index["counts"]["buildings"]:
        raise ValueError("Building total disagrees with manifest")
    fill = index.get("buildingCoverage",{}).get("counts",{})
    if any(counts[k] != fill.get(k,0) for k in ("osmAdded","overtureAdded")):
        raise ValueError("Supplemental counts disagree with manifest")
    fronts = index.get("storefronts",{})
    if counts["storefronts"] != fronts.get("counts",{}).get("attached",0) or counts["storefrontTiles"] != fronts.get("changedTiles",0):
        raise ValueError("Storefront counts disagree with manifest")
    return counts


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("city",type=Path,default=Path("content/daejeon"),nargs="?")
    print(json.dumps(audit(parser.parse_args().city)))
