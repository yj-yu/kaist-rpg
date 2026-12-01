#!/usr/bin/env python3
"""Inventory geographically distributed street photos, adapted from UW RPG.
Photo evidence only: never modify game geometry or publish credentials.
"""
import argparse
import json
import math
import os
from pathlib import Path
from urllib.parse import urlencode, urlparse
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

ROAD_TYPES = {"primary", "secondary", "tertiary", "residential", "service",
              "footway", "pedestrian", "cycleway", "unclassified", "living_street", "path"}

def samples(world, limit):
    cells = {}
    for road in world["r"]:
        if road.get("t") not in ROAD_TYPES or road.get("tu"):
            continue
        for a, b in zip(road["p"], road["p"][1:]):
            n = max(1, math.ceil(math.dist(a, b) / 60))
            for i in range(n+1):
                x, z = (a[j]+(b[j]-a[j])*i/n for j in range(2))
                cells.setdefault((round(x/80), round(z/80)), (x, z))
    ordered = sorted(cells.values())
    count = min(limit, len(ordered))
    return [ordered[i*len(ordered)//count] for i in range(count)]

def query(path, params, token):
    req = Request("https://graph.mapillary.com/" + path + "?" + urlencode(params),
                  headers={"Authorization":"OAuth "+token})
    with urlopen(req, timeout=25) as response:
        return json.load(response)

def token_from_env():
    for name in ("MAPILLARY_ACCESS_TOKEN", "MAPILLARY_TOKEN"):
        token = os.environ.get(name, "").strip()
        if token and all(33 <= ord(c) <= 126 for c in token):
            return token, name
    raise SystemExit("No usable Mapillary Actions secret delivered.")

def position(row, origin):
    c = (row.get("computed_geometry") or row.get("geometry") or {}).get("coordinates", [])
    if len(c) != 2 or not all(isinstance(v, (int, float)) and math.isfinite(v) for v in c):
        return None
    return ((c[0]-origin[0])*111320*math.cos(math.radians(origin[1])), (origin[1]-c[1])*110574)

def select(rows, origin, limit):
    buckets = {}
    for row in rows:
        p = position(row, origin)
        if p is None:
            continue
        buckets.setdefault((math.floor(p[0]/200), math.floor(p[1]/200)), []).append(row)
    result = []
    while buckets and len(result) < limit:
        for key in sorted(list(buckets)):
            result.append(buckets[key].pop(0))
            if not buckets[key]:
                del buckets[key]
            if len(result) >= limit:
                break
    return result

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--max-queries", type=int, default=30)
    parser.add_argument("--limit", type=int, default=24)
    parser.add_argument("--output", default="evidence/mapillary-streets")
    args = parser.parse_args()
    if not 1 <= args.max_queries <= 100 or not 1 <= args.limit <= 60:
        parser.error("query limit 1..100, photo limit 1..60")
    token, name = token_from_env()
    print(name + ": supplied (value never printed)")
    world = json.loads(Path("campus.json").read_text())
    origin = world["origin"]
    root = Path(args.output)
    root.mkdir(parents=True, exist_ok=True)
    photos = root / "photos"
    photos.mkdir(exist_ok=True)
    points = samples(world, args.max_queries)
    if not points:
        raise SystemExit("No road samples")
    images = {}
    for x, z in points:
        lon = origin[0] + x/(111320*math.cos(math.radians(origin[1])))
        lat = origin[1] - z/110574
        try:
            raw = query("images", {"bbox":f"{lon-.00065},{lat-.00045},{lon+.00065},{lat+.00045}",
                "limit":100, "fields":"id,computed_geometry,geometry,computed_compass_angle,captured_at,camera_type"}, token)
            if not isinstance(raw.get("data"), list):
                raise ValueError("invalid response")
        except HTTPError as e:
            raise SystemExit("Mapillary image query HTTP "+str(e.code)) from None
        except (URLError, TimeoutError, ValueError, OSError):
            raise SystemExit("Mapillary query or response failed") from None
        for row in raw["data"]:
            ident = str(row.get("id", ""))
            if ident.isdigit():
                images[ident] = {"id":ident, **{k:row.get(k) for k in ("computed_geometry","geometry","computed_compass_angle","captured_at","camera_type")},
                                 "url":"https://www.mapillary.com/app/?pKey="+ident}
    (root/"inventory.json").write_text(json.dumps({"query_count":len(points),"images":list(images.values())},ensure_ascii=False,indent=2))
    review = []
    for row in select(images.values(), origin, args.limit):
        ident = row["id"]
        item = {**row, "review":"unreviewed", "license":"CC BY-SA (verify before reuse)",
                "topics":["curbs","paving","crossings","lighting","signs","street furniture","planting"]}
        try:
            meta = query(ident, {"fields":"id,creator,thumb_1024_url,captured_at"}, token)
            creator = meta.get("creator") or {}
            item["creator"] = creator.get("username") if isinstance(creator,dict) else None
            item["captured_at"] = meta.get("captured_at") or row.get("captured_at")
            url = meta.get("thumb_1024_url")
            if not item["creator"] or not isinstance(url,str) or urlparse(url).scheme!="https":
                item["status"] = "missing attribution or thumbnail"
            else:
                with urlopen(Request(url,headers={"User-Agent":"KAIST RPG evidence review"}),timeout=25) as response:
                    data = response.read(8*1024*1024+1)
                if len(data)>8*1024*1024 or not data.startswith(b"\xff\xd8\xff"):
                    raise ValueError("invalid JPEG")
                (photos/(ident+".jpg")).write_bytes(data)
                item.update(status="downloaded",file="photos/"+ident+".jpg")
        except HTTPError as e:
            item["status"]="HTTP "+str(e.code)
        except (URLError,TimeoutError,ValueError,OSError):
            item["status"]="download or format error"
        review.append(item)
    (root/"review.json").write_text(json.dumps(review,ensure_ascii=False,indent=2))
    downloaded=sum(x["status"]=="downloaded" for x in review)
    print("Image references:",len(images),"review JPEGs:",downloaded)
    if not downloaded:
        raise SystemExit("No attributed review photos downloaded; check coverage and access.")

if __name__ == "__main__":
    main()
