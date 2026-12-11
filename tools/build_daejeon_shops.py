#!/usr/bin/env python3
"""소상공인시장진흥공단 상가(상권)정보 대전 CSV로 가게 간판 자리를 다시 만든다.

사용:
  python3 tools/build_daejeon_shops.py 상가정보_대전.csv [content/daejeon]

원본: 공공데이터포털 15083033(이용허락범위 제한 없음). 2026-09 기준 대전 약 7.9만 곳.
CSV는 저장소에 넣지 않는다(42 MB). /mnt/project-files/publicdata/ 에 받아 둔 사본이 있다.

출력: content/daejeon/shops/<tx>_<tz>.json  {"s": [간판, ...]}
  간판 = {"id","b"(건물 id),"name","c"(색 묶음 0~5),"p"[x,z],"n"[nx,nz],"w"(폭 m),"f"(층, 1=1층)}
  shops/index.json  {"version","keys","source","snapshot","counts"}
daejeon-city.js는 shops 레이어가 있는 타일에서 타일 안의 옛 "s"(KoreaWorld 2.9만 곳) 대신 이것을 쓴다.
1층 가게는 길 쪽 벽 한 면에 넷까지, 2~8층 가게는 그 층 창 띠에 층마다 둘까지 둔다.
"""
import argparse, csv, hashlib, json, math, re, sys
from collections import Counter, defaultdict
from pathlib import Path

from shapely import STRtree
from shapely.geometry import LineString, Point

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_daejeon_storefronts import front, shop_name  # noqa: E402
from fill_daejeon_buildings import footprint, read_json, tile_key  # noqa: E402
from import_daejeon_chunks import write_json  # noqa: E402

KX = 111320 * math.cos(math.radians(36.37))
SOURCE = "소상공인시장진흥공단 상가(상권)정보 (data.go.kr 15083033)"
SNAPSHOT = "2026-09-30"
# 대분류 → 간판 색 묶음(daejeon-storefronts.js ink 순서)
CATEGORY = {"음식": 0, "소매": 1, "보건의료": 2, "교육": 3, "예술·스포츠": 3,
            "수리·개인": 4, "부동산": 4, "숙박": 5, "과학·기술": 5, "시설관리·임대": 5}
GROUND_PER_WALL, UPPER_PER_FLOOR, TOP_FLOOR = 4, 2, 8


def project(lon, lat):
    return (lon - 127.361) * KX, (36.37 - lat) * 110574


def floor_of(text):
    t = (text or "").strip()
    if t in ("", "1", "지상", "1층"):
        return 1
    if re.fullmatch(r"\d{1,2}", t):
        return int(t)
    return 0  # 지하, 호수가 섞인 값 등은 거리에서 안 보인다


def fit(entries, edge, per):
    """한 벽(edge)에 가게를 per개까지 고르게 놓는다. entries = [(비용, 간판, 벽 위치)]."""
    _, a, b, length, normal, _ = edge
    chosen = sorted(entries, key=lambda e: (e[0], e[1]["id"]))[:per]
    usable = max(1, int((length - .5) / 1.6))
    chosen = chosen[:usable]
    chosen.sort(key=lambda e: (e[2], e[1]["id"]))
    span = (length - .5) / len(chosen)
    width = min(4.8, span - .18)
    for i, (_, shop, along) in enumerate(chosen):
        center = (min(length - .25 - width / 2, max(.25 + width / 2, along)) if len(chosen) == 1
                  else .25 + span * (i + .5))
        x = a[0] + (b[0] - a[0]) * center / length
        z = a[1] + (b[1] - a[1]) * center / length
        yield {**shop, "p": [round(x, 2), round(z, 2)], "n": [round(v, 4) for v in normal], "w": round(width, 2)}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("csv", type=Path)
    p.add_argument("city", type=Path, nargs="?", default=Path(__file__).resolve().parent.parent / "content/daejeon")
    args = p.parse_args()
    index = read_json(args.city / "index.json")
    shapes, buildings, roads = [], [], []
    for key in index["keys"]:
        tile = read_json(args.city / "tiles" / (key + ".json"))
        for b in tile["b"]:
            if b["h"] < 2.6 or b.get("style") == "utility":
                continue
            s = footprint(b)
            if not s.is_empty:
                shapes.append(s)
                buildings.append(b)
        roads.extend(LineString(r["p"]) for r in tile["r"] if r["t"] != "motorway" and not (r["sourceFlags"] & 1))
    btree, rtree = STRtree(shapes), STRtree(roads)
    counts = Counter()
    groups, walls, seen = defaultdict(list), {}, set()
    with open(args.csv, encoding="utf-8-sig") as fh:
        for row in csv.DictReader(fh):
            counts["sourceRecords"] += 1
            name = shop_name(row["상호명"])
            cat = CATEGORY.get(row["상권업종대분류명"])
            if not name or cat is None or name == row["상권업종소분류명"] or name.startswith("그외"):
                counts["noName"] += 1
                continue
            fl = floor_of(row["층정보"])
            if not fl:
                counts["basement"] += 1
                continue
            try:
                pt = Point(*project(float(row["경도"]), float(row["위도"])))
            except ValueError:
                continue
            cands = sorted((round(shapes[i].distance(pt), 3), i) for i in btree.query(pt, predicate="dwithin", distance=6))
            if not cands:
                counts["noBuilding"] += 1
                continue
            d, i = cands[0]
            if len(cands) > 1 and cands[1][0] - d < 1.4 and d > 0:
                counts["ambiguousBuilding"] += 1
                continue
            b = buildings[i]
            bfl = b.get("fl") or max(1, round(b["h"] / 3.3))
            # 큰 주거 동의 사업자 등록은 집 주소인 경우가 많아 간판이 없다.
            if b.get("style") in ("housing", "tower") and bfl >= 7 and fl <= 1 and d > 0:
                counts["homeOffice"] += 1
                continue
            if cat == 5 and b.get("style") not in ("shop", "civic") and fl <= 1:
                counts["officeNoSign"] += 1
                continue
            if fl > min(bfl, TOP_FLOOR):
                counts["aboveTop" if fl <= bfl else "floorMismatch"] += 1
                continue
            if (b["id"], name) in seen:
                counts["duplicate"] += 1
                continue
            wall = front(b, pt, rtree, roads)
            if not wall:
                counts["noStreetWall"] += 1
                continue
            seen.add((b["id"], name))
            _, edge, *rest = wall
            walls[b["id"], edge] = (b, *rest)
            sign = {"id": "sg:" + row["상가업소번호"][-10:], "b": b["id"], "name": name, "c": cat, "f": fl}
            groups[b["id"], edge, fl].append((d + (1.5 if cat == 5 else 0), sign, wall[-1]))
    out = defaultdict(list)
    for (bid, edge, fl), entries in sorted(groups.items(), key=lambda kv: (kv[0][0], kv[0][1], kv[0][2])):
        b, *rest = walls[bid, edge]
        placed = list(fit(entries, (None, *rest), GROUND_PER_WALL if fl == 1 else UPPER_PER_FLOOR))
        out[tile_key(*b["c"])].extend(placed)
        counts["ground" if fl == 1 else "upper"] += len(placed)
    folder = args.city / "shops"
    for old in folder.glob("*.json"):
        old.unlink()
    h = hashlib.sha256()
    for key in sorted(out):
        write_json(folder / (key + ".json"), {"s": out[key]})
        h.update(key.encode() + (folder / (key + ".json")).read_bytes())
    write_json(folder / "index.json", {"version": h.hexdigest()[:12], "keys": sorted(out), "source": SOURCE,
                                       "snapshot": SNAPSHOT, "license": "이용허락범위 제한 없음",
                                       "tool": "tools/build_daejeon_shops.py", "counts": dict(counts)})
    print(dict(counts), len(out), "tiles")


if __name__ == "__main__":
    main()
