"""Far skyline of Daejeon (koreaworld overview 방식): 높이 15 m 넘는 건물을 돌린 상자 하나씩으로 줄여 한 파일에 담는다.

content/daejeon/overview.bin (리틀 엔디언)
  머리 16바이트: "DJOV", u32 개수, f32 x0, f32 z0 (좌표 원점)
  건물마다 12바이트: u16 x, u16 z (원점에서 1 m 단위, 대전 전체 약 37 km를 담음), u8 길이, u8 폭 (0.5 m 단위, 최대 127 m),
                     u8 각도 (0~180도를 0~255로), u8 높이 (1 m 단위), u8 유형(0 아파트, 1 사무, 2 기타),
                     u8 지붕색 r g b (항공사진 표본 content/daejeon/roofs, 없으면 0 0 0)
가까운 타일이 들어오면 게임은 그 자리의 상자를 숨긴다(daejeon-overview.js).

Usage: python3 tools/build_daejeon_overview.py [content/daejeon]
"""
import glob, json, math, os, struct, sys

D = sys.argv[1] if len(sys.argv) > 1 else 'content/daejeon'
MIN_H = 15
roofs = {}
for f in glob.glob(os.path.join(D, 'roofs', '*.json')):
    if f.endswith('index.json'):
        continue
    roofs.update(json.load(open(f))['r'])
rows = []
for f in sorted(glob.glob(os.path.join(D, 'tiles', '*.json'))):
    for b in json.load(open(f))['b']:
        if b['h'] < MIN_H:
            continue
        p = b['p']
        best = None
        for i in range(len(p)):
            (x, z), (ex, ez) = p[i], p[(i + 1) % len(p)]
            l = math.hypot(ex - x, ez - z)
            if l > 0 and (not best or l > best[0]):
                best = (l, (ex - x) / l, (ez - z) / l)
        _, ux, uz = best
        vx, vz = -uz, ux
        a = [x * ux + z * uz for x, z in p]
        c = [x * vx + z * vz for x, z in p]
        am, cm = (min(a) + max(a)) / 2, (min(c) + max(c)) / 2
        L, W = max(a) - min(a), max(c) - min(c)
        cx, cz = ux * am + vx * cm, uz * am + vz * cm
        ang = math.degrees(math.atan2(uz, ux)) % 180
        style = b.get('style')
        kind = 0 if style in ('tower', 'housing') else 1 if style in ('shop', 'civic') else 2
        rc = roofs.get(b['id'])
        rgb = tuple(int(ch, 16) * 17 for ch in rc) if rc else (0, 0, 0)
        rows.append((cx, cz, L, W, ang, b['h'], kind, rgb))
x0 = min(r[0] for r in rows) - 1
z0 = min(r[1] for r in rows) - 1
out = bytearray(b'DJOV' + struct.pack('<Iff', len(rows), x0, z0))
for cx, cz, L, W, ang, h, kind, rgb in rows:
    out += struct.pack('<HHBBBBB3B', min(65535, round(cx - x0)), min(65535, round(cz - z0)),
                       min(255, round(L * 2)), min(255, round(W * 2)), round(ang / 180 * 255) % 256,
                       min(255, round(h)), kind, *rgb)
open(os.path.join(D, 'overview.bin'), 'wb').write(bytes(out))
print(len(rows), 'buildings', len(out), 'bytes')
