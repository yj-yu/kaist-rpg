"""Install the audited static city map in an existing Pages build."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil

SOURCE = "1bead1e4679fa0e8941d913acea26faf318873a3"
# Ordered chunk path and SHA-256 inventory of the verified PR #74 static archive.
GEOMETRY_SHA = "a13a3d2d29321b3ce253289866995e4aad67fb736927f76792280161df8ba5f2"
COUNTS = (3462, 148361, 25185, 29438)
FIELDS = ("buildings", "roads", "signs")


def prepare(staging, destination):
    raw_manifest = (staging / "manifest.json").read_bytes()
    if hashlib.sha256(raw_manifest).hexdigest() != "762e022e7f21f16eb5958faa13594d3a13c474a58e3f17f92ead31024b8a8b45":
        raise ValueError("Source manifest digest mismatch")
    full = json.loads(raw_manifest)
    pilot = json.loads((destination / "manifest.json").read_bytes())
    if (full["sourceRevision"] != SOURCE or full["sourceBounds"] != [127.22, 36.18, 127.56, 36.51]
            or full["missingMacros"] or full["origin"] != [127.361, 36.37] or full["schema"] != 1):
        raise ValueError("Unexpected source, extent or projection in the prepared city data")
    if any(pilot[k] != full[k] for k in ("source", "sourceRevision", "schema", "origin", "chunkSizeSourceMeters")):
        raise ValueError("Current city entry and generated data use incompatible sources")
    entries = [r for region in full["regions"] for r in region["chunks"]]
    counts = (len(entries), *(sum(row[k] for row in entries) for k in FIELDS))
    if len(full["regions"]) != 12 or counts != COUNTS:
        raise ValueError(f"Expected {COUNTS} across 12 import regions; found {counts}")
    names = [row["file"] for row in entries]
    if (any(row["file"] != f"chunks/{row['tx']}_{row['tz']}.json" for row in entries)
            or len(set(names)) != len(names)
            or set(names) != {"chunks/" + p.name for p in (staging / "chunks").iterdir()}):
        raise ValueError("Chunk files and manifest disagree")
    inventory = hashlib.sha256()
    for name in sorted(names):
        data = (staging / name).read_bytes()
        inventory.update(f"{hashlib.sha256(data).hexdigest()}  {name}\n".encode())
    if inventory.hexdigest() != GEOMETRY_SHA:
        raise ValueError(f"City chunk digest mismatch: {inventory.hexdigest()}")
    for area in pilot["regions"]:
        for row in area["chunks"]:
            name = row["file"]
            if name not in names or (staging / name).read_bytes() != (destination / name).read_bytes():
                raise ValueError(f"Existing city geometry differs: {name}")
    if not (destination / "ATTRIBUTION.md").is_file():
        raise ValueError("City data attribution is missing")
    for key in ("preview", "attribution", "licenseFile"):
        full[key] = pilot[key]
    full["limitations"] = [s for s in full["limitations"] if not s.startswith("Staging only")]
    full["coverage"] = {"geometrySha256": GEOMETRY_SHA, "sourceSlots": 4514, "published": counts[0],
                        "emptySourceSlots": 1052, **dict(zip(FIELDS, counts[1:]))}
    shutil.copytree(staging / "chunks", destination / "chunks", dirs_exist_ok=True)
    pending = destination / "manifest.json.tmp"
    pending.write_text(json.dumps(full, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    pending.replace(destination / "manifest.json")
    print(f"Published {counts[0]} city tiles, digest {GEOMETRY_SHA}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("staging", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    prepare(args.staging, args.destination)
