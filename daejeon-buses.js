/* 대전 시내버스: 실제 노선(대전광역시 BIS 노선정보조회, content/daejeon/bus/routes.json, tools/build_daejeon_bus.py)을
   따라 달린다.
   - 노선마다 첫차(s)부터 막차(e)까지(게임 시각) 배차 간격(iv분)마다 출발한다. 움직임은 실제 시간 기준으로
     평균 7 m/s, 정류소마다 12초 선다. 게임 시계가 실제보다 6배 빠르므로 출발 간격은 iv × 10초(게임 분 길이)로
     줄여서, 실제 배차 간격 그대로보다 버스가 자주 보인다(게임 시간 비율에 맞춤).
   - 차로: 경로 가운데 선에서 오른쪽으로 1.9 m. 땅 높이는 K.hAt. 다리 위 높이는 따로 맞추지 않는다.
   - 색: 노선 종류(tp)로 급행 빨강, 간선 파랑, 외곽, 지선 초록, 나머지 노랑(대전 시내버스 색 구분을 따름, 일부 추정).
   - 그리기: 몸체 InstancedMesh 하나 + 노선 번호판 메시 하나(번호 아틀라스는 처음 한 번 그림). 플레이어 둘레만
     (데스크톱 380 m 40대, 휴대폰 240 m 16대). 시내에 처음 들어갈 때 자료를 받는다. ?bus=off로 끈다. */
(function () {
  "use strict";
  if (new URLSearchParams(location.search).get("bus") === "off") return;
  const ROOT = new URL("content/daejeon/bus/", document.currentScript.src);
  const SPEED = 7, DWELL = 12, GAME_MINUTE = 10, LANE = 1.9;
  const COLORS = { 1: 0xd8343c, 5: 0xd8343c, 2: 0x2d67bd, 4: 0x3d9a4c };
  const OTHER = 0xe0b12f;
  let data = null, loading = null, sim = null;

  function decode(raw) {
    const routes = raw.routes.map((r, i) => {
      const n = r.p.length / 2, xs = new Float64Array(n), zs = new Float64Array(n), cum = new Float64Array(n);
      let x = 0, z = 0;
      for (let k = 0; k < n; k++) {
        x = k ? x + r.p[2 * k] / 10 : r.p[0] / 10; z = k ? z + r.p[2 * k + 1] / 10 : r.p[1] / 10;
        xs[k] = x; zs[k] = z;
        if (k) cum[k] = cum[k - 1] + Math.hypot(x - xs[k - 1], z - zs[k - 1]);
      }
      // 정류소 거리는 원본 경로 거리라 단순화한 선 길이에 맞춰 늘이거나 줄인다.
      const scale = r.len > 0 ? cum[n - 1] / r.len : 1;
      const stops = r.st.map(s => s[1] * scale);
      // 정류소 i 도착 시각(초) = 거리 / 속도 + i × 정차
      const arrive = stops.map((d, k) => d / SPEED + k * DWELL);
      const duration = cum[n - 1] / SPEED + stops.length * DWELL;
      let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
      for (let k = 0; k < n; k++) { x0 = Math.min(x0, xs[k]); z0 = Math.min(z0, zs[k]); x1 = Math.max(x1, xs[k]); z1 = Math.max(z1, zs[k]); }
      return { i, no: r.no, tp: r.tp, iv: Math.max(4, r.iv || 15), s: r.s, e: r.e, xs, zs, cum, lane: r.o ? Float32Array.from(r.o, v => v / 10) : null, stops, arrive, duration, box: [x0, z0, x1, z1] };
    });
    return { routes, stops: raw.stops };
  }

  // 출발 뒤 t초에 경로 위 거리
  function distanceAt(r, t) {
    const a = r.arrive;
    let lo = 0, hi = a.length - 1;
    if (t <= a[0]) return Math.min(r.stops[0] || 0, t * SPEED);
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (a[m] <= t) lo = m; else hi = m - 1; }
    const after = t - a[lo];
    if (after <= DWELL) return r.stops[lo];
    const next = lo + 1 < r.stops.length ? r.stops[lo + 1] : r.cum[r.cum.length - 1];
    return Math.min(next, r.stops[lo] + (after - DWELL) * SPEED);
  }
  function pointAt(r, d, out) {
    const c = r.cum;
    let lo = 0, hi = c.length - 1;
    d = Math.max(0, Math.min(c[hi], d));
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= d) lo = m; else hi = m; }
    const L = c[hi] - c[lo] || 1, f = (d - c[lo]) / L;
    const dx = (r.xs[hi] - r.xs[lo]) / L, dz = (r.zs[hi] - r.zs[lo]) / L;
    // 차로 오프셋은 구간마다 다르다(넓은 길은 바깥 차로). 구간 끝 15 m에서 다음 값으로 부드럽게 옮긴다.
    let off = LANE;
    if (r.lane) {
      off = r.lane[lo];
      const left = c[hi] - d, nxt = r.lane[hi];
      if (nxt !== undefined && left < 15) { const u = 1 - left / 15; off += (nxt - off) * u * u * (3 - 2 * u); }
    }
    out.x = r.xs[lo] + (r.xs[hi] - r.xs[lo]) * f - dz * off;
    out.z = r.zs[lo] + (r.zs[hi] - r.zs[lo]) * f + dx * off;
    out.yaw = Math.atan2(dx, dz);
    return out;
  }

  function busGeometry(T) {
    // 길이 11 m(+z가 앞), 폭 2.5 m, 높이 3.1 m. 정점색: 몸체 흰색(노선 색이 곱해짐), 창 띠, 지붕, 바퀴.
    const parts = [];
    const box = (w, h, l, x, y, z, c) => { const g = new T.BoxGeometry(w, h, l); g.translate(x, y, z); const col = new T.Color(c);
      const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.toArray(a, i * 3);
      g.setAttribute("color", new T.BufferAttribute(a, 3)); parts.push(g); };
    box(2.5, 2.2, 11, 0, 1.45, 0, 0xffffff);
    box(2.54, .95, 10.2, 0, 2.15, -.2, 0x1c2228);
    box(2.3, .4, 10.6, 0, 2.75, 0, 0xd9dcdf);
    box(2.2, 1.5, .06, 0, 1.95, 5.5, 0x1c2228);
    for (const z of [-3.3, 3.4]) for (const x of [-1.16, 1.16]) box(.3, .9, .9, x, .45, z, 0x16181a);
    const merged = T.BufferGeometryUtils?.mergeGeometries ? T.BufferGeometryUtils.mergeGeometries(parts) : mergeSimple(T, parts);
    return merged;
  }
  function mergeSimple(T, parts) {
    let n = 0, idx = 0;
    for (const g of parts) { n += g.attributes.position.count; idx += g.index.count; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), index = new Uint32Array(idx);
    let o = 0, io = 0;
    for (const g of parts) {
      pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3);
      for (let i = 0; i < g.index.count; i++) index[io + i] = g.index.array[i] + o;
      o += g.attributes.position.count; io += g.index.count;
    }
    const m = new T.BufferGeometry();
    m.setAttribute("position", new T.BufferAttribute(pos, 3)); m.setAttribute("normal", new T.BufferAttribute(nor, 3));
    m.setAttribute("color", new T.BufferAttribute(col, 3)); m.setIndex(new T.BufferAttribute(index, 1));
    return m;
  }

  function setup(K) {
    const T = K.T, cap = K.mobile ? 16 : 40;
    const body = new T.InstancedMesh(busGeometry(T), new T.MeshLambertMaterial({ vertexColors: true }), cap);
    body.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    body.name = "daejeon-buses"; body.frustumCulled = false; body.count = 0;
    body.castShadow = !K.mobile;
    // 노선 번호 아틀라스(8열, 128×40)
    const cols = 8, cw = 128, ch = 40, rows = Math.ceil(data.routes.length / cols);
    const canvas = Object.assign(document.createElement("canvas"), { width: cols * cw, height: rows * ch });
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#111"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#ffb52e"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "bold 30px 'Noto Sans KR', 'Malgun Gothic', sans-serif";
    data.routes.forEach((r, i) => ctx.fillText(r.no, (i % cols) * cw + cw / 2, Math.floor(i / cols) * ch + ch / 2 + 1, cw - 10));
    const tex = new T.CanvasTexture(canvas); tex.colorSpace = T.SRGBColorSpace;
    const signCap = cap * 3, xyz = new Float32Array(signCap * 12), uv = new Float32Array(signCap * 8), tri = new Uint16Array(signCap * 6);
    for (let i = 0; i < signCap; i++) tri.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(xyz, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute("uv", new T.BufferAttribute(uv, 2).setUsage(T.DynamicDrawUsage));
    g.setIndex(new T.BufferAttribute(tri, 1));
    const signs = new T.Mesh(g, new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }));
    signs.name = "daejeon-bus-numbers"; signs.frustumCulled = false;
    K.scene.add(body, signs);
    return { K, T, body, signs, xyz, uv, cols, rows, cap, near: [], nextPick: 0, tau: null, m4: new T.Matrix4(), q: new T.Quaternion(),
      v: new T.Vector3(), s: new T.Vector3(1, 1, 1), up: new T.Vector3(0, 1, 0), c: new T.Color(), p: {} };
  }

  function gameMinutes(K) {
    const c = K.clock;
    return c && Number.isFinite(c.minutes) ? ((c.minutes % 1440) + 1440) % 1440 : new Date().getHours() * 60 + new Date().getMinutes();
  }

  // 플레이어 가까이 있는 운행 중 버스 고르기(0.4초마다)
  function pick(sim) {
    const { K } = sim, px = K.player.pos.x, pz = K.player.pos.z, R = K.mobile ? 240 : 380, minute = gameMinutes(K);
    const found = [];
    for (const r of data.routes) {
      if (px < r.box[0] - R || px > r.box[2] + R || pz < r.box[1] - R || pz > r.box[3] + R) continue;
      if (minute < r.s || minute > r.e + r.duration / GAME_MINUTE) continue;
      const head = r.iv * GAME_MINUTE;
      // 지금 길 위에 있는 차: 출발 뒤 0 ~ duration초
      for (let k = Math.floor((sim.tau - r.duration) / head) + 1; k * head <= sim.tau; k++) {
        const t = sim.tau - k * head;
        if (t < 0 || t > r.duration) continue;
        pointAt(r, distanceAt(r, t), sim.p);
        const d = Math.hypot(sim.p.x - px, sim.p.z - pz);
        if (d < R) found.push({ r, k, d });
      }
    }
    found.sort((a, b) => a.d - b.d);
    sim.near = found.slice(0, sim.cap);
  }

  function draw(sim) {
    const { K, body, xyz, uv, cols, rows, m4, q, v, s, up, c, p } = sim;
    let n = 0, sn = 0;
    for (const { r, k } of sim.near) {
      const t = sim.tau - k * r.iv * GAME_MINUTE;
      if (t < 0 || t > r.duration) continue;
      pointAt(r, distanceAt(r, t), p);
      // 다리 위, 지하차도 안에서는 노면을 따른다(지난 높이에 가까운 노면을 고른다).
      const id = r.i * 64 + k, last = (sim.lastY ??= new Map()).get(id);
      const y = K.roadAt?.(p.x, p.z, last)?.surfaceY ?? K.hAt(p.x, p.z);
      if (sim.lastY.size > 4000) sim.lastY.clear();
      sim.lastY.set(id, y);
      q.setFromAxisAngle(up, p.yaw); v.set(p.x, y, p.z);
      m4.compose(v, q, s); body.setMatrixAt(n, m4);
      c.setHex(COLORS[r.tp] || OTHER); body.setColorAt(n, c);
      n++;
      // 번호판: 앞 유리 위, 양옆 창 띠 앞쪽
      const u0 = (r.i % cols) / cols, u1 = u0 + 1 / cols, v1 = 1 - Math.floor(r.i / cols) / rows, v0 = v1 - 1 / rows;
      const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), rx = fz, rz = -fx;
      const quad = (cx, cy, cz, ax, az, w, h) => {
        xyz.set([cx - ax * w, cy - h, cz - az * w, cx + ax * w, cy - h, cz + az * w, cx + ax * w, cy + h, cz + az * w, cx - ax * w, cy + h, cz - az * w], sn * 12);
        uv.set([u0, v0, u1, v0, u1, v1, u0, v1], sn * 8); sn++;
      };
      quad(p.x + fx * 5.53, y + 2.85, p.z + fz * 5.53, -rx, -rz, .7, .2);
      quad(p.x + rx * 1.28 + fx * 3.2, y + 2.85, p.z + rz * 1.28 + fz * 3.2, fx, fz, .7, .2);
      quad(p.x - rx * 1.28 + fx * 3.2, y + 2.85, p.z - rz * 1.28 + fz * 3.2, -fx, -fz, .7, .2);
    }
    body.count = n;
    body.instanceMatrix.needsUpdate = true;
    if (body.instanceColor) body.instanceColor.needsUpdate = true;
    const g = sim.signs.geometry;
    g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true;
    g.setDrawRange(0, sn * 6);
    sim.signs.visible = sn > 0;
  }

  (window.KaistDaejeonLayers = window.KaistDaejeonLayers || []).push({
    name: "buses",
    build() { return null; },
    update({ K, active }) {
      if (sim || loading || !active?.size) return;
      loading = fetch(new URL("routes.json", ROOT)).then(r => r.ok ? r.json() : null).then(raw => {
        if (!raw) return;
        data = decode(raw);
        sim = setup(K);
        // 실제 초 기준 시계. 시작점은 게임 시각(분 × 게임 1분 길이)에 맞춘다.
        sim.tau = gameMinutes(K) * GAME_MINUTE;
        K.onFrame((dt, end, wallDt) => {
          const d = Math.min(.1, wallDt ?? dt);
          sim.tau += d;
          const inCity = K.daejeon && active.size;
          if (!inCity) { sim.body.count = 0; sim.signs.visible = false; return; }
          const now = performance.now();
          if (now > sim.nextPick) { sim.nextPick = now + 400; pick(sim); }
          draw(sim);
        });
      }).catch(e => console.warn("Daejeon buses", e));
    },
  });
  window.KaistDaejeonBuses = { get count() { return sim ? sim.body.count : 0; }, get routes() { return data ? data.routes.length : 0; } };
})();
