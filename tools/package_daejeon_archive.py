#!/usr/bin/env python3
"""Build a deterministic, self-contained Pages overlay from audited Daejeon data."""
import argparse
import hashlib
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from audit_daejeon_chunks import check
from daejeon_road_components import RoadComponents

CITY = "content/daejeon/"


def encode(data):
    return (json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n").encode()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def build(staging, pilot, output):
    audit = check(staging)
    full = json.loads((staging / "manifest.json").read_bytes())
    entry = json.loads((pilot / "manifest.json").read_bytes())
    for key in ("schema", "source", "sourceRevision", "origin", "chunkSizeSourceMeters"):
        if entry[key] != full[key]:
            raise ValueError(f"Pilot and full dataset disagree on {key}")
    entries = {e["file"]: e for region in full["regions"] for e in region["chunks"]}
    for region in entry["regions"]:
        for tile in region["chunks"]:
            name = tile["file"]
            if entries[name] != tile or (staging / name).read_bytes() != (pilot / name).read_bytes():
                raise ValueError(f"Pilot geometry differs from full dataset: {name}")
    preview = next(p for p in entry["preview"] if p["id"] == "daejeon-station")
    full["preview"] = entry["preview"]
    full["attribution"] = entry["attribution"]
    full["licenseFile"] = "ATTRIBUTION.md"
    full["limitations"] = [s for s in full["limitations"] if not s.startswith("Staging only")]
    full["coverage"] = {
        "basis": "Rectangular import extent; tiles can cross the Daejeon municipal boundary.",
        "sourceSlots": audit["expectedSlots"], "published": audit["nonemptySlots"],
        "emptySourceSlots": audit["emptySlots"],
        "playableRoutesVerifiedByThisArchive": 0,
    }
    notices = (pilot / "ATTRIBUTION.md").read_bytes()
    graph = RoadComponents()
    sums = []
    output.parent.mkdir(parents=True, exist_ok=True)
    temp = output.with_suffix(output.suffix + ".tmp")
    with ZipFile(temp, "w") as archive:
        def write(name, data):
            info = ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            info.create_system = 3
            archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=6)
            sums.append(f"{digest(data)}  {name}\n")

        write(CITY + "manifest.json", encode(full))
        write(CITY + "ATTRIBUTION.md", notices + (
            b"\n## Full study-area archive\n\nThis archive includes all nonempty source slots in "
            b"the rectangular study extent. The nine-tile preview is its station subset.\n"))
        for name in sorted(entries):
            data = (staging / name).read_bytes()
            graph.add_tile(name, json.loads(data)["r"])
            write(CITY + name, data)
        report = graph.report(preview["roadId"])
        write("verification/source-audit.json", encode(audit))
        write("verification/road-components.json", encode(report))
        write("verification/SHA256SUMS", "".join(sums).encode())
    temp.replace(output)
    archive_hash = digest(output.read_bytes())
    output.with_suffix(output.suffix + ".sha256").write_text(f"{archive_hash}  {output.name}\n")
    print(f"{output.name}: {archive_hash}; {len(entries)} tiles; "
          f"{report['entryComponentRuns']}/{report['sourceRuns']} road runs share the station component")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("staging", type=Path, help="Full output from import_daejeon_chunks.py")
    parser.add_argument("pilot", type=Path, help="Published content/daejeon from the station pilot")
    parser.add_argument("output", type=Path, help="Output .zip, accompanied by a .zip.sha256")
    args = parser.parse_args()
    build(args.staging, args.pilot, args.output)
