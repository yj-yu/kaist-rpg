/* 유성온천, 봉명, 장대, 구암 구역 건물 수작업 모델. daejeon-dunsan.js와 같은 방식으로
   KaistDaejeonModels 등록부에 건물마다 덩어리, 층, 창 리듬, 간판 띠, 옥상을 적는다.
   근거(네이버 거리뷰 panoId, 촬영일, 방위)는 docs/realism/yuseong-buildings.md.
   지도 id가 먼저, 지도를 다시 만들면 at(위도, 경도)이 들어가는 외곽선으로 찾는다. */
(function () {
  "use strict";
  const models = Object.create(null), heights = Object.create(null), extras = [], clear = [];

  // 외곽선에 맞춘 사각형 좌표틀. u는 가장 긴 변 방향, v는 그 왼쪽(지도 z와 같은 손잡이).
  function rect(c, angle) {
    const r = window.KaistDaejeonModels.fit(c.p, angle);
    return {r, f: c.frame(r.cx, r.cz, r.a), W: r.w / 2, D: r.d / 2};
  }
  // 층마다 같은 색 띠(줄눈, 창 밑 띠)를 한 면에 두른다.
  function lines(f, s, y0, y1, step, h, color, depth = .04) {
    for (let y = y0; y <= y1 + 1e-6; y += step) f.panel(s.side, s.plane, s.s0, s.s1, y - h / 2, y + h / 2, depth, color);
  }
  // 커튼월: 유리 한 장 위에 세로 멀리언과 층 띠.
  function curtain(f, s, s0, s1, y0, y1, glass, mullion, pitch, floor) {
    f.panel(s.side, s.plane, s0, s1, y0, y1, .05, glass);
    const n = Math.max(1, Math.round((s1 - s0) / pitch));
    for (let i = 0; i <= n; i++) {
      const x = s0 + (s1 - s0) * i / n;
      f.panel(s.side, s.plane, x - .07, x + .07, y0, y1, .09, mullion);
    }
    for (let y = y0; y <= y1 + 1e-6; y += floor) f.panel(s.side, s.plane, s0, s1, y - .08, y + .08, .09, mullion);
  }
  // 상가 간판 띠: 층마다 폭과 색이 다른 판. 유성 큰길 상가 건물처럼 면을 거의 덮는다.
  const SIGN = [0x2f5fb0, 0xd23a30, 0xf1f1ee, 0xe98a1f, 0x1f8f8a, 0x2d3a8c, 0xf2c230, 0x3a3a3a];
  function signBands(f, s, y0, floors, floor, seed) {
    let k = seed;
    for (let i = 0; i < floors; i++) {
      const y = y0 + i * floor + floor * .62;
      let x = s.s0 + .4;
      while (x < s.s1 - 1.5) {
        k = (k * 1103515245 + 12345) >>> 0;
        const w = Math.min(s.s1 - .4 - x, 3.5 + (k >>> 8) % 7);
        if ((k >>> 4) % 5) f.panel(s.side, s.plane, x, x + w - .25, y, y + floor * .3, .18, SIGN[(k >>> 12) % SIGN.length]);
        x += w;
      }
    }
  }

  // 지도 외곽선을 변마다 따라가는 면 목록. 각 면은 바깥을 보는 panel()용 {f, side, plane, s0, s1}.
  function faces(c, p, lift = 0) {
    let area = 0;
    for (let i = 0; i < p.length; i++) { const [x0, z0] = p[i], [x1, z1] = p[(i + 1) % p.length]; area += x0 * z1 - x1 * z0; }
    const out = [];
    for (let i = 0; i < p.length; i++) {
      const [x0, z0] = p[i], [x1, z1] = p[(i + 1) % p.length], len = Math.hypot(x1 - x0, z1 - z0);
      if (len < .5) continue;
      const f = c.frame(x0, z0, Math.atan2(z1 - z0, x1 - x0), lift);
      // 감는 방향에 따라 바깥이 -v(왼쪽의 반대) 또는 +v.
      out.push(area > 0 ? {f, side: "-v", plane: 0, s0: 0, s1: len, len} : {f, side: "+v", plane: 0, s0: -len, s1: 0, len});
    }
    return out;
  }
  // 외곽선 그대로 세운 덩어리(벽 + 평지붕). 오목한 외곽선도 지붕을 삼각분할한다.
  function prism(c, p, y0, y1, wall, roof) {
    const w = c.frame(0, 0, 0);
    for (const e of faces(c, p)) e.f.panel(e.side, e.plane, e.s0, e.s1, y0, y1, 0, wall);
    const T = window.THREE;
    if (!roof || !T?.ShapeUtils) return;
    const contour = p.map(([x, z]) => new T.Vector2(x, z));
    for (const [a, b, d] of T.ShapeUtils.triangulateShape(contour, [])) {
      const tri = [a, b, d].map(i => [p[i][0], y1, p[i][1]]);
      w.quad(tri, roof, [0, 1, 0]);
      w.quad(tri.slice().reverse(), roof, [0, 1, 0]);
    }
  }

  /* --- NC 대전유성점(2022년 개관, 지하 1층~지상 10층). 거리뷰 yu-02(2026-11-11, 계룡로,
     panoId AnrHMuGYWG-xxuUBjsi4CA, 방위 17~87): 크림색 판석 상자, 1~3층은 푸른 유리
     커튼월, 모서리마다 위층까지 오르는 푸른 유리 세로 띠, 위층은 창 없는 벽에 가로 줄눈,
     큰길 쪽 벽에 대형 광고 화면. 게임 이전 22 m, 6층 상자. */
  models["kr:64:269:19"] = {
    name: "NC 대전유성점", en: "NC Department Store Daejeon Yuseong", at: [36.353679, 127.34396],
    minHeight: 10, floors: 10, height: 47,
    build(c) {
      const {f, W, D} = rect(c);
      const cream = 0xe9e3d5, joint = 0xd5cebf, glass = 0x3f86c2, deep = 0x2a6aa6, mull = 0xb7c7d2, roof = 0x9c9a93;
      const top = 46, base = 11;
      f.box(-W, W, 0, top, -D, D, cream, roof);
      f.box(-W + 1.2, W - 1.2, top, top + 1.4, -D + 1.2, D - 1.2, 0xa9a69e, roof); // 옥상 난간 안쪽 기계층
      f.sides(-W, W, -D, D).forEach((s, i) => {
        curtain(f, s, s.s0, s.s1, .4, base, glass, mull, 3, 4.6);
        lines(f, s, base + 4.4, top - 2, 4.4, .16, joint);
        // 모서리 유리 세로 띠(오른쪽 끝)와 가운데 들어간 유리 면.
        curtain(f, s, s.s1 - 11, s.s1 - 1.5, base, top - 1.2, deep, 0x8fb1c9, 2.4, 4.4);
        if (i % 2 === 0) curtain(f, s, s.s0 + (s.s1 - s.s0) * .52, s.s0 + (s.s1 - s.s0) * .52 + 8, base, top - 6, deep, 0x8fb1c9, 2.4, 4.4);
        if (i === 1 || i === 3) f.panel(s.side, s.plane, s.s0 + 6, s.s0 + 21, base + 8, base + 17, .2, 0x2f6fd0); // 광고 화면
        f.panel(s.side, s.plane, s.s0, s.s1, top - .5, top, .12, 0xf3efe6);
      });
      // 정문 차양.
      f.box(-6, 6, 4.6, 5.1, -D - 3, -D, 0xd9d6cf, 0xd9d6cf);
      return top + 1.4;
    }
  };

  /* --- 라마다 바이 윈덤 대전(객실 222). 거리뷰 yu-02(방위 87), yu-03(2026-11-11, 계룡로,
     panoId vsTWFFo3t69V36WH7prg7g): 베이지 탑, 긴 면 가운데 어두운 세로 띠, 아래 3층 유리 저층부,
     꼭대기에 붉은 RAMADA 글자. 높이와 층수는 지도 값(62 m, 18층)을 둔다. */
  models["kr:64:269:35"] = {
    name: "라마다 대전 호텔", en: "Ramada by Wyndham Daejeon", at: [36.3531239, 127.3446775],
    minHeight: 30, floors: 18, height: 62,
    build(c) {
      const {f, W, D} = rect(c);
      const wall = 0xd8cab2, joint = 0xc4b69e, win = 0x56626b, strip = 0x6d655c, roof = 0x9a958c;
      const top = 62, podium = 11.5, floor = 3.15;
      f.box(-W, W, 0, top, -D, D, wall, roof);
      for (const s of f.sides(-W, W, -D, D)) {
        const long = s.s1 - s.s0 > 30;
        curtain(f, s, s.s0 + .6, s.s1 - .6, .3, podium - .8, 0x51697a, 0x9aa3a6, 2.6, 3.6);
        const cols = Math.round((s.s1 - s.s0 - 2) / 2.5), rows = Math.floor((top - podium - 3) / floor);
        const mid = (s.s0 + s.s1) / 2;
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, podium, podium + rows * floor, cols, rows, .5, .52, .04, win,
          col => long && Math.abs(s.s0 + 1 + (col + .5) * (s.s1 - s.s0 - 2) / cols - mid) < 2.2);
        if (long) {
          f.panel(s.side, s.plane, mid - 2, mid + 2, podium, top - 1, .08, strip);
          f.panel(s.side, s.plane, mid - 5, mid + 5, top - 4.2, top - 2.2, .2, 0xc6262e); // RAMADA 글자 판
        }
        lines(f, s, podium, podium, 1, .5, joint, .12);
        f.panel(s.side, s.plane, s.s0, s.s1, top - 1, top, .14, 0xe4d9c6);
      }
      f.box(-W * .4, W * .4, top, top + 3.5, -D * .5, D * .5, 0xbab2a5, roof);
      return top + 3.5;
    }
  };

  /* --- 노블레스타워(봉명동). 거리뷰 yu-06(2026-11-12, 온천북로, panoId 55GJGpriYPUiLAHXcY60Xg,
     방위 151~221): 은백색 금속판 탑, 좁은 면 가운데 발코니 세로 홈, 회색 석재 3층 저층부와
     그 위 한 층 들어간 어두운 유리 띠. 층수는 지도 값. */
  models["kr:64:268:59"] = {
    name: "노블레스타워", en: "Noblesse Tower", at: [36.356708, 127.343014], minHeight: 40, floors: 32, height: 95,
    build(c) {
      const {f, W, D} = rect(c);
      const silver = 0xe3e6e8, panelJoint = 0xc9ced2, win = 0x7f97a5, stone = 0xbdb9b2, roof = 0x9b9c9b;
      const podium = 12.5, recess = 16, top = 95, floor = 2.95, inset = 2.2;
      f.box(-W, W, 0, podium, -D, D, stone, roof);
      f.box(-W + inset, W - inset, podium, recess, -D + inset, D - inset, 0x3c4448, roof);
      f.box(-W + inset, W - inset, recess, top, -D + inset, D - inset, silver, roof);
      for (const s of f.sides(-W, W, -D, D)) {
        f.grid(s.side, s.plane, s.s0 + 2, s.s1 - 2, 1, podium - 1, Math.round((s.s1 - s.s0) / 5), 3, .7, .45, .05, 0x55606a);
        f.panel(s.side, s.plane, s.s0, s.s1, podium - .5, podium, .1, 0xd2cec7);
      }
      for (const s of f.sides(-W + inset, W - inset, -D + inset, D - inset)) {
        const short = s.s1 - s.s0 < 30, mid = (s.s0 + s.s1) / 2, rows = Math.floor((top - recess - 2) / floor);
        const cols = Math.round((s.s1 - s.s0 - 2) / 3.2);
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, recess, recess + rows * floor, cols, rows, .42, .55, .04, win,
          col => short && Math.abs(s.s0 + 1 + (col + .5) * (s.s1 - s.s0 - 2) / cols - mid) < 3);
        lines(f, s, recess, top - 1, floor * 2, .08, panelJoint, .03);
        if (short) {
          f.panel(s.side, s.plane, mid - 2.6, mid + 2.6, recess, top - 1, .02, 0x6c787f);
          for (let y = recess + floor; y < top - 1; y += floor) f.panel(s.side, s.plane, mid - 2.6, mid + 2.6, y - .55, y, .3, 0xd8dcdf);
        }
      }
      f.box(-W * .3, W * .3, top, top + 4, -D * .35, D * .35, 0xc9cccd, roof);
      return top + 4;
    }
  };

  /* --- 계룡스파텔(옛 군 휴양소, 2000년 신축, 온천로 81). 원본 지도에 외곽선이 없어 항공사진
     (Esri World Imagery)으로 잰 저층부 사각형을 더한다. 거리뷰 yu-05(2026-11-12, 온천북로,
     panoId LX0Bc9uiFCT6YAakE9Zdpg, 방위 147~217): 분홍빛 베이지 타일, 4층 저층부, 그 뒤 약 15층
     탑(정면 오른쪽에 푸른 유리 세로 띠, 계단실이 지붕 위로 솟음), 서쪽에 약 12층 별관
     (탑 쪽 반은 초록 유리, 지붕 위 짙은 평판 차양). */
  extras.push({id: "yu:gyeryong-spatel", h: 55, fl: 15, style: "civic",
    ring: [[36.356105, 127.34811], [36.356105, 127.348646], [36.355349, 127.348646], [36.355349, 127.34811]]});
  models["yu:gyeryong-spatel"] = {
    name: "계룡스파텔", en: "Gyeryong Spatel", at: [36.355727, 127.348378], minHeight: 20, floors: 15, height: 55,
    build(c) {
      // u: 남쪽(+), v: 서쪽(+). 외곽선은 단지 전체(동서 48 m, 남북 84 m).
      const {f} = rect(c, Math.PI / 2);
      const tile = 0xd8c8bc, joint = 0xc4b3a6, win = 0x4c5a62, glassB = 0x4f7f9c, glassG = 0x4b7466, roof = 0x8f8c86;
      const podium = 15.5, tower = 54, annex = 44, wing = 8;
      const block = (u0, u1, v0, v1, h, rows, pitch, skipFront) => {
        f.box(u0, u1, 0, h, v0, v1, tile, roof);
        for (const s of f.sides(u0, u1, v0, v1)) {
          if (skipFront && skipFront(s)) continue;
          const n = Math.floor((h - 2) / rows);
          f.grid(s.side, s.plane, s.s0 + 1.5, s.s1 - 1.5, 1.5, 1.5 + n * rows, Math.max(1, Math.round((s.s1 - s.s0) / pitch)), n, .4, .45, .04, win);
          f.panel(s.side, s.plane, s.s0, s.s1, h - .6, h, .1, joint);
        }
      };
      // 남북으로 긴 탑(약 15층), 그 북쪽 끝과 동쪽으로 4층 저층부, 서쪽 별관(약 12층), 낮은 동쪽 날개.
      block(-40, 42, -9, 9, tower, 3.3, 3.6, s => s.side === "-u");
      for (const s of f.sides(-40, 42, -9, 9)) if (s.side === "-u") {
        f.grid(s.side, s.plane, s.s0 + 4, s.s1 - 1.5, podium + 1, tower - 2, 4, 11, .38, .45, .04, win);
        f.panel(s.side, s.plane, s.s0 + 2.2, s.s0 + 3.4, podium, tower, .06, glassB); // 서쪽 끝 푸른 유리 세로 띠
      }
      block(-42, -25, -19, 9, podium, 3.6, 4.2);
      f.box(-43.8, -42, 0, 4.2, -10, -2, 0x3a3f42, 0xbab4ab); // 현관
      block(-25, 23, -24, -9, wing, 3.6, 4.2);
      block(-40, -25, 9, 24, annex, 3.4, 3.4, s => s.side === "-u");
      for (const s of f.sides(-40, -25, 9, 24)) if (s.side === "-u") {
        curtain(f, s, (s.s0 + s.s1) / 2, s.s1, podium, annex - .5, glassG, 0x9fb5aa, 1.8, 3.3); // 탑 쪽 반은 초록 유리
        f.grid(s.side, s.plane, s.s0 + 1, (s.s0 + s.s1) / 2 - 1, podium + 1, annex - 2, 3, 8, .4, .45, .04, win);
      }
      f.box(-41.5, -23.5, annex + 1.2, annex + 1.8, 7.5, 25.5, 0x2c3134, 0x2c3134); // 지붕 위 평판 차양
      for (const v of [10.5, 22.5]) f.box(-39.2, -38.8, annex, annex + 1.2, v - .2, v + .2, 0x2c3134);
      f.box(-40, -34, tower, tower + 4.5, 3, 9, tile, roof); // 계단실(서쪽 끝 위)
      return tower + 4.5;
    }
  };

  /* --- 유성웨딩홀(온천동로). 거리뷰 yu-15(2026-11-11, panoId c8IApo-ILYlBk4vzYlwcBQ, 방위 295~5):
     남쪽 끝 흰 고전풍 4층 정면(박공 난간, 아치창, 기둥 현관), 북쪽으로 긴 회색 홀(약 15 m,
     아치창 줄). 게임 이전 23 m, 7층 상자. */
  models["kr:65:268:104"] = {
    name: "유성컨벤션웨딩홀", en: "Yuseong Wedding Hall", at: [36.356694, 127.351514], minHeight: 8, floors: 4, height: 19,
    build(c) {
      const {f, W, D} = rect(c); // u 방향이 남쪽
      const white = 0xf1efe9, grey = 0xa7abae, greyJ = 0x969a9d, win = 0x5d6b74, roof = 0x8f918f;
      const hall = 15, front = 18.5, fu = W - 17;
      f.box(-W, fu, 0, hall, -D, D, grey, roof);
      for (const s of f.sides(-W, fu, -D, D)) {
        if (s.side === "+u") continue;
        lines(f, s, 3, hall - 1, 3, .1, greyJ, .03);
        f.grid(s.side, s.plane, s.s0 + 3, s.s1 - 3, 5, hall - 2.5, Math.round((s.s1 - s.s0) / 7), 1, .32, .9, .05, win);
      }
      f.box(fu, W, 0, front, -D, D, white, roof);
      for (const s of f.sides(fu, W, -D, D)) {
        if (s.side === "-u") continue;
        const n = Math.max(2, Math.round((s.s1 - s.s0) / 5));
        f.grid(s.side, s.plane, s.s0 + 1.5, s.s1 - 1.5, 4.5, front - 3, n, 3, .34, .62, .05, win);
        for (let i = 0; i <= n; i++) {
          const x = s.s0 + 1.5 + (s.s1 - s.s0 - 3) * i / n;
          f.panel(s.side, s.plane, x - .35, x + .35, .4, front - 2.2, .2, 0xfaf9f5); // 기둥
        }
        f.panel(s.side, s.plane, s.s0, s.s1, front - 2.2, front - 1.2, .45, 0xfbfaf7); // 처마 돌림띠
        f.panel(s.side, s.plane, s.s0, s.s1, 0, 1.2, .1, 0xd9d6cf);
      }
      // 정면 박공 난간과 현관 기둥.
      f.box(W - .4, W + .2, front, front + 3.2, -6, 6, white, white);
      f.box(W, W + 4, 6.5, 7.2, -5, 5, white, white);
      for (const v of [-4.5, -1.5, 1.5, 4.5]) f.box(W + 3.2, W + 3.8, 0, 6.5, v - .3, v + .3, 0xfaf9f5);
      return front + 3.2;
    }
  };

  /* --- 유성구보건소(구암동). 거리뷰 yu-13(2026-10-27, panoId 75EE_ECNVYibPr9N4Cwopg, 방위 200~270):
     지상 4층, 베이지 석재에 회색 줄무늬 띠, 둥근 모서리, 아래 붉은 벽돌 기단. 게임 이전 22 m, 6층. */
  models["kr:61:269:6"] = {
    name: "유성구보건소", en: "Yuseong-gu Public Health Center", at: [36.353828, 127.328682], minHeight: 6, floors: 4, height: 17.5,
    build(c) {
      const {f, W, D} = rect(c);
      const stone = 0xd9d3c7, stripe = 0x8f8a82, brick = 0x8a3e31, win = 0x4c5a66, roof = 0x8d8f8c;
      const top = 17.5;
      f.box(-W, W, 0, top, -D, D, stone, roof);
      for (const s of f.sides(-W, W, -D, D)) {
        f.panel(s.side, s.plane, s.s0, s.s1, 0, 2.6, .06, brick);
        for (let y = 3.6; y < top - 1; y += 1.6) f.panel(s.side, s.plane, s.s0, s.s1, y, y + .55, .03, stripe);
        f.grid(s.side, s.plane, s.s0 + 2, s.s1 - 2, 4, top - 1.5, Math.round((s.s1 - s.s0) / 5.5), 3, .32, .4, .07, win);
        f.panel(s.side, s.plane, s.s1 - 7, s.s1 - .5, 7.5, 13.5, .1, 0x5d7584); // 모서리 띠창
      }
      return top;
    }
  };

  /* --- 유성온천역 사거리 북쪽 상가 건물(대학로 계룡로 모서리). 거리뷰 test(2026-11-11, 계룡로,
     panoId fvGW0YQXpGjcub4V-mQaRQ, 방위 0): 7층, 크림 벽에 청록 유리 창띠, 층마다 병원, 학원,
     약국 간판이 면을 덮고, 1층은 은행, 편의점 유리. 지도 높이 23 m, 7층은 맞다. */
  models["kr:64:269:4"] = {
    name: "유성온천역 앞 상가", en: "Yuseong Spa Station corner block", at: [36.35415, 127.3411], minHeight: 10, floors: 7, height: 24,
    build(c) {
      const {f, W, D} = rect(c);
      const wall = 0xe4dfd3, glass = 0x47a7b5, roof = 0x96938c, floor = 3.3, top = 24;
      f.box(-W, W, 0, top, -D, D, wall, roof);
      f.sides(-W, W, -D, D).forEach((s, i) => {
        curtain(f, s, s.s0 + .5, s.s1 - .5, .3, 4.2, 0x5b7380, 0xd0d3d2, 3, 4.2);
        for (let k = 0; k < 6; k++) f.panel(s.side, s.plane, s.s0 + .6, s.s1 - .6, 4.6 + k * floor, 4.6 + k * floor + 1.3, .05, glass);
        signBands(f, s, 4.2, 6, floor, 77 + i * 31);
      });
      f.box(-W * .3, W * .3, top, top + 6, -D * .2, D * .2, 0x3d3d40, 0x3d3d40); // 옥상 광고탑
      return top + 6;
    }
  };

  /* --- 온천로 신축 복합건물(호텔 인터시티 동쪽, 온천로와 온천동로 모서리). 원본 지도에는 헐린 옛
     건물 두 채(kr:65:269:2, kr:65:269:3)가 있고 항공사진(Esri)은 공사 중이라, 터 외곽선은 항공사진의
     공사장 경계로 잡고 옛 건물은 지운다. 거리뷰 yu-04(2026-11-12, 온천로, panoId
     R6JQ1sCfJi0xP6F2r3Cexw, 방위 225~295): 아래 두 층은 짙은 유리(서쪽 모서리를 비스듬히 자른 유리
     벽, 주차 출입구 IN/OUT), 그 위 다섯 층은 흰색과 연회색 타공판이 바둑판처럼 엇갈린 벽, 뒤쪽
     탑은 갈색 틀의 세로 창. 탑 높이는 거리뷰 비례로 어림. */
  // 북쪽 세 점은 항공사진 공사장 울타리보다 약 11 m 남쪽(거리뷰의 보도 폭)으로 들였다.
  const SITE = [[36.354294, 127.348422], [36.354235, 127.348905], [36.354149, 127.349374],
    [36.353763, 127.349213], [36.353774, 127.348838], [36.353839, 127.348409]];
  clear.push(SITE);
  extras.push({id: "yu:oncheon-ro-complex", h: 52, fl: 15, style: "shop", ring: SITE});
  models["yu:oncheon-ro-complex"] = {
    name: "온천로 신축 복합건물", en: "New complex on Oncheon-ro", at: [36.35408, 127.34889], minHeight: 20, floors: 15, height: 52,
    build(c) {
      const {f, W, D} = rect(c);
      const white = 0xe8e9ea, grey = 0xc9ccd0, dark = 0x252c31, glass = 0x3b464d, win = 0x56656d, mull = 0x6b5a4f, roof = 0x8f9294;
      const base = 8.6, podium = 27, top = 52;
      f.box(-W, W, 0, base, -D, D, dark, roof);
      f.box(-W + .3, W - .3, base, podium, -D + .3, D - .3, white, roof);
      for (const s of f.sides(-W, W, -D, D)) {
        curtain(f, s, s.s0 + .5, s.s1 - .5, .3, base - .3, glass, 0x5c666c, 3.2, 4.3);
        f.panel(s.side, s.plane, s.s0 + 4, s.s0 + 11, .2, 4.4, .12, 0x121618); // 주차 출입구
      }
      for (const s of f.sides(-W + .3, W - .3, -D + .3, D - .3)) {
        const w = 2.4, cols = Math.round((s.s1 - s.s0) / w), rows = Math.round((podium - base) / 1.85);
        const cw = (s.s1 - s.s0) / cols, rh = (podium - base) / rows;
        for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++)
          if ((r + k) % 2) f.panel(s.side, s.plane, s.s0 + k * cw, s.s0 + (k + 1) * cw, base + r * rh, base + (r + 1) * rh, .03, grey);
        lines(f, s, base + 3.7, podium - 1, 3.7, .14, 0xb3b6b9, .05);
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, base + 1, podium - 1, Math.round((s.s1 - s.s0) / 7), 5, .18, .55, .06, win);
      }
      // 탑: 터의 남서쪽(-u, +v 쪽) 덩어리.
      const t0 = -W + 6, t1 = -W + 40, v0 = -D + 8, v1 = D - 18;
      if (t1 > t0 + 8 && v1 > v0 + 8) {
        f.box(t0, t1, podium, top, v0, v1, 0xd9d6d0, roof);
        for (const s of f.sides(t0, t1, v0, v1)) {
          const cols = Math.round((s.s1 - s.s0) / 3), rows = Math.floor((top - podium - 1) / 3.15);
          f.grid(s.side, s.plane, s.s0 + .8, s.s1 - .8, podium + .5, podium + .5 + rows * 3.15, cols, rows, .55, .78, .05, win);
          for (let k = 0; k <= cols; k++) {
            const x = s.s0 + .8 + (s.s1 - s.s0 - 1.6) * k / cols;
            f.panel(s.side, s.plane, x - .18, x + .18, podium, top - .8, .09, mull);
          }
        }
        f.box(t0 + 4, t0 + 12, top, top + 4, v0 + 3, v0 + 10, 0xbfc1c3, roof);
      }
      return top + 4;
    }
  };

  /* --- 온천로 45 상가 저층부(대학로 온천공원 건너 모서리, 1층 로이드밤, 홀리스커피). 원본 지도에
     없어 OSM 외곽선(way 1314556894)을 더한다. 거리뷰 yu-08, yu-16(2026-11-11, 대학로, panoId
     0H6iB9cnAyhyMUrbqq2M4Q, 방위 44~114): 5층, 1층 흰 간판 띠와 청록 차양, 2~3층 푸른 유리 띠,
     4층 회색 판과 붉은 박공 장식 간판, 5층 가로 루버, 꼭대기 회색 테. */
  const CORNER = [[36.355598, 127.343155], [36.355675, 127.342501], [36.355754, 127.34244], [36.355946, 127.342517],
    [36.35592, 127.342624], [36.35603, 127.342664], [36.355959, 127.343006], [36.35635, 127.343175], [36.356275, 127.343434],
    [36.355913, 127.34329], [36.355932, 127.3432], [36.355855, 127.343168], [36.355841, 127.343244]];
  extras.push({id: "yu:oncheon-ro-45", h: 20, fl: 5, style: "shop", ring: CORNER});
  models["yu:oncheon-ro-45"] = {
    name: "온천로 45 상가", en: "Oncheon-ro 45 shops", at: [36.35575, 127.34262], minHeight: 5, floors: 5, height: 20,
    build(c) {
      const grey = 0x9a9d9f, light = 0xc9cbcc, glass = 0x4c86b8, louver = 0x7d8184, roof = 0x8e908f;
      const top = 20;
      prism(c, c.p, 0, top, grey, roof);
      faces(c, c.p).forEach(e => {
        const s = {side: e.side, plane: e.plane, s0: e.s0, s1: e.s1}, f = e.f;
        if (e.len < 2) return;
        curtain(f, s, s.s0 + .2, s.s1 - .2, .2, 3.2, 0x3e4a50, 0xe6e6e3, 2.6, 3.2);
        f.panel(s.side, s.plane, s.s0 + .2, s.s1 - .2, 3.3, 4.2, .2, 0xf1f1ee); // 1층 위 흰 간판 띠
        f.panel(s.side, s.plane, s.s0 + .2, s.s1 - .2, 2.9, 3.3, .9, 0x2a8c8a); // 차양
        curtain(f, s, s.s0 + .3, s.s1 - .3, 4.4, 11.6, glass, 0xd5dde2, 2.2, 3.6);
        f.panel(s.side, s.plane, s.s0, s.s1, 11.8, 15.6, .06, light);
        for (let y = 16; y < top - .8; y += .45) f.panel(s.side, s.plane, s.s0 + .3, s.s1 - .3, y, y + .2, .12, louver);
        f.panel(s.side, s.plane, s.s0, s.s1, top - .7, top, .14, 0xb5b8ba);
      });
      return top;
    }
  };

  /* --- 유성온천 아치 조형물(대학로, 온천로 모서리 온천공원 앞). 거리뷰 yu-08, yu-16(2026-11-11,
     대학로, panoId 0H6iB9cnAyhyMUrbqq2M4Q, 방위 44~124): 푸른 타일 모자이크 반원 아치, 앞뒷면에
     흰 글자, 안쪽은 흰색. 항공사진(Esri)으로 두 발 위치를 쟀다(간격 약 15.5 m, 높이 약 8 m는
     거리뷰 비례로 어림). 보행 충돌은 두 발만(외곽선 두 개), 아치 밑으로 걸어 지나갈 수 있다. */
  const ARCH = {a: [36.355498, 127.342417], b: [36.355364, 127.342465]};
  const foot = ([lat, lon], dLat, dLon) => [[lat + dLat, lon - dLon], [lat + dLat, lon + dLon], [lat - dLat, lon + dLon], [lat - dLat, lon - dLon]];
  extras.push({id: "yu:spa-arch-n", h: 8, fl: 1, style: "civic", ring: foot(ARCH.a, .0000065, .0000095)});
  extras.push({id: "yu:spa-arch-s", h: 8, fl: 1, style: "civic", ring: foot(ARCH.b, .0000065, .0000095)});
  const project = ([lat, lon]) => [(lon - 127.361) * 111320 * Math.cos(36.37 * Math.PI / 180), (36.37 - lat) * 110574];
  models["yu:spa-arch-n"] = {
    name: "유성온천 아치", en: "Yuseong Hot Spring arch", at: ARCH.a, minHeight: 0, floors: 1, height: 8,
    build(c) {
      const [ax, az] = project(ARCH.a), [bx, bz] = project(ARCH.b);
      const f = c.frame((ax + bx) / 2, (az + bz) / 2, Math.atan2(bz - az, bx - ax));
      const R = Math.hypot(bx - ax, bz - az) / 2, H = 8, t = 1.4, d = .8, N = 16;
      const blue = 0x4b8fcc, tileFace = 0x86b6de, white = 0xe9eef1;
      const two = (pts, color, n) => { // 양면으로 그려 감기 방향에 상관없이 보이게
        f.quad(pts, color, n);
        f.quad(pts.slice().reverse(), color, n.map(x => -x));
      };
      for (let i = 0; i < N; i++) {
        const p = k => {
          const th = Math.PI * (1 - k / N), cs = Math.cos(th), sn = Math.sin(th);
          return {o: [(R + t / 2) * cs, H * sn + (1 - sn) * .2], n: [(R - t / 2) * cs, (H - t) * sn + (1 - sn) * .2]};
        };
        const A = p(i), B = p(i + 1);
        for (const [v, color] of [[-d, tileFace], [d, tileFace]]) two([[A.o[0], A.o[1], v], [B.o[0], B.o[1], v], [B.n[0], B.n[1], v], [A.n[0], A.n[1], v]], color, [0, 0, Math.sign(v)]);
        const mo = (i + .5) / N, th = Math.PI * (1 - mo);
        two([[A.o[0], A.o[1], -d], [A.o[0], A.o[1], d], [B.o[0], B.o[1], d], [B.o[0], B.o[1], -d]], blue, [Math.cos(th), Math.sin(th), 0]);
        two([[A.n[0], A.n[1], -d], [A.n[0], A.n[1], d], [B.n[0], B.n[1], d], [B.n[0], B.n[1], -d]], white, [-Math.cos(th), -Math.sin(th), 0]);
        // 앞면 흰 글자 줄(모자이크 글씨를 띠로 어림).
        if (i % 2) for (const v of [-d - .03, d + .03]) {
          two([[A.o[0] * .97 + A.n[0] * .03, A.o[1] * .7 + A.n[1] * .3, v], [B.o[0] * .97 + B.n[0] * .03, B.o[1] * .7 + B.n[1] * .3, v],
            [B.o[0] * .6 + B.n[0] * .4, B.o[1] * .45 + B.n[1] * .55, v], [A.o[0] * .6 + A.n[0] * .4, A.o[1] * .45 + A.n[1] * .55, v]], 0xf4f6f7, [0, 0, Math.sign(v)]);
        }
      }
      // 발밑 둥근 받침(낮은 화단 턱).
      for (const u of [-R, R]) f.box(u - 1.2, u + 1.2, 0, .45, -1.3, 1.3, 0xb9b4aa, 0xb9b4aa);
      return H;
    }
  };
  // 남쪽 발은 북쪽 발 모델이 아치 전체를 그리므로 아무것도 더 그리지 않는다.
  models["yu:spa-arch-s"] = {name: "유성온천 아치(남쪽 발)", at: ARCH.b, minHeight: 0, floors: 1, height: 8, build: () => 8};

  /* --- 구암역 지상 역사(유성대로 709번길 옆 긴 건물). 거리뷰 yu-12(2026-10-27, panoId
     n3NGnmEGV-1k-62d7tDm6g, 방위 153~223): 약 77 m 길이의 낮은 회색 건물, 벽 대부분이 가로 금속
     루버, 아래에 초록빛 유리 창띠, 꼭대기 흰 테. 게임 이전 36.5 m, 10층 상자. */
  models["kr:62:268:164"] = {
    name: "구암역", en: "Guam Station", at: [36.3567, 127.3305], minHeight: 5, floors: 3, height: 11,
    build(c) {
      const {f, W, D} = rect(c);
      const metal = 0xb7babc, slat = 0x8f9396, cap = 0xe9eaea, glass = 0x6f9a92, roof = 0x8c8e8f, top = 11;
      f.box(-W, W, 0, top, -D, D, metal, roof);
      for (const s of f.sides(-W, W, -D, D)) {
        f.panel(s.side, s.plane, s.s0, s.s1, 0, 1.2, .05, 0x8d8a84);
        f.grid(s.side, s.plane, s.s0 + 1, s.s1 - 1, 1.4, 3.2, Math.max(1, Math.round((s.s1 - s.s0) / 3.5)), 1, .85, .8, .06, glass);
        for (let y = 3.8; y < top - 1; y += .42) f.panel(s.side, s.plane, s.s0 + .2, s.s1 - .2, y, y + .18, .1, slat);
        f.panel(s.side, s.plane, s.s0, s.s1, top - .9, top, .14, cap);
      }
      return top;
    }
  };

  /* --- 센트럴프라자(계룡로 132번길 모서리). 거리뷰 yu-07(2026-11-11, panoId o6mFEhqRql9KA69f_OTxqA,
     방위 302~12): 짙은 올리브 회색 벽과 푸른 유리 띠, 학원 간판이 층마다 길게 붙고, 1층은 흰 차양과
     초록 띠의 빵집 등 상가. 높이는 지도 값(42 m, 12층). */
  models["kr:64:269:52"] = {
    name: "센트럴프라자", en: "Central Plaza", at: [36.352251, 127.344562], minHeight: 15, floors: 12, height: 42,
    build(c) {
      const {f, W, D} = rect(c);
      const wall = 0x6d6e64, glass = 0x4f7593, roof = 0x8e8f8b, top = 42, floor = 3.3;
      f.box(-W, W, 0, top, -D, D, wall, roof);
      f.sides(-W, W, -D, D).forEach((s, i) => {
        curtain(f, s, s.s0 + .4, s.s1 - .4, .3, 4.2, 0x44525a, 0xeeeeea, 2.8, 4.2);
        f.panel(s.side, s.plane, s.s0 + .4, s.s1 - .4, .25, .9, .08, 0x1f7a45); // 1층 아래 초록 띠
        for (let k = 0; k < 11; k++) f.panel(s.side, s.plane, s.s0 + .6, s.s1 - .6, 5 + k * floor, 5 + k * floor + 1.15, .05, glass);
        if (i % 2 === 0) signBands(f, s, 4.2, 3, floor, 211 + i * 17);
        f.panel(s.side, s.plane, s.s0, s.s1, top - .8, top, .12, 0x8a8b84);
      });
      return top;
    }
  };

  /* --- 옛 대온장호텔 자리 모서리 건물(대학로, 바로그의원, 1층 편의점). 거리뷰 yu-09(2026-11-11,
     panoId lIMG1T8XcuhTcDi98ruFCA, 방위 263~333): 5층, 연회색 벽과 연초록 유리, 1층 푸른 편의점 띠,
     큰길 쪽 면에 아파트 분양 대형 현수막, 옆에 갈색 벽돌 2층 상가. 게임 이전 20.5 m, 6층. */
  models["kr:64:268:84"] = {
    name: "대학로 모서리 상가(옛 대온장호텔 자리)", en: "Daehak-ro corner block", at: [36.355899, 127.341585],
    minHeight: 5, floors: 5, height: 17.5,
    build(c) {
      const top = 17.5, wall = 0xd9dcdc, roof = 0x8f9190;
      prism(c, c.p, 0, top, wall, roof);
      const all = faces(c, c.p), long2 = all.slice().sort((a, b) => b.len - a.len).slice(0, 2);
      for (const e of all) {
        if (e.len < 3) continue;
        const s = {side: e.side, plane: e.plane, s0: e.s0, s1: e.s1}, f = e.f;
        curtain(f, s, s.s0 + .3, s.s1 - .3, .2, 3.4, 0x50606a, 0xe6e8e8, 2.4, 3.4);
        f.panel(s.side, s.plane, s.s0 + .2, s.s1 - .2, 3.4, 4.2, .18, 0x2c67c4); // 편의점 띠
        curtain(f, s, s.s0 + .4, s.s1 - .4, 4.6, top - 1, 0x9fc2bb, 0xe3e6e6, 2, 3.2);
        if (long2.includes(e)) f.panel(s.side, s.plane, s.s0 + e.len * .15, s.s0 + e.len * .7, 5.2, top - 1.6, .25, 0x3d3c6e); // 분양 현수막
      }
      return top;
    }
  };

  // 높이와 층수만 고치는 건물(모양은 기본 렌더러).
  Object.assign(heights, {
    // 거리뷰 yu-06(방위 151~221): 2층 마트, 초록 차양. 게임 이전 26 m, 7층.
    "kr:64:268:52": {name: "G마트 유성", at: [36.356951, 127.343335], floors: 2, height: 8.5}
  });

  (window.KaistCityOverrides || (window.KaistCityOverrides = [])).push({models, heights, extras, clear});
  if (window.KaistDaejeonModels?.register) window.KaistDaejeonModels.find({id: ""}); // 대기열 비우기
})();
