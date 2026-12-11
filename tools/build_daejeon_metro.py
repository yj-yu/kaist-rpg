#!/usr/bin/env python3
"""대전 도시철도 1호선 시각표와 시간대별 승하차를 게임용 한 파일로 굽는다.

입력(공공데이터포털, 로그인 없이 파일 내려받기, 키 불필요):
  - 대전교통공사_열차시각표 (15000960): zip 안 CSV 4개(평일/휴일 x 상선/하선), cp949.
    행 = 역(상선은 반석 -> 판암), 열 = 열차번호, 칸 = HH:MM(그 역에 서는 시각). 빈칸은 그 역을 지나지 않음.
  - 대전교통공사_시간대별 승하차인원 (15060591): 날짜, 역번호, 역명, 승차/하차, 03-04시 ... 02-03시.

출력 content/daejeon/metro.json:
  { st: [[한글, 영어], ...] 반석 -> 판암 순서,
    tt: { w: {up: [...], dn: [...]}, h: {...} }   w 평일, h 휴일(토, 일, 공휴일)
        열차 하나 = [첫 역 번호, 첫 시각(자정부터 분), 다음 역까지 분 차이, ...]  (up 은 반석 -> 판암, dn 은 판암 -> 반석, 역 번호는 st 기준)
    pax: { w: [[24시간 승하차 합 평균] x 역], h: [...] }  0시부터 23시, 하루 평균 명
    src: 출처 }
사용: python3 tools/build_daejeon_metro.py [원본 폴더]  (기본 /mnt/project-files/publicdata/raw)
"""
import csv, datetime, glob, io, json, os, sys, zipfile

RAW = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/publicdata/raw"
OUT = os.path.join(os.path.dirname(__file__), "..", "content", "daejeon", "metro.json")

STATIONS = [("반석", "Banseok"), ("지족", "Jijok"), ("노은", "Noeun"), ("월드컵경기장", "World Cup Stadium"), ("현충원", "National Cemetery"),
            ("구암", "Guam"), ("유성온천", "Yuseong Spa"), ("갑천", "Gapcheon"), ("월평", "Wolpyeong"), ("갈마", "Galma"),
            ("정부청사", "Government Complex"), ("시청", "City Hall"), ("탄방", "Tanbang"), ("용문", "Yongmun"), ("오룡", "Oryong"),
            ("서대전네거리", "Seodaejeon Negeori"), ("중구청", "Jung-gu Office"), ("중앙로", "Jungang-ro"), ("대전역", "Daejeon Station"),
            ("대동", "Daedong"), ("신흥", "Sinheung"), ("판암", "Panam")]
IDX = {k: i for i, (k, _) in enumerate(STATIONS)}


def norm(n):
    n = n.strip().replace(" ", "")
    if n.endswith("역") and n != "대전역":
        n = n[:-1]
    return {"대전": "대전역", "서대전": "서대전네거리", "월드컵": "월드컵경기장", "정부대전청사": "정부청사"}.get(n, n)


def timetable_files():
    z = os.path.join(RAW, "15000960_1.zip")
    if os.path.exists(z):
        with zipfile.ZipFile(z) as zf:
            for info in zf.infolist():
                name = info.filename
                if not (info.flag_bits & 0x800):  # 이름이 cp437로 읽힌 경우
                    try: name = name.encode("cp437").decode("cp949")
                    except Exception: pass
                if name.lower().endswith(".csv"):
                    yield name, zf.read(info).decode("cp949")
    else:
        for p in glob.glob(os.path.join(RAW, "subway_timetable", "*.csv")):
            yield os.path.basename(p), open(p, encoding="cp949").read()


def build_tt():
    tt = {"w": {}, "h": {}}
    for name, text in timetable_files():
        day = "w" if "평일" in name else "h" if "휴일" in name else None
        dr = "up" if "상선" in name else "dn" if "하선" in name else None
        if not day or not dr:
            continue
        rows = list(csv.reader(io.StringIO(text)))
        order = [IDX[norm(r[0])] for r in rows[1:]]
        trains = []
        for c in range(1, len(rows[0])):
            stops = []
            for r, si in zip(rows[1:], order):
                v = (r[c] if c < len(r) else "").strip()
                if v:
                    h, m = v.split(":")[:2]
                    stops.append((si, int(h) * 60 + int(m)))
            if len(stops) < 2:
                continue
            # 자정 넘김: 앞 시각보다 작으면 하루를 더한다.
            fixed, prev = [], -1
            for si, t in stops:
                while t < prev: t += 1440
                fixed.append((si, t)); prev = t
            # 역 번호가 방향대로 연속인지 확인(중간 빈칸은 통과가 아니라 출발 전, 도착 후만 있어야 한다).
            step = 1 if dr == "up" else -1
            assert all(b[0] - a[0] == step for a, b in zip(fixed, fixed[1:])), (name, rows[0][c])
            trains.append([fixed[0][0], fixed[0][1]] + [b[1] - a[1] for a, b in zip(fixed, fixed[1:])])
        trains.sort(key=lambda t: t[1])
        tt[day][dr] = trains
    for day in ("w", "h"):
        for dr in ("up", "dn"):
            assert tt[day].get(dr), ("시각표 없음", day, dr)
    return tt


def build_pax():
    p = os.path.join(RAW, "15060591_1.csv")
    raw = open(p, "rb").read()
    try: text = raw.decode("utf-8-sig")
    except UnicodeDecodeError: text = raw.decode("cp949")
    rows = list(csv.reader(io.StringIO(text)))
    head = rows[0]
    hours = [int(h[:2]) for h in head[4:]]
    sums = {"w": [[0] * 24 for _ in STATIONS], "h": [[0] * 24 for _ in STATIONS]}
    days = {"w": set(), "h": set()}
    for r in rows[1:]:
        try:
            d = datetime.date.fromisoformat(r[0])
        except ValueError:
            continue
        si = IDX.get(norm(r[2]))
        if si is None:
            continue
        k = "h" if d.weekday() >= 5 else "w"  # 공휴일 목록은 자료에 없어 주말만 휴일로 센다.
        days[k].add(d)
        for h, v in zip(hours, r[4:]):
            try: sums[k][si][h] += int(float(v or 0))
            except ValueError: pass
    return {k: [[round(v / max(1, len(days[k]))) for v in st] for st in sums[k]] for k in sums}, {k: len(v) for k, v in days.items()}


def main():
    tt = build_tt()
    pax, ndays = build_pax()
    out = {
        "st": [list(s) for s in STATIONS],
        "tt": tt,
        "pax": pax,
        "src": {
            "timetable": "대전교통공사_열차시각표 (data.go.kr 15000960, 2025-08-31 기준)",
            "pax": f"대전교통공사_시간대별 승하차인원 (data.go.kr 15060591, 평일 {ndays['w']}일, 주말 {ndays['h']}일 평균)",
        },
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    n = {d: {k: len(v) for k, v in tt[d].items()} for d in tt}
    print("trains", n, "bytes", os.path.getsize(OUT))


if __name__ == "__main__":
    main()
