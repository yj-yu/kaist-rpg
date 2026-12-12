/* 서구 둔산 둘레(만년, 월평, 갈마, 탄방) 건물 수작업 모델. daejeon-models.js 등록부에 얹는다.
   둔산 핵심(시청, 정부청사, 타임월드 블록)은 daejeon-dunsan.js. 근거(거리뷰 촬영 지점, 촬영일, 공개 자료)는
   docs/realism/seogu-ring.md. 외곽선(보행 충돌)은 지도 그대로 두고 그 위를 손으로 그린다.
   외곽선이 복잡한 건물은 외곽선을 그대로 세워 올리고(prism), 창과 띠는 변마다 붙인다. */
(function () {
  "use strict";

  /* --- 외곽선을 따라 그리는 도구. 좌표는 지도 x,z 그대로(c.frame(0,0,0)), y는 1층 바닥 기준. --- */
  function inside(x, z, ring) {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[j];
      if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) hit = !hit;
    }
    return hit;
  }
  // 변마다 바깥 방향 단위 법선(nx,nz)과 길이 방향(ux,uz).
  function edges(ring) {
    const out = [];
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i], [ex, ez] = ring[(i + 1) % ring.length];
      const dx = ex - x, dz = ez - z, len = Math.hypot(dx, dz);
      if (len < .3) continue;
      const ux = dx / len, uz = dz / len;
      let nx = uz, nz = -ux;
      if (inside(x + dx / 2 + nx * .4, z + dz / 2 + nz * .4, ring)) { nx = -nx; nz = -nz; }
      out.push({x, z, ex, ez, len, ux, uz, nx, nz});
    }
    return out;
  }
  // 바라는 바깥 방향(want)으로 감긴 면 하나.
  function face(f, pts, color, want) {
    const [a, b, c] = pts;
    const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2];
    const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2];
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    f.quad(n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0 ? pts.slice().reverse() : pts, color);
  }
  // 변 e 위 s0..s1(변 시작점에서 잰 길이), y0..y1 판. out은 벽에서 바깥으로 띄운 거리.
  function strip(f, e, s0, s1, y0, y1, out, color) {
    s0 = Math.max(0, s0); s1 = Math.min(e.len, s1);
    if (s1 - s0 < .05 || y1 - y0 < .02) return;
    const ax = e.x + e.ux * s0 + e.nx * out, az = e.z + e.uz * s0 + e.nz * out;
    const bx = e.x + e.ux * s1 + e.nx * out, bz = e.z + e.uz * s1 + e.nz * out;
    face(f, [[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], color, [e.nx, 0, e.nz]);
  }
  // 외곽선을 세운 덩어리: 벽과 평지붕.
  function prism(f, ring, y0, y1, wall, roof) {
    for (const e of edges(ring)) strip(f, e, 0, e.len, y0, y1, 0, wall);
    if (!roof) return;
    const T = window.THREE;
    const tris = T.ShapeUtils.triangulateShape(ring.map(([x, z]) => new T.Vector2(x, z)), []);
    for (const [a, b, c] of tris) face(f, [a, b, c].map(i => [ring[i][0], y1, ring[i][1]]), roof, [0, 1, 0]);
  }
  // 외곽선을 d만큼 안으로 줄인 고리(볼록하지 않아도 꼭짓점마다 두 변 법선 평균으로 민다).
  function shrink(ring, d) {
    const es = edges(ring);
    if (es.length !== ring.length) return ring;
    return ring.map((q, i) => {
      const a = es[(i + es.length - 1) % es.length], b = es[i];
      let nx = a.nx + b.nx, nz = a.nz + b.nz;
      const k = Math.hypot(nx, nz) || 1; nx /= k; nz /= k;
      const cos = Math.max(.5, nx * b.nx + nz * b.nz);
      return [q[0] - nx * d / cos, q[1] - nz * d / cos];
    });
  }
  // 변마다 같은 간격 창(pitch 간격, w 폭), rows줄. 짧은 변(min 미만)은 건너뛴다.
  function windows(f, ring, {y0, rise, rows, pitch, w, h, color, min = 6, margin = 1.2, frame, skip}) {
    for (const e of edges(ring)) {
      if (e.len < min || (skip && skip(e))) continue;
      const span = e.len - 2 * margin, n = Math.max(1, Math.floor(span / pitch)), step = span / n;
      for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
        const s = margin + step * (i + .5), y = y0 + rise * r;
        if (frame) strip(f, e, s - w / 2 - .18, s + w / 2 + .18, y - .18, y + h + .18, .03, frame);
        strip(f, e, s - w / 2, s + w / 2, y, y + h, .06, color);
      }
    }
  }
  // 모든 변에 수평 띠(코니스, 줄눈).
  function band(f, ring, y0, y1, out, color, min = 0) {
    for (const e of edges(ring)) if (e.len >= min) strip(f, e, -out, e.len + out, y0, y1, out, color);
  }
  // 정다각형 기둥(원통 유리 계단실 등).
  function drum(f, x, z, r, y0, y1, color, roof, sides = 12) {
    const ring = [];
    for (let i = 0; i < sides; i++) { const a = i / sides * Math.PI * 2; ring.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); }
    prism(f, ring, y0, y1, color, roof);
    return ring;
  }
  // 씨앗 난수(모델마다 같은 무늬).
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  // 외곽선 중심(꼭짓점 평균)과 축정렬 범위.
  function boxOf(p) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    return {x0, x1, z0, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2};
  }

  const models = Object.create(null);

  /* --- 대전시립미술관(만년동). 지하 1층, 지상 2층이지만 전시실 층고가 높아 덩어리가 크다.
     거리뷰(서쪽 주차장에서 동쪽, 2026-04-21): 창 없는 베이지 석재 판 벽, 가운데 반입구 큰 셔터가 있는
     높은 상자, 낮은 석재 담. 높이는 사람, 승용차와 비교한 추정(본동 약 14 m, 높은 상자 약 21 m). */
  models["kr:71:266:12"] = {
    name: "대전시립미술관", en: "Daejeon Museum of Art", at: [36.36675, 127.38576], minHeight: 8, floors: 2, height: 21,
    build(c) {
      const f = c.frame(0, 0, 0), p = c.p, B = boxOf(p);
      const stone = 0xcdc5b5, joint = 0xb5ad9e, shade = 0xc0b8a8, roof = 0x9c9a92, glass = 0x5d7380;
      prism(f, p, 0, 14, stone, roof);
      // 석재 판 줄눈: 1.5 m마다 가는 띠.
      if (c.detail) for (let y = 1.5; y < 14; y += 1.5) band(f, p, y - .05, y + .05, .02, joint, 4);
      band(f, p, 13.4, 14, .15, shade);
      // 가운데 높은 상자(전시실 천장, 반입구).
      const w = (B.x1 - B.x0) * .18, d = (B.z1 - B.z0) * .3;
      const core = [[B.cx - w, B.cz - d], [B.cx + w, B.cz - d], [B.cx + w, B.cz + d], [B.cx - w, B.cz + d]];
      prism(f, core, 14, 21, stone, roof);
      band(f, core, 20.4, 21, .12, shade);
      // 남쪽 정면 가운데 유리 현관과 차양.
      for (const e of edges(p)) {
        if (e.nz < .8 || e.len < 20) continue;
        const m = e.len / 2;
        strip(f, e, m - 7, m + 7, 0, 6.5, .08, glass);
        strip(f, e, m - 8, m + 8, 6.5, 7.2, 1.6, shade);
      }
      // 서쪽 반입구 셔터.
      for (const e of edges(core)) if (e.nx < -.8) strip(f, e, e.len / 2 - 4, e.len / 2 + 4, 0, 7, 0, 0x8f8e88);
      return 21;
    }
  };

  /* --- 대전예술의전당(만년동). 거리뷰(동쪽 주차장, 2026-04-21): 거친 회색 베이지 석재 쌓기 벽에 작은
     네모 창이 층마다 줄지어 있고, 모서리에 둥근 유리 계단실. 아트홀 무대탑이 저층부 위로 높이 솟는다.
     층수와 무대탑 높이는 공개 자료에 없어 사진 비례로 추정(저층부 4층 약 17 m, 무대탑 약 33 m). */
  models["kr:71:266:16"] = {
    name: "대전예술의전당", en: "Daejeon Arts Center", at: [36.36661, 127.38383], minHeight: 5, floors: 4, height: 33,
    build(c) {
      const f = c.frame(0, 0, 0), p = c.p, B = boxOf(p);
      const stone = 0xbab0a6, course = 0xa39a90, trim = 0xcfc7ba, roof = 0x8e8c86, win = 0x58666f, frameC = 0xe6e2da;
      const glass = 0x7fa0ad;
      prism(f, p, 0, 17, stone, roof);
      if (c.detail) for (let y = .9; y < 16; y += .9) band(f, p, y - .06, y + .06, .02, course, 8);
      windows(f, p, {y0: 1.4, rise: 3.9, rows: 4, pitch: 4.2, w: .9, h: 1.25, color: win, frame: frameC, min: 10, margin: 3});
      band(f, p, 16.3, 17.2, .3, trim);
      // 아트홀 무대탑과 앙상블홀 무대탑.
      const tw = (B.x1 - B.x0) * .16, td = (B.z1 - B.z0) * .2;
      const fly = [[B.cx - tw, B.cz - td], [B.cx + tw, B.cz - td], [B.cx + tw, B.cz + td], [B.cx - tw, B.cz + td]];
      prism(f, fly, 17, 33, stone, roof);
      if (c.detail) for (let y = 18; y < 33; y += .9) band(f, fly, y - .06, y + .06, .02, course);
      band(f, fly, 32.3, 33.2, .25, trim);
      const ex = B.cx + (B.x1 - B.x0) * .28, ez = B.cz + (B.z1 - B.z0) * .1;
      const fly2 = [[ex - 10, ez - 9], [ex + 10, ez - 9], [ex + 10, ez + 9], [ex - 10, ez + 9]];
      if (fly2.every(([x, z]) => inside(x, z, p))) { prism(f, fly2, 17, 25, stone, roof); band(f, fly2, 24.4, 25.2, .2, trim); }
      // 둥근 유리 계단실: 가장 긴 동쪽 변 안쪽 끝.
      const east = edges(p).filter(e => e.nx > .6).sort((a, b) => b.len - a.len)[0];
      if (east) {
        const x = east.ex - east.nx * 4 - east.ux * 5, z = east.ez - east.nz * 4 - east.uz * 5;
        const ring = drum(f, x, z, 4.2, 0, 18.5, glass, roof, 14);
        band(f, ring, 18.5, 19.2, .1, trim);
        if (c.detail) for (let y = 3.6; y < 18; y += 3.6) band(f, ring, y - .1, y + .1, .02, 0x5a6c74);
      }
      return 33;
    }
  };

  /* --- 이응노미술관(만년동). 거리뷰(남동쪽 뒷길, 2026-04-21): 흰 노출 콘크리트 1층 몸통 위로 유리 띠창,
     얇은 평지붕이 크게 내밀고, 흰 세로 살 가림막, 붉은 벽돌 기계실. 단층, 높이 약 8.5 m. */
  models["kr:72:266:3"] = {
    name: "이응노미술관", en: "Lee Ungno Museum", at: [36.3669, 127.38702], minHeight: 4, floors: 1, height: 8.5,
    build(c) {
      const r = window.KaistDaejeonModels.fit(c.p), f = c.frame(r.cx, r.cz, r.a), w = r.w / 2, d = r.d / 2;
      const white = 0xe9e6df, concrete = 0xd9d6cf, glass = 0x5f7581, slab = 0xf2f0ea, brick = 0x9a5440, louver = 0xf4f3ef;
      f.box(-w, w, 0, 6, -d, d, white, slab);
      f.box(-w + .6, w - .6, 6, 7.8, -d + .6, d - .6, glass, slab);
      f.box(-w - 1.2, w + 1.2, 7.8, 8.5, -d - 1.2, d + 1.2, slab, 0xbdbab3, slab);
      for (const s of f.sides(-w, w, -d, d)) {
        // 세로 살 가림막: 긴 변 가운데 구간.
        if (s.side[1] === "v" && c.detail) {
          const a = s.s0 + (s.s1 - s.s0) * .35, b = s.s1 - (s.s1 - s.s0) * .2;
          for (let x = a; x < b; x += .55) f.panel(s.side, s.plane, x, x + .16, .9, 6, .35, louver);
        }
        f.panel(s.side, s.plane, s.s0, s.s1, 0, .9, .25, concrete);
        f.grid(s.side, s.plane, s.s0 + 2, s.s0 + (s.s1 - s.s0) * .3, 2.4, 3.6, 2, 1, .7, .9, .05, glass);
      }
      f.box(w - 9, w - 1, 0, 5.5, d + .1, d + 4, brick, 0x8f8a82);
      return 8.5;
    }
  };

  /* --- 대전시립연정국악원(만년동). 거리뷰(남쪽 주차장 입구, 2026-10-26): 회색 판석 덩어리 둘, 사이에 유리
     로비와 넓은 계단. 창은 크기가 다른 가로 네모가 엇갈린 무늬. 높이 약 24 m(5층 상당), 지도 29.5 m. */
  models["kr:72:266:8"] = {
    name: "대전시립연정국악원", en: "Daejeon Yeonjeong Korean Traditional Music Center", at: [36.36632, 127.38937], minHeight: 8, floors: 5, height: 24,
    build(c) {
      const f = c.frame(0, 0, 0), p = c.p, B = boxOf(p);
      const grey = 0xa9a9a6, light = 0xc2c2bf, win = 0x3e5468, glass = 0x86a6b6, roof = 0x8a8a86, white = 0xe8e8e4;
      prism(f, p, 0, 24, grey, roof);
      band(f, p, 23.3, 24.2, .15, light);
      // 엇갈린 가로창 무늬(씨앗 고정).
      const rand = rng(8937);
      for (const e of edges(p)) {
        if (e.len < 8) continue;
        for (let y = 3.6; y < 22; y += 2.9) {
          let s = 1 + rand() * 3;
          while (s < e.len - 2) {
            const w = 2.5 + rand() * 5.5;
            if (rand() < .7) strip(f, e, s, Math.min(s + w, e.len - 1), y, y + 1.8, .06, win);
            s += w + .8 + rand() * 2.2;
          }
        }
      }
      // 남쪽 가운데 유리 로비(두 덩어리 사이), 위 흰 간판 판.
      const south = edges(p).filter(e => e.nz > .8).sort((a, b) => b.len - a.len)[0];
      if (south) {
        const m = south.len * .5;
        strip(f, south, m - 6, m + 6, 0, 16, .3, glass);
        for (let y = 3.2; y < 16; y += 3.2) strip(f, south, m - 6, m + 6, y - .12, y + .12, .35, 0x6e7c84);
        strip(f, south, m - 6.5, m + 6.5, 16, 17, .4, white);
      }
      void B;
      return 24;
    }
  };

  /* --- 평송청소년수련원(만년동). 거리뷰(둔산대로 쪽 광장, 2026-10-22): 넓은 계단 광장 뒤 흰 저층 건물,
     층마다 얇은 흰 처마 판이 길게 나오고 1층은 어두운 유리. 3층, 약 13 m. 지도는 38.5 m, 11층이었다. */
  models["kr:73:266:3"] = {
    name: "평송청소년수련원", en: "Pyeongsong Youth Center", at: [36.36592, 127.39186], minHeight: 6, floors: 3, height: 13,
    build(c) {
      const f = c.frame(0, 0, 0), p = c.p;
      const white = 0xeceae4, eave = 0xf6f5f1, dark = 0x34414a, win = 0x4c5f6c, roof = 0x9a9891;
      const inner = shrink(p, 1.2);
      prism(f, inner, 0, 4.2, dark, false);
      prism(f, p, 4.2, 12, white, roof);
      band(f, p, 4.2, 4.7, 1.6, eave);
      band(f, p, 8.1, 8.5, 1.2, eave);
      band(f, p, 12, 12.8, 1.8, eave);
      windows(f, p, {y0: 5.6, rise: 3.9, rows: 2, pitch: 2.6, w: 1.9, h: 1.6, color: win, min: 8});
      // 가운데 계단실 덩어리(조금 높다).
      const B = boxOf(p);
      const core = [[B.cx - 7, B.cz - 6], [B.cx + 7, B.cz - 6], [B.cx + 7, B.cz + 6], [B.cx - 7, B.cz + 6]];
      if (core.every(([x, z]) => inside(x, z, p))) prism(f, core, 12, 15.5, white, roof);
      return 15.5;
    }
  };

  /* --- 아르누보팰리스(탄방동 둔산중로). 거리뷰(서쪽 둔산중로, 2026-11-11): 2층 석재 저층부에 아치 두 개,
     위로 크림색 판에 어두운 틀 창, 가운데 청색 유리 커튼월 띠, 꼭대기 코니스. OSM 20층. 지도 82.5 m, 24층. */
  models["kr:72:270:27"] = {
    name: "아르누보팰리스", en: "Art Nouveau Palace", at: [36.34843, 127.3872], minHeight: 30, floors: 20, height: 67,
    build(c) {
      const r = window.KaistDaejeonModels.fit(c.p), f = c.frame(r.cx, r.cz, r.a), w = r.w / 2, d = r.d / 2;
      const cream = 0xe6dfcf, stone = 0xd7cdb7, frameC = 0x5d6064, glass = 0x5c85a6, win = 0x6b8496, roof = 0x9e9a90;
      const podium = 9, floor = 3.0, rows = 18, top = podium + rows * floor, crown = top + 2.6;
      f.box(-w, w, 0, podium, -d, d, stone, roof);
      f.box(-w + .8, w - .8, podium, crown, -d + .8, d - .8, cream, roof);
      for (const s of f.sides(-w + .8, w - .8, -d + .8, d - .8)) {
        const span = s.s1 - s.s0, g = Math.min(9, span * .22), m = (s.s0 + s.s1) / 2;
        const long = span > 30;
        const left = long ? m - g / 2 : s.s1, right = long ? m + g / 2 : s.s1;
        const cols = Math.max(2, Math.round((left - s.s0 - 1.5) / 2.6));
        f.grid(s.side, s.plane, s.s0 + 1, left - 1, podium + .4, top, cols, rows, .7, .62, .03, frameC);
        f.grid(s.side, s.plane, s.s0 + 1, left - 1, podium + .4, top, cols, rows, .56, .5, .06, win);
        if (long) {
          f.grid(s.side, s.plane, right + 1, s.s1 - 1, podium + .4, top, cols, rows, .7, .62, .03, frameC);
          f.grid(s.side, s.plane, right + 1, s.s1 - 1, podium + .4, top, cols, rows, .56, .5, .06, win);
          f.panel(s.side, s.plane, left, right, podium, top + 1.2, .25, glass);
          f.grid(s.side, s.plane, left, right, podium, top, 4, rows, .06, 1, .3, 0x45535e);
        }
        f.panel(s.side, s.plane, s.s0 - .3, s.s1 + .3, top, top + .7, .4, stone);
        f.panel(s.side, s.plane, s.s0 - .3, s.s1 + .3, crown - .5, crown, .5, stone);
      }
      // 저층부: 1층 유리 가게, 2층 창, 아치 두 개(긴 변 가운데).
      for (const s of f.sides(-w, w, -d, d)) {
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, .3, 3.9, Math.round((s.s1 - s.s0) / 5), 1, .82, .92, .05, 0x3f4b54);
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, 4.8, 8, Math.round((s.s1 - s.s0) / 3.4), 1, .6, .8, .05, win);
        f.panel(s.side, s.plane, s.s0, s.s1, 4.1, 4.6, .3, 0xc8bea6);
        if (s.side[1] === "v") {
          const m = (s.s0 + s.s1) / 2;
          for (const o of [-4.5, 4.5]) {
            f.panel(s.side, s.plane, m + o - 3, m + o + 3, 0, 8.6, .35, 0xe3dccb);
            f.panel(s.side, s.plane, m + o - 2.2, m + o + 2.2, .2, 7.6, .45, 0x4e6575);
          }
        }
      }
      return crown;
    }
  };

  /* --- 트레이더스 홀세일 클럽 월평점. 거리뷰(한밭대로, 2026-11-06): 흰 띠 난간과 어두운 틈이 층마다
     번갈아 드는 주차 건물 모양, 지붕 테두리는 연두색 띠. 지상 5단, 약 21 m. */
  models["kr:67:268:19"] = {
    name: "트레이더스 홀세일 클럽 월평점", en: "Traders Wholesale Club Wolpyeong", at: [36.35772, 127.36287], minHeight: 8, floors: 5, height: 21,
    build(c) {
      const f = c.frame(0, 0, 0), p = c.p;
      const white = 0xeef0ee, gap = 0x50585e, green = 0x8fbf6a, roof = 0x8d918c, base = 0xd9dad6;
      const inner = shrink(p, .8);
      prism(f, inner, 0, 20, gap, roof);
      prism(f, p, 0, 4.5, base, false);
      for (let y = 6.6; y < 20; y += 3.4) band(f, p, y, y + 1.1, 0, white);
      // 틈 사이 흰 기둥(약 8 m 간격).
      for (const e of edges(p)) for (let s = 4; s < e.len - 2; s += 8) strip(f, e, s - .35, s + .35, 4.5, 20, 0, white);
      band(f, p, 19.8, 21, .05, green);
      // 모서리 계단실.
      const B = boxOf(p);
      for (const [x, z] of [[B.x0 + 5, B.z0 + 5], [B.x1 - 5, B.z1 - 5]])
        if (inside(x, z, p)) prism(f, [[x - 3, z - 3], [x + 3, z - 3], [x + 3, z + 3], [x - 3, z + 3]], 0, 23.5, white, roof);
      return 21;
    }
  };

  /* 실제 층수로 높이와 층수만 고치는 건물(모양은 기본 렌더러). 층수는 OSM building:levels와 거리뷰
     관찰(streetview/observations), 층고는 사무실 3.9 m, 오피스텔 3.2 m, 상가 4.2 m 가정. */
  const heights = {
    "kr:71:270:34": {name: "SK텔레콤 신둔산사옥", at: [36.34719, 127.38414], floors: 20, height: 82},   // 지도 95 m, 27층
    "kr:71:270:33": {name: "SK텔레콤 둔산사옥(구)", at: [36.34718, 127.3835], floors: 5, height: 21},   // 지도 28.5 m
    "kr:72:270:57": {name: "세이백화점 탄방점", at: [36.34717, 127.38885], floors: 7, height: 30},     // 지도 35.5 m, 10층
    "kr:71:270:36": {name: "녹원유치원", at: [36.34687, 127.38141], floors: 1, height: 4.5},          // 지도 15.5 m
    "kr:70:266:40": {name: "워쉽센터", at: [36.3664, 127.38001], floors: 5, height: 22},              // 지도 56 m, 16층
    "kr:70:267:39": {name: "스타게이트빌딩", at: [36.3619, 127.37894], floors: 15, height: 58},       // 지도 70.5 m, 20층
    "kr:70:267:53": {name: "우림필유오피스텔", at: [36.36149, 127.37894], floors: 15, height: 49},    // 지도 60.5 m
    "kr:71:265:29": {name: "리체스오피스텔", at: [36.36843, 127.38259], floors: 12, height: 40}       // 지도 48 m
  };

  window.KaistDaejeonModels.register({models, heights});
})();
