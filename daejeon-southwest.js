/* 서남부(도안, 관저, 가수원, 정림, 복수) 건물 수작업 모델. 캠퍼스 realism-*.js처럼 건물마다
   덩어리, 층, 창 리듬, 지붕을 손으로 적는다. 근거(거리뷰 촬영 지점, 날짜, 방위)는
   docs/realism/southwest-buildings.md. 등록부와 도우미(frame, fit)는 daejeon-models.js.
   지도를 koreaworld 방식으로 다시 만들어 id가 바뀌어도 at(실제 위도, 경도)으로 다시 찾는다. */
(function () {
  "use strict";
  const models = Object.create(null), heights = Object.create(null);
  const fit = (...a) => window.KaistDaejeonModels.fit(...a);
  const TAU = Math.PI * 2;

  /* 층마다 창이 도는 상자 한 덩어리. f는 c.frame(), u/v는 지역 좌표, y0부터 floors층.
     style: punched(흰 벽에 네모 창), band(가로 유리 띠), fins(세로 날개벽 사이 유리). */
  function block(f, u0, u1, v0, v1, y0, floors, o = {}) {
    const fh = o.floor ?? 3.9, top = y0 + floors * fh, wall = o.wall ?? 0xeceae4;
    f.box(u0, u1, y0, top + (o.parapet ?? .9), v0, v1, wall, o.roof ?? 0x9b9d9c);
    const glass = o.glass ?? 0x4d6672, pitch = o.pitch ?? 3.2;
    for (const s of f.sides(u0, u1, v0, v1)) {
      if (o.skip && o.skip(s.side)) continue;
      const span = s.s1 - s.s0, cols = Math.max(1, Math.round((span - 1.2) / pitch));
      const style = (o.styles && o.styles[s.side]) || o.style || "punched";
      if (style === "band") {
        for (let i = 0; i < floors; i++) {
          const y = y0 + i * fh;
          f.panel(s.side, s.plane, s.s0 + .5, s.s1 - .5, y + fh * .32, y + fh * .86, .04, glass);
          f.panel(s.side, s.plane, s.s0, s.s1, y + fh * .86, y + fh * .98, .18, o.trim ?? 0xf4f3ef);
        }
      } else if (style === "fins") {
        f.panel(s.side, s.plane, s.s0 + .4, s.s1 - .4, y0 + .3, top - .3, .03, glass);
        for (let i = 0; i <= cols; i++) {
          const x = s.s0 + .6 + (span - 1.2) * i / cols;
          f.panel(s.side, s.plane, x - .25, x + .25, y0, top, .55, o.trim ?? 0xf4f3ef);
        }
      } else {
        f.grid(s.side, s.plane, s.s0 + .6, s.s1 - .6, y0, top, cols, floors, o.fx ?? .56, o.fy ?? .48, .05, glass);
      }
    }
    return top + (o.parapet ?? .9);
  }

  /* 원통(위아래 반지름이 다르면 원뿔대). 로컬 원점 기준, seg 조각. */
  function drum(f, r0, r1, y0, y1, color, seg = 24, cap = color) {
    for (let i = 0; i < seg; i++) {
      const a0 = i / seg * TAU, a1 = (i + 1) / seg * TAU;
      const p = (r, a, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
      // 바깥에서 볼 때 각도가 커지는 쪽으로 밑변(box()의 면 감는 방향과 같음).
      f.quad([p(r0, a0, y0), p(r0, a1, y0), p(r1, a1, y1), p(r1, a0, y1)], color);
      if (cap) f.quad([p(0, 0, y1), p(r1, a0, y1), p(r1, a1, y1)], cap, [0, 1, 0]);
    }
  }
  /* 원통 벽면에 붙인 납작한 판(창, 아치 구멍). a는 방위각, w는 폭(m), out은 벽에서 띄운 거리. */
  function drumPanel(f, r0, r1, y0, y1, a, w, color, out = .06) {
    const t = (y) => r0 + (r1 - r0) * (y - y0) / ((y1 - y0) || 1);
    const da = w / 2 / Math.max(1, r0);
    const p = (r, ang, y) => [Math.cos(ang) * (r + out), y, Math.sin(ang) * (r + out)];
    f.quad([p(t(y0), a - da, y0), p(t(y0), a + da, y0), p(t(y1), a + da, y1), p(t(y1), a - da, y1)], color);
  }
  function dome(f, r, y0, rise, color, seg = 20, rings = 5) {
    for (let k = 0; k < rings; k++) {
      const t0 = k / rings * Math.PI / 2, t1 = (k + 1) / rings * Math.PI / 2;
      drum(f, r * Math.cos(t0), r * Math.cos(t1), y0 + rise * Math.sin(t0), y0 + rise * Math.sin(t1), color, seg, false);
    }
  }

  /* --- 혜천타워(대전과학기술대학교, 복수동). 붉은 벽돌 원통 탑, 위로 조금 가늘어짐.
     세로로 줄지은 작은 창, 꼭대기 종루 층의 아치 구멍, 돌림띠, 청록 돔과 작은 꼭지.
     거리뷰 hyecheon-1(2026-10-21, 방위 180, 67 m), hyecheon-2(2026-10-23, 방위 90, 139 m),
     hyecheon-3(2026-10-21, 방위 220, 85 m). 꼭대기 앙각으로 잰 높이 약 77 m, 지름 약 12~15 m. */
  models["kr:69:280:13"] = {
    name: "혜천타워", en: "Hyecheon Tower", at: [36.30385, 127.37421], minHeight: 25, floors: 20, height: 78,
    build(c) {
      const r = fit(c.p), f = c.frame(r.cx, r.cz, 0);
      const brick = 0x84705f, dark = 0x6e5c4e, stone = 0xc4b8a6, hole = 0x2a2422, teal = 0x4f8a80, win = 0x3b3a3a;
      const R0 = 5.8, R1 = 5.2, shaft = 62;
      drum(f, R0 + .9, R0 + .8, 0, 4.2, dark, 28);                 // 밑동
      drum(f, R0, R1, 4.2, shaft, brick, 28);                        // 몸통
      for (const y of [4.2, 22, 40, shaft - .6]) drum(f, R0 + .25 - (R0 - R1) * (y - 4.2) / (shaft - 4.2), R0 + .25 - (R0 - R1) * (y + .6 - 4.2) / (shaft - 4.2), y, y + .6, stone, 28, false);
      // 세로 창 줄: 네 방향, 층마다 좁은 창.
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + Math.PI / 4;
        for (let y = 7; y < shaft - 3; y += 3.6) drumPanel(f, R0 - (R0 - R1) * (y - 4.2) / (shaft - 4.2), R0 - (R0 - R1) * (y + 1.6 - 4.2) / (shaft - 4.2), y, y + 1.6, a, .9, win);
      }
      // 종루: 아치 구멍 8개, 위아래 돌림띠.
      const bell = shaft + 1;
      drum(f, R1 + .5, R1 + .5, shaft, bell, stone, 28, false);
      drum(f, R1 + .1, R1, bell, bell + 7.5, brick, 28, false);
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8;
        drumPanel(f, R1 + .1, R1, bell + 1, bell + 5.4, a, 2.2, hole, .04);
        drumPanel(f, R1 + .1, R1, bell + 5.4, bell + 6.3, a, 1.4, hole, .04); // 아치 머리를 계단으로 줄여 그림
      }
      drum(f, R1 + .7, R1 + .7, bell + 7.5, bell + 8.6, stone, 28);
      drum(f, R1 - .6, R1 - .6, bell + 8.6, bell + 10, brick, 24);
      dome(f, R1 - .4, bell + 10, 4.6, teal, 24, 6);
      drum(f, .6, .5, bell + 14.4, bell + 16, teal, 8);
      return bell + 16;
    }
  };

  /* --- 건양대학교병원(관저동). 지도 외곽선은 단지를 뭉뚱그린 사각형 둘(43 m, 59 m)이라
     OSM 외곽선(way 620279676) 자리에 동을 나눠 직접 그린다.
     - 서북쪽 옛 본관 탑: 흰 벽, 네모 창 격자, 14층, 옥상 간판(konyang-1, konyang-8).
     - 가운데 5층 심장센터 동과 그 뒤 10층 동(초록 세로띠, 청색 유리)(konyang-8).
     - 남쪽 새 병동: 흰 가로띠 유리 10층, 위층이 앞으로 나온 모양, 세로 유리 계단 띠,
       서쪽에 날개벽 3층 기단(konyang-3, konyang-5, konyang-7).
     - 동쪽 9층 동: 흰 벽에 네모 창(konyang-6).
     거리뷰 2026-10-26~27. 층수는 거리뷰에서 센 값, 층고는 임시값. */
  const KONYANG = {name: "건양대학교병원", en: "Konyang University Hospital", at: [36.30672, 127.34268], minHeight: 20, floors: 14, height: 58,
    build(c) {
      const f = c.frame(0, 0, 0); // 절대 좌표(u=x, v=z)
      const white = 0xeeede8, grey = 0xd9d9d4, blue = 0x4f7a9c, green = 0x8db33a;
      // 서북 옛 본관 탑(14층).
      const t = block(f, -1697, -1677, 6944, 6996, 0, 15, {floor: 3.8, wall: white, pitch: 2.5, fx: .55, fy: .45});
      f.box(-1693, -1681, t, t + 3.2, 6952, 6986, grey);
      f.panel("-v", 6944, -1694, -1680, t - 3.2, t - 1.2, .2, 0x2f8a55); // 북면 옥상 아래 간판 띠
      // 가운데 5층 심장센터 동과 뒤 10층 동.
      block(f, -1668, -1598, 6971, 7029, 0, 5, {floor: 4.1, wall: white, pitch: 3.6});
      const m = block(f, -1660, -1606, 6975, 7012, 20.5, 6, {floor: 3.9, wall: white, glass: blue, pitch: 2.6, styles: {"+u": "band"}});
      f.panel("-u", -1660, -7012, -7006, 14, m - 1, .25, green);
      // 서쪽 둥근 모서리 기단(3층, 날개벽) — 외곽선의 곡선 모서리 자리.
      block(f, -1699, -1672, 6988, 7076, 0, 3, {floor: 4.6, wall: grey, style: "fins", pitch: 2.4});
      // 남쪽 새 병동: 기단 3층(날개벽) 위에 가로띠 7층, 꼭대기 두 층은 0.8 m 나옴.
      block(f, -1672, -1640, 7076, 7133, 0, 2, {floor: 5, wall: 0xf2f1ec, style: "fins", pitch: 1.8, glass: 0x8aa3ad});
      const nb = block(f, -1640, -1578, 7042, 7131, 0, 9, {floor: 4.1, wall: white, style: "band", glass: 0x7f99a6, parapet: 0});
      block(f, -1641.5, -1576.5, 7040.5, 7132.5, nb, 2, {floor: 4.0, wall: white, style: "band", glass: 0x7f99a6});
      f.panel("+v", 7131, 1612, 1618, 4, nb + 8, .5, 0x6f97ad); // 남면 세로 유리 계단 띠
      // 동쪽 9층 동.
      block(f, -1571, -1545, 6972, 7029, 0, 9, {floor: 3.8, wall: white, pitch: 2.8});
      return t + 3.2;
    }};
  models["kr:64:279:22"] = KONYANG;
  // 같은 단지를 겹쳐 그리던 지도 판(59 m 슬래브)은 모델이 대신 그리므로 숨긴다(id로만).
  heights["kr:64:279:21"] = {name: "건양대학교병원(겹친 판)", height: 0, floors: 0};
  // KD U PLAZA(OSM 이름): 거리뷰 kdu-1 방위 76에서 청색 유리 동과 회색 주차 동, 지상 7층. 지도 33 m 9층.
  heights["kr:65:279:139"] = {name: "KD U PLAZA", at: [36.30545, 127.35044], minHeight: 15, floors: 7, height: 26};
  // 가수원 원도안로 동쪽 22 m 상가 판: 거리뷰 kdu-1(2026-10-23, 방위 60~120)에서 그 자리는 자갈 주차장.
  heights["kr:65:279:138"] = {name: "가수원 주차장 자리", height: 0, floors: 0};

  /* --- 건양타워(관저동 상가, 도안중로와 원도안로 모퉁이). 지도 30 m, 8층 → 6층.
     흰 판석 벽, 2층 위 넓은 유리, 남서 모퉁이 1층 카페(konyang-4, 2026-10-26, 방위 90~150). */
  models["kr:64:279:15"] = {name: "건양타워", en: "Konyang Tower", at: [36.30733, 127.34112], minHeight: 15, floors: 6, height: 25,
    build(c) {
      const r = fit(c.p, 0), f = c.frame(r.cx, r.cz, 0), w = r.w / 2, d = r.d / 2;
      const top = block(f, -w, w, -d, d, 4.6, 5, {floor: 3.8, wall: 0xe3e0d8, pitch: 4.2, fx: .78, fy: .62, glass: 0x56666e});
      f.box(-w + .3, w - .3, 0, 4.6, -d + .3, d - .3, 0x3e464a, false); // 1층 상가 유리
      for (const s of f.sides(-w, w, -d, d)) f.panel(s.side, s.plane, s.s0, s.s1, 4.3, 4.9, .3, 0xd8d4ca);
      return top;
    }};

  /* --- 대청병원 본관(정림동, 계백로). 흰 벽, 층마다 가로 창 띠와 발코니 난간, 모서리와 가운데
     초록 세로 유리, 꼭대기 갈색 처마. 지도 47.5 m, 14층 → 12층 약 46 m.
     거리뷰 daecheong-1(2026-10-23, 방위 60), daecheong-3(2026-10-23, 방위 0, 99 m). */
  models["kr:69:279:19"] = {name: "대청병원", en: "Daecheong Hospital", at: [36.30817, 127.37061], minHeight: 20, floors: 12, height: 46,
    build(c) {
      const r = fit(c.p), f = c.frame(r.cx, r.cz, r.a), w = r.w / 2 - 1, d = r.d / 2 - 1;
      const white = 0xf0efea, green = 0x6fa58d, eave = 0x8d5a3c;
      // 아래 두 층 기단은 넓게, 그 위 탑은 외곽선보다 조금 좁게.
      block(f, -w, w, -d, d, 0, 2, {floor: 4.4, wall: 0xdedbd3, pitch: 4, parapet: .4});
      const tw = w * .9, td = d * .78;
      const top = block(f, -tw, tw, -td, td, 8.8, 10, {floor: 3.55, wall: white, style: "band", glass: 0x54707c, trim: 0xf6f5f1, parapet: .3});
      for (const s of f.sides(-tw, tw, -td, td)) {
        const mid = (s.s0 + s.s1) / 2;
        f.panel(s.side, s.plane, mid - 1.6, mid + 1.6, 8.8, top, .1, green);
        f.panel(s.side, s.plane, s.s0, s.s0 + 1.2, 8.8, top, .1, green);
      }
      // 꼭대기 갈색 처마(얕은 지붕).
      f.box(-tw - 1.2, tw + 1.2, top, top + 1.1, -td - 1.2, td + 1.2, eave, 0x7b4c33);
      f.box(-tw * .5, tw * .5, top + 1.1, top + 4, -td * .5, td * .5, 0xe6e4de);
      return top + 4;
    }};

  /* --- 가수원 원도안로 9층 상가(계백로 북쪽). 회색 판 9층, 층마다 긴 유리 줄, 꼭대기와 모서리에
     붉은 띠. 거리뷰 kdu-1(2026-10-23, 36.30515,127.34909, 방위 90~120, 56 m). 지도 31 m 9층 유지. */
  models["kr:65:279:151"] = {name: "가수원 원도안로 9층 상가", en: "Gasuwon 9-storey arcade", at: [36.30477, 127.34950], minHeight: 15, floors: 9, height: 34,
    build(c) {
      const r = fit(c.p), f = c.frame(r.cx, r.cz, r.a), w = r.w / 2, d = r.d / 2;
      const top = block(f, -w, w, -d, d, 4.8, 8, {floor: 3.6, wall: 0x8e9295, style: "band", glass: 0x3f5868, trim: 0x9da1a4});
      f.box(-w + .3, w - .3, 0, 4.8, -d + .3, d - .3, 0x384046, false);
      for (const s of f.sides(-w, w, -d, d)) {
        f.panel(s.side, s.plane, s.s0, s.s1, top - 1.6, top - .4, .12, 0xb33a35);
        f.panel(s.side, s.plane, s.s1 - 1.4, s.s1 - .6, 4.8, top - .4, .12, 0xb33a35);
        f.panel(s.side, s.plane, s.s0, s.s1, 4.4, 5.2, .3, 0x7c8083);
      }
      return top;
    }};

  // 모델 하나가 던지면 타일 전체가 빠지므로, 실패하면 기본 모양으로 돌아가게 감싼다.
  for (const [id, m] of Object.entries(models)) {
    const draw = m.build;
    if (draw.safe) continue;
    m.build = Object.assign(c => { try { return draw(c); } catch (e) { console.warn("southwest model", id, e); return 0; } }, {safe: true});
  }
  if (window.KaistDaejeonModels) window.KaistDaejeonModels.register({models, heights});
  else (window.KaistCityOverrides || (window.KaistCityOverrides = [])).push({models, heights});
})();
