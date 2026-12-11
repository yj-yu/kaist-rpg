/* 둔산 도심 건물 수작업 모델. 캠퍼스 realism-*.js처럼 건물마다 덩어리, 층, 창 리듬, 차양,
   옥상을 손으로 적는다. 근거(공개 자료, 거리뷰 촬영 지점)는 docs/realism/dunsan-buildings.md.
   등록부와 도우미(frame, fit)는 daejeon-models.js. */
(function () {
  "use strict";
  const {fit} = window.KaistDaejeonModels;
  const models = Object.create(null);

  /* --- 정부대전청사 1~4동: 20층, 91.9 m, 층고 4.2 m(1층 5.4 m). 2x2 배치, 지도 외곽선은
     정북에서 45도 돌아간 약 43 m 정사각형. 거리뷰 dunsan-03b(2026-11-10, 36.359693,127.385576,
     방위 330~30): 밝은 베이지 석재 벽, 한 면에 작은 사각 창 약 14칸이 층마다 반복, 모서리를 세로로
     들인 홈, 꼭대기 한 층 반 높이의 깊은 세로 틈(왕관). 1층은 나무와 담에 가려 아직 미확인. */
  function governmentTower(c) {
    const r = fit(c.p), f = c.frame(r.cx, r.cz, r.a), w = r.w / 2, d = r.d / 2;
    const stone = 0xdcd5c7, shade = 0xc9c2b4, glass = 0x56646c, slot = 0x39434a, roof = 0xa29f97;
    const lobby = 5.4, floor = 4.2, slab = lobby + 19 * floor, top = 91.9;
    const notch = 1.6;
    // 모서리 홈: 두 상자를 겹쳐 네 모서리를 1.6 m씩 들인다. 홈 안쪽은 조금 어둡게.
    f.box(-w + notch, w - notch, 0, top, -d, d, stone, roof);
    f.box(-w, w, 0, top, -d + notch, d - notch, stone, roof);
    f.box(-w + notch - .02, w - notch + .02, 0, top - .02, -d + notch - .02, d - notch + .02, shade, false);
    f.box(-w + .5, w - .5, 0, lobby - .4, -d + .5, d - .5, 0x3c464a, false);
    const faces = [...f.sides(-w, w, -d + notch, d - notch).filter(s => s.side[1] === "u"),
      ...f.sides(-w + notch, w - notch, -d, d).filter(s => s.side[1] === "v")];
    for (const s of faces) {
      const s0 = s.s0 + notch + .8, s1 = s.s1 - notch - .8, cols = Math.round((s1 - s0) / 2.85);
      f.grid(s.side, s.plane, s0, s1, lobby, slab, cols, 19, .5, .44, .04, glass);
      // 창 밑 띠: 층마다 얕게 나온 석재 줄눈.
      for (let i = 0; i <= 19; i++) f.panel(s.side, s.plane, s0 - .6, s1 + .6, lobby + i * floor - .12, lobby + i * floor + .12, .05, shade);
      f.grid(s.side, s.plane, s0, s1, .3, lobby - .5, Math.round(cols / 2), 1, .8, .9, .06, 0x2f393c);
      // 왕관: 꼭대기의 깊은 세로 틈.
      f.grid(s.side, s.plane, s0, s1, slab + .5, top - 1.3, cols, 1, .42, .92, .03, slot);
      f.panel(s.side, s.plane, s.s0, s.s1, top - .6, top, .12, stone);
    }
    return top;
  }
  // 동마다 지도 외곽선 안에 드는 실제 위치(위도, 경도). 지도를 다시 만들어 id가 바뀌어도 이 점으로 찾는다.
  for (const [id, at, dong] of [["kr:71:267:5", [36.361658, 127.384443], "3동"], ["kr:71:267:6", [36.361646, 127.385352], "4동"],
    ["kr:71:267:8", [36.360897, 127.384449], "1동"], ["kr:71:267:9", [36.360887, 127.385364], "2동"]]) {
    models[id] = {name: "정부대전청사 " + dong, en: "Government Complex Daejeon", at, minHeight: 30, floors: 20, height: 91.9, build: governmentTower};
  }

  /* --- 캠코캐피탈타워(옛 충청은행 본점): 지상 21층, 109.05 m, 2000년. 거리뷰 dunsan-06
     (2026-11-10, 36.357660,127.387397, 방위 330~30): 남쪽 정면 전체에 3층 저층부, 그 앞에
     유리 반원 아케이드 지붕(2층 위)과 기둥 사이 큰 유리, 그 위 한 층. 탑은 동쪽 끝이 곧게 서고
     서쪽만 세 번 계단식으로 들어간다. 밝은 회백색 석재 기둥 사이 흰 틀의 긴 세로창(청회색 유리).
     꼭대기 층과 퍼골라는 공개 자료(나무위키)대로, 거리뷰에서는 화면 밖이라 미확인. */
  models["kr:72:268:1"] = {
    name: "캠코캐피탈타워", en: "KAMCO Capital Tower", at: [36.35837, 127.387432], minHeight: 30, floors: 21, height: 109.05,
    build(c) {
      const r = fit(c.p), f = c.frame(r.cx, r.cz, r.a), W = r.w / 2, D = r.d / 2;
      // 지역 축: u는 동쪽(+), v는 남쪽(+). 외곽선 첫 변이 동서로 놓여 있다.
      const stone = 0xdedbd2, pier = 0xe9e7e1, glass = 0x6f93a6, frameC = 0xf1f1ee, roof = 0x9b9a94;
      const dark = 0x2f3c43;
      // 저층부(3층, 15 m)와 남쪽 아케이드.
      const podium = 15, arcade = 9.2, front = D, back = -D;
      f.box(-W, W, 0, podium, back, front - 4.2, stone, roof);
      f.box(-W, W, 0, arcade, front - 4.2, front, stone, false);
      const bays = Math.round(2 * W / 4.2);
      for (let i = 0; i <= bays; i++) {
        const u = -W + 2 * W * i / bays;
        f.box(u - .45, u + .45, 0, arcade + .2, front - .2, front + .45, pier);
      }
      f.panel("+v", front, -W + .5, W - .5, .1, arcade - .4, .05, glass);
      for (let i = 0; i < bays; i++) {
        const u = -W + 2 * W * (i + .5) / bays;
        f.panel("+v", front, -u - .05, -u + .05, .1, arcade - .4, .1, frameC);
      }
      f.panel("+v", front, -W, W, 4.5, 5.0, .12, frameC);
      // 유리 반원 아케이드: 앞 벽 위에서 저층부 셋째 층 벽까지 얕은 곡면.
      const ribs = 7;
      for (let i = 0; i < ribs; i++) {
        const t0 = i / ribs, t1 = (i + 1) / ribs;
        const at = t => [front - 4.2 * t, arcade + 2.6 * Math.sin(Math.PI / 2 * t)];
        const [v0, y0] = at(t0), [v1, y1] = at(t1);
        f.quad([[W, y0, v0], [-W, y0, v0], [-W, y1, v1], [W, y1, v1]], i % 2 ? 0x7d9cad : 0x86a6b5);
      }
      for (let i = 0; i <= bays * 2; i++) {
        const u = -W + W * i / bays;
        f.box(u - .06, u + .06, arcade, arcade + .3, front - 4.2, front, frameC);
      }
      // 셋째 층 창 띠.
      f.grid("+v", front - 4.2, -W + .8, W - .8, arcade + 1.2, podium - .8, bays * 2, 1, .62, .75, .04, glass);
      f.panel("+v", front - 4.2, -W, W, podium - .7, podium, .18, pier);
      // 탑: 동쪽 끝(u=W) 고정, 서쪽 끝이 세 번 들어간다.
      const floor = 4.05, v0 = back + 1, v1 = front - 6.5;
      const stages = [[podium, podium + 9 * floor, -W + .32 * 2 * W], [podium + 9 * floor, podium + 12 * floor, -W + .42 * 2 * W],
        [podium + 12 * floor, podium + 19 * floor, -W + .48 * 2 * W]];
      for (const [y0, y1, u0] of stages) {
        f.box(u0, W, y0, y1, v0, v1, stone, roof);
        for (const s of f.sides(u0, W, v0, v1)) {
          const span = s.s1 - s.s0, cols = Math.max(2, Math.round(span / 2.45)), rows = Math.round((y1 - y0) / floor);
          // 흰 창틀, 그 안 유리, 가로 띠. 기둥은 창 사이 석재가 그대로 보인다.
          f.grid(s.side, s.plane, s.s0 + .5, s.s1 - .5, y0 + .3, y1 - .3, cols, rows, .62, .78, .035, frameC);
          f.grid(s.side, s.plane, s.s0 + .5, s.s1 - .5, y0 + .3, y1 - .3, cols, rows, .52, .7, .05, glass);
          f.grid(s.side, s.plane, s.s0 + .5, s.s1 - .5, y0 + .3, y1 - .3, cols, rows * 3, .6, .06, .06, frameC, (c, r) => r % 3 !== 2);
          f.panel(s.side, s.plane, s.s0, s.s1, y1 - .45, y1, .14, pier);
        }
      }
      // 꼭대기 층(키 큰 층)과 철골 퍼골라.
      const top = podium + 19 * floor, pent = 8, uA = -W + .55 * 2 * W, uB = W - 2.5, vA = v0 + 3, vB = v1 - 3;
      f.box(uA, uB, top, top + pent, vA, vB, stone, roof);
      for (const s of f.sides(uA, uB, vA, vB))
        f.grid(s.side, s.plane, s.s0 + .5, s.s1 - .5, top + .6, top + pent - .8, Math.round((s.s1 - s.s0) / 2.45), 1, .6, .9, .05, glass);
      const p0 = top + pent, p1 = 109.05, steel = 0xd4d5d1;
      for (const u of [uA, (uA + uB) / 2, uB]) for (const v of [vA, vB]) f.box(u - .3, u + .3, p0, p1, v - .3, v + .3, steel);
      for (const v of [vA, (vA + vB) / 2, vB]) f.box(uA, uB, p1 - .6, p1, v - .25, v + .25, steel);
      for (let i = 0; i <= 8; i++) { const u = uA + (uB - uA) * i / 8; f.box(u - .18, u + .18, p1 - .6, p1, vA, vB, steel); }
      // 1층 유리 뒤 어두운 홀.
      f.box(-W + 1, W - 1, .05, arcade - .6, back + 1, front - 4.4, dark, false);
      return p1;
    }
  };

  /* --- 대전광역시청: 지상 21층(21층 기계실), 지하 2층, 1999년, 화강석과 복층유리.
     거리뷰 dunsan-01(2026-11-11, 36.349067,127.385330, 방위 320~20)과 dunsan-02(2026-11-11,
     36.350412,127.386685, 방위 240~300): 상아색 석재의 두 판상 탑이 동서로 나란히 서고 사이의
     옥색 유리 코어가 세 층쯤 낮다. 남북 면은 쌍창 7칸, 동서 바깥 면은 가운데 1/3이 유리 띠(4층마다
     석재 띠로 끊김), 양옆 쌍창 3칸. 꼭대기 층은 창 위에 밝은 루버 판. 동쪽 탑 위 안테나.
     저층부(5층)는 밝은 회색 석재, 세로 기둥 끝이 삼각으로 솟은 톱니 지붕선, 북동 모서리 전광판.
     탑 평면은 Codex PR #114 판독값. */
  models["kr:71:269:71"] = {
    name: "대전광역시청", en: "Daejeon City Hall", at: [36.350556, 127.384986], minHeight: 15, floors: 21, height: 93,
    build(c) {
      const f = c.frame(0, 0, 0, 0); // 지도 좌표 그대로(외곽선이 정동서로 놓여 있음). u=x(동), v=z(남).
      const ivory = 0xe7e3d7, ivoryShade = 0xd6d1c4, podiumStone = 0xd2cec5, glass = 0x9bb8b6, pane = 0x7f9c9d;
      const mullion = 0x6e8181, louver = 0xe9e5da, coreGlass = 0x8fb9b7, roof = 0xa3a69f;
      const podium = 19, floor = 4.3, rows = 16, slab = podium + rows * floor, mech = slab + 3.6, parapet = mech + 1.2;
      const P = {u0: 2078.5, u1: 2217.5, v0: 2128.2, v1: 2180.5};
      // 저층부와 톱니 기둥.
      f.box(P.u0, P.u1, 0, podium, P.v0, P.v1, podiumStone, roof);
      for (const s of f.sides(P.u0, P.u1, P.v0, P.v1)) {
        const n = Math.round((s.s1 - s.s0) / 4.6);
        for (let i = 0; i <= n; i++) {
          const x = s.s0 + (s.s1 - s.s0) * i / n;
          f.panel(s.side, s.plane, x - .7, x + .7, 0, podium + 1.4, .7, ivoryShade);
          // 기둥 머리 삼각: 바깥으로 기운 면 두 장.
          const tip = podium + 3.2;
          const [a, b] = [x - .7, x + .7];
          if (s.side === "+v") f.quad([[-a, podium + 1.4, s.plane + .7], [-b, podium + 1.4, s.plane + .7], [-x, tip, s.plane + .15]], ivoryShade, [0, .4, 1]);
          else if (s.side === "-v") f.quad([[a, podium + 1.4, s.plane - .7], [b, podium + 1.4, s.plane - .7], [x, tip, s.plane - .15]], ivoryShade, [0, .4, -1]);
          else if (s.side === "+u") f.quad([[s.plane + .7, podium + 1.4, a], [s.plane + .7, podium + 1.4, b], [s.plane + .15, tip, x]], ivoryShade, [1, .4, 0]);
          else f.quad([[s.plane - .7, podium + 1.4, -a], [s.plane - .7, podium + 1.4, -b], [s.plane - .15, tip, -x]], ivoryShade, [-1, .4, 0]);
        }
        f.grid(s.side, s.plane, s.s0, s.s1, 4.6, podium - 1, n, 4, .42, .62, .05, pane);
        f.panel(s.side, s.plane, s.s0, s.s1, podium - .9, podium, .3, podiumStone);
      }
      // 남쪽 정면 현관(1, 2층 유리)과 북동 모서리 전광판.
      f.panel("+v", P.v1, -2162, -2134, 0, 8.6, .75, 0x3c4a4b);
      f.box(2130, 2166, 8.6, 9.4, P.v1 - .2, P.v1 + 5.5, ivory);
      f.box(P.u1 - .2, P.u1 + .6, podium - 9, podium - 1, P.v0 + 2, P.v0 + 12, 0x2b2f3a);
      f.panel("+u", P.u1 + .6, P.v0 + 2.4, P.v0 + 11.6, podium - 8.6, podium - 1.4, .02, 0x9b6fa6);
      // 쌍둥이 탑.
      const towers = [[2097, 2124, 2129, 2163.6], [2133, 2161, 2129.2, 2163.8]];
      function pairs(s, s0, s1, cols) {
        // 쌍창: 어두운 틀 안에 두 장.
        f.grid(s.side, s.plane, s0, s1, podium + .4, slab, cols, rows, .66, .5, .03, mullion);
        f.grid(s.side, s.plane, s0, s1, podium + .4, slab, cols * 2, rows, .74, .44, .05, glass);
        // 꼭대기(기계실) 층: 아래 유리, 위 루버.
        f.grid(s.side, s.plane, s0, s1, slab + .3, mech - .2, cols, 1, .66, .9, .03, mullion);
        f.grid(s.side, s.plane, s0, s1, slab + .3, slab + 1.8, cols * 2, 1, .74, .8, .05, glass);
        f.grid(s.side, s.plane, s0, s1, slab + 2, mech - .3, cols, 1, .62, .8, .06, louver);
      }
      for (const [u0, u1, v0, v1] of towers) {
        f.box(u0, u1, podium, parapet, v0, v1, ivory, roof);
        for (const s of f.sides(u0, u1, v0, v1)) {
          const span = s.s1 - s.s0;
          if (s.side[1] === "v") pairs(s, s.s0 + 1.2, s.s1 - 1.2, 7);
          else {
            // 동서 바깥 면: 가운데 유리 띠, 4층마다 석재 띠.
            const g0 = s.s0 + span / 3, g1 = s.s1 - span / 3;
            pairs(s, s.s0 + 1.2, g0 - .8, 3);
            pairs(s, g1 + .8, s.s1 - 1.2, 3);
            f.panel(s.side, s.plane, g0, g1, podium, mech, .03, coreGlass);
            f.grid(s.side, s.plane, g0, g1, podium, mech, 6, rows, .04, 1, .06, mullion);
            for (let y = podium + 4 * floor; y < mech; y += 4 * floor) f.panel(s.side, s.plane, g0 - .1, g1 + .1, y - .45, y + .45, .08, ivory);
          }
          f.panel(s.side, s.plane, s.s0, s.s1, mech, parapet, .12, ivoryShade);
        }
      }
      // 가운데 유리 코어(세 층 낮음), 세로 멀리언.
      const coreTop = slab - 3 * floor;
      f.box(2124, 2133, podium, coreTop, 2135, 2157.6, coreGlass, roof);
      for (const s of f.sides(2124, 2133, 2135, 2157.6).filter(s => s.side[1] === "v")) {
        f.grid(s.side, s.plane, s.s0, s.s1, podium, coreTop, 4, rows - 3, .05, 1, .05, mullion);
        f.grid(s.side, s.plane, s.s0, s.s1, podium, coreTop, 1, (rows - 3) * 2, 1, .05, .05, mullion);
      }
      // 동쪽 탑 안테나.
      f.box(2146.6, 2147.4, parapet, parapet + 8, 2146, 2146.8, 0xb6b8b5);
      return parapet;
    }
  };

  /* --- 갤러리아백화점 타임월드: 지상 12층, 1997년. 2020년 CA PLAN 리모델링으로 외벽 전체를 꽃잎 모양
     강판 모듈 약 5,750개(최대 약 3 m)로 덮었다. 거리뷰 dunsan-08(2026-11-11, 36.350910,127.378110,
     방위 0): 은백색 꽃잎 외피가 둥근 모서리를 감싸고, 위쪽 가운데에 성긴 격자 창, 꼭대기에 짙은
     회색 띠와 Galleria 글자, 1층은 어두운 유리와 지하보도 입구. 꽃잎은 마름모 두 겹으로 줄인 표현. */
  models["kr:70:269:61"] = {
    name: "갤러리아 타임월드", en: "Galleria Timeworld", at: [36.351958, 127.378047], minHeight: 30, floors: 12, height: 68,
    build(c) {
      const H = 68, base = 6.5, band = H - 6, f = c.frame(0, 0, 0);
      const skin = 0xd9dbdc, petal = 0xb4b8bc, light = 0xf1f2f2, open = 0x8b959b, crown = 0x6c7073;
      c.walls(0, H, skin);
      c.roof(H, 0x7b7f82);
      for (const e of c.edges) {
        c.edgePanel(e, .3, e.len - .3, 0, base, .05, 0x323a3e);
        c.edgePanel(e, 0, e.len, band, H, .35, crown);
        if (e.len < 3) continue;
        const cols = Math.max(1, Math.round(e.len / 3.1)), pitch = e.len / cols, rise = 2.9;
        const rows = Math.floor((band - base - .4) / rise);
        // 남쪽 긴 면 위쪽 가운데 성긴 격자 구간.
        const south = e.nz > .6 && e.len > 30;
        if (south) c.edgePanel(e, e.len * .3, e.len * .72, base + (band - base) * .55, band - 2, .06, open);
        const at = (s, y, d) => [e.x + e.ux * s + e.nx * d, y, e.z + e.uz * s + e.nz * d];
        for (let r = 0; r < rows; r++) for (let k = 0; k < cols + (r % 2 ? 0 : -1); k++) {
          const s = pitch * (k + (r % 2 ? .5 : 1)), y = base + .4 + rise * (r + .5);
          const w = pitch * (.42 + .08 * ((k * 7 + r * 3) % 3)), h = rise * .5;
          if (s - w < 0 || s + w > e.len) continue;
          const dia = (scale, d, color) => f.quad([at(s, y - h * scale, d), at(s + w * scale, y, d), at(s, y + h * scale, d), at(s - w * scale, y, d)]
            .map(([x, yy, z]) => [x, yy, z]), color, [e.nx, 0, e.nz]);
          dia(1, .14, petal);
          dia(.55, .2, light);
        }
        if (south) c.edgePanel(e, e.len * .42, e.len * .58, band + 1.6, band + 4.2, .45, 0xf4f4f2);
      }
      return H;
    }
  };

  /* --- 대전을지대학교병원: 지상 16층, 2004년. 거리뷰 dunsan-09(2026-11-11, 36.355295,127.382922,
     방위 270): 4층 높이 밝은 회색 석재 저층부에 청록 창틀 띠창, 동쪽 응급의료센터 차양(emc), 그 위
     회색 판넬 탑에 청록 가로 띠와 양 끝 유리 계단실. 지도 외곽선은 단지 전체(107 x 86 m)라 탑의
     자리와 크기는 거리뷰에서 어림한 값. */
  models["kr:71:268:20"] = {
    name: "대전을지대학교병원", en: "Eulji University Hospital Daejeon", at: [36.355283, 127.381971], minHeight: 20, floors: 16, height: 70,
    build(c) {
      const f = c.frame(0, 0, 0); // u=x(동), v=z(남)
      const stone = 0xcfd0cc, panel = 0xc6c8c5, teal = 0x3f9894, glass = 0x7fa4a6, roof = 0x9c9f9b;
      const P = {u0: 1826.6, u1: 1932.7, v0: 1584.7, v1: 1669.9}, podium = 18;
      f.box(P.u0, P.u1, 0, podium, P.v0, P.v1, stone, roof);
      for (const s of f.sides(P.u0, P.u1, P.v0, P.v1)) {
        const cols = Math.round((s.s1 - s.s0) / 3.4);
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, 4.8, podium - .8, cols, 3, .78, .5, .04, teal);
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, 4.8, podium - .8, cols, 3, .7, .42, .06, glass);
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, .3, 4.2, Math.round(cols / 2), 1, .7, .85, .05, 0x4c5b5d);
      }
      // 동쪽 응급의료센터 차양.
      f.box(P.u1, P.u1 + 5, 5.6, 6.6, 1610, 1645, 0xe9ebec);
      for (const v of [1612, 1643]) f.box(P.u1 + 3.6, P.u1 + 4.6, 0, 5.6, v - .5, v + .5, 0x4a4f52);
      // 탑(어림값): 저층부 위 12층과 기계실.
      const T0 = {u0: 1884, u1: 1926, v0: 1595, v1: 1660}, floor = 3.9, top = podium + 12 * floor;
      f.box(T0.u0, T0.u1, podium, top, T0.v0, T0.v1, panel, roof);
      for (const s of f.sides(T0.u0, T0.u1, T0.v0, T0.v1)) {
        const span = s.s1 - s.s0, cols = Math.round((span - 12) / 3.2);
        for (let i = 0; i < 12; i++) f.panel(s.side, s.plane, s.s0 + 6, s.s1 - 6, podium + i * floor + 1, podium + i * floor + 2.6, .04, teal);
        f.grid(s.side, s.plane, s.s0 + 6, s.s1 - 6, podium, top, cols, 12, .82, .36, .07, glass);
        f.panel(s.side, s.plane, s.s0, s.s0 + 5, podium, top + 3, .05, 0x6f9aa0);
        f.panel(s.side, s.plane, s.s1 - 5, s.s1, podium, top + 3, .05, 0x6f9aa0);
      }
      f.box(T0.u0 + 12, T0.u1 - 12, top, top + 4.5, T0.v0 + 10, T0.v1 - 10, 0xb5b7b3, roof);
      return top + 4.5;
    }
  };

  /* 외곽선 그대로의 유리 커튼월 탑: 층마다 짙은 띠, 세로 멀리언. */
  function glassTower(c, H, floor, glass, band, mullion, lobby = 5, lobbyColor = 0x34414a) {
    c.walls(0, H, glass);
    c.roof(H, 0x8e9396);
    for (const e of c.edges) {
      for (let y = lobby; y < H - 1; y += floor) c.edgePanel(e, 0, e.len, y, y + .55, .05, band);
      const n = Math.max(1, Math.round(e.len / 1.6));
      for (let i = 1; i < n; i++) { const s = e.len * i / n; c.edgePanel(e, s - .05, s + .05, lobby, H - 1.2, .07, mullion); }
      c.edgePanel(e, 0, e.len, H - 1.2, H, .1, band);
      c.edgePanel(e, 0, e.len, 0, lobby, .02, lobbyColor);
    }
  }

  /* --- 대전법원종합청사(대전고등법원, 대전지방법원), 1998년. 거리뷰 dunsan2-13(2026-11-10,
     36.353474,127.389256, 방위 0): 흰 석재. 3층 높이의 넓은 저층부 가운데 짙은 유리 두 칸 현관과
     법원 휘장 판, 그 위 8층 판상부에 펀치창 양쪽 13칸씩, 가운데 짙은 유리 띠, 양 끝 짙은 세로
     틈(계단실), 꼭대기 한 층은 가로로 긴 창. */
  models["kr:72:268:29"] = {
    name: "대전법원종합청사", en: "Daejeon Court Complex", at: [36.354520, 127.389250], minHeight: 10, floors: 12, height: 52,
    build(c) {
      const f = c.frame(0, 0, 0); // u=x(동), v=z(남). 정면은 남쪽(+v).
      const white = 0xe9e7e0, shade = 0xd5d2ca, win = 0x55646d, dark = 0x2e3a42, roof = 0x9fa29d;
      const P = {u0: 2486.5, u1: 2578.5, v0: 1682.7, v1: 1740.5}, base = 14, floor = 3.9;
      f.box(P.u0, P.u1, 0, base, P.v0, P.v1, white, roof);
      for (const s of f.sides(P.u0, P.u1, P.v0, P.v1)) {
        f.grid(s.side, s.plane, s.s0 + 2, s.s1 - 2, 5.5, base - 1, Math.round((s.s1 - s.s0) / 3.3), 2, .38, .5, .04, win);
        f.panel(s.side, s.plane, s.s0, s.s1, base - .8, base, .2, shade);
      }
      // 남쪽 현관: 가운데 돌출 틀, 짙은 유리 두 칸, 휘장 판.
      const mid = (P.u0 + P.u1) / 2;
      f.box(mid - 9, mid + 9, 0, base + .6, P.v1, P.v1 + 2.4, white, roof);
      for (const u of [mid - 4.5, mid + 4.5]) f.panel("+v", P.v1 + 2.4, -(u + 3.6), -(u - 3.6), 0, 8, .03, dark);
      for (const u of [mid - 8.4, mid - .6, mid + .6, mid + 8.4]) f.box(u - .6, u + .6, 0, 8.6, P.v1 + 2.3, P.v1 + 3, shade);
      f.panel("+v", P.v1 + 2.4, -(mid + 2.4), -(mid - 2.4), 9, 13, .05, 0x5f86b3);
      f.panel("+v", P.v1 + 2.4, -(mid + 1.3), -(mid - 1.3), 9.6, 12.4, .08, 0xd9c37a);
      // 판상부.
      const S = {u0: P.u0 + 6, u1: P.u1 - 6, v0: P.v0 + 4, v1: P.v1 - 10}, top = base + 8 * floor, attic = top + 4.2;
      f.box(S.u0, S.u1, base, attic, S.v0, S.v1, white, roof);
      for (const s of f.sides(S.u0, S.u1, S.v0, S.v1)) {
        const span = s.s1 - s.s0;
        if (s.side[1] === "v") {
          const g0 = s.s0 + span * .42, g1 = s.s1 - span * .42;
          f.grid(s.side, s.plane, s.s0 + 4, g0 - 1.5, base + .5, top, 13, 8, .5, .5, .04, win);
          f.grid(s.side, s.plane, g1 + 1.5, s.s1 - 4, base + .5, top, 13, 8, .5, .5, .04, win);
          f.panel(s.side, s.plane, g0, g1, base, top + .8, .04, dark);
          f.grid(s.side, s.plane, g0, g1, base, top, 3, 8, .06, 1, .07, 0x8d9aa0);
          for (const x of [s.s0 + 1.2, s.s1 - 2.8]) f.panel(s.side, s.plane, x, x + 1.6, base, top, .04, dark);
        } else f.grid(s.side, s.plane, s.s0 + 3, s.s1 - 3, base + .5, top, Math.round(span / 3.2), 8, .5, .5, .04, win);
        f.grid(s.side, s.plane, s.s0 + 4, s.s1 - 4, top + .9, attic - 1, Math.max(2, Math.round(span / 9)), 1, .8, .55, .05, win);
        f.panel(s.side, s.plane, s.s0, s.s1, attic - .6, attic, .15, shade);
      }
      return attic;
    }
  };

  /* --- 대전지방검찰청. 거리뷰 dunsan2-14(2026-11-10, 36.353494,127.387728, 방위 0): 흰 판상
     건물, 펀치창 한 층 약 30칸이 10층, 1, 2층은 기둥 사이 키 큰 유리, 지붕 가운데 옥탑. 지도 높이
     15 m는 실제(약 45 m)보다 크게 낮아 바로잡는다. */
  models["kr:72:268:28"] = {
    name: "대전지방검찰청", en: "Daejeon District Prosecutors' Office", at: [36.354440, 127.387700], minHeight: 5, floors: 12, height: 46,
    build(c) {
      const r = fit(c.p), f = c.frame(r.cx, r.cz, r.a), W = r.w / 2, D = r.d / 2;
      const white = 0xeceae4, shade = 0xd8d5ce, win = 0x5a6970, glass = 0x46575f, roof = 0xa2a49f;
      const base = 7.4, floor = 3.6, top = base + 10 * floor + 1.4;
      f.box(-W, W, 0, top, -D, D, white, roof);
      for (const s of f.sides(-W, W, -D, D)) {
        const span = s.s1 - s.s0, cols = Math.round(span / 2.85);
        f.grid(s.side, s.plane, s.s0 + 1.5, s.s1 - 1.5, base, top - 1.4, cols, 10, .48, .5, .04, win);
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, .2, base - .5, Math.round(span / 3.6), 1, .62, .95, .05, glass);
        f.panel(s.side, s.plane, s.s0, s.s1, base - .5, base, .14, shade);
        f.panel(s.side, s.plane, s.s0, s.s1, top - .5, top, .12, shade);
      }
      f.box(-W * .3, W * .3, top, top + 4, -D * .45, D * .45, white, roof);
      return top + 4;
    }
  };

  /* --- 삼성생명 대전둔산빌딩, 지상 24층, 2013년. 거리뷰 dunsan2-17(2026-11-10, 36.357639,127.382478,
     방위 0): 푸른 반사 유리 커튼월, 층마다 짙은 띠. */
  models["kr:71:268:5"] = {
    name: "삼성생명 대전둔산빌딩", en: "Samsung Life Dunsan Building", at: [36.358208, 127.382461], minHeight: 30, floors: 24, height: 100,
    build(c) { glassTower(c, 100, 4.0, 0x5f8db4, 0x3d5d7a, 0x9db6c8, 6.5); return 100; }
  };
  /* --- 신협중앙회관. 거리뷰 dunsan2-17, 18(2026-11-10): 남서쪽이 둥근 푸른 유리 탑, 꼭대기에
     신협중앙회 글자. 지도 외곽선의 곡면을 그대로 유리로 감싼다. 옆의 회색 콘크리트 원통은 지도에
     외곽선이 없어 아직 넣지 않았다. */
  models["kr:71:268:4"] = {
    name: "신협중앙회관", en: "National Credit Union Federation", at: [36.358320, 127.381770], minHeight: 30, floors: 21, height: 74.5,
    build(c) {
      glassTower(c, 74.5, 3.6, 0x6b93b8, 0x46668a, 0xa6bdcd, 6);
      return 74.5;
    }
  };

  /* --- 사학연금 대전둔산회관, 지상 20층, 1998년. 거리뷰 dunsan2-20(2026-11-10, 36.357661,127.388874,
     방위 0): 흰 격자 판상 탑, 서쪽 끝 짙은 유리 계단실, 4층 저층부는 녹청 유리 커튼월과 간판 판. */
  models["kr:72:268:3"] = {
    name: "사학연금 대전둔산회관", en: "Teachers' Pension Dunsan Hall", at: [36.358329, 127.38887], minHeight: 30, floors: 20, height: 82,
    build(c) {
      const r = fit(c.p), f = c.frame(r.cx, r.cz, r.a), W = r.w / 2, D = r.d / 2;
      const white = 0xe8e7e2, win = 0x55666e, green = 0x3f7f7a, roof = 0xa0a39e;
      const podium = 16, floor = 3.8, top = podium + 16 * floor;
      f.box(-W, W, 0, podium, -D, D, green, roof);
      for (const s of f.sides(-W, W, -D, D)) {
        f.grid(s.side, s.plane, s.s0, s.s1, 0, podium, Math.round((s.s1 - s.s0) / 1.8), 4, .06, 1, .05, 0x2c4f4c);
        f.panel(s.side, s.plane, s.s0, s.s1, podium - .8, podium, .12, white);
      }
      f.box(-W * .2, W * .2, 0, podium, D - .1, D + .3, white);
      const T0 = {u0: -W + 6, u1: W - 4, v0: -D + 4, v1: D - 8};
      f.box(T0.u0, T0.u1, podium, top, T0.v0, T0.v1, white, roof);
      for (const s of f.sides(T0.u0, T0.u1, T0.v0, T0.v1)) {
        const span = s.s1 - s.s0;
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, podium, top - 1, Math.round(span / 2.1), 16, .62, .5, .04, win);
        f.panel(s.side, s.plane, s.s0, s.s1, top - 1, top, .12, white);
      }
      f.box(T0.u0 - 3, T0.u0, podium, top + 2, T0.v0 + 4, T0.v1 - 4, 0x3f5560, roof);
      return top + 2;
    }
  };

  /* 둔산 상가 건물 공용 틀. rows는 아래층부터 한 글자씩:
     G 유리 가게 앞(1층), C 통유리 층, R 가로 띠창, P 펀치창, T 창 없는 타일 벽(간판 벽), B 민벽.
     간판은 기본 상가 간판(daejeon-storefronts.js)이 그대로 붙도록 storefronts:true로 둔다. */
  function commercial(c, H, rows, wall, glass, opts = {}) {
    const n = rows.length, ground = opts.ground ?? 4.5, fl = n > 1 ? (H - ground - .8) / (n - 1) : H;
    const line = opts.line ?? wall, frameC = opts.frame ?? 0x6f777b;
    c.walls(0, H, wall);
    c.roof(H, opts.roof ?? 0x9a9c98);
    for (const e of c.edges) {
      if (e.len < 3) continue;
      const m = Math.min(.7, e.len * .1);
      c.edgePanel(e, 0, e.len, H - .7, H, .12, opts.cap ?? line);
      for (let i = 0; i < n; i++) {
        const y0 = i ? ground + (i - 1) * fl : 0, y1 = i ? y0 + fl : ground, k = rows[i];
        if (k === "G" || k === "C") {
          c.edgePanel(e, m, e.len - m, y0 + (i ? .15 : .05), y1 - .45, .03, k === "G" ? 0x3d4a50 : glass);
          const cols = Math.max(1, Math.round(e.len / (k === "G" ? 3 : 1.8)));
          for (let j = 1; j < cols; j++) { const s = e.len * j / cols; c.edgePanel(e, s - .06, s + .06, y0, y1 - .45, .06, frameC); }
          c.edgePanel(e, 0, e.len, y1 - .45, y1, .05, line);
        } else if (k === "R") {
          c.edgePanel(e, m, e.len - m, y0 + .95, y1 - .35, .03, glass);
          const cols = Math.max(1, Math.round(e.len / 1.5));
          for (let j = 1; j < cols; j++) { const s = e.len * j / cols; c.edgePanel(e, s - .04, s + .04, y0 + .95, y1 - .35, .05, frameC); }
        } else if (k === "P") {
          const cols = Math.max(1, Math.round(e.len / 3.4)), w = Math.min(1.7, e.len / cols * .55);
          for (let j = 0; j < cols; j++) { const s = e.len * (j + .5) / cols; c.edgePanel(e, s - w / 2, s + w / 2, y0 + .9, y1 - .55, .03, glass); }
        } else if (k === "T") {
          c.edgePanel(e, 0, e.len, y1 - .1, y1 + .02, .04, line);
        }
      }
    }
    return H;
  }
  const shop = (name, en, at, floors, height, rows, wall, glass, opts) =>
    ({name, en, at, minHeight: 8, floors, height, storefronts: true, build: c => commercial(c, height, rows, wall, glass, opts)});

  /* 대전무역회관, 거리뷰 dunsan2-19(2026-11-10, 36.359768,127.380010, 방위 240과 270): 짙은 파란
     유리 커튼월, 가는 세로 멀리언, 꼭대기 밝은 테 한 줄. 높이 79m는 1차 조사값 그대로. */
  models["kr:70:267:78"] = {
    name: "대전무역회관", en: "Daejeon Trade Center", at: [36.359435, 127.378919], minHeight: 30, floors: 18, height: 79,
    build(c) { glassTower(c, 79, 4.0, 0x3d6a97, 0x2c4c6c, 0x8eaecb, 6);
      for (const e of c.edges) c.edgePanel(e, 0, e.len, 77.2, 79, .14, 0xb9c8d3);
      return 79; }
  };
  /* 같은 사진 왼쪽 가까이의 청록 유리 건물(필로티 기둥, 1층 안과 간판). 높이는 지도값 95m 그대로
     두고 겉모습만 유리로 바꾼다. 이름과 높이는 아직 거리뷰로 확인 못 함. */
  models["kr:70:267:79"] = {
    name: "둔산동 유리 업무빌딩", en: "Dunsan glass office tower", at: [36.359466, 127.380081], minHeight: 30, floors: 27, height: 95,
    storefronts: true,
    build(c) { glassTower(c, 95, 3.4, 0x79aebb, 0x5a8794, 0xbfd5da, 7.5, 0x9fb9bf); return 95; }
  };
  // 거리뷰 dunsan2-23(2026-11-11, 36.350562,127.381000, 방위 90): 시청 서쪽 둔산중로 상가 골목.
  models["kr:71:269:65"] = shop("둔산동 상가(흰 타일, 청록 띠창)", "Dunsan shop block", [36.350746, 127.381309], 6, 18.5,
    "GRRPPP", 0xe4e2dc, 0x4f8c8e, {line: 0xd2d0ca});
  models["kr:71:269:72"] = shop("둔산동 상가(붉은 벽돌)", "Dunsan brick block", [36.350179, 127.381462], 5, 18.5,
    "GPPPP", 0x95584a, 0x5d8ea0, {line: 0x7e4a3f, cap: 0xb9b2a6});
  // 거리뷰 dunsan2-24(2026-11-11, 36.353007,127.379515, 방위 90): 타임월드 동쪽 먹자골목.
  models["kr:70:269:33"] = shop("둔산동 상가(흰 판넬, 2층 통유리)", "Dunsan white panel block", [36.353103, 127.379907], 9, 33,
    "CCTTTTTTT", 0xeef0f0, 0x56707e, {line: 0xd9dcdd, frame: 0xd0d4d6});
  models["kr:70:269:46"] = shop("둔산동 상가(회색 석재, 띠창)", "Dunsan stone ribbon block", [36.352733, 127.379864], 11, 37,
    "GRRRRRRRRRR", 0xa3a29d, 0x3f5e66, {line: 0x8e8d88});

  /* --- 4차: 공공건물. 근거는 거리뷰 대조 스레드의 건물별 캡처(streetview/survey, 2026-11-10~11),
     건물마다 한 장씩만 봤다. */
  // 서구청, survey w412982993(2026-11-10, 36.355821,127.383926, 방위 202): 밝은 회색 석재, 푸른 유리 펀치창,
  // 긴 면 가운데 유리 아트리움 띠, 1층 유리와 차양.
  models["kr:71:268:18"] = {
    name: "대전 서구청", en: "Seo-gu Office", at: [36.355426, 127.383725], minHeight: 10, floors: 8, height: 29.5,
    build(c) {
      const r = fit(c.p), f = c.frame(r.cx, r.cz, r.a), W = r.w / 2, D = r.d / 2, H = 29.5, lobby = 4.6, fl = 3.3;
      const stone = 0xd9dad7, glass = 0x6d94b8, atrium = 0x8fb3cc, dark = 0x3b4950, roof = 0x9c9e9b;
      f.box(-W, W, 0, H, -D, D, stone, roof);
      for (const s of f.sides(-W, W, -D, D)) {
        const long = s.s1 - s.s0 > 40, mid = (s.s0 + s.s1) / 2, gap = long ? 6.5 : 0;
        const cols = Math.round((s.s1 - s.s0 - 2 * gap) / 2 / 2.6);
        f.grid(s.side, s.plane, s.s0 + 1.2, mid - gap, lobby + .6, H - 1.2, cols, 7, .6, .58, .04, glass);
        f.grid(s.side, s.plane, mid + gap, s.s1 - 1.2, lobby + .6, H - 1.2, cols, 7, .6, .58, .04, glass);
        if (long) {
          f.panel(s.side, s.plane, mid - 5.5, mid + 5.5, 0, H - .6, .06, atrium);
          f.grid(s.side, s.plane, mid - 5.5, mid + 5.5, 0, H - .6, 6, 8, .06, 1, .09, 0xc7d3da);
        }
        f.panel(s.side, s.plane, s.s0 + 1, s.s1 - 1, .2, lobby - .4, .04, dark);
        f.panel(s.side, s.plane, s.s0, s.s1, lobby - .4, lobby, .3, 0xc4c6c4);
      }
      return H;
    }
  };
  /* 한국은행 대전세종충남본부, survey w502531463(2026-11-11, 36.356514,127.383030, 방위 270): 베이지 석재,
     가운데 8층 탑(청록 창, 양옆 세로 유리 띠)과 2층 날개. 지도 18.5 m는 날개 높이. */
  models["kr:71:268:14"] = {
    name: "한국은행 대전세종충남본부", en: "Bank of Korea Daejeon Branch", at: [36.356511, 127.382139], minHeight: 8, floors: 8, height: 36,
    build(c) {
      const beige = 0xd8d1c1, win = 0x4f8a8c, slot = 0x3f5f7a, roof = 0xa09c92, wing = 10;
      c.walls(0, wing, beige);
      c.roof(wing, roof);
      for (const e of c.edges) {
        if (e.len < 4) continue;
        const n = Math.max(1, Math.round(e.len / 3.2));
        for (let j = 0; j < n; j++) { const s = e.len * (j + .5) / n; c.edgePanel(e, s - .8, s + .8, 1.2, 3.6, .03, 0x3d4d52); c.edgePanel(e, s - .8, s + .8, 5.8, 8.4, .03, win); }
      }
      const r = fit(c.p), f = c.frame(r.cx, r.cz, r.a), tw = r.w * .18, td = r.d * .4, H = 36;
      f.box(-tw, tw, wing, H, -td, td, beige, roof);
      for (const s of f.sides(-tw, tw, -td, td)) {
        const strip = s.s1 - s.s0 > 20 ? 2.4 : 0;
        f.grid(s.side, s.plane, s.s0 + strip + 1, s.s1 - strip - 1, wing + .8, H - 2, Math.round((s.s1 - s.s0 - 2 * strip) / 3), 7, .55, .55, .04, win);
        if (strip) for (const x of [s.s0 + .3, s.s1 - strip - .3]) f.panel(s.side, s.plane, x, x + strip, wing, H - 1, .05, slot);
      }
      return H;
    }
  };
  /* 대전광역시의회 의회동, survey w1108538863(2026-11-11, 36.350091,127.382895, 방위 87): 밝은 회색 석재,
     쌍창이 줄지은 4층 위에 들인 꼭대기 층. 오른쪽 필로티 현관은 아직 없음. */
  models["kr:71:269:76"] = {
    name: "대전광역시의회", en: "Daejeon Metropolitan Council", at: [36.350211, 127.383835], minHeight: 8, floors: 5, height: 22,
    build(c) { return commercial(c, 22, "GPPPP", 0xe2e2dd, 0x5b7686, {line: 0xcfcfca, roof: 0xa3a5a2}); }
  };
  // 서구의회, survey w664549310(2026-11-11, 36.355102,127.383025, 방위 84): 회색 석재 4층, 펀치창, 1층 유리.
  models["kr:71:268:21"] = {
    name: "대전 서구의회", en: "Seo-gu Council", at: [36.355127, 127.383336], minHeight: 8, floors: 5, height: 20,
    build(c) { return commercial(c, 20, "GPPPP", 0xcdcdc9, 0x6a8fb0, {line: 0xbdbdb8}); }
  };
  /* 한화생명 둔산사옥, survey w504118794(2026-11-10, 36.355830,127.380597, 방위 146): 푸른 유리 커튼월에
     회색 층 띠, 기둥 사이로 들인 2층 높이 유리 현관과 흰 차양 띠. */
  models["kr:71:268:17"] = {
    name: "한화생명 둔산사옥", en: "Hanwha Life Dunsan", at: [36.355563, 127.380816], minHeight: 20, floors: 15, height: 54,
    build(c) {
      glassTower(c, 54, 3.4, 0x4f7fa8, 0x97a4ad, 0xc0ccd5, 8, 0x6f8f9c);
      for (const e of c.edges) c.edgePanel(e, 0, e.len, 7.2, 8.4, .25, 0xe8e9e7);
      return 54;
    }
  };
  /* 대전경찰청 저층동(kr:72:268:23), survey w469077592(2026-11-11, 36.354868,127.386806, 방위 269): 유리 벽 위
     금빛 금속 판넬 띠. 뒤의 초록 유리 고층동은 지도 외곽선이 없어 아직 못 넣음. */
  models["kr:72:268:23"] = {
    name: "대전경찰청 저층동", en: "Daejeon Police Agency (low wing)", at: [36.354856, 127.385946], minHeight: 6, floors: 4, height: 17,
    build(c) {
      c.walls(0, 17, 0xd4d7d8);
      c.roof(17, 0x9a9c99);
      for (const e of c.edges) {
        if (e.len < 3) continue;
        c.edgePanel(e, .5, e.len - .5, .3, 12.4, .03, 0x5d8a8f);
        const n = Math.max(1, Math.round(e.len / 1.8));
        for (let j = 1; j < n; j++) { const s = e.len * j / n; c.edgePanel(e, s - .05, s + .05, .3, 12.4, .05, 0xb9c4c6); }
        for (const y of [4.4, 8.4]) c.edgePanel(e, .5, e.len - .5, y - .2, y + .2, .05, 0xb9c4c6);
        c.edgePanel(e, 0, e.len, 12.8, 17, .08, 0xcdb87f);
      }
      return 17;
    }
  };

  /* --- 5차: 업무빌딩. survey 건물별 캡처(2026-11-10~11) 한 장씩. */
  // 넥서스밸리, w503899140(36.354814,127.379582, 방위 95): 황토색 타일 2층 상가 위 유리 격자 업무층.
  models["ov:da52a118-a4ce-4dbb-ae52-9e58eedfe37b:0"] = shop("넥서스밸리", "Nexus Valley", [36.354785, 127.379986], 18, 63,
    "GC" + "R".repeat(16), 0xc9a35a, 0x6b9aa0, {line: 0xb08c48, frame: 0xa8874c});
  // 둔산메트로존, w503891722(36.350057,127.386782, 방위 95): 적갈색 기둥 사이 유리 띠창, 간판 가득.
  models["kr:72:269:83"] = shop("둔산메트로존", "Dunsan Metro Zone", [36.350016, 127.387316], 13, 47,
    "G" + "R".repeat(12), 0x8e6a5e, 0x6c93a8, {line: 0x7a5a50});
  // 원광대학교 치과병원, w1294876677(36.351546,127.382903, 방위 271): 흰 타일 펀치창. 모서리 유리 원통은 아직 없음.
  models["kr:71:269:53"] = shop("원광대학교 치과병원", "Wonkwang Univ. Dental Hospital", [36.351553, 127.382468], 10, 36,
    "G" + "P".repeat(9), 0xe6e6e3, 0x5f7f99, {line: 0xd3d3cf});
  /* KDB산업은행 대전지점, w502541395(2026-11-10, 36.359055,127.383042, 방위 275): 흰 석재, 2~7층 가운데
     석재 기둥 사이 세로 유리 커튼월, 꼭대기 층 펀치창, 1층 유리. */
  models["kr:71:267:17"] = {
    name: "KDB산업은행 대전지점", en: "KDB Daejeon Branch", at: [36.359086, 127.382611], minHeight: 10, floors: 8, height: 27,
    build(c) {
      const r = fit(c.p), f = c.frame(r.cx, r.cz, r.a), W = r.w / 2, D = r.d / 2, H = 27, lobby = 4.6, top = 23.4;
      f.box(-W, W, 0, H, -D, D, 0xdfe1e2, 0x9c9e9b);
      for (const s of f.sides(-W, W, -D, D)) {
        const span = s.s1 - s.s0, g0 = s.s0 + span * .18, g1 = s.s1 - span * .18, n = Math.max(2, Math.round((g1 - g0) / 2.4));
        f.panel(s.side, s.plane, g0, g1, lobby + .4, top, .04, 0x5d86b2);
        f.grid(s.side, s.plane, g0, g1, lobby + .4, top, n, 1, .14, 1, .3, 0xd3d6d8);
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, top + .7, H - 1, Math.round(span / 3), 1, .35, .7, .04, 0x5d7a92);
        for (const x of [s.s0 + 1, g1 + 1]) f.grid(s.side, s.plane, x, x + (g0 - s.s0 - 2), lobby + .4, top, 1, 6, .5, .5, .04, 0x5d7a92);
        f.panel(s.side, s.plane, s.s0 + .8, s.s1 - .8, .2, lobby - .4, .04, 0x3d4b52);
      }
      return H;
    }
  };
  // 현대카드 둔산, w503899141(2026-11-10, 36.351327,127.379871, 방위 24): 푸른 유리 커튼월에 흰 층 띠.
  models["kr:70:269:73"] = {name: "현대카드 둔산", en: "Hyundai Card Dunsan", at: [36.351571, 127.380006], minHeight: 10, floors: 8, height: 27,
    build(c) { glassTower(c, 27, 3.3, 0x5e8fbf, 0xdfe6ea, 0xc8d4dc, 4.5, 0x6f8f9c); return 27; }};
  // 대교 대전센터, w609827709(2026-11-11, 36.354220,127.379374, 방위 276): 짙은 청색 유리와 짙은 회색 틀.
  models["kr:70:269:0"] = {name: "대교 대전센터", en: "Daekyo Daejeon Center", at: [36.354257, 127.378947], minHeight: 10, floors: 9, height: 33,
    build(c) { glassTower(c, 33, 3.5, 0x3f6f9a, 0x2f3b44, 0x55636b, 5, 0x2c3a42); return 33; }};
  // 아모레퍼시픽 대전, w609827711(2026-11-11, 36.354883,127.379380, 방위 279): 밝은 회색 판넬 격자, 2층 높이 흰 기둥 필로티 현관.
  models["kr:70:268:51"] = {name: "아모레퍼시픽 대전", en: "Amorepacific Daejeon", at: [36.354937, 127.378964], minHeight: 20, floors: 17, height: 58,
    build(c) { glassTower(c, 58, 3.4, 0xb9c3c9, 0xd9dee1, 0xe6e9ea, 8, 0x7f9aa6); return 58; }};

  /* --- 6차. survey 건물별 캡처(2026-11-10~11) 한 장씩. */
  // 대전지방식품의약품안전청, w1529959760(2026-11-10, 36.359758,127.382143, 방위 187): 흰 석재와 가운데 청록 유리 커튼월.
  models["kr:71:267:13"] = {
    name: "대전지방식품의약품안전청", en: "Daejeon Regional Food and Drug Office", at: [36.359485, 127.382104], minHeight: 8, floors: 7, height: 25,
    build(c) {
      const r = fit(c.p), f = c.frame(r.cx, r.cz, r.a), W = r.w / 2, D = r.d / 2, H = 25, lobby = 4.4;
      f.box(-W, W, 0, H, -D, D, 0xe3e4e3, 0x9c9e9b);
      for (const s of f.sides(-W, W, -D, D)) {
        const span = s.s1 - s.s0, g0 = s.s0 + span * .3, g1 = s.s1 - span * .3;
        f.panel(s.side, s.plane, g0, g1, lobby + .4, H - 1, .04, 0x6fb0b4);
        f.grid(s.side, s.plane, g0, g1, lobby + .4, H - 1, Math.max(2, Math.round((g1 - g0) / 1.6)), 6, .1, 1, .08, 0xd6e2e2);
        for (const [a, b] of [[s.s0 + 1, g0 - 1], [g1 + 1, s.s1 - 1]]) if (b - a > 2) f.grid(s.side, s.plane, a, b, lobby + .4, H - 1, Math.max(1, Math.round((b - a) / 2.8)), 6, .5, .5, .04, 0x5f8a96);
        f.panel(s.side, s.plane, s.s0 + .8, s.s1 - .8, .2, lobby - .4, .04, 0x7d8d92);
      }
      return H;
    }
  };
  // 한국환경공단 충청권환경본부, w1529959762(2026-11-10, 36.359250,127.381345, 방위 298): 청록 유리 격자 커튼월.
  models["kr:71:267:11"] = {name: "한국환경공단 충청권환경본부", en: "Korea Environment Corporation Chungcheong", at: [36.359389, 127.381025], minHeight: 8, floors: 7, height: 23,
    build(c) { glassTower(c, 23, 3.2, 0x5fa39a, 0xcfd9d6, 0xd8e2df, 4, 0x6f8f8f); return 23; }};
  // KB국민은행 둔산, w504118798(2026-11-11, 36.351750,127.378870, 방위 128): 짙은 초록 무늬 유리.
  models["kr:70:269:72"] = {name: "KB국민은행 둔산", en: "KB Kookmin Bank Dunsan", at: [36.351569, 127.379159], minHeight: 6, floors: 5, height: 18.5, storefronts: true,
    build(c) { glassTower(c, 18.5, 3.4, 0x3c6a68, 0x2f4f4e, 0x5f8a88, 4, 0x2f3f40); return 18.5; }};
  // 삼성디지털프라자 둔산, w608002622(2026-11-11, 36.352581,127.379371, 방위 125): 짙은 회색 석재 기둥과 유리 띠.
  models["kr:70:269:52"] = shop("삼성디지털프라자 둔산 건물", "Dunsan digital plaza block", [36.352363, 127.379751], 10, 36.5,
    "GC" + "R".repeat(8), 0x5d5e60, 0x8fb8c2, {line: 0x4d4e50, frame: 0x8a8e91});
  // 전자랜드 파워센터 둔산, w608002623(2026-11-11, 36.353666,127.379577, 방위 64): 짙은 회색 유리 곡면 상가.
  models["kr:70:269:14"] = shop("전자랜드 둔산 건물", "Dunsan electronics store block", [36.353791, 127.379898], 8, 27,
    "G" + "C".repeat(7), 0x6c7378, 0x7c8f99, {line: 0x3e4448, frame: 0x9aa3a8});
  // 메트로팰리스, w503891711(2026-11-11, 36.352617,127.386696, 방위 94): 분홍빛 타일, 아래 7개 층 유리 띠창 상가, 위 펀치창.
  models["kr:72:269:22"] = shop("메트로팰리스", "Metro Palace", [36.352581, 127.38726], 16, 55,
    "G" + "R".repeat(6) + "P".repeat(9), 0xd9c9b8, 0x7fa3b8, {line: 0xc8b6a4});
  // 둔산현대아이텔, w503891734(2026-11-10, 36.351308,127.388831, 방위 334): 회백색 타일 펀치창, 1층 초록 띠 상가.
  models["kr:72:269:54"] = shop("둔산현대아이텔", "Dunsan Hyundai I-Tel", [36.351544, 127.388687], 17, 61,
    "GR" + "P".repeat(15), 0xd7d6d3, 0x6e8ea8, {line: 0xc5c4c0});

  // 실제 값으로 높이와 층수만 고치는 건물(모양은 기본 렌더러).
  const heights = {
  };

  window.KaistDaejeonModels.register({models, heights});
  window.KaistDunsan = window.KaistDaejeonModels;
})();
