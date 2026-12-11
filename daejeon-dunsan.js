/* 둔산 도심 건물 수작업 모델. 캠퍼스 realism-*.js처럼 건물마다 덩어리, 층, 창 리듬, 차양,
   옥상을 손으로 적는다. 근거(공개 자료, 거리뷰 촬영 지점)는 docs/realism/dunsan-buildings.md.
   daejeon-buildings.js가 스트리밍 타일을 그릴 때 아래 id의 건물만 이 모델로 바꾼다.
   외곽선(보행 충돌)은 지도 그대로 두고, 높이와 층수만 실제 값으로 고친다. */
(function () {
  "use strict";

  const models = Object.create(null);

  /* 좌표계: 원점 (ox,oz), 각도 a 방향이 지역 u축, 그 왼쪽 90도가 v축(지도 z와 같은 손잡이).
     y는 건물 1층 바닥(grade) 기준. */
  function frame(out, palette, ox, oz, a, grade) {
    const cu = Math.cos(a), su = Math.sin(a);
    const world = (u, y, v) => [ox + u * cu - v * su, grade + y, oz + u * su + v * cu];
    function quad(points, color, normal) {
      const p = points.map(q => world(...q));
      let nx, ny, nz;
      if (normal) {
        const [lu, ly, lv] = normal;
        nx = lu * cu - lv * su; ny = ly; nz = lu * su + lv * cu;
      } else {
        // Same handedness as the triangle winding below (first, i+1, i).
        const [a0, c0, b0] = p;
        const ux = b0[0] - a0[0], uy = b0[1] - a0[1], uz = b0[2] - a0[2];
        const vx = c0[0] - a0[0], vy = c0[1] - a0[1], vz = c0[2] - a0[2];
        nx = uy * vz - uz * vy; ny = uz * vx - ux * vz; nz = ux * vy - uy * vx;
      }
      const len = Math.hypot(nx, ny, nz) || 1;
      const tint = palette(color);
      const first = out.vertex(...p[0], nx / len, ny / len, nz / len, tint);
      for (const q of p.slice(1)) out.vertex(...q, nx / len, ny / len, nz / len, tint);
      for (let i = 1; i < p.length - 1; i++) out.index.push(first, first + i + 1, first + i);
    }
    // Axis-aligned box in the local frame. Faces are wound so they point outward.
    function box(u0, u1, y0, y1, v0, v1, color, top = color, bottom = false) {
      if (u1 <= u0 || y1 <= y0 || v1 <= v0) return;
      quad([[u0, y0, v0], [u1, y0, v0], [u1, y1, v0], [u0, y1, v0]], color, [0, 0, -1]);
      quad([[u1, y0, v1], [u0, y0, v1], [u0, y1, v1], [u1, y1, v1]], color, [0, 0, 1]);
      quad([[u1, y0, v0], [u1, y0, v1], [u1, y1, v1], [u1, y1, v0]], color, [1, 0, 0]);
      quad([[u0, y0, v1], [u0, y0, v0], [u0, y1, v0], [u0, y1, v1]], color, [-1, 0, 0]);
      if (top) quad([[u0, y1, v0], [u1, y1, v0], [u1, y1, v1], [u0, y1, v1]], top, [0, 1, 0]);
      if (bottom) quad([[u0, y0, v1], [u1, y0, v1], [u1, y0, v0], [u0, y0, v0]], bottom, [0, -1, 0]);
    }
    /* A flat panel on one side of a box: side is "-v","+v","-u","+u". s0..s1 runs along the
       face from left to right as seen from outside. depth pushes it out from the wall. */
    function panel(side, plane, s0, s1, y0, y1, depth, color) {
      if (s1 <= s0 || y1 <= y0) return;
      const d = depth;
      if (side === "-v") quad([[s0, y0, plane - d], [s1, y0, plane - d], [s1, y1, plane - d], [s0, y1, plane - d]], color, [0, 0, -1]);
      else if (side === "+v") quad([[-s0, y0, plane + d], [-s1, y0, plane + d], [-s1, y1, plane + d], [-s0, y1, plane + d]], color, [0, 0, 1]);
      else if (side === "+u") quad([[plane + d, y0, s0], [plane + d, y0, s1], [plane + d, y1, s1], [plane + d, y1, s0]], color, [1, 0, 0]);
      else quad([[plane - d, y0, -s0], [plane - d, y0, -s1], [plane - d, y1, -s1], [plane - d, y1, -s0]], color, [-1, 0, 0]);
    }
    /* Repeating windows: cols x rows cells between s0..s1 and y0..y1, each filled fx, fy. */
    function grid(side, plane, s0, s1, y0, y1, cols, rows, fx, fy, depth, color, skip) {
      const pitch = (s1 - s0) / cols, rise = (y1 - y0) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (skip && skip(c, r)) continue;
        const s = s0 + pitch * (c + (1 - fx) / 2), y = y0 + rise * (r + (1 - fy) / 2);
        panel(side, plane, s, s + pitch * fx, y, y + rise * fy, depth, color);
      }
    }
    /* Faces of a box [u0,u1]x[v0,v1] seen from outside, with signed s ranges for panel(). */
    function sides(u0, u1, v0, v1) {
      return [
        {side:"-v", plane:v0, s0:u0, s1:u1},
        {side:"+u", plane:u1, s0:v0, s1:v1},
        {side:"+v", plane:v1, s0:-u1, s1:-u0},
        {side:"-u", plane:u0, s0:-v1, s1:-v0}
      ];
    }
    return {world, quad, box, panel, grid, sides};
  }

  // Shared helpers that read a mapped outline.
  function edgesOf(p) {
    return p.map(([x, z], i) => {
      const [ex, ez] = p[(i + 1) % p.length], dx = ex - x, dz = ez - z, len = Math.hypot(dx, dz);
      return {x, z, ex, ez, len, a: Math.atan2(dz, dx)};
    }).filter(e => e.len > .05);
  }
  /* Rectangle that fits the outline in a frame aligned with its longest edge. */
  function fit(p, angle) {
    const e = edgesOf(p);
    const a = angle ?? e.reduce((m, q) => q.len > m.len ? q : m).a;
    const cu = Math.cos(a), su = Math.sin(a);
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const [x, z] of p) {
      const u = x * cu + z * su, v = -x * su + z * cu;
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
    }
    const ou = (u0 + u1) / 2, ov = (v0 + v1) / 2;
    return {a, cx: ou * cu - ov * su, cz: ou * su + ov * cu, w: u1 - u0, d: v1 - v0};
  }

  /* --- 정부대전청사 1~4동: 20층, 91.9 m, 층고 4.2 m(1층 5.4 m). 2x2 배치, 지도 외곽선이
     정북에서 45도 돌아간 정사각형(약 43 m). 외벽은 회색. 창, 옥상 세부는 거리뷰 대조 전 임시값. */
  function governmentTower(c) {
    const r = fit(c.p), f = c.frame(r.cx, r.cz, r.a), w = r.w / 2, d = r.d / 2;
    const stone = 0xa9aaa6, dark = 0x3f4a50, glass = 0x50646d, trim = 0xc4c4bd, roof = 0x8d918f;
    const lobby = 5.4, floor = 4.2, top = lobby + 19 * floor; // 85.2 m 슬래브, 옥탑까지 91.9 m
    const notch = 3.2; // 모서리를 들인 평면(임시)
    f.box(-w + notch, w - notch, 0, top, -d, d, stone, roof);
    f.box(-w, w, 0, top, -d + notch, d - notch, stone, roof);
    f.box(-w + .4, w - .4, 0, lobby - .3, -d + .4, d - .4, dark, false);
    for (const s of f.sides(-w, w, -d + notch, d - notch).filter(s => s.side[1] === "u"))
      paint(f, s, notch, top, lobby, floor);
    for (const s of f.sides(-w + notch, w - notch, -d, d).filter(s => s.side[1] === "v"))
      paint(f, s, notch, top, lobby, floor);
    function paint(f, s, inset, top, lobby, floor) {
      const s0 = s.s0 + inset, s1 = s.s1 - inset, cols = Math.round((s1 - s0) / 3.0);
      f.grid(s.side, s.plane, s0, s1, lobby, lobby + 19 * floor, cols, 19, .62, .52, .05, glass);
      f.grid(s.side, s.plane, s0, s1, .2, lobby - .4, Math.round(cols / 2), 1, .85, .9, .05, dark);
      f.panel(s.side, s.plane, s.s0, s.s1, top - 1.2, top, .12, trim);
    }
    // 옥탑 기계실과 테두리.
    f.box(-w * .45, w * .45, top, top + 6.7, -d * .45, d * .45, 0x9c9e9a, roof);
    return top + 6.7;
  }
  // 동마다 지도 외곽선 안에 드는 실제 위치(위도, 경도). 지도를 다시 만들어 id가 바뀌어도 이 점으로 찾는다.
  for (const [id, at, dong] of [["kr:71:267:5", [36.361658, 127.384443], "3동"], ["kr:71:267:6", [36.361646, 127.385352], "4동"],
    ["kr:71:267:8", [36.360897, 127.384449], "1동"], ["kr:71:267:9", [36.360887, 127.385364], "2동"]]) {
    models[id] = {name: "정부대전청사 " + dong, en: "Government Complex Daejeon", at, minHeight: 30, floors: 20, height: 91.9, build: governmentTower};
  }

  /* --- 캠코캐피탈타워(옛 충청은행 본점): 지상 21층, 109.05 m, 2000년. 화강석 외벽에 촘촘한 세로
     창, 위로 갈수록 세 번 들여 쌓은 단, 키 큰 꼭대기 층과 철골 퍼골라 왕관, 서쪽 면의 완만한
     곡면 청색 유리. 단 높이와 들임 폭은 거리뷰 대조 전 임시값. */
  models["kr:72:268:1"] = {
    name: "캠코캐피탈타워", en: "KAMCO Capital Tower", at: [36.35837, 127.387432], minHeight: 30, floors: 21, height: 109.05,
    build(c) {
      const r = fit(c.p), f = c.frame(r.cx, r.cz, r.a), W = r.w / 2, D = r.d / 2;
      const granite = 0xb9b1a6, pier = 0xcac3b8, glass = 0x3d5866, blue = 0x5b86a8, roof = 0x8e8d88;
      const lobby = 6, floor = 4.1;
      const stages = [[0, lobby + 5 * floor, 0], [lobby + 5 * floor, lobby + 10 * floor, 2.6],
        [lobby + 10 * floor, lobby + 15 * floor, 5.2], [lobby + 15 * floor, lobby + 19 * floor, 7.8]];
      for (const [y0, y1, inset] of stages) {
        const u0 = -W + inset, u1 = W - inset, v0 = -D + inset, v1 = D - inset;
        f.box(u0, u1, y0, y1, v0, v1, granite, roof);
        for (const s of f.sides(u0, u1, v0, v1)) {
          const span = s.s1 - s.s0, cols = Math.max(3, Math.round(span / 1.55));
          const bottom = y0 === 0 ? lobby : y0 + .3, rows = Math.round((y1 - bottom) / floor);
          f.grid(s.side, s.plane, s.s0 + .6, s.s1 - .6, bottom, y1 - .4, cols, rows, .46, .72, .045, glass);
          for (let i = 0; i <= cols; i += 2) {
            const x = s.s0 + .6 + (span - 1.2) * i / cols;
            f.panel(s.side, s.plane, x - .22, x + .22, bottom - .2, y1 - .2, .32, pier);
          }
          f.panel(s.side, s.plane, s.s0, s.s1, y1 - .55, y1, .2, pier);
        }
      }
      // 1층 로비 유리.
      f.box(-W + 1.2, W - 1.2, .05, lobby - .5, -D + 1.2, D - 1.2, 0x2e3b40, false);
      // 서쪽(지역 -u) 곡면 청색 유리: 높은 단 넷을 따라 얕게 볼록한 면을 여섯 조각으로.
      const pieces = 6, bulge = 2.6;
      for (const [y0, y1, inset] of stages) {
        const u = -W + inset, v0 = -D * .55, v1 = D * .55;
        for (let i = 0; i < pieces; i++) {
          const t0 = i / pieces, t1 = (i + 1) / pieces;
          const at = t => [u - bulge * Math.sin(Math.PI * t) - .1, v0 + (v1 - v0) * t];
          const [ua, va] = at(t0), [ub, vb] = at(t1);
          f.quad([[ua, y0 + .4, va], [ua, y1 - .4, va], [ub, y1 - .4, vb], [ub, y0 + .4, vb]], blue);
        }
      }
      // 꼭대기 층(키 큰 층)과 퍼골라.
      const top = lobby + 19 * floor, pent = 9.5, ins = 11;
      f.box(-W + ins, W - ins, top, top + pent, -D + ins, D - ins, granite, roof);
      for (const s of f.sides(-W + ins, W - ins, -D + ins, D - ins))
        f.grid(s.side, s.plane, s.s0 + .5, s.s1 - .5, top + .8, top + pent - 1, Math.round((s.s1 - s.s0) / 2.2), 1, .55, .9, .05, glass);
      const p0 = top + pent, p1 = 109.05, steel = 0xd2d3cf;
      const u0 = -W + ins - 1, u1 = W - ins + 1, v0 = -D + ins - 1, v1 = D - ins + 1;
      for (const u of [u0, (u0 + u1) / 2, u1]) for (const v of [v0, v1]) f.box(u - .35, u + .35, p0, p1, v - .35, v + .35, steel);
      for (const v of [v0, (v0 + v1) / 2, v1]) f.box(u0, u1, p1 - .7, p1, v - .3, v + .3, steel);
      for (let u = u0; u <= u1 + .01; u += (u1 - u0) / 8) f.box(u - .2, u + .2, p1 - .7, p1, v0, v1, steel);
      return p1;
    }
  };

  /* --- 대전광역시청: 지상 21층(21층 기계실), 지하 2층, 1999년. 동서 두 동이 가운데 코어로
     이어진 쌍둥이 탑, 화강석과 복층유리. 5층 높이의 저층부(서쪽 5층 옥상 휴게실).
     탑 평면은 Codex PR #114의 거리뷰 판독값(2026-11-11, 36.349067,127.385330, 방위 350)을 따름. */
  models["kr:71:269:71"] = {
    name: "대전광역시청", en: "Daejeon City Hall", at: [36.350556, 127.384986], minHeight: 15, floors: 21, height: 93,
    build(c) {
      const f = c.frame(0, 0, 0, 0); // 지도 좌표계 그대로(외곽선이 정동서로 놓여 있음)
      const stone = 0xd3d0c5, granite = 0xc4c1b6, glass = 0x4d6b72, dark = 0x34413f, roof = 0x8f9690;
      const podium = 23, floor = 3.6;
      // 저층부: 외곽선 상자 [2078,2218]x[2128,2181]. 남쪽(광장, +z)이 정면.
      const P = {u0: 2078.5, u1: 2217.5, v0: 2128.2, v1: 2180.5};
      f.box(P.u0, P.u1, 0, podium, P.v0, P.v1, stone, roof);
      for (const s of f.sides(P.u0, P.u1, P.v0, P.v1)) {
        const cols = Math.round((s.s1 - s.s0) / 3.6);
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, 4.8, podium - 1.4, cols, 5, .7, .62, .05, glass);
        f.panel(s.side, s.plane, s.s0, s.s1, podium - 1.1, podium, .16, granite);
      }
      // 남쪽 정면 1, 2층 유리 현관과 차양.
      f.panel("+v", P.v1, -2160, -2136, 0, 9, .08, dark);
      f.box(2132, 2164, 8.6, 9.3, P.v1, P.v1 + 6, granite);
      // 쌍둥이 탑과 가운데 코어.
      const towers = [[2097, 2124, 2129, 2163.6], [2133, 2161, 2129.2, 2163.8]];
      const towerTop = podium + 17 * floor + 2;
      for (const [u0, u1, v0, v1] of towers) {
        f.box(u0, u1, podium, towerTop, v0, v1, stone, roof);
        for (const s of f.sides(u0, u1, v0, v1)) {
          const cols = Math.round((s.s1 - s.s0) / 1.8);
          f.grid(s.side, s.plane, s.s0 + .8, s.s1 - .8, podium + .6, towerTop - 3, cols, 17, .48, .66, .05, glass);
          for (let i = 0; i <= cols; i += 3) {
            const x = s.s0 + .8 + (s.s1 - s.s0 - 1.6) * i / cols;
            f.panel(s.side, s.plane, x - .3, x + .3, podium, towerTop - 2, .28, granite);
          }
          f.panel(s.side, s.plane, s.s0, s.s1, towerTop - 2.4, towerTop, .25, granite);
        }
      }
      f.box(2124, 2133, podium, towerTop - 4, 2135, 2157.6, glass, roof);
      // 21층 기계실과 옥상.
      for (const [u0, u1, v0, v1] of towers) f.box(u0 + 4, u1 - 4, towerTop, 93, v0 + 6, v1 - 6, 0xb9b8b0, roof);
      return 93;
    }
  };

  // 실제 값으로 높이와 층수만 고치는 건물(모양은 기본 렌더러).
  const heights = {
    "kr:71:269:76": {name: "대전광역시의회", at: [36.350211, 127.383835], floors: 4, height: 19.5},   // 의회동 지상 4층
    "kr:71:268:20": {name: "대전을지대학교병원", at: [36.355283, 127.381971], floors: 16, height: 70}, // 지상 16층
    "kr:71:268:5": {name: "삼성생명 대전둔산빌딩", at: [36.358208, 127.382461], floors: 24, height: 100},
    "kr:72:268:3": {name: "사학연금 대전둔산회관", at: [36.358329, 127.38887], floors: 20, height: 88},
    "kr:70:267:78": {name: "대전무역회관", at: [36.359435, 127.378919], floors: 18, height: 79},
    "kr:70:269:61": {name: "갤러리아 타임월드", at: [36.351958, 127.378047], floors: 12, height: 70}
  };

  const project = ([lat, lon]) => [(lon - 127.361) * 111320 * Math.cos(36.37 * Math.PI / 180), (36.37 - lat) * 110574];
  function inside(x, z, ring) {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[j];
      if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) hit = !hit;
    }
    return hit;
  }
  /* Overrides are keyed by the current map id, and by a surveyed point for a rebuilt map.
     A point matches a footprint that contains it and is big enough to be that building. */
  const located = [...Object.values(models), ...Object.values(heights)].filter(m => m.at)
    .map(m => ({m, xz: project(m.at)}));
  const ids = new Map([...Object.entries(models), ...Object.entries(heights)].map(([id, m]) => [id, m]));
  function find(b) {
    const byId = ids.get(b.id);
    if (byId) return byId;
    if (!b.p || b.p.length < 3) return null;
    for (const {m, xz: [x, z]} of located) {
      if (Math.abs((b.c?.[0] ?? b.p[0][0]) - x) > 120 || Math.abs((b.c?.[1] ?? b.p[0][1]) - z) > 120) continue;
      if ((b.h ?? 0) >= (m.minHeight ?? 0) && inside(x, z, b.p)) return m;
    }
    return null;
  }

  function adjust(b) {
    const fix = find(b);
    return fix ? Object.assign({}, b, {h: fix.height, fl: fix.floors}) : b;
  }

  /* Called by daejeon-buildings.js for each streamed building. Returns the top height when
     the model was drawn, or 0 to fall back to the generic shell. */
  function build(b, ctx) {
    const model = find(b);
    if (!model?.build) return 0;
    /* The city DEM still holds some roof and canopy heights, which raise mounds under big
       footprints. Like campus-realism, sit the ground floor on a low share of the edge samples
       rather than on the highest one. */
    const samples = [];
    for (const e of edgesOf(ctx.p)) {
      const n = Math.max(1, Math.ceil(e.len / 6));
      for (let i = 0; i < n; i++) {
        const t = (i + .5) / n, h = ctx.hAt ? ctx.hAt(e.x + (e.ex - e.x) * t, e.z + (e.ez - e.z) * t) : ctx.grade;
        if (Number.isFinite(h)) samples.push(h);
      }
    }
    samples.sort((a, b) => a - b);
    const grade = samples.length ? samples[Math.floor(samples.length * .25)] : ctx.grade;
    const top = model.build({
      p: ctx.p,
      frame: (ox, oz, a, lift = 0) => frame(ctx.out, ctx.palette, ox, oz, a, grade + lift),
      grade,
      detail: ctx.detail
    });
    // Close the gap between the lowest terrain point and the ground floor.
    if (grade - ctx.base > .05) {
      const skirt = frame(ctx.out, ctx.palette, 0, 0, 0, 0);
      for (const e of edgesOf(ctx.p)) {
        skirt.quad([[e.x, ctx.base, e.z], [e.ex, ctx.base, e.ez], [e.ex, grade, e.ez], [e.x, grade, e.z]], 0x8f8d86);
      }
    }
    return grade + (top || model.height);
  }

  window.KaistDunsan = {models, heights, find, adjust, build, frame, fit};
})();
