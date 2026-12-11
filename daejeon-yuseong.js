/* 유성온천, 봉명, 장대, 구암 구역 건물 수작업 모델. daejeon-dunsan.js와 같은 방식으로
   KaistDaejeonModels 등록부에 건물마다 덩어리, 층, 창 리듬, 간판 띠, 옥상을 적는다.
   근거(네이버 거리뷰 panoId, 촬영일, 방위)는 docs/realism/yuseong-buildings.md.
   지도 id가 먼저, 지도를 다시 만들면 at(위도, 경도)이 들어가는 외곽선으로 찾는다. */
(function () {
  "use strict";
  const models = Object.create(null), heights = Object.create(null), extras = [];
  const fitOf = p => window.KaistDaejeonModels.fit(p);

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

  // 높이와 층수만 고치는 건물(모양은 기본 렌더러).
  Object.assign(heights, {
    // 거리뷰 yu-06(방위 151~221): 2층 마트, 초록 차양. 게임 이전 26 m, 7층.
    "kr:64:268:52": {name: "G마트 유성", at: [36.356951, 127.343335], floors: 2, height: 8.5}
  });

  (window.KaistCityOverrides || (window.KaistCityOverrides = [])).push({models, heights, extras});
  if (window.KaistDaejeonModels?.register) window.KaistDaejeonModels.find({id: ""}); // 대기열 비우기
  void fitOf;
})();
