#!/usr/bin/env python3
"""Match KoreaWorld tile road centerlines to named OSM arterials.

Input: data/raw/daejeon-major-roads.json (Overpass: motorway..tertiary ways with
tags + geometry inside the Daejeon tile bounds). Output:
content/daejeon/corridor-roads.json  {road id: [corridor, lanes, flags]}.
Corridor cross-section specs (median, trees, lamps, BRT) live by hand in
content/daejeon/corridors.json and are keyed by the same corridor name.
"""
import json, math, glob, os, collections, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KX = 111320 * math.cos(math.radians(36.37)); KY = 110574
def game(lon, lat): return ((lon - 127.361) * KX, -(lat - 36.37) * KY)

raw = json.load(open(os.path.join(ROOT, 'data/raw/daejeon-major-roads.json')))['elements']
specs = json.load(open(os.path.join(ROOT, 'content/daejeon/corridors.json')))['corridors']
CELL = 50
segs = collections.defaultdict(list)
for w in raw:
    t = w.get('tags', {}); name = t.get('name')
    if not name: continue
    key = name if name in specs else None
    if not key:
        for k, s in specs.items():
            if name in s.get('alias', []): key = k
    if not key: continue
    pts = [game(p['lon'], p['lat']) for p in w['geometry']]
    lanes = int(t['lanes']) if t.get('lanes', '').isdigit() else 0
    flags = (1 if t.get('bridge') else 0) | (2 if t.get('tunnel') else 0) | (4 if t.get('oneway') == 'yes' else 0)
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0]-a[0], b[1]-a[1])
        if L < .1: continue
        s = (a, b, (b[0]-a[0])/L, (b[1]-a[1])/L, L, key, lanes, flags, int(t.get('layer', '0') or 0) if t.get('layer','0').lstrip('-').isdigit() else 0)
        x0, x1 = sorted((a[0], b[0])); z0, z1 = sorted((a[1], b[1]))
        for cx in range(int(x0//CELL)-1, int(x1//CELL)+2):
            for cz in range(int(z0//CELL)-1, int(z1//CELL)+2):
                segs[(cx, cz)].append(s)

def near(x, z, dx, dz, reach):
    best = {}
    for s in segs.get((int(x//CELL), int(z//CELL)), []):
        a, b, ux, uz, L, key, lanes, flags, layer = s
        if abs(ux*dx + uz*dz) < .85: continue
        t = max(0, min(L, (x-a[0])*ux + (z-a[1])*uz))
        d = math.hypot(a[0]+ux*t-x, a[1]+uz*t-z)
        if d > reach: continue
        side = 1 if (x-a[0])*uz - (z-a[1])*ux > 0 else -1
        k = (key, side, ux*dx+uz*dz > 0)
        if k not in best or d < best[k][0]: best[k] = (d, lanes, flags, layer)
    return best

out = {}; stats = collections.Counter()
for f in sorted(glob.glob(os.path.join(ROOT, 'content/daejeon/tiles/*.json'))):
    for r in json.load(open(f)).get('r', []):
        if r['t'] == 'residential': continue
        p = r['p']; L = 0; votes = collections.Counter(); lane = collections.defaultdict(list); fl = collections.Counter(); n = 0
        width = r.get('tags', {}).get('width', 8)
        for a, b in zip(p, p[1:]):
            seg = math.hypot(b[0]-a[0], b[1]-a[1])
            if seg < .5: continue
            dx, dz = (b[0]-a[0])/seg, (b[1]-a[1])/seg
            for k in range(max(1, int(seg // 12))):
                t = (k + .5) / max(1, int(seg // 12))
                x, z = a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t; n += 1
                hit = near(x, z, dx, dz, width/2 + 14)
                names = collections.defaultdict(list)
                for (key, side, same), v in hit.items(): names[key].append(v)
                for key, vs in names.items():
                    votes[key] += 1
                    # A dual carriageway shows up as two oneway ways, one on each side.
                    lane[key].append(sum(v[1] for v in vs) if len(vs) > 1 else (vs[0][1] * (1 if vs[0][2] & 4 else 1)))
                    for v in vs: fl[(key, v[2] & 3, v[3])] += 1
        if not votes: continue
        key, c = votes.most_common(1)[0]
        if c < max(1, n * .6): stats['weak'] += 1; continue
        ls = sorted(x for x in lane[key] if x)
        lanes = ls[len(ls)//2] if ls else 0
        f2 = collections.Counter({k[1]: v for k, v in fl.items() if k[0] == key})
        bridge_tunnel = max(f2, key=f2.get) if f2 else 0
        row = [key, lanes, bridge_tunnel]
        # 구간 덮어쓰기: 같은 노선의 관찰 지점 가운데 가장 가까운 것이 sections면 그 번호를 붙인다.
        sp = specs[key]
        secs = [(sec['at'], i) for i, sec in enumerate(sp.get('sections', []))]
        anchors = [(e['at'], None) for e in sp.get('evidence', [])
                   if all((e['at'][0]-a[0])**2 + (e['at'][1]-a[1])**2 > 900 for a, _ in secs)] + secs
        if anchors:
            # 도로 조각을 20m마다 보고 가장 많이 가까웠던 관찰 지점을 고른다(긴 조각이 중간점 하나로 정해지지 않게).
            pick = collections.Counter()
            for a, b in zip(p, p[1:]):
                seg = math.hypot(b[0]-a[0], b[1]-a[1])
                for k in range(max(1, int(seg // 20))):
                    t = (k + .5) / max(1, int(seg // 20)); x, z = a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t
                    pick[min(anchors, key=lambda q: (q[0][0]-x)**2 + (q[0][1]-z)**2)[1]] += seg / max(1, int(seg // 20))
            idx = pick.most_common(1)[0][0]
            if idx is not None: row.append(idx)
        out[r['id']] = row
        stats[key] += 1
json.dump({'schema': 1, 'source': 'OpenStreetMap contributors (ODbL), Overpass ' + os.path.basename('daejeon-major-roads.json'),
           'roads': out}, open(os.path.join(ROOT, 'content/daejeon/corridor-roads.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
for k, v in stats.most_common(): print(k, v)
