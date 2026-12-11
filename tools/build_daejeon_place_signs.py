#!/usr/bin/env python3
"""관광명소, 문화재 안내판과 아파트 단지 표지석 자리를 굽는다 -> content/daejeon/placesigns.json

입력(원본은 저장소에 넣지 않는다. /mnt/project-files/publicdata/):
  - 대전광역시_관광명소 (data.go.kr 15075891): 구분, 명소명, 소재지(주소만)
  - 대전광역시_문화재 현황 (15062640): 종목, 명칭, 소재지(구까지만), 분류. 유적건조물, 기념물 등 자리가 있는 것만 쓴다.
  - 건축물대장 표제부 (BldRgstHubService getBrTitleInfo, publicdata/bldrgst/*.jsonl): 단지 이름, 동, 세대수, 사용승인일
  - 상가정보 (15083033, sangga_daejeon.csv): 도로명주소, 지번주소 -> 좌표 (같은 주소 가게 좌표를 빌린다)
  - Overture places (2026-11-18, CDLA-Permissive-2.0, /tmp/ov/places_daejeon.parquet): 주소로 못 찾은 명소의 이름 -> 좌표
  - content/daejeon/bldmeta, tiles: 단지 이름이 붙은 건물(Overture, OSM 이름)과 도로
출력 {
  t: [[종류, 이름, 영문, x, z, 방향, 설명, 설명en, 출처 번호]]  x, z 는 가까운 길가(300 m 안)로 옮긴 자리  종류 h=역사, c=문화, e=생태, s=과학, k=문화재
  a: [[단지 이름, 영문, x, z, 방향(rad, 표지석 앞면이 보는 쪽), 동 수, 세대수, 사용승인 연도]]
}
사용: python3 tools/build_daejeon_place_signs.py
"""
import csv, glob, io, json, math, re, sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from romanize_ko import title as roman  # noqa: E402

PD = Path("/mnt/project-files/publicdata")
OUT = ROOT / "content" / "daejeon" / "placesigns.json"
KX = 111320 * math.cos(math.radians(36.37))


def project(lon, lat):
    return round((lon - 127.361) * KX, 1), round((36.37 - lat) * 110574, 1)


def read_csv(path):
    raw = Path(path).read_bytes()
    for enc in ("utf-8-sig", "cp949"):
        try:
            return list(csv.reader(io.StringIO(raw.decode(enc))))
        except UnicodeDecodeError:
            pass
    raise ValueError(path)


ROAD = re.compile(r"(\S+구)\s+(\S+?(?:로|길))\s*(\d+)(?:-(\d+))?")
JIBUN = re.compile(r"(\S+구)\s+(\S+?[동가리])\s+(산\s*)?(\d+)(?:-(\d+))?")


def road_key(t):
    t = re.sub(r"(\d)\s*번\s*(안?길)", r"\1번\2", t or "")
    t = re.sub(r"(로|길)\s+(\d+번)", r"\1\2", t)
    m = ROAD.search(t)
    return m and f"{m[1]}|{m[2]}|{int(m[3])}|{int(m[4] or 0)}"


def jibun_key(t):
    m = JIBUN.search(t or "")
    return m and f"{m[1]}|{m[2]}|{'산' if m[3] else ''}{int(m[4])}|{int(m[5] or 0)}"


def norm(n):
    return re.sub(r"\(.*?\)|\s|대전광역시|대전|광역시|[·ㆍ,]", "", n or "")


def geocoder():
    roads, jibuns = defaultdict(list), defaultdict(list)
    with open(PD / "sangga_daejeon.csv", encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            try: p = (float(r["경도"]), float(r["위도"]))
            except (TypeError, ValueError): continue
            k = road_key(r.get("도로명주소"))
            if k: roads[k].append(p)
            k = jibun_key(r.get("지번주소"))
            if k: jibuns[k].append(p)
    avg = lambda ps: (sum(p[0] for p in ps) / len(ps), sum(p[1] for p in ps) / len(ps))
    places = []
    try:
        import pyarrow.parquet as pq
        for p in pq.read_table("/tmp/ov/places_daejeon.parquet").to_pylist():
            if p.get("names") and p["names"].get("primary"):
                b = p["bbox"]
                places.append((norm(p["names"]["primary"]), (b["xmin"] + b["xmax"]) / 2, (b["ymin"] + b["ymax"]) / 2, p.get("basic_category") or ""))
    except Exception as e:
        print("Overture places 없음:", e)
    OK_CAT = re.compile(r"historic|museum|park|monument|landmark|temple|shrine|church|art|attraction|garden|campground|science|observatory|religious|cultural|memorial|government|research|tourist")

    def by_name(name):
        k = norm(name)
        if len(k) < 2: return None
        exact = [p for p in places if p[0] == k]
        if exact: return exact[0][1:3], "overture"
        part = [p for p in places if len(k) >= 3 and p[0].startswith(k) and OK_CAT.search(p[3])]
        return (part[0][1:3], "overture") if len(part) == 1 else None

    def find(name, addr):
        k = road_key(addr)
        if k and k in roads: return avg(roads[k]), "addr"
        k = jibun_key(addr)
        if k and k in jibuns: return avg(jibuns[k]), "jibun"
        # "A과 B", "A와 B" 이름은 앞 이름으로도 찾는다.
        for n in [name] + re.split(r"[과와]\s", name)[:1] + [re.sub(r"\(.*?\)", "", name)]:
            hit = by_name(n)
            if hit: return hit
        return None
    return find


def english(name):
    m = re.search(r"\(([A-Za-z][A-Za-z .&-]+)\)", name)
    if m: return m.group(1)
    return roman(re.sub(r"\(.*?\)|[ㆍ·]", " ", name))


def tour_and_heritage(find):
    out, seen, miss = [], set(), []
    KIND = {"역사명소": "h", "문화명소": "c", "생태환경명소": "e", "과학명소": "s"}
    DESC = {"h": ("역사 명소", "Historic site"), "c": ("문화 명소", "Cultural site"), "e": ("생태 명소", "Nature spot"), "s": ("과학 명소", "Science spot"), "k": ("문화재", "Cultural heritage")}
    rows = read_csv(PD / "raw" / "15075891_1.csv")
    for r in rows[1:]:
        kind, name, addr = KIND.get(r[0].strip(), "c"), r[1].strip(), r[2].strip()
        if re.search(r"길$|자전거길|카이스트", name):
            continue  # 길(점이 아님), 캠퍼스 안(캠퍼스에 따로 있음)
        hit = find(name, addr)
        if not hit: miss.append(name); continue
        (lon, lat), how = hit
        if not (127.24 < lon < 127.56 and 36.18 < lat < 36.50): miss.append(name); continue
        x, z = project(lon, lat)
        if any(abs(o[3] - x) < 15 and abs(o[4] - z) < 15 for o in out):
            continue  # 원본 주소가 겹친 두 기관은 앞의 것만
        out.append([kind, name, english(name), x, z, DESC[kind][0], DESC[kind][1], "15075891:" + how])
        seen.add(norm(name))
    rows = read_csv(PD / "raw" / "15062640_1.csv")
    head = rows[0]
    for r in rows[1:]:
        d = dict(zip(head, r))
        cls = d.get("분류", "")
        if not re.match(r"유적건조물|기념물|자연유산|민속", cls):
            continue  # 책, 그림 같은 동산 문화재는 자리가 없다
        name = d.get("명칭", "").strip()
        short = re.sub(r"^대전\s*", "", name)
        if norm(short) in seen or norm(name) in seen:
            continue
        hit = find(short, "") or find(name, "")
        if not hit or hit[1] != "overture": miss.append(name); continue
        (lon, lat), how = hit
        if not (127.24 < lon < 127.56 and 36.18 < lat < 36.50): continue
        x, z = project(lon, lat)
        if any(abs(o[3] - x) < 80 and abs(o[4] - z) < 80 for o in out):
            continue  # 관광명소와 같은 곳
        grade = d.get("종목", "").strip()
        out.append(["k", short, english(short), x, z, re.sub(r"^대전광역시\s*", "대전 ", grade) or "문화재", roman_grade(grade) if grade else "Cultural heritage", "15062640:" + how])
        seen.add(norm(short))
    return out, miss


def roman_grade(g):
    for k, v in (("국보", "National Treasure"), ("보물", "Treasure"), ("사적", "Historic Site"), ("천연기념물", "Natural Monument"),
                 ("국가민속", "National Folklore Heritage"), ("유형문화", "Daejeon Tangible Heritage"), ("기념물", "Daejeon Monument"),
                 ("민속문화", "Daejeon Folklore Heritage"), ("문화유산자료", "Daejeon Heritage Material"), ("문화재자료", "Daejeon Heritage Material"), ("등록", "Registered Heritage")):
        if k in g: return v
    return "Heritage"


# ---------- 아파트 단지 ----------
def anorm(n):
    return re.sub(r"\(.*?\)|\s|아파트|APT|apt|제?\d+동$", "", (n or "").strip())


def registry():
    groups = defaultdict(lambda: defaultdict(list))
    for f in glob.glob(str(PD / "bldrgst" / "*.jsonl")):
        for line in open(f, encoding="utf-8"):
            r = json.loads(line)
            if "공동주택" not in (r.get("mainPurpsCdNm") or "") or not (r.get("hhldCnt") or 0):
                continue
            n = anorm(r.get("bldNm"))
            if len(n) >= 2:
                groups[n][r["sigunguCd"] + r["bjdongCd"]].append(r)
    out = {}
    for n, g in groups.items():
        if len(g) != 1:
            continue  # 같은 이름 단지가 여러 동네에 있으면 어느 것인지 모른다
        recs = next(iter(g.values()))
        # 같은 동 이름이 두 번(대장 갱신) 있으면 하나만 센다
        dongs = {}
        for r in recs: dongs[(r.get("dongNm") or "").strip() or r["mgmBldrgstPk"]] = r
        hh = sum(int(r.get("hhldCnt") or 0) for r in dongs.values())
        years = [int(str(r.get("useAprDay") or "")[:4]) for r in dongs.values() if re.match(r"(19|20)\d\d", str(r.get("useAprDay") or ""))]
        out[n] = (len(dongs), hh, min(years) if years else 0)
    return out


def seg_closest(px, pz, ax, az, bx, bz):
    dx, dz = bx - ax, bz - az
    L2 = dx * dx + dz * dz or 1e-9
    t = max(0, min(1, ((px - ax) * dx + (pz - az) * dz) / L2))
    return ax + dx * t, az + dz * t


def road_index():
    tiles = ROOT / "content" / "daejeon"
    roads = defaultdict(list)  # 칸(100 m) -> [(ax, az, bx, bz, 반폭)]
    HALF = {"primary": 11, "secondary": 8, "tertiary": 6, "residential": 4}
    for f in glob.glob(str(tiles / "tiles" / "*.json")):
        for r in json.load(open(f))["r"]:
            t = r.get("t")
            if t not in HALF: continue
            half = (r.get("tags") or {}).get("width", 0) / 2 or HALF[t]
            p = r["p"]
            for a, b in zip(p, p[1:]):
                for c in {(int(a[0] // 100), int(a[1] // 100)), (int(b[0] // 100), int(b[1] // 100))}:
                    roads[c].append((a[0], a[1], b[0], b[1], half, t))
    # 캠퍼스 둘레(보존 구역)는 도로가 campus.json에 있다.
    for r in json.load(open(ROOT / "campus.json"))["r"]:
        t = {"unclassified": "residential", "living_street": "residential"}.get(r["t"], r["t"])
        if t not in HALF: continue
        p = r["p"]
        for a, b in zip(p, p[1:]):
            for c in {(int(a[0] // 100), int(a[1] // 100)), (int(b[0] // 100), int(b[1] // 100))}:
                roads[c].append((a[0], a[1], b[0], b[1], HALF[t], t))
    return roads


def make_roadside(roads):
    def roadside(pts, reach):
        """점들(건물 가운데 또는 명소 점)에서 가장 가까운 길가: 길 가장자리에서 2.2 m 안쪽, 앞면이 길을 본다."""
        cx = sum(p[0] for p in pts) / len(pts); cz = sum(p[1] for p in pts) / len(pts)
        best, R = None, int(reach // 100) + 2
        for gx in range(int(cx // 100) - R, int(cx // 100) + R + 1):
            for gz in range(int(cz // 100) - R, int(cz // 100) + R + 1):
                for ax, az, bx, bz, half, t in roads.get((gx, gz), ()):
                    for px, pz in pts:
                        qx, qz = seg_closest(px, pz, ax, az, bx, bz)
                        d = math.hypot(px - qx, pz - qz)
                        cost = d - (6 if t in ("secondary", "tertiary") else 0)  # 넓은 길 쪽 입구를 조금 더 좋아한다
                        if half + 3 < d < reach and (best is None or cost < best[0]):
                            best = (cost, qx, qz, px, pz, half)
        if not best: return None
        _, qx, qz, px, pz, half = best
        d = math.hypot(px - qx, pz - qz)
        ux, uz = (px - qx) / d, (pz - qz) / d  # 길에서 안쪽
        off = half + 2.2
        return round(qx + ux * off, 1), round(qz + uz * off, 1), round(math.atan2(-ux, -uz), 2)
    return roadside


def apartments(roadside):
    reg = registry()
    tiles = ROOT / "content" / "daejeon"
    cpx = defaultdict(list)  # 이름 -> [(x, z)]
    for f in glob.glob(str(tiles / "bldmeta" / "*.json")):
        key = Path(f).stem
        if key == "index": continue
        meta = json.load(open(f))
        names = meta.get("c") or []
        tf = tiles / "tiles" / (key + ".json")
        if not names or not tf.exists(): continue
        bc = {b["id"]: b.get("c") for b in json.load(open(tf))["b"]}
        for bid, m in meta["b"].items():
            if m[2] and m[2] - 1 < len(names) and bc.get(bid):
                cpx[names[m[2] - 1][0]].append(tuple(bc[bid]))
    out = []
    for name, pts in cpx.items():
        if len(pts) < 2: continue
        # 이름이 같은 다른 단지(멀리 떨어진 덩어리)는 가장 큰 덩어리만
        pts.sort()
        cx = sum(p[0] for p in pts) / len(pts); cz = sum(p[1] for p in pts) / len(pts)
        pts = [p for p in pts if math.hypot(p[0] - cx, p[1] - cz) < 400]
        if len(pts) < 2: continue
        cx = sum(p[0] for p in pts) / len(pts); cz = sum(p[1] for p in pts) / len(pts)
        rs = roadside(pts, 90)
        if not rs: continue
        sx, sz, yaw = rs
        r = reg.get(anorm(name)) or (0, 0, 0)
        base = re.sub(r"\(.*?\)", "", name).strip()
        en = roman(re.sub(r"\s*아파트$", "", base)) + (" Apt." if base.endswith("아파트") else "")
        out.append([name, en, sx, sz, yaw, r[0], r[1], r[2]])
    out.sort(key=lambda a: (a[2], a[3]))
    return out, sum(1 for a in out if a[6])


def main():
    find = geocoder()
    t, miss = tour_and_heritage(find)
    roadside = make_roadside(road_index())
    # 명소 점은 대개 건물이나 숲 안이다. 300 m 안 길가로 옮긴다(입구 안내판 자리 추정). 길이 없으면 점 그대로.
    for r in t:
        rs = roadside([(r[3], r[4])], 300)
        r[3:5] = [rs[0], rs[1]] if rs else [r[3], r[4]]
        r.insert(5, rs[2] if rs else 0.0)
    a, with_reg = apartments(roadside)
    data = {"v": 1, "t": t, "a": a,
            "src": {"t": "대전광역시_관광명소(15075891), 대전광역시_문화재 현황(15062640); 좌표는 상가정보(15083033) 같은 주소, Overture places",
                    "a": "단지 이름 Overture/OSM 건물 이름, 동 수, 세대수, 사용승인 연도는 건축물대장 표제부(BldRgstHubService)"}}
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"명소 {len(t)}곳 (못 찾음 {len(miss)}: {', '.join(miss[:12])} ...), 단지 {len(a)}곳 (대장 붙음 {with_reg}), {OUT.stat().st_size} bytes")


if __name__ == "__main__":
    main()
