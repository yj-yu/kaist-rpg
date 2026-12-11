"""Offline regression checks for the city coverage report."""
import copy
import json
import unittest

from audit_daejeon_priority import (
    BBOX, REGIONS, REVISION, ROOT, SIZE, Shape, audit, boundary_cells, inventory,
    ring_contains, segment_hits_box, source_xy, tile,
)


def manifest(rows):
    return {"schema": 1, "source": "yj-yu/koreaworld-rpg", "sourceRevision": REVISION,
            "origin": [127.361, 36.37], "chunkSizeSourceMeters": SIZE, "sourceBounds": list(BBOX),
            "regions": [{"id": "worker-99", "chunks": rows}], "missingMacros": []}


class GeometryTests(unittest.TestCase):
    def test_hole_multipolygon_and_shared_boundary(self):
        feature = {"properties": {}, "geometry": {"type": "MultiPolygon", "coordinates": [
            [[[127, 36], [127.2, 36], [127.2, 36.2], [127, 36.2], [127, 36]],
             [[127.05, 36.05], [127.1, 36.05], [127.1, 36.1], [127.05, 36.1], [127.05, 36.05]]],
            [[[128, 36], [128.2, 36], [128.2, 36.2], [128, 36.2], [128, 36]]]]}}
        shape = Shape(feature)
        self.assertTrue(shape.contains(*source_xy(127.01, 36.1)))
        self.assertTrue(shape.contains(*source_xy(128.1, 36.1)))
        self.assertFalse(shape.contains(*source_xy(127.075, 36.075)))
        self.assertTrue(shape.contains(*source_xy(127.05, 36.075)))
        self.assertFalse(shape.contains(*source_xy(127.5, 36.1)))
        self.assertIsNone(ring_contains([(0, 0), (2, 0), (1, 1), (0, 0)], 1, 0))

    def test_border_crosses_even_if_both_ends_and_center_are_outside(self):
        self.assertTrue(segment_hits_box((0, 2), (3, .8), (1, 1, 2, 2)))
        self.assertFalse(segment_hits_box((0, 2), (3, -3), (1, 1, 2, 2)))
        # Cells on both sides of a grid line and cells touching only its endpoint.
        shape = Shape.__new__(Shape)
        shape.polygons = [(None, [[(0, 0), (0, SIZE)]])]
        self.assertEqual(boundary_cells(shape), {(x, z) for x in (-1, 0) for z in (-1, 0, 1)})
        self.assertEqual(tile(-.01, -SIZE), (-1, -1))

    def test_inventory_does_not_count_the_same_slot_twice(self):
        row = {"tx": 80, "tz": 273}
        data = manifest([row])
        data["regions"].append({"id": "worker-2", "chunks": [row]})
        with self.assertRaisesRegex(ValueError, "Repeated"):
            inventory(data)
        for field, value in [("chunkSizeSourceMeters", 1000), ("sourceRevision", "incorrect")]:
            modified = copy.deepcopy(data)
            modified[field] = value
            with self.assertRaisesRegex(ValueError, "Manifest revision"):
                inventory(modified)


class RealBoundariesTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.geometry = json.loads(REGIONS.read_text())
        cls.baseline = json.loads((ROOT / "data/daejeon/priority-audit.json").read_text())

    def test_one_real_slot_with_independent_worker_label_and_empty_neighbor(self):
        row = {"tx": 80, "tz": 273, "buildings": 246, "roads": 25, "signs": 0}
        result = audit(manifest([row]), self.geometry)
        self.assertEqual(result["manifestTiles"], 1)
        places = {a["id"]: a for a in result["areas"]}
        station = places["station-market"]["members"][0]
        self.assertEqual(station["sourceTile"], (80, 273))
        self.assertEqual(station["importJob"], "worker-99")
        self.assertTrue(station["pointInCity"] and station["pointInArea"] and station["present"])
        first = places["noeun"]["members"][0]
        self.assertIsNone(first["importJob"])
        self.assertTrue(first["inImportGrid"])
        self.assertFalse(first["present"])
        self.assertFalse(places["doryong-sinseong"]["centroid"]["pointInArea"])
        self.assertTrue(places["doryong-sinseong"]["members"][0]["pointInArea"])
        self.assertEqual(result["uniquePriorityCityTileCenters"], self.baseline["uniquePriorityCityTileCenters"])
        self.assertEqual(result["cityIntersectingTilesOutsideImportGrid"],
                         [tuple(k) for k in self.baseline["cityIntersectingTilesOutsideImportGrid"]])

    def test_measured_full_import_and_independent_boundary_counts(self):
        full = self.baseline
        self.assertEqual(full["manifestTiles"], 3462)
        self.assertEqual(full["importGridSlots"], 4514)
        self.assertEqual(full["missingSourceMacros"], [])
        self.assertEqual([full["cityTileGeometry"][k]["present"] for k in ("interior", "boundary", "exterior")],
                         [1622, 183, 1657])  # Cross-checked with GEOS Intersects/Within in WGS84.
        self.assertEqual(sum(full["cityTileCenters"].values()), 2118)
        self.assertEqual(full["unassignedCityTileCenters"], 1690)
        self.assertEqual(full["priorityTileCenterOverlaps"], [])
        self.assertEqual(full["cityIntersectingTilesOutsideImportGrid"], [])
        old = manifest([])
        old["sourceBounds"] = [127.22, 36.20, 127.56, 36.51]
        historic = audit(old, self.geometry)
        self.assertEqual(historic["importGridSlots"], 4270)
        self.assertEqual(len(historic["cityIntersectingTilesOutsideImportGrid"]), 10)
        self.assertEqual(len(full["areas"]), 12)
        entries = [m for area in full["areas"] for m in area["members"]]
        self.assertEqual(len({m["code"] for m in entries}), len(entries))
        self.assertTrue(all(m["pointInCity"] and m["pointInArea"] and m["present"] for m in entries))
        self.assertEqual(sum(a["present"] for a in full["areas"]), 370)


if __name__ == "__main__":
    unittest.main()
