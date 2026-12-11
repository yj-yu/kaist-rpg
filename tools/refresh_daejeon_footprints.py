#!/usr/bin/env python3
"""대전 타일의 낡은 건물 외곽선을 Overture(OSM 출처) 최신 외곽선으로 바꾼다.

fill_daejeon_buildings.py 는 기존 외곽선과 겹치지 않는 건물만 더한다. 그래서 재개발된 터에는
옛 건물이 남고, 공사 중에 측량된 새 단지는 층수가 낮게 남았다. 이 도구는 그 뒤에 돌린다.

사용:
  python3 tools/refresh_daejeon_footprints.py [content/daejeon] \
      --buildings /path/buildings.parquet --land-use /path/land_use.parquet --release 2026-11-18.0 \
      [--dry-run] [--report /tmp/refresh.json]
  parquet 은 tools/build_daejeon_building_meta.py fetch 로 받는다(height, num_floors, sources 열 필요).
  대전 경계(--divisions)는 없으면 같은 릴리스의 Overture divisions 에서 받아 둔다.

규칙(보수적으로, OSM 출처 Overture 건물만 근거로 삼는다):
  merge   새 외곽선 하나가 옛 작은 건물 여럿을 덮고(각각 절반 넘게), 층수 근거가 더 높거나
          옛 건물이 모두 작은 집이고 새 건물이 이름이나 용도가 있는 큰 건물이면 바꾼다.
  grow    옛 건물 하나를 75% 넘게 덮는, 1.5배 넘게 큰 이름 있는 새 외곽선(증축, 개축).
  split   옛 큰 건물 하나를 이름이나 층수가 있는 새 건물 여럿이 나눠 덮으면 나눠 그린다.
  taller  외곽선은 같고(IoU 0.6 이상) OSM 층수가 훨씬 높으면 그 자리에서 높이만 고친다.
  CURATED 거리뷰 스레드가 보고한 곳을 손으로 고친다(출처를 함께 적는다).
기존 레코드 형식(id, p, c, h, fl, style, heightSource)을 따르고, Overture 건물은 "ov:<id>:<n>",
자료에 외곽선이 없는 새 단지의 추정 배치는 "est:<이름>:<n>" id 를 쓴다. 건물은 가운데점이 든
타일에 둔다. 없어진 건물의 간판은 바뀐 건물 벽에 다시 붙이고, 붙일 벽이 없으면 뺀다.
"""
import argparse
from collections import Counter, defaultdict
import hashlib
import json
import re
from math import floor, hypot, cos, sin, radians
from pathlib import Path

import pyarrow.parquet as pq
from shapely import STRtree, from_wkb, make_valid, set_precision
from shapely.affinity import rotate
from shapely.geometry import Point, Polygon, box
from shapely.ops import transform, unary_union

SIZE = 500
RELEASE = "2026-11-18.0"
DONG = re.compile(r"\s*\S*?\s*\d{1,4}\s*동?\s*")
KX = 111320 * cos(radians(36.37))
FLOOR = 3.0          # 아파트 층고(타일 kr 레코드와 같은 3m 안팎)
TOWER_STYLES = {"apartments": "tower", "residential": "tower", "dormitory": "tower", "office": "tower",
                "hotel": "tower", "commercial": "shop", "retail": "shop", "supermarket": "shop",
                "school": "civic", "university": "civic", "college": "civic", "hospital": "civic",
                "kindergarten": "civic", "public": "civic", "civic": "civic", "government": "civic",
                "industrial": "utility", "warehouse": "utility", "service": "utility", "garages": "utility",
                "house": "housing", "detached": "housing", "terrace": "housing"}

# 거리뷰 스레드가 보고한 곳. 모든 항목에 출처를 둔다.
CURATED = [
    {"name": "대전도안센트럴아이파크", "action": "towers", "landUse": "대전도안센트럴아이파크",
     "floors": 26, "min_area": 300,
     "note": "주거용 오피스텔 5개동, 지하 3층 지상 최고 26층. 상가 저층부 위 탑상형 동을 Overture(OSM) 외곽선으로 올림.",
     "source": "https://www.segye.com/newsView/20211125515329"},
    {"name": "대전아이파크시티1단지", "action": "floors", "landUse": "대전아이파크시티1단지아파트",
     "floors": 34, "lowest": 30, "classes": {"apartments"},
     "note": "13개동, 최고 34층, 2021년 10월 사용승인. 타일 높이(6~23층)는 공사 중 측량값.",
     "source": "https://www.apartsearcher.ai/apartment/28618, https://www.dailian.co.kr/news/view/782447/"},
    {"name": "대전아이파크시티2단지", "action": "floors", "landUse": "대전아이파크시티2단지아파트",
     "floors": 35, "lowest": 30, "classes": {"apartments"},
     "note": "12개동, 지상 최대 35층(두 단지 합산 공고). 타일 높이(12~23층)는 공사 중 측량값.",
     "source": "https://www.dailian.co.kr/news/view/782447/"},
    {"name": "갑천2트리풀시티엘리프", "action": "layout", "landUse": "갑천2트리풀시티엘리프아파트",
     "count": 15, "floors": 20, "lowest": 15, "slab": (46, 16),
     "note": "15개동, 지상 최고 20층, 936가구, 남향 위주 배치. 외곽선 자료가 없어 단지 경계 안에 판상형 동을 추정 배치.",
     "source": "https://news.mtn.co.kr/news-detail/2022102111574893386"},
    {"name": "대전이스포츠경기장", "action": "replace", "overture": "4c6eff5d",
     "note": "엑스포과학공원 옛 첨단과학관 터, Overture(OSM) 외곽선으로 바꿈.",
     "source": "Overture 2026-11-18.0 (OSM), https://www.daejeon.go.kr/"},
]


def project(lon, lat):
    return (lon - 127.361) * KX, (36.37 - lat) * 110574


def read_json(path):
    return json.loads(path.read_bytes())


def write_json(path, data):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    tmp.replace(path)


def city_version(directory, index):
    h = hashlib.sha256((directory / index["terrain"]["file"]).read_bytes())
    h.update((directory / index["cover"]).read_bytes())
    for key in index["keys"]:
        path = directory / "tiles" / (key + ".json")
        h.update(path.name.encode("ascii"))
        h.update(path.read_bytes().replace(b"\r\n", b"\n"))
    return h.hexdigest()[:16]


def tile_key(x, z):
    return f"{floor(x / SIZE)}_{floor(z / SIZE)}"


def key_order(key):
    return tuple(map(int, key.split("_")))


def footprint(b):
    try:
        g = make_valid(Polygon(b["p"], b.get("holes", [])))
    except ValueError:
        return Polygon()
    return largest(g)


def largest(g):
    if g.geom_type == "Polygon":
        return g
    parts = [p for p in getattr(g, "geoms", []) if p.geom_type == "Polygon"]
    return max(parts, key=lambda p: p.area) if parts else Polygon()


def ring(linear_ring):
    return [[round(x, 1), round(z, 1)] for x, z, *_ in list(linear_ring.coords)[:-1]]


def load_overture(path):
    cols = ["id", "class", "names", "height", "num_floors", "sources", "geometry"]
    out = []
    for r in pq.read_table(path, columns=cols).to_pylist():
        sources = r["sources"] or []
        if not any(s.get("dataset") == "OpenStreetMap" for s in sources):
            continue
        g = largest(make_valid(transform(project, from_wkb(r["geometry"]))))
        g = set_precision(g.simplify(.15, preserve_topology=True), .1, mode="valid_output")
        g = largest(g)
        if g.is_empty or not 20 <= g.area <= 80_000:
            continue
        year = max((s.get("update_time") or "")[:4] for s in sources)
        floors = r["num_floors"] if r["num_floors"] and 0 < r["num_floors"] <= 80 else None
        height = r["height"] if r["height"] and 2 <= r["height"] <= 350 else None
        out.append({"id": r["id"], "g": g, "cls": (r["class"] or "").lower(),
                    "name": (r["names"] or {}).get("primary") or "", "floors": floors,
                    "height": height, "year": int(year) if year else 0})
    return out


def load_boundary(path):
    """Overture divisions(division_area, region) 에서 대전광역시 경계."""
    if not path.exists():
        import pyarrow.dataset as ds, pyarrow.fs as pafs
        s3 = pafs.S3FileSystem(anonymous=True, region="us-west-2")
        d = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme=divisions/type=division_area/",
                       filesystem=s3, format="parquet")
        f = ((ds.field("bbox", "xmin") < 127.563) & (ds.field("bbox", "xmax") > 127.215) &
             (ds.field("bbox", "ymin") < 36.515) & (ds.field("bbox", "ymax") > 36.174) & (ds.field("subtype") == "region"))
        pq.write_table(d.to_table(filter=f, columns=["id", "names", "region", "geometry"]), path)
    for r in pq.read_table(path, columns=["region", "geometry"]).to_pylist():
        if r["region"] == "KR-30":
            return make_valid(transform(project, from_wkb(r["geometry"])))
    raise ValueError("대전광역시(KR-30) 경계가 없다")


def load_land_use(path):
    out = {}
    for r in pq.read_table(path, columns=["class", "names", "geometry"]).to_pylist():
        name = (r["names"] or {}).get("primary") or ""
        if name and r["class"] == "residential":
            g = make_valid(transform(project, from_wkb(r["geometry"])))
            if g.geom_type in ("Polygon", "MultiPolygon"):
                out.setdefault(name, []).append(g)
    return out


def record_for(o, fallback=None, floors=None, source=None):
    """Overture 건물을 타일 레코드로."""
    g = o["g"]
    c = g.representative_point()
    fl = floors or o["floors"] or (round(o["height"] / 3.3) if o["height"] else None)
    hs = source or ("overture-levels" if o["floors"] else "overture-height" if o["height"] else None)
    if not fl and fallback:
        fl, h = fallback["fl"], fallback["h"]
        hs = "previous"
    else:
        fl = max(1, int(fl or 1))
        h = o["height"] if (o["height"] and not floors) else (fl * FLOOR + 1.5 if fl >= 5 else max(3.2, fl * 3.3 + .5))
    style = TOWER_STYLES.get(o["cls"]) or (fallback or {}).get("style") or ("tower" if fl >= 7 else "housing")
    rec = {"id": f"ov:{o['id']}:0", "p": ring(g.exterior), "c": [round(c.x, 3), round(c.y, 3)],
           "h": round(h, 2), "fl": fl, "style": style, "heightSource": hs}
    if g.interiors:
        rec["holes"] = [ring(i) for i in g.interiors]
    return rec


def iou(a, b):
    inter = a.intersection(b).area
    return inter / max(1e-6, a.area + b.area - inter)


class City:
    def __init__(self, directory):
        self.dir = directory
        self.index = read_json(directory / "index.json")
        self.tiles = {k: read_json(directory / "tiles" / (k + ".json")) for k in self.index["keys"]}
        self.refs, self.shapes = [], []
        for key, t in self.tiles.items():
            for b in t["b"]:
                g = footprint(b)
                if not g.is_empty and g.area > 0:
                    self.refs.append((key, b))
                    self.shapes.append(g)
        self.tree = STRtree(self.shapes)
        self.removed = {}      # id -> replacement shape list
        self.added = []        # (record, replaced ids)
        self.touched = set()   # tile keys

    def query(self, g):
        return [int(i) for i in self.tree.query(g, predicate="intersects")]


def plan(city, overture, land_use, log):
    counts = Counter()
    preserved = box(*city.index["preservedBounds"]).buffer(30)
    taken = set()   # tile ref indices already handled
    used = set()    # overture ids already placed

    def replace(old_idx, os_, reason, floors=None, source=None):
        olds = [city.refs[i][1] for i in old_idx]
        fallback = max(olds, key=lambda b: b["h"]) if olds else None
        recs = []
        for o in os_:
            rec = record_for(o, fallback, floors, source)
            recs.append(rec)
            used.add(o["id"])
        for i in old_idx:
            taken.add(i)
            city.removed[city.refs[i][1]["id"]] = [footprint(r) for r in recs]
        for rec in recs:
            city.added.append((rec, [b["id"] for b in olds], reason))
        counts[reason] += 1
        counts[reason + "Removed"] += len(olds)
        counts[reason + "Added"] += len(recs)
        area = sum(footprint(r).area for r in recs)
        c = recs[0]["c"]
        log.append({"reason": reason, "area": round(area), "lat": round(36.37 - c[1] / 110574, 5),
                    "lon": round(127.361 + c[0] / KX, 5), "new": [r["id"] for r in recs],
                    "names": [o["name"] for o in os_ if o["name"]], "fl": [r["fl"] for r in recs],
                    "old": [(b["id"], round(footprint(b).area), b["fl"]) for b in olds]})

    # 손으로 고친 곳 먼저
    by_prefix = {}
    for o in overture:
        by_prefix.setdefault(o["id"][:8], []).append(o)
    for cur in CURATED:
        area = None
        if cur.get("landUse"):
            area = unary_union([g for name, gs in land_use.items() if cur["landUse"] in name for g in gs])
            if area.is_empty:
                raise ValueError(f"land_use 에 {cur['landUse']} 가 없다")
        if cur["action"] == "replace":
            o = by_prefix[cur["overture"]][0]
            old = [i for i in city.query(o["g"]) if city.shapes[i].intersection(o["g"]).area > .3 * city.shapes[i].area]
            replace(old, [o], "curated", cur.get("floors"), "curated" if cur.get("floors") else None)
        elif cur["action"] == "towers":
            # 저층부 위 탑: 큰 상가 레코드는 두고 탑 외곽선을 더한다.
            for o in overture:
                if (o["cls"] == "apartments" and o["g"].area >= cur["min_area"] and
                        area.contains(o["g"].representative_point())):
                    under = [i for i in city.query(o["g"]) if city.refs[i][1]["fl"] < cur["floors"]
                             and city.shapes[i].intersection(o["g"]).area > .6 * city.shapes[i].area]
                    replace(under, [o], "curated", cur["floors"], "curated")
        elif cur["action"] == "floors":
            for i in city.query(area):
                key, b = city.refs[i]
                g = city.shapes[i]
                if not area.contains(g.representative_point()) or g.area < 300 or b["fl"] >= cur["lowest"]:
                    continue
                if not any(iou(g, o["g"]) > .6 and o["cls"] in cur["classes"]
                           for o in overture if o["g"].intersects(g)):
                    continue
                # 원래 높았던 동은 최고층, 나머지는 같은 비율로 하한 위
                fl = cur["floors"] if b["fl"] >= 20 else cur["lowest"] + (b["fl"] * 7 % (cur["floors"] - cur["lowest"] + 1))
                fl = min(cur["floors"], max(cur["lowest"], fl))
                log.append({"reason": "curated-floors", "id": b["id"], "fl": [b["fl"], fl],
                            "lat": round(36.37 - b["c"][1] / 110574, 5), "lon": round(127.361 + b["c"][0] / KX, 5),
                            "area": round(g.area)})
                b["fl"], b["h"], b["heightSource"] = fl, round(fl * FLOOR + 1.5, 2), "curated"
                city.touched.add(key)
                taken.add(i)
                counts["curatedFloors"] += 1
        elif cur["action"] == "layout":
            recs = layout(area, cur)
            for rec in recs:
                city.added.append((rec, [], "curated"))
            old = [i for i in city.query(area) if area.contains(city.shapes[i].representative_point())
                   and any(city.shapes[i].intersects(footprint(r).buffer(4)) for r in recs)]
            for i in old:
                taken.add(i)
                city.removed[city.refs[i][1]["id"]] = []
            counts["curatedLayout"] += len(recs)
            c = recs[0]["c"] if recs else [0, 0]
            log.append({"reason": "curated-layout", "name": cur["name"], "count": len(recs), "removed": len(old),
                        "lat": round(36.37 - c[1] / 110574, 5), "lon": round(127.361 + c[0] / KX, 5),
                        "area": round(sum(footprint(r).area for r in recs))})

    # 자동 규칙
    o_tree = STRtree([o["g"] for o in overture])
    for o in sorted(overture, key=lambda o: -o["g"].area):
        if o["id"] in used or o["g"].intersects(preserved):
            continue
        g = o["g"]
        hits = [(i, city.shapes[i].intersection(g).area) for i in city.query(g) if i not in taken]
        hits = [(i, a) for i, a in hits if a > 1]
        if not hits:
            continue
        # 이미 같은 출처에서 더한 레코드와 겹치면 손대지 않는다.
        if any(city.refs[i][1]["id"].startswith(("ov:", "osm:", "est:")) and a > .3 * city.shapes[i].area for i, a in hits):
            continue
        inside = [i for i, a in hits if a >= .5 * city.shapes[i].area]
        olds = [city.refs[i][1] for i in inside]
        old_fl = max((b["fl"] for b in olds), default=0)
        known = bool(o["name"] or o["cls"] in TOWER_STYLES)
        recent = o["year"] >= 2020
        # 바깥으로 크게 삐져나온 다른 옛 건물이 있으면(부분 겹침) 넘어간다.
        partial = [i for i, a in hits if i not in inside and a > max(4, .15 * city.shapes[i].area)]
        if len(inside) >= 2 and not partial:
            union = unary_union([city.shapes[i] for i in inside])
            cover = union.intersection(g).area / g.area
            small = all(city.shapes[i].area < 200 and b["fl"] <= 3 for i, b in zip(inside, olds))
            taller = o["floors"] and o["floors"] >= old_fl + 3
            if recent and cover < .8 and g.area >= 300 and (taller or (small and known and g.area >= 800)):
                replace(inside, [o], "merge")
                continue
        if len(inside) == 1 and not partial:
            i = inside[0]
            s = city.shapes[i]
            dong = o["cls"] == "apartments" or DONG.fullmatch(o["name"])
            if (4 * s.area >= g.area >= 1.5 * s.area and s.intersection(g).area >= .75 * s.area and o["name"]
                    and not dong and recent and g.area >= 400):
                if not o["floors"] and olds[0]["fl"] >= 8:
                    counts["skippedTallGrow"] += 1   # 높은 동을 층수 근거 없이 넓히지 않는다
                elif o["floors"] and o["floors"] < olds[0]["fl"]:
                    # 낮은 새 외곽선 안에 높은 옛 동: 저층부를 더하고 탑은 둔다(계단형 건물).
                    replace([], [o], "podium")
                    taken.add(i)
                else:
                    replace(inside, [o], "grow")
                continue
        # taller: 같은 외곽선, 더 높은 층수
        if o["floors"]:
            for i, a in hits:
                key, b = city.refs[i]
                s = city.shapes[i]
                if iou(s, g) >= .6 and o["floors"] >= b["fl"] + 4 and o["floors"] >= 1.5 * b["fl"] and i not in taken:
                    log.append({"reason": "taller", "id": b["id"], "fl": [b["fl"], o["floors"]], "name": o["name"],
                                "lat": round(36.37 - b["c"][1] / 110574, 5), "lon": round(127.361 + b["c"][0] / KX, 5),
                                "area": round(s.area)})
                    b["fl"] = o["floors"]
                    b["h"] = round(o["height"] or o["floors"] * (3.0 if o["floors"] >= 5 else 3.3) + 1.5, 2)
                    b["heightSource"] = "overture-levels"
                    city.touched.add(key)
                    taken.add(i)
                    counts["taller"] += 1
    # split: 옛 큰 건물 하나를 새 건물 여럿이 나눠 덮는다.
    groups = defaultdict(list)
    for o in overture:
        if o["id"] in used or not (o["name"] or o["floors"]) or o["g"].intersects(preserved):
            continue
        hits = [(i, city.shapes[i].intersection(o["g"]).area) for i in city.query(o["g"])]
        hits = [(i, a) for i, a in hits if a > 1]
        if len(hits) == 1 and hits[0][1] >= .6 * o["g"].area and hits[0][0] not in taken:
            groups[hits[0][0]].append(o)
    for i, os_ in sorted(groups.items()):
        s = city.shapes[i]
        if len(os_) < 2 or city.refs[i][1]["id"].startswith(("ov:", "osm:")):
            continue
        # 같은 옛 건물을 덮는 모든 OSM 건물(이름 없는 것 포함)
        everyone = [overture[j] for j in o_tree.query(s, predicate="intersects")
                    if overture[j]["g"].intersection(s).area >= .6 * overture[j]["g"].area]
        cover = unary_union([o["g"] for o in everyone]).intersection(s).area / s.area
        if cover >= .7 and max(o["g"].area for o in everyone) <= .85 * s.area and s.area >= 400:
            replace([i], everyone, "split")
    return counts


def layout(area, cur):
    """단지 경계 안에 남향 판상형 동을 고르게 놓는다(자료에 외곽선이 없을 때만)."""
    L, W = cur["slab"]
    inner = area.buffer(-12)
    x0, z0, x1, z1 = inner.bounds
    best = []
    for gap_z in (52, 48, 44, 40, 36):
        for gap_x in (L + 14, L + 10, L + 6):
            spots = []
            z = z0 + W / 2
            row = 0
            while z <= z1 - W / 2:
                x = x0 + L / 2 + (row % 2) * gap_x / 3
                while x <= x1 - L / 2:
                    slab = box(x - L / 2, z - W / 2, x + L / 2, z + W / 2)
                    if inner.contains(slab):
                        spots.append(slab)
                    x += gap_x
                z += gap_z
                row += 1
            if len(spots) >= cur["count"]:
                best = spots
                break
        if best:
            break
    if len(best) > cur["count"]:   # 넘치면 가운데에서 먼 것부터 버린다
        c = area.centroid
        best = sorted(best, key=lambda s: s.centroid.distance(c))[:cur["count"]]
    best.sort(key=lambda s: (round(s.centroid.y), s.centroid.x))
    recs = []
    span = cur["floors"] - cur["lowest"]
    for n, slab in enumerate(best):
        fl = cur["floors"] - (n * 5 % (span + 1))
        c = slab.centroid
        recs.append({"id": f"est:{cur['name']}:{n + 1}", "p": ring(slab.exterior), "c": [round(c.x, 3), round(c.y, 3)],
                     "h": round(fl * FLOOR + 1.5, 2), "fl": fl, "style": "tower", "heightSource": "curated-estimate"})
    return recs


def wall_fit(sign, rec):
    """간판을 새 건물 벽 가운데 가장 가까운 곳으로 옮긴다."""
    p = rec["p"]
    x, z = sign["p"]
    nx0, nz0 = sign["n"]
    winding = 1 if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) > 0 else -1
    best = None
    for a, b in zip(p, p[1:] + p[:1]):
        dx, dz = b[0] - a[0], b[1] - a[1]
        length = hypot(dx, dz)
        if length < sign["w"] + .2:
            continue
        along = ((x - a[0]) * dx + (z - a[1]) * dz) / length
        along = min(length - sign["w"] / 2 - .02, max(sign["w"] / 2 + .02, along))
        px, pz = a[0] + dx * along / length, a[1] + dz * along / length
        n = (winding * dz / length, -winding * dx / length)
        d = hypot(px - x, pz - z)
        if n[0] * nx0 + n[1] * nz0 < .5 or d > 4:
            continue
        if not best or d < best[0]:
            best = (d, px, pz, n)
    if not best:
        return None
    _, px, pz, n = best
    return {**sign, "b": rec["id"], "p": [round(px, 2), round(pz, 2)], "n": [round(n[0], 4), round(n[1], 4)]}


def apply(city, release):
    counts = Counter()
    removed = set(city.removed)
    # 레코드 지우기, 간판 모으기
    orphan_signs = []
    for key, t in city.tiles.items():
        before = len(t["b"])
        t["b"] = [b for b in t["b"] if b["id"] not in removed]
        if len(t["b"]) != before:
            city.touched.add(key)
        keep = []
        for s in t.get("s", []):
            (orphan_signs if s["b"] in removed else keep).append(s)
        if "s" in t and len(keep) != len(t["s"]):
            t["s"] = keep
            city.touched.add(key)
    # 더하기
    owner = {}
    for rec, olds, reason in city.added:
        k = tile_key(*rec["c"])
        if k not in city.tiles:
            city.tiles[k] = {"b": [], "r": []}
        city.tiles[k]["b"].append(rec)
        city.touched.add(k)
        for old in olds:
            owner.setdefault(old, []).append((k, rec))
    # 간판 다시 붙이기
    for s in orphan_signs:
        moved = None
        for k, rec in owner.get(s["b"], []):
            moved = wall_fit(s, rec)
            if moved:
                city.tiles[k].setdefault("s", []).append(moved)
                city.touched.add(k)
                break
        counts["signsMoved" if moved else "signsDropped"] += 1
    for t in city.tiles.values():
        if "s" in t and not t["s"]:
            del t["s"]
    return counts


def finish(city, counts, release, log):
    index = city.index
    for k in sorted(city.touched, key=key_order):
        write_json(city.dir / "tiles" / (k + ".json"), city.tiles[k])
    index["keys"] = sorted(city.tiles, key=key_order)
    total = Counter()
    signs = tiles_with_signs = 0
    for t in city.tiles.values():
        total["buildings"] += len(t["b"])
        for b in t["b"]:
            if b["id"].startswith("ov:"):
                total["overtureAdded"] += 1
            elif b["id"].startswith("osm:"):
                total["osmAdded"] += 1
        if t.get("s"):
            tiles_with_signs += 1
            signs += len(t["s"])
    index["counts"]["buildings"] = total["buildings"]
    cov = index["buildingCoverage"]["counts"]
    cov["overtureAdded"], cov["osmAdded"] = total["overtureAdded"], total["osmAdded"]
    cov["added"] = total["overtureAdded"] + total["osmAdded"]
    sf = index["storefronts"]
    sf["counts"]["attached"], sf["changedTiles"] = signs, tiles_with_signs
    index["buildingRefresh"] = {"tool": "tools/refresh_daejeon_footprints.py", "overtureRelease": release,
                                "url": "https://docs.overturemaps.org/", "changedTiles": len(city.touched),
                                "counts": dict(counts),
                                "curated": [{"name": c["name"], "note": c["note"], "source": c["source"]} for c in CURATED]}
    index["version"] = city_version(city.dir, index)
    write_json(city.dir / "index.json", index)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("city", type=Path, default=Path("content/daejeon"), nargs="?")
    ap.add_argument("--buildings", type=Path, required=True)
    ap.add_argument("--land-use", type=Path, required=True)
    ap.add_argument("--release", required=True)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--report", type=Path)
    ap.add_argument("--divisions", type=Path, default=Path("/tmp/daejeon-divisions.parquet"),
                    help="Overture division_area(region) parquet, 없으면 익명 S3 에서 받아 둔다")
    a = ap.parse_args()
    global RELEASE
    RELEASE = a.release
    city = City(a.city)
    if "buildingRefresh" in city.index:
        raise SystemExit("이미 갱신한 타일이다. 채우기(fill) 결과에서 다시 시작한다.")
    overture = load_overture(a.buildings)
    land_use = load_land_use(a.land_use)
    boundary = load_boundary(a.divisions)
    overture = [o for o in overture if boundary.covers(o["g"].representative_point())]
    log = []
    counts = plan(city, overture, land_use, log)
    if not a.dry_run:
        counts.update(apply(city, a.release))
        finish(city, counts, a.release, log)
    big = sorted((e for e in log if e["reason"] in ("merge", "grow", "podium", "split", "curated")), key=lambda e: -e["area"])
    print(json.dumps(dict(counts), ensure_ascii=False))
    for e in big[:30]:
        print(json.dumps(e, ensure_ascii=False))
    if a.report:
        a.report.write_text(json.dumps({"counts": dict(counts), "log": log}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
