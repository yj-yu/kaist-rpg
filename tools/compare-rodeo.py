"""Compare local, licensed, rectilinear reference photographs and game renders.

python tools/compare-rodeo.py CAPTURE_DIR REFERENCE_DIR > report.json

Both directories use NAME.jpg. CAPTURE_DIR/summary.json must contain a shots
array with name and pano. To verify metadata supply an independent summary.json
in REFERENCE_DIR with name, pano, bearing, pitch, eye and fov (vertical degrees)
for each photo. Bearing is clockwise from north and eye is in metres. Matching
metadata does not prove registration. Inspect parallax, date, weather, occlusion
and exposure before attributing differences to the model. No images are uploaded.
"""
import argparse
import json
import math
from pathlib import Path
import re

import numpy as np
from PIL import Image, ImageOps

CAMERA = ("bearing", "pitch", "eye", "fov")
WIDTH = 480
EDGE_THRESHOLD = 24
RADIUS = 2


def manifest(folder):
    data = json.loads((folder / "summary.json").read_text(encoding="utf-8"))
    if not isinstance(data, dict) or not isinstance(data.get("shots"), list) or not data["shots"]:
        raise ValueError(f"Expected nonempty shots array in {folder}")
    if data.get("errors"):
        raise ValueError(f"Resolve recorded capture errors in {folder} first")
    shots = {}
    for shot in data["shots"]:
        name = shot.get("name") if isinstance(shot, dict) else None
        if not isinstance(name, str) or not re.fullmatch(r"[A-Za-z0-9_-]+", name) or name in shots:
            raise ValueError(f"Unsafe or duplicate shot name {name!r}")
        if not isinstance(shot.get("pano"), str) or not shot["pano"].strip():
            raise ValueError(f"Missing panorama ID for {name}")
        shots[name] = shot
    return shots


def check_camera(shot, ref):
    if shot["pano"] != ref["pano"]:
        raise ValueError("Panorama ID mismatch")
    complete = True
    for key in CAMERA:
        if key not in ref or key not in shot:
            complete = False
            continue
        a, b = shot[key], ref[key]
        for value in (a, b):
            if type(value) not in (int, float) or not math.isfinite(value):
                raise ValueError(f"Invalid {key}")
            if ((key == "eye" and value <= 0) or (key == "fov" and not 0 < value < 180)
                    or (key == "pitch" and abs(value) > 90)):
                raise ValueError(f"Out-of-range {key}")
        delta = (a-b+180) % 360-180 if key == "bearing" else a-b
        if abs(delta) > .01:
            raise ValueError(f"Camera mismatch in {key}")
    return "metadata_match" if complete else "partial_metadata"


def edges(rgb):
    # Contrast across a two-pixel span, using 8-bit sRGB luma.
    y = rgb @ np.array([.2126, .7152, .0722], dtype=np.float32)
    dx = y[1:-1, 2:] - y[1:-1, :-2]
    dy = y[2:, 1:-1] - y[:-2, 1:-1]
    return np.hypot(dx, dy) >= EDGE_THRESHOLD


def edge_counts(source, target):
    total = int(np.count_nonzero(source))
    if not total:
        return [0, 0]
    windows = np.lib.stride_tricks.sliding_window_view(
        np.pad(target, RADIUS), (2*RADIUS+1, 2*RADIUS+1))
    return [int(np.count_nonzero(~windows[source].any(axis=(1, 2)))), total]


def fraction(counts):
    missing, total = counts
    # Preserve the published six-decimal field and provide exact counts too.
    return round(missing / total, 6) if total else None


def unmatched(source, target):
    return fraction(edge_counts(source, target))


def metrics(capture, reference):
    with Image.open(capture) as render, Image.open(reference) as photo:
        render, photo = ImageOps.exif_transpose(render), ImageOps.exif_transpose(photo)
        ratio = render.width / render.height
        if abs(photo.width / photo.height / ratio - 1) > .005:
            raise ValueError("Aspect mismatch >0.5%, reproject the reference first")
        if not .5 <= ratio <= 3 or min(*render.size, *photo.size) < 16:
            raise ValueError("Invalid frame dimensions")
        size = (WIDTH, round(WIDTH / ratio))
        a, b = [np.asarray(im.convert("RGB").resize(size, Image.Resampling.LANCZOS),
                           dtype=np.float32) for im in (render, photo)]
    game_edges, photo_edges = edges(a), edges(b)
    photo = edge_counts(photo_edges, game_edges)
    game = edge_counts(game_edges, photo_edges)
    error = np.abs(a-b)
    return {
        # Count differing pixels before rounding MAE. Only applies to
        # this normalized comparison frame, never to the entire district.
        "different_pixels": int(np.count_nonzero(np.any(a != b, axis=2))),
        "comparison_pixels": int(a.shape[0] * a.shape[1]),
        "srgb_mae_8bit": float(error.mean()),
        "unmatched_photo_edge_fraction": fraction(photo),
        "unmatched_game_edge_fraction": fraction(game),
        # The 8-bit channels are integral after the existing PIL resize.
        "counts": {
            "srgb_mae_8bit": [int(error.sum(dtype=np.int64)), int(error.size)],
            "unmatched_photo_edge_fraction": photo,
            "unmatched_game_edge_fraction": game,
        },
    }


def compare(captures, references):
    if captures.resolve() == references.resolve():
        raise ValueError("Use separate render and photograph directories")
    shots = manifest(captures)
    refs = manifest(references) if (references / "summary.json").exists() else None
    reviewed, skipped, excluded = [], [], []
    for name, shot in shots.items():
        row = {"name": name, "pano": shot["pano"]}
        if shot.get("excludeFromVerifiedComparison") or shot.get("kind") == "reverse":
            excluded.append({**row, "reason": "Synthetic viewing direction"})
            continue
        game, photo = captures / (name + ".jpg"), references / (name + ".jpg")
        try:
            if shot.get("insideBuilding"):
                raise ValueError("Camera inside a building")
            if not game.is_file():
                raise ValueError("Missing render")
            if not photo.is_file():
                raise ValueError("Missing reference")
            if game.samefile(photo):
                raise ValueError("Render and reference are the same file")
            if refs is not None and name not in refs:
                raise ValueError("No reference metadata entry")
            row["pairing"] = check_camera(shot, refs[name]) if refs is not None else "filename_only"
            reviewed.append({**row, **metrics(game, photo)})
        except (ValueError, OSError, Image.DecompressionBombError) as exc:
            skipped.append({**row, "reason": str(exc)})
    # Rank by missing image edges, then colour error. Empty edge sets have
    # undefined directional error and are listed last for manual inspection.
    def order(row):
        edge = row["unmatched_photo_edge_fraction"]
        return (-(edge if edge is not None else -1), -row["srgb_mae_8bit"], row["name"])
    matched = [r for r in reviewed if r["pairing"] == "metadata_match"]
    return {
        "requested": len(shots), "compared": len(reviewed),
        "eligible": len(shots)-len(excluded), "excluded": excluded,
        "unique_panoramas_compared": len({r["pano"] for r in reviewed}),
        "metadata_matched": len(matched),
        "unique_panoramas_metadata_matched": len({r["pano"] for r in matched}),
        "analysis_width_px": WIDTH, "edge_threshold_8bit": EDGE_THRESHOLD,
        "edge_tolerance_px_per_axis": RADIUS,
        "review": sorted(reviewed, key=order), "skipped": skipped,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("captures", type=Path)
    parser.add_argument("references", type=Path)
    parser.add_argument("--strict", action="store_true",
                        help="Exit 1 unless every eligible frame has matching camera metadata and images")
    args = parser.parse_args()
    try:
        report = compare(args.captures, args.references)
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    print(json.dumps(report, ensure_ascii=False, indent=2, allow_nan=False))
    return int(args.strict and (not report["eligible"] or report["metadata_matched"] != report["eligible"]))


if __name__ == "__main__":
    raise SystemExit(main())
