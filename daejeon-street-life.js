/* 대전 시내 거리의 차와 보행자(koreaworld traffic, street-life 방식).
   - 보행자: 보도 가운데 줄을 따라 걷는다. 시간대별 인원은 대전교통공사 1호선 역별 시간대별 승하차 인원
     (content/daejeon/life/footfall.json, tools/build_daejeon_footfall.py)의 평일, 주말 곡선을 따르고,
     역 300 m 안은 그 역의 실제 승하차 인원에 비례해 더 붐빈다. 대전 전체 유동인구 원자료는 공개된 것이 없어서
     동네별 차이는 타일의 상가 수(소상공인 상가정보), 버스 정류장 수, 땅 쓰임(상업, 주거, 공원)으로 정한다(추정).
   - 차: 도로 등급별 방향당 시간 교통량(간선 1,400대, 보조간선 800대, 집산 400대 등, 추정)을 속도로 나눈 밀도로
     차로마다 채운다. 시간 변화는 승하차 곡선을 완만하게 편 것. 교통량 자료(footfall.json의 traffic이 가리키는 파일,
     {roads: {도로 id: {v: 시간대별 방향당 대수 24개, s: km/h}}})가 있으면 그것을 먼저 쓴다.
     앞차와 8 m 넘게 떨어지고, 플레이어가 앞을 막으면 선다. 타일 경계와 교차로에서는 가까운 다음 차로로 잇는다.
   - 그리기: 사람과 차 각각 InstancedMesh 하나(전체 그리기 호출 2). 플레이어 둘레(데스크톱 220 m, 휴대폰 140 m)만.
   ?life=off로 끈다. */
(function () {
  "use strict";
  const S = window.KaistDaejeonStreet;
  if (!S) return;
  const params = new URLSearchParams(location.search);
  if (params.get("life") === "off") return;
  const ROOT = new URL("content/daejeon/life/", document.currentScript.src);

  // 등급(0 주거, 1 기타, 2 집산, 3 보조간선, 4 간선, 5 고속) 방향당 첨두 시간 교통량(대/h)과 속도(m/s). 추정.
  const FLOW = [40, 120, 400, 800, 1400, 2500], SPEED = [6, 7, 10, 12, 14, 22];
  const CAR_COLORS = [0xf2f2f0, 0xf2f2f0, 0xe9e9e6, 0x1d1f22, 0x1d1f22, 0x9a9da1, 0xb8bbbe, 0x5a5e63, 0x23324d, 0x7a1f22, 0xd9a43a, 0x2f4a3a];
  const CLOTHES = [0x2b2f36, 0x3b4c66, 0xd8d4cb, 0x8a3a3a, 0x4d5d3f, 0x6b5a4a, 0xe8e6e1, 0x1f3b5a, 0x8c8f94, 0xb8763b, 0x5b3e66, 0x2f6b6b];
  const SKIN = [0xe6c2a0, 0xd9b08c, 0xc99a74];

  let footfall = null, traffic = null;
  // 시내에 처음 들어갈 때(첫 update) 받는다. 캠퍼스만 다닐 때는 아무것도 요청하지 않는다.
  // footfall.json의 traffic 항목이 교통량 파일 이름을 알려 줄 때만 그 파일을 받는다(없는 파일 요청을 만들지 않게).
  const loadData = () => fetch(new URL("footfall.json", ROOT)).then(r => r.ok ? r.json() : null).then(d => {
    footfall = d;
    if (d?.traffic) fetch(new URL(d.traffic, ROOT)).then(r => r.ok ? r.json() : null).then(t => { traffic = t; }).catch(() => {});
  }).catch(() => {});

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function clockNow(K) {
    const c = K.clock || {};
    const hour = Number.isFinite(c.hour) ? c.hour : new Date().getHours() + new Date().getMinutes() / 60;
    let weekend = false;
    if (Number.isFinite(c.day)) { const d = new Date(2026, 2, 2 + c.day).getDay(); weekend = d === 0 || d === 6; }
    else { const d = new Date().getDay(); weekend = d === 0 || d === 6; }
    return { hour, weekend };
  }
  const curveAt = (arr, h) => { if (!arr) return null; const i = Math.floor(h) % 24, f = h - Math.floor(h); return arr[i] * (1 - f) + arr[(i + 1) % 24] * f; };
  // 보행자 시간 곡선(0~1). 자료가 없으면 낮 위주 기본값.
  function pedCurve(t) {
    const c = footfall && curveAt(footfall.curve[t.weekend ? "we" : "wd"], t.hour);
    return c ?? (t.hour > 7 && t.hour < 22 ? .6 : .08);
  }
  // 차 시간 곡선: 승하차 곡선을 완만하게(도로 교통은 덜 뾰족하다)
  function carCurve(t) {
    const c = pedCurve(t);
    const night = t.hour < 5 || t.hour >= 23.5 ? .12 : t.hour < 6.5 ? .35 : 1;
    return clamp((.3 + .7 * Math.sqrt(c)) * night, .06, 1);
  }
  // 역 둘레 보행자 가산(그 역 이 시간 승하차 인원 / 400, 300 m에서 1/e)
  function stationBoost(x, z, t) {
    if (!footfall) return 0;
    let b = 0;
    for (const s of footfall.stations) {
      const d = Math.hypot(s.x - x, s.z - z);
      if (d > 900) continue;
      b += curveAt(s[t.weekend ? "we" : "wd"], t.hour) / 400 * Math.exp(-d / 300);
    }
    return Math.min(4, b);
  }

  // ---------- 모양 ----------
  function geometryOf(T, parts) {
    const pos = [], nor = [], col = [], tint = [], leg = [], idx = [];
    for (const p of parts) {
      const g = p.geo, base = pos.length / 3, c = new T.Color(p.color);
      g.translate(...p.at);
      const P = g.attributes.position, N = g.attributes.normal;
      for (let i = 0; i < P.count; i++) {
        pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i));
        col.push(c.r, c.g, c.b); tint.push(p.tint || 0); leg.push(p.leg || 0);
      }
      const ix = g.index.array;
      for (let i = 0; i < ix.length; i++) idx.push(base + ix[i]);
      g.dispose();
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    g.setAttribute("tintMask", new T.Float32BufferAttribute(tint, 1));
    g.setAttribute("legSide", new T.Float32BufferAttribute(leg, 1));
    g.setIndex(idx);
    return g;
  }
  function personGeometry(T) {
    const B = (w, h, d) => new T.BoxGeometry(w, h, d);
    return geometryOf(T, [
      { geo: B(.17, .82, .2), at: [-.1, .41, 0], color: 0x3a3d44, tint: .35, leg: -1 },
      { geo: B(.17, .82, .2), at: [.1, .41, 0], color: 0x3a3d44, tint: .35, leg: 1 },
      { geo: B(.44, .62, .26), at: [0, 1.13, 0], color: 0xffffff, tint: 1 },
      { geo: B(.11, .56, .13), at: [-.28, 1.12, 0], color: 0xffffff, tint: 1, leg: 1 },
      { geo: B(.11, .56, .13), at: [.28, 1.12, 0], color: 0xffffff, tint: 1, leg: -1 },
      { geo: new T.SphereGeometry(.13, 8, 6), at: [0, 1.58, 0], color: 0xd9b08c },
      { geo: new T.SphereGeometry(.135, 8, 4, 0, Math.PI * 2, 0, Math.PI * .5), at: [0, 1.6, -.01], color: 0x1d1a18 },
    ]);
  }
  function carGeometry(T) {
    const B = (w, h, d) => new T.BoxGeometry(w, h, d);
    const parts = [
      { geo: B(1.78, .62, 4.5), at: [0, .62, 0], color: 0xffffff, tint: 1 },
      { geo: B(1.6, .55, 2.3), at: [0, 1.2, -.2], color: 0xffffff, tint: 1 },
      { geo: B(1.62, .42, 2.0), at: [0, 1.2, -.2], color: 0x2a3138 },
      { geo: B(1.5, .4, .05), at: [0, 1.18, .96], color: 0x2a3138 },
      { geo: B(1.8, .14, .1), at: [0, .55, 2.26], color: 0x30343a },
      { geo: B(.36, .12, .05), at: [-.62, .78, 2.26], color: 0xf4f1e0 },
      { geo: B(.36, .12, .05), at: [.62, .78, 2.26], color: 0xf4f1e0 },
      { geo: B(.4, .12, .05), at: [-.6, .8, -2.26], color: 0xb3261e },
      { geo: B(.4, .12, .05), at: [.6, .8, -2.26], color: 0xb3261e },
    ];
    for (const [x, z] of [[-.82, 1.45], [.82, 1.45], [-.82, -1.45], [.82, -1.45]])
      parts.push({ geo: new T.CylinderGeometry(.33, .33, .22, 10).rotateZ(Math.PI / 2), at: [x, .33, z], color: 0x1a1a1a });
    return geometryOf(T, parts);
  }
  function material(T, walk, clockRef) {
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: walk ? .85 : .45, metalness: walk ? 0 : .25 });
    m.onBeforeCompile = shader => {
      shader.uniforms.lifeTime = clockRef;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float tintMask;\nattribute float legSide;\nattribute float walkPhase;\nuniform float lifeTime;")
        .replace("#include <color_vertex>", `#include <color_vertex>
          vColor.xyz = color.xyz;
#ifdef USE_INSTANCING_COLOR
  vColor.xyz *= mix(vec3(1.0), instanceColor.xyz, tintMask);
#endif`)
        .replace("#include <begin_vertex>", walk ? `#include <begin_vertex>
  if (legSide != 0.0 && walkPhase >= 0.0) {
    // 다리는 엉덩이(0.82 m), 팔은 어깨(1.38 m)를 축으로 앞뒤로 흔든다
    float pivot = transformed.y > 0.95 ? 1.38 : 0.82;
    float a = sin(lifeTime * 7.0 + walkPhase) * 0.45 * legSide * (transformed.y > 0.95 ? 0.8 : 1.0);
    float yy = transformed.y - pivot, zz = transformed.z;
    transformed.y = pivot + yy * cos(a) - zz * sin(a);
    transformed.z = yy * sin(a) + zz * cos(a);
  }` : "#include <begin_vertex>");
    };
    m.customProgramCacheKey = () => walk ? "daejeon-life-walk" : "daejeon-life-car";
    return m;
  }

  // ---------- 타일별 길 ----------
  // 도로 조각(runs)을 옆으로 옮긴 꺾은선. dir=1이면 a→b, -1이면 b→a 쪽으로 간다.
  function offsetLine(s, off, dir) {
    const pts = [];
    for (const r of s.runs) {
      const a = [r.a[0] + r.nx * off, r.a[1] + r.nz * off], b = [r.b[0] + r.nx * off, r.b[1] + r.nz * off];
      if (!pts.length || Math.hypot(pts[pts.length - 1][0] - a[0], pts[pts.length - 1][1] - a[1]) > .5) pts.push(a);
      pts.push(b);
    }
    if (dir < 0) pts.reverse();
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, cum, len: cum[cum.length - 1] };
  }
  function pointAt(line, d) {
    const { pts, cum } = line;
    d = clamp(d, 0, line.len);
    let i = 1;
    while (i < cum.length - 1 && cum[i] < d) i++;
    const a = pts[i - 1], b = pts[i], L = cum[i] - cum[i - 1] || 1, f = (d - cum[i - 1]) / L;
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (b[0] - a[0]) / L, (b[1] - a[1]) / L];
  }

  function buildTile({ tile, tx, tz, data, size, outside }) {
    if (!data.r?.length) return null;
    const st = S.streets(data, tx, tz, size);
    const ground = tile.extras?.ground, street = tile.layerData?.street;
    const shops = (data.s || []).length, stops = (street?.bs || []).length;
    const walks = [], lanes = [];
    for (const s of st.list) {
      const p = s.prof;
      if (p.bridge || p.sunk || !s.runs.length) continue;
      const mid = s.runs[Math.floor(s.runs.length / 2)];
      const mx = (mid.a[0] + mid.b[0]) / 2, mz = (mid.a[1] + mid.b[1]) / 2;
      if (!outside(mx, mz)) continue;
      // 보도
      if (p.sidewalk >= 1.2 && !p.motorway) {
        const use = ground?.cls(mx + mid.nx * (p.half + p.sidewalk + 4), mz + mid.nz * (p.half + p.sidewalk + 4));
        const land = use === "plaza" ? 2.5 : use === "park" ? 1.2 : use === "apartments" || use === "residential" ? .6 : use === "industrial" ? .25 : 1;
        for (const side of [-1, 1]) {
          const line = offsetLine(s, side * (p.half + p.sidewalk * .55), 1);
          if (line.len < 8) continue;
          line.land = land; line.x = mx; line.z = mz;
          walks.push(line);
        }
      }
      // 차로(방향마다, 넓은 길은 두 차로)
      const per = Math.max(1, Math.round(p.lanes / 2)), lw = Math.min(3.4, Math.max(2.6, (p.half - p.median / 2 - .3) / per));
      const used = p.lanes <= 1 ? 1 : Math.min(per, 2);
      for (const dir of [1, -1]) for (let k = 0; k < used; k++) {
        if (p.lanes <= 1 && dir < 0) continue;
        const off = p.lanes <= 1 ? 0 : p.median / 2 + lw * (per - used + k + .5);
        const line = offsetLine(s, dir * off, dir);
        if (line.len < 6) continue;
        line.rank = p.rank; line.road = s.road.id; line.cars = [];
        lanes.push(line);
      }
    }
    return { walks, lanes, shops, stops, key: tx + "_" + tz };
  }

  // ---------- 전체 흐름 ----------
  let sim = null;
  function setup(K) {
    const T = K.T, mobile = !!K.mobile;
    const timeRef = { value: 0 };
    const PED_CAP = mobile ? 70 : 240, CAR_CAP = mobile ? 40 : 120, R = mobile ? 140 : 220;
    const peds = new T.InstancedMesh(personGeometry(T), material(T, true, timeRef), PED_CAP);
    const cars = new T.InstancedMesh(carGeometry(T), material(T, false, timeRef), CAR_CAP);
    const phase = new T.InstancedBufferAttribute(new Float32Array(PED_CAP).fill(-1), 1);
    peds.geometry.setAttribute("walkPhase", phase);
    cars.geometry.setAttribute("walkPhase", new T.InstancedBufferAttribute(new Float32Array(CAR_CAP).fill(-1), 1));
    for (const m of [peds, cars]) {
      m.name = m === peds ? "daejeon-pedestrians" : "daejeon-traffic";
      m.frustumCulled = false; m.count = 0; m.castShadow = false; m.receiveShadow = true;
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.setColorAt(0, new T.Color(1, 1, 1));
      K.scene.add(m);
    }
    return { K, T, peds, cars, phase, timeRef, PED_CAP, CAR_CAP, R, walkers: [], drivers: [], tiles: new Map(), ends: new Map(), tileKey: "", acc: 0, retarget: 0 };
  }

  // 끝점 찾기 격자(다음 길로 잇기)
  function indexEnds(sim) {
    sim.ends.clear();
    const add = (kind, line) => {
      const p = line.pts[0], k = kind + Math.floor(p[0] / 8) + "," + Math.floor(p[1] / 8);
      if (!sim.ends.has(k)) sim.ends.set(k, []);
      sim.ends.get(k).push(line);
    };
    for (const t of sim.tiles.values()) { for (const l of t.lanes) add("c", l); for (const l of t.walks) add("w", l); }
  }
  function nextLine(sim, kind, x, z, from, reach) {
    const out = [];
    const i0 = Math.floor(x / 8), j0 = Math.floor(z / 8), n = Math.ceil(reach / 8);
    for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) {
      for (const l of sim.ends.get(kind + i + "," + j) || []) {
        if (l === from || l.pair === from) continue;
        const d = Math.hypot(l.pts[0][0] - x, l.pts[0][1] - z);
        if (d < reach) out.push(l);
      }
    }
    return out.length ? out[Math.floor(Math.random() * out.length)] : null;
  }

  function flowOf(line, t) {
    const v = traffic?.roads?.[line.road];
    if (v && Array.isArray(v.v)) return curveAt(v.v, t.hour) || 0;
    return FLOW[line.rank] * carCurve(t);
  }
  function speedOf(line) {
    const v = traffic?.roads?.[line.road];
    return v && v.s > 5 ? v.s / 3.6 : SPEED[line.rank];
  }

  function retarget(sim, t) {
    const { K } = sim, px = K.player.pos.x, pz = K.player.pos.z, R = sim.R;
    const near = l => { const p = l.pts[Math.floor(l.pts.length / 2)]; return Math.hypot(p[0] - px, p[1] - pz) < R + l.len / 2; };
    // 버리기: 멀어진 것
    const far = a => { const p = pointAt(a.line, a.d); return Math.hypot(p[0] - px, p[1] - pz) > R + 40 || !a.line.alive; };
    sim.walkers = sim.walkers.filter(a => !far(a));
    sim.drivers = sim.drivers.filter(a => { if (far(a)) { a.line.cars.splice(a.line.cars.indexOf(a), 1); return false; } return true; });
    // 목표 인원
    const pc = pedCurve(t);
    const walks = [], lanes = [];
    let wantPeds = 0, wantCars = 0;
    for (const tile of sim.tiles.values()) {
      const shopF = Math.min(3, tile.shops / 35) + Math.min(1, tile.stops / 6) * .3;
      for (const l of tile.walks) if (near(l)) {
        const rate = pc * (.004 + .05 * shopF * l.land + .06 * stationBoost(l.x, l.z, t)) * (l.land > 0 ? 1 : .2);
        l.rate = rate; wantPeds += rate * l.len; walks.push(l);
      }
      for (const l of tile.lanes) if (near(l)) {
        const rate = flowOf(l, t) / 3600 / speedOf(l);
        l.rate = rate; wantCars += rate * l.len; lanes.push(l);
      }
    }
    const pick = (list, total) => { let r = Math.random() * total; for (const l of list) { r -= l.rate * l.len; if (r <= 0) return l; } return list[list.length - 1]; };
    const spawnFar = sim.walkers.length + sim.drivers.length > 0;
    const place = (l, kind) => {
      for (let k = 0; k < 6; k++) {
        const d = Math.random() * l.len, p = pointAt(l, d), dist = Math.hypot(p[0] - px, p[1] - pz);
        if (dist > R) continue;
        if (spawnFar && dist < 70 && k < 5) continue;
        if (kind === "car" && l.cars.some(c => Math.abs(c.d - d) < 9)) continue;
        return d;
      }
      return -1;
    };
    wantPeds = Math.min(sim.PED_CAP, Math.round(wantPeds));
    wantCars = Math.min(sim.CAR_CAP, Math.round(wantCars));
    const totalW = walks.reduce((a, l) => a + l.rate * l.len, 0), totalL = lanes.reduce((a, l) => a + l.rate * l.len, 0);
    for (let n = 0; n < 40 && sim.walkers.length < wantPeds && totalW > 0; n++) {
      const l = pick(walks, totalW), d = place(l, "ped");
      if (d < 0) continue;
      const seed = Math.random();
      sim.walkers.push({ line: l, d, v: (1.05 + .5 * seed) * (Math.random() < .5 ? 1 : -1), seed, color: CLOTHES[Math.floor(Math.random() * CLOTHES.length)],
        h: .92 + .14 * Math.random(), lat: (Math.random() - .5) * 1.1, phase: Math.random() * 6.28, pause: 0 });
    }
    while (sim.walkers.length > wantPeds + 10) sim.walkers.pop();
    for (let n = 0; n < 30 && sim.drivers.length < wantCars && totalL > 0; n++) {
      const l = pick(lanes, totalL), d = place(l, "car");
      if (d < 0) continue;
      const a = { line: l, d, v: speedOf(l) * (.8 + .3 * Math.random()), vmax: speedOf(l) * (.85 + .25 * Math.random()),
        color: CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)], hop: null };
      l.cars.push(a); sim.drivers.push(a);
    }
  }

  function step(sim, dt) {
    const { K } = sim, px = K.player.pos.x, pz = K.player.pos.z;
    // 보행자
    for (const a of sim.walkers) {
      if (a.pause > 0) { a.pause -= dt; continue; }
      a.d += a.v * dt;
      if (a.d < 0 || a.d > a.line.len) {
        const end = pointAt(a.line, a.d < 0 ? 0 : a.line.len);
        const next = Math.random() < .8 && nextLine(sim, "w", end[0], end[1], a.line, 7);
        if (next) { a.line = next; a.d = 0; a.v = Math.abs(a.v); }
        else { a.v = -a.v; a.d = clamp(a.d, 0, a.line.len); if (Math.random() < .3) a.pause = 1 + Math.random() * 4; }
      }
    }
    // 차: 같은 차로에서 앞차 간격, 플레이어 앞에서 정지
    for (const l of new Set(sim.drivers.map(a => a.line))) l.cars.sort((a, b) => a.d - b.d);
    for (const a of sim.drivers) {
      if (a.hop) {
        a.hop.t += a.v * dt / Math.max(1, a.hop.len);
        if (a.hop.t >= 1) { const n = a.hop.next; a.line.cars.splice(a.line.cars.indexOf(a), 1); a.line = n; a.d = 0; n.cars.unshift(a); a.hop = null; a.vmax = speedOf(n) * (.85 + .25 * Math.random()); }
        continue;
      }
      const cs = a.line.cars, i = cs.indexOf(a), ahead = cs[i + 1];
      let target = a.vmax;
      if (ahead) { const gap = ahead.d - a.d - 5; target = Math.min(target, Math.max(0, (gap - 4) * .9)); }
      const p = pointAt(a.line, a.d), fx = p[2], fz = p[3];
      const rx = px - p[0], rz = pz - p[1], along = rx * fx + rz * fz, side = Math.abs(rx * fz - rz * fx);
      if (along > 0 && along < 16 && side < 2.2) target = Math.min(target, Math.max(0, (along - 5) * .8));
      a.v += clamp(target - a.v, -6 * dt, 2.5 * dt);
      a.d += Math.max(0, a.v) * dt;
      if (a.d >= a.line.len) {
        const end = pointAt(a.line, a.line.len), next = nextLine(sim, "c", end[0], end[1], a.line, 14);
        if (next && !next.cars.some(c => c.d < 7)) {
          const s0 = next.pts[0];
          a.hop = { from: [end[0], end[1]], to: s0, len: Math.hypot(s0[0] - end[0], s0[1] - end[1]), t: 0, next };
          a.d = a.line.len;
        } else if (next) { a.d = a.line.len; a.v = 0; }
        else { a.dead = true; }
      }
    }
    if (sim.drivers.some(a => a.dead)) sim.drivers = sim.drivers.filter(a => { if (!a.dead) return true; a.line.cars.splice(a.line.cars.indexOf(a), 1); return false; });
  }

  const m4 = { e: null };
  function draw(sim) {
    const { T, K, peds, cars, phase } = sim;
    const m = m4.e || (m4.e = new T.Matrix4()), q = new T.Quaternion(), s = new T.Vector3(), v = new T.Vector3(), up = new T.Vector3(0, 1, 0), c = new T.Color();
    let n = 0;
    for (const a of sim.walkers) {
      if (n >= sim.PED_CAP) break;
      const p = pointAt(a.line, a.d), dir = Math.sign(a.v) || 1;
      const x = p[0] - p[3] * a.lat, z = p[1] + p[2] * a.lat;
      q.setFromAxisAngle(up, Math.atan2(p[2] * dir, p[3] * dir));
      v.set(x, K.hAt(x, z) + .16, z); s.set(a.h, a.h, a.h);
      peds.setMatrixAt(n, m.compose(v, q, s));
      peds.setColorAt(n, c.setHex(a.color));
      phase.array[n] = a.pause > 0 ? -1 : a.phase;
      n++;
    }
    peds.count = n;
    peds.instanceMatrix.needsUpdate = true; phase.needsUpdate = true;
    if (peds.instanceColor) peds.instanceColor.needsUpdate = true;
    n = 0;
    for (const a of sim.drivers) {
      if (n >= sim.CAR_CAP) break;
      let x, z, fx, fz;
      if (a.hop) { const h = a.hop, t = clamp(h.t, 0, 1); x = h.from[0] + (h.to[0] - h.from[0]) * t; z = h.from[1] + (h.to[1] - h.from[1]) * t; fx = (h.to[0] - h.from[0]) / (h.len || 1); fz = (h.to[1] - h.from[1]) / (h.len || 1); if (!h.len) { const p = pointAt(h.next, 0); fx = p[2]; fz = p[3]; } }
      else { const p = pointAt(a.line, a.d); x = p[0]; z = p[1]; fx = p[2]; fz = p[3]; }
      q.setFromAxisAngle(up, Math.atan2(fx, fz));
      v.set(x, K.hAt(x, z) + .03, z); s.set(1, 1, 1);
      cars.setMatrixAt(n, m.compose(v, q, s));
      cars.setColorAt(n, c.setHex(a.color));
      n++;
    }
    cars.count = n;
    cars.instanceMatrix.needsUpdate = true;
    if (cars.instanceColor) cars.instanceColor.needsUpdate = true;
  }

  (window.KaistDaejeonLayers = window.KaistDaejeonLayers || []).push({
    name: "life",
    build(ctx) {
      if (!ctx.detail) return null;
      return buildTile(ctx);
    },
    update({ K, active }) {
      if (!sim) {
        sim = setup(K);
        loadData();
        K.onFrame((dt, end, wallDt, last) => {
          if (!sim || !last) return;
          const d = Math.min(.1, wallDt ?? dt);
          sim.timeRef.value += d;
          const inCity = K.daejeon && sim.tiles.size;
          if (!inCity) { sim.peds.count = sim.cars.count = 0; return; }
          step(sim, d);
          draw(sim);
        });
      }
      // 살아 있는 상세 타일 모으기
      const keys = [];
      const tiles = new Map();
      for (const [name, tile] of active) { const life = tile.extras?.life; if (life) { tiles.set(name, life); keys.push(name); } }
      const token = keys.sort().join("|");
      if (token !== sim.tileKey) {
        for (const [name, t] of sim.tiles) if (!tiles.has(name)) { for (const l of t.lanes) l.alive = false; for (const l of t.walks) l.alive = false; }
        for (const t of tiles.values()) { for (const l of t.lanes) l.alive = true; for (const l of t.walks) l.alive = true; }
        sim.tiles = tiles; sim.tileKey = token; indexEnds(sim);
      }
      const now = performance.now();
      if (now > sim.retarget) { sim.retarget = now + 700; retarget(sim, clockNow(K)); }
    },
  });
  window.KaistDaejeonLife = { get stats() { return sim ? { peds: sim.walkers.length, cars: sim.drivers.length, tiles: sim.tiles.size } : null; } };
})();
