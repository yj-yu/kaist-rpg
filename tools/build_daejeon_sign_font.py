#!/usr/bin/env python3
"""Build a single locally hosted Hangul font for the published business names."""
import argparse
import hashlib
import json
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

from import_daejeon_chunks import write_json


def build(source, license_file, city):
    target = city/"storefront-hangul.woff2"
    index_path = city/"index.json"
    index = json.loads(index_path.read_bytes())
    chars = set("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 -&.'()")
    for key in index["keys"]:
        tile = json.loads((city/"tiles"/(key+".json")).read_bytes())
        for sign in tile.get("s",[]):
            chars.update(sign["name"])
    # 상가정보 전체판(tools/build_daejeon_shops.py)
    for path in sorted((city/"shops").glob("*_*.json")):
        for sign in json.loads(path.read_bytes())["s"]:
            chars.update(sign["name"])
    font = instantiateVariableFont(TTFont(source),{"wght":700},updateFontNames=True)
    names = {1:"Daejeon Signs",2:"Bold",4:"Daejeon Signs Bold",
             6:"DaejeonSigns-Bold",16:"Daejeon Signs",17:"Bold"}
    for name in font["name"].names:
        if name.nameID in names:
            name.string = names[name.nameID]
    options = subset.Options()
    options.name_IDs = [0,1,2,4,5,6,13,14,16,17]
    options.name_legacy = True
    options.name_languages = ["*"]
    sub = subset.Subsetter(options)
    sub.populate(text="".join(sorted(chars)))
    sub.subset(font)
    font.flavor = "woff2"
    font.save(target)
    notice = "\n".join(line.rstrip() for line in license_file.read_text(encoding="utf-8").splitlines())
    (city/"storefront-font-OFL.txt").write_text(notice+"\n",encoding="utf-8",newline="\n")
    index["storefronts"]["font"] = {"file":target.name,"sha256":hashlib.sha256(target.read_bytes()).hexdigest(),
                                   "source":"Noto Sans KR (subset, SIL OFL 1.1)"}
    write_json(index_path,index)
    print(f"{len(chars)} requested characters, {target.stat().st_size} font bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("font",type=Path)
    parser.add_argument("license",type=Path)
    parser.add_argument("--city",type=Path,default=Path("content/daejeon"))
    args = parser.parse_args()
    build(args.font,args.license,args.city)
