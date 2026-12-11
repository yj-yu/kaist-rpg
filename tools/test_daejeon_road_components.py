import unittest
from daejeon_road_components import RoadComponents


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
