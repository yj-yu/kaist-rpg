/* 도룡동, 엑스포과학공원 일대 건물 수작업 모델. 캠퍼스 realism-*.js, daejeon-dunsan.js와 같은 방법으로
   건물마다 덩어리, 띠, 창 리듬, 옥상을 손으로 적는다. 등록부와 도우미는 daejeon-models.js.
   근거(네이버 거리뷰 촬영 지점, 공개 자료)는 docs/realism/doryong-expo.md. */
(function () {
  "use strict";
  const T = window.THREE;
  const {fit, edgesOf} = window.KaistDaejeonModels || {};
  const models = Object.create(null), heights = Object.create(null);
  const TAU = Math.PI * 2;

  /* ---------- 공용 도우미 ---------- */

  /* 원뿔대(아래 반지름 r0, 위 r1)를 n각으로. color(k)로 칸마다 색을 고를 수 있다. cap: 윗면 색. */
  function frustum(f, r0, r1, y0, y1, n, color, cap = false, bottom = false) {
    const pick = typeof color === "function" ? color : () => color;
    for (let k = 0; k < n; k++) {
      const a0 = k / n * TAU, a1 = (k + 1) / n * TAU, am = (a0 + a1) / 2;
      const slope = (r0 - r1) / Math.max(.01, y1 - y0);
      f.quad([[r0 * Math.cos(a0), y0, r0 * Math.sin(a0)], [r0 * Math.cos(a1), y0, r0 * Math.sin(a1)],
        [r1 * Math.cos(a1), y1, r1 * Math.sin(a1)], [r1 * Math.cos(a0), y1, r1 * Math.sin(a0)]],
        pick(k), [Math.cos(am), slope, Math.sin(am)]);
    }
    if (cap && r1 > .01) f.quad(Array.from({length: n}, (_, k) => [r1 * Math.cos(k / n * TAU), y1, r1 * Math.sin(k / n * TAU)]), cap, [0, 1, 0]);
    if (bottom && r0 > .01) f.quad(Array.from({length: n}, (_, k) => [r0 * Math.cos(-k / n * TAU), y0, r0 * Math.sin(-k / n * TAU)]), bottom, [0, -1, 0]);
  }

  /* 지도 외곽선을 그대로 세운 기둥(벽 + 지붕). p는 세계 좌표, 바깥 고리가 양의 넓이. */
  function prism(c, p, y0, y1, wall, roof) {
    const f = c.frame(0, 0, 0);
    for (const e of edgesOf(p)) f.quad([[e.x, y0, e.z], [e.ex, y0, e.ez], [e.ex, y1, e.ez], [e.x, y1, e.z]], wall);
    if (!roof) return;
    const tri = T.ShapeUtils.triangulateShape(p.map(([x, z]) => new T.Vector2(x, z)), []);
    for (const [a, b, d] of tri) {
      const pa = [p[a][0], y1, p[a][1]], pb = [p[b][0], y1, p[b][1]], pd = [p[d][0], y1, p[d][1]];
      // 위를 보게 감는다.
      const up = (pd[0] - pa[0]) * (pb[2] - pa[2]) - (pd[2] - pa[2]) * (pb[0] - pa[0]);
      f.quad(up < 0 ? [pa, pb, pd] : [pa, pd, pb], roof, [0, 1, 0]);
    }
  }

  /* 외곽선 변마다 바깥쪽 면에 그리는 도구. fn(face, e, i): face.panel(s0,s1,y0,y1,depth,color),
     face.grid(s0,s1,y0,y1,cols,rows,fx,fy,depth,color). s는 변 시작점에서 잰 거리. */
  function eachFace(c, p, fn, minLength = 2) {
    edgesOf(p).forEach((e, i) => {
      if (e.len < minLength) return;
      const f = c.frame(e.x, e.z, e.a);
      fn({
        len: e.len, a: e.a, f,
        panel: (s0, s1, y0, y1, depth, color) => f.panel("-v", 0, s0, s1, y0, y1, depth, color),
        grid: (s0, s1, y0, y1, cols, rows, fx, fy, depth, color, skip) =>
          f.grid("-v", 0, s0, s1, y0, y1, cols, rows, fx, fy, depth, color, skip)
      }, e, i);
    });
  }

  /* 건물 이름 간판(daejeon-landmark-signs.js, 있을 때만). f는 지역 좌표틀, a는 그 각도, (nu,nv)는 지역
     바깥 법선. */
  function sign(f, a, key, u, y, v, nu, nv, text, h, ink, bg) {
    const S = window.KaistDaejeonSigns;
    if (!S) return;
    const [x, wy, z] = f.world(u, y, v), cu = Math.cos(a), su = Math.sin(a);
    S.add({key, x, z, y: wy, nx: nu * cu - nv * su, nz: nu * su + nv * cu, h, text, ink, bg});
  }

  // 외곽선을 안쪽으로 d만큼 줄인 볼록 근사(사각형 외곽선용).
  function inset(p, d) {
    const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cz = p.reduce((s, q) => s + q[1], 0) / p.length;
    return p.map(([x, z]) => {
      const dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz) || 1;
      return [x - dx / l * d * Math.SQRT2, z - dz / l * d * Math.SQRT2];
    });
  }

  /* ---------- 한빛탑 ----------
     1993 대전엑스포 상징탑, 높이 93 m. 거리뷰 dr-hanbit-s(2026-11-03), dr-hanbit-near, dr-hanbit-e
     (2023-05-31): 화강석 기단 위 흰 석재 원통 몸체(위로 조금 가늘어짐)에 붉은 세로 줄, 가운데 높이의
     두 겹 고리 전망대(아래 넓은 고리는 짙은 유리 띠와 은색 관 테, 위 고리는 조금 작음), 그 위 가는
     흰 첨탑에도 붉은 줄. 지도 외곽선(약 19 m 사각)은 기단 넓이. */
  models["kr:72:264:0"] = {
    name: "한빛탑", en: "Hanbit Tower", at: [36.37664, 127.388057], minHeight: 0, floors: 4, height: 93,
    build(c) {
      const r = fit(c.p), f = c.frame(r.cx, r.cz, r.a);
      const n = 28, white = 0xe7e3dc, stone = 0xb9b3aa, red = 0xb5312c, silver = 0xc9ced3, glass = 0x2c3a46, steel = 0x8e979e;
      const stripe = k => (k === 0 || k === n / 2) ? red : white;
      const shaftC = k => (k === 0 || k === n / 2) ? red : (k % 2 ? 0xbdb6ae : 0xc6c0b8);
      const base = Math.min(r.w, r.d) / 2;
      // 기단: 낮은 화강석 단 두 개.
      frustum(f, base, base, 0, 1.2, n, stone, stone);
      frustum(f, base * .72, base * .68, 1.2, 4.5, n, stone, stone);
      // 아래 몸체.
      frustum(f, 6.2, 4.8, 4.5, 40, n, shaftC);
      // 전망대: 아래 넓은 고리(밑면 경사, 유리 띠, 은색 관 테), 위 작은 고리. 은색 관 테는 칸마다 밝고 어둡게.
      const tube = k => k % 2 ? silver : 0xe3e6e8;
      frustum(f, 4.8, 13.2, 38, 41.4, n, silver, false);
      frustum(f, 13.2, 14.2, 41.4, 42.6, n, tube);
      frustum(f, 14.2, 14.2, 42.6, 45.4, n, k => k % 2 ? glass : 0x9aa3aa);
      frustum(f, 14.2, 14.8, 45.4, 46.8, n, tube);
      frustum(f, 14.8, 12.2, 46.8, 47.8, n, steel);
      frustum(f, 11.6, 11.6, 47.8, 50.4, n, k => k % 2 ? glass : 0x9aa3aa);
      frustum(f, 11.6, 12.2, 50.4, 51.6, n, tube);
      frustum(f, 12.2, 4.2, 51.6, 53.6, n, silver, false);
      // 위 몸체와 첨탑.
      frustum(f, 4.2, 3.6, 53.6, 61, n, stripe);
      frustum(f, 3.6, .18, 61, 93, n, stripe, 0xdddad3);
      return 93;
    }
  };

  /* ---------- 대전신세계 Art & Science ----------
     2021 개장, 지하 3층~지상 43층, 엑스포 타워 193 m, 백화점 8개 층(공개 보도). 거리뷰 dr-shinsegae-e,
     dr-shinsegae-n(2026-11-03), dr-shinsegae-far-sw(2026-11-11): 저층부는 밝은 석재 기단(약 11 m) 위
     짙은 청동빛 금속 망 띠(약 30 m), 서쪽 끝은 흰 유리 상자. 동남쪽 모서리의 탑은 청회색 유리,
     꼭대기 약 40 m가 남쪽으로 비스듬히 깎였다. 탑 외곽선은 지도 kr:71:264:5(호텔 오노마). */
  const SSG_PODIUM = 41, SSG_BASE = 13;
  models["kr:71:264:3"] = {
    name: "대전신세계 Art & Science", en: "Daejeon Shinsegae Art & Science", at: [36.375426, 127.381639], minHeight: 10,
    floors: 9, height: SSG_PODIUM,
    build(c) {
      const stone = 0xc9c3b8, bronze = 0x5a5045, bronzeLine = 0x72665a, white = 0xdfe4e6, whiteGlass = 0xa9b6bd,
        roof = 0x8a8a86, plant = 0xa6a6a2, door = 0x34393c;
      prism(c, c.p, 0, SSG_BASE, stone, false);
      prism(c, c.p, SSG_BASE, SSG_PODIUM, bronze, roof);
      const xs = c.p.map(q => q[0]), west = Math.min(...xs), artEnd = west + 108;
      eachFace(c, c.p, face => {
        const {len} = face;
        // 석재 기단의 가로 줄눈과 출입구.
        for (let y = 2.8; y < SSG_BASE; y += 2.8) face.panel(0, len, y - .06, y + .06, .04, 0xb3ada2);
        face.grid(1.5, len - 1.5, .2, 4.6, Math.max(1, Math.round(len / 28)), 1, .35, .95, .06, door);
        // 청동 망 띠: 세로 결과 가로 층선.
        for (let y = SSG_BASE + 4.1; y < SSG_PODIUM - 1; y += 4.1) face.panel(0, len, y - .12, y + .12, .06, bronzeLine);
        const cols = Math.max(2, Math.round(len / 2.4));
        face.grid(0, len, SSG_BASE + .3, SSG_PODIUM - .4, cols, 1, .08, 1, .05, bronzeLine);
        face.panel(0, len, SSG_PODIUM - .9, SSG_PODIUM, .18, 0x3c352d);
        // 망 띠 사이 밝은 판이 드문드문(거리뷰 동쪽 면).
        face.grid(0, len, SSG_BASE + .3, SSG_PODIUM - 1, cols, 7, .5, .8, .07, 0x8b7d6b, (c, r) => (c * 7 + r * 13) % 11 !== 0);
      });
      // 서쪽 끝 흰 유리 상자: 기단 위로 조금 내민 상자, 유리 층 띠.
      const ys = c.p.map(q => q[1]), north = Math.min(...ys), south = Math.max(...ys);
      const g = c.frame(0, 0, 0);
      g.box(west - 1.2, artEnd, SSG_BASE + 1, SSG_PODIUM - 4, north - 1.2, south + 1.2, white, roof);
      const glass = c.frame((west + artEnd) / 2, (north + south) / 2, 0);
      const W = (artEnd - west) / 2 + 1.2, D = (south - north) / 2 + 1.2;
      for (const s of glass.sides(-W, W, -D, D)) {
        glass.grid(s.side, s.plane, s.s0 + .5, s.s1 - .5, SSG_BASE + 2, SSG_PODIUM - 5, Math.round((s.s1 - s.s0) / 1.6), 6, .9, .62, .05, whiteGlass);
      }
      sign(glass, 0, "ssg-art", -W * .45, SSG_PODIUM - 9, D + .3, 0, 1, "신세계", 4.2, "#c8102e", null);
      // 옥상 기계실(밝은 회색 낮은 상자).
      g.box(west + 120, west + 200, SSG_PODIUM, SSG_PODIUM + 5, north + 10, south - 14, plant, roof);
      return SSG_PODIUM;
    }
  };

  models["kr:71:264:5"] = {
    name: "대전신세계 엑스포 타워", en: "Shinsegae Expo Tower", at: [36.374965, 127.383324], minHeight: 5, floors: 43, height: 193,
    build(c) {
      const r = fit(c.p, 0), f = c.frame(r.cx, r.cz, 0);
      // 지도 외곽선(47 x 37 m)보다 탑은 가늘다. 거리뷰 비례로 약 38 x 32 m.
      const W = Math.min(r.w, 38) / 2, D = Math.min(r.d, 32) / 2;
      const glass = 0x5d7184, frameC = 0x8796a3, dark = 0x3a4652, roof = 0x7d858b;
      const shaft = 152, top = 193, floor = 4.25;
      f.box(-W, W, 0, shaft, -D, D, glass, roof);
      // 꼭대기: 서쪽(지역 -u) 면이 비스듬히 깎인 쐐기(dr-shinsegae-far-sw). 동쪽 면은 그대로 올라간다.
      const tipU = -W + W * .9;
      f.quad([[-W, shaft, D], [-W, shaft, -D], [tipU, top, -D], [tipU, top, D]], glass);
      f.quad([[-W, shaft, -D], [W, shaft, -D], [W, top, -D], [tipU, top, -D]], glass, [0, 0, -1]);
      f.quad([[W, shaft, D], [-W, shaft, D], [tipU, top, D], [W, top, D]], glass, [0, 0, 1]);
      f.quad([[W, shaft, -D], [W, shaft, D], [W, top, D], [W, top, -D]], glass, [1, 0, 0]);
      f.quad([[tipU, top, -D], [W, top, -D], [W, top, D], [tipU, top, D]], roof, [0, 1, 0]);
      // 층선과 세로 멀리언.
      for (const s of f.sides(-W, W, -D, D)) {
        for (let y = SSG_PODIUM + floor; y < shaft; y += floor) f.panel(s.side, s.plane, s.s0, s.s1, y - .18, y + .18, .05, dark);
        f.grid(s.side, s.plane, s.s0, s.s1, SSG_PODIUM, shaft, Math.round((s.s1 - s.s0) / 3), 1, .07, 1, .08, frameC);
      }
      // 모서리 세로 홈(밝은 금속).
      for (const [u, v] of [[-W, -D], [W, -D], [W, D], [-W, D]]) f.box(u - .5, u + .5, SSG_PODIUM, shaft, v - .5, v + .5, frameC, false);
      return top;
    }
  };

  /* ---------- 대전컨벤션센터 제2전시장 ----------
     2022 준공, 지하 2층~지상 3층(공개 보도). 거리뷰 dr-hanbit-s, dr-dcc2-w(2026-11-03): 아래 약 1/3은 짙은
     회색 판, 위 2/3는 밝고 어두운 회색 세로 줄무늬 판, 위쪽에 가로 루버 창 띠, 맨 위 흰 처마가 얇게
     나온다. 높이 약 30 m. */
  models["kr:72:264:5"] = {
    name: "대전컨벤션센터 제2전시장", en: "DCC Exhibition Hall 2", at: [36.375426, 127.389337], minHeight: 10, floors: 3, height: 30,
    build(c) {
      const H = 29.2, low = 10.5, dark = 0x5b5e66, roof = 0x9a9c9c, eave = 0xe9e9e6, louvre = 0x4a4e55;
      const tones = [0xd3cec9, 0xb3aca7, 0x8f8984, 0xc4beb9, 0xa49d98];
      prism(c, c.p, 0, H, 0xbab4ae, roof);
      eachFace(c, c.p, (face, e, i) => {
        const {len} = face;
        face.panel(0, len, 0, low, .04, dark);
        // 줄무늬: 0.9~2.6 m 폭, 색 다섯 가지를 섞는다(같은 변은 늘 같은 순서).
        let s = 0, k = i * 7;
        while (s < len) {
          const w = Math.min(len - s, .9 + ((k * 37) % 17) / 10);
          face.panel(s, s + w, low, H - 1.2, .05, tones[k % tones.length]);
          s += w; k++;
        }
        face.panel(0, len, low - .25, low + .25, .1, 0x3f4248);
        // 위쪽 루버 창 띠(짧은 조각 몇 개).
        face.grid(4, len - 4, H - 6.5, H - 4, Math.max(1, Math.round(len / 22)), 1, .35, 1, .08, louvre);
        // 화물 출입구.
        face.grid(6, len - 6, 0, 5.2, Math.max(1, Math.round(len / 34)), 1, .18, 1, .07, 0x3a3d42);
        face.panel(-.6, len + .6, H - .6, H + .4, 1.4, eave);
      });
      return H + .4;
    }
  };

  /* ---------- 대전컨벤션센터(제1전시장) ----------
     2008 개관. 거리뷰 dr-dcc-s(2026-11-03, 방위 330~30): 흰 벽, 남쪽 정면은 비스듬히 기운 큰 유리벽과
     얇은 흰 처마, 동쪽에 DCC 글씨가 붙은 높은 흰 상자(전시홀). */
  models["kr:73:264:7"] = {
    name: "대전컨벤션센터", en: "Daejeon Convention Center", at: [36.374884, 127.391345], minHeight: 10, floors: 4, height: 24,
    build(c) {
      const white = 0xeceae4, roof = 0xb9bcbc, glass = 0x7fa0aa, mull = 0xdfe3e3, H = 23;
      prism(c, c.p, 0, H, white, roof);
      eachFace(c, c.p, (face, e) => {
        const {len, a} = face;
        // 서쪽 날개의 남, 동, 서쪽 면이 큰 유리벽(dr-dcc-s). 동쪽 전시홀은 흰 벽.
        const nz = -Math.cos(a), mid = e.x + (e.ex - e.x) / 2;
        if (mid < 2760 && nz > -.5 && len > 12) {
          face.panel(1, len - 1, 1, H - 3.5, .06, glass);
          face.grid(1, len - 1, 1, H - 3.5, Math.round(len / 3.2), 4, .08, 1, .1, mull);
          face.panel(-2, len + 2, H - 1.4, H - .4, 3.2, white);
        } else {
          face.grid(2, len - 2, 3, H - 4, Math.max(1, Math.round(len / 9)), 2, .55, .25, .05, 0x9fb0b4);
          face.panel(0, len, H - .8, H, .3, 0xf4f3ef);
        }
      }, 6);
      const xs = c.p.map(q => q[0]), ys = c.p.map(q => q[1]), east = Math.max(...xs), south = Math.max(...ys);
      sign(c.frame(0, 0, 0), 0, "dcc1", east - 42, H - 4, south - 15.2, 0, 1, "DCC 대전컨벤션센터", 3, "#1d3f8f", null);
      return H;
    }
  };

  /* ---------- 대전엑스포 통일관, 엑스포 기념관 ----------
     거리뷰 dr-hanbit-e, dr-hanbit-near(2023-05-31): 분홍빛 회색 석재로 쌓은 계단식 몸체(약 13 m) 위를
     짙은 청록 철골 격자의 물결 지붕이 덮는다. 기념관도 같은 짝. */
  function wavePavilion(c) {
    const r = fit(c.p), f = c.frame(r.cx, r.cz, r.a), W = r.w / 2, D = r.d / 2;
    const stone = 0xb8aca7, dark = 0x7b716d, lattice = 0x5b8f9c, under = 0x86aab3, rib = 0xd9dcdc, roof = 0x8f8a86;
    f.box(-W * .8, W * .8, 0, 5, -D * .8, D * .8, stone, roof);
    f.box(-W * .55, W * .55, 5, 14, -D * .5, D * .5, stone, roof);
    for (const s of f.sides(-W * .55, W * .55, -D * .5, D * .5)) {
      f.grid(s.side, s.plane, s.s0 + 2, s.s1 - 2, 6, 11.5, Math.max(1, Math.round((s.s1 - s.s0) / 9)), 1, .3, .5, .05, dark);
    }
    // 물결 지붕: 긴 축을 따라 한 번 솟았다 내려앉는 면. 기둥 네 개.
    const n = 16, lift = y => 17.5 + 11 * Math.sin(Math.PI * Math.min(1, y * 1.15)) ** 1.6;
    const U = W * 1.05, V = D * 1.08;
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, u0 = -U + 2 * U * t0, u1 = -U + 2 * U * t1;
      const y0 = lift(t0), y1 = lift(t1);
      f.quad([[u0, y0, -V], [u0, y0, V], [u1, y1, V], [u1, y1, -V]], under); // 아래를 본다
      f.quad([[u0, y0 + .05, V], [u0, y0 + .05, -V], [u1, y1 + .05, -V], [u1, y1 + .05, V]], lattice); // 위를 본다
      f.quad([[u0, y0 - .35, -V], [u1, y1 - .35, -V], [u1, y1, -V], [u0, y0, -V]], rib);
      f.quad([[u1, y1 - .35, V], [u0, y0 - .35, V], [u0, y0, V], [u1, y1, V]], rib);
      // 격자 갈비(아래에서 보이는 흰 철골).
      f.quad([[u0 - .2, y0 - .3, -V], [u0 - .2, y0 - .3, V], [u0 + .2, y0 - .3, V], [u0 + .2, y0 - .3, -V]], rib, [0, -1, 0]);
    }
    for (const [u, v] of [[-.55, -.8], [.55, -.8], [-.55, .8], [.55, .8]]) {
      f.box(U * u - .3, U * u + .3, 4.5, lift(.5 + u / 2 * (U / U)) - .3, V * v - .3, V * v + .3, rib, false);
    }
    const east = Math.cos(r.a) >= 0 ? 1 : -1; // 동쪽(한빛탑 쪽)을 보는 면
    sign(f, r.a, "pav-" + Math.round(r.cx), east * (W * .55 + .05), 11, 0, east, 0, r.cz < -730 ? "대전엑스포기념관" : "대전통일관", 1.6, "#1f2f5f", null);
    return lift(.5) + .1;
  }
  models["kr:72:264:1"] = {name: "대전엑스포 통일관", en: "Daejeon Expo Unification Pavilion", at: [36.376331, 127.388891], minHeight: 5, floors: 3, height: 21, build: wavePavilion};
  models["kr:72:263:12"] = {name: "대전엑스포 기념관", en: "Daejeon Expo Memorial Hall", at: [36.376918, 127.388723], minHeight: 5, floors: 3, height: 21, build: wavePavilion};

  /* ---------- TJB 대전방송 ----------
     거리뷰 dr-tjb-s(2026-11-03, 방위 330~30): 동쪽 절반은 약 20층 청회색 유리 탑(꼭대기 모서리 사선),
     서쪽은 비스듬히 잘린 유리 저층동(약 8층), 둘 사이 낮은 유리 로비. */
  models["kr:73:264:9"] = {
    name: "TJB 대전방송", en: "TJB Daejeon Broadcasting", at: [36.375256, 127.394127], minHeight: 10, floors: 20, height: 78.5,
    build(c) {
      const r = fit(c.p, 0), f = c.frame(r.cx, r.cz, 0), W = r.w / 2, D = r.d / 2;
      const glass = 0x9ab6c9, glass2 = 0x87a6bd, mull = 0xd3dde4, roof = 0x8a9095, lobby = 0x56707f;
      // 로비 띠(전체 외곽선, 7 m).
      f.box(-W, W, 0, 7, -D, D, lobby, roof);
      // 동쪽 탑: 북쪽이 높은 사선 지붕.
      const u0 = W - 34, top = 78.5, low = 70;
      f.box(u0, W, 7, low, -D + 4, D - 4, glass, roof);
      f.quad([[u0, low, D - 4], [W, low, D - 4], [W, low, -D + 4], [u0, low, -D + 4]].reverse(), roof, [0, 1, 0]);
      f.quad([[u0, low, -D + 4], [W, low, -D + 4], [W, top, -D + 4], [u0, top, -D + 4]], glass, [0, 0, -1]);
      f.quad([[u0, low, -D + 4], [u0, top, -D + 4], [u0, low, D - 4]].reverse(), glass, [-1, 0, 0]);
      f.quad([[W, low, D - 4], [W, top, -D + 4], [W, low, -D + 4]].reverse(), glass, [1, 0, 0]);
      f.quad([[u0, low, D - 4], [u0, top, -D + 4], [W, top, -D + 4], [W, low, D - 4]], glass2, [0, .7, .7]);
      for (const s of f.sides(u0, W, -D + 4, D - 4)) {
        for (let y = 7 + 3.9; y < low; y += 3.9) f.panel(s.side, s.plane, s.s0, s.s1, y - .1, y + .1, .04, mull);
        f.grid(s.side, s.plane, s.s0, s.s1, 7, low, Math.round((s.s1 - s.s0) / 1.8), 1, .06, 1, .05, mull);
      }
      sign(f, 0, "tjb", (u0 + W) / 2, low - 4, D - 4 + .1, 0, 1, "TJB", 5, "#ffffff", null);
      // 서쪽 저층동: 남쪽으로 기울어 내려가는 유리 쐐기.
      const w1 = -W + 2, w2 = u0 - 6, hi = 34, lo = 20;
      f.box(w1, w2, 7, lo, -D + 2, D - 2, glass, roof);
      f.quad([[w1, lo, -D + 2], [w2, lo, -D + 2], [w2, hi, -D + 2], [w1, hi, -D + 2]], glass, [0, 0, -1]);
      f.quad([[w2, lo, D - 2], [w1, lo, D - 2], [w1, hi, -D + 2], [w2, hi, -D + 2]], glass2, [0, .6, .8]);
      f.quad([[w1, lo, D - 2], [w1, lo, -D + 2], [w1, hi, -D + 2]], glass, [-1, 0, 0]);
      f.quad([[w2, lo, -D + 2], [w2, lo, D - 2], [w2, hi, -D + 2]], glass, [1, 0, 0]);
      for (const s of f.sides(w1, w2, -D + 2, D - 2)) {
        for (let y = 7 + 3.9; y < lo; y += 3.9) f.panel(s.side, s.plane, s.s0, s.s1, y - .1, y + .1, .04, mull);
      }
      return top;
    }
  };

  /* ---------- 아이호텔(I-Hotel) 레지던스 ----------
     거리뷰 dr-tjb-s 방위 330: 흰 14층 판상, 남쪽 면에 붉은 상자 발코니가 엇갈려 튀어나온다. */
  models["kr:73:264:11"] = {
    name: "I-Hotel", en: "I-Hotel", at: [36.374847, 127.393121], minHeight: 10, floors: 14, height: 47,
    build(c) {
      const r = fit(c.p, 0), f = c.frame(r.cx, r.cz, 0), W = r.w / 2, D = r.d / 2;
      const white = 0xeeece6, red = 0xc9472c, glass = 0x4d5b63, roof = 0x9a9893, fl = 3.2, H = 14 * fl + 2;
      f.box(-W, W, 0, H, -D, D, white, roof);
      f.box(-W * .3, W * .3, H, H + 3.5, -D * .4, D * .4, white, roof);
      for (const s of f.sides(-W, W, -D, D)) {
        const cols = Math.max(2, Math.round((s.s1 - s.s0) / 3));
        f.grid(s.side, s.plane, s.s0 + .6, s.s1 - .6, 4, H - 1, cols, 13, .45, .5, .04, glass);
      }
      // 남쪽(+v) 면의 붉은 상자: 층마다 칸을 바꿔 엇갈린다.
      const cols = Math.round(2 * W / 3.4), pitch = 2 * W / cols;
      for (let i = 1; i < 14; i++) for (let k = 0; k < cols; k++) {
        if ((k + i) % 3 !== 0) continue;
        const u = -W + pitch * k;
        f.box(u + .2, u + pitch - .2, 4 + (i - 1) * fl, 4 + i * fl - .3, D, D + 1.3, red, red);
      }
      return H + 3.5;
    }
  };

  /* ---------- 롯데시티호텔 대전 ----------
     거리뷰 dr-lotte-s(2026-11-03, 방위 330~30): 회베이지 석재 격자 벽에 세로로 긴 창이 두 칸씩, 가운데
     세로 유리 틈, 1층은 짙은 유리 로비와 석재 기둥. 높이는 지도 값(77 m) 유지. */
  models["kr:73:264:2"] = {
    name: "롯데시티호텔 대전", en: "Lotte City Hotel Daejeon", at: [36.376207, 127.393062], minHeight: 30, floors: 22, height: 77,
    build(c) {
      const r = fit(c.p, 0), f = c.frame(r.cx, r.cz, 0), W = r.w / 2, D = r.d / 2;
      const stone = 0xc2bcb2, joint = 0xa9a39a, glass = 0x4d5a62, slot = 0x6d8794, roof = 0x8e8c86, lobby = 6, H = 77, fl = (H - lobby - 2) / 21;
      f.box(-W, W, 0, H, -D, D, stone, roof);
      for (const s of f.sides(-W, W, -D, D)) {
        const span = s.s1 - s.s0, mid = (s.s0 + s.s1) / 2;
        f.panel(s.side, s.plane, s.s0 + .4, s.s1 - .4, .2, lobby - .6, .05, glass);
        f.grid(s.side, s.plane, s.s0 + 1, mid - 1.6, lobby + .5, H - 2, Math.round((span / 2 - 2.6) / 1.7), 21, .55, .72, .04, glass);
        f.grid(s.side, s.plane, mid + 1.6, s.s1 - 1, lobby + .5, H - 2, Math.round((span / 2 - 2.6) / 1.7), 21, .55, .72, .04, glass);
        f.panel(s.side, s.plane, mid - 1.3, mid + 1.3, lobby, H - 1, .03, slot);
        for (let y = lobby; y < H - 2; y += fl * 3) f.panel(s.side, s.plane, s.s0, s.s1, y - .15, y + .15, .06, joint);
      }
      f.box(-W * .4, W * .4, H, H + 4, -D * .4, D * .4, joint, roof);
      return H + 4;
    }
  };

  /* ---------- 대전MBC ----------
     거리뷰 dr-mbc-s(2026-11-03, 방위 330~30), dr-mbc-far(방위 30): 남쪽으로 둥글게 휜 파란 유리 본관(약
     11층), 서북쪽 짙은 청색 세로 코어 위 격자 송신탑. 높이는 본관 44 m, 코어 58 m, 탑 끝 약 78 m로 판독. */
  models["kr:73:264:5"] = {
    name: "대전MBC", en: "Daejeon MBC", at: [36.375956, 127.397105], minHeight: 20, floors: 11, height: 44,
    build(c) {
      const glass = 0x7097c2, mull = 0xc6d4e2, core = 0x2c3f77, roof = 0x8c9196, mast = 0xb9bec4, H = 44;
      prism(c, c.p, 0, H, glass, roof);
      eachFace(c, c.p, face => {
        const {len} = face;
        for (let y = 5; y < H; y += 3.9) face.panel(0, len, y - .2, y + .2, .25, mull);
        face.grid(0, len, 0, H, Math.max(1, Math.round(len / 1.6)), 1, .05, 1, .08, mull);
      }, 3);
      // 서북쪽 코어와 송신탑.
      // 코어 자리는 지도 외곽선(kr:73:264:5)의 서쪽 변에 걸친 점.
      const g = c.frame(3225, -672, 0);
      g.box(-3.5, 3.5, 0, H + 14, -5, 5, core, roof);
      sign(g, 0, "mbc", 0, H + 10, 5.1, 0, 1, "MBC", 2.6, "#ffffff", null);
      g.box(-1.2, 1.2, H + 14, H + 34, -1.2, 1.2, mast, false);
      for (let y = H + 16; y < H + 34; y += 4) g.box(-1.6, 1.6, y, y + .4, -1.6, 1.6, mast, mast);
      return H + 34;
    }
  };

  /* ---------- 엑스포 스마트시티 주상복합 탑 ----------
     거리뷰 dr-smart5-s(2026-11-03, 방위 330~30): 밝은 회백색 탑, 층마다 연청록 유리 발코니 띠와 흰 세로
     멀리언, 아래 두 층은 석재 상가, 45층 탑은 위 8개 층이 청회색, 그 밑 세 층이 짙은 적갈색 띠. 높이, 층수는 지도 값. */
  function smartTower(top, floors, crown) {
    return c => {
      const wall = 0xe5e6e2, glass = 0x9cc0c8, mull = 0xf2f2ee, stone = 0xbdb5a8, roof = 0x9a9b98, red = 0x6f3a36;
      const fl = (top - 8) / (floors - 2);
      prism(c, c.p, 0, 8, stone, false);
      prism(c, c.p, 8, top, wall, roof);
      eachFace(c, c.p, face => {
        const {len} = face;
        face.panel(.3, len - .3, .3, 5.2, .05, 0x55636a);
        for (let i = 0; i < floors - 2; i++) {
          const y = 8 + i * fl;
          const k = floors - 3 - i; // 위에서 센 층
          face.panel(.4, len - .4, y + fl * .3, y + fl * .92, .05, !crown ? glass : k < 8 ? 0x7f93a3 : k < 11 ? red : glass);
        }
        face.grid(0, len, 8, top, Math.max(1, Math.round(len / 2.6)), 1, .07, 1, .08, mull);
      }, 3);
      const r = fit(c.p), g = c.frame(r.cx, r.cz, r.a);
      g.box(-r.w * .3, r.w * .3, top, top + 5, -r.d * .3, r.d * .3, crown ? 0x7f93a3 : wall, roof);
      return top + 5;
    };
  }
  for (const [id, at, top, floors] of [["kr:72:263:8", [36.37806, 127.391107], 115, 38], ["kr:73:263:0", [36.37865, 127.392402], 135, 45],
    ["kr:73:263:4", [36.378135, 127.393051], 125, 42], ["kr:73:263:8", [36.377769, 127.394109], 125, 42],
    ["kr:73:263:12", [36.377214, 127.394922], 135, 45], ["kr:73:263:15", [36.377071, 127.395925], 115, 38]]) {
    models[id] = {name: "스마트시티", en: "Smart City", at, minHeight: 60, floors, height: top, build: smartTower(top, floors, floors >= 45)};
  }

  const overrides = {models, heights};
  if (window.KaistDaejeonModels) window.KaistDaejeonModels.register(overrides);
  else (window.KaistCityOverrides ||= []).push(overrides);
})();
