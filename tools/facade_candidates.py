#!/usr/bin/env python3
"""Generate review-only facade candidates; never modify campus geometry."""
import argparse
import glob
import json
import os
from pathlib import Path
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
COLORS = {"white":"#ffffff","grey":"#808080","gray":"#808080","red":"#a52a2a",
          "brown":"#795548","beige":"#d8c8ad","black":"#222222","yellow":"#e5cf83"}
MATERIALS = {"brick":"brick","stone":"stone","concrete":"panel","glass":"glass","metal":"corrugated","plaster":"paint"}

def colour(value):
    value = value.lower().strip()
    return value if re.fullmatch(r"#[0-9a-f]{6}",value) else COLORS.get(value)

def candidates(campus, paths):
    ids = {str(b["osm"]) for b in campus["b"] if b.get("in") and b.get("osm")}
    found = {}
    for path in paths:
        for el in ET.parse(path).getroot().findall("way"):
            ident = el.get("id")
            if ident not in ids:
                continue
            tags = {t.get("k"):t.get("v","") for t in el.findall("tag")}
            patch = {k:v for k,v in {
                "wall":colour(tags.get("building:colour","")),
                "roof":colour(tags.get("roof:colour","")),
                "finish":MATERIALS.get(tags.get("building:material",""))}.items() if v}
            if patch:
                found[ident] = {"key":"osm:"+ident,"patch":patch,"source":"https://www.openstreetmap.org/way/"+ident,
                                "license":"ODbL-1.0","approved":False}
    return [found[k] for k in sorted(found)]

def discover(bbox, token):
    # Metadata only: no downloading or publishing images, and no secret in output.
    params = urllib.parse.urlencode({"bbox":",".join(map(str,bbox)),
        "fields":"id,computed_geometry,captured_at,compass_angle","limit":100})
    req = urllib.request.Request("https://graph.mapillary.com/images?"+params,
        headers={"Authorization":"OAuth "+token})
    with urllib.request.urlopen(req, timeout=30) as response:
        data = json.load(response)
    return [{"id":str(i["id"]),"geometry":i.get("computed_geometry"),
             "captured_at":i.get("captured_at"),"compass_angle":i.get("compass_angle"),
             "review_url":"https://www.mapillary.com/app/?pKey="+str(i["id"])}
            for i in data.get("data",[])]

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--osm", default=str(ROOT/"data/raw/osm/*.osm"))
    p.add_argument("--output", required=True)
    p.add_argument("--mapillary", action="store_true")
    a = p.parse_args()
    campus = json.loads((ROOT/"campus.json").read_text())
    paths = sorted(glob.glob(a.osm))
    if not paths and not a.mapillary:
        p.error("No OSM files; run tools/fetch_osm.py or supply --osm")
    report = {"schema":1,"candidates":candidates(campus,paths),"imagery":[]}
    if a.mapillary:
        token = os.environ.get("MAPILLARY_ACCESS_TOKEN")
        if not token: p.error("Set MAPILLARY_ACCESS_TOKEN in environment")
        bbox = json.loads((ROOT/"tools/site.json").read_text())["bbox"]
        try: report["imagery"] = discover(bbox,token)
        except Exception: p.error("Mapillary metadata request failed; check access and bbox")
    Path(a.output).write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    print("Facade candidates:",len(report["candidates"]),"Image leads:",len(report["imagery"]))

if __name__ == "__main__":
    main()
