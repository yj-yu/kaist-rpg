"""Connectivity of source road runs at shared stored map vertices."""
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


class GroundEntryComponents(RoadComponents):
    """Keep graded structures out of the graph used for published district entries."""

    def __init__(self, places):
        super().__init__()
        self.places = places
        self.entry_ids = {place["roadId"] for place in places}
        self.entry_roads = {}

    def add_tile(self, filename, roads):
        def ground_roads():
            for road in roads:
                if road["id"] in self.entry_ids:
                    self.entry_roads[road["id"]] = road
                if road["sourceFlags"] == 0:
                    yield road
        super().add_tile(filename, ground_roads())

    def entry_report(self):
        """Report only components containing a declared, verified entry vertex."""
        places = self.places
        groups = {}
        for place in sorted(places, key=lambda p: p["id"]):
            rid = place["roadId"]
            point = [place["x"], place["z"]]
            road = self.entry_roads.get(rid)
            if road is None or road["sourceFlags"] != 0 or point not in road["p"]:
                raise ValueError(f"{place['id']}: expected a stored ground-road vertex on {rid} at {point}")
            component = self.root(rid)
            groups.setdefault(component, {"entries": [], "sourceRuns": 0, "boundsXZ": None})
            groups[component]["entries"].append({key: place[key] for key in ("id", "label", "roadId", "x", "z")})

        counts = Counter(self.root(rid) for rid in self.parents)
        for component, group in groups.items():
            group["sourceRuns"] = counts[component]
        for (x, z), rid in self.vertices.items():
            group = groups.get(self.root(rid))
            if group is not None:
                box = group["boundsXZ"]
                group["boundsXZ"] = ([x, z, x, z] if box is None else
                                     [min(box[0], x), min(box[1], z), max(box[2], x), max(box[3], z)])
        sizes = [len(group["entries"]) for group in groups.values()]
        pairs = len(places) * (len(places) - 1) // 2
        connected = sum(n * (n - 1) // 2 for n in sizes)
        return {
            "method": "Join only sourceFlags == 0 runs at identical stored (x,z) vertices in game metres. "
                      "Each entry coordinate must be a vertex on its declared roadId.",
            "limitations": "boundsXZ lists the minimum x,z then maximum x,z of stored vertices. Junction vertices may be missing. "
                           "Shared coordinates alone do not establish grade, pedestrian access or a playable route.",
            "sourceGroundRuns": len(self.parents), "groundComponents": len(counts),
            "entries": len(places), "entryComponents": len(groups),
            "entryPairs": pairs, "connectedPairs": connected, "separatePairs": pairs - connected,
            "groups": list(groups.values()),
        }
