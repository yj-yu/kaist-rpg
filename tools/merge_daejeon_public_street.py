#!/usr/bin/env python3
"""대전시 공공데이터(공공데이터포털 파일)의 거리 시설 좌표를 street 타일 파일에 덧붙인다.

사용:
  python3 tools/merge_daejeon_public_street.py RAWDIR [content/daejeon/street]

RAWDIR 파일(공공데이터포털 번호_1.확장자, 저장소 밖 /mnt/project-files/publicdata/raw):
  15110072 대전광역시_가로수 현황(2022-12-01)        위도, 경도
  15110054 대전광역시_가로등 현황(2022-12-01)        위도, 경도, 등주높이
  15077621 대전광역시_신호등 설치 현황(2021-03-03)   교차로번호, 신호등 종류(차량등, 보행등), 위도, 경도
  15111036 대전광역시_횡단보도 위치현황(2020-12-31)  위도, 경도
  15081730 대전광역시_시내버스 기반정보(2025-04-24)  정류장명, 위도(와이좌표), 경도(엑스좌표)
  15110455 대전광역시_무인교통단속카메라 현황(2022-12-15) 위도, 경도
모두 이용허락범위 제한 없음.

덧붙이는 키(Overture 유래 키 x, g, bs, t, p는 그대로 두고 따로 둔다. 다시 돌려도 겹치지 않는다):
  pt 가로수        [[x, z]]
  pl 가로등        [[x, z, 높이 m(0 모름)]]
  pg 신호 교차로   [[x, z]]           같은 교차로번호 차량등 무리의 가운데(기존 g 20 m 안이면 뺌)
  px 횡단보도      [[x, z, signal]]   15 m 안에 보행등이 있으면 signal 1(기존 x 6 m 안이면 뺌)
  pb 버스 정류장   [[x, z, "이름"]]   기존 bs 25 m 안이면 뺌
  pc 단속 카메라   [[x, z]]
"""
import csv, hashlib, io, json, math, os, sys
from collections import defaultdict

KX = 111320 * math.cos(math.radians(36.37))
TILE = 500
KEYS = ("pt", "pl", "pg", "px", "pb", "pc", "ph", "ps", "pu", "pk")
# ps 표지 종류: 0 방향 안내, 1 규제, 2 지시, 3 주의, 4 보조, 5 도로명, 6 관광 그 밖
# ps 지주: 0 도로 위로 내민 판(현수식, 편지식, 문형식, 복합식), 1 길가 기둥(단주식, 측주식, 복주식 등), 2 다른 기둥에 붙임(부착식)


def project(lon, lat):
    return round((lon - 127.361) * KX, 1), round((36.37 - lat) * 110574, 1)


def rows(path):
    raw = open(path, "rb").read()
    for enc in ("utf-8-sig", "cp949"):
        try:
            text = raw.decode(enc)
            break
        except UnicodeDecodeError:
            continue
    return list(csv.DictReader(io.StringIO(text)))


def num(v):
    try:
        f = float(v)
        return f if math.isfinite(f) else None
    except (TypeError, ValueError):
        return None


def pt(r, lat="위도", lon="경도"):
    la, lo = num(r.get(lat)), num(r.get(lon))
    if la is None or lo is None or not (36.1 < la < 36.6 and 127.1 < lo < 127.7):
        return None
    return project(lo, la)


class Grid:
    def __init__(self, pts, cell=50):
        self.cell, self.g = cell, defaultdict(list)
        for p in pts:
            self.add(p)

    def add(self, p):
        self.g[int(p[0] // self.cell), int(p[1] // self.cell)].append(p)

    def near(self, x, z, r):
        c = self.cell
        for i in range(int((x - r) // c), int((x + r) // c) + 1):
            for j in range(int((z - r) // c), int((z + r) // c) + 1):
                for p in self.g.get((i, j), ()):
                    if (p[0] - x) ** 2 + (p[1] - z) ** 2 <= r * r:
                        return True
        return False


def tashu_stations(zpath, out, months=3):
    """타슈 대여이력 zip(15137219)의 마지막 몇 달에서 대여소 ID, 이름, 좌표, 이용 횟수만 뽑는다."""
    import zipfile
    from collections import Counter
    z = zipfile.ZipFile(zpath)
    names = sorted(n for n in z.namelist() if n.endswith(".csv"))[-months:]
    st, cnt = {}, Counter()
    for n in names:
        with z.open(n) as fh:
            rd = csv.reader(io.TextIOWrapper(fh, encoding="utf-8-sig"))
            next(rd)
            for row in rd:
                for o in (2, 10):  # 대여소, 반납소: ID, 이름, 위도, 경도
                    if len(row) > o + 3:
                        st.setdefault(row[o], (row[o + 1], row[o + 2], row[o + 3]))
                        cnt[row[o]] += 1
    json.dump({k: [*v, cnt[k]] for k, v in st.items()}, open(out, "w", encoding="utf-8"), ensure_ascii=False)


def main():
    raw = sys.argv[1]
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "content", "daejeon", "street")
    f = lambda pk: next(os.path.join(raw, n) for n in os.listdir(raw) if n.startswith(pk + "_"))
    index = json.load(open(os.path.join(out, "index.json")))
    tiles = {}
    for key in index["keys"]:
        tiles[key] = json.load(open(os.path.join(out, key + ".json"), encoding="utf-8"))
    old = lambda k: [p for t in tiles.values() for p in t.get(k, [])]
    old_g, old_x, old_bs = Grid(old("g")), Grid(old("x")), Grid(old("bs"))

    data = {k: [] for k in KEYS}
    data["pt"] = [list(p) for p in (pt(r) for r in rows(f("15110072"))) if p]
    for r in rows(f("15110054")):
        p = pt(r)
        if p:
            h = num(r.get("등주높이")) or 0
            data["pl"].append([*p, round(h, 1) if 3 <= h <= 16 else 0])
    sig = rows(f("15077621"))
    peds, groups = [], defaultdict(list)
    for r in sig:
        p = pt(r)
        if not p:
            continue
        if "보행" in r.get("신호등 종류", ""):
            peds.append(p)
        else:
            groups[r.get("교차로번호") or r.get("교차로명") or str(p)].append(p)
    for pts in groups.values():
        cx, cz = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
        # 한 교차로번호가 멀리 떨어진 두 곳에 걸치면(번호 재사용) 가운데가 엉뚱하다.
        if max(math.hypot(p[0] - cx, p[1] - cz) for p in pts) > 80 or old_g.near(cx, cz, 20):
            continue
        data["pg"].append([round(cx, 1), round(cz, 1)])
    ped_grid = Grid(peds)
    for r in rows(f("15111036")):
        p = pt(r)
        if p and not old_x.near(*p, 6):
            data["px"].append([*p, 1 if ped_grid.near(*p, 15) else 0])
    for r in rows(f("15081730")):
        p = pt(r, "와이좌표", "엑스좌표")
        if p and not old_bs.near(*p, 25):
            data["pb"].append([*p, (r.get("정류장명") or "").strip()[:20]])
    data["pc"] = [list(p) for p in (pt(r) for r in rows(f("15110455"))) if p]
    # 2차 묶음(있을 때만): 소화전, 도로표지, 타슈 대여소, 공영주차장
    opt = lambda pk: next((os.path.join(raw, n) for n in os.listdir(raw) if n.startswith(pk + "_")), None)
    if opt("15097779"):
        data["ph"] = [list(p) for p in (pt(r, "소화전 위치 위도", "소화전 위치 경도") for r in rows(opt("15097779"))) if p]
    if opt("15110451"):
        kinds = (("안내", 0), ("방향", 0), ("규제", 1), ("지시", 2), ("주의", 3), ("보조", 4), ("새주소", 5))
        for r in rows(opt("15110451")):
            p = pt(r)
            if not p:
                continue
            t, m = r.get("표지종류", ""), r.get("지주형식", "")
            k = next((v for w, v in kinds if w in t), 6)
            post = 0 if m in ("현수식", "편지식", "문형식", "복합식") else 2 if m in ("부착식", "가로등 병설식") else 1
            data["ps"].append([*p, k, post])
    tashu = os.path.join(raw, "tashu_stations.json")
    if not os.path.exists(tashu) and opt("15137219"):
        tashu_stations(opt("15137219"), tashu)
    if os.path.exists(tashu):
        # 대여이력(15137219)에서 뽑은 대여소. 마지막 값은 석 달 대여와 반납 횟수.
        for sid, (name, lat, lon, n) in sorted(json.load(open(tashu, encoding="utf-8")).items()):
            p = pt({"위도": lat, "경도": lon})
            if p:
                data["pu"].append([*p, min(9, max(1, round(math.log10(n + 1) * 2)))])
    if opt("15109854"):
        seen = Grid([])
        for r in rows(opt("15109854")):
            if r.get("주차장구분") != "공영" and r.get("주차장유형") not in ("노외", "노상"):
                continue
            p = pt(r)
            if p and not seen.near(*p, 30):
                seen.add(p)
                data["pk"].append([*p, int(num(r.get("총 주차구획(면) 수")) or 0)])

    for t in tiles.values():
        for k in KEYS:
            t.pop(k, None)
    counts = {}
    for k, pts in data.items():
        counts[k] = len(pts)
        for p in pts:
            key = f"{math.floor(p[0] / TILE)}_{math.floor(p[1] / TILE)}"
            tiles.setdefault(key, {}).setdefault(k, []).append(p)
    h = hashlib.sha256()
    for key in sorted(tiles, key=lambda s: tuple(map(int, s.split("_")))):
        text = json.dumps(tiles[key], ensure_ascii=False, separators=(",", ":"))
        open(os.path.join(out, key + ".json"), "w", encoding="utf-8").write(text)
        h.update(key.encode() + text.encode())
    index["keys"] = sorted(tiles, key=lambda s: tuple(map(int, s.split("_"))))
    index["version"] = h.hexdigest()[:16]
    index["counts"].update(counts)
    index["source"]["daejeonOpenData"] = {
        "pt": "15110072 가로수 현황 2022-12-01", "pl": "15110054 가로등 현황 2022-12-01",
        "pg": "15077621 신호등 설치 현황 2021-03-03", "px": "15111036 횡단보도 위치현황 2020-12-31",
        "pb": "15081730 시내버스 기반정보 2025-04-24", "pc": "15110455 무인교통단속카메라 현황 2022-12-15",
        "ph": "15097779 소화전 위치", "ps": "15110451 도로표지판 현황", "pu": "15137219 타슈 대여이력(2026-08~10 대여소 좌표)",
        "pk": "15109854 주차장 정보(공영, 노외, 노상)",
        "url": "https://www.data.go.kr/data/<번호>/fileData.do", "license": "이용허락범위 제한 없음"}
    json.dump(index, open(os.path.join(out, "index.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(counts, len(tiles), "tiles")


if __name__ == "__main__":
    main()
