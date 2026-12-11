"""먼 도로(koreaworld overview 방식): 아직 불러오지 않은 타일 자리가 비어 보이지 않게 큰길 중심선을 짧은 선분으로 줄여 담는다.

content/daejeon/overview-roads.bin (리틀 엔디언)
  머리 16바이트: "DJOR", u32 개수, f32 x0, f32 z0
  선분마다 10바이트: u16 x1, z1, x2, z2 (원점에서 1 m 단위), u8 폭 (0.25 m 단위), u8 등급 (0 tertiary, 1 secondary, 2 primary, 3 motorway)
고속도로, 간선, 보조간선 전부와 폭 7 m 넘는 tertiary만 넣는다. 4 m 오차로 단순화하고 선분은 120 m 이하로 자른다.
다리(bridgeEnds)는 양 끝을 잇는 선분 하나로 둬 물 위에 걸치게 한다. 다리 자체 모델은 daejeon-roads.js 몫.

Usage: python3 tools/build_daejeon_overview_roads.py [content/daejeon]
"""
import glob, json, math, os, struct, sys

D = sys.argv[1] if len(sys.argv) > 1 else 'content/daejeon'
WIDTHS = {'motorway': 12, 'primary': 10, 'secondary': 8, 'tertiary': 6}
RANK = {'tertiary': 0, 'secondary': 1, 'primary': 2, 'motorway': 3}


def simplify(p, eps):
    if len(p) < 3:
        return p
    (ax, az), (bx, bz) = p[0], p[-1]
    dx, dz = bx - ax, bz - az
    l = math.hypot(dx, dz) or 1e-9
    best, bi = -1, 0
    for i in range(1, len(p) - 1):
        d = abs((p[i][0] - ax) * dz - (p[i][1] - az) * dx) / l
        if d > best:
            best, bi = d, i
    if best <= eps:
        return [p[0], p[-1]]
    return simplify(p[:bi + 1], eps)[:-1] + simplify(p[bi:], eps)


segs, seen = [], set()
for f in sorted(glob.glob(os.path.join(D, 'tiles', '*.json'))):
    for r in json.load(open(f)).get('r', []):
        t = r['t']
        if t not in RANK or r['id'] in seen:
            continue
        seen.add(r['id'])
        w = r.get('tags', {}).get('width')
        w = min(28, max(2.8, w if isinstance(w, (int, float)) and w > 0 else WIDTHS[t]))
        if t == 'tertiary' and w < 7:
            continue
        p = r['bridgeEnds'] if r.get('bridgeEnds') else simplify(r['p'], 4)
        for (ax, az), (bx, bz) in zip(p, p[1:]):
            l = math.hypot(bx - ax, bz - az)
            if l < .5:
                continue
            n = 1 if r.get('bridgeEnds') else max(1, math.ceil(l / 120))
            for k in range(n):
                segs.append((ax + (bx - ax) * k / n, az + (bz - az) * k / n,
                             ax + (bx - ax) * (k + 1) / n, az + (bz - az) * (k + 1) / n, w, RANK[t]))
x0 = min(min(s[0], s[2]) for s in segs) - 1
z0 = min(min(s[1], s[3]) for s in segs) - 1
q = lambda v, o: min(65535, max(0, round(v - o)))
out = bytearray(b'DJOR' + struct.pack('<Iff', len(segs), x0, z0))
for ax, az, bx, bz, w, rk in segs:
    out += struct.pack('<HHHHBB', q(ax, x0), q(az, z0), q(bx, x0), q(bz, z0), min(255, round(w * 4)), rk)
open(os.path.join(D, 'overview-roads.bin'), 'wb').write(bytes(out))
print(len(segs), 'segments', len(out), 'bytes')
