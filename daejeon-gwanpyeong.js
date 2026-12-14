/* 관평동, 대덕테크노밸리, 용산동, 전민동, 신탄진, 대덕산업단지 건물 수작업 모델.
   daejeon-models.js 공용 등록부에 얹는다(둔산은 daejeon-dunsan.js). 근거는
   docs/realism/gwanpyeong-buildings.md(네이버 거리뷰 panoId, 촬영일, 방위).
   외곽선(보행 충돌)은 지도 그대로 두고 그 위에 덩어리, 층, 창 리듬, 출입구, 옥상을 그린다. */
(function () {
  "use strict";

  /* ---------- 외곽선을 따라 그리는 도구 ---------- */
  function contains(x, z, ring) {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[j];
      if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) hit = !hit;
    }
    return hit;
  }
  /* 외곽선의 각 변마다 바깥이 -v가 되도록 놓은 지역 좌표틀. s는 0..len, 바깥에서 보아 왼쪽에서 오른쪽. */
  function faces(c, ring) {
    const out = [];
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i], [ex, ez] = ring[(i + 1) % ring.length];
      const len = Math.hypot(ex - x, ez - z);
      if (len < .5) continue;
      const a = Math.atan2(ez - z, ex - x), mx = (x + ex) / 2, mz = (z + ez) / 2;
      // -v 방향은 월드에서 (sin a, -cos a).
      const outward = !contains(mx + Math.sin(a) * .3, mz - Math.cos(a) * .3, ring);
      const f = outward ? c.frame(x, z, a) : c.frame(ex, ez, a + Math.PI);
      const nx = outward ? Math.sin(a) : -Math.sin(a), nz = outward ? -Math.cos(a) : Math.cos(a);
      out.push({f, len, mx, mz, nx, nz});
    }
    return out;
  }
  function signedArea(ring) {
    let s = 0;
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i], [ex, ez] = ring[(i + 1) % ring.length];
      s += x * ez - ex * z;
    }
    return s / 2;
  }
  /* 평지붕 다각형 덩어리: 벽, 지붕. y는 1층 바닥 기준. */
  function prism(c, ring, y0, y1, wall, roof) {
    for (const e of faces(c, ring)) e.f.quad([[0, y0, 0], [e.len, y0, 0], [e.len, y1, 0], [0, y1, 0]], wall, [0, 0, -1]);
    if (roof) flat(c, ring, y1, roof);
  }
  function flat(c, ring, y, color) {
    const T = window.THREE;
    const pts = signedArea(ring) > 0 ? ring : ring.slice().reverse();
    const f0 = c.frame(0, 0, 0);
    let tris = [];
    try { tris = T.ShapeUtils.triangulateShape(pts.map(([x, z]) => new T.Vector2(x, z)), []); } catch (e) { tris = []; }
    for (const [a, b, d] of tris) {
      const A = pts[a], B = pts[b], D = pts[d];
      // 위를 보게: (x,z) 평면 넓이가 양수인 차례로 넣는다(공용 box 윗면과 같은 차례).
      const s = (B[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (B[1] - A[1]);
      const tri = s > 0 ? [A, B, D] : [A, D, B];
      f0.quad(tri.map(([x, z]) => [x, y, z]), color, [0, 1, 0]);
    }
  }
  /* 원기둥(유리 원통 등). 중심 (x,z), 반지름 r. bands: [[y0,y1,색],...] 아래에서 위로. */
  function drum(c, x, z, r, bands, cap, seg = 28) {
    const f0 = c.frame(0, 0, 0);
    for (const [y0, y1, color] of bands) {
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2, am = (a0 + a1) / 2;
        const p0 = [x + Math.cos(a0) * r, z + Math.sin(a0) * r], p1 = [x + Math.cos(a1) * r, z + Math.sin(a1) * r];
        f0.quad([[p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [p1[0], y1, p1[1]], [p0[0], y1, p0[1]]], color, [Math.cos(am), 0, Math.sin(am)]);
      }
    }
    if (cap) {
      const top = bands[bands.length - 1][1];
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
        f0.quad([[x, top, z], [x + Math.cos(a0) * r, top, z + Math.sin(a0) * r], [x + Math.cos(a1) * r, top, z + Math.sin(a1) * r]], cap, [0, 1, 0]);
      }
    }
  }
  /* 원통 둘레의 세로 멀리언(얇은 판) */
  function mullions(c, x, z, r, y0, y1, n, color, w = .18) {
    const f0 = c.frame(0, 0, 0);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, cx = x + Math.cos(a) * (r + .06), cz = z + Math.sin(a) * (r + .06);
      const tx = -Math.sin(a) * w, tz = Math.cos(a) * w;
      f0.quad([[cx - tx, y0, cz - tz], [cx + tx, y0, cz + tz], [cx + tx, y1, cz + tz], [cx - tx, y1, cz - tz]], color, [Math.cos(a), 0, Math.sin(a)]);
    }
  }
  /* 면에서 튀어나온 세로 핀(옆면까지 있는 상자). side, plane, s는 공용 sides()와 같은 뜻. */
  function fin(f, side, plane, s0, s1, y0, y1, d, color) {
    if (side === "-v") f.box(s0, s1, y0, y1, plane - d, plane, color);
    else if (side === "+v") f.box(-s1, -s0, y0, y1, plane, plane + d, color);
    else if (side === "+u") f.box(plane, plane + d, y0, y1, s0, s1, color);
    else f.box(plane - d, plane, y0, y1, -s1, -s0, color);
  }
  /* 맞춤 사각형의 한 모서리를 둥글게 깎은 외곽선(월드 좌표). pick(x,z)가 가장 작은 모서리를 깎는다. */
  function roundedRing(c, r, R, pick, seg = 8) {
    const f = c.frame(r.cx, r.cz, r.a), W = r.w / 2, D = r.d / 2;
    const pts = [[-W, -D], [W, -D], [W, D], [-W, D]].map(([u, v]) => { const q = f.world(u, 0, v); return [q[0], q[2]]; });
    let k = 0;
    pts.forEach((q, i) => { if (pick(...q) < pick(...pts[k])) k = i; });
    const C = pts[k], A = pts[(k + 3) % 4], B = pts[(k + 1) % 4];
    const ua = [A[0] - C[0], A[1] - C[1]], ub = [B[0] - C[0], B[1] - C[1]];
    const la = Math.hypot(...ua), lb = Math.hypot(...ub);
    ua[0] /= la; ua[1] /= la; ub[0] /= lb; ub[1] /= lb;
    const o = [C[0] + (ua[0] + ub[0]) * R, C[1] + (ua[1] + ub[1]) * R];
    const arc = [];
    const a0 = Math.atan2(-ub[1], -ub[0]), a1 = Math.atan2(-ua[1], -ua[0]);
    let d = a1 - a0;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    for (let i = 0; i <= seg; i++) { const t = a0 + d * i / seg; arc.push([o[0] + Math.cos(t) * R, o[1] + Math.sin(t) * R]); }
    // A쪽 변 끝 -> 호 -> B쪽 변 시작 순서가 되도록 원래 차례에 끼운다.
    const ring = [];
    for (let i = 0; i < 4; i++) {
      if (i === k) {
        const first = [C[0] + ua[0] * R, C[1] + ua[1] * R];
        const pa = Math.hypot(arc[0][0] - first[0], arc[0][1] - first[1]) < 1e-3 ? arc : arc.slice().reverse();
        ring.push(...pa);
      } else ring.push(pts[i]);
    }
    return ring;
  }
  /* 이름 간판(공용 daejeon-landmark-signs.js). e는 faces()의 변, s는 변 위 위치, y는 1층 기준 높이. */
  function signOn(e, key, text, s, y, h, ink, bg, out = .3) {
    const S = window.KaistDaejeonSigns;
    if (!S) return;
    const [x, wy, z] = e.f.world(s, y, -out);
    S.add({key: "gw:" + key, x, z, y: wy, nx: e.nx, nz: e.nz, h, text, ink, bg});
  }
  /* rectSides()의 한 면(sd)에 붙이는 간판 */
  function signRect(f, sd, key, text, s, y, h, ink, bg, out = .3) {
    const S = window.KaistDaejeonSigns;
    if (!S) return;
    const loc = {"-v": [s, sd.plane - out], "+v": [-s, sd.plane + out], "+u": [sd.plane + out, s], "-u": [sd.plane - out, -s]}[sd.side];
    const [x, wy, z] = f.world(loc[0], y, loc[1]);
    S.add({key: "gw:" + key, x, z, y: wy, nx: sd.n[0], nz: sd.n[1], h, text, ink, bg});
  }
  const nearest = (p, pick) => p.reduce((m, q) => pick(q) < pick(m) ? q : m);
  const fitRect = p => window.KaistDaejeonModels.fit(p);
  /* 사각형 맞춤의 네 면에 월드 방향(바깥 법선)을 붙여 돌려준다. */
  function rectSides(f, r, u0, u1, v0, v1) {
    const cu = Math.cos(r.a), su = Math.sin(r.a);
    const n = {"-v": [su, -cu], "+v": [-su, cu], "+u": [cu, su], "-u": [-cu, -su]};
    return f.sides(u0, u1, v0, v1).map(s => Object.assign(s, {n: n[s.side]}));
  }
  /* 옥상 실외기, 환기 상자 */
  function roofUnits(f, u0, u1, v0, v1, y, count, seed) {
    let s = seed;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < count; i++) {
      const u = u0 + 3 + rnd() * (u1 - u0 - 6), v = v0 + 3 + rnd() * (v1 - v0 - 6), w = 1.4 + rnd() * 2.6, d = 1.2 + rnd() * 1.8;
      f.box(u - w / 2, u + w / 2, y, y + 1.1 + rnd() * 1.2, v - d / 2, v + d / 2, rnd() < .5 ? 0xb4b6b3 : 0x9ea19f);
    }
  }

  const models = {};

  /* --- 현대프리미엄아울렛 대전점(용산동, 2020). 지상 3층 큰 상자(연면적 약 12.9만 m2).
     밝은 회색 금속 판 벽에 판 이음, 짙은 숯색 틀의 유리 출입구 덩어리(위에 흰 상호 띠),
     남동 끝 짙은 남색 간판 덩어리 둘(영화관, 상호). 거리뷰 gw-outlet-a/b. */
  models["kr:74:253:39"] = {
    name: "현대프리미엄아울렛 대전점", en: "Hyundai Premium Outlets Daejeon", at: [36.42347, 127.39927], minHeight: 6, floors: 3, height: 22,
    build(c) {
      const panel = 0xdcddda, seam = 0xc4c6c3, coping = 0xeceeeb, plinth = 0x9fa19e, roof = 0x8f9391;
      const char = 0x4a4c52, glass = 0x7891a0, navy = 0x3a4c6a, white = 0xf2f2f0;
      const H = 21.5;
      prism(c, c.p, 0, H, panel, roof);
      const fs = faces(c, c.p);
      for (const e of fs) {
        e.f.panel("-v", 0, 0, e.len, 0, .7, .06, plinth);
        e.f.panel("-v", 0, 0, e.len, H - .9, H, .14, coping);
        for (let s = 6; s < e.len - 3; s += 6) e.f.panel("-v", 0, s - .12, s + .12, .7, H - .9, .05, seam);
        e.f.panel("-v", 0, 0, e.len, 8.6, 8.8, .05, seam);
        e.f.panel("-v", 0, 0, e.len, 15.2, 15.4, .05, seam);
      }
      // 긴 변: 가운데 유리 출입구, 짧은 거리 쪽 변: 출입구 + 남색 덩어리.
      const long = fs.filter(e => e.len > 60).sort((a, b) => b.len - a.len);
      long.forEach((e, i) => {
        const m = i === 0 ? e.len * .5 : e.len * .78, w = Math.min(34, e.len * .28);
        e.f.box(m - w / 2, m + w / 2, 0, 25.5, -3.5, .2, char, char);
        e.f.grid("-v", -3.5, m - w / 2 + 2.4, m + w / 2 - 2.4, .4, 21.4, Math.round(w / 3.2), 5, .94, .93, .04, glass);
        signOn(e, "outlet-" + i, "Hyundai premium outlets", m, 23.3, 1.5, "#ffffff", null, 3.6);
        e.f.box(m - w / 2 - 1.5, m + w / 2 + 1.5, 5.6, 6.1, -6.5, -3.5, char, char);
        if (i > 0 && e.len > 80) {
          // 가운데 남색 판 덩어리, 오른쪽 끝 더 높은 남색 간판 덩어리(영화관, 입점 상호)
          const n = e.len * .5, nw = Math.min(26, e.len * .2);
          e.f.box(n - nw / 2, n + nw / 2, 9.5, 27, -1.2, .2, navy, navy);
          const k = e.len * .13, kw = Math.min(28, e.len * .22);
          e.f.box(k - kw / 2, k + kw / 2, 6, 30, -1.6, .2, navy, navy);
          signOn(e, "megabox-" + i, "MEGABOX", k, 26.4, 2.2, "#ffffff", null, 1.7);
        }
      });
      const r = fitRect(c.p), f = c.frame(r.cx, r.cz, r.a);
      roofUnits(f, -r.w * .35, r.w * .35, -r.d * .3, r.d * .3, H, 26, 39);
      return 28;
    }
  };

  /* --- 호텔스카이파크 대전1호점(테크노중앙로 161, 100실). 크림색 석재 세로 핀 격자에 청색 유리,
     2층 높이 유리 저층부, 꼭대기 핀이 지붕 위로 솟는다. 동쪽 절반은 짙은 회색 석재 상자(위에 유리 띠).
     층수는 거리뷰(gw-skypark-a, -a-up)에서 센 값. */
  models["kr:74:253:22"] = {
    name: "호텔스카이파크 대전1호점", en: "Hotel Skypark Daejeon 1", at: [36.424779, 127.398152], minHeight: 6, floors: 11, height: 40,
    build(c) {
      const r = fitRect(c.p), f = c.frame(r.cx, r.cz, r.a), W = r.w / 2, D = r.d / 2;
      const cream = 0xe4ddcf, finColor = 0xf1ece2, glass = 0x7193c0, dark = 0x67635f, darkGlass = 0x4a5763, roof = 0x8f918e;
      // 호텔 탑은 서쪽 절반, 북쪽 쪽에 붙는다.
      const cu = Math.cos(r.a), su = Math.sin(r.a);
      const westU = cu > 0 ? -1 : 1;            // +u가 동쪽이면 서쪽은 -u
      const northV = cu > 0 ? -1 : 1;           // -v의 월드 방향 (su,-cu): cu>0이면 북쪽(-z)
      const tu0 = westU < 0 ? -W - .4 : W * .05, tu1 = westU < 0 ? -W * .05 : W + .4;
      const tv0 = northV < 0 ? -D - .4 : D * .05, tv1 = northV < 0 ? -D * .05 : D + .4;
      // 짙은 회색 상자
      f.box(-W, W, 0, 18.5, -D, D, dark, roof);
      for (const s of f.sides(-W, W, -D, D)) {
        f.panel(s.side, s.plane, s.s0, s.s1, 6.4, 6.65, .06, 0xd9d9d6);
        f.panel(s.side, s.plane, s.s0, s.s1, 18.1, 18.5, .1, 0x6a6c70);
      }
      f.box(-W + 3, W - 3, 18.5, 22, -D + 3, D - 3, darkGlass, roof);
      // 호텔 탑
      const lobby = 8.2, floor = 3.3, rows = 9, top = lobby + rows * floor;
      f.box(tu0, tu1, 0, top, tv0, tv1, cream, roof);
      for (const s of f.sides(tu0, tu1, tv0, tv1)) {
        const span = s.s1 - s.s0, cols = Math.max(3, Math.round(span / 2.7));
        f.grid(s.side, s.plane, s.s0, s.s1, .3, lobby - .4, cols, 2, .9, .92, .04, glass);
        f.grid(s.side, s.plane, s.s0, s.s1, lobby, top - .3, cols, rows, .8, .84, .04, glass);
        for (let i = 0; i <= cols; i++) {
          const x = s.s0 + span * i / cols;
          fin(f, s.side, s.plane, x - .24, x + .24, lobby - .3, top + 2.2, .55, finColor);
        }
        f.panel(s.side, s.plane, s.s0, s.s1, lobby - .5, lobby, .3, cream);
      }
      const ns = rectSides(f, r, tu0, tu1, tv0, tv1).reduce((m, q) => q.n[1] < m.n[1] ? q : m);
      signRect(f, ns, "skypark", "HOTEL SKYPARK", (ns.s0 + ns.s1) / 2 + (ns.s1 - ns.s0) * .2, lobby - .25, .8, "#e9e4d6", "#4a4640", .7);
      // 꼭대기 핀 사이 테두리
      f.box(tu0 + .6, tu1 - .6, top, top + 1.2, tv0 + .6, tv1 - .6, 0xa9aba8, roof);
      return top + 2.2;
    }
  };

  /* --- 롯데마트 테크노밸리점. 베이지 판 상자, 북쪽 꼭짓점에 청색 유리 원통(꼭대기 흰 띠와 붉은 상호).
     거리뷰 gw-lottemart-a(북쪽 도로, 방위 204). */
  models["kr:72:252:45"] = {
    name: "롯데마트 테크노밸리점", en: "Lotte Mart Techno Valley", at: [36.427192, 127.386869], minHeight: 6, floors: 4, height: 24,
    build(c) {
      const beige = 0xd9d1c2, band = 0xc5bcac, roof = 0x8e908c, glass = 0x5d86a6, white = 0xeeeeea;
      const H = 22;
      prism(c, c.p, 0, H, beige, roof);
      for (const e of faces(c, c.p)) {
        e.f.panel("-v", 0, 0, e.len, 0, .6, .05, 0xa3a29c);
        e.f.panel("-v", 0, 0, e.len, H - 1.4, H, .12, band);
        for (let s = 4.5; s < e.len - 2; s += 4.5) e.f.panel("-v", 0, s - .08, s + .08, .6, H - 1.4, .04, band);
      }
      const [x, z] = nearest(c.p, q => q[1]);  // 북쪽 끝 꼭짓점
      drum(c, x, z, 13, [[0, 4.5, 0x5a6670], [4.5, 22.5, glass], [22.5, 26.5, white]], 0x9a9c99);
      mullions(c, x, z, 13, 4.5, 22.5, 36, 0x8fa2b0, .12);
      for (const y of [9, 13.5, 18]) drum(c, x, z, 13.08, [[y, y + .35, 0x9fb1be]], null);
      // 붉은 상호(바깥쪽, 바깥 = 건물 중심 반대편)
      const r = fitRect(c.p), a = Math.atan2(z - r.cz, x - r.cx);
      const S = window.KaistDaejeonSigns;
      if (S) S.add({key: "gw:lottemart", x: x + Math.cos(a) * 13.6, z: z + Math.sin(a) * 13.6, y: c.grade + 20.5, nx: Math.cos(a), nz: Math.sin(a), h: 2.2, text: "LOTTE MART", ink: "#ffffff", bg: "#d2232e"});
      roofUnits(c.frame(r.cx, r.cz, r.a), -r.w * .3, r.w * .3, -r.d * .3, r.d * .3, H, 14, 45);
      return 26.5;
    }
  };

  /* --- 엑스포코아(전민동). 크림색 판 8층, 남서 모서리 청색 유리 원통, 꼭대기 구리색 띠,
     1층 상가 유리. 거리뷰 jm-expocore-a(남쪽 도로, 방위 19), -b. */
  models["kr:75:258:41"] = {
    name: "엑스포코아", en: "Expo Core", at: [36.400066, 127.405591], minHeight: 6, floors: 8, height: 31,
    build(c) {
      const r = fitRect(c.p), f = c.frame(r.cx, r.cz, r.a), W = r.w / 2, D = r.d / 2;
      const cream = 0xe5ded0, copper = 0xc98c5e, glass = 0x6a9cc4, shop = 0x46525a, roof = 0x8d8f8b;
      const lobby = 4.6, floor = 3.4, top = lobby + 7 * floor;
      f.box(-W, W, 0, top + 2.6, -D, D, cream, roof);
      for (const s of f.sides(-W, W, -D, D)) {
        const span = s.s1 - s.s0, cols = Math.max(2, Math.round(span / 3.6));
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, .3, lobby - .5, cols, 1, .9, .9, .05, shop);
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, lobby, top, cols, 7, .8, .5, .05, 0x7d97a8);
        f.panel(s.side, s.plane, s.s0, s.s1, top, top + 2.6, .14, copper);
        f.panel(s.side, s.plane, s.s0, s.s1, lobby - .6, lobby - .1, .5, 0xd8d0c0);
      }
      const south = rectSides(f, r, -W, W, -D, D).reduce((m, q) => q.n[1] > m.n[1] ? q : m);
      signRect(f, south, "expocore", "엑스포코아", (south.s0 + south.s1) / 2, top - 1.2, 1.6, "#1f6e3a", "#ffffff", .2);
      const corner = nearest(c.p, q => q[0] - q[1]);   // 남서(작은 x, 큰 z)
      const R = Math.min(10, D * .55);
      const cx = corner[0] + (r.cx - corner[0]) * .12, cz = corner[1] + (r.cz - corner[1]) * .12;
      drum(c, cx, cz, R, [[0, lobby, shop], [lobby, top + 2.6, glass], [top + 2.6, top + 3.2, copper]], roof);
      for (let y = lobby + floor; y < top; y += floor) drum(c, cx, cz, R + .05, [[y - .15, y + .15, 0x9cbdd6]], null);
      roofUnits(f, -W, W, -D, D, top + 2.6, 8, 41);
      return top + 3.2;
    }
  };

  /* --- 한국수자원공사 본사(연축동). 크림색 석재 7층 본관에 촘촘한 청록 창 격자, 동쪽 끝 곡면
     유리 동, 남쪽 가운데 파란 차양 현관, 옥탑. 거리뷰 jm-kwater-a(2022-01-09, 방위 4). */
  models["kr:78:259:114"] = {
    name: "한국수자원공사", en: "K-water HQ", at: [36.397743, 127.425505], minHeight: 6, floors: 7, height: 30,
    build(c) {
      const r = fitRect(c.p), f = c.frame(r.cx, r.cz, r.a), W = r.w / 2, D = r.d / 2;
      const stone = 0xded7c9, glass = 0x4f8692, roof = 0x8d8f8b, curtain = 0x3f6b78, blue = 0x2b4f9a;
      const lobby = 4.4, floor = 3.6, top = lobby + 6 * floor;
      const east = Math.cos(r.a) > 0 ? 1 : -1;       // +u가 동쪽이면 1
      const R = Math.min(D, W * .4);
      const mainU0 = east > 0 ? -W : -W + R, mainU1 = east > 0 ? W - R : W;
      f.box(mainU0, mainU1, 0, top + 1.4, -D, D, stone, roof);
      for (const s of f.sides(mainU0, mainU1, -D, D)) {
        const span = s.s1 - s.s0, cols = Math.max(2, Math.round(span / 3.1));
        f.grid(s.side, s.plane, s.s0 + .8, s.s1 - .8, .3, lobby - .4, Math.round(cols / 2), 1, .7, .8, .05, 0x55636b);
        f.grid(s.side, s.plane, s.s0 + .8, s.s1 - .8, lobby, top, cols, 6, .58, .6, .05, glass);
        f.panel(s.side, s.plane, s.s0, s.s1, top + .8, top + 1.4, .12, 0xe8e2d6);
      }
      // 곡면 유리 동(동쪽 끝, 반지름 R)
      const eu = east > 0 ? W - R : -W + R;
      const [ex, , ez] = f.world(eu, 0, 0);
      drum(c, ex, ez, R * .98, [[0, lobby, 0x55636b], [lobby, top - 1.5, curtain], [top - 1.5, top + .6, 0x3a3d40]], roof, 32);
      for (let y = lobby + floor; y < top - 1.5; y += floor) drum(c, ex, ez, R + .03, [[y - .12, y + .12, 0x2f3437]], null, 32);
      mullions(c, ex, ez, R * .98, lobby, top - 1.5, 40, 0x2f3437, .08);
      // 남쪽 현관 차양(남쪽 = v가 큰 쪽이 남이면 +v)
      const southV = Math.cos(r.a) > 0 ? 1 : -1;
      const pv = southV > 0 ? D : -D, mid = (mainU0 + mainU1) / 2;
      f.box(mid - 9, mid + 9, 3.6, 4.2, Math.min(pv, pv + southV * 5), Math.max(pv, pv + southV * 5), blue, blue);
      f.box((mainU0 + mainU1) / 2 - 8, (mainU0 + mainU1) / 2 + 8, top + 1.4, top + 5, -D * .4, D * .4, 0xcfc8ba, roof);
      return top + 5;
    }
  };

  /* --- 관평동 예미지(주상복합). 흰 판과 적갈색 판이 세로로 번갈아, 2층 짙은 화강석 상가 저층부. */
  models["kr:72:252:28"] = {
    name: "예미지", en: "Yemiji residences", at: [36.428966, 127.388544], minHeight: 20, floors: 20, height: 59,
    build(c) {
      const white = 0xedecea, red = 0x7a2f3b, granite = 0x3d3a3b, glass = 0x50606a, win = 0x3f4c55, roof = 0x8f918e;
      const podium = 8.4, floor = 2.85, rows = 18, top = podium + rows * floor;
      prism(c, c.p, 0, top + 1, white, roof);
      for (const e of faces(c, c.p)) {
        e.f.panel("-v", 0, 0, e.len, 0, podium, .08, granite);
        if (e.len > 6) e.f.grid("-v", 0, 1, e.len - 1, .3, podium - .6, Math.max(1, Math.round(e.len / 5)), 2, .9, .85, .12, glass);
        // 적갈색 띠: 변을 약 11 m 칸으로 나눠 번갈아
        const n = Math.max(1, Math.round(e.len / 11)), w = e.len / n;
        for (let i = 0; i < n; i++) if (i % 2 === 1 || n === 1 && e.len > 14) e.f.panel("-v", 0, i * w, (i + 1) * w, podium, top + 1, .1, red);
        const cols = Math.max(1, Math.round(e.len / 3.4));
        e.f.grid("-v", 0, .6, e.len - .6, podium + .3, top, cols, rows, .8, .6, .16, win);
        e.f.panel("-v", 0, 0, e.len, podium - .3, podium + .2, .2, 0x2c2a2b);
      }
      return top + 1;
    }
  };

  /* --- 미건테크노월드 2차(지식산업센터, 용산동). 베이지 석재 6층에 가로 창, 1층은 적벽돌 상가. */
  models["kr:75:253:32"] = {
    name: "미건테크노월드 2차", en: "Migun Techno World 2", at: [36.424156, 127.405878], minHeight: 6, floors: 6, height: 24,
    build(c) {
      const stone = 0xd2c9ba, brick = 0x8c5a4e, glass = 0x7d9cb0, shop = 0x3e474d, roof = 0x8d8f8b;
      const lobby = 4.8, floor = 3.6, top = lobby + 5 * floor;
      prism(c, c.p, 0, top + 1.2, stone, roof);
      for (const e of faces(c, c.p)) {
        e.f.panel("-v", 0, 0, e.len, 0, lobby, .06, brick);
        const cols = Math.max(1, Math.round(e.len / 4.2));
        if (e.len > 5) e.f.grid("-v", 0, .8, e.len - .8, .25, lobby - .7, cols, 1, .78, .85, .1, shop);
        e.f.grid("-v", 0, .8, e.len - .8, lobby + .2, top, cols, 5, .82, .55, .06, glass);
        e.f.panel("-v", 0, 0, e.len, top + .6, top + 1.2, .12, 0xe2dbcf);
      }
      const r = fitRect(c.p);
      roofUnits(c.frame(r.cx, r.cz, r.a), -r.w * .35, r.w * .35, -r.d * .35, r.d * .35, top + 1.2, 18, 32);
      return top + 1.2;
    }
  };


  /* --- 신탄진역 역사(경부선, 석봉동). 동쪽 역 광장을 보는 4층 역사: 회색 석재 타일 벽에 청록 유리
     커튼월, 붉은 세로 띠와 붉은 처마, 왼쪽(남) 구리색 틀 유리 계단 탑, 정면 둥근 지붕 출입구.
     거리뷰 st-station-a(2026-10-07, 역 광장 버스 정류장, 방위 271). */
  models["kr:79:247:322"] = {
    name: "신탄진역", en: "Sintanjin Station", at: [36.449697, 127.428472], minHeight: 4, floors: 4, height: 19,
    build(c) {
      const tile = 0xb8c1be, teal = 0x6aa8a3, frame = 0x9a8466, red = 0xa8323a, roof = 0x8d8f8b, canopy = 0x6f7570;
      const H = 18.2;
      prism(c, c.p, 0, H, tile, roof);
      const fs = faces(c, c.p);
      for (const e of fs) {
        e.f.panel("-v", 0, 0, e.len, H - .8, H, .25, red);
        for (let y = 4.8; y < H - 1; y += 3.4) e.f.panel("-v", 0, 0, e.len, y, y + .08, .03, 0xa6aca8);
      }
      const front = fs.reduce((m, e) => e.nx > m.nx ? e : m), L = front.len, f = front.f;
      // 오른쪽(북) 회색 벽에 작은 창 둘, 가운데 청록 커튼월, 붉은 띠, 왼쪽 유리 계단 탑.
      f.grid("-v", 0, L * .03, L * .16, 9, 15, 1, 2, .6, .35, .05, 0x55636a);
      f.grid("-v", 0, L * .18, L * .6, 8.2, H - 1.2, 9, 3, .94, .9, .06, teal);
      f.panel("-v", 0, L * .6, L * .63, 4.5, H, .1, red);
      f.box(L * .64, L * .86, 0, H + 2.2, -1.6, 0, 0xc4c8c4, roof);
      f.grid("-v", -1.6, L * .66, L * .84, 5.2, H + 1.4, 2, 4, .86, .82, .05, teal);
      f.panel("-v", -1.6, L * .64, L * .86, 4.9, 5.2, .1, frame);
      f.panel("-v", -1.6, L * .749, L * .751 + .12, 5.2, H + 1.4, .12, frame);
      f.box(L * .87, L, 0, H + 1.2, -.8, 0, 0xc9ccc8, roof);
      signOn(front, "sintanjin", "신탄진역", L * .38, H - 2.2, 1.2, "#ffffff", "#1f4c9c", .1);
      // 1층 유리 출입구와 둥근 지붕(납작한 두 단으로 근사)
      f.grid("-v", 0, L * .2, L * .62, .2, 4.2, 5, 1, .9, .92, .05, 0x5e6f78);
      f.box(L * .3, L * .55, 4.6, 5.0, -7, 0, canopy, canopy);
      f.box(L * .33, L * .52, 5.0, 5.5, -6.2, 0, canopy, canopy);
      f.box(L * .3, L * .31, 0, 4.6, -7, -6.6, canopy);
      f.box(L * .54, L * .55, 0, 4.6, -7, -6.6, canopy);
      return H + 2.2;
    }
  };

  /* --- 웰플러스 건물(관평동 테크노중앙로 쪽 모퉁이, 1층 카페). 흰 띠와 청색 띠창이 층마다 번갈아
     도는 둥근 모서리 11층. 지도 높이 29.5 m, 8층을 거리뷰에서 센 11층으로. 뒤의 kr:73:252:100은 청색 유리 사무동,
     kr:73:253:0은 베니키아 호텔(흰 타일, 거리뷰 gw-benikea-a)이라 다음에 따로 그린다.
     거리뷰 gw-benikea-b(2026-10-27, 방위 104), -up. 지도 id는 두 지점의 촬영 방위로 고름. */
  models["kr:72:252:55"] = {
    name: "웰플러스 건물", en: "Well Plus building", at: [36.426597, 127.391527], minHeight: 10, floors: 11, height: 41,
    build(c) {
      const r = fitRect(c.p), R = Math.min(r.w, r.d) * .42;
      const ring = roundedRing(c, r, R, (x, z) => x - z * .6);
      const white = 0xf1f1ee, blue = 0x3f6f9a, shop = 0x4a5a63, roof = 0x8f918e;
      const lobby = 5, floor = 3.6, n = 10, top = lobby + n * floor;
      prism(c, ring, 0, top + 2.4, white, roof);
      for (const e of faces(c, ring)) {
        e.f.panel("-v", 0, 0, e.len, .2, lobby - .9, .05, shop);
        for (let i = 0; i < n; i++) e.f.panel("-v", 0, 0, e.len, lobby + i * floor + 1.6, lobby + i * floor + 3.1, .05, blue);
      }
      return top + 2.4;
    }
  };

  /* --- 베니키아 테크노밸리 호텔 건물. 크림색 타일 12층, 두 줄씩 짝지은 세로 창, 3층 높이 베이지
     간판 띠, 1층 상가 갈색 차양. 거리뷰 gw-benikea-a(2026-10-27, 방위 359). */
  models["kr:73:253:0"] = {
    name: "베니키아 테크노밸리 호텔", en: "Benikea Techno Valley Hotel", at: [36.426344, 127.392123], minHeight: 10, floors: 12, height: 41,
    build(c) {
      const r = fitRect(c.p), f = c.frame(r.cx, r.cz, r.a), W = r.w / 2, D = r.d / 2;
      const cream = 0xeee8da, win = 0x5d7488, band = 0xd9cdb4, awning = 0x6b4a36, shop = 0x46525a, roof = 0x8f918e;
      const lobby = 4.6, floor = 3.2, n = 11, top = lobby + n * floor;
      f.box(-W, W, 0, top + 1.6, -D, D, cream, roof);
      for (const sd of f.sides(-W, W, -D, D)) {
        const span = sd.s1 - sd.s0, cols = Math.max(2, Math.round(span / 3));
        f.grid(sd.side, sd.plane, sd.s0 + .6, sd.s1 - .6, .3, lobby - 1.2, Math.max(1, Math.round(cols / 2)), 1, .85, .9, .05, shop);
        f.panel(sd.side, sd.plane, sd.s0, sd.s1, lobby - 1.1, lobby - .7, .9, awning);
        f.grid(sd.side, sd.plane, sd.s0 + .6, sd.s1 - .6, lobby, top, cols, n, .62, .66, .05, win, (col, row) => row === 1);
        f.panel(sd.side, sd.plane, sd.s0 + 1, sd.s1 - 1, lobby + floor + .3, lobby + 2 * floor - .3, .1, band);
        for (let i = 0; i <= cols; i += 2) { const x = sd.s0 + .6 + (span - 1.2) * i / cols; f.panel(sd.side, sd.plane, x - .2, x + .2, lobby, top + 1.6, .18, 0xf6f2e8); }
      }
      return top + 1.6;
    }
  };

  /* --- 베니키아 왼쪽 청색 유리 사무동(12층). 짙은 청색 유리 띠와 흰 층 띠. 거리뷰 gw-benikea-a 왼쪽. */
  models["kr:73:252:100"] = {
    name: "테크노밸리 유리 사무동", en: "Techno Valley glass office", at: [36.426478, 127.391793], minHeight: 10, floors: 12, height: 42,
    build(c) {
      const r = fitRect(c.p), f = c.frame(r.cx, r.cz, r.a), W = r.w / 2, D = r.d / 2;
      const glass = 0x2f5a9c, white = 0xe8ecef, shop = 0x46525a, roof = 0x8f918e;
      const lobby = 5, floor = 3.4, n = 11, top = lobby + n * floor;
      f.box(-W, W, 0, top + 1.5, -D, D, glass, roof);
      for (const sd of f.sides(-W, W, -D, D)) {
        f.panel(sd.side, sd.plane, sd.s0, sd.s1, 0, lobby, .05, shop);
        for (let i = 0; i <= n; i++) f.panel(sd.side, sd.plane, sd.s0, sd.s1, lobby + i * floor - .25, lobby + i * floor + .25, .08, white);
        const cols = Math.max(2, Math.round((sd.s1 - sd.s0) / 1.6));
        for (let i = 0; i <= cols; i++) { const x = sd.s0 + (sd.s1 - sd.s0) * i / cols; f.panel(sd.side, sd.plane, x - .05, x + .05, lobby, top, .06, 0x6f87a8); }
      }
      return top + 1.5;
    }
  };

  const entry = {models, heights: {}};
  if (window.KaistDaejeonModels) window.KaistDaejeonModels.register(entry);
  else (window.KaistCityOverrides || (window.KaistCityOverrides = [])).push(entry);
})();
