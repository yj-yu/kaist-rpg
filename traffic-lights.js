/* traffic-lights.js: OSM에서 신호등 횡단보도(crossing=traffic_signals)로 표시된 자리에 신호등을 세운다.
   - 자리마다 차도 방향을 K.roadAt으로 재고, 양쪽 보도 끝에 기둥을 하나씩 둔다. 기둥에는 건너편을 보는 보행 신호(빨간 사람, 초록 사람)와
     차도 위로 뻗은 팔에 가로 3구 차량 신호(빨강, 노랑, 초록)를 단다. 차량 신호는 그 쪽 차로로 다가오는 차를 본다(우측 통행).
   - 주기: 차량 초록 22초, 노랑 3초, 빨강 18초(그동안 보행 초록, 끝 5초는 깜박임). 자리마다 시작 시점이 다르다.
   - 몸체는 정점색 메시 하나, 등은 InstancedMesh 하나(등 색만 바꿈). 그리기 호출 3번. 기둥은 걸어서 못 지나간다. ?signals=0 으로 끈다.
   API: KRPG.trafficLights = { group, sites, phase(i) } */
(function () {
  "use strict";
  const K = window.KRPG, T = window.THREE;
  if (!K || !T) return;
  const DRIVE = new Set(["primary", "primary_link", "secondary", "secondary_link", "tertiary", "tertiary_link", "residential", "unclassified", "service", "living_street", "trunk", "trunk_link"]);
  const GREEN = 22, YELLOW = 3, RED = 18, CYCLE = GREEN + YELLOW + RED;

  K.onBuilt(() => {
    if (new URLSearchParams(location.search).get("signals") === "0") return;
    setTimeout(build, 1000);
  });

  function drivable(x, z) { const r = K.roadAt(x, z); return !!(r && DRIVE.has(r.type) && !r.bridge); }

  function build() {
    const Kit = window.KaistBuildKit, RD = window.KaistRoadData;
    if (!Kit || !RD) return;
    const nodes = (RD.crossings || []).filter(c => c.crossing === "traffic_signals");
    for (const p of (K.D && K.D.poi) || []) if (p.t === "traffic_signals" && p.c) nodes.push({ x: p.c[0], z: p.c[1], junction: true });
    const W = Kit.writer(), rgb = Kit.rgb;
    const C = { pole: rgb("#7f8a8f"), dark: rgb("#2b2f31"), base: rgb("#5d6467"), visor: rgb("#1e2224") };
    const sites = [], lamps = [], poles = [], stops = [], solids = [];
    for (const n of nodes) {
      if (!drivable(n.x, n.z)) continue;
      // 차도 방향: 가장 길게 이어지는 축.
      let best = 0, ang = 0;
      for (let a = 0; a < 180; a += 7.5) {
        const r = a * Math.PI / 180, dx = Math.cos(r), dz = Math.sin(r);
        let run = 0;
        for (const s of [1, -1]) for (let d = 1; d <= 24; d += 1) { if (!drivable(n.x + dx * d * s, n.z + dz * d * s)) break; run++; }
        if (run > best) { best = run; ang = r; }
      }
      if (best < 10) continue;
      const tx = Math.cos(ang), tz = Math.sin(ang), nx = -tz, nz = tx;
      const site = { x: n.x, z: n.z, off: (Math.abs(Math.round(n.x * 7 + n.z * 3)) % CYCLE), lamps: [] };
      for (const side of [1, -1]) {
        let d = 0; while (d < 16 && drivable(n.x + nx * side * d, n.z + nz * side * d)) d += .5;
        if (d >= 16 || d < 2) continue;
        const sx = nx * side, sz = nz * side; // 차도 가운데에서 이 쪽 보도로
        // 정지선: 이 쪽 차로(진행 방향 (sz,-sx))를 가로질러 횡단보도 4.5m 앞. 교차로 한가운데 신호는 제외.
        if (!n.junction) stops.push({ x: n.x - sz * 4.5, z: n.z + sx * 4.5, sx, sz, from: .25, to: d - .3 });
        const px = n.x + sx * (d + .7), pz = n.z + sz * (d + .7);
        if (poles.some(q => Math.hypot(q[0] - px, q[1] - pz) < 5)) continue;
        if (K.buildingAt && K.buildingAt(px, pz)) continue;
        poles.push([px, pz]);
        solids.push({ x: px, z: pz, yaw: 0, hw: .2, hd: .2 });
        const y = K.hAt(px, pz);
        // 이 쪽 차로를 달리는 차의 진행 방향: 보도가 오른쪽(우측 통행).
        const vx = sz, vz = -sx;
        // 로컬 +z가 건너편(-s)을 보도록.
        W.at(px, y, pz, Math.atan2(-sx, -sz));
        W.box(0, 0, 0, .4, .25, .4, C.base);
        W.cyl(0, .25, 0, .09, 6.0, 8, C.pole);
        // 보행 신호(건너편을 본다)
        W.box(0, 2.2, .14, .34, .78, .2, C.dark);
        W.box(0, 2.98, .26, .36, .04, .14, C.visor);
        W.box(0, 2.58, .26, .36, .04, .14, C.visor);
        lamps.push({ x: px - sx * .25, y: y + 2.78, z: pz - sz * .25, fx: -sx, fz: -sz, r: .13, kind: "pr", site });
        lamps.push({ x: px - sx * .25, y: y + 2.39, z: pz - sz * .25, fx: -sx, fz: -sz, r: .13, kind: "pg", site });
        // 차도 위로 뻗은 팔과 가로 3구 차량 신호
        const reach = Math.min(d - .5, 4.5);
        W.box(0, 5.8, reach / 2, .12, .12, reach, C.pole);
        const hx = px - sx * reach, hz = pz - sz * reach;
        W.at(hx, y, hz, Math.atan2(-vx, -vz));
        W.box(0, 5.45, 0, 1.25, .42, .26, C.dark);
        for (let i = 0; i < 3; i++) {
          const u = (i - 1) * .4; // 왼쪽부터 빨강, 노랑, 초록(차에서 볼 때)
          const rx = -vz, rz = vx; // 차에서 볼 때 오른쪽 = (−v_z, v_x)
          lamps.push({ x: hx + rx * u - vx * .14, y: y + 5.66, z: hz + rz * u - vz * .14, fx: -vx, fz: -vz, r: .14, kind: ["vr", "vy", "vg"][i], site });
          W.at(hx + rx * u, y, hz + rz * u, Math.atan2(-vx, -vz));
          W.box(0, 5.86, .2, .34, .03, .16, C.visor);
        }
      }
      if (lamps.some(l => l.site === site)) sites.push(site);
    }
    if (!sites.length) return;

    const group = new T.Group(); group.name = "traffic-lights";
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(W.pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(W.nor, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(W.col, 3));
    g.computeBoundingSphere();
    const body = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .3 }));
    body.name = "traffic-lights-body"; if (K.tier === "high") body.castShadow = true;
    group.add(body);

    const disc = new T.CircleGeometry(1, 12);
    const lampMat = new T.MeshBasicMaterial({ toneMapped: false, fog: true });
    const inst = new T.InstancedMesh(disc, lampMat, lamps.length); inst.name = "traffic-lights-lamps";
    const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3();
    lamps.forEach((l, i) => { e.set(0, Math.atan2(l.fx, l.fz), 0); q.setFromEuler(e); m.compose(v.set(l.x, l.y, l.z), q, s.set(l.r, l.r, 1)); inst.setMatrixAt(i, m); });
    inst.computeBoundingSphere();
    const ON = { vr: new T.Color(3, .25, .15), vy: new T.Color(3, 1.9, .2), vg: new T.Color(.2, 2.6, 1.4), pr: new T.Color(3, .25, .15), pg: new T.Color(.2, 2.6, 1.4) };
    const OFF = { vr: new T.Color("#3a1714"), vy: new T.Color("#3a3014"), vg: new T.Color("#123222"), pr: new T.Color("#3a1714"), pg: new T.Color("#123222") };
    // Freeze only still captures. Loading time should not pick the lamp
    // colour or cause a pedestrian light to blink between matched views.
    const still = new URLSearchParams(location.search).get("still") === "1";
    const seconds = () => still ? 0 : performance.now() / 1000;
    const phase = (site, time = seconds()) => {
      const t = (time + site.off) % CYCLE;
      if (t < GREEN) return { v: "vg", p: "pr" };
      if (t < GREEN + YELLOW) return { v: "vy", p: "pr" };
      const left = CYCLE - t;
      return { v: "vr", p: left > 5 || (left % 1) < .5 ? "pg" : "off" };
    };
    const paint = () => {
      const cache = new Map(), time = seconds();
      lamps.forEach((l, i) => {
        let ph = cache.get(l.site); if (!ph) { ph = phase(l.site, time); cache.set(l.site, ph); }
        const on = l.kind[0] === "v" ? ph.v === l.kind : ph.p === l.kind;
        inst.setColorAt(i, on ? ON[l.kind] : OFF[l.kind]);
      });
      inst.instanceColor.needsUpdate = true;
    };
    paint(); group.add(inst);
    let acc = 0;
    if (!still) K.onFrame(dt => { acc += dt; if (acc < .25) return; acc = 0; paint(); });
    if (stops.length) {
      const pos = [], idx = [];
      for (const q of stops) {
        const tx = q.sz, tz = -q.sx, hw = .225; // 진행 방향(선 두께 방향)
        const base = pos.length / 3;
        for (const [u, w] of [[q.from, -1], [q.to, -1], [q.to, 1], [q.from, 1]]) {
          const x = q.x + q.sx * u + tx * w * hw, z = q.z + q.sz * u + tz * w * hw;
          const r = K.roadAt(x, z), y = (r && Number.isFinite(r.surfaceY) ? r.surfaceY : K.hAt(x, z)) + .03;
          pos.push(x, y, z);
        }
        idx.push(base, base + 2, base + 1, base, base + 3, base + 2, base, base + 1, base + 2, base, base + 2, base + 3);
      }
      const sg = new T.BufferGeometry();
      sg.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); sg.setIndex(idx); sg.computeBoundingSphere();
      const line = new T.Mesh(sg, new T.MeshBasicMaterial({ color: 0xe9e9e2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      line.name = "traffic-lights-stoplines"; line.renderOrder = 1;
      group.add(line);
    }
    K.scene.add(group);
    if (window.KaistProps && KaistProps.solid) KaistProps.solid(K, solids);
    K.trafficLights = { group, sites, phase: i => phase(sites[i]) };
  }
})();
