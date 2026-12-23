"""Paired comparison of baseline and revised game frames against the same photographs."""
import argparse
import hashlib
import json
from pathlib import Path
import runpy
from statistics import mean
from fractions import Fraction
from PIL import Image, ImageOps

rodeo = runpy.run_path(str(Path(__file__).with_name("compare-rodeo.py")))
FIELDS = ("srgb_mae_8bit", "unmatched_photo_edge_fraction", "unmatched_game_edge_fraction")


def exact_change(before, after, key):
    # Denominators can change when game geometry changes. Compare ratios,
    # including improvements or regressions below the display precision.
    return Fraction(*after["counts"][key]) - Fraction(*before["counts"][key])


def paired(before, after, references, *, fixed_panel=False, all_buildings=False):
    groups = {}
    shots = [rodeo["manifest"](folder) for folder in (before, after, references)]
    if not shots[0].keys() == shots[1].keys() == shots[2].keys():
        raise ValueError("Camera sets differ")
    strict = fixed_panel or all_buildings
    expected = 1208 if all_buildings else 13
    if strict and (len(shots[0]) != expected or before.resolve() == after.resolve()):
        raise ValueError(f"Expected {expected} views in distinct render directories")
    if all_buildings:
        ids = {str(s["osm"]) for s in shots[2].values()}
        if len(ids) != expected:
            raise ValueError("Duplicate building IDs")
        buildings = json.loads((Path(__file__).resolve().parents[1] / "content/districts/map.json").read_text())["b"]
        if ids != {str(b["osm"]) for b in buildings}:
            raise ValueError("Wrong building inventory")
    for name, original in shots[0].items():
        if all_buildings:
            ref = shots[2][name]
            digest = hashlib.sha256((references / (name + ".jpg")).read_bytes()).hexdigest()
            with Image.open(references / (name + ".jpg")) as photo:
                if ImageOps.exif_transpose(photo).size != (1280, 720):
                    raise ValueError(f"{name} changed source resolution")
            for group in shots:
                s = group[name]
                if s.get("referenceSha256") != digest or s.get("osm") != ref["osm"]:
                    raise ValueError(f"{name} changed building or source photograph")
                if s.get("excludeFromVerifiedComparison") or s.get("kind") in ("reverse", "map-estimate", "synthetic-wall"):
                    raise ValueError(f"{name} is not a verified view")
        for other in (shots[1][name], shots[2][name]):
            for field in ("x", "z", "fovAxis", "district", "bearing", "pitch", "eye", "fov", "pano"):
                if original.get(field) != other.get(field):
                    raise ValueError(f"{name} changed {field}")
        if shots[0][name].get("y") != shots[1][name].get("y"):
            raise ValueError(f"{name} changed camera elevation")
        if original.get("kind") == "reverse" or original.get("excludeFromVerifiedComparison"):
            if strict:
                raise ValueError(f"Cannot exclude {name} from the fixed panel")
            continue
        with Image.open(before / (name + ".jpg")) as a, Image.open(after / (name + ".jpg")) as b:
            size = ImageOps.exif_transpose(a).size
            if strict and (size != (960, 540) or (before / (name + ".jpg")).samefile(after / (name + ".jpg"))):
                raise ValueError(f"{name} requires separate 960x540 renders")
            if size != ImageOps.exif_transpose(b).size:
                raise ValueError(f"{name} changed render resolution")
    results = []
    for folder in (before, after):
        report = rodeo["compare"](folder, references)
        if report["metadata_matched"] != report["eligible"] or not report["eligible"]:
            raise ValueError(f"Missing, invalid or unregistered views in {folder}")
        results.append({row["name"]: row for row in report["review"]})
        if strict and results[-1].keys() != shots[0].keys():
            raise ValueError("Incomplete comparison")
    if all_buildings:
        for name, ref in shots[2].items():
            if hashlib.sha256((references / (name + ".jpg")).read_bytes()).hexdigest() != ref["referenceSha256"]:
                raise ValueError(f"{name} source changed during comparison")
    if results[0].keys() != results[1].keys():
        raise ValueError("Exclusion sets differ")
    for name, row in results[0].items():
        group = shots[2][name].get("district") or "rodeo"
        groups.setdefault(group, []).append(name)
    summary = {}
    for group, names in groups.items():
        stats = {"directions": len(names), "panoramas": len({shots[2][n]["pano"] for n in names})}
        stats["pixel_identical_views"] = sum(results[1][n]["different_pixels"] == 0 for n in names)
        for key in FIELDS:
            pairs = [(results[0][n][key], results[1][n][key]) for n in names]
            if any(a is None or b is None for a, b in pairs):
                raise ValueError(f"Undefined metric {key} in {group}")
            delta = [exact_change(results[0][n], results[1][n], key) for n in names]
            stats[key] = {"before": mean(a for a, b in pairs), "after": mean(b for a, b in pairs),
                          "improved": sum(d < 0 for d in delta), "worse": sum(d > 0 for d in delta)}
        summary[group] = stats
    rows = [{"name": n, "road": shots[2][n].get("road"),
             "before": {key: results[0][n][key] for key in (*FIELDS, "different_pixels", "comparison_pixels", "counts")},
             "worse": [key for key in FIELDS if exact_change(results[0][n], results[1][n], key) > 0],
             "after": {key: results[1][n][key] for key in (*FIELDS, "different_pixels", "comparison_pixels", "counts")},
             "changes": {key: float(exact_change(results[0][n], results[1][n], key)) for key in FIELDS}}
            for n in results[0]]
    rows.sort(key=lambda r: -r["changes"][FIELDS[1]])
    return {"summary": summary, "excluded": sorted(shots[0].keys()-results[0].keys()), "views": rows}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ("before", "after", "references"):
        parser.add_argument(arg, type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--fixed-panel", action="store_true")
    mode.add_argument("--all-buildings", action="store_true")
    args = parser.parse_args()
    print(json.dumps(paired(args.before, args.after, args.references, fixed_panel=args.fixed_panel,
                            all_buildings=args.all_buildings), ensure_ascii=False, indent=2, allow_nan=False))
