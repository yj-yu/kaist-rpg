/* 서대전, 문화동, 부사동, 용문 쪽 원도심 랜드마크 수작업 모델(구역 파일).
   daejeon-models.js 등록부에 얹는다. 근거(거리뷰 촬영 지점, 날짜, 공개 자료)는
   docs/realism/seodaejeon.md. 외곽선(보행 충돌)은 지도 그대로 두고 그 위에 덩어리, 층, 창 리듬,
   차양, 옥상을 그린다. 좌표틀은 게임 좌표(원점 127.361, 36.37)에 고정해 지도를 다시 만들어도 같다. */
(function () {
  "use strict";
  const models = Object.create(null), heights = Object.create(null);
  const deg = Math.PI / 180;

  /* 이름 간판: 공용 daejeon-landmark-signs.js(PR #149)가 있으면 지역 좌표 (u, y, v)의 벽 위에 큰 글자를 붙인다.
     (nu, nv)는 지역 틀의 벽 바깥 방향. 없으면 아무것도 하지 않는다. */
  function sign(f, key, u, y, v, nu, nv, h, text, ink, bg) {
    const S = window.KaistDaejeonSigns;
    if (!S) return;
    const [x, wy, z] = f.world(u, y, v), [x1, , z1] = f.world(u + nu, y, v + nv);
    S.add({key, x, z, y: wy, nx: x1 - x, nz: z1 - z, h, text, ink, bg});
  }

  /* 기둥 줄: u 목록 x v 목록 자리에 사각 기둥. */
  function piers(f, us, vs, y0, y1, size, color) {
    for (const u of us) for (const v of vs) f.box(u - size / 2, u + size / 2, y0, y1, v - size / 2, v + size / 2, color, false);
  }
  /* 커튼월: 면 하나에 세로 멀리언과 가로 띠를 얹는다. */
  function curtain(f, s, y0, y1, pitch, rows, glass, mullion, depth = .06) {
    f.panel(s.side, s.plane, s.s0, s.s1, y0, y1, .02, glass);
    const n = Math.max(1, Math.round((s.s1 - s.s0) / pitch));
    for (let i = 0; i <= n; i++) {
      const x = s.s0 + (s.s1 - s.s0) * i / n;
      f.panel(s.side, s.plane, x - .09, x + .09, y0, y1, depth, mullion);
    }
    for (let r = 0; r <= rows; r++) {
      const y = y0 + (y1 - y0) * r / rows;
      f.panel(s.side, s.plane, s.s0, s.s1, y - .07, y + .07, depth, mullion);
    }
  }

  /* --- 서대전역: 선로 위에 걸친 선상 역사(동서로 긴 대합실)와 동쪽 광장의 유리 홀, 북쪽 베이지 석재
     4층 덩어리, 광장으로 내민 철골 큰 지붕과 노란 출입구 차양. 북쪽 날개(승강장 연결)도 선로 위.
     지역 틀: u는 대합실 긴 방향(동쪽, 지도 각 -15.7도), v는 남쪽. 원점은 게임 (3800, 5250). */
  models["kr:75:276:0"] = {
    name: "서대전역", en: "Seodaejeon Station", at: [36.32258, 127.40324], minHeight: 5, floors: 3, height: 18.2,
    build(c) {
      const f = c.frame(3800, 5250, -15.7 * deg);
      const panelGrey = 0xc9cdd0, soffit = 0xd8d9d5, pier = 0xc4c7c8, glass = 0x5f8299, mullion = 0xe4e7e9;
      const beige = 0xd8cfbd, blue = 0x6e9fc3, roof = 0xb4b9bc, yellow = 0xe0b744, dark = 0x2f3a42;
      const deck = 6.8, floor = 8.2, eave = 16.5;
      // 선로 위(u < 12): 기둥 위 바닥판. 그 동쪽은 땅에서 올라온 건물.
      piers(f, [-36, -24, -12, 0, 10], [-16.5, -4, 8, 17], 0, deck, 1.3, pier);
      f.box(-40.5, 12, deck, floor, -20, 20, soffit, false, soffit);
      f.box(12, 33.5, 0, floor, -20, 20, beige, false);
      // 대합실 몸통: 금속 패널 벽에 유리 띠.
      f.box(-40.5, 33.5, floor, eave, -20, 20, panelGrey, false);
      for (const s of f.sides(-40.5, 33.5, -20, 20)) {
        if (s.side === "+u") continue;
        curtain(f, s, floor + .9, eave - 2.4, 3, 2, glass, mullion);
        f.panel(s.side, s.plane, s.s0, s.s1, eave - .9, eave, .12, 0xdfe2e3);
      }
      // 땅에 닿는 동쪽 부분 1층 창.
      for (const s of f.sides(12, 33.5, -20, 20).filter(s => s.side[1] === "v"))
        f.grid(s.side, s.plane, s.s0 + .5, s.s1 - .5, .6, floor - .6, 7, 2, .8, .7, .05, glass);
      // 지붕: 처마를 조금 내밀고 가운데 긴 천창.
      f.box(-41.5, 34.5, eave, eave + .7, -21, 21, roof, roof, 0xcfd2d2);
      f.box(-36, 30, eave + .7, eave + 1.7, -2.6, 2.6, 0x8aa6b8, 0x8aa6b8);
      f.box(14, 24, eave + .7, eave + 2.4, 9, 17, 0x9a9e9f); // 옥상 설비
      // 서쪽 끝 계단실(서쪽 출입구).
      f.box(-40.5, -35, 0, eave - .5, -13.8, 13, panelGrey, roof);
      // 북쪽 날개: 선로 위 연결 대합실, 북쪽 끝은 땅까지 내려오는 계단, 승강기 탑.
      const W = c.frame(3800, 5250, -15.7 * deg);
      piers(W, [-35, -21], [-60, -48, -36, -26], 0, deck, 1.2, pier);
      W.box(-39, -17, deck, floor, -50, -20, soffit, false, soffit);
      W.box(-39, -17, floor, 14, -50, -20, panelGrey, roof);
      for (const s of W.sides(-39, -17, -50, -20).filter(s => s.side !== "+v")) curtain(W, s, floor + .8, 12.6, 3, 1, glass, mullion);
      W.box(-38.5, -17.5, 0, 15.5, -69, -50, 0xbfc3c4, 0x7d8386);
      for (const s of W.sides(-38.5, -17.5, -69, -50).filter(s => s.side === "-v" || s.side === "+u"))
        curtain(W, s, 1, 14.5, 2.6, 4, glass, mullion);
      // 동쪽 광장 쪽: 내민 부분 전체가 높은 유리 홀, 그 뒤(서쪽) 북쪽에 베이지 석재 4층 덩어리
      // (청색 유리창, 노란 가로 띠). 거리뷰에서 베이지 면은 유리 홀보다 물러나 있다.
      f.box(22, 33.3, 0, 17.6, -20, -8, beige, roof);
      for (const s of f.sides(22, 33.3, -20, -8)) {
        if (s.side === "-u" || s.side === "+v") continue;
        f.grid(s.side, s.plane, s.s0 + .8, s.s1 - .8, 4.4, 16.6, Math.max(2, Math.round((s.s1 - s.s0) / 4.5)), 3, .62, .72, .05, blue);
        for (const y of [4.1, 8.3, 12.5]) f.panel(s.side, s.plane, s.s0, s.s1, y - .12, y + .12, .06, yellow);
      }
      f.box(33.3, 43.6, 0, 18, -13.6, 11.2, glass, roof);
      for (const s of f.sides(33.3, 43.6, -13.6, 11.2).filter(s => s.side !== "-u"))
        curtain(f, s, 0, 18, 2.6, 6, glass, mullion, .08);
      f.panel("+u", 43.6, 1, 10.5, 0, 3.4, .1, dark); // 출입문 줄
      sign(f, "seodaejeon-station", 43.75, 15.4, 3.5, 1, 0, 1.6, "서대전역", "#eef1f3", null);
      // 광장으로 내민 철골 큰 지붕(얇은 판과 테두리 보)과 가는 기둥.
      f.box(33, 51, 18.6, 19.2, -3, 14.5, 0xd4d7d8, 0xa9aeb0, 0x9ea4a8);
      f.box(50.4, 51, 17.6, 18.6, -3, 14.5, 0x8f969a);
      piers(f, [50.4], [-2.4, 13.9], 0, 18.6, .45, 0xa0a6aa);
      // 노란 출입구 차양.
      f.box(43.6, 49, 4.6, 5.3, -1, 9.5, yellow, yellow, 0xe9cf7a);
      return 19.2;
    }
  };

  /* --- 야구장 공용 도구. 관람석 외곽선(지도, 게임 좌표)을 2.5 m 칸으로 나눠 경기장 가장자리에서 멀어질수록
     계단식으로 높인다(한 줄 0.9 m). 뒤쪽 3 m는 콘코스, 외벽 덩어리로 꼭대기까지. 같은 높이 칸은 줄마다
     합쳐 그리고, 높이가 달라지는 칸 경계에만 세운 면을 둔다. */
  function inRing(x, z, ring) {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[j];
      if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) hit = !hit;
    }
    return hit;
  }
  function ringDist(x, z, ring) {
    let best = Infinity;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, az] = ring[j], [bx, bz] = ring[i], dx = bx - ax, dz = bz - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
    }
    return best;
  }
  // 세계 좌표 그대로 쓰는 좌표틀에서 축에 맞춘 면 하나(box와 같은 감기 방향).
  function face(f, dir, u0, u1, y0, y1, v0, v1, color) {
    if (y1 - y0 < .01) return;
    if (dir === "top") f.quad([[u0, y1, v0], [u1, y1, v0], [u1, y1, v1], [u0, y1, v1]], color, [0, 1, 0]);
    else if (dir === "-v") f.quad([[u0, y0, v0], [u1, y0, v0], [u1, y1, v0], [u0, y1, v0]], color, [0, 0, -1]);
    else if (dir === "+v") f.quad([[u1, y0, v1], [u0, y0, v1], [u0, y1, v1], [u1, y1, v1]], color, [0, 0, 1]);
    else if (dir === "+u") f.quad([[u1, y0, v0], [u1, y0, v1], [u1, y1, v1], [u1, y1, v0]], color, [1, 0, 0]);
    else f.quad([[u0, y0, v1], [u0, y0, v0], [u0, y1, v0], [u0, y1, v1]], color, [-1, 0, 0]);
  }
  // 외곽선 한 변에 바깥을 보는 세운 판(y0..y1), 바깥으로 depth만큼 띄움.
  function edgePanel(f, ring, i, t0, t1, y0, y1, depth, color) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    let dx = b[0] - a[0], dz = b[1] - a[1];
    const len = Math.hypot(dx, dz) || 1; dx /= len; dz /= len;
    let nx = dz, nz = -dx, flip = false; // 진행 방향 오른쪽
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    if (inRing(mx + nx * .5, mz + nz * .5, ring)) { nx = -nx; nz = -nz; flip = true; }
    let p = [a[0] + dx * len * t0, a[1] + dz * len * t0], q = [a[0] + dx * len * t1, a[1] + dz * len * t1];
    if (flip) [p, q] = [q, p]; // 바깥이 왼쪽이면 순서를 뒤집어 앞면이 바깥을 보게
    const ox = nx * depth, oz = nz * depth;
    f.quad([[p[0] + ox, y0, p[1] + oz], [q[0] + ox, y0, q[1] + oz], [q[0] + ox, y1, q[1] + oz], [p[0] + ox, y1, p[1] + oz]], color, [nx, 0, nz]);
  }
  function stand(f, ring, pitch, o) {
    const cell = o.cell || 2.5, step = o.step || .9;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of ring) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    const nx = Math.ceil((x1 - x0) / cell), nz = Math.ceil((z1 - z0) / cell);
    const H = new Float32Array(nx * nz).fill(NaN);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + (i + .5) * cell, z = z0 + (j + .5) * cell;
      if (!inRing(x, z, ring) || inRing(x, z, pitch)) continue;
      const d = ringDist(x, z, pitch), back = ringDist(x, z, ring);
      let h = Math.min(o.seatTop, o.lip + Math.floor(d * o.rake / step) * step);
      if (back < (o.back ?? 3) && d > (o.minDepth ?? 8)) h = o.top;
      H[j * nx + i] = h;
    }
    const at = (i, j) => i < 0 || j < 0 || i >= nx || j >= nz ? NaN : H[j * nx + i];
    for (let j = 0; j < nz; j++) {
      const v0 = z0 + j * cell, v1 = v0 + cell;
      for (let i = 0; i < nx;) {
        const h = at(i, j);
        if (Number.isNaN(h)) { i++; continue; }
        let k = i + 1;
        while (k < nx && at(k, j) === h) k++;
        const u0 = x0 + i * cell, u1 = x0 + k * cell;
        face(f, "top", u0, u1, 0, h, v0, v1, h >= o.top - .01 ? o.deck : (Math.round(h / step) % 2 ? o.seat : o.seat2 ?? o.seat));
        i = k;
      }
      if (!o.roofY) continue;
      // 지붕: 바깥 테두리에서 안쪽으로 roofDepth까지 덮는다(관람석 위만).
      for (let i = 0; i < nx;) {
        const x = x0 + (i + .5) * cell, z = z0 + (j + .5) * cell, h = at(i, j);
        const under = !Number.isNaN(h) && ringDist(x, z, ring) < o.roofDepth && ringDist(x, z, pitch) > (o.minDepth ?? 8);
        if (!under) { i++; continue; }
        let k = i + 1;
        while (k < nx && !Number.isNaN(at(k, j)) && ringDist(x0 + (k + .5) * cell, z, ring) < o.roofDepth &&
          ringDist(x0 + (k + .5) * cell, z, pitch) > (o.minDepth ?? 8)) k++;
        f.box(x0 + i * cell, x0 + k * cell, o.roofY - .5, o.roofY, v0, v1, o.roofEdge ?? o.roof, o.roof, o.roofUnder ?? 0xa9adb0);
        i = k;
      }
    }
    /* 세운 면: 칸 경계에서 높은 쪽이 낮은 쪽을 본다. 바깥(빈 칸)은 땅까지(외곽선 가까이는 매끈한 외벽이 대신).
       같은 줄에서 높이 쌍이 같은 이웃 면은 하나로 합친다. */
    const runs = new Map();
    const push = (dir, line, a, h0, h1) => {
      const key = dir + ":" + line + ":" + h0 + ":" + h1, r = runs.get(key);
      if (r && r.at(-1)[1] === a) r.at(-1)[1] = a + 1; else if (r) r.push([a, a + 1]); else runs.set(key, [[a, a + 1]]);
    };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const h = at(i, j);
      if (Number.isNaN(h)) continue;
      for (const [di, dj, dir] of [[1, 0, "+u"], [-1, 0, "-u"], [0, 1, "+v"], [0, -1, "-v"]]) {
        const n = at(i + di, j + dj);
        let y0;
        if (Number.isNaN(n)) { if (ringDist(x0 + (i + .5) * cell, z0 + (j + .5) * cell, ring) <= cell * 1.1) continue; y0 = 0; }
        else if (n < h) y0 = n; else continue;
        if (dir[1] === "v") push(dir, j, i, y0, h); else push(dir, i, j, y0, h);
      }
    }
    for (const [key, list] of runs) {
      const [dir, line, h0, h1] = key.split(":"), L = +line, y0 = +h0, y1 = +h1;
      for (const [a, b] of list) {
        if (dir[1] === "v") face(f, dir, x0 + a * cell, x0 + b * cell, y0, y1, z0 + L * cell, z0 + (L + 1) * cell, y0 === 0 ? o.wall : o.riser);
        else face(f, dir, x0 + L * cell, x0 + (L + 1) * cell, y0, y1, z0 + a * cell, z0 + b * cell, y0 === 0 ? o.wall : o.riser);
      }
    }
    /* 외벽: 칸 계단 대신 외곽선을 따라 매끈한 벽. 변을 4 m 안팎 조각으로 나눠 조각마다 안쪽 칸 높이까지.
       경기장 쪽 변은 띠와 테두리를 빼고 낮은 벽만. */
    const inner = (x, z) => {
      let best = 0;
      for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
        const i = Math.floor((x - x0) / cell) + di, j = Math.floor((z - z0) / cell) + dj, h = at(i, j);
        if (!Number.isNaN(h) && Math.hypot(x0 + (i + .5) * cell - x, z0 + (j + .5) * cell - z) < cell * 2.2) best = Math.max(best, h);
      }
      return best;
    };
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < .3) continue;
      const fieldSide = ringDist((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, pitch) < (o.minDepth ?? 8) + 4;
      const n = Math.max(1, Math.round(len / 4));
      for (let k = 0; k < n; k++) {
        const t = (k + .5) / n, h = inner(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
        if (h > 0) edgePanel(f, ring, i, k / n, (k + 1) / n, 0, h, 0, o.wall);
        if (fieldSide || len < 3 || h < o.top - .01) continue;
        for (const y of o.bands || []) edgePanel(f, ring, i, k / n + .01, (k + 1) / n - .01, y, y + 1.3, .12, o.band);
        edgePanel(f, ring, i, k / n, (k + 1) / n, o.top - .8, o.top + .3, .2, o.trim);
      }
    }
  }
  function pitchSurface(f, ring, infield, grass, o) {
    const cell = 3;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of ring) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    const kind = (x, z) => !inRing(x, z, ring) ? 0 : grass && inRing(x, z, grass) ? 1 : infield && inRing(x, z, infield) ? 2 : 1;
    for (let z = z0; z < z1; z += cell) for (let x = x0; x < x1;) {
      const k = kind(x + cell / 2, z + cell / 2);
      let e = x + cell;
      while (e < x1 && kind(e + cell / 2, z + cell / 2) === k) e += cell;
      if (k) face(f, "top", x, e, 0, .1, z, z + cell, k === 1 ? o.grass : o.dirt);
      x = e;
    }
  }
  function lightTower(f, x, z, h) {
    f.box(x - .5, x + .5, 0, h, z - .5, z + .5, 0x9da3a6, false);
    f.box(x - 3.2, x + 3.2, h, h + 3.4, z - .6, z + .6, 0xe9ecee);
  }

  /* --- 대전 한화생명 볼파크(2025년 개장): 홈이 서쪽, 외야가 동남쪽. 지상 4층 본관 관람석이 홈 뒤를 감싸고,
     외야 관람석(동남), 좌측(북동) 외야 관람석, 우측(남쪽) 파울선 끝 높이 8 m, 길이 32 m 몬스터월.
     외곽선은 OSM(1467519889 본관, 1467519890 외야, 1467519934 관람석, 1467519895 그라운드).
     높이: 본관 꼭대기 약 26 m, 지붕 약 30 m(거리뷰 seodaejeon-w1467519889 두 장에서 층 띠 4개). */
  const BALLPARK = {main: [[6235.6,5892.6],[6214.2,5916.5],[6214.8,5949.4],[6222.8,5948.4],[6229.1,5968.0],[6240.3,5986.7],[6247.8,5999.1],[6264.1,6015.2],[6280.4,6031.4],[6318.5,6041.8],[6313.3,6026.7],[6327.2,6030.8],[6325.9,6027.9],[6322.8,6019.0],[6318.0,6005.7],[6313.9,5994.6],[6293.7,5974.4],[6280.3,5951.1],[6278.2,5944.7],[6278.9,5940.7],[6279.5,5939.3],[6280.3,5937.6],[6282.8,5934.4],[6288.2,5930.4],[6312.5,5921.7],[6317.5,5921.4],[6325.5,5921.1],[6334.6,5920.6],[6339.4,5920.4],[6341.5,5919.5],[6352.5,5914.4],[6362.7,5909.6],[6374.6,5904.1],[6376.1,5903.4],[6381.5,5900.4],[6383.5,5896.3],[6380.4,5894.9],[6361.3,5886.1],[6375.4,5875.5],[6346.2,5860.7],[6314.0,5862.1],[6308.8,5871.7],[6306.1,5871.8],[6304.4,5876.4],[6292.4,5877.5],[6281.5,5881.2],[6257.5,5889.4],[6242.4,5900.9]], outfield: [[6313.3,6026.7],[6318.5,6041.8],[6350.1,6050.2],[6351.3,6046.4],[6387.5,6039.2],[6392.9,6035.9],[6391.2,6032.7],[6398.6,6028.1],[6434.6,6005.6],[6438.3,5996.9],[6440.1,5992.4],[6417.4,5909.2],[6403.5,5900.8],[6396.4,5886.4],[6382.6,5892.0],[6380.4,5894.9],[6383.5,5896.3],[6381.5,5900.4],[6386.2,5906.1],[6405.2,5929.6],[6412.0,5961.3],[6413.7,5969.6],[6413.1,5971.3],[6410.9,5977.4],[6404.1,5996.5],[6403.0,5999.7],[6401.2,6004.8],[6396.1,6008.3],[6390.3,6011.9],[6381.0,6018.0],[6372.9,6022.7],[6338.4,6029.5],[6327.2,6030.8]], bleachers: [[6386.2,5906.1],[6388.7,5904.8],[6415.8,5915.7],[6424.2,5957.6],[6412.0,5961.3],[6405.2,5929.6]],
    pitch: [[6294.8,5935.5],[6290.8,5936.9],[6289.0,5937.9],[6287.4,5939.4],[6286.0,5942.0],[6285.4,5945.0],[6285.6,5947.7],[6286.8,5950.9],[6299.9,5973.1],[6317.9,5989.9],[6333.8,6024.5],[6337.1,6024.1],[6370.0,6017.1],[6395.5,6003.1],[6409.1,5969.8],[6400.0,5932.4],[6380.7,5908.6],[6341.8,5926.3],[6315.7,5927.6],[6318.3,5933.1],[6328.0,5929.0],[6331.6,5933.0],[6336.9,5940.0],[6340.3,5948.3],[6340.1,5954.8],[6339.0,5961.4],[6335.4,5967.9],[6328.4,5974.3],[6323.1,5977.9],[6315.5,5979.5],[6308.3,5979.4],[6293.6,5948.6],[6291.8,5948.1],[6290.9,5946.8],[6290.8,5944.7],[6291.2,5943.1],[6292.7,5942.2],[6294.5,5942.0],[6296.1,5942.6]], infield: [[6296.1,5942.6],[6294.5,5942.0],[6292.7,5942.2],[6291.2,5943.1],[6290.8,5944.7],[6290.9,5946.8],[6291.8,5948.1],[6293.6,5948.6],[6308.3,5979.4],[6315.5,5979.5],[6323.1,5977.9],[6328.4,5974.3],[6335.4,5967.9],[6339.0,5961.4],[6340.1,5954.8],[6340.3,5948.3],[6336.9,5940.0],[6331.6,5933.0],[6328.0,5929.0],[6318.3,5933.1]], grass: [[6296.9,5944.6],[6296.6,5946.7],[6304.7,5966.1],[6306.3,5966.0],[6308.4,5967.3],[6326.6,5959.6],[6326.4,5957.2],[6327.2,5956.2],[6319.7,5937.3],[6318.4,5937.5],[6316.9,5936.7]]};
  models["kr:79:277:74"] = {
    name: "대전 한화생명 볼파크", en: "Daejeon Hanwha Life Ballpark", at: [36.31628, 127.43085], minHeight: 3, floors: 4, height: 30,
    build(c) {
      const f = c.frame(0, 0, 0), B = BALLPARK, cell = c.detail ? 2.5 : 4;
      const grey = 0xb9bdc0, navy = 0x2b3646, orange = 0xe2621f, deck = 0x9a9d9c, riser = 0x5b6168;
      stand(f, B.main, B.pitch, {cell, lip: 1.2, rake: .5, seatTop: 21, top: 26, minDepth: 10, seat: navy, seat2: 0x34404f, deck, riser,
        wall: grey, band: 0x3d4a55, bands: [4.4, 9.4, 14.4, 19.4], trim: 0xe6e8e9, roofY: 30.5, roofDepth: 16, roof: 0xdfe2e3});
      stand(f, B.outfield, B.pitch, {cell, lip: 1.2, rake: .45, seatTop: 12, top: 14.5, minDepth: 9, seat: navy, seat2: orange, deck, riser,
        wall: grey, band: 0x3d4a55, bands: [4.4, 9.4], trim: 0xe6e8e9});
      stand(f, B.bleachers, B.pitch, {cell, lip: 1, rake: .45, seatTop: 7, top: 8, minDepth: 30, seat: orange, deck, riser, wall: grey, trim: 0xe6e8e9});
      pitchSurface(f, B.pitch, B.infield, B.grass, {grass: 0x4c8a3a, dirt: 0xb0734a});
      // 몬스터월: 우측 파울선 끝(남쪽)에서 우중간으로 32 m. 겉은 미디어글라스(어두운 유리)와 주황 테두리.
      const [ax, az] = [6337.5, 6025.5], [bx, bz] = [6369, 6018.5];
      const w = c.frame(ax, az, Math.atan2(bz - az, bx - ax)), len = Math.hypot(bx - ax, bz - az);
      w.box(0, len, 0, 8, -.6, .4, 0x1d2731, orange);
      w.grid("-v", -.6, .5, len - .5, .6, 7.4, 8, 3, .94, .9, .04, 0x2e4352);
      return 31;
    }
  };
  // 같은 자리 다른 지도 조각은 그리지 않는다(볼파크 모델이 대신 그림).
  for (const id of ["kr:80:277:191", "osm:w1467519890:0"]) models[id] = {name: "대전 한화생명 볼파크(부속)", minHeight: 0, height: 1, build: () => .01};

  /* --- 옛 한화생명 이글스파크(1964년 한밭야구장). 2025년 이후에도 서 있고 거리뷰(2026-11)에 FIGHTERS PARK
     현수막과 중앙 매표소가 보인다. 홈이 북서쪽. 본관(OSM 1351999749)은 지붕 있는 관람석, 외야(1351999748)는
     낮은 관람석. 조명탑 6기(자리는 항공사진 판독). */
  const OLDPARK = {main: [[6022.6,5873.6],[6022.3,5867.7],[6024.9,5851.1],[6027.2,5845.9],[6030.5,5841.2],[6023.4,5838.3],[6061.9,5769.4],[6068.1,5771.9],[6079.2,5753.7],[6121.4,5750.5],[6134.4,5764.5],[6139.0,5760.5],[6196.9,5822.0],[6191.7,5826.9],[6196.4,5832.6],[6200.6,5841.8],[6204.0,5852.2],[6181.2,5854.9],[6179.9,5850.7],[6110.0,5778.8],[6091.3,5781.0],[6042.2,5868.7],[6042.4,5872.0]], outfield: [[6181.2,5854.9],[6204.0,5852.2],[6202.2,5870.7],[6195.1,5888.2],[6179.2,5905.1],[6165.8,5914.3],[6148.7,5922.1],[6136.5,5927.0],[6136.9,5937.8],[6092.7,5938.8],[6093.1,5927.9],[6086.8,5927.1],[6066.4,5923.0],[6046.8,5912.9],[6034.9,5903.0],[6026.2,5889.9],[6022.9,5880.4],[6022.6,5873.6],[6042.4,5872.0],[6043.5,5877.7],[6047.3,5884.0],[6050.9,5888.6],[6055.0,5892.1],[6060.2,5895.3],[6065.4,5898.3],[6071.6,5902.0],[6077.6,5904.8],[6083.9,5908.7],[6090.2,5911.0],[6097.3,5912.7],[6109.6,5914.2],[6122.2,5914.0],[6130.1,5911.6],[6136.1,5908.2],[6142.7,5904.9],[6148.8,5900.5],[6154.0,5896.5],[6158.6,5891.8],[6162.5,5887.3],[6166.4,5883.7],[6170.7,5879.3],[6174.5,5872.0],[6177.7,5865.0],[6180.6,5858.0]], pitch: [[6110.0,5778.8],[6091.3,5781.0],[6054.7,5847.4],[6042.2,5868.7],[6042.4,5872.0],[6043.5,5877.7],[6047.3,5884.0],[6050.9,5888.6],[6055.0,5892.1],[6060.2,5895.3],[6065.4,5898.3],[6071.6,5902.0],[6077.6,5904.8],[6083.9,5908.7],[6090.2,5911.0],[6097.3,5912.7],[6109.6,5914.2],[6122.2,5914.0],[6130.1,5911.6],[6136.1,5908.2],[6142.7,5904.9],[6148.8,5900.5],[6154.0,5896.5],[6158.6,5891.8],[6162.5,5887.3],[6166.4,5883.7],[6170.7,5879.3],[6174.5,5872.0],[6177.7,5865.0],[6180.6,5858.0],[6181.2,5854.9],[6179.9,5850.7]]};
  models["kr:79:277:66"] = {
    name: "옛 한화생명 이글스파크", en: "Former Hanwha Life Eagles Park", at: [36.31693, 127.42945], minHeight: 3, floors: 3, height: 22,
    build(c) {
      const f = c.frame(0, 0, 0), O = OLDPARK, cell = c.detail ? 2.5 : 4;
      const white = 0xd9dcdc, blue = 0x2f63b5, deck = 0xa3a5a3, riser = 0x6d7277;
      stand(f, O.main, O.pitch, {cell, lip: 1.4, rake: .5, seatTop: 15, top: 19, minDepth: 8, seat: blue, seat2: 0x3a70c2, deck, riser,
        wall: white, band: 0x2c5fae, bands: [4.2, 9.2, 14.2], trim: 0xf0f1f1, roofY: 23, roofDepth: 12, roof: 0xe9ecec});
      stand(f, O.outfield, O.pitch, {cell, lip: 1.2, rake: .4, seatTop: 7.5, top: 8.5, minDepth: 6, seat: 0x3f7f4a, seat2: 0x2f6fb0, deck, riser,
        wall: white, trim: 0xf0f1f1});
      pitchSurface(f, O.pitch, null, null, {grass: 0x4d8b3b, dirt: 0xb0734a});
      for (const [x, z] of [[6050, 5800], [6118, 5770], [6185, 5815], [6200, 5880], [6150, 5935], [6060, 5905]]) lightTower(f, x, z, 38);
      return 26;
    }
  };

  /* --- 원통, 원판 도구(세계 좌표틀). n각형으로 근사. */
  function cylinder(f, cx, cz, r, y0, y1, color, n = 36) {
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2;
      const p = [cx + Math.cos(a0) * r, cz + Math.sin(a0) * r], q = [cx + Math.cos(a1) * r, cz + Math.sin(a1) * r];
      // 바깥을 보게(box의 -v 면과 같은 감기: 진행 방향 오른쪽이 앞면).
      f.quad([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], color, [Math.cos(am), 0, Math.sin(am)]);
    }
  }
  function annulus(f, cx, cz, r0, r1, y, color, n = 36, down = false) {
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
      const pts = [[r0, a0], [r1, a0], [r1, a1], [r0, a1]].map(([r, a]) => [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]);
      f.quad(down ? pts.reverse() : pts, color, [0, down ? -1 : 1, 0]);
    }
  }
  // 돔: 반지름 r, 밑 y0, 꼭대기 y1, 위쪽 rTop 안은 평평한 판.
  function dome(f, cx, cz, r, y0, y1, rTop, color, n = 36, rings = 6) {
    const h = y1 - y0, R = (r * r + h * h) / (2 * h); // 구의 반지름
    const yAt = rr => y0 + Math.sqrt(R * R - rr * rr) - (R - h);
    for (let k = 0; k < rings; k++) {
      const ra = r - (r - rTop) * k / rings, rb = r - (r - rTop) * (k + 1) / rings, ya = yAt(ra), yb = yAt(rb);
      for (let i = 0; i < n; i++) {
        const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2;
        const P = (rr, a, y) => [cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr];
        const slope = Math.atan2(ra - rb, yb - ya);
        f.quad([P(ra, a0, ya), P(ra, a1, ya), P(rb, a1, yb), P(rb, a0, yb)], color, [Math.cos(am) * Math.cos(slope), Math.sin(slope), Math.sin(am) * Math.cos(slope)]);
      }
    }
    annulus(f, cx, cz, 0, rTop, yAt(rTop), color, 8);
    return yAt(rTop);
  }

  /* --- 충무체육관(1971년, 프로배구 홈 경기장): 둥근 몸통에 흰 콘크리트 고리 발코니 세 겹이 바깥으로 내밀고,
     위는 은색 금속 돔(꼭대기 팔각 판과 작은 채광탑). 중심과 반지름은 OSM 29995657(반지름 약 40 m).
     거리뷰 seodaejeon-w29995657-0(정문, 2026-11-16), -1(북쪽, 2026-11-16). */
  models["kr:79:277:28"] = {
    name: "충무체육관", en: "Chungmu Gymnasium", at: [36.31804, 127.43045], minHeight: 3, floors: 3, height: 28,
    build(c) {
      const f = c.frame(0, 0, 0), cx = 6225.3, cz = 5744.9;
      const white = 0xe3e4e1, wall = 0xc9ccca, glass = 0x46586a, silver = 0xc3c8cc;
      cylinder(f, cx, cz, 37, 0, 15.6, wall);
      cylinder(f, cx, cz, 37.1, .2, 3.8, glass); // 1층 유리문과 창 띠
      for (const [y, r] of [[4.2, 40.2], [8.4, 40.6], [12.6, 41]]) { // 고리 발코니: 바닥판과 흰 난간 띠
        annulus(f, cx, cz, 37, r, y + .5, white);
        annulus(f, cx, cz, 37, r, y, 0xb5b8b6, 36, true);
        cylinder(f, cx, cz, r, y, y + 1.6, white);
        cylinder(f, cx, cz, 37.15, y + 1.7, y + 3.4, glass);
      }
      for (let i = 0; i < 16; i++) { // 1층 기둥
        const a = i / 16 * Math.PI * 2, x = cx + Math.cos(a) * 39.4, z = cz + Math.sin(a) * 39.4;
        f.box(x - .45, x + .45, 0, 4.2, z - .45, z + .45, white, false);
      }
      annulus(f, cx, cz, 0, 37, 15.6, silver);
      const top = dome(f, cx, cz, 36.5, 15.6, 26.8, 11, silver, 8, 5);
      cylinder(f, cx, cz, 3.2, top, top + 2.2, 0xdfe2e4, 12);
      annulus(f, cx, cz, 0, 3.4, top + 2.2, 0x8f969b, 12);
      return top + 2.2;
    }
  };

  /* --- 덩어리 하나: 상자에 면마다 창 격자, 가로 띠. o.win = {pitch, floor, from, to, fx, fy, color},
     o.bands = [[y0, y1, color]], o.skip = 창을 뺄 면("-v" 등) 목록. */
  function block(f, u0, u1, y0, y1, v0, v1, wall, roof, o = {}) {
    f.box(u0, u1, y0, y1, v0, v1, wall, roof);
    for (const s of f.sides(u0, u1, v0, v1)) {
      const w = o.win;
      if (w && !(o.skip || []).includes(s.side)) {
        const from = w.from ?? y0, to = w.to ?? y1, rows = Math.max(1, Math.round((to - from) / w.floor));
        const cols = Math.max(1, Math.round((s.s1 - s.s0 - 2 * (w.edge ?? 1)) / w.pitch));
        f.grid(s.side, s.plane, s.s0 + (w.edge ?? 1), s.s1 - (w.edge ?? 1), from, to, cols, rows, w.fx, w.fy, .05, w.color);
      }
      for (const [b0, b1, color, only] of o.bands || [])
        if (!only || only.includes(s.side)) f.panel(s.side, s.plane, s.s0, s.s1, b0, b1, .08, color);
    }
  }
  // 옥상 주차 줄: v 방향 칸 선을 u 방향 줄마다.
  function roofParking(f, u0, u1, v0, v1, y, rowPitch, color) {
    for (let u = u0 + 3; u < u1 - 3; u += rowPitch)
      for (let v = v0 + 2; v < v1 - 2.5; v += 2.5) f.box(u - 2.5, u + 2.5, y, y + .03, v - .06, v + .06, color, color);
  }

  /* --- 코스트코 대전점(오류동): 흰 상자, 꼭대기 아래 빨간 띠와 파란 가는 띠, 2층 높이 창 한 줄, 옥상 주차장,
     북쪽 끝 계단, 승강기 탑. 지역 틀: u 남쪽, -v 동쪽(계백로 쪽 정면). 거리뷰 seodaejeon-w28718896-0
     (2026-11-04, 방위 255), 옥상 주차는 항공사진 판독. */
  models["kr:75:275:175"] = {
    name: "코스트코 대전점", en: "Costco Daejeon", at: [36.32413, 127.40351], minHeight: 5, floors: 4, height: 20,
    build(c) {
      const f = c.frame(3810.8, 5085.7, 72.84 * deg), white = 0xe8e7e2, roof = 0x9b9a95, red = 0xc8242c, blue = 0x1f4f9a;
      block(f, -50.8, 50.8, 0, 19, -35, 35, white, roof, {bands: [[16.6, 17.5, red], [17.7, 18, blue]]});
      f.grid("-v", -35, -40, 30, 8.6, 10.4, 14, 1, .7, .9, .06, 0x5a7080);
      sign(f, "costco-daejeon", 30, 18.3, -35.15, 0, -1, 2.4, "COSTCO", "#d0202a", null); // 흰 벽 위 로고
      sign(f, "costco-daejeon-2", 30, 16.2, -35.15, 0, -1, 1, "WHOLESALE", "#1f4f9a", null);
      f.box(16, 30, 0, 4.4, -39, -35, 0xd6d4ce, 0xb72a2f); // 출입구 차양
      f.panel("-v", -35, 17, 29, 0, 3.6, .1, 0x2b3640);
      // 옥상: 난간, 주차 칸, 북쪽 계단, 승강기 탑.
      for (const s of f.sides(-50.8, 50.8, -35, 35)) f.panel(s.side, s.plane, s.s0, s.s1, 19, 20.1, .02, white);
      roofParking(f, -38, 48, -32, 32, 19.01, 12, 0xf2f2ee);
      f.box(-50.8, -40, 19, 24, -35, -12, white, roof);
      f.box(-50.8, -42, 19, 24, 8, 30, white, roof);
      return 24;
    }
  };

  /* --- 홈플러스 문화점: 매장 위 주차장. 회색 프리캐스트 벽에 어두운 주차층 틈 네 줄, 남서쪽 모서리 원통 경사로,
     옥상 주차장. 지역 틀: u 북쪽, +v 동쪽. 거리뷰 seodaejeon-w30659296-0(2026-11-04, 방위 45). */
  models["kr:75:276:136"] = {
    name: "홈플러스 문화점", en: "Homeplus Munhwa", at: [36.32009, 127.40773], minHeight: 5, floors: 5, height: 20,
    build(c) {
      const f = c.frame(4188.3, 5498.5, -109.36 * deg), grey = 0xc9c8c2, roof = 0x8e938f, slot = 0x2c3034, red = 0xd0262b;
      block(f, -52.5, 52.5, 0, 19, -35.7, 35.7, grey, roof, {bands: [[5.6, 7, slot], [9.4, 10.8, slot], [13.2, 14.6, slot], [17, 18.2, slot]]});
      for (const s of f.sides(-52.5, 52.5, -35.7, 35.7)) {
        f.panel(s.side, s.plane, s.s0, s.s1, 0, 4.6, .05, 0xb9b6ae);
        for (let x = s.s0 + 6; x < s.s1 - 3; x += 8) f.panel(s.side, s.plane, x - .35, x + .35, 5.4, 18.4, .1, grey); // 기둥 줄
      }
      f.panel("+u", 52.5, -30, -12, 0, 4.2, .08, 0x41525e); f.panel("+u", 52.5, -30, -12, 4.2, 5.2, .1, red); // 북쪽 출입구
      roofParking(f, -40, 48, -30, 30, 19.01, 11, 0xeef0b8);
      // 남서쪽 원통 경사로: 층마다 내민 흰 띠.
      const r = c.frame(4178.4, 5548.3, 0), x = 4178.4, z = 5548.3;
      cylinder(r, x, z, 9.2, 0, 20.5, 0xd2d1cb, 24);
      for (const y of [4.5, 8.3, 12.1, 15.9, 19.5]) { cylinder(r, x, z, 9.6, y, y + 1, 0xeceae4, 24); cylinder(r, x, z, 9.25, y - 2.4, y - .2, slot, 24); }
      annulus(r, x, z, 0, 9.6, 20.5, roof, 24);
      return 20.5;
    }
  };

  /* --- 롯데백화점 대전점(괴정동, 용문역 사거리): 분홍빛 석재 타일의 높은 본관(북서쪽)과 낮은 남동쪽 부분,
     북동쪽 정면의 둥근 청색 유리 탑, 1층 붉은 벽돌색 아치 출입구 네 칸. 지역 틀: u 북서쪽, +v 북동쪽(계룡로).
     거리뷰 seodaejeon-w180381754-0(2026-11-06, 방위 173), -1(2026-11-11, 방위 279). 높이는 거리뷰 각도로 잰 추정. */
  models["kr:72:272:25"] = {
    name: "롯데백화점 대전점", en: "Lotte Department Store Daejeon", at: [36.34105, 127.38924], minHeight: 5, floors: 13, height: 49,
    build(c) {
      const f = c.frame(2560.2, 3242.1, -133.9 * deg), pink = 0xc6a7b0, pink2 = 0xb7949f, roof = 0x8f8a8a, arch = 0x8c3b32;
      block(f, -12, 66, 0, 49, -27, 24, pink, roof, {win: {pitch: 6.5, floor: 3.9, from: 8, to: 46, fx: .2, fy: .45, color: 0x6c6670}});
      for (const s of f.sides(-12, 66, -27, 24)) {
        for (let x = s.s0 + 3; x < s.s1 - 2; x += 13) f.panel(s.side, s.plane, x - .8, x + .8, 6, 48, .15, pink2); // 세로 기둥 띠
        f.panel(s.side, s.plane, s.s0, s.s1, 47.5, 49.2, .2, pink2);
      }
      block(f, -66, -12, 0, 22, -27, 26, pink, roof, {win: {pitch: 6.5, floor: 4, from: 8, to: 20, fx: .2, fy: .45, color: 0x6c6670}});
      // 1층 아치 출입구(북동쪽 정면): 붉은 아치 테두리, 어두운 유리.
      for (let i = 0; i < 6; i++) {
        const s0 = -60 + i * 12.5; // +v 면에서 s = -u
        f.panel("+v", 24, s0, s0 + 9, 0, 6.5, .1, 0x3c3a3c);
        f.panel("+v", 24, s0 - .9, s0, 0, 8.8, .3, arch); f.panel("+v", 24, s0 + 9, s0 + 9.9, 0, 8.8, .3, arch);
        f.panel("+v", 24, s0, s0 + 9, 6.5, 8.8, .3, 0xa64a40);
      }
      // 둥근 청색 유리 탑.
      const g = c.frame(0, 0, 0), [tx, tz] = f.world(38, 0, 24.5).filter((_, i) => i !== 1);
      cylinder(g, tx, tz, 7.5, 0, 52, 0x4f86b8, 20);
      for (let y = 4; y < 52; y += 3.9) cylinder(g, tx, tz, 7.55, y, y + .25, 0xa9c6dc, 20);
      annulus(g, tx, tz, 0, 7.6, 52, 0x7d8990, 20);
      f.box(10, 30, 49, 54, -12, 8, 0xb2a7ab, roof); // 옥탑
      return 54;
    }
  };
  models["kr:72:271:235"] = {name: "롯데백화점 대전점(겹친 조각)", minHeight: 0, height: 1, build: () => .01};

  /* --- BMK빌딩(유천동, 계백로): 1층 유리 매장(가전 매장 간판), 2층 유리 띠, 3~7층 베이지, 갈색 세로 줄무늬 석재에
     좁은 세로창, 꼭대기 층이 조금 내민다. 지도 39.5 m 11층 → 거리뷰 기준 7층 약 29 m. 지역 틀: u 동쪽, -v 북쪽(정면).
     거리뷰 seodaejeon-w469925515-0(2026-11-03, 방위 182), -1(2026-11-04, 방위 280). */
  models["kr:75:276:139"] = {
    name: "BMK빌딩", en: "BMK Building", at: [36.31986, 127.40506], minHeight: 5, floors: 7, height: 29,
    build(c) {
      const f = c.frame(3956.8, 5540.5, -17.97 * deg), beige = 0xa99f92, brown = 0x857565, glass = 0x48606e, roof = 0x8f8c86;
      f.box(-37, 37, 0, 5.2, -22, 22, 0x6f7c84, roof);
      f.box(-37.5, 37.5, 5.2, 9.2, -22.5, 22.5, glass, roof);
      for (const s of f.sides(-37.5, 37.5, -22.5, 22.5)) f.grid(s.side, s.plane, s.s0, s.s1, 5.4, 9, Math.round((s.s1 - s.s0) / 1.6), 1, .9, .9, .04, 0x7795a6);
      f.box(-37.5, 37.5, 9.2, 25, -22.5, 22.5, beige, roof);
      f.box(-38.6, 38.6, 25, 29, -23.6, 23.6, beige, roof);
      for (const s of f.sides(-37.5, 37.5, -22.5, 22.5)) {
        const n = Math.round((s.s1 - s.s0) / 3.2);
        for (let i = 0; i < n; i++) { // 석재 판 사이 좁은 세로창, 몇 칸마다 짙은 판
          const x = s.s0 + (s.s1 - s.s0) * (i + .5) / n;
          if (i % 5 === 2) f.panel(s.side, s.plane, x - 1.1, x + 1.1, 9.4, 24.8, .04, brown);
          f.panel(s.side, s.plane, x - .28, x + .28, 10, 24.2, .06, 0x4f5d66);
        }
        for (const y of [13.2, 17.2, 21.2]) f.panel(s.side, s.plane, s.s0, s.s1, y - .08, y + .08, .05, 0xb3a48e);
        f.panel(s.side, s.plane, s.s0 + 1, s.s1 - 1, 0, 3.6, .06, 0x3f5260); // 1층 유리
      }
      f.panel("-v", -22.5, -30, -6, 3.7, 5.1, .2, 0xc42b2f); // 매장 간판 띠
      f.box(-12, 12, 29, 32.5, -6, 6, 0xa7a299, roof);
      return 32.5;
    }
  };

  /* --- KT문화빌딩(용두동): 청색 반사 유리 커튼월 칸과 회백색 석재 칸이 번갈아 서는 7층, 1층 출입구 계단.
     지도 35 m 10층 → 7층 약 28 m. 지역 틀: u 북서쪽, +v 북동쪽(정면). 거리뷰 seodaejeon-w768045622-0
     (2026-11-04, 방위 192), -1(2026-11-04, 방위 93). */
  models["kr:76:276:49"] = {
    name: "KT문화빌딩", en: "KT Munhwa Building", at: [36.32118, 127.41358], minHeight: 5, floors: 7, height: 28,
    build(c) {
      const f = c.frame(4709.2, 5406.6, -132.74 * deg), stone = 0xd3d2cb, glass = 0x3e6d9c, roof = 0x8d8f8c;
      f.box(-30.5, 30.5, 0, 28, -23.2, 23.2, stone, roof);
      for (const s of f.sides(-30.5, 30.5, -23.2, 23.2)) {
        const span = s.s1 - s.s0, bays = Math.max(3, Math.round(span / 9));
        for (let i = 0; i < bays; i++) {
          const a = s.s0 + span * i / bays, b = s.s0 + span * (i + 1) / bays;
          if (i % 2 === 0) { f.panel(s.side, s.plane, a + .6, b - .6, 4.6, 27, .12, glass); f.grid(s.side, s.plane, a + .6, b - .6, 4.6, 27, 3, 6, .97, .97, .16, 0x5684b2); }
          else f.grid(s.side, s.plane, a + .8, b - .8, 4.6, 26.4, 2, 6, .5, .55, .05, 0x4a5d6c);
        }
        f.panel(s.side, s.plane, s.s0, s.s1, 0, 4.2, .05, 0x9fa3a3);
        f.panel(s.side, s.plane, s.s0, s.s1, 27.2, 28.4, .15, 0xe4e3de);
      }
      f.box(-8, 8, 28, 31.5, -8, 8, 0xb9b8b1, roof);
      return 31.5;
    }
  };

  /* --- 다각형 기둥: 외곽선(세계 좌표)을 y0..y1로 세우고 위 뚜껑은 귀 자르기로 삼각형 분할. 변마다 창 격자. */
  function capTris(ring) {
    const pts = ring.map(p => p.slice()), idx = pts.map((_, i) => i), tris = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; area += a[0] * b[1] - b[0] * a[1]; }
    const ccw = area > 0, cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    let guard = 0;
    while (idx.length > 3 && guard++ < 2000) {
      let cut = false;
      for (let k = 0; k < idx.length; k++) {
        const i0 = idx[(k + idx.length - 1) % idx.length], i1 = idx[k], i2 = idx[(k + 1) % idx.length];
        const a = pts[i0], b = pts[i1], c = pts[i2], cr = cross(a, b, c);
        if (ccw ? cr <= 0 : cr >= 0) continue;
        if (idx.some(j => j !== i0 && j !== i1 && j !== i2 && inRing(pts[j][0], pts[j][1], [a, b, c]))) continue;
        tris.push([a, b, c]); idx.splice(k, 1); cut = true; break;
      }
      if (!cut) break;
    }
    if (idx.length === 3) tris.push(idx.map(i => pts[i]));
    return tris;
  }
  function prism(f, ring, y0, y1, wall, roof, win) {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < .2) continue;
      edgePanel(f, ring, i, 0, 1, y0, y1, 0, wall);
      if (!win || len < 4) continue;
      const cols = Math.max(1, Math.round((len - 2) / win.pitch)), rows = Math.max(1, Math.round((y1 - (win.from ?? y0) - .5) / win.floor));
      for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
        const t0 = (1 + (k + (1 - win.fx) / 2) * (len - 2) / cols) / len, t1 = t0 + win.fx * (len - 2) / cols / len;
        const yb = (win.from ?? y0) + r * win.floor + win.floor * (1 - win.fy) / 2;
        edgePanel(f, ring, i, t0, t1, yb, yb + win.floor * win.fy, .05, win.color);
      }
    }
    for (const [a, b, c] of capTris(ring)) {
      // 위를 보게 box 윗면과 같은 감기로: 시계, 반시계 둘 다 두 번 그리면 낭비라 면적 부호로 맞춘다.
      const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      const tri = cr > 0 ? [a, b, c] : [a, c, b];
      f.quad(tri.map(([x, z]) => [x, y1, z]), roof, [0, 1, 0]);
    }
  }

  /* --- 충남대학교병원 본관(대사동, 문화로): 지도 외곽선(여러 번 꺾인 평면) 그대로 세우되 회백색 타일 벽에 작은 창,
     1층 어두운 유리 띠, 옥상 기계실. 높이는 지도 값(11층 39 m)을 거리뷰(10~11층)로 확인.
     거리뷰 seodaejeon-w551838589-0, -1(2026-11-17, 방위 46, 305). */
  const CNUH = [[4939.5, 5834.2], [4939.9, 5880.3], [4929.4, 5880.7], [4929.7, 5898.7], [4890.1, 5899.3], [4888.7, 5912.5], [4864.1, 5910.6],
    [4863.9, 5892.7], [4825.7, 5894.3], [4824.9, 5866.1], [4812.1, 5866.1], [4812.0, 5852.3], [4870.1, 5849.6], [4869.8, 5835.3]];
  models["kr:77:277:95"] = {
    name: "충남대학교병원 본관", en: "Chungnam National University Hospital", at: [36.31683, 127.41536], minHeight: 10, floors: 11, height: 39,
    build(c) {
      const f = c.frame(0, 0, 0), tile = 0xd6d1c6, roof = 0x9a9893;
      prism(f, CNUH, 0, 5, 0x55636c, roof);
      prism(f, CNUH, 5, 39, tile, roof, {pitch: 3.4, floor: 3.4, from: 5.4, fx: .42, fy: .5, color: 0x4f5e68});
      for (let i = 0; i < CNUH.length; i++) edgePanel(f, CNUH, i, 0, 1, 38.2, 39.4, .15, 0xe6e2da);
      prism(f, [[4880, 5852], [4900, 5852], [4900, 5872], [4880, 5872]], 39, 44.5, 0xc5c1b8, roof);
      return 44.5;
    }
  };

  /* --- 대전선병원(목동): 베이지 타일 10층에 작은 창, 꼭대기 빨간 병원 이름, 1층 출입구 차양. 지도 9층 33 m →
     10층 약 36 m. 지역 틀: u 남서쪽, +v 북서쪽. 거리뷰 seodaejeon-w818782997-0(2026-11-03, 방위 232), -1(방위 15). */
  models["kr:76:273:24"] = {
    name: "대전선병원", en: "Daejeon Sun Hospital", at: [36.33603, 127.41009], minHeight: 10, floors: 10, height: 36,
    build(c) {
      const f = c.frame(4425.7, 3764.6, 135.53 * deg), beige = 0xd9cfbf, roof = 0x99958d;
      block(f, -31, 31, 0, 36, -19.9, 19.9, beige, roof, {win: {pitch: 3.3, floor: 3.4, from: 4.4, to: 35, fx: .45, fy: .5, color: 0x55646e}});
      for (const s of f.sides(-31, 31, -19.9, 19.9)) {
        f.panel(s.side, s.plane, s.s0, s.s1, 0, 3.8, .05, 0x7d8a90);
        f.panel(s.side, s.plane, s.s0, s.s1, 35.2, 36.4, .15, 0xe9e2d4);
      }
      f.box(-36, -31, 3.8, 4.4, -14, 6, 0x8d969b, 0xb8bcbd); // 출입구 차양
      f.box(-12, 12, 36, 40, -8, 8, 0xcbc2b2, roof);
      sign(f, "daejeon-sun-hospital", -31.1, 33.6, -2, -1, 0, 2.6, "대전선병원", "#d3242b", null);
      return 40;
    }
  };

  /* --- 삼부스포렉스(태평동): 연한 녹회색 판과 띠창이 층마다 번갈아 서는 13층 상가 건물, 저층 병원, 학원 간판 띠.
     지도 높이 그대로(44.5 m). 거리뷰 seodaejeon-w471833141-0(2026-11-24, 방위 287), -1(2026-11-25, 방위 99). */
  models["kr:73:275:362"] = {
    name: "삼부스포렉스", en: "Sambu Sporex", at: [36.32422, 127.39381], minHeight: 10, floors: 13, height: 44.5,
    build(c) {
      const f = c.frame(2939.3, 5068.1, -69.28 * deg), panel = 0xc6d0c4, roof = 0x92958f;
      f.box(-29.1, 29.1, 0, 44.5, -16.2, 16.2, panel, roof);
      for (const s of f.sides(-29.1, 29.1, -16.2, 16.2)) {
        f.panel(s.side, s.plane, s.s0, s.s1, 0, 4.2, .05, 0x4f5a60);
        for (let y = 5.6; y < 43; y += 3.3) f.panel(s.side, s.plane, s.s0 + .5, s.s1 - .5, y, y + 1.5, .05, 0x5b7280);
        if (s.side[1] === "u") f.panel(s.side, s.plane, s.s0 + 2, s.s1 - 2, 11.8, 13.6, .12, 0x2f8f4e); // 4층 간판 띠
        f.panel(s.side, s.plane, s.s0 + 2, s.s1 - 2, 4.4, 5.4, .12, 0xf0efe8);
      }
      f.box(-8, 8, 44.5, 48, -6, 6, 0xb6b9b2, roof);
      return 48;
    }
  };

  const queue = window.KaistCityOverrides || (window.KaistCityOverrides = []);
  if (window.KaistDaejeonModels) window.KaistDaejeonModels.register({models, heights});
  else queue.push({models, heights});
  window.KaistSeodaejeon = {models, heights};
})();
