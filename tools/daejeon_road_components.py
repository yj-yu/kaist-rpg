"""Which source road runs share rounded mapped vertices with the station entry?"""
from collections import Counter, defaultdict


class RoadComponents:
    def __init__(self):
        self.parents = {}
        self.vertices = {}
        self.sizes = {}
        self.ids_by_tile = defaultdict(list)

    def root(self, road_id):
        while self.parents[road_id] != road_id:
            parent = self.parents[road_id]
            self.parents[road_id] = self.parents[parent]
            road_id = parent
        return road_id

    def add_tile(self, filename, roads):
        for road in roads:
            road_id = road["id"]
            self.parents[road_id] = road_id
            self.sizes[road_id] = 1
            self.ids_by_tile[filename].append(road_id)
            for point in road["p"]:
                key = tuple(point)
                other = self.vertices.setdefault(key, road_id)
                a, b = self.root(road_id), self.root(other)
                if a != b:
                    if self.sizes[a] < self.sizes[b]:
                        a, b = b, a
                    self.parents[b] = a
                    self.sizes[a] += self.sizes[b]

    def report(self, entry_id):
        station = self.root(entry_id)
        counts = Counter(self.root(r) for r in self.parents)
        off_component = {}
        for filename, roads in sorted(self.ids_by_tile.items()):
            ids = [r for r in roads if self.root(r) != station]
            if ids:
                off_component[filename] = ids
        return {
            "entryRoad": entry_id,
            "method": "Runs join only at an identical stored KAIST-local (x,z) vertex, rounded to 0.1 m.",
            "limitations": [
                "Line crossings without a shared vertex do not join; mapping gaps are possible.",
                "Shared plan coordinates do not establish grade, access, collision or playable routing.",
                "Tile IDs indicate source ownership; a road can extend across tile boundaries.",
            ],
            "sourceRuns": len(self.parents), "components": len(counts),
            "entryComponentRuns": counts[station],
            "otherRuns": len(self.parents) - counts[station], "otherRunsByTile": off_component,
        }
