"""Run with python tests/test_compare_rodeo.py. Uses synthetic patterns only."""
import json
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest

from PIL import Image

SCRIPT = Path(__file__).resolve().parents[1] / "tools" / "compare-rodeo.py"
compare = runpy.run_path(str(SCRIPT))["compare"]


class RodeoComparison(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.captures, self.refs = (Path(self.temp.name) / name for name in ("game", "refs"))
        self.captures.mkdir()
        self.refs.mkdir()
        self.shot = dict(name="test-01", pano="P1", bearing=5, eye=1.75, pitch=2, fov=51)
        self.write(self.captures, [self.shot])

    @staticmethod
    def write(folder, shots):
        (folder / "summary.json").write_text(json.dumps({"shots": shots}), encoding="utf-8")

    @staticmethod
    def pattern(folder, name="test-01", offset=0, width=480, blank=False):
        image = Image.new("RGB", (width, 270), "black")
        if not blank:
            image.paste("white", (width//2+offset, 0, width, 270))
        image.save(folder / (name+".jpg"), quality=100)

    def test_identical_and_shifted(self):
        other = dict(self.shot, name="test-02", bearing=42)
        self.write(self.captures, [self.shot, other])
        self.write(self.refs, [dict(self.shot, bearing=365), other])
        for folder in (self.captures, self.refs):
            self.pattern(folder)
            self.pattern(folder, "test-02", offset=40 if folder == self.refs else 0)
        result = compare(self.captures, self.refs)
        self.assertEqual(result["metadata_matched"], 2)
        self.assertEqual(result["unique_panoramas_metadata_matched"], 1)
        shifted, same = result["review"]
        self.assertEqual(shifted["name"], "test-02")
        self.assertGreater(shifted["srgb_mae_8bit"], 0)
        self.assertEqual(shifted["unmatched_photo_edge_fraction"], 1)
        self.assertEqual(same["unmatched_game_edge_fraction"], 0)
        self.assertEqual(same["srgb_mae_8bit"], 0)

    def test_zero_rounding_is_not_identity(self):
        self.pattern(self.captures)
        self.pattern(self.refs)
        target = self.refs / "test-01.jpg"
        with Image.open(target) as im:
            im.putpixel((15, 15), (1, 0, 0))
            im.save(target, format="PNG")
        result = compare(self.captures, self.refs)["review"][0]
        self.assertAlmostEqual(result["srgb_mae_8bit"], 1 / (480*270*3), places=11)
        self.assertEqual(result["different_pixels"], 1)
        self.assertEqual(result["comparison_pixels"], 480*270)
        self.assertEqual(result["counts"]["srgb_mae_8bit"], [1, 480*270*3])

    def test_hidden_edge_regression(self):
        change = runpy.run_path(str(SCRIPT.with_name("compare-district-runs.py")))["exact_change"]
        key = "unmatched_game_edge_fraction"
        # Six-decimal display values coincide, but the denominator decreased.
        before = {key: round(1/100001, 6), "counts": {key: [1, 100001]}}
        after = {key: round(1/100000, 6), "counts": {key: [1, 100000]}}
        self.assertEqual(before[key], after[key])
        self.assertGreater(change(before, after, key), 0)
        self.assertLess(change(after, before, key), 0)
        self.assertEqual(change(before, before, key), 0)

    def test_missing_and_unverified(self):
        self.pattern(self.captures)
        cmd = [sys.executable, str(SCRIPT), str(self.captures), str(self.refs), "--strict"]
        missing = subprocess.run(cmd, capture_output=True, text=True)
        self.assertEqual(missing.returncode, 1)
        self.assertEqual(json.loads(missing.stdout)["skipped"][0]["reason"], "Missing reference")
        self.pattern(self.refs, blank=True)
        result = compare(self.captures, self.refs)
        self.assertEqual(result["metadata_matched"], 0)
        self.assertEqual(result["review"][0]["pairing"], "filename_only")
        self.assertIsNone(result["review"][0]["unmatched_photo_edge_fraction"])
        self.assertEqual(result["review"][0]["unmatched_game_edge_fraction"], 1)

    def test_reverse_views_are_not_evidence(self):
        self.write(self.captures, [dict(self.shot, excludeFromVerifiedComparison=True)])
        self.write(self.refs, [self.shot])
        for folder in (self.captures, self.refs):
            self.pattern(folder)
        report = compare(self.captures, self.refs)
        self.assertEqual(report["eligible"], 0)
        self.assertEqual(report["metadata_matched"], 0)
        self.assertEqual(len(report["excluded"]), 1)

    def test_mismatch(self):
        self.pattern(self.captures)
        self.pattern(self.refs, width=270)
        self.assertIn("Aspect", compare(self.captures, self.refs)["skipped"][0]["reason"])
        self.pattern(self.refs)
        for field, value in [("pano", "P2"), ("bearing", 20), ("fov", 0), ("pitch", 4), ("eye", 2)]:
            with self.subTest(field=field):
                self.write(self.refs, [{**self.shot, field: value}])
                result = compare(self.captures, self.refs)
                self.assertEqual(result["compared"], 0)
                self.assertEqual(len(result["skipped"]), 1)

    def test_paired_camera_changes_and_regressions(self):
        paired = runpy.run_path(str(SCRIPT.with_name("compare-district-runs.py")))["paired"]
        revised = self.captures.parent / "revised"
        revised.mkdir()
        shot = dict(self.shot, x=-123, z=321, district="gung", fovAxis="vertical")
        for folder in (self.captures, revised, self.refs):
            self.write(folder, [shot])
            self.pattern(folder, offset=30 if folder == revised else 0)
        report = paired(self.captures, revised, self.refs)
        self.assertEqual(report["summary"]["gung"]["srgb_mae_8bit"]["worse"], 1)
        self.assertEqual(report["views"][0]["changes"]["unmatched_photo_edge_fraction"], 1)
        for mutation in (dict(x=-100), dict(name="other"), dict(fovAxis="horizontal"),
                         dict(pano="wrong"), dict(excludeFromVerifiedComparison=True)):
            self.write(revised, [{**shot, **mutation}])
            with self.assertRaises(ValueError):
                paired(self.captures, revised, self.refs)

    def test_render_resolution(self):
        paired = runpy.run_path(str(SCRIPT.with_name("compare-district-runs.py")))["paired"]
        revised = self.captures.parent / "revised"
        revised.mkdir()
        for folder in (self.captures, revised, self.refs):
            self.write(folder, [self.shot])
            self.pattern(folder)
        Image.new("RGB", (960, 540)).save(revised / "test-01.jpg")
        with self.assertRaisesRegex(ValueError, "resolution"):
            paired(self.captures, revised, self.refs)

    def test_fixed_panel_keeps_all_views_and_both_directions(self):
        paired = runpy.run_path(str(SCRIPT.with_name("compare-district-runs.py")))["paired"]
        revised = self.captures.parent / "revised"
        revised.mkdir()
        shots = [dict(self.shot, name=f"view-{i}") for i in range(13)]
        for folder in (self.captures, revised, self.refs):
            self.write(folder, shots)
            for i, shot in enumerate(shots):
                image = Image.new("RGB", (960, 540))
                x = 540 if i == 3 and folder == revised else 480
                image.paste("white", (x, 0, 960, 540))
                image.save(folder / (shot["name"]+".jpg"), quality=100)
        report = paired(self.captures, revised, self.refs, fixed_panel=True)
        self.assertEqual(len(report["views"]), 13)
        self.assertEqual(report["views"][0]["name"], "view-3")
        self.assertEqual(report["views"][0]["before"]["different_pixels"], 0)
        row = report["views"][0]
        for direction in ("photo", "game"):
            key = f"unmatched_{direction}_edge_fraction"
            self.assertEqual(row["before"]["counts"][key][0], 0)
            misses, total = row["after"]["counts"][key]
            self.assertGreater(total, 0)
            self.assertEqual(misses, total)
        self.assertEqual(set(report["views"][0]["worse"]), {
            "srgb_mae_8bit", "unmatched_photo_edge_fraction", "unmatched_game_edge_fraction"})
        for folder in (self.captures, revised, self.refs):
            self.write(folder, shots[:-1])
        with self.assertRaisesRegex(ValueError, "13 views"):
            paired(self.captures, revised, self.refs, fixed_panel=True)

    def test_all_buildings_requires_the_actual_inventory_and_matching_source(self):
        paired = runpy.run_path(str(SCRIPT.with_name("compare-district-runs.py")))["paired"]
        buildings = json.loads((SCRIPT.parents[1] / "content/districts/map.json").read_text())["b"]
        revised = self.captures.parent / "after"
        revised.mkdir()
        rows = [dict(self.shot, osm=b["osm"], name=f"shot-{i}") for i, b in enumerate(buildings)]
        def check(shots, message):
            for folder in (self.captures, revised, self.refs):
                self.write(folder, shots)
            with self.assertRaisesRegex(ValueError, message):
                paired(self.captures, revised, self.refs, all_buildings=True)
        check(rows[:13], "1208")
        check([*rows[:-1], dict(rows[-1], osm=rows[0]["osm"])], "Duplicate building")
        check([*rows[:-1], dict(rows[-1], osm="foreign")], "Wrong building")
        Image.new("RGB", (1280, 720)).save(self.refs / "shot-0.jpg")
        check(rows, "changed building or source photograph")

    def test_bad_manifest(self):
        for shots in [[self.shot, self.shot], [dict(self.shot, name="../escape")], [dict(self.shot, pano="")]]:
            self.write(self.captures, shots)
            with self.assertRaises(ValueError):
                compare(self.captures, self.refs)


if __name__ == "__main__":
    unittest.main()
