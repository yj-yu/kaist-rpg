/* 대덕구 남부(오정동, 중리동, 송촌동, 법1, 2동, 비래동) 건물 덮어쓰기. 둔산(daejeon-dunsan.js)과 같은
   공용 등록부(daejeon-models.js)를 쓴다. 지도 id로 먼저 찾고, 지도를 다시 만들어 id가 바뀌면 외곽선 안의
   실제 위치(at, 위도 경도)로 찾는다. 근거(네이버 거리뷰 촬영 지점, 공개 자료)는
   docs/realism/daedeok-buildings.md. 외곽선과 보행 충돌은 지도 그대로 두고 높이, 층수, 겉모양만 고친다. */
(function () {
  "use strict";
  const models = Object.create(null), heights = Object.create(null);

  /* ---------- 외곽선 그대로 세우는 도우미 ----------
     c.frame(0,0,0)은 지도 좌표 그대로(y만 1층 바닥 기준)라서 외곽선 변마다 벽, 띠, 창을 붙인다. */
  function inside(x, z, ring) {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[j];
      if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) hit = !hit;
    }
    return hit;
  }
  function area(p) {
    let s = 0;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1];
    return Math.abs(s) / 2;
  }
  /* Edges oriented so that the wall normal (ez,-ex)/len faces outward; that is the normal the
     shared quad winding produces for [start bottom, end bottom, end top, start top]. */
  function walls(p) {
    const out = [];
    for (let i = 0; i < p.length; i++) {
      let [x, z] = p[i], [ex, ez] = p[(i + 1) % p.length];
      let dx = ex - x, dz = ez - z;
      const len = Math.hypot(dx, dz);
      if (len < .3) continue;
      let nx = dz / len, nz = -dx / len;
      if (inside((x + ex) / 2 + nx * .3, (z + ez) / 2 + nz * .3, p)) {
        [x, z, ex, ez] = [ex, ez, x, z]; dx = -dx; dz = -dz; nx = -nx; nz = -nz;
      }
      out.push({x, z, ux: dx / len, uz: dz / len, nx, nz, len});
    }
    return out;
  }
  /* Landmark name on the wall whose outward normal scores highest by pick(e) (longer walls win ties).
     y is height above the ground floor. */
  function sign(c, key, text, pick, y, h, ink, bg) {
    const S = window.KaistDaejeonSigns;
    if (!S) return;
    let best = null, score = -Infinity;
    for (const e of walls(c.p)) {
      const v = pick(e) + Math.min(e.len, 60) / 600;
      if (e.len > text.length * h * .9 && v > score) { score = v; best = e; }
    }
    if (!best) return;
    S.add({key, x: best.x + best.ux * best.len / 2 + best.nx * .45, z: best.z + best.uz * best.len / 2 + best.nz * .45,
      y: c.grade + y, nx: best.nx, nz: best.nz, h, text, ink, bg});
  }
  // A vertical panel on wall e from s0 to s1 metres along it, y0..y1, pushed d out.
  function face(f, e, s0, s1, y0, y1, d, color) {
    if (s1 - s0 < .02 || y1 - y0 < .02) return;
    const ax = e.x + e.ux * s0 + e.nx * d, az = e.z + e.uz * s0 + e.nz * d;
    const bx = e.x + e.ux * s1 + e.nx * d, bz = e.z + e.uz * s1 + e.nz * d;
    f.quad([[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], color, [e.nx, 0, e.nz]);
  }
  // Horizontal polygon (roof or slab) facing up or down.
  function flat(f, p, y, color, down = false) {
    const T = window.THREE;
    const tris = T.ShapeUtils.triangulateShape(p.map(([x, z]) => new T.Vector2(x, z)), []);
    for (const [a, b, c] of tris) {
      const A = p[a], B = p[b], C = p[c];
      // quad() winds (first, i+1, i); its normal is (C-A)x(B-A). Swap so it points up (or down).
      const ny = (C[1] - A[1]) * (B[0] - A[0]) - (C[0] - A[0]) * (B[1] - A[1]);
      const up = ny > 0;
      const tri = up !== down ? [A, B, C] : [A, C, B];
      f.quad(tri.map(([x, z]) => [x, y, z]), color, [0, down ? -1 : 1, 0]);
    }
  }
  // Outline grown outward by d (simple miter, fine for the mostly square footprints here).
  function grow(p, d) {
    const w = walls(p), n = w.length;
    if (n < 3) return p;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = w[(i + n - 1) % n], b = w[i];
      // Intersection of the two offset lines.
      const ax = a.x + a.nx * d, az = a.z + a.nz * d, bx = b.x + b.nx * d, bz = b.z + b.nz * d;
      const den = a.ux * b.uz - a.uz * b.ux;
      if (Math.abs(den) < 1e-3) { pts.push([bx, bz]); continue; }
      const t = ((bx - ax) * b.uz - (bz - az) * b.ux) / den;
      pts.push([ax + a.ux * t, az + a.uz * t]);
    }
    return pts;
  }

  /* Generic storeyed block over the mapped outline.
     o: {floors, floor, lobby, wall, band, glass, frame, pier, pierStep, win:[bottom,top] share of a
     storey, winW share of a bay, bay, roof, parapet, cap, slab:{over,thick,color}, base} */
  function block(c, o) {
    const f = c.frame(0, 0, 0), p = c.p, w = walls(p);
    const floors = o.floors, floor = o.floor ?? 3.6, lobby = o.lobby ?? floor;
    const top = lobby + (floors - 1) * floor;
    for (const e of w) {
      face(f, e, 0, e.len, 0, top, 0, o.wall);
      const bays = Math.max(1, Math.round(e.len / (o.bay ?? 3.2))), pitch = e.len / bays;
      const [wb, wt] = o.win ?? [.3, .78], ww = o.winW ?? .7;
      for (let k = 0; k < floors; k++) {
        const y0 = k ? lobby + (k - 1) * floor : 0, h = k ? floor : lobby;
        if (o.band) face(f, e, 0, e.len, y0 + h - .32, y0 + h + .04, .06, o.band);
        if (!k && o.ground) { o.ground(f, e, h); continue; }
        for (let j = 0; j < bays; j++) {
          if (o.skip && o.skip(j, k, bays, e)) continue;
          const s = j * pitch + pitch * (1 - ww) / 2;
          if (o.frame) face(f, e, s - .07, s + pitch * ww + .07, y0 + h * wb - .07, y0 + h * wt + .07, .025, o.frame);
          face(f, e, s, s + pitch * ww, y0 + h * wb, y0 + h * wt, .05, o.glass);
        }
      }
      if (o.pier) {
        const n = Math.max(1, Math.round(e.len / (o.pierStep ?? 6.5)));
        for (let j = 0; j <= n; j++) {
          const s = Math.min(e.len - .25, Math.max(.25, e.len * j / n));
          face(f, e, s - .25, s + .25, 0, top, .1, o.pier);
        }
      }
      if (o.base) face(f, e, 0, e.len, 0, .7, .07, o.base);
      if (o.parapet) face(f, e, 0, e.len, top, top + o.parapet, 0, o.cap ?? o.wall);
      if (o.decorate) o.decorate(f, e, top);
    }
    let roofY = top;
    if (o.slab) {
      // Thick flat roof slab that overhangs every wall (대덕구청 본관).
      const big = grow(p, o.slab.over), y1 = top + o.slab.thick;
      for (const e of walls(big)) face(f, e, 0, e.len, top, y1, 0, o.slab.color);
      flat(f, big, top, o.slab.color, true);
      flat(f, big, y1, o.roof);
      roofY = y1;
    } else if (o.parapet) {
      // Inner parapet faces so the roof edge reads from above.
      const inner = grow(p, -.3);
      for (const e of walls(inner)) face(f, {...e, nx: -e.nx, nz: -e.nz, x: e.x + e.ux * e.len, z: e.z + e.uz * e.len, ux: -e.ux, uz: -e.uz}, 0, e.len, top, top + o.parapet, 0, o.cap ?? o.wall);
      flat(f, p, top + .02, o.roof);
      roofY = top + o.parapet;
    } else flat(f, p, top, o.roof);
    if (o.hip) roofY = (o.hip.follow ? ringRoof : hipRoof)(c, top, o.hip);
    return roofY;
  }

  /* Hipped tile roof on the outline's fitted rectangle, with deep eaves (한남대 기와 지붕).
     h: {over, rise, color, eave} */
  function hipRoof(c, top, h) {
    const r = window.KaistDaejeonModels.fit(c.p), f = c.frame(r.cx, r.cz, r.a);
    const W = r.w / 2 + h.over, D = r.d / 2 + h.over, rise = h.rise ?? Math.min(r.w, r.d) * .32;
    const ridge = Math.max(0, W - D), y = top + .25;
    // Eave fascia under the roof edge.
    f.box(-W, W, top, y, -D, D, h.eave ?? 0xd9d2c3, false, h.eave ?? 0xd9d2c3);
    const P = (u, yy, v) => [u, yy, v];
    // Four planes; long sides are trapezoids, short sides triangles. Normals from winding.
    f.quad([P(-W, y, -D), P(W, y, -D), P(ridge, y + rise, 0), P(-ridge, y + rise, 0)], h.color);
    f.quad([P(W, y, D), P(-W, y, D), P(-ridge, y + rise, 0), P(ridge, y + rise, 0)], h.color);
    f.quad([P(W, y, -D), P(W, y, D), P(ridge, y + rise, 0)], h.color);
    f.quad([P(-W, y, D), P(-W, y, -D), P(-ridge, y + rise, 0)], h.color);
    // Ridge cap.
    if (ridge > .5) f.box(-ridge, ridge, y + rise - .05, y + rise + .3, -.25, .25, 0x3a3d3f, 0x3a3d3f);
    return y + rise + .3;
  }

  /* Tile roof that follows any outline (L, U shaped wings): a sloped band from the eave line up to
     the outline inset by k, then a low flat ridge deck. Reads as a hipped 기와 roof from the street. */
  function ringRoof(c, top, h) {
    const f = c.frame(0, 0, 0), p = c.p, w = walls(p);
    let per = 0;
    for (const e of w) per += e.len;
    const k = Math.min(5, Math.max(1.2, .42 * 2 * area(p) / Math.max(1, per)));
    const outer = grow(p, h.over), inner = grow(p, -k), y = top + .25, rise = h.rise ?? k * .62;
    const n = outer.length;
    if (n !== inner.length || n < 3) return hipRoof(c, top, h);
    for (const e of walls(outer)) face(f, e, 0, e.len, top, y, 0, h.eave);
    flat(f, outer, top, h.eave, true);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, [ax, az] = outer[i], [bx, bz] = outer[j], [cx, cz] = inner[j], [dx, dz] = inner[i];
      f.quad([[ax, y, az], [bx, y, bz], [cx, y + rise, cz], [dx, y + rise, dz]], h.color);
    }
    flat(f, inner, y + rise, h.ridge ?? 0x34383a);
    return y + rise;
  }

  /* Gabled steel shed on the fitted rectangle (축산물도매시장 옛 창고동). */
  function shed(c, o) {
    const r = window.KaistDaejeonModels.fit(c.p), f = c.frame(r.cx, r.cz, r.a);
    const W = r.w / 2, D = r.d / 2, eave = o.eave, ridge = o.ridge;
    f.box(-W, W, 0, eave, -D, D, o.wall, false);
    // Gable ends (triangles on the short sides) and corrugation stripes.
    f.quad([[W, eave, -D], [W, eave, D], [W, ridge, 0]], o.wall);
    f.quad([[-W, eave, D], [-W, eave, -D], [-W, ridge, 0]], o.wall);
    for (let u = -W + 2; u < W - 1; u += 2) {
      f.panel("-v", -D, u, u + .12, .4, eave - .2, .03, o.rib);
      f.panel("+v", D, -u - .12, -u, .4, eave - .2, .03, o.rib);
    }
    // Big sliding door openings on the long sides.
    for (const s of [-.5, .5]) {
      const u = s * W;
      f.panel("-v", -D, u - 2.4, u + 2.4, 0, 4.6, .04, o.door);
      f.panel("+v", D, -u - 2.4, -u + 2.4, 0, 4.6, .04, o.door);
    }
    const o2 = .6;
    f.quad([[-W - o2, eave - .2, -D - o2], [W + o2, eave - .2, -D - o2], [W + o2, ridge, 0], [-W - o2, ridge, 0]], o.roof);
    f.quad([[W + o2, eave - .2, D + o2], [-W - o2, eave - .2, D + o2], [-W - o2, ridge, 0], [W + o2, ridge, 0]], o.roof);
    return ridge;
  }

  const fill = p => {
    const r = window.KaistDaejeonModels.fit(p);
    return area(p) / Math.max(1, r.w * r.d);
  };

  /* ---------- 대덕구청(오정동) ----------
     공개 자료(대덕구 청사 현황): 본청 1982년 준공, 지하 1층 지상 3층, 의회 포함. 별관 1997년, 지상 5층.
     거리뷰 daedeok-gucheong-3(2026-10-14, 36.346032,127.41542, 방위 309~39): 흰 벽, 층마다 갈색 창 띠,
     두꺼운 콘크리트 지붕판이 벽 밖으로 크게 나온 모양. 지도에는 10층 36.5 m로 잘못 들어 있었다. */
  const gucheong = (floors) => c => block(c, {
    floors, floor: 3.7, lobby: 4.2, wall: 0xecebe6, glass: 0x6b4a34, frame: 0x8e6a4e, win: [.28, .8], winW: .78, bay: 3.4,
    base: 0xb9b6ae, roof: 0x9d9a93, slab: {over: 1.5, thick: .9, color: 0xc8c4bb}
  });
  models["kr:77:270:271"] = {name: "대덕구청 본관", en: "Daedeok-gu Office", at: [36.346684, 127.415333], floors: 3, height: 13.3,
    build: c => { const top = gucheong(3)(c); sign(c, "daedeok-gucheong", "대덕구청", e => e.nz, 12.6, 1.6, "#1d3f73", null); return top; }};
  // 남쪽 동(의회 쪽): 거리뷰 gucheong-3에서 담 너머로 보이는 흰 벽, 깊은 지붕판 건물. 지도에는 8층 29.5 m.
  models["kr:77:270:298"] = {name: "대덕구청 남쪽 동", en: "Daedeok-gu Office south wing", at: [36.346305, 127.415385], floors: 3, height: 13.3, build: gucheong(3)};
  models["kr:77:270:252"] = {name: "대덕구청 본관 2동", en: "Daedeok-gu Office annex", at: [36.347018, 127.415404], floors: 3, height: 13.3, build: gucheong(3)};
  models["kr:77:270:270"] = {name: "대덕구청 별관", en: "Daedeok-gu Office annex", at: [36.346812, 127.414757], floors: 5, height: 19.3,
    build: c => block(c, {floors: 5, floor: 3.6, lobby: 4.3, wall: 0xe4e2dc, glass: 0x4f5e66, frame: 0xf2f1ec, bay: 3, band: 0xcfccc4,
      base: 0xa8a59d, roof: 0x9d9a93, parapet: 1, cap: 0xd0cdc5})};

  /* ---------- 오정농수산물도매시장 ----------
     2010년 현대화 계획(서울신문 2010-11-18): 채소, 저온 경매장 지상 2층동과 청과, 식자재, 주차 지상 3층동.
     거리뷰 daedeok-market-2(2026-10-14, 36.357516,127.407533, 방위 226~306)와 market-4(36.356926,
     127.406013): 회백색 벽에 지붕 밑 굵은 파란 띠, 1층 하역구. 지도에는 8~10층 30~36 m로 과하게 높았다. */
  const hall = (floors, opt = {}) => c => block(c, Object.assign({
    floors, floor: 4.6, lobby: 5.4, wall: 0xdadcdb, glass: 0x5d7684, frame: 0xc9cccc, win: [.45, .8], winW: .62, bay: 4.2,
    roof: 0xa9aca9, parapet: 2.4, cap: 0x1f4d9a,
    // 1층: 하역구 셔터와 기둥.
    ground: (f, e, h) => {
      const n = Math.max(1, Math.round(e.len / 6.5)), pitch = e.len / n;
      for (let j = 0; j < n; j++) {
        const s = j * pitch;
        face(f, e, s + .5, s + pitch - .5, 0, h - 1.1, .04, j % 3 === 1 ? 0x3d4a52 : 0x7f878b);
        face(f, e, s + pitch - .3, s + pitch + .3, 0, h, .12, 0xc4c6c5);
      }
      face(f, e, 0, e.len, h - .9, h - .55, .5, 0x2b5ca8); // 하역구 위 얕은 차양
    }
  }, opt));
  // 건축물대장 표제부(PR #162 자료): kr:75:268:11은 지상 1층 9.1 m(2013년 사용승인). 1층 건물은 1층을 높게.
  for (const [id, at, floors, name] of [
    ["kr:75:268:12", [36.357508, 127.405882], 2, "수산 경매동"], ["kr:75:268:11", [36.357887, 127.40657], 1, "수산 경매동"],
    ["kr:75:267:88", [36.358964, 127.405315], 2, "양파 경매동"], ["kr:75:268:3", [36.35842, 127.406049], 2, "경매동"],
    ["kr:75:268:4", [36.358438, 127.407312], 2, "경매동"], ["kr:75:267:78", [36.35963, 127.406551], 2, "채소 경매동"],
    ["kr:75:267:89", [36.358886, 127.406659], 3, "복합상가동"]]) {
    const lobby = floors === 1 ? 6.7 : 5.4;
    models[id] = {name: "오정농수산물도매시장 " + name, en: "Ojeong Agricultural Wholesale Market", at, floors,
      height: lobby + (floors - 1) * 4.6 + 2.4, build: id === "kr:75:267:89" ? marketFront(floors) : hall(floors, {lobby})};
  }
  /* 복합상가동은 도로 쪽(가장 동쪽을 보는 긴 벽) 지붕 띠에 시장 이름. 공용 간판 도구(daejeon-landmark-signs.js). */
  function marketFront(floors) {
    const base = hall(floors);
    return c => {
      const top = base(c);
      sign(c, "daedeok-market", "오정농수산물도매시장", e => e.nx, 5.4 + (floors - 1) * 4.6 + 1.2, 1.5, "#ffffff", null);
      return top;
    };
  }
  heights["kr:75:268:6"] = {name: "오정농수산물도매시장 저온저장고", at: [36.358326, 127.405185], floors: 2, height: 9};
  /* 축산물도매시장(옛 창고동): 거리뷰 market-3(2025-03-12, 36.360047,127.404612, 방위 218, 258) 회색
     골강판 벽, 짙은 남색 박공 지붕, 큰 미닫이 문. 지도에는 8층 29.5 m. */
  models["kr:75:267:74"] = {name: "오정 축산물도매시장", en: "Ojeong Livestock Market", at: [36.359939, 127.403982], floors: 1, height: 8.5,
    build: c => shed(c, {eave: 6, ridge: 8.5, wall: 0xb7bbbd, rib: 0x9ea3a6, door: 0x4a5257, roof: 0x2c4a73})};

  /* ---------- 법동 관공서 ----------
     대전지방국세청: 거리뷰 daedeok-beop-1(2025-09-02, 36.371589,127.426429, 방위 34~114) 회색 석재 판상형
     8개 층 창 격자, 가운데 세로 유리 띠, 앞쪽 붉은 벽돌 저층동. 지도에는 6층 22 m. */
  models["kr:79:265:4"] = {name: "대전지방국세청", en: "Daejeon Regional Tax Office", at: [36.371845, 127.427506], floors: 7, height: 34.7,
    build: c => block(c, {floors: 7, floor: 4.6, lobby: 6, wall: 0xcdd0cf, glass: 0x52626c, frame: 0xe2e3e0, bay: 2.7, winW: .58, win: [.3, .82],
      band: 0xa9aba9, base: 0x8d8f8d, roof: 0x9a9c99, parapet: 1.1, cap: 0xa3a5a3,
      skip: (j, k, n) => n > 6 && Math.abs(j - (n - 1) / 2) < .6 && k > 0,
      decorate: (f, e, top) => { if (e.len > 25) face(f, e, e.len / 2 - 1.3, e.len / 2 + 1.3, 6, top + .6, .04, 0x3e5868); }})};
  /* 근로복지공단 대전병원(OSM 면 이름은 "대전보훈병원"이지만 건축물대장 표제부 이름과 거리뷰 daedeok-beop-3
     간판은 근로복지공단 대전병원). kr:79:265:44는 대장 지상 3층 16.2 m(1998년). 앞동: 거리뷰 daedeok-bohun-1(2026-10-15, 36.367625,127.428273, 방위 331~51) 흰 판넬 벽,
     층마다 가로 창 띠, 붉은 철골 장식 기둥이 일정 간격. */
  const bohun = c => block(c, {floors: 5, floor: 3.4, lobby: 4.4, wall: 0xedeeec, glass: 0x7f9fb6, frame: 0xd9dcdc, bay: 3.3, winW: .82, win: [.35, .78],
    band: 0xdfe1e1, base: 0x9aa0a3, roof: 0xa7aaa9, parapet: .9, cap: 0xd5d8d8,
    decorate: (f, e) => {
      if (e.len < 30) return;
      for (let s = 12; s < e.len - 6; s += 18) {
        face(f, e, s - .35, s + .35, 0, 18.6, .28, 0xa3342c);
        for (let y = 3.5; y < 18; y += 3.4) face(f, e, s - .7, s + .7, y, y + .45, .34, 0x8f2d26);
      }
    }});
  models["kr:79:265:55"] = {name: "근로복지공단 대전병원", en: "COMWEL Daejeon Hospital", at: [36.368602, 127.428518], floors: 5, height: 18.9, build: bohun};
  models["kr:79:265:44"] = {name: "근로복지공단 대전병원", en: "COMWEL Daejeon Hospital", at: [36.369423, 127.428014], floors: 3, height: 16.1,
    build: c => block(c, {floors: 3, floor: 4.6, lobby: 6, wall: 0xedeeec, glass: 0x7f9fb6, frame: 0xd9dcdc, bay: 3.3, winW: .82, win: [.35, .78],
      band: 0xdfe1e1, base: 0x9aa0a3, roof: 0xa7aaa9, parapet: .9, cap: 0xd5d8d8})};

  /* ---------- 한남대학교(오정동) ----------
     거리뷰 daedeok-hannam-8(2026-10-20, 36.355283,127.420908, 방위 312~32) 대학본부 인돈기념관: 붉은 벽돌
     허리벽, 크림색 콘크리트 기둥과 층 띠, 가로로 긴 창, 처마 깊은 짙은 기와 우진각 지붕. hannam-5(2015-05-22)
     붉은 벽돌에 흰 가로 띠, 기와 지붕. hannam-4(2015-05-22) 공과대학은 갈색 타일 고층동.
     캠퍼스 안 건물 50채를 같은 재료로 칠한다. 5층 이하의 반듯한 외곽선은 기와 지붕, 그 밖은 평지붕.
     높이는 지도 값이 언덕 표면 높이에 끌려 올라간 것이 많아 7층에서 자른다(공과대학, 생활관은 지도 값 유지). */
  const HANNAM = [
    ["kr:78:268:154", 36.356628, 127.420618, 5], ["kr:77:268:138", 36.356362, 127.419404, 13], ["kr:77:268:150", 36.356182, 127.41967, 3],
    ["kr:77:268:173", 36.355681, 127.419382, 2], ["kr:77:268:174", 36.35556, 127.419947, 2], ["kr:77:268:182", 36.355431, 127.418623, 5],
    ["kr:77:268:193", 36.355036, 127.418848, 2], ["kr:77:268:210", 36.354714, 127.419153, 5], ["kr:77:269:39", 36.353518, 127.418906, 6],
    ["kr:78:268:155", 36.356388, 127.421481, 3], ["kr:78:268:160", 36.356086, 127.420394, 2], ["kr:78:268:161", 36.355977, 127.422333, 4],
    ["kr:78:268:180", 36.355663, 127.42084, 3], ["kr:78:268:186", 36.354877, 127.422324, 5], ["kr:78:268:187", 36.354697, 127.420105, 4],
    ["kr:78:269:6", 36.353422, 127.420188, 4], ["kr:78:269:22", 36.352105, 127.422153, 6], ["kr:78:268:152", 36.356772, 127.423232, 9],
    ["kr:78:268:156", 36.356499, 127.423223, 4], ["kr:78:268:162", 36.356072, 127.423732, 3], ["kr:78:268:183", 36.35527, 127.422997, 5],
    ["kr:78:268:189", 36.354247, 127.423132, 4], ["kr:78:269:5", 36.353427, 127.424129, 6], ["kr:78:269:8", 36.353408, 127.425149, 6],
    ["kr:78:269:10", 36.353219, 127.424714, 3], ["kr:78:269:12", 36.352727, 127.423308, 6], ["kr:78:269:20", 36.352537, 127.424911, 3],
    ["kr:78:269:23", 36.352121, 127.423767, 5], ["kr:78:269:28", 36.351913, 127.423314, 6], ["kr:79:268:399", 36.35461, 127.42606, 2],
    ["kr:79:269:29", 36.35374, 127.426659, 6], ["kr:79:269:87", 36.353209, 127.426478, 12], ["kr:79:269:106", 36.352996, 127.425688, 5],
    ["kr:79:269:131", 36.35268, 127.425972, 2], ["kr:79:269:152", 36.352329, 127.426747, 2], ["kr:79:269:172", 36.352268, 127.427111, 4],
    ["kr:79:269:192", 36.35209, 127.425713, 2], ["kr:79:269:194", 36.351921, 127.426846, 2], ["kr:78:269:41", 36.351579, 127.423825, 2],
    ["kr:79:269:193", 36.351893, 127.426302, 2]
  ];
  const TILE_TOWERS = new Set(["kr:77:268:138"]);
  function hannam(floors, tower) {
    return c => {
      const a = area(c.p), roofed = !tower && floors <= 5 && a > 200, square = fill(c.p) > .9;
      return block(c, {
        floors, floor: 3.6, lobby: 4, wall: tower ? 0x8d6c5a : 0x8e4b3f, glass: 0x45545c, frame: 0xf0ece2,
        band: tower ? 0xa9917f : 0xe2d8c3, pier: tower ? null : 0xe2d8c3, pierStep: 6.8, bay: 3.4, winW: .74, win: [.34, .8],
        base: 0x6f6a64, roof: 0x8f8c86, parapet: roofed ? 0 : .8, cap: tower ? 0x9c8270 : 0xd8cfbb,
        hip: roofed ? {follow: !square, over: 1.1, rise: square ? Math.min(4.2, Math.max(2.2, a ** .5 * .12)) : undefined, color: 0x3f4447, eave: 0xe6dfcf} : null
      });
    };
  }
  for (const [id, lat, lon, floors] of HANNAM) {
    const tower = TILE_TOWERS.has(id), h = 4 + (floors - 1) * 3.6;
    models[id] = {name: "한남대학교", en: "Hannam University", at: [lat, lon], floors, height: h, build: hannam(floors, tower)};
  }
  /* 정문 쪽 새 건물은 벽돌이 아니다. 거리뷰 daedeok-hannam-9(2026-10-20, 36.351623,127.421567, 방위 4~84):
     정문 양쪽 56주년 기념관과 동쪽 동은 밝은 회색 석재 7층, 층마다 짙은 청색 유리 띠, 1층 필로티와 유리 현관.
     2015년 거리뷰(hannam-5)의 벽돌 4층은 그 뒤 새로 지어졌다. hannam-10(2025-09-03, 36.353058,127.422778,
     방위 88, 128): 학술정보관 쪽 회백색 6층, 창 격자. */
  const modern = (floors, o = {}) => c => block(c, Object.assign({floors, floor: 3.9, lobby: 5, wall: 0xcfcdc6, glass: 0x2d4a6e,
    frame: 0x9aa3aa, band: 0xbdbab2, bay: 3.6, winW: .9, win: [.36, .86], base: 0x77797a, roof: 0x9a9994, parapet: 1.2, cap: 0xc0bdb5,
    ground: (f, e, h) => { face(f, e, 0, e.len, .2, h - .5, .02, 0x34506c); for (let s = 4; s < e.len - 2; s += 8) face(f, e, s - .35, s + .35, 0, h, .4, 0xd7d5ce); }
  }, o));
  for (const [id, lat, lon, name] of [["kr:78:269:22", 36.352105, 127.422153, "56주년 기념관"], ["kr:78:269:23", 36.352121, 127.423767, "정문 동쪽 동"]])
    models[id] = {name: "한남대학교 " + name, en: "Hannam University", at: [lat, lon], floors: 7, height: 5 + 6 * 3.9 + 1.2, build: modern(7)};
  models["kr:78:269:12"] = {name: "한남대학교 학술정보관", en: "Hannam University Library", at: [36.352727, 127.423308], floors: 6, height: 5 + 5 * 3.9 + 1.2,
    build: modern(6, {wall: 0xdedfdc, glass: 0x4d6274, winW: .6, bay: 2.6, band: null, ground: null, frame: 0xbfc3c5})};

  /* ---------- 법동전통시장 아케이드 ----------
     OSM 지붕 면(way 1123123774, building=roof)은 폭 약 7 m 남북 골목 210 m와 동서 골목 50 m가 엇갈린 십자.
     지도 타일에는 건물이 없어 타일 층(KaistDaejeonLayers)으로 그린다. 반투명 둥근 지붕, 철골 기둥과 아치는
     전통시장 아케이드의 일반 모양(거리뷰 daedeok-beop-5, 2025-09-04, 36.365816,127.43227 입구 쪽 상가 줄).
     두 골목의 가운데 선(위도, 경도)과 폭. */
  const ARCADES = [
    {a: [36.367122, 127.431439], b: [36.365232, 127.431969], w: 7.2},
    {a: [36.366114, 127.431506], b: [36.366214, 127.432071], w: 7}
  ];
  const project = ([lat, lon]) => [(lon - 127.361) * 111320 * Math.cos(36.37 * Math.PI / 180), (36.37 - lat) * 110574];
  window.KaistDaejeonLayers = window.KaistDaejeonLayers || [];
  window.KaistDaejeonLayers.push({
    name: "daedeok-arcade",
    build({K, T, tx, tz, hAt, size}) {
      const mine = ARCADES.map(r => ({...r, A: project(r.a), B: project(r.b)}))
        .filter(r => Math.floor((r.A[0] + r.B[0]) / 2 / size) === tx && Math.floor((r.A[1] + r.B[1]) / 2 / size) === tz);
      if (!mine.length) return null;
      const pos = [], nor = [], col = [], idx = [];
      const C = hex => [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255];
      function quad(p, n, hex) {
        const i = pos.length / 3, c = C(hex);
        for (const q of p) { pos.push(...q); nor.push(...n); col.push(...c); }
        idx.push(i, i + 1, i + 2, i, i + 2, i + 3, i, i + 2, i + 1, i, i + 3, i + 2); // 두 면 모두
      }
      for (const r of mine) {
        const [ax, az] = r.A, [bx, bz] = r.B, len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
        const nx = uz, nz = -ux, half = r.w / 2, eave = 6.2, crown = 8.4, seg = 8;
        const steps = Math.max(1, Math.round(len / 6));
        for (let k = 0; k < steps; k++) {
          const s0 = len * k / steps, s1 = len * (k + 1) / steps;
          const g0 = hAt(ax + ux * s0, az + uz * s0), g1 = hAt(ax + ux * s1, az + uz * s1);
          for (let j = 0; j < seg; j++) {
            const t0 = j / seg, t1 = (j + 1) / seg;
            const off = t => -half + r.w * t, rise = t => eave + (crown - eave) * Math.sin(Math.PI * t);
            const P = (s, g, t) => [ax + ux * s + nx * off(t), g + rise(t), az + uz * s + nz * off(t)];
            const tm = (t0 + t1) / 2, ny = Math.cos(Math.atan2((crown - eave) * Math.PI * Math.cos(Math.PI * tm), r.w));
            quad([P(s0, g0, t0), P(s1, g1, t0), P(s1, g1, t1), P(s0, g0, t1)], [0, ny, 0], 0xcfdde4);
          }
          // 기둥 두 개와 아치 보.
          for (const side of [-1, 1]) {
            const px = ax + ux * s0 + nx * side * half, pz = az + uz * s0 + nz * side * half;
            for (const [dx, dz] of [[ux, uz], [nx, nz]])
              quad([[px - dx * .12, g0, pz - dz * .12], [px + dx * .12, g0, pz + dz * .12], [px + dx * .12, g0 + eave, pz + dz * .12], [px - dx * .12, g0 + eave, pz - dz * .12]], [-dz, 0, dx], 0x6f7880);
          }
          for (let j = 0; j < seg; j++) {
            const t0 = j / seg, t1 = (j + 1) / seg, off = t => -half + r.w * t, rise = t => eave + (crown - eave) * Math.sin(Math.PI * t);
            const P = (t, d) => [ax + ux * (s0 + d) + nx * off(t), g0 + rise(t) - .05, az + uz * (s0 + d) + nz * off(t)];
            quad([P(t0, -.1), P(t1, -.1), P(t1, .1), P(t0, .1)], [0, -1, 0], 0x5f676e);
          }
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      g.computeBoundingSphere();
      const mesh = new T.Mesh(g, new T.MeshStandardMaterial({vertexColors: true, roughness: .6, transparent: true, opacity: .82, side: T.FrontSide}));
      mesh.name = "daedeok-beopdong-arcade";
      return {mesh};
    }
  });

  (window.KaistCityOverrides || (window.KaistCityOverrides = [])).push({district: "daedeok", models, heights});
  if (window.KaistDaejeonModels) window.KaistDaejeonModels.register({models, heights});
  window.KaistDaedeok = {models, heights, block, walls};
})();
