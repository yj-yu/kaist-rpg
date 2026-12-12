/* 대전 동구 동쪽(소제동, 삼성동, 성남동, 용전동, 가양동, 자양동, 판암동, 대동, 가오동) 건물 수작업 모델.
   공용 등록부(daejeon-models.js)에 건물마다 덩어리, 층 띠, 창 리듬, 차양, 옥상을 적는다.
   지도 id가 먼저, 지도를 다시 만들면 at(실제 위도, 경도)이 들어가는 외곽선으로 찾는다.
   근거(공개 자료, 네이버 거리뷰 촬영 지점과 날짜)는 docs/realism/daejeon-donggu.md.
   대전역 건물과 역 광장은 다른 작업 영역이라 여기서 그리지 않는다. */
(function () {
  "use strict";

  /* ---- 외곽선을 그대로 쓰는 도구. frame(0,0,0)이면 지역 좌표가 지도 x, z와 같다. ---- */
  function ringOf(p) {
    let a = 0;
    for (let i = 0; i < p.length; i++) {
      const [x0, z0] = p[i], [x1, z1] = p[(i + 1) % p.length];
      a += x0 * z1 - x1 * z0;
    }
    return a > 0 ? p.slice() : p.slice().reverse();
  }
  // 바깥 법선이 (uz, -ux)가 되도록 돈 외곽선의 변.
  function edges(ring) {
    const out = [];
    for (let i = 0; i < ring.length; i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < .05) continue;
      const ux = (bx - ax) / len, uz = (bz - az) / len;
      out.push({ax, az, bx, bz, len, ux, uz, nx: uz, nz: -ux});
    }
    return out;
  }
  // 안쪽으로 d만큼 들인 외곽선(뾰족한 꼭짓점은 3d까지만).
  function inset(ring, d) {
    const e = edges(ring), n = e.length, out = [];
    for (let i = 0; i < n; i++) {
      const a = e[(i - 1 + n) % n], b = e[i];
      const px = b.ax, pz = b.az;
      const ax = a.ax - a.nx * d, az = a.az - a.nz * d, bx = b.ax - b.nx * d, bz = b.az - b.nz * d;
      const den = a.ux * b.uz - a.uz * b.ux;
      let x, z;
      if (Math.abs(den) < 1e-4) { x = bx; z = bz; }
      else {
        const t = ((bx - ax) * b.uz - (bz - az) * b.ux) / den;
        x = ax + a.ux * t; z = az + a.uz * t;
      }
      const dx = x - px, dz = z - pz, m = Math.hypot(dx, dz), lim = Math.abs(d) * 3;
      if (m > lim) { x = px + dx / m * lim; z = pz + dz / m * lim; }
      out.push([x, z]);
    }
    return out;
  }
  function wallQuad(f, e, s0, s1, y0, y1, d, color) {
    if (s1 <= s0 || y1 <= y0) return;
    const ax = e.ax + e.ux * s0 + e.nx * d, az = e.az + e.uz * s0 + e.nz * d;
    const bx = e.ax + e.ux * s1 + e.nx * d, bz = e.az + e.uz * s1 + e.nz * d;
    f.quad([[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], color, [e.nx, 0, e.nz]);
  }
  function walls(f, ring, y0, y1, color) {
    for (const e of edges(ring)) wallQuad(f, e, 0, e.len, y0, y1, 0, color);
  }
  function cap(f, ring, y, color) {
    const T = window.THREE;
    const tris = T.ShapeUtils.triangulateShape(ring.map(([x, z]) => new T.Vector2(x, z)), []);
    for (const t of tris) {
      let [a, b, c] = t.map(i => ring[i]);
      if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) [b, c] = [c, b];
      f.quad([[a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]]], color, [0, 1, 0]);
    }
  }
  function prism(f, ring, y0, y1, wall, roof) {
    walls(f, ring, y0, y1, wall);
    if (roof) cap(f, ring, y1, roof);
  }
  // 변마다 같은 높이의 띠(유리 띠, 금속판 띠). d만큼 벽에서 띄운다.
  function band(f, ring, y0, y1, d, color, test) {
    for (const e of edges(ring)) if (!test || test(e)) wallQuad(f, e, 0, e.len, y0, y1, d, color);
  }
  // 변마다 창 격자. pitch 간격 칸, rows 줄, 칸 안을 fx, fy만큼 채운다.
  function windows(f, ring, y0, y1, rows, pitch, fx, fy, d, color, opt = {}) {
    const {margin = .6, minLen = 3, test, skip} = opt;
    for (const e of edges(ring)) {
      if (e.len < minLen || (test && !test(e))) continue;
      const span = e.len - margin * 2, cols = Math.max(1, Math.round(span / pitch));
      const cw = span / cols, rh = (y1 - y0) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (skip && skip(c, r, cols, e)) continue;
        const s = margin + cw * (c + (1 - fx) / 2), y = y0 + rh * (r + (1 - fy) / 2);
        wallQuad(f, e, s, s + cw * fx, y, y + rh * fy, d, color);
      }
    }
  }
  // 벽에서 튀어나온 차양(앞면, 윗면, 밑면).
  function ledge(f, ring, y, t, depth, color, test) {
    for (const e of edges(ring)) {
      if (test && !test(e)) continue;
      wallQuad(f, e, 0, e.len, y - t, y, depth, color);
      const a = [e.ax, e.az], b = [e.bx, e.bz];
      const A = [a[0] + e.nx * depth, a[1] + e.nz * depth], B = [b[0] + e.nx * depth, b[1] + e.nz * depth];
      f.quad([[a[0], y, a[1]], [A[0], y, A[1]], [B[0], y, B[1]], [b[0], y, b[1]]], color, [0, 1, 0]);
      f.quad([[a[0], y - t, a[1]], [b[0], y - t, b[1]], [B[0], y - t, B[1]], [A[0], y - t, A[1]]], 0x6d7175, [0, -1, 0]);
    }
  }
  // 상가 1층: 유리, 문틀 기둥, 간판 자리 띠.
  function storefront(f, ring, y0, y1, opt = {}) {
    const {glass = 0x2e3d47, mullion = 0x8d9599, fascia = 0xe9ecec, pitch = 3.2, test} = opt;
    band(f, ring, y0, y1, .04, glass, test);
    for (const e of edges(ring)) {
      if (test && !test(e)) continue;
      const n = Math.max(1, Math.round(e.len / pitch));
      for (let i = 0; i <= n; i++) {
        const s = e.len * i / n;
        wallQuad(f, e, Math.max(0, s - .18), Math.min(e.len, s + .18), y0, y1, .09, mullion);
      }
      wallQuad(f, e, 0, e.len, y1, y1 + 1.1, .12, fascia);
    }
  }
  // 옥상 실외기와 계단실(외곽선 안 사각 몇 개, 위치는 씨앗으로 고정).
  function rooftop(f, ring, y, count, seed, color = 0xa3a6a6) {
    const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    let s = seed;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const inside = (x, z) => {
      let hit = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [ax, az] = ring[i], [bx, bz] = ring[j];
        if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) hit = !hit;
      }
      return hit;
    };
    for (let k = 0, tries = 0; k < count && tries < count * 20; tries++) {
      const x = x0 + (x1 - x0) * rnd(), z = z0 + (z1 - z0) * rnd(), w = 2 + rnd() * 4, d = 2 + rnd() * 3, h = 1.2 + rnd() * 2.2;
      if (![[x - w, z - d], [x + w, z - d], [x + w, z + d], [x - w, z + d]].every(([a, b]) => inside(a, b))) continue;
      const r = [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]];
      prism(f, r, y, y + h, color, 0xb4b7b7);
      k++;
    }
  }

  // 이름 간판(daejeon-landmark-signs.js). 외곽선 변 e의 s m 지점, 1층 위 y m.
  function signOnEdge(c, key, e, s, y, h, text, ink, bg) {
    window.KaistDaejeonSigns?.add({key, x: e.ax + e.ux * s + e.nx * .12, z: e.az + e.uz * s + e.nz * .12, y: c.grade + y,
      nx: e.nx, nz: e.nz, h, text, ink, bg});
  }
  // 지역 좌표틀(f, 각도 a)의 한 면 위 점. side는 "-v","+v","-u","+u".
  function signOnFrame(c, key, f, a, side, u, y, v, h, text, ink, bg) {
    const [lu, lv] = {"-v": [0, -1], "+v": [0, 1], "-u": [-1, 0], "+u": [1, 0]}[side];
    const cu = Math.cos(a), su = Math.sin(a), [x, , z] = f.world(u, 0, v);
    window.KaistDaejeonSigns?.add({key, x, z, y: c.grade + y, nx: lu * cu - lv * su, nz: lu * su + lv * cu, h, text, ink, bg});
  }

  const models = Object.create(null), heights = Object.create(null);

  /* ---- 대전복합터미널 서관(옛 고속버스터미널 자리). 2011년 12월 사용승인, 지상 6층 지하 2층.
     거리뷰 terminal-w-0(2026-10-30, 동서대로 쪽): 1층 상가 유리와 얇은 차양, 2~3층 연속 청색 유리 띠,
     그 위 은회색 금속판에 가로 줄눈, 북서쪽 둥근 모서리. ---- */
  models["kr:80:269:378"] = {
    name: "대전복합터미널 서관", en: "Daejeon Terminal Complex West", at: [36.350598, 127.436733],
    minHeight: 8, floors: 6, height: 30, gradeQuantile: 1,
    build(c) {
      const f = c.frame(0, 0, 0), ring = ringOf(c.p);
      const silver = 0xd3d8dc, seam = 0xb3babf, blue = 0x3e6e9a, mull = 0xb9c6cf, roof = 0x9a9d9c;
      prism(f, ring, 0, 29.2, silver, roof);
      band(f, ring, 0, .35, .02, 0x8a8c8a);
      storefront(f, ring, .35, 4.9, {test: e => e.len > 4});
      ledge(f, ring, 6.2, .35, 2.2, 0xe4e7e8, e => e.len > 8);
      band(f, ring, 6.6, 15.4, .05, blue);
      windows(f, ring, 6.6, 15.4, 1, 1.6, .08, 1, .09, mull, {margin: 0});
      band(f, ring, 10.9, 11.2, .1, mull);
      for (let y = 16.6; y < 29; y += 1.25) band(f, ring, y, y + .12, .03, seam);
      windows(f, ring, 18, 26.5, 2, 9, .12, .7, .05, 0x55656f, {minLen: 12});
      walls(f, inset(ring, -.15), 29.2, 30.1, 0xe6e9eb);
      walls(f, inset(ring, .5), 29.2, 30.1, 0xc9cdcf);
      rooftop(f, inset(ring, 6), 29.2, 14, 3787);
      const long = edges(ring).reduce((m, e) => e.len > m.len ? e : m);
      signOnEdge(c, "donggu-terminal-w-ko", long, long.len * .55, 21, 2.6, "대전복합터미널", "#d42b2b");
      return 30.1;
    }
  };

  /* ---- 대전복합터미널 동관(옛 시외버스터미널 자리). 지상 4층 지하 1층. 북쪽 끝 원통 머리에
     흰 타공판 띠(거리뷰 terminal-e-2, 2026-10-30), 남쪽 큰 면에 은회색 금속판과 위쪽 청색 유리 띠,
     1층 상가(terminal-e-0, 2026-10-30, 방위 13). 건물 이름 간판은 글자 도구가 들어오면 붙인다. ---- */
  models["kr:81:269:135"] = {
    name: "대전복합터미널 동관", en: "Daejeon Terminal Complex East", at: [36.351746, 127.437395],
    minHeight: 8, floors: 4, height: 29, gradeQuantile: 0,
    build(c) {
      const f = c.frame(0, 0, 0), ring = ringOf(c.p);
      const silver = 0xd6dadd, seam = 0xb8bfc4, blue = 0x3a6a9a, roof = 0x9a9d9c;
      const curved = e => e.len < 7, flat = e => e.len >= 7;
      prism(f, ring, 0, 28.2, silver, roof);
      band(f, ring, 0, .35, .02, 0x8a8c8a);
      storefront(f, ring, .35, 4.4, {test: e => e.len > 9});
      ledge(f, ring, 5.6, .25, 1, 0xe4e7e8, e => e.len > 12);
      for (let y = 6.6; y < 15; y += 1.25) band(f, ring, y, y + .12, .03, seam, flat);
      band(f, ring, 15.4, 21.4, .05, blue, flat);
      windows(f, ring, 15.4, 21.4, 1, 1.5, .08, 1, .09, 0xb9c6cf, {margin: 0, test: flat});
      for (let y = 22.4; y < 28; y += 1.25) band(f, ring, y, y + .12, .03, seam, flat);
      // 원통 머리: 흰 타공판 띠와 그 사이 어두운 틈.
      for (let y = 5.2; y < 27.5; y += 3.4) {
        band(f, ring, y, y + 2.5, .12, 0xf1f1ee, curved);
        band(f, ring, y + 2.5, y + 3.4, .04, 0x7d878d, curved);
      }
      walls(f, inset(ring, -.15), 28.2, 29, 0xe6e9eb);
      rooftop(f, inset(ring, 5), 28.2, 8, 1351);
      // 큰길(서쪽) 긴 면 남쪽 끝에 이름(거리뷰 terminal-e-0).
      const long = edges(ring).reduce((m, e) => e.len > m.len ? e : m), at = long.bz > long.az ? long.len - 46 : 46;
      signOnEdge(c, "donggu-terminal-e-ko", long, at, 9.6, 2.8, "대전복합터미널", "#d42b2b");
      signOnEdge(c, "donggu-terminal-e-en", long, at, 7.5, 1.05, "DAEJEON TERMINAL COMPLEX", "#5b6068");
      return 29;
    }
  };

  /* ---- 철도기관 공동사옥(쌍둥이빌딩): 서관 한국철도공사, 동관 국가철도공단. 지하 4층 지상 28층,
     2009년. 기단부는 흰 금속판에 가로 유리 띠, 모서리가 둥글다(거리뷰 twin-kr-0, 2026-04-07).
     탑은 청색 유리에 한쪽 흰 세로 띠, 꼭대기가 좁아지는 왕관과 첨탑(twin-far-n, 2026-11-02, 방위 195).
     탑 평면 크기와 위치는 거리뷰 실루엣으로 어림했다. 높이 약 150 m는 첨탑 포함 공개 위키 값. ---- */
  function railTower(c, side) {
    const r = window.KaistDaejeonModels.fit(c.p), f = c.frame(r.cx, r.cz, r.a);
    const W = r.w / 2, D = r.d / 2;
    const white = 0xe8eaea, ribbon = 0x6a8aa3, glass = 0x6f93b6, line = 0xa9bfcf, roof = 0x9a9d9c;
    const podium = 21, top = podium + 25 * 4.2;   // 126 m
    // 기단: 외곽선 그대로, 가로 유리 띠 네 줄.
    const g = c.frame(0, 0, 0), ring = ringOf(c.p);
    prism(g, ring, 0, podium, white, roof);
    storefront(g, ring, .3, 5.2, {glass: 0x3a4c58, fascia: white, pitch: 4});
    for (const y of [7.2, 11.4, 15.6]) band(g, ring, y, y + 2.4, .06, ribbon);
    walls(g, inset(ring, -.2), podium, podium + 1, 0xf3f4f4);
    if (side < 0) {
      // 국가철도공단: 동남쪽 기단 면 위쪽 남색 글자(거리뷰 twin-kr-0).
      const e = edges(ring).reduce((m, q) => q.nx + q.nz > m.nx + m.nz ? q : m);
      signOnEdge(c, "donggu-twin-kr", e, e.len / 2, podium - 1.7, 2.4, "국가철도공단", "#1f3f7a");
    }
    // 탑: 긴 변을 따라 42 x 24 m 이내.
    const tw = Math.min(W - 3, 21), td = Math.min(D - 3, 12);
    f.box(-tw, tw, podium, top, -td, td, glass, roof);
    for (const s of f.sides(-tw, tw, -td, td)) {
      for (let y = podium + 4.2; y < top; y += 4.2) f.panel(s.side, s.plane, s.s0, s.s1, y - .3, y, .05, line);
      const span = s.s1 - s.s0;
      for (let k = 1, n = Math.round(span / 1.6); k < n; k++) {
        const x = s.s0 + span * k / n;
        f.panel(s.side, s.plane, x - .07, x + .07, podium, top, .06, 0x557796);
      }
      // 흰 세로 띠(계단, 설비 코어, 가로 루버)와 그 옆 어두운 홈. 좁은 면은 모서리 쪽에 붙는다.
      const sw = span > 30 ? 3.2 : span * .2;
      const at = span > 30 ? (side > 0 ? s.s0 + span * .14 : s.s1 - span * .14 - sw) : s.s0;
      f.panel(s.side, s.plane, at, at + sw, podium, top + 2, .3, 0xeef0f0);
      for (let y = podium + 1.4; y < top; y += 1.4) f.panel(s.side, s.plane, at, at + sw, y - .25, y, .36, 0xc9cfd3);
      f.panel(s.side, s.plane, at + sw + .2, at + sw + 1.4, podium, top, .08, 0x2b3e52);
    }
    // 왕관: 세 번 좁아지는 단과 첨탑.
    let y = top, w = tw, d = td;
    for (const [k, h] of [[.82, 4.5], [.62, 4.5], [.4, 5]]) {
      f.box(-tw * k, tw * k, y, y + h, -td * k, td * k, glass, 0xb7c3cb);
      f.panel("-v", -td * k, -tw * k, tw * k, y + h - .6, y + h, .1, 0xeef0f0);
      f.panel("+v", td * k, -tw * k, tw * k, y + h - .6, y + h, .1, 0xeef0f0);
      y += h; w = tw * k; d = td * k;
    }
    f.box(-.6, .6, y, y + 10, -.6, .6, 0xd9dcdc, 0xd9dcdc);
    return y + 10;
  }
  models["kr:80:273:235"] = {name: "한국철도공사 본사(철도 쌍둥이빌딩 서관)", en: "KORAIL headquarters", at: [36.332125, 127.435863],
    minHeight: 6, floors: 28, height: 150, build: c => railTower(c, 1)};
  models["kr:80:274:36"] = {name: "국가철도공단 본부(철도 쌍둥이빌딩 동관)", en: "Korea National Railway headquarters", at: [36.330846, 127.436499],
    minHeight: 6, floors: 28, height: 150, build: c => railTower(c, -1)};
  // 두 탑 사이 기단 연결부.
  models["kr:80:274:9"] = {
    name: "철도 쌍둥이빌딩 기단 연결부", en: "Railway twin towers podium", at: [36.3317, 127.43665], minHeight: 6, floors: 4, height: 21,
    build(c) {
      const f = c.frame(0, 0, 0), ring = ringOf(c.p);
      prism(f, ring, 0, 21, 0xe8eaea, 0x9a9d9c);
      storefront(f, ring, .3, 5.2, {glass: 0x3a4c58, fascia: 0xe8eaea, pitch: 4, test: e => e.len > 8});
      for (const y of [7.2, 11.4, 15.6]) band(f, ring, y, y + 2.4, .06, 0x5d7d97, e => e.len > 6);
      walls(f, inset(ring, -.2), 21, 22, 0xf3f4f4);
      return 22;
    }
  };

  /* ---- 대전 동구청(가오동). ㄱ자 외곽선 중 서쪽 남북 날개의 북쪽 부분이 고층부다. 청색과 흰색 유리가
     엇갈린 격자, 동쪽 면 북쪽에 여러 층 높이의 큰 문 모양 틈, 남쪽 끝면은 흰 판에 세로 띠창.
     나머지(남북 날개 남쪽, 북쪽 동서 날개)는 4층 저층부. 거리뷰 donggu-office-1(2026-10-16, 방위 334),
     office-e(2026-10-19, 방위 270)에서 층을 세어 고층부 15층, 약 58 m로 잡았다(공식 층수 자료 없음). ---- */
  models["kr:84:278:43"] = {
    name: "대전 동구청", en: "Dong-gu Office, Daejeon", at: [36.31195, 127.454977], minHeight: 10, floors: 15, height: 58,
    build(c) {
      const g = c.frame(0, 0, 0), ring = ringOf(c.p);
      const blue = 0x3a7ac4, pale = 0xeef3f7, white = 0xf2f2ef, frameC = 0xe9eef2, roof = 0x9fa3a3;
      // 저층부 전체(4층).
      prism(g, ring, 0, 16.5, frameC, roof);
      windows(g, ring, 1, 16, 4, 1.8, .92, .84, .05, blue, {skip: (col, row) => (col * 7 + row * 3) % 5 === 0});
      windows(g, ring, 1, 16, 4, 1.8, .92, .84, .05, pale, {skip: (col, row) => (col * 7 + row * 3) % 5 !== 0});
      // 고층부: 남북 날개 북쪽 72 m. 원점은 북서 모서리, u는 남쪽, v는 서쪽(동쪽 면이 v = -D).
      const A = [8408.5, 6355.6], S = [8387.7, 6480.4];
      const a = Math.atan2(S[1] - A[1], S[0] - A[0]), Lt = 95, D = 22.2;
      const f = c.frame(A[0], A[1], a);
      const H = 58, y0 = 16.5, por0 = Lt * .14, por1 = Lt * .5, pBot = 12.5, pTop = 46, rec = 6.5;
      // 문 모양 틈을 남긴 덩어리: 양쪽, 위 보, 아래, 틈 뒤 벽.
      f.box(0, por0, 0, H, -D, 0, frameC, roof);
      f.box(por1, Lt, 0, H, -D, 0, frameC, roof);
      f.box(por0, por1, pTop, H, -D, 0, frameC, roof);
      f.box(por0, por1, 0, pBot, -D, 0, frameC, roof);
      f.box(por0, por1, pBot, pTop, -D + rec, 0, frameC, false);
      f.panel("-v", -D + rec, por0, por1, pBot, pTop, .05, 0x24476b);
      f.grid("-v", -D + rec, por0, por1, pBot, pTop, Math.round((por1 - por0) / 1.8), Math.round((pTop - pBot) / 3.6), .9, .8, .07, 0x4a7fae);
      f.quad([[por0, pTop, -D + rec], [por1, pTop, -D + rec], [por1, pTop, -D], [por0, pTop, -D]], 0xcfd6dc, [0, -1, 0]);
      // 틈 위 두 모서리를 둥글게 보이게 비스듬한 판.
      f.quad([[por0, pTop - 3.4, -D - .06], [por0 + 3.4, pTop, -D - .06], [por0, pTop, -D - .06]], frameC, [0, 0, -1]);
      f.quad([[por1, pTop - 3.4, -D - .06], [por1, pTop, -D - .06], [por1 - 3.4, pTop, -D - .06]], frameC, [0, 0, -1]);
      // 바둑판 유리(3.6 m 층, 1.8 m 칸). 남쪽 끝면은 흰 판과 세로 띠창.
      const rows = Math.round((H - y0 - 1.5) / 3.6);
      for (const s of f.sides(0, Lt, -D, 0)) {
        const span = s.s1 - s.s0;
        if (s.side === "+u") {
          f.panel(s.side, s.plane, s.s0, s.s1, y0, H, .04, white);
          for (let k = 0; k < 8; k++) {
            const x = s.s0 + span * (.08 + k * .115);
            f.panel(s.side, s.plane, x, x + .6, y0 + 2 + (k % 3) * 3.6, H - 3 - (k % 2) * 7, .08, 0x44678c);
          }
          continue;
        }
        const cols = Math.round(span / 1.8);
        const hole = (col, row) => {
          if (s.side !== "-v") return false;
          const u0 = s.s0 + span * col / cols, u1 = u0 + span / cols, yy = y0 + row * 3.6;
          return u1 > por0 && u0 < por1 && yy + 3.6 > pBot && yy < pTop;
        };
        const pick = (col, row) => (col * 7 + row * 3) % 5 === 0;
        f.grid(s.side, s.plane, s.s0, s.s1, y0, y0 + rows * 3.6, cols, rows, .92, .84, .06, blue, (col, row) => hole(col, row) || pick(col, row));
        f.grid(s.side, s.plane, s.s0, s.s1, y0, y0 + rows * 3.6, cols, rows, .92, .84, .06, pale, (col, row) => hole(col, row) || !pick(col, row));
      }
      f.box(-.2 + 4, Lt - 6, H, H + 1, -D + 3, -3, 0xb4b7b7, 0xb4b7b7);
      signOnFrame(c, "donggu-office", f, a, "-v", por0 + 2, H - 3.4, -D - .4, 3.4, "동구청", "#1d2f55");
      return H + 1;
    }
  };


  /* ---- 학교, 관공서, 상가 건물을 외곽선 그대로 세우는 공용 틀. 높이는 지도 값, 층은 floors. ---- */
  function block(c, o) {
    const f = c.frame(0, 0, 0), ring = ringOf(c.p), H = o.h, fl = o.floors, fh = (H - (o.lobby || 0)) / fl;
    const y1 = o.lobby || 0;
    prism(f, ring, 0, H, o.wall, o.roof || 0x9c9f9f);
    band(f, ring, 0, .6, .03, o.plinth || 0x8f8f8a);
    if (o.lobbyGlass) storefront(f, ring, .6, y1 - .4, {glass: o.lobbyGlass, fascia: o.wall, pitch: 3.6, test: e => e.len > 6});
    if (o.ribbon) {
      for (let k = 0; k < fl; k++) band(f, ring, y1 + k * fh + fh * .3, y1 + k * fh + fh * .82, .05, o.ribbon, e => e.len > 5);
      if (o.mullion) windows(f, ring, y1, y1 + fl * fh, fl, 1.6, .08, .52, .09, o.mullion, {margin: 0, minLen: 5});
    } else {
      windows(f, ring, y1 + (o.lobby ? 0 : fh * .1), H - .8, fl, o.pitch || 3.2, o.fx || .55, o.fy || .55, .06, o.glass || 0x55687a,
        {minLen: 4, skip: o.skip});
      if (o.frame) windows(f, ring, y1 + (o.lobby ? 0 : fh * .1), H - .8, fl, o.pitch || 3.2, (o.fx || .55) + .1, .08, .04, o.frame, {minLen: 4});
    }
    if (o.lines) for (let k = 1; k < fl; k++) band(f, ring, y1 + k * fh - .12, y1 + k * fh + .12, .04, o.lines);
    walls(f, inset(ring, -.12), H, H + .9, o.parapet || o.wall);
    rooftop(f, inset(ring, 3), H, Math.min(10, Math.round(Math.sqrt(Math.abs(c.p.length)) * 2)), Math.round(H * 97 + c.p[0][0]));
    return H + .9;
  }
  const brick = 0x9c4e3e, brickDark = 0x74362c, pink = 0xd9b9b5, beige = 0xd8cbb6, grey = 0xb9bcbd;
  function campus(id, name, at, h, floors, look) {
    models[id] = {name, at, minHeight: 4, height: h, floors, build: c => block(c, Object.assign({h, floors}, look))};
  }

  /* ---- 우송대학교 서캠퍼스(자양동). 분홍빛 석재 판과 회색 띠, 반듯한 격자 창(거리뷰 woosong-health-1,
     2026-11-02, 방위 182). 엔디컷 빌딩은 붉은 벽돌(woosong-endicott-0). 높이는 지도 값. ---- */
  const woosongPink = {wall: pink, glass: 0x627a8e, pitch: 2.4, fx: .68, fy: .58, frame: 0xf3efe9, lines: grey};
  const woosongBeige = Object.assign({}, woosongPink, {wall: beige});
  campus("kr:82:272:329", "우송대 보건의료과학관(W5)", [36.338092, 127.44504], 28.5, 7, woosongPink);
  campus("kr:82:272:382", "우송대 우송관(W7)", [36.337089, 127.445087], 18.5, 5, woosongBeige);
  campus("kr:82:272:403", "우송대 사회복지융합관(W10)", [36.33675, 127.443806], 18.5, 5, woosongPink);
  campus("kr:82:273:4", "우송대 학생회관(W16)", [36.336135, 127.445013], 25.5, 6, woosongBeige);
  campus("kr:82:272:330", "우송대 우송도서관(W1)", [36.338111, 127.446447], 33, 8, woosongBeige);
  campus("kr:82:272:362", "우송대 교양관(W6)", [36.337562, 127.445709], 46.5, 12, woosongPink);
  campus("kr:82:272:416", "우송대 우송예술회관(W18)", [36.33633, 127.446201], 51.5, 13, woosongPink);
  campus("kr:82:273:30", "우송대 SICA(W12)", [36.335577, 127.443827], 23, 6, woosongBeige);
  campus("kr:82:273:32", "우송대 식품건축관(W15)", [36.335489, 127.44533], 17, 4, woosongBeige);
  campus("kr:82:273:44", "우송대 Culinary Center(W14)", [36.335393, 127.444571], 13.5, 3, woosongBeige);
  campus("kr:82:272:415", "우송대 엔디컷 빌딩(W19)", [36.336589, 127.445556], 20.5, 5,
    {wall: brick, glass: 0x4a5560, pitch: 3.4, fx: .55, fy: .45, frame: 0xd9d4c9, lines: brickDark, plinth: 0x6f6a64});
  // 우송타워(W13): 정면 곡면 유리 커튼월과 회백색 판(woosong-tower-0, 2026-11-03, 방위 76).
  campus("kr:82:273:31", "우송대 우송타워(W13)", [36.335584, 127.444331], 18.5, 4,
    {wall: 0xd9dcdc, ribbon: 0x7d9fb4, mullion: 0xe6ecef, lobby: 4.5, lobbyGlass: 0x40535f, lines: 0xeef0f0});

  /* ---- 대전대학교(용운동): 짙은 붉은 벽돌과 흰 창틀 띠창(거리뷰 dju-applied-0, 2026-10-14). ---- */
  const dju = {wall: brickDark, glass: 0x48525b, pitch: 2.6, fx: .82, fy: .5, frame: 0xe4e1d9, lines: 0x8a4a3c, plinth: 0x6f6a64};
  campus("kr:84:273:22", "대전대 한의학관", [36.335386, 127.458847], 30, 7, dju);
  campus("kr:84:272:52", "대전대 인문사회관", [36.336815, 127.458927], 18.5, 5, dju);
  campus("kr:85:273:37", "대전대 기초과학관", [36.332836, 127.461427], 18.5, 5, dju);

  /* ---- 우송대 동캠퍼스(E1~E3): 회색 판과 띠창. 높이는 지도 값. ---- */
  const woosongEast = {wall: 0xcfd1cf, ribbon: 0x667e8f, mullion: 0xd9dee0, lobby: 4.5, lobbyGlass: 0x3d4e59, lines: 0xe9eaea};
  campus("kr:83:273:191", "우송대 테크노디자인센터(E1)", [36.334661, 127.451966], 36, 9, woosongEast);
  campus("kr:83:273:207", "우송대 국제경영센터(E2)", [36.334616, 127.452367], 34.5, 9, woosongEast);

  /* ---- 대전동부소방서(삼성동): 흰 판에 촘촘한 세로 루버, 1층 소방차 차고 칸(거리뷰 dongbu-fire-1,
     2026-10-21, 방위 103). 앞쪽 3층, 뒤쪽 고층부는 지도 외곽선이 하나라 한 높이(18 m)로 둔다. ---- */
  models["kr:81:272:83"] = {
    name: "대전동부소방서", en: "Daejeon Dongbu Fire Station", at: [36.339208, 127.437574], minHeight: 4, floors: 4, height: 16,
    build(c) {
      const f = c.frame(0, 0, 0), ring = ringOf(c.p), es = edges(ring), H = 16;
      // 차고는 서쪽 큰길(대전로) 쪽 긴 변.
      const front = es.filter(e => e.len > 20).reduce((m, e) => e.nx < m.nx ? e : m);
      prism(f, ring, 0, H, 0xe9ebec, 0x9c9f9f);
      band(f, ring, 0, .5, .03, 0x8f8f8a);
      const bays = Math.min(7, Math.floor((front.len - 6) / 5.2));
      // 차고 칸은 북쪽 끝부터(거리뷰에서 큰길 왼쪽), 나머지는 사무실 유리.
      const northStart = front.az < front.bz;
      for (let i = 0; i < bays; i++) {
        const a = 3 + i * 5.2, s = northStart ? a : front.len - a - 5.2;
        wallQuad(f, front, s + .6, s + 4.6, 0, 5, .04, 0x2b2f33);
        wallQuad(f, front, s + .6, s + 4.6, .4, 2.4, .06, 0xb8322a);
      }
      const rest = 3 + bays * 5.2;
      if (northStart) wallQuad(f, front, rest + .6, front.len - 1, .6, 4.4, .04, 0x45596a);
      else wallQuad(f, front, 1, front.len - rest - .6, .6, 4.4, .04, 0x45596a);
      // 2~3층: 흰 판에 가로 띠창과 듬성한 세로 루버.
      for (const y of [6.6, 10.4]) band(f, ring, y, y + 1.8, .05, 0x6f8597, e => e.len > 6);
      windows(f, ring, 6.6, 12.2, 1, 1.4, .1, 1, .12, 0xf4f5f5, {margin: 0, minLen: 6});
      band(f, ring, 13.8, 14.3, .06, 0xd9dcdd);
      signOnEdge(c, "donggu-fire", front, northStart ? front.len - 14 : 14, 15.1, 1.5, "대전동부소방서", "#c8372d");
      walls(f, inset(ring, -.12), H, H + .9, 0xf0f1f1);
      rooftop(f, inset(ring, 4), H, 6, 6863);
      return H + .9;
    }
  };

  /* ---- 대전동부경찰서(가양동): 회백색 6층, 층마다 가로 띠창, 가운데 세로 유리 계단실(거리뷰
     dongbu-police-0, 2026-10-13, 방위 171). 앞마당 주차 차양은 거리 작업 뒤에. ---- */
  models["kr:81:276:51"] = {
    name: "대전동부경찰서", en: "Daejeon Dongbu Police Station", at: [36.321699, 127.440626], minHeight: 4, floors: 6, height: 23,
    build(c) {
      const top = block(c, {h: 23, floors: 6, wall: 0xd6d8d6, ribbon: 0x5d7488, mullion: 0xc7ccce, lobby: 4.5, lobbyGlass: 0x3d4e59});
      const f = c.frame(0, 0, 0), ring = ringOf(c.p);
      const main = edges(ring).reduce((m, e) => e.len > m.len ? e : m);
      signOnEdge(c, "donggu-police", main, 14, 21.6, 1.8, "대전동부경찰서", "#22324a");
      for (const e of [main]) {
        wallQuad(f, e, e.len / 2 - 3, e.len / 2 + 3, 0, 24.5, .35, 0x6f8ea3);
        for (let y = 2; y < 24; y += 1.2) wallQuad(f, e, e.len / 2 - 3, e.len / 2 + 3, y, y + .1, .4, 0xd6dbde);
      }
      return Math.max(top, 24.5);
    }
  };

  /* ---- 판암퍼스트타워(판암동): 10층 상가 건물, 층마다 청록 유리 띠와 회색 띠, 층마다 병원, 학원 간판
     판(거리뷰 panam-first-1, 2026-10-13, 방위 24). 간판 글자는 넣지 않고 판 색만. ---- */
  models["kr:85:277:9"] = {
    name: "판암퍼스트타워", en: "Panam First Tower", at: [36.31793, 127.460279], minHeight: 8, floors: 10, height: 36.5,
    build(c) {
      const top = block(c, {h: 36.5, floors: 9, wall: 0xc9cccd, ribbon: 0x5f8590, mullion: 0xd5dadc, lobby: 5, lobbyGlass: 0x34444d});
      const f = c.frame(0, 0, 0), ring = ringOf(c.p), fh = (36.5 - 5) / 9;
      const colors = [0xf2d04a, 0x2856a6, 0xf4f4f2, 0xf4f4f2, 0x2856a6, 0xd2382c, 0x2f8f4e, 0x1f2c55];
      let s = 8517;
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (const e of edges(ring)) {
        if (e.len < 10) continue;
        for (let k = 0; k < 7; k++) {
          const y = 5 + k * fh + fh * .05;
          for (let x = 1; x < e.len - 4; ) {
            const w = 3 + rnd() * 6;
            if (rnd() < .75 && x + w < e.len - 1) wallQuad(f, e, x, x + w, y + fh * .04, y + fh * (.3 + rnd() * .25), .15, colors[Math.floor(rnd() * colors.length)]);
            x += w + .5 + rnd() * 2;
          }
        }
        wallQuad(f, e, .5, e.len - .5, 3.6, 4.9, .2, colors[Math.floor(rnd() * colors.length)]);
      }
      return top;
    }
  };

  /* ---- 솔브릿지국제경영대학(우송대, 삼성동). 지도 외곽선 북쪽 끝에 회색 석재 탑(약 15층), 좁은 면에
     둥근 창 세로 줄, 넓은 면은 짙은 유리(거리뷰 solbridge-1, 2026-10-16, 방위 204). 남동쪽은 낮은 곡면 지붕
     강당(solbridge-far, 2026-11-02, 방위 300). 탑 크기와 층수는 거리뷰로 어림. ---- */
  models["kr:80:272:137"] = {
    name: "솔브릿지국제경영대학", en: "SolBridge International School of Business", at: [36.338498, 127.432347],
    minHeight: 8, floors: 15, height: 60,
    build(c) {
      const M = window.KaistDaejeonModels, r = M.fit(c.p);
      // u축이 북쪽(지도 z가 작은 쪽)을 향하게.
      const flip = Math.sin(r.a) > 0 ? Math.PI : 0, f = c.frame(r.cx, r.cz, r.a + flip);
      const W = r.w / 2, D = r.d / 2, stone = 0xc4c7c8, glass = 0x3e4f63, roof = 0x9c9f9f;
      // 낮은 부분: 외곽선 전체 2층, 곡면 지붕 느낌으로 위를 두 번 좁힘.
      const g = c.frame(0, 0, 0), ring = ringOf(c.p);
      prism(g, ring, 0, 8, 0xd8dadb, roof);
      windows(g, ring, 1, 7.5, 2, 4, .5, .5, .05, 0x5b6b77, {minLen: 8});
      prism(g, inset(ring, 3), 8, 10, 0xc9ced2, 0xc9ced2);
      prism(g, inset(ring, 8), 10, 11.2, 0xc9ced2, 0xbfc4c7);
      // 탑: 북쪽 끝 40 x 22 m.
      const tl = Math.min(40, r.w * .55), td = Math.min(11, D - 1), u0 = W - tl, H = 60;
      f.box(u0, W, 0, H, -td, td, stone, roof);
      // 긴 면: 남쪽 절반은 석재에 둥근 창 세로 줄, 북쪽 절반은 짙은 유리. 짧은 면은 석재와 창 두 줄.
      const um = u0 + tl * .48;
      const toS = (side, a, b) => side === "+v" ? [-b, -a] : [a, b];
      for (const s of f.sides(u0, W, -td, td)) {
        const long = s.side === "-v" || s.side === "+v";
        if (long) {
          const [g0, g1] = toS(s.side, um, W - .8);
          f.panel(s.side, s.plane, g0, g1, 4, H - 2, .05, glass);
          for (let y = 7.9; y < H - 2; y += 3.9) f.panel(s.side, s.plane, g0, g1, y - .2, y, .08, 0x8d979e);
        }
        const [a0, a1] = long ? toS(s.side, u0, um) : [s.s0, s.s1];
        for (const k of [.22, .5, .78]) for (let y = 6; y < H - 3; y += 3.9) {
          const x = a0 + (a1 - a0) * k;
          f.panel(s.side, s.plane, x - .75, x + .75, y - .2, y + 1.3, .03, 0xd2d5d6);
          f.panel(s.side, s.plane, x - .55, x + .55, y, y + 1.1, .05, 0x33424f);
        }
      }
      f.box(W - tl * .6, W - 2, H, H + 4, -td + 2, td - 2, 0xc3c6c8, 0xb0b4b6);
      return H + 4;
    }
  };

  window.KaistDaejeonModels.register({models, heights});
})();
