/* construction-sites.js: 지도의 공사 현장(OSM landuse=construction 6곳)에 가설 울타리, 현장 사무실 컨테이너, 자재 더미,
   큰 현장에는 타워크레인을 세운다. 이름 있는 현장은 출입구 옆에 공사 안내판을 단다.
   - 울타리는 외곽선을 따라 2m 판으로 세우고, 건물 안이나 차도 위에 걸리는 판은 뺀다. 차도에 가장 가까운 변 가운데를 7m 비워 출입구로 둔다.
   - 크레인 지브는 천천히 돈다. 정점색 메시 하나(울타리, 컨테이너, 크레인 몸통) + 돌아가는 지브 메시 + 안내판 메시.
   - 울타리, 컨테이너, 크레인 받침은 걸어서 못 지나간다(KaistProps.solid). 길 위에는 울타리를 세우지 않는다. ?sites=0 으로 끈다. 크레인 지브는 일요일, 7시 전과 18시 뒤, 비나 눈, 33도 넘는 한낮(14~17시)에는 멈춘다(idle()). API: KRPG.constructionSites = { group, sites, idle } */
(function () {
  "use strict";
  const K = window.KRPG, T = window.THREE;
  if (!K || !T) return;
  const L = (ko, en) => (window.I18N && I18N.L ? I18N.L(ko, en) : ko);
  const DRIVE = new Set(["primary", "primary_link", "secondary", "secondary_link", "tertiary", "tertiary_link", "residential", "unclassified", "service", "living_street"]);

  K.onBuilt(() => {
    if (new URLSearchParams(location.search).get("sites") === "0") return;
    const Kit = window.KaistBuildKit;
    if (!Kit) return;
    setTimeout(() => build(Kit), 900);
  });

  function area(p) { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; } return a / 2; }

  function build(Kit) {
    const { writer, rng, inPoly, rgb } = Kit;
    const W = writer(), J = writer();
    const C = {
      panel: rgb("#e9ece8"), band: rgb("#2f6db5"), foot: rgb("#7d8384"), post: rgb("#9aa1a3"),
      box: rgb("#2c5d8a"), boxTop: rgb("#d9dcd8"), door: rgb("#e7e9e4"), win: rgb("#2a3d4a"),
      steel: rgb("#e0b21f"), weight: rgb("#8c9091"), cab: rgb("#f1f1ec"), pile: rgb("#a7a39a"), rebar: rgb("#7a4a2e"), net: rgb("#3c6e47")
    };
    const sites = [], signs = [], jibs = [], solids = [], marks = [], beacons = [];
    // 크레인이 쉬는 때: 일요일, 7시 전과 18시 뒤, 비나 눈, 33도 넘는 한낮(14~17시)
    const idle = () => { const c = K.clock, w = K.weather, h = c?.hour ?? 12; return c?.calendar?.weekday === 0 || h < 7 || h >= 18 || w?.kind === "rain" || w?.kind === "snow" || ((w?.temp ?? 0) >= 33 && h >= 14 && h < 17); };
    const ground = (x, z) => K.hAt(x, z);
    const onBuilding = (x, z) => !!(K.buildingAt && K.buildingAt(x, z));
    const onDrive = (x, z) => { const r = K.roadAt(x, z); return !!(r && DRIVE.has(r.type)); };

    for (const a of (K.D && K.D.a) || []) {
      if (a.t !== "construction" || !a.p || a.p.length < 3) continue;
      const p = a.p, ar = Math.abs(area(p)), R = rng(p.length * 7919 + Math.round(p[0][0] * 13 + p[0][1] * 7));
      let cx = 0, cz = 0; for (const q of p) { cx += q[0]; cz += q[1]; } cx /= p.length; cz /= p.length;
      // 출입구: 차도에 가장 가까운 변의 가운데.
      let gate = null, gd = Infinity;
      for (let i = 0; i < p.length; i++) {
        const A = p[i], B = p[(i + 1) % p.length], len = Math.hypot(B[0] - A[0], B[1] - A[1]);
        if (len < 9) continue;
        const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2;
        let nx = (B[1] - A[1]) / len, nz = -(B[0] - A[0]) / len;
        if (inPoly(mx + nx, mz + nz, p)) { nx = -nx; nz = -nz; }
        for (let s = 0; s < 40; s += 2) if (onDrive(mx + nx * s, mz + nz * s)) { if (s < gd) { gd = s; gate = { x: mx, z: mz, nx, nz, dx: (B[0] - A[0]) / len, dz: (B[1] - A[1]) / len }; } break; }
      }
      // 울타리 판
      let panels = 0;
      for (let i = 0; i < p.length; i++) {
        const A = p[i], B = p[(i + 1) % p.length], len = Math.hypot(B[0] - A[0], B[1] - A[1]);
        if (len < .5) continue;
        const dx = (B[0] - A[0]) / len, dz = (B[1] - A[1]) / len, yaw = Math.atan2(-dz, dx), n = Math.max(1, Math.round(len / 2)), step = len / n;
        for (let k = 0; k < n; k++) {
          const t = (k + .5) * step, x = A[0] + dx * t, z = A[1] + dz * t;
          if (gate && Math.hypot(x - gate.x, z - gate.z) < 3.5) continue;
          // 건물 안, 차도, 보행로 위는 비운다(길은 열어 둔다).
          if (onBuilding(x, z) || K.roadAt(x, z)) continue;
          const y = ground(x, z) - .05;
          W.at(x, y, z, yaw);
          W.box(0, 0, 0, step - .04, .25, .08, C.foot);
          W.box(0, .25, 0, step - .04, 1.55, .05, C.panel);
          W.box(0, 1.8, 0, step - .04, .4, .05, C.band);
          W.box(step / 2 - .02, 0, 0, .08, 2.3, .1, C.post);
          solids.push({ x, z, yaw, hw: step / 2, hd: .08 });
          // 세 판에 한 번, 바깥 면에 초록 십자 "안전제일"
          if (panels % 3 === 1) { let ox = dz, oz = -dx; if (inPoly(x + ox * .6, z + oz * .6, p)) { ox = -ox; oz = -oz; } marks.push({ x, z, y: y + 1.05, nx: ox, nz: oz }); }
          panels++;
        }
      }
      if (!panels) continue;
      const inside = (x, z, m) => inPoly(x, z, p) && Kit.edgeDist(x, z, p) > m && !onBuilding(x, z);
      // 현장 사무실 컨테이너: 출입구 안쪽.
      if (gate) {
        const ox = gate.x - gate.nx * 6 + gate.dx * 7, oz = gate.z - gate.nz * 6 + gate.dz * 7;
        if (inside(ox, oz, 2)) {
          const yaw = Math.atan2(-gate.dz, gate.dx), y = ground(ox, oz);
          W.at(ox, y, oz, yaw);
          W.box(0, 0, 0, 6, 2.6, 2.4, C.box, C.boxTop);
          solids.push({ x: ox, z: oz, yaw, hw: 3.05, hd: 1.25 });
          W.box(-1.6, .1, 1.21, .9, 2.0, .02, C.door);
          W.box(.9, 1.1, 1.21, 1.6, .9, .02, C.win);
          // 2층으로 하나 더 얹는 일도 흔하다.
          if (R() < .5) W.box(0, 2.6, 0, 6, 2.6, 2.4, C.box, C.boxTop), W.box(.9, 3.7, 1.21, 1.6, .9, .02, C.win), W.box(-1.6, 3.7, 1.21, 1.6, .9, .02, C.win);
        }
        if (a.n) signs.push({ text: a.n.replace(/^KAIST\s*/, ""), gate });
        else signs.push({ text: L("공사 중", "Under construction"), gate });
      }
      // 자재 더미: 비계 파이프 묶음과 철근, 초록 그물 덮인 더미.
      for (let i = 0, put = 0; i < 40 && put < Math.min(8, Math.round(ar / 400)); i++) {
        const x = cx + (R() - .5) * Math.sqrt(ar), z = cz + (R() - .5) * Math.sqrt(ar);
        if (!inside(x, z, 3)) continue;
        const y = ground(x, z), yaw = R() * Math.PI;
        W.at(x, y, z, yaw);
        const kind = R();
        if (kind < .4) { for (let j = 0; j < 3; j++) W.box(0, j * .12, 0, 5, .12, 1.1 - j * .25, C.rebar); }
        else if (kind < .75) W.box(0, 0, 0, 3.2, .9, 2.2, C.net, C.net);
        else W.box(0, 0, 0, 2.4, 1.2, 2.4, C.pile);
        put++;
      }
      // 타워크레인: 넓은 현장(2000m² 이상)에 하나.
      let crane = null;
      if (ar > 2000) {
        for (let i = 0; i < 30 && !crane; i++) {
          const x = cx + (R() - .5) * Math.sqrt(ar) * .5, z = cz + (R() - .5) * Math.sqrt(ar) * .5;
          if (inside(x, z, 6)) crane = [x, z];
        }
      }
      if (crane) {
        const [x, z] = crane, y = ground(x, z), H = 34 + Math.round(R() * 10);
        W.at(x, y, z, 0);
        W.box(0, 0, 0, 4, .8, 4, C.weight);
        solids.push({ x, z, yaw: 0, hw: 2.05, hd: 2.05 });
        // 격자 마스트: 네 기둥과 3m마다 가로대.
        for (const [u, v] of [[-.8, -.8], [.8, -.8], [.8, .8], [-.8, .8]]) W.box(u, .8, v, .16, H, .16, C.steel);
        for (let h = 3.8; h < H; h += 3) { W.box(0, h, -.8, 1.7, .1, .1, C.steel); W.box(0, h, .8, 1.7, .1, .1, C.steel); W.box(-.8, h, 0, .1, .1, 1.7, C.steel); W.box(.8, h, 0, .1, .1, 1.7, C.steel); }
        // 회전부(지브, 균형추, 운전석)는 원점에 만들고 메시를 돌린다.
        J.at(0, 0, 0, 0);
        J.box(0, 0, 0, 2.2, 1.2, 2.2, C.steel);
        J.box(-.9, -1.8, 1.3, 1.6, 1.8, 1.6, C.cab);
        J.box(18, .6, 0, 34, 1.1, 1.1, C.steel);
        J.box(-6, .6, 0, 12, .9, 1.1, C.steel);
        J.box(-10, -.4, 0, 3, 1.8, 2, C.weight);
        J.box(0, 1.2, 0, .5, 6, .5, C.steel);
        // 훅 줄
        J.box(22, -14, 0, .05, 15, .05, C.weight);
        J.box(22, -14.6, 0, .6, .6, .6, C.weight);
        jibs.push({ x, y: y + .8 + H, z, a: R() * Math.PI * 2, s: .025 + R() * .03 });
        beacons.push([x, y + .8 + H + 7.5, z]); // 꼭대기 기둥(1.2m에서 6m) 위
      }
      sites.push({ name: a.n || "", x: cx, z: cz, area: Math.round(ar), panels, crane: !!crane });
    }
    if (!sites.length) return;

    const group = new T.Group(); group.name = "construction-sites";
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, metalness: .1 });
    const geo = (w) => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(w.pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(w.nor, 3)); g.setAttribute("color", new T.Float32BufferAttribute(w.col, 3)); g.computeBoundingSphere(); return g; };
    const body = new T.Mesh(geo(W), mat); body.name = "construction-sites-body";
    if (K.tier === "high") body.castShadow = true;
    group.add(body);
    if (jibs.length) {
      // 지브는 크레인마다 같은 모양이라 InstancedMesh 하나로 돌린다.
      const inst = new T.InstancedMesh(geo(J), mat, jibs.length); inst.name = "construction-sites-jibs";
      const m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1), v = new T.Vector3();
      const pose = () => { jibs.forEach((j, i) => { q.setFromAxisAngle(up, j.a); m.compose(v.set(j.x, j.y, j.z), q, one); inst.setMatrixAt(i, m); }); inst.instanceMatrix.needsUpdate = true; };
      pose(); inst.computeBoundingSphere(); group.add(inst);
      let acc = 0;
      K.onFrame(dt => { acc += dt; if (acc < .1) return; if (idle()) { acc = 0; return; } jibs.forEach(j => { j.a += j.s * acc; }); acc = 0; pose(); });
    }
    if (signs.length || marks.length) group.add(signMesh(signs, marks));
    K.scene.add(group);
    // 걸어서 울타리, 컨테이너, 크레인 받침을 지나가지 못한다(보행 판정에만, campus-props-kit.js).
    if (window.KaistProps && KaistProps.solid) {
      // 물새가 이미 정한 산책길(campus-waterbirds.js)과 겹치는 판은 막지 않는다. 물새가 나중에 생기면 길을 스스로 피한다.
      const near = new Set();
      for (const bird of (K.waterbirds && K.waterbirds.flock) || []) {
        if (bird.swimming || !bird.path || !bird.path.getPointAt) continue;
        for (let i = 0; i <= 200; i++) { const q = bird.path.getPointAt(i / 200); near.add(Math.round(q.x / 3) + ":" + Math.round(q.z / 3)); }
      }
      const clear = b => { for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (near.has((Math.round(b.x / 3) + dx) + ":" + (Math.round(b.z / 3) + dz))) return false; return true; };
      KaistProps.solid(K, near.size ? solids.filter(clear) : solids);
    }
    // 크레인 꼭대기 항공 장애등(roof-beacons.js, 밤에만 깜빡임)
    if (beacons.length) { if (K.roofBeacons && K.roofBeacons.add) K.roofBeacons.add(beacons); else K.pendingBeacons = (K.pendingBeacons || []).concat(beacons); }
    K.constructionSites = { group, sites, idle };
  }

  // 공사 안내판: 출입구 오른쪽 울타리 바깥 면에 붙는 흰 판(위 파란 띠, 공사 이름).
  function signMesh(signs, marks) {
    const S = 1024, CW = 512, CH = 128, VH = 1024, cv = document.createElement("canvas");
    cv.width = S; cv.height = VH; const c = cv.getContext("2d");
    const pos = [], uv = [], nor = [], idx = [];
    signs.slice(0, 8).forEach((s, i) => {
      const x0 = (i % 2) * CW, y0 = Math.floor(i / 2) * CH;
      c.fillStyle = "#f7f7f2"; c.fillRect(x0, y0, CW, CH);
      c.fillStyle = "#2f6db5"; c.fillRect(x0, y0, CW, 34);
      c.fillStyle = "#ffffff"; c.font = '700 22px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif'; c.textBaseline = "middle";
      c.fillText(L("안전 제일, 공사 중", "Safety first, work in progress"), x0 + 14, y0 + 18);
      c.fillStyle = "#1d2a33"; c.font = '800 40px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
      const tw = c.measureText(s.text).width, k = Math.min(1, (CW - 28) / tw);
      c.save(); c.translate(x0 + 14, y0 + 82); c.scale(k, 1); c.fillText(s.text, 0, 0); c.restore();
      const g = s.gate, hw = 2.2, hh = .55, off = .1;
      // 출입구 가장자리에서 4.6m 옆, 울타리 바깥 면.
      const bx = g.x + g.dx * 6 + g.nx * off, bz = g.z + g.dz * 6 + g.nz * off, y = K.hAt(bx, bz) + 1.15;
      const rx = g.nz, rz = -g.nx; // 바깥에서 볼 때 오른쪽
      const base = pos.length / 3;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(bx + rx * u * hw, y + v * hh, bz + rz * u * hw); nor.push(g.nx, 0, g.nz); }
      uv.push(x0 / S, 1 - (y0 + CH) / VH, (x0 + CW) / S, 1 - (y0 + CH) / VH, (x0 + CW) / S, 1 - y0 / VH, x0 / S, 1 - y0 / VH);
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
    // 울타리 판 그림(아래 256x256 칸): 흰 바탕, 초록 십자, 안전제일
    c.fillStyle = "#f7f7f2"; c.fillRect(0, 512, 256, 256);
    c.fillStyle = "#1f8a4c"; c.fillRect(103, 540, 50, 130); c.fillRect(63, 580, 130, 50);
    c.fillStyle = "#1d2a33"; c.font = '900 46px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif'; c.textAlign = "center"; c.textBaseline = "middle";
    { const t = L("안전제일", "SAFETY FIRST"), k = Math.min(1, 236 / c.measureText(t).width); c.save(); c.translate(128, 720); c.scale(k, 1); c.fillText(t, 0, 0); c.restore(); }
    c.textAlign = "start";
    for (const m of marks) {
      const hw = .6, hh = .6, ox = m.x + m.nx * .04, oz = m.z + m.nz * .04, rx = m.nz, rz = -m.nx, base = pos.length / 3;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(ox + rx * u * hw, m.y + v * hh, oz + rz * u * hw); nor.push(m.nx, 0, m.nz); }
      uv.push(0, 1 - 768 / VH, 256 / S, 1 - 768 / VH, 256 / S, 1 - 512 / VH, 0, 1 - 512 / VH);
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeBoundingSphere();
    const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ map, side: T.DoubleSide }));
    m.name = "construction-sites-signs";
    return m;
  }
})();
