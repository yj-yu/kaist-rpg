#!/usr/bin/env python3
"""대전 시내버스 노선(대전광역시 BIS 노선정보조회 API)을 타일 도로 위 경로로 만든다.

받기(키는 환경 변수로만): DATA_GO_KR_KEY=... python3 tools/build_daejeon_bus.py fetch RAWDIR
만들기:                    python3 tools/build_daejeon_bus.py build RAWDIR [content/daejeon]

원본: 공공데이터포털 15157896 대전광역시_노선정보조회(이용허락범위 제한 없음)
  getRouteInfoAll      노선 기본정보(번호, 종류, 배차 간격, 첫차, 막차, 운행 시간)
  getStaionByRouteAll  노선별 경유 정류소 순서와 좌표, 한글, 영문 이름
경로: 이웃한 두 정류소 사이를 타일 도로 그물(모든 tiles/*.json 도로 선, 끝점 1 m 안은 한 점)에서
      가장 짧은 길로 잇는다. 길이 없거나 직선보다 3배 넘게 돌면 그 구간은 직선(지하차도, 자료 빈틈).
출력: content/daejeon/bus/routes.json
  {"version", "stops": [[x, z, "이름", "영문"]], "routes": [{"no", "tp", "iv"(배차 분), "s"(첫차 분), "e"(막차 분),
    "p": [x0, z0, dx, dz, ...](0.1 m 정수, 첫 점 뒤는 차이), "st": [[정류소 번호, 경로 거리 m]]}]}
"""
import json, math, os, sys, time, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from collections import defaultdict

KX = 111320 * math.cos(math.radians(36.37))
OPS = ("getRouteInfoAll", "getStaionByRouteAll")


def project(lon, lat):
    return (lon - 127.361) * KX, (36.37 - lat) * 110574


def fetch(raw):
    key = os.environ["DATA_GO_KR_KEY"]
    os.makedirs(raw, exist_ok=True)

    def page(op, n):
        q = urllib.parse.urlencode({"serviceKey": key, "reqPage": n})
        for i in range(6):
            try:
                root = ET.fromstring(urllib.request.urlopen(f"https://apis.data.go.kr/6300000/busRouteInfo/{op}?{q}", timeout=60).read())
                pages = int(root.find("msgHeader").findtext("itemPageCnt") or 0)
                return pages, [{c.tag: (c.text or "").strip() for c in it} for it in root.iter("itemList")]
            except Exception as e:  # noqa: BLE001
                err = e
                time.sleep(3 + 4 * i)
        raise err
    for op in OPS:
        pages, rows = page(op, 1)
        for n in range(2, pages + 1):
            rows += page(op, n)[1]
        json.dump(rows, open(os.path.join(raw, op + ".json"), "w"), ensure_ascii=False)
        print(op, len(rows))


def minutes(hhmm):
    t = (hhmm or "").strip()
    return int(t[:2]) * 60 + int(t[2:4]) if len(t) == 4 and t.isdigit() else None


def simplify(pts, tol=2.0):
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        ax, az = pts[a]; bx, bz = pts[b]
        dx, dz = bx - ax, bz - az
        L = math.hypot(dx, dz) or 1e-9
        best, bi = 0, -1
        for i in range(a + 1, b):
            d = abs((pts[i][0] - ax) * dz - (pts[i][1] - az) * dx) / L
            if d > best:
                best, bi = d, i
        if best > tol:
            keep[bi] = True
            stack += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]


def build(raw, city):
    import networkx as nx
    routes = json.load(open(os.path.join(raw, "getRouteInfoAll.json")))
    stops = json.load(open(os.path.join(raw, "getStaionByRouteAll.json")))
    index = json.load(open(os.path.join(city, "index.json")))
    counts = defaultdict(int)
    # 타일 도로 조각은 교차점에서 꼭짓점을 나누지 않고, 타일 경계와 갈래에서 몇 m 벌어져 있다.
    # 끊긴 끝점을 8 m 안의 다른 도로에 잇는 짧은 선을 더하고, 전체를 교차점에서 나눈(noding) 뒤 그물을 만든다.
    from shapely import STRtree, unary_union
    from shapely.geometry import LineString, Point
    from shapely.ops import nearest_points
    # 버스는 바깥 차로로 다닌다. 차로 중심까지 거리 = 도로 반폭 - 1.75 m (daejeon-street-kit.js 기본 폭과 같게).
    WIDTHS = {"motorway": 12, "primary": 10, "secondary": 8, "tertiary": 6, "residential": 4.5}
    lines, slow, widths = [], [], []
    for key in index["keys"]:
        for r in json.load(open(os.path.join(city, "tiles", key + ".json")))["r"]:
            if r["t"] in ("footway", "path", "steps", "cycleway", "pedestrian", "track") or len(r["p"]) < 2:
                continue
            lines.append(LineString(r["p"]))
            slow.append(r["t"] in ("service", "residential", "living_street", "unclassified"))
            w = (r.get("tags") or {}).get("width")
            widths.append(min(28, max(2.8, w if isinstance(w, (int, float)) and w > 0 else WIDTHS.get(r["t"], 4.5))))
    tree = STRtree(lines)
    links = []
    for i, ln in enumerate(lines):
        for end in (Point(ln.coords[0]), Point(ln.coords[-1])):
            best, bd = None, 8.0
            for j in tree.query(end, predicate="dwithin", distance=8.0):
                if j == i:
                    continue
                d = lines[j].distance(end)
                if d < bd:
                    best, bd = j, d
            if best is not None and bd > .05:
                q = nearest_points(end, lines[best])[1]
                links.append(LineString([end, q]))
    noded = unary_union(lines + links)
    slow_tree = STRtree([ln for ln, s in zip(lines, slow) if s])
    slow_lines = [ln for ln, s in zip(lines, slow) if s]
    G = nx.Graph()
    snap = lambda p: (round(p[0], 1), round(p[1], 1))
    for seg in getattr(noded, "geoms", [noded]):
        c = list(seg.coords)
        mid = seg.interpolate(.5, normalized=True)
        k = 1.3 if any(slow_lines[j].distance(mid) < .5 for j in slow_tree.query(mid, predicate="dwithin", distance=.5)) else 1.0
        for a, b in zip(c, c[1:]):
            # 정류소를 가까운 꼭짓점에 붙일 수 있게 긴 변은 25 m 안으로 나눈다.
            n = max(1, math.ceil(math.dist(a, b) / 25))
            seq = [(a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n) for t in range(n + 1)]
            for p0, p1 in zip(seq, seq[1:]):
                u, v = snap(p0), snap(p1)
                if u != v:
                    G.add_edge(u, v, weight=math.dist(p0, p1) * k)
    counts["graphNodes"] = G.number_of_nodes()
    comps = sorted(nx.connected_components(G), key=len, reverse=True)
    counts["components"] = len(comps)
    counts["mainComponent"] = len(comps[0])
    # 정류소는 큰 그물(1,000 점 넘는 덩어리)에만 붙인다. 주차장 안 길 같은 섬에 붙으면 길을 못 찾는다.
    G = G.subgraph(set().union(*[c for c in comps if len(c) > 1000])).copy()
    nodes = list(G.nodes)
    cell = defaultdict(list)
    for n in nodes:
        cell[n[0] // 50, n[1] // 50].append(n)

    def nearest(p):
        best, bd = None, 60.0
        cx, cz = int(p[0] // 50), int(p[1] // 50)
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                for n in cell.get((cx + i, cz + j), ()):
                    d = math.dist(n, p)
                    if d < bd:
                        best, bd = n, d
        return best

    by_route = defaultdict(list)
    for s in stops:
        by_route[s["ROUTE_CD"]].append(s)
    stop_ids, stop_list = {}, []
    out = []
    for r in routes:
        seq = sorted(by_route.get(r["ROUTE_CD"], []), key=lambda s: int(s["BUSSTOP_SEQ"]))
        pts, st = [], []
        prev = None
        for s in seq:
            try:
                p = project(float(s["GPS_LONG"]), float(s["GPS_LATI"]))
            except ValueError:
                continue
            sid = s["BUS_NODE_ID"]
            if sid not in stop_ids:
                stop_ids[sid] = len(stop_list)
                stop_list.append([round(p[0], 1), round(p[1], 1), s["BUSSTOP_NM"][:20], (s.get("BUSSTOP_ENG_NM") or "")[:40]])
            if prev is not None:
                a, b = nearest(prev), nearest(p)
                path = None
                if a and b:
                    try:
                        length, path = nx.single_source_dijkstra(G, a, b, cutoff=3 * math.dist(prev, p) + 300, weight="weight")
                    except (nx.NetworkXNoPath, nx.NodeNotFound):
                        path = None
                if path and len(path) > 1:
                    counts["routed"] += 1
                    pts.extend(path[1:] if pts and tuple(pts[-1]) == path[0] else path)
                else:
                    counts["straight"] += 1
                    counts["straightNoNode" if not (a and b) else "straightFar" if math.dist(prev, p) > 1500 else "straightNoPath"] += 1
                    pts.append((round(p[0]), round(p[1])))
            else:
                pts.append(nearest(p) or (round(p[0]), round(p[1])))
            prev = p
            st.append([stop_ids[sid], len(pts) - 1])
        if len(pts) < 2:
            continue
        # 정류소 자리를 경로 거리로 바꾼다.
        dist = [0.0]
        for a, b in zip(pts, pts[1:]):
            dist.append(dist[-1] + math.dist(a, b))
        stops_at = [[sid, round(dist[i])] for sid, i in st]
        simple = simplify([tuple(p) for p in pts])
        flat, last = [], (0, 0)
        for i, (x, z) in enumerate(simple):
            X, Z = round(x * 10), round(z * 10)
            flat += [X, Z] if i == 0 else [X - last[0], Z - last[1]]
            last = (X, Z)
        lane = []
        for a, b in zip(simple, simple[1:]):
            mid = Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            best, bd = 4.5, 6.0
            for j in tree.query(mid, predicate="dwithin", distance=6.0):
                d = lines[j].distance(mid)
                if d < bd:
                    best, bd = widths[j], d
            lane.append(round(10 * max(1.9, min(12, best / 2 - 1.75))))
        out.append({"no": r["ROUTE_NO"], "o": lane, "tp": int(r["ROUTE_TP"] or 0), "iv": int(r["ALLO_INTERVAL"] or 20),
                    "s": minutes(r["ORIGIN_START"]) or 360, "e": minutes(r["ORIGIN_END"]) or 1350,
                    "len": round(dist[-1]), "p": flat, "st": stops_at})
    data = {"source": "대전광역시_노선정보조회 (data.go.kr 15157896), 이용허락범위 제한 없음",
            "tool": "tools/build_daejeon_bus.py", "stops": stop_list, "routes": out, "counts": dict(counts)}
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    import hashlib
    data["version"] = hashlib.sha256(text.encode()).hexdigest()[:12]
    os.makedirs(os.path.join(city, "bus"), exist_ok=True)
    json.dump(data, open(os.path.join(city, "bus", "routes.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(len(out), "routes", len(stop_list), "stops", dict(counts))


if __name__ == "__main__":
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if sys.argv[1] == "fetch":
        fetch(sys.argv[2])
    else:
        build(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else os.path.join(here, "content", "daejeon"))
