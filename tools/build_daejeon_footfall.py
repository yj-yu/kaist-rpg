"""Hourly footfall for Daejeon street life from Daejeon Transit Corporation per-station boardings.

자료: 대전교통공사_시간대별 승하차인원 (공공데이터포털 15060591, 공공누리 제1유형), 역마다 날짜별 03~03시 승차, 하차 인원.
대전 전체 유동인구 원자료는 공개된 것이 없어서, 1호선 22개 역의 평일, 주말 시간대별 평균 승하차 합을
보행자 수의 시간 변화와 역 주변 붐빔의 근거로 쓴다(동네별 차이는 게임에서 상가 밀도, 정류장, 토지 용도로 정한다).

Usage: python3 tools/build_daejeon_footfall.py <csv(cp949)> [content/daejeon/life/footfall.json]
"""
import csv, datetime, io, json, math, sys, collections

STATIONS = [
    (127.45869, 36.31699, "판암"), (127.44895, 36.31958, "신흥"), (127.44289, 36.32941, "대동"),
    (127.43336, 36.33135, "대전역"), (127.4259, 36.32859, "중앙로"), (127.41956, 36.32478, "중구청"),
    (127.41251, 36.32238, "서대전네거리"), (127.40506, 36.3284, "오룡"), (127.39326, 36.3382, "용문"),
    (127.38466, 36.34595, "탄방"), (127.38658, 36.35144, "시청"), (127.38161, 36.3576, "정부청사"),
    (127.37278, 36.35765, "갈마"), (127.36446, 36.35834, "월평"), (127.35455, 36.35455, "갑천"),
    (127.34164, 36.3537, "유성온천"), (127.33071, 36.35663, "구암"), (127.32149, 36.35941, "현충원"),
    (127.3179, 36.36683, "월드컵경기장"), (127.31789, 36.37411, "노은"), (127.31953, 36.38411, "지족"),
    (127.3148, 36.39194, "반석"),
]
KX = 111320 * math.cos(math.radians(36.37))
src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else "content/daejeon/life/footfall.json"
raw = open(src, "rb").read()
text = raw.decode("cp949", errors="replace") if not raw.startswith(b"\xef\xbb\xbf") else raw.decode("utf-8-sig")
rows = list(csv.reader(io.StringIO(text)))
head = rows[0]
cols = [i for i, h in enumerate(head) if h.endswith("시") and "-" in h]
hours = [int(head[i].split("-")[0]) for i in cols]
sums = collections.defaultdict(lambda: [[0.0] * 24, [0.0] * 24])
days = collections.defaultdict(set)
dates = set()
for r in rows[1:]:
    if len(r) < len(head):
        continue
    d = datetime.date.fromisoformat(r[0])
    we = 1 if d.weekday() >= 5 else 0
    name = r[2].strip()
    dates.add(d)
    days[(name, we)].add(d)
    for i, h in zip(cols, hours):
        sums[name][we][h] += float(r[i] or 0)
stations = []
for lon, lat, name in STATIONS:
    key = next((k for k in sums if k.replace(" ", "") == name or name in k or k in name), None)
    if not key:
        print("no data for", name)
        continue
    wd = [round(v / max(1, len(days[(key, 0)]))) for v in sums[key][0]]
    we = [round(v / max(1, len(days[(key, 1)]))) for v in sums[key][1]]
    stations.append({"ko": name, "x": round((lon - 127.361) * KX, 1), "z": round((36.37 - lat) * 110574, 1), "wd": wd, "we": we})
tot_wd = [sum(s["wd"][h] for s in stations) for h in range(24)]
tot_we = [sum(s["we"][h] for s in stations) for h in range(24)]
peak = max(max(tot_wd), max(tot_we))
data = {
    "source": "대전교통공사 시간대별 승하차인원 (data.go.kr 15060591, KOGL Type 1)",
    "period": [min(dates).isoformat(), max(dates).isoformat()],
    "note": "wd/we = mean boardings+alightings per hour (index = hour of day) on weekdays/weekends",
    "curve": {"wd": [round(v / peak, 3) for v in tot_wd], "we": [round(v / peak, 3) for v in tot_we]},
    "stations": stations,
}
json.dump(data, open(out, "w"), ensure_ascii=False, separators=(",", ":"))
print(len(stations), "stations", data["period"], "peak hour wd", tot_wd.index(max(tot_wd)), "daily wd", sum(tot_wd))
