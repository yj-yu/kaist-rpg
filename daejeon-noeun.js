/* 노은, 지족, 반석, 하기동 건물 수작업 모델. 둔산(daejeon-dunsan.js)과 같은 공용 등록부
   (daejeon-models.js)에 얹는다. 근거(거리뷰 촬영 지점, 촬영일)는 docs/realism/noeun-buildings.md.
   지도 id로 먼저 찾고, 지도를 다시 만들어 id가 바뀌면 at(위도, 경도)이 들어가는 외곽선으로 찾는다. */
(function () {
  "use strict";
  const models = Object.create(null), heights = Object.create(null);
  const C36 = Math.cos(36.37 * Math.PI / 180);
  const project = (lat, lon) => [(lon - 127.361) * 111320 * C36, (36.37 - lat) * 110574];

  /* 두 점 사이 네모 기둥(관 모양 철골 대신). a, b는 [x, y, z](y는 1층 바닥 기준). */
  function beam(f, a, b, t, color) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(...d) || 1;
    const u = d.map(v => v / len);
    let s = Math.abs(u[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
    const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const n1 = cross(u, s), l1 = Math.hypot(...n1); for (let i = 0; i < 3; i++) n1[i] /= l1;
    const n2 = cross(u, n1);
    const h = t / 2, at = (p, i, j) => [p[0] + (n1[0] * i + n2[0] * j) * h, p[1] + (n1[1] * i + n2[1] * j) * h, p[2] + (n1[2] * i + n2[2] * j) * h];
    const ring = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let k = 0; k < 4; k++) {
      const [i0, j0] = ring[k], [i1, j1] = ring[(k + 1) % 4];
      // 바깥을 향하도록 감는다(quad는 법선을 감는 방향으로 정함).
      f.quad([at(a, i0, j0), at(b, i0, j0), at(b, i1, j1), at(a, i1, j1)], color);
    }
  }
  // 양면 판(지붕처럼 위아래에서 다 보이는 면).
  const both = (f, q, color) => { f.quad(q, color); f.quad(q.slice().reverse(), color); };
  /* 랜드마크 이름 간판(daejeon-landmark-signs.js가 있을 때만). y는 1층 바닥 기준. */
  const sign = (c, key, x, z, y, nx, nz, h, text, ink = "#1d3f8f", bg = null) =>
    window.KaistDaejeonSigns?.add?.({key, x, z, y: c.grade + y, nx, nz, h, text, ink, bg});
  const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

  /* --- 대전월드컵경기장(2001년, 축구 전용, 40,903석, 경기장 105 x 68 m, 반개폐식 지붕).
     거리뷰 noeun-20(동, 2026-10-29), 21(북), 22(남), 23(서, 2018-01-05): 동서 관람석은 흰 콘크리트
     2개 층 기단(가로 띠, 루버, 청록 유리 띠) 위에 파란 외장의 높은 관람석, 바깥으로 기울어진 흰 관
     트러스가 줄지어 관람석 위 지붕을 받친다. 남북 끝은 지붕 없는 낮은 관람석(3~4층, 흰 벽과 파란
     벽, 매표소). 지붕 높이, 트러스 간격은 사진으로 어림한 값. 지도 외곽선은 3.5 m 납작한 판이었다. */
  models["kr:61:266:6"] = {
    name: "대전월드컵경기장", en: "Daejeon World Cup Stadium", at: [36.3653, 127.3251], minHeight: 0, floors: 4, height: 40,
    build(c) {
      const f = c.frame(0, 0, 0);
      const [cx, cz] = project(36.36532, 127.32510);
      const white = 0xe8e8e3, slab = 0xd9dad6, glass = 0x47707a, blue = 0x2f62b5, seatB = 0x2b55a6, seatY = 0xd9ad2e,
        grass = 0x4f8a3c, grass2 = 0x5c9845, line = 0xf2f2ee, roofTop = 0xd3d6da, roofBot = 0xa9aeb5, truss = 0xf0f1f3, louver = 0xb9bcbc;
      const N = 112;
      // 같은 각도의 안쪽(경기장 가)과 바깥(외벽) 점: 둥근 사각형(superellipse).
      const se = (hx, hz, n, t) => {
        const c0 = Math.cos(t), s0 = Math.sin(t);
        return [cx + hx * Math.sign(c0) * Math.abs(c0) ** (2 / n), cz + hz * Math.sign(s0) * Math.abs(s0) ** (2 / n)];
      };
      const ring = [];
      for (let i = 0; i < N; i++) {
        const t = i / N * Math.PI * 2;
        const I = se(43, 63, 7, t), O = se(95, 114, 3.6, t);
        const side = smooth(.42, .8, Math.abs(Math.cos(t)));      // 1이면 동서 관람석
        ring.push({t, I, O, side, H: 15 + 8 * side});
      }
      const P = (r, u, y) => [r.I[0] + (r.O[0] - r.I[0]) * u, y, r.I[1] + (r.O[1] - r.I[1]) * u];
      for (let i = 0; i < N; i++) {
        const a = ring[i], b = ring[(i + 1) % N];
        // 관람석: 아래층(u 0~.4), 통로, 위층(u .44~.82). 각 층을 띠로 나눠 파랑, 노랑 줄.
        const tiers = [[0, .4, 1.4, .45], [.44, .82, .52, 1]];
        for (const [u0, u1, f0, f1] of tiers) {
          const steps = 4;
          for (let k = 0; k < steps; k++) {
            const ua = u0 + (u1 - u0) * k / steps, ub = u0 + (u1 - u0) * (k + 1) / steps;
            const ya = r => (k === 0 && u0 === 0 ? f0 : (f0 > 1 ? f0 : r.H * f0) + (r.H * f1 - (f0 > 1 ? f0 : r.H * f0)) * k / steps);
            const yb = r => (f0 > 1 ? f0 : r.H * f0) + (r.H * f1 - (f0 > 1 ? f0 : r.H * f0)) * (k + 1) / steps;
            const col = k === 3 && u0 > 0 && a.side > .5 ? seatY : seatB;
            f.quad([P(a, ua, ya(a)), P(a, ub, yb(a)), P(b, ub, yb(b)), P(b, ua, ya(b))], col);
          }
        }
        // 통로 바닥과 위층 앞 벽.
        f.quad([P(a, .4, a.H * .45), P(a, .44, a.H * .45), P(b, .44, b.H * .45), P(b, .4, b.H * .45)], slab);
        f.quad([P(a, .44, a.H * .45), P(b, .44, b.H * .45), P(b, .44, b.H * .52), P(a, .44, a.H * .52)], white);
        // 경기장 둘레 낮은 벽.
        f.quad([P(a, 0, 0), P(b, 0, 0), P(b, 0, 1.4), P(a, 0, 1.4)], blue);
        // 위층 뒤 난간과 지붕 덮개.
        f.quad([P(a, .82, a.H), P(a, .86, a.H + 1.2), P(b, .86, b.H + 1.2), P(b, .82, b.H)], white);
        // 바깥 위벽(u .86): 청록 유리 띠, 흰 슬래브, 파란 외장.
        const wall = (u, y0, y1, color) => f.quad([P(a, u, y0), P(b, u, y0), P(b, u, y1), P(a, u, y1)], color);
        wall(.86, 10, 12.6, glass);
        wall(.86, 12.6, 14.2, white);
        wall(.86, 14.2, 16.8, blue);
        if (a.H + 1.2 > 16.8) wall(.86, 16.8, a.H + 1.2, 0x4d5864);
        if (i % 2 === 0 && a.side > .5) beam(f, P(a, .868, 12.6), P(a, .868, a.H + 1.2), .5, white);
        // 기단 옥상(u .86~1, y 10).
        f.quad([P(a, 1, 10), P(a, .86, 10), P(b, .86, 10), P(b, 1, 10)], slab);
        // 기단 외벽(u 1): 흰 벽, 루버 칸, 유리 띠, 위 가로 띠.
        wall(1, 0, 10, white);
        if (i % 2 === 0) wall(1.004, 1.2, 3.6, louver);
        wall(1.004, 4.6, 6.4, glass);
        wall(1.006, 8.6, 10, slab);
      }
      // 경기장 바닥: 안쪽 둘레를 부채꼴로 채운 잔디, 그 위 줄무늬와 선.
      for (let i = 0; i < N; i++) {
        const a = ring[i], b = ring[(i + 1) % N];
        f.quad([[cx, .12, cz], [b.I[0], .12, b.I[1]], [a.I[0], .12, a.I[1]]], grass);
      }
      const hx = 34, hz = 52.5;
      for (let k = 0; k < 10; k += 2) {
        const z0 = cz - hz + k * hz / 5, z1 = z0 + hz / 5;
        f.quad([[cx - hx, .16, z1], [cx + hx, .16, z1], [cx + hx, .16, z0], [cx - hx, .16, z0]], grass2);
      }
      const strip = (x0, z0, x1, z1) => f.quad([[x0, .2, z1], [x1, .2, z1], [x1, .2, z0], [x0, .2, z0]], line);
      strip(cx - hx, cz - hz, cx - hx + .15, cz + hz); strip(cx + hx - .15, cz - hz, cx + hx, cz + hz);
      strip(cx - hx, cz - hz, cx + hx, cz - hz + .15); strip(cx - hx, cz + hz - .15, cx + hx, cz + hz);
      strip(cx - hx, cz - .07, cx + hx, cz + .07);
      for (const s of [-1, 1]) {
        const z = cz + s * hz, z2 = z - s * 16.5;
        strip(cx - 20.15, Math.min(z, z2), cx - 20, Math.max(z, z2));
        strip(cx + 20, Math.min(z, z2), cx + 20.15, Math.max(z, z2));
        strip(cx - 20.15, z2 - .07, cx + 20.15, z2 + .07);
      }
      // 동서 지붕과 트러스: 관람석 위를 덮는 은색 지붕, 바깥으로 기운 흰 관 트러스.
      let top = 0;
      for (let i = 0; i < N; i++) {
        const a = ring[i], b = ring[(i + 1) % N];
        if (Math.min(a.side, b.side) < .55) continue;
        const roofY = r => [[.9, r.H + 12], [.6, r.H + 11.2], [.32, r.H + 9.8], [.14, r.H + 8.6]];
        const ra = roofY(a), rb = roofY(b);
        for (let k = 0; k < ra.length - 1; k++) {
          const q = [P(a, ra[k][0], ra[k][1]), P(a, ra[k + 1][0], ra[k + 1][1]), P(b, rb[k + 1][0], rb[k + 1][1]), P(b, rb[k][0], rb[k][1])];
          both(f, q, roofTop);
          both(f, q.map(p => [p[0], p[1] - .3, p[2]]), roofBot);
        }
        top = Math.max(top, a.H + 12.4);
        if (i % 2 === 0) {
          // 트러스 한 틀: 기단 위에서 바깥으로 기울어 지붕 뒤끝까지, 지붕 밑을 따라 앞으로.
          const foot = P(a, 1.02, 10.2), knee = P(a, 1.07, a.H + 4), head = P(a, .9, a.H + 12.6), tip = P(a, .32, a.H + 10.2);
          beam(f, foot, knee, .7, truss); beam(f, knee, head, .7, truss); beam(f, head, tip, .55, truss);
          beam(f, P(a, .86, a.H + 1.2), knee, .4, truss); beam(f, P(a, .86, a.H + 1.2), head, .4, truss);
          beam(f, P(a, .6, a.H + 11.6), P(a, .82, a.H + 1.4), .3, truss);
        }
      }
      // 서쪽 관람석 기단 위 띠의 경기장 이름(noeun-23), 동쪽도 같은 자리.
      for (const [k, i] of [["w", N / 2], ["e", 0]]) {
        const r = ring[i], [x, , z] = P(r, .86, 0), [ox] = P(r, 1, 0), nx = Math.sign(ox - x);
        sign(c, "noeun-stadium-" + k, x + nx * .3, z, 13.4, nx, 0, 1.4, "대전월드컵경기장", "#1f5a3a", "#f4f4ef");
      }
      return Math.max(top, 30);
    }
  };

  /* --- 노은농수산물도매시장 청과물동(정가, 수의매매 경매장). 지도 외곽선은 중심 약 (-3760, 470),
     안쪽 반지름 131 m, 바깥 200 m인 부채꼴. 거리뷰 noeun-04(2022-02-10, 36.36555,127.31918, 방위 90):
     안쪽 마당을 향해 원통형(아치) 지붕 박공이 줄지어 있다. 박공은 회녹색 테, 윗부분 유리, 아래
     흰 벽과 청록 차양. noeun-25(2026-10-29, 36.365,127.3213, 방위 225~270): 바깥 면은 흰 벽에 높은
     가로 창 띠, 청록 금속 차양 아래 하역장, 지붕은 파란 채광창. 박공 수 7은 사진으로 센 값. */
  models["kr:60:266:53"] = {
    name: "노은농수산물도매시장 청과물동", en: "Noeun Wholesale Market fruit hall", at: [36.36484, 127.32012], minHeight: 0, floors: 2, height: 15,
    build(c) {
      const f = c.frame(0, 0, 0);
      const ox = -3760, oz = 470, R0 = 131, A0 = 3.5 * Math.PI / 180, A1 = 85 * Math.PI / 180;
      const wall = 0xe6e6e0, frameC = 0x8fa79a, roof = 0x9fb2a8, roof2 = 0x7f948a, glassC = 0x5d7179, canopy = 0x3f9a8f, dock = 0x2f3534, sky = 0x6f8fb4;
      const eave = 8.5, rise = 6.2, n = 7, da = (A1 - A0) / n, RV = R0 + 42, flat = 11;
      const at = (r, a, y) => [ox + r * Math.cos(a), y, oz + r * Math.sin(a)];
      /* 지도 외곽선 벽: 바깥 경매장 덩어리는 11 m 흰 벽에 높은 가로 창 띠, 아래 하역장과
         청록 차양. 지붕은 평지붕에 파란 채광창 띠(noeun-25). */
      c.walls(0, flat, wall);
      c.roof(flat, 0xb7bbb8);
      for (let m = 0; m < 3; m++) {
        const r0 = RV + 8 + m * 8, r1 = r0 + 3.2;
        for (let k = 0; k < 24; k++) {
          const a0 = A0 + (A1 - A0) * k / 24, a1 = A0 + (A1 - A0) * (k + 1) / 24;
          f.quad([at(r0, a0, flat + .15), at(r0, a1, flat + .15), at(r1, a1, flat + .15), at(r1, a0, flat + .15)].reverse(), sky);
        }
      }
      for (const e of c.edges) {
        if (e.len < 8) continue;
        const p = (s0, d, y) => [e.x + e.ux * s0 + e.nx * d, y, e.z + e.uz * s0 + e.nz * d];
        both(f, [p(0, 0, 4.9), p(e.len, 0, 4.9), p(e.len, 3.6, 4.6), p(0, 3.6, 4.6)], canopy);
      }
      for (const e of c.edges) {
        if (e.len < 8) continue;
        c.edgePanel(e, 1.5, e.len - 1.5, 7.2, 9.4, .05, glassC);
        c.edgePanel(e, 1, e.len - 1, 0, 3.6, .04, dock);
      }
      // 원통 지붕 7개: 축은 반지름 방향, 너비는 부채꼴을 따라 벌어진다.
      const K = 10, M = 6;
      for (let v = 0; v < n; v++) {
        const a0 = A0 + v * da, a1 = a0 + da, am = (a0 + a1) / 2;
        const arch = (r, t) => at(r, am + t * da / 2, eave + rise * Math.sqrt(Math.max(0, 1 - t * t)));
        for (let m = 0; m < M; m++) {
          const r0 = R0 + (RV - R0) * m / M, r1 = R0 + (RV - R0) * (m + 1) / M;
          for (let k = 0; k < K; k++) {
            const t0 = -1 + 2 * k / K, t1 = -1 + 2 * (k + 1) / K;
            const col = m === 2 && k > 2 && k < 7 ? sky : (k % 2 ? roof : roof2);
            both(f, [arch(r0, t0), arch(r1, t0), arch(r1, t1), arch(r0, t1)], col);
          }
        }
        // 안쪽 박공: 아래 흰 벽, 위 유리, 아치 테.
        for (let k = 0; k < K; k++) {
          const t0 = -1 + 2 * k / K, t1 = -1 + 2 * (k + 1) / K;
          const p0 = arch(R0, t0), p1 = arch(R0, t1);
          both(f, [[p0[0], eave, p0[2]], [p1[0], eave, p1[2]], p1, p0], glassC);
          both(f, [[p0[0], eave + .05, p0[2]], [p1[0], eave + .05, p1[2]], [p1[0], eave + .9, p1[2]], [p0[0], eave + .9, p0[2]]], frameC);
          beam(f, [p0[0], p0[1] + .3, p0[2]], [p1[0], p1[1] + .3, p1[2]], .55, frameC);
        }
        // 박공 사이 기둥.
        const pa = at(R0 - .3, a0, 0);
        beam(f, pa, [pa[0], eave + .6, pa[2]], .8, frameC);
        // 청록 차양(박공 밑, 4.6 m, 깊이 4.5 m).
        const c0 = at(R0, a0, 4.6), c1 = at(R0, a1, 4.6), c2 = at(R0 - 4.5, a1, 4.3), c3 = at(R0 - 4.5, a0, 4.3);
        f.quad([c0, c1, c2, c3], canopy);
        f.quad([c3, c2, c1, c0].map(p => [p[0], p[1] - .15, p[2]]), canopy);
        // 박공 밑 간판 띠.
        const g0 = at(R0 - .05, a0 + .02, 5.2), g1 = at(R0 - .05, a1 - .02, 5.2);
        both(f, [g0, g1, [g1[0], 6.6, g1[2]], [g0[0], 6.6, g0[2]]], 0x2f7d58);
      }
      // 첫 박공과 마지막 박공 바깥 옆벽(원통 끝의 반원 면은 바깥 벽 위 아치로 막음).
      // 원통 뒤끝: 평지붕 위로 솟은 반원 면.
      for (let v = 0; v < n; v++) {
        const am = A0 + (v + .5) * da;
        for (let k = 0; k < K; k++) {
          const t0 = -1 + 2 * k / K, t1 = -1 + 2 * (k + 1) / K;
          const q = t => at(RV, am + t * da / 2, eave + rise * Math.sqrt(Math.max(0, 1 - t * t)));
          both(f, [at(RV, am + t0 * da / 2, flat), at(RV, am + t1 * da / 2, flat), q(t1), q(t0)], wall);
        }
      }
      return eave + rise;
    }
  };

  /* --- 노은역(대전 도시철도 1호선) 출입구 4곳. 거리뷰 noeun-01(2026-10-29, 36.37398,127.31783,
     방위 90, 270): 계단 출입구는 낮은 화강석 턱 위 둥근 유리 지붕(철골 아치), 옆에 유리 승강기
     상자. 지도에는 4.5~7.5 m 주택 상자로 들어 있었다. 높이 4 m는 사람 키와 견줘 어림. */
  function stationExit(c) {
    const r = window.KaistDaejeonModels.fit(c.p), f = c.frame(r.cx, r.cz, r.a), w = r.w / 2, d = r.d / 2;
    const stone = 0x9c9a94, glass = 0xb3c8cb, rib = 0x6c787b, dark = 0x45514f, green = 0x4c8a54;
    f.box(-w, w, 0, .9, -d, d, stone);
    // 긴 축(u)을 따라 둥근 지붕: 옆 유리 벽 2.2 m, 꼭대기 4.0 m.
    const K = 8, wall = 2.2, crown = 4.0;
    const arc = (t, u) => [u, wall + (crown - wall) * Math.sqrt(Math.max(0, 1 - t * t)), t * d];
    for (let k = 0; k < K; k++) {
      const t0 = -1 + 2 * k / K, t1 = -1 + 2 * (k + 1) / K;
      f.quad([arc(t0, -w), arc(t1, -w), arc(t1, w), arc(t0, w)], glass);
      f.quad([arc(t0, -w), arc(t0, w), arc(t1, w), arc(t1, -w)].map(p => [p[0], p[1] - .05, p[2]]), glass);
    }
    f.panel("-v", -d, -w, w, .9, wall, .02, glass);
    f.panel("+v", d, -w, w, .9, wall, .02, glass);
    f.panel("+u", w, -d, d, .9, wall, .02, glass);
    f.panel("-u", -w, -d, d, 0, wall, .02, dark);   // 계단 들어가는 쪽
    for (let u = -w; u <= w + .01; u += Math.max(1.6, (2 * w) / Math.round(w))) {
      for (let k = 0; k < K; k++) {
        const t0 = -1 + 2 * k / K, t1 = -1 + 2 * (k + 1) / K;
        const a = arc(t0, u), b = arc(t1, u);
        f.quad([[u - .06, a[1] + .02, a[2]], [u - .06, b[1] + .02, b[2]], [u + .06, b[1] + .02, b[2]], [u + .06, a[1] + .02, a[2]]], rib);
      }
      f.box(u - .06, u + .06, .9, wall, -d - .02, -d + .1, rib);
      f.box(u - .06, u + .06, .9, wall, d - .1, d + .02, rib);
    }
    f.panel("+u", w, -d * .6, d * .6, wall - .6, wall - .1, .04, green); // 역 이름 띠
    return crown;
  }
  for (const [id, at, name] of [["kr:59:264:69", [36.37390, 127.31771], "1번"], ["kr:59:264:60", [36.37433, 127.31767], "2번"],
    ["kr:60:264:113", [36.37432, 127.31819], "3번"], ["kr:60:264:135", [36.37388, 127.31819], "4번"]]) {
    models[id] = {name: "노은역 " + name + " 출입구", en: "Noeun Station exit", at, minHeight: 0, floors: 1, height: 4, build: stationExit};
  }

  /* 월드컵경기장역 출입구: 지도에 109 m² 같은 크기 상자 6개가 역 사거리 네 귀에 있다. 거리뷰
     noeun-50(2026-10-29, 36.367,127.31794, 방위 0~270)에서 노은역과 같은 유리 지붕 출입구와
     초록 테 승강기 상자가 보인다. */
  for (const [id, la, lo] of [["kr:59:266:22", 36.367396, 127.317586], ["kr:59:266:23", 36.367177, 127.317298],
    ["kr:59:266:24", 36.36661, 127.317189], ["kr:59:266:31", 36.366338, 127.317596],
    ["kr:60:266:32", 36.367396, 127.318135], ["kr:60:266:34", 36.367168, 127.318453]]) {
    models[id] = {name: "월드컵경기장역 출입구", en: "World Cup Stadium Station exit", at: [la, lo], minHeight: 0, floors: 1, height: 4, build: stationExit};
  }

  /* 반석역 출입구: 거리뷰 noeun-52(2026-10-28, 36.39219,127.3148, 방위 90)에서 낮은 석재 벽과
     난간 위에 한쪽으로 둥글게 휜 금속 지붕(옆이 트임). 승강기는 유리 상자. */
  function canopyExit(c) {
    const r = window.KaistDaejeonModels.fit(c.p), f = c.frame(r.cx, r.cz, r.a), w = r.w / 2, d = r.d / 2;
    const stone = 0xb9b5ad, metal = 0x8e979c, post = 0x9aa3a8, rail = 0x6b7377;
    f.box(-w, w, 0, .9, -d, -d + .35, stone); f.box(-w, w, 0, .9, d - .35, d, stone);
    f.box(w - .35, w, 0, .9, -d, d, stone);
    for (let u = -w + .3; u <= w; u += Math.max(2, w)) for (const v of [-d + .2, d - .2]) f.box(u - .08, u + .08, .9, v < 0 ? 3.1 : 3.6, v - .08, v + .08, post);
    f.box(-w, w, 1.75, 1.82, -d + .1, -d + .2, rail); f.box(-w, w, 1.75, 1.82, d - .2, d - .1, rail);
    // 지붕은 긴 축을 따라 활처럼 휜다.
    const K = 10, arc = (t, v) => [-w - .4 + (2 * w + .8) * t, 3.1 + .7 * Math.sin(Math.PI * t), v];
    for (let k = 0; k < K; k++) both(f, [arc(k / K, -d - .3), arc((k + 1) / K, -d - .3), arc((k + 1) / K, d + .3), arc(k / K, d + .3)], metal);
    return 4;
  }
  models["kr:59:260:46"] = {name: "반석역 출입구", en: "Banseok Station exit", at: [36.392276, 127.315273], minHeight: 0, floors: 1, height: 4, build: canopyExit};

  /* --- 롯데마트 노은점(지족역 동쪽). 거리뷰 noeun-08(2026-10-29, 36.38404,127.3201, 방위 90),
     noeun-26(2026-10-29, 36.38384,127.32079, 방위 45, 90): 서쪽 정면은 북쪽 끝 유리 원통 탑, 가운데
     흰 테두리 안 녹색 유리 커튼월(4개 층), 남쪽 끝은 노란 석재 탑과 옥상 간판 상자. 지도는 39 m,
     11층 상가 상자. 높이는 사진의 층 띠로 어림(본체 약 27 m, 탑 31 m). */
  models["kr:60:262:16"] = {
    name: "롯데마트 노은점", en: "Lotte Mart Noeun", at: [36.38442, 127.3215], minHeight: 0, floors: 5, height: 31,
    build(c) {
      const KM = window.KaistDaejeonModels, r = KM.fit(c.p);
      // 지역 틀에서 서쪽(-x)을 향하는 면을 정면(-v)으로 둔다.
      let a = r.a; const fw = [Math.sin(a), -Math.cos(a)]; // -v 방향의 바깥 법선
      let turns = 0;
      while (turns < 4) {
        const nx = Math.sin(a), nz = -Math.cos(a);
        if (nx < -.7) break;
        a += Math.PI / 2; turns++;
      }
      void fw;
      const odd = turns % 2 === 1, W = (odd ? r.d : r.w) / 2, D = (odd ? r.w : r.d) / 2;
      const f = c.frame(r.cx, r.cz, a);
      const white = 0xe9e9e6, panel = 0xd7d8d6, glass = 0x3f7a74, glass2 = 0x2f5d61, yellow = 0xd9ad55, cyl = 0x5c8c94, roof = 0x9a9d9b;
      const H = 27, T = 31;
      f.box(-W, W, 0, H, -D, D, panel, roof);
      /* 정면(-v)을 서쪽에 두면 +u가 북쪽(정면에서 볼 때 왼쪽). 북쪽 끝(+W)에 원통 탑,
         남쪽 끝(-W)에 노란 탑. */
      const s0 = -W + 20, s1 = W - 14;
      f.panel("-v", -D, s0, s1, 0, H, .08, white);
      f.panel("-v", -D, s0 + 3, s1 - 3, 6.5, H - 3, .14, glass);
      for (let y = 10.5; y < H - 3; y += 4.4) f.panel("-v", -D, s0 + 3, s1 - 3, y, y + .35, .18, glass2);
      f.panel("-v", -D, s0 + 3, s1 - 3, .3, 4.6, .12, 0x34403f);
      f.box(s0 + 2, s1 - 2, 4.8, 5.4, -D - 4, -D, white);          // 1층 차양
      // 남쪽 노란 탑과 옥상 간판 상자.
      f.box(-W, -W + 20, 0, T, -D - .6, -D + 22, yellow, roof);
      f.grid("-v", -D - .6, -W + 2, -W + 18, 6, T - 3, 4, 6, .35, .5, .04, glass2);
      f.box(-W + 5, -W + 15, T, T + 6.5, -D + 2, -D + 5, white);
      f.panel("-v", -D + 2, -W + 8.2, -W + 11.8, T + 3, T + 5.6, .05, 0xd8262f);
      { const [x, , z] = f.world(-W + 10, 0, -D - .7), n = [Math.sin(a), -Math.cos(a)];
        sign(c, "noeun-lottemart", x + n[0] * .1, z + n[1] * .1, T - 4, n[0], n[1], 2.2, "롯데마트", "#d8262f", "#f6f3ec"); }
      // 북쪽 끝 유리 원통 탑(지름 약 16 m)과 꼭대기 원판.
      const R = 8, ccx = W - 7, ccv = -D + 6, seg = 16;
      for (let i = 0; i < seg; i++) {
        const t0 = i / seg * Math.PI * 2, t1 = (i + 1) / seg * Math.PI * 2;
        const p = (t, y) => [ccx + R * Math.cos(t), y, ccv + R * Math.sin(t)];
        f.quad([p(t1, 0), p(t0, 0), p(t0, T), p(t1, T)], i % 4 === 0 ? panel : cyl);
        f.quad([p(t0, T + 1.6), p(t1, T + 1.6), [ccx, T + 1.6, ccv]].map(q => [q[0] + (q[0] - ccx) * .12, q[1], q[2] + (q[2] - ccv) * .12]), white);
        f.quad([p(t1, T), p(t0, T), p(t0, T + 1.6), p(t1, T + 1.6)].map(q => [q[0] + (q[0] - ccx) * .12, q[1], q[2] + (q[2] - ccv) * .12]), white);
      }
      // 나머지 세 면: 흰 패널 벽에 가로 띠.
      for (const s of f.sides(-W, W, -D, D).filter(s => s.side !== "-v"))
        for (let y = 6; y < H; y += 7) f.panel(s.side, s.plane, s.s0 + 1, s.s1 - 1, y, y + .5, .05, white);
      return T + 6.5;
    }
  };

  /* 벽돌 건물: 지도 외곽선을 따라 붉은 벽돌 벽, 층마다 가로로 긴 창, 흰 처마 띠, 평지붕.
     front가 [x, z]이면 그쪽을 향한 가장 긴 면 앞에 키 큰 석재 기둥 줄과 보(주랑)를 세운다. */
  function brickHall(c, H, floors, opt = {}) {
    const brick = opt.brick ?? 0xb06c4e, trim = opt.trim ?? 0xeeeae2, glass = 0x58717d, roof = 0x8c8a86, pillar = 0xd8cdb4;
    const fh = H / floors;
    c.walls(0, H, brick);
    c.roof(H + .05, roof);
    for (const e of c.edges) {
      if (e.len < 4) continue;
      const cols = Math.max(1, Math.floor(e.len / 4.2)), pitch = e.len / cols;
      for (let f0 = 0; f0 < floors; f0++) {
        const y0 = f0 * fh + fh * .32, y1 = f0 * fh + fh * .78;
        for (let k = 0; k < cols; k++) c.edgePanel(e, k * pitch + .55, (k + 1) * pitch - .55, y0, y1, .04, glass);
        if (f0 > 0) c.edgePanel(e, 0, e.len, f0 * fh - .12, f0 * fh + .12, .03, opt.band ?? brick);
      }
      c.edgePanel(e, 0, e.len, H - .7, H + .1, .08, trim);
    }
    if (opt.front) {
      const [fx, fz] = opt.front;
      let best = null, score = -Infinity;
      for (const e of c.edges) {
        const mx = e.x + e.ux * e.len / 2, mz = e.z + e.uz * e.len / 2;
        const dx = fx - mx, dz = fz - mz, d = Math.hypot(dx, dz) || 1;
        const sc = (dx * e.nx + dz * e.nz) / d * Math.min(1, e.len / 20);
        if (sc > score) { score = sc; best = e; }
      }
      const f = c.frame(0, 0, 0), e = best, depth = opt.depth ?? 4.5;
      const at = (s, d) => [e.x + e.ux * s + e.nx * d, e.z + e.uz * s + e.nz * d];
      const n = Math.max(3, Math.round(e.len / 4.5));
      for (let k = 0; k <= n; k++) {
        const [x, z] = at(e.len * k / n, depth);
        f.box(x - .45, x + .45, 0, H - .2, z - .45, z + .45, pillar, pillar);
      }
      const [ax, az] = at(0, 0), [bx, bz] = at(e.len, 0), [cx, cz] = at(e.len, depth + .6), [dx, dz] = at(0, depth + .6);
      both(f, [[ax, H - .2, az], [bx, H - .2, bz], [cx, H - .2, cz], [dx, H - .2, dz]], pillar);
      both(f, [[ax, H + .5, az], [bx, H + .5, bz], [cx, H + .5, cz], [dx, H + .5, dz]], trim);
      both(f, [[dx, H - .2, dz], [cx, H - .2, cz], [cx, H + .5, cz], [dx, H + .5, dz]], trim);
    }
    return H + .5;
  }

  /* --- 대전선사박물관(노은동). 거리뷰 noeun-32(2026-10-29, 36.37141,127.32344, 방위 20, 60):
     짙은 적갈색 벽돌의 2층 건물, 남서쪽 정면에 연한 석재 사각 기둥 줄과 평평한 보 지붕.
     지도 13 m, 4층. 높이 10 m는 사람 키와 견줘 어림. */
  models["kr:61:265:1"] = {
    name: "대전선사박물관", en: "Daejeon Prehistoric Museum", at: [36.371876, 127.323797], minHeight: 0, floors: 2, height: 10,
    build: c => brickHall(c, 10, 2, {brick: 0x7a4a3c, front: project(36.37141, 127.32344), depth: 5})
  };

  /* --- 침례신학대학교(하기동). 거리뷰 noeun-33(2022-02-08, 36.3844,127.32501, 방위 0, 30):
     붉은 벽돌, 층마다 가로로 긴 창, 흰 처마 띠의 평지붕 강의동. 지도 높이와 층수는 그대로 두고
     벽돌 외관만 입힌다. */
  for (const [id, h, fl, la, lo] of [
    ["kr:61:261:52", 18, 5, 36.386418, 127.328609], ["kr:61:261:57", 17.5, 5, 36.386201, 127.328814],
    ["kr:61:261:60", 18, 5, 36.385946, 127.3289], ["kr:61:262:2", 16.5, 5, 36.385581, 127.328791],
    ["kr:60:262:15", 17, 5, 36.384698, 127.32309], ["kr:60:262:17", 10.5, 3, 36.384285, 127.323225],
    ["kr:61:261:47", 16, 5, 36.386602, 127.324897], ["kr:61:261:56", 19, 5, 36.38635, 127.325726],
    ["kr:61:261:62", 13, 4, 36.385875, 127.326941], ["kr:61:262:0", 11, 3, 36.385694, 127.325603],
    ["kr:61:262:3", 31, 9, 36.385022, 127.323982], ["kr:61:262:4", 13, 4, 36.385193, 127.32497],
    ["kr:61:262:5", 14.5, 4, 36.384694, 127.324987]]) {
    models[id] = {name: "침례신학대학교", en: "Korea Baptist Theological University", at: [la, lo], minHeight: 5, floors: fl, height: h,
      build: c => brickHall(c, h, fl)};
  }

  // 높이와 층수만 고치는 건물(모양은 기본 렌더러).
  Object.assign(heights, {
    // 채소 A, B동: 지도 3.5 m. 거리뷰 noeun-24(2022-02-10) 회색 금속 외장 창고형, 차양 위로 약 9 m.
    "kr:60:266:55": {name: "노은도매시장 채소A동", at: [36.364257, 127.31851], floors: 2, height: 9},
    "kr:60:266:51": {name: "노은도매시장 채소B동", at: [36.365036, 127.318611], floors: 2, height: 9}
  });
  /* 열매마을8단지(새미래, 2001년). OSM building:levels는 모든 동 25층, 지도는 14~23층.
     거리뷰 noeun-40(2026-10-29, 36.36983,127.31904, 방위 0, 330)에서 816, 814동 쪽 탑이 20층을
     넘게 보여(지도 14층) OSM 값을 따른다. 높이 = 25 x 2.9 m + 2.5 m. */
  for (const [id, dong, la, lo] of [["kr:60:265:3", 801, 36.371877, 127.319603], ["kr:60:265:8", 802, 36.371578, 127.319862],
    ["kr:60:265:16", 803, 36.371175, 127.320235], ["kr:60:265:15", 804, 36.371157, 127.319418], ["kr:60:265:19", 805, 36.370976, 127.319799],
    ["kr:60:265:22", 806, 36.370668, 127.319803], ["kr:60:265:28", 807, 36.370432, 127.320133], ["kr:60:265:27", 808, 36.37043, 127.319433],
    ["kr:60:265:43", 811, 36.36981, 127.319491], ["kr:60:265:18", 814, 36.370816, 127.318703], ["kr:60:265:11", 815, 36.371322, 127.318723],
    ["kr:60:265:1", 816, 36.371846, 127.31868]]) {
    heights[id] = {name: `열매마을8단지 ${dong}동`, at: [la, lo], floors: 25, height: 75};
  }

  (window.KaistCityOverrides || (window.KaistCityOverrides = [])).push({models, heights});
  window.KaistDaejeonModels?.register?.({});
})();
