"""Fetch sources for build_districts.py. Requires pmtiles, mapbox-vector-tile, Shapely 2."""
import gzip
import json
import math
import sys
import time
import urllib.request as http
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import NamedTemporaryFile

import mapbox_vector_tile
from pmtiles.reader import Reader
from shapely.geometry import mapping, shape
from shapely.ops import transform

root = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/"data/raw/districts"
root.mkdir(parents=True,exist_ok=True)
overture = "https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com/tiles/2026-11-18.0/buildings.pmtiles"

def download(url, path, headers=None):
    if path.exists():return path
    opts={"User-Agent":"KAIST-RPG district map builder",**(headers or {})}
    for attempt in range(4):
        try:
            with http.urlopen(http.Request(url,headers=opts),timeout=90) as r:
                if "Range" in opts and r.status!=206:raise OSError("Expected an HTTP byte range")
                data=r.read()
            with NamedTemporaryFile(dir=root,delete=False) as f:
                f.write(data)
            Path(f.name).replace(path)
            return path
        except OSError:
            if attempt==3:raise
            time.sleep(2**attempt)

def tile(lon,lat,z):
    n=2**z
    return int((lon+180)/360*n),int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n)

def osm_dem():
    jobs=[]
    for i in range(5):
        for j in range(4):
            w,s=127.337+i*.006,36.357+j*.006
            bbox=f"{w:.5f},{s:.5f},{w+.006:.5f},{s+.006:.5f}"
            jobs.append(("https://api.openstreetmap.org/api/0.6/map?bbox="+bbox,root/f"{i}-{j}.osm"))
    left,top=tile(127.336,36.388,15);right,bottom=tile(127.374,36.351,15)
    for x in range(left,right+1):
        for y in range(top,bottom+1):
            jobs.append((f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/{x}/{y}.png",root/f"dem-{x}-{y}.png"))
    with ThreadPoolExecutor(3) as pool:list(pool.map(lambda args:download(*args),jobs))

def buildings():
    def fetch_range(offset,size):
        local=root/f"range-{offset}-{size}"
        download(f"{overture}?offset={offset}&n={size}",local,{"Range":f"bytes={offset}-{offset+size-1}"})
        return local.read_bytes()
    reader=Reader(fetch_range);z=reader.header()["max_zoom"];n=2**z
    left,top=tile(127.337,36.382,z);right,bottom=tile(127.367,36.357,z)
    buildings=[]
    for x in range(left,right+1):
        for y in range(top,bottom+1):
            raw=reader.get(z,x,y)
            if not raw:continue
            layer=mapbox_vector_tile.decode(gzip.decompress(raw)).get("building",{})
            extent=layer.get("extent",4096)
            def geographic(a,b):
                return (x+a/extent)/n*360-180,math.degrees(math.atan(math.sinh(math.pi*(1-2*(y+1-b/extent)/n))))
            for f in layer.get("features",[]):
                p=transform(geographic,shape(f["geometry"]))
                if not p.is_empty:buildings.append([f["properties"],mapping(p)])
    (root/"extra.json").write_text(json.dumps(buildings))

if __name__=="__main__":
    boundaries=download("https://raw.githubusercontent.com/KnellBalm/kr-admin-geojson/3a859f2a45be8acf8237d9eefd9565f99cc603da/emd.geojson",root/"emd")
    for f in json.loads(boundaries.read_text())["features"]:
        p=f["properties"]
        if p["EMD_CD"] in ("30200122","30200123"):
            (root/(p["EMD_ENG_NM"]+".json")).write_text(json.dumps(f))
    name=http.quote("소상공인시장진흥공단_상가(상권)정보_대전_202506.csv")
    download("https://huggingface.co/datasets/ginipick/market/resolve/a6aed20732aa75f3d5cbf6ab43277c826e372473/"+name,root/"stores.csv")
    osm_dem()
    if not (root/"extra.json").exists():buildings()
