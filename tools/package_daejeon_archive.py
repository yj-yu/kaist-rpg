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


def verified_routes(path, rows_key, revision, roads):
    data = path.read_bytes()
    catalog = json.loads(data)
    if catalog["schema"] != 1 or catalog["sourceRevision"] != revision:
        raise ValueError(f"{path.name} uses a different source")
    for row in catalog[rows_key]:
        ids = {row["roadId"], *row["route"]["roadIds"]}
        missing = ids.difference(roads)
        if missing:
            raise ValueError(f"{path.name}: {row['id']} references unknown roads {sorted(missing)}")
    return data


def build(staging, pilot, output, priority_audit=None, boundary_notices=None):
    full = json.loads((staging / "manifest.json").read_bytes())
    supplement = full.get("municipalSupplement", {})
    audit = check(staging, map(tuple, supplement.get("checked", [])))
    if supplement and not (priority_audit and boundary_notices):
        raise ValueError("Municipal supplement requires its audited boundary and source notices")
    municipal = json.loads(priority_audit.read_bytes()) if priority_audit else None
    if municipal and (municipal["sourceRevision"] != full["sourceRevision"] or
                      municipal["cityIntersectingTilesOutsideImportGrid"] != supplement.get("checked", [])):
        raise ValueError("Municipal audit and supplementary inventory differ")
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
    if municipal:
        classified = municipal["cityTileGeometry"].values()
        if (sum(group["present"] for group in classified) + len(supplement.get("nonempty", [])) != len(entries)
                or municipal["importGridSlots"] + len(supplement.get("checked", [])) != audit["expectedSlots"]):
            raise ValueError("Boundary classifications and audited asset totals differ")
    preview = next(p for p in entry["preview"] if p["id"] == "daejeon-station")
    full["preview"] = entry["preview"]
    full["attribution"] = entry["attribution"]
    full["licenseFile"] = "ATTRIBUTION.md"
    full["limitations"] = [s for s in full["limitations"] if not s.startswith("Staging only")]
    full["coverage"] = {
        "basis": "Study rectangle and explicitly listed supplemental tiles at the municipal boundary.",
        "sourceSlots": audit["expectedSlots"], "published": audit["nonemptySlots"],
        "emptySourceSlots": audit["emptySlots"],
        "playableRoutesVerifiedByThisArchive": 0,
    }
    if municipal:
        full["coverage"]["originalRectangle"] = municipal["cityTileGeometry"]
        full["coverage"]["municipalSource"] = "SGIS/vuski boundary, see verification/boundary-sources.md"
    notices = (pilot / "ATTRIBUTION.md").read_bytes()
    graph = RoadComponents()
    ground = RoadComponents()
    places = json.loads((pilot / "destinations.json").read_bytes())["places"]
    entry_ids = {place["roadId"] for place in places}
    entry_roads = {}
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

        write(CITY + "ATTRIBUTION.md", notices + (
            b"\n## Full study-area archive\n\nThis archive includes all nonempty source slots in "
            b"the audited study extent. The nine-tile preview is its station subset.\n"))
        inventory = hashlib.sha256()
        for name in sorted(entries):
            data = (staging / name).read_bytes()
            inventory.update(f"{digest(data)}  {name}\n".encode())
            roads = json.loads(data)["r"]
            graph.add_tile(name, roads)
            ground.add_tile(name, (road for road in roads if road["sourceFlags"] == 0))
            entry_roads.update((r["id"], r) for r in roads if r["id"] in entry_ids)
            write(CITY + name, data)
        full["coverage"]["geometrySha256"] = inventory.hexdigest()
        write(CITY + "manifest.json", encode(full))
        for name, rows_key in (("destinations.json", "places"), ("cross-area-walks.json", "walks")):
            write(CITY + name, verified_routes(pilot / name, rows_key, full["sourceRevision"], graph.parents))
        report = graph.report(preview["roadId"])
        if municipal:
            write("verification/municipal-audit-original-grid.json", encode(municipal))
            write("verification/boundary-sources.md", boundary_notices.read_bytes())
        write("verification/source-audit.json", encode(audit))
        write("verification/road-components.json", encode(report))
        entry_report = {
            "sourceRevision": full["sourceRevision"], "geometrySha256": inventory.hexdigest(),
            "excludedFlaggedRuns": len(graph.parents) - len(ground.parents),
            **ground.entry_groups(places, entry_roads),
        }
        write("verification/entry-ground-components.json", encode(entry_report))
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
    parser.add_argument("--priority-audit", type=Path)
    parser.add_argument("--boundary-notices", type=Path)
    args = parser.parse_args()
    build(args.staging, args.pilot, args.output, args.priority_audit, args.boundary_notices)
