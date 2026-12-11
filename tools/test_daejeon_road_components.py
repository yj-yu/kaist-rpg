import unittest
from daejeon_road_components import GroundEntryComponents, RoadComponents


class RoadTopologyTest(unittest.TestCase):
    def test_interior_shared_vertex_connects_but_intersection_without_node_stays_separate(self):
        graph = RoadComponents()
        graph.add_tile("west", [{"id": "station", "p": [[0, 0], [1, 0], [2, 0]]}])
        graph.add_tile("east", [
            {"id": "side", "p": [[1, 0], [1, 1]]},
            {"id": "cross", "p": [[0.5, -1], [0.5, 1]]},
        ])
        report = graph.report("station")
        self.assertEqual((report["components"], report["entryComponentRuns"]), (2, 2))
        self.assertEqual(report["otherRunsByTile"], {"east": ["cross"]})

    def test_only_ground_vertices_link_entries_across_tiles(self):
        def entry(name, road, x, z):
            return {"id": name, "label": name, "roadId": road, "x": x, "z": z}
        places = [entry("c", "third", 5, 4), entry("a", "first", 0, 0), entry("b", "second", 2, 3)]
        west = [{"id": "first", "sourceFlags": 0, "p": [[0, 0], [1, 0], [3, 0]]}]
        east = [
            {"id": "second", "sourceFlags": 0, "p": [[1, 0], [2, 3]]},
            {"id": "bridge", "sourceFlags": 1, "p": [[2, 3], [5, 4]]},
            {"id": "third", "sourceFlags": 0, "p": [[5, 4], [5, 6]]},
        ]

        def report(entries):
            graph = GroundEntryComponents(entries)
            graph.add_tile("west", west)
            graph.add_tile("east", east)
            return graph.entry_report()

        result = report(places)
        self.assertEqual((result["entryPairs"], result["connectedPairs"], result["separatePairs"]), (3, 1, 2))
        self.assertEqual([g["sourceRuns"] for g in result["groups"]], [2, 1])
        self.assertEqual(result["groups"][0]["boundsXZ"], [0, 0, 3, 3])
        self.assertEqual([p["id"] for p in result["groups"][0]["entries"]], ["a", "b"])
        for bad in [entry("missing", "absent", 0, 0), entry("overpass", "bridge", 2, 3),
                    entry("wrong-road", "first", 2, 3)]:
            with self.subTest(bad=bad), self.assertRaisesRegex(ValueError, bad["id"]):
                report([bad])
