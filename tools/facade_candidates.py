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
        "fields":"id,computed_geometry,captured_at,creator","limit":100})
    req = urllib.request.Request("https://graph.mapillary.com/images?"+params,
        headers={"Authorization":"OAuth "+token})
    with urllib.request.urlopen(req, timeout=30) as response:
        data = json.load(response)
    rows = []
    for image in data.get("data", []):
        ident = public_id(image.get("id"))
        if ident is None:
            continue
        geometry = image.get("computed_geometry")
        point = None
        if isinstance(geometry, dict) and geometry.get("type") == "Point":
            coords = geometry.get("coordinates")
            if (isinstance(coords, list) and len(coords) >= 2
                    and all(type(n) in (int, float) for n in coords[:2])
                    and -180 <= coords[0] <= 180 and -90 <= coords[1] <= 90):
                point = {"type": "Point", "coordinates": coords[:2]}
        time = image.get("captured_at")
        row = {"id": ident, "geometry": point, "captured_at": time if type(time) is int else None,
               "review_url": "https://www.mapillary.com/app/?pKey=" + ident}
        creator = image.get("creator")
        if isinstance(creator, dict):
            credit = {}
            author_id = public_id(creator.get("id"))
            if author_id is not None:
                credit["id"] = author_id
            name = creator.get("username")
            if (isinstance(name, str) and name.strip() and name.isprintable()
                    and not any(c in name for c in ":/?&#=%\\") and not (token and token in name)):
                credit["username"] = name
            if credit:
                row["creator"] = credit
        rows.append(row)
    return rows


def public_id(value):
    if isinstance(value, (int, str)) and re.fullmatch(r"[0-9]+", str(value)):
        return str(value)
    return None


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
