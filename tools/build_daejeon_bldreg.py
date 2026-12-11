#!/usr/bin/env python3
"""건축물대장 표제부(국토교통부 건축HUB API)를 대전 타일 건물에 붙인다.

사용:
  DATA_GO_KR_KEY=... python3 tools/crawl_daejeon_bldreg.py 상가정보_대전.csv RAWDIR   # 법정동별 JSONL 받기(키는 환경 변수로만)
  python3 tools/build_daejeon_bldreg.py RAWDIR 상가정보_대전.csv [content/daejeon]

표제부에는 좌표가 없다. 같은 지번(법정동, 산 여부, 본번, 부번)의 상가정보 가게 좌표로 자리를 찾고,
그 점이 든(6 m 안) 타일 건물에 붙인다. 한 지번에 주건축물이 여럿이면 건축면적이 바닥 면적과 가장 가까운 것을 고른다.
아파트는 bldmeta 단지 이름과 동 번호로 대장의 건물명, 동명칭을 맞춘다. 가게가 없는 주택가 지번은 붙지 않는다.

출력: content/daejeon/bldreg/<tx>_<tz>.json  {"b": {"<건물 id>": [지상층, 높이 dm, 용도, 사용승인연도, 구조, 지붕, "건물명"]}}
  용도, 구조, 지붕은 index.json의 uses, structs, roofs 목록 번호(0 모름). 높이 0은 대장에 없음.
  bldreg/index.json {"version","keys","uses","structs","roofs","counts","source"}
"""
import csv, glob, hashlib, json, math, os, re, sys
from collections import Counter, defaultdict
from pathlib import Path

from shapely import STRtree
from shapely.geometry import Point

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fill_daejeon_buildings import footprint, read_json, tile_key  # noqa: E402
from import_daejeon_chunks import write_json  # noqa: E402

KX = 111320 * math.cos(math.radians(36.37))
USES = ["", "단독주택", "공동주택", "제1종근린생활시설", "제2종근린생활시설", "판매시설", "업무시설", "숙박시설",
        "교육연구시설", "의료시설", "종교시설", "문화및집회시설", "운동시설", "노유자시설", "공장", "창고시설",
        "자동차관련시설", "운수시설", "위락시설", "동물및식물관련시설", "위험물저장및처리시설", "방송통신시설", "기타"]
STRUCTS = ["", "철근콘크리트구조", "철골철근콘크리트구조", "일반철골구조", "경량철골구조", "벽돌구조", "블록구조",
           "기타조적구조", "일반목구조", "기타"]
ROOFS = ["", "(철근)콘크리트", "기와", "슬레이트", "기타지붕"]


def project(lon, lat):
    return (lon - 127.361) * KX, (36.37 - lat) * 110574


def code(table, value):
    v = (value or "").strip()
    if not v:
        return 0
    return table.index(v) if v in table else len(table) - 1


def year(day):
    d = (day or "").strip()
    return int(d[:4]) if len(d) >= 4 and d[:4].isdigit() and 1900 < int(d[:4]) < 2100 else 0


def norm(name):
    n = re.sub(r"\(.*?\)|\s|아파트|APT|apt|제?\d+동$", "", (name or "").strip())
    return n if len(n) >= 2 else ""


def dong_no(v):
    m = re.fullmatch(r"\s*제?(\d{1,4})\s*동?\s*", v or "")
    return int(m.group(1)) if m else 0


def main():
    raw, shops = Path(sys.argv[1]), Path(sys.argv[2])
    city = Path(sys.argv[3]) if len(sys.argv) > 3 else Path(__file__).resolve().parent.parent / "content/daejeon"
    counts = Counter()
    # 지번 → 가게 좌표들
    parcel_pts = defaultdict(list)
    with open(shops, encoding="utf-8-sig") as fh:
        for r in csv.DictReader(fh):
            j = r["지번코드"]
            if len(j) != 19:
                continue
            try:
                p = project(float(r["경도"]), float(r["위도"]))
            except ValueError:
                continue
            parcel_pts[j[:10] + ("1" if j[10] == "2" else "0") + j[11:]].append(p)
    # 지번 → 주건축물 표제부
    regs = defaultdict(list)
    for f in sorted(glob.glob(str(raw / "getBrTitleInfo_*.jsonl"))):
        for line in open(f, encoding="utf-8"):
            r = json.loads(line)
            counts["records"] += 1
            if r.get("mainAtchGbCd") != "0":
                continue
            gb = (r.get("platGbCd") or "0").strip() or "0"
            if gb not in "01":
                continue
            regs[r["sigunguCd"] + r["bjdongCd"] + gb + (r.get("bun") or "").zfill(4) + (r.get("ji") or "").zfill(4)].append(r)
    index = read_json(city / "index.json")
    shapes, buildings = [], []
    for key in index["keys"]:
        for b in read_json(city / "tiles" / (key + ".json"))["b"]:
            s = footprint(b)
            if not s.is_empty:
                shapes.append(s)
                buildings.append(b)
    tree = STRtree(shapes)
    best = {}  # tile 건물 번호 → (연면적, 기록)
    for parcel, recs in regs.items():
        pts = parcel_pts.get(parcel)
        if not pts:
            counts["noCoordinate"] += 1
            continue
        hits = Counter()
        for p in pts:
            pt = Point(p)
            c = sorted((shapes[i].distance(pt), i) for i in tree.query(pt, predicate="dwithin", distance=6))
            if c:
                hits[c[0][1]] += 1
        if not hits:
            counts["noBuilding"] += 1
            continue
        free = list(recs)
        for i, _ in hits.most_common():
            if not free:
                break
            area = shapes[i].area

            def score(r):
                a = float(r.get("archArea") or 0)
                return abs(math.log(a / area)) if a > 0 else 1.5
            r = min(free, key=score)
            if score(r) > math.log(4):
                counts["areaMismatch"] += 1
                continue
            free.remove(r)
            tot = float(r.get("totArea") or 0)
            if i not in best or tot > best[i][0]:
                best[i] = (tot, r)
    # 2) 아파트: bldmeta 단지 이름 + 동 번호(Overture, OSM 이름)와 대장의 건물명 + 동명칭을 맞춘다.
    #    이름이 대전에서 한 법정동에만 있는 단지만 쓴다(같은 이름 단지가 여러 곳이면 건너뜀).
    taken = set(best)
    by_id = {b["id"]: i for i, b in enumerate(buildings)}
    groups = defaultdict(lambda: defaultdict(list))  # 이름 → 법정동 → 기록
    for recs in regs.values():
        for r in recs:
            n = norm(r.get("bldNm"))
            if n and dong_no(r.get("dongNm")):
                groups[n][r["sigunguCd"] + r["bjdongCd"]].append(r)
    names = {n: next(iter(g.values())) for n, g in groups.items() if len(g) == 1}
    for f in sorted((city / "bldmeta").glob("*_*.json")):
        meta = read_json(f)
        complexes = meta.get("c", [])
        for bid, m in meta["b"].items():
            if not m[1] or not m[2] or bid not in by_id or by_id[bid] in taken:
                continue
            cname = norm(complexes[m[2] - 1][0]) if m[2] - 1 < len(complexes) else ""
            recs = names.get(cname)
            if recs is None and len(cname) >= 4:
                hits = [n for n in names if len(n) >= 4 and (n in cname or cname in n)]
                recs = names[hits[0]] if len(hits) == 1 else None
            if not recs:
                counts["aptNoName"] += 1
                continue
            r = next((r for r in recs if dong_no(r.get("dongNm")) == m[1]), None)
            if not r:
                counts["aptNoDong"] += 1
                continue
            best[by_id[bid]] = (float(r.get("totArea") or 0), r)
            taken.add(by_id[bid])
            counts["aptAttached"] += 1
    out = defaultdict(dict)
    for i, (_, r) in best.items():
        b = buildings[i]
        fl = int(r.get("grndFlrCnt") or 0)
        h = float(r.get("heit") or 0)
        if h and fl and not (1.8 * fl <= h <= 6 * fl + 4):
            h = 0  # 단위 착오, 옥탑 포함 등 이상값
        name = (r.get("bldNm") or "").strip()
        rec = [fl, round(h * 10), code(USES, r.get("mainPurpsCdNm")), year(r.get("useAprDay")),
               code(STRUCTS, r.get("strctCdNm")), code(ROOFS, r.get("roofCdNm"))]
        if name and len(name) <= 20:
            rec.append(name)
        out[tile_key(*b["c"])][b["id"]] = rec
        counts["attached"] += 1
    folder = city / "bldreg"
    for old in folder.glob("*.json"):
        old.unlink()
    h = hashlib.sha256()
    for key in sorted(out):
        write_json(folder / (key + ".json"), {"b": out[key]})
        h.update(key.encode() + (folder / (key + ".json")).read_bytes())
    write_json(folder / "index.json", {
        "version": h.hexdigest()[:12], "keys": sorted(out), "uses": USES, "structs": STRUCTS, "roofs": ROOFS,
        "counts": dict(counts), "tool": "tools/build_daejeon_bldreg.py",
        "source": "국토교통부 건축HUB 건축물대장정보 서비스 표제부(data.go.kr 15134735), 위치는 소상공인시장진흥공단 상가(상권)정보 지번 좌표"})
    print(dict(counts), len(out), "tiles")


if __name__ == "__main__":
    main()
