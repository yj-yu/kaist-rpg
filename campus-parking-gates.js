/* campus-parking-gates.js: OSM parking_entrance 점(© OpenStreetMap contributors, ODbL, 16곳)의 주차 차단기.
   점에서 가까운 찻길(service 포함)을 찾고, 그 길 가장자리 바로 밖에 기둥 상자, 길을 가로지르는 빨강 흰 줄무늬 막대를 단다.
   막대는 플레이어나 차(K.vehicles.fleet)가 10m 안에 오면 올라가고 떠나면 내려온다.
   기둥은 InstancedMesh 하나(정적), 막대는 InstancedMesh 하나(카메라 150m 안의 것만 매 프레임 각도 갱신). 기둥만 보행 충돌. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !D.poi) return;
  const WAYS = ["service", "residential", "unclassified", "tertiary", "secondary", "living_street"];
  const gates = [];
  for (const p of D.poi) {
    if (p.t !== "parking_entrance") continue;
    const w = P.nearestWay(K, p.c[0], p.c[1], WAYS);
    if (!w || w.d > 15) continue;
    const ux = w.s.ux, uz = w.s.uz;
    // 길과 직각 방향으로 걸어 포장이 끝나는 곳을 찾는다. 양쪽 가운데 기둥 놓을 자리가 있는 쪽
    let best = null;
    for (const side of [1, -1]) {
      const nx = -uz * side, nz = ux * side;
      for (let d = 1; d <= 7; d += .25) {
        const x = w.px + nx * d, z = w.pz + nz * d;
        if (K.roadAt(x, z)) continue;
        const bx = x + nx * .3, bz = z + nz * .3;
        if (!K.buildingAt(bx, bz) && K.waterAt(bx, bz) === null && (!best || d < best.d)) best = { d, x: bx, z: bz, nx, nz };
        break;
      }
    }
    if (best && P.crowded(K, best.x, best.z, .9)) best = null;
    if (!best || gates.some(g => Math.hypot(g.x - best.x, g.z - best.z) < 6)) continue;
    // 로컬 +x가 길 안쪽(막대가 뻗는 쪽)을 보게
    const yaw = Math.atan2(best.nz, -best.nx), span = Math.min(4.2, Math.max(2.6, best.d + 1.4));
    gates.push({ x: best.x, y: P.ground(K, best.x, best.z), z: best.z, yaw, span, lift: 0 });
  }
  if (!gates.length) return;
  const post = P.build(add => {
    P.box(add, .34, 1.0, .34, 0, .5, 0, "#e6b422");
    P.box(add, .36, .08, .36, 0, 1.04, 0, "#2b2d2f");
    for (let i = 0; i < 3; i++) P.box(add, .345, .07, .345, 0, .2 + i * .28, 0, "#2b2d2f");
    P.box(add, .12, .12, .12, .2, .92, 0, "#3a3d40");
  });
  // 막대: 회전 축이 원점, +x로 1m. 인스턴스 x 배율로 길이를 맞춘다.
  const arm = P.build(add => {
    for (let i = 0; i < 8; i++) P.box(add, 1 / 8, .07, .05, (i + .5) / 8, 0, 0, i % 2 ? "#f4f4f2" : "#d23a32");
  });
  const posts = P.near(K, post, gates, { name: "campus-parking-gate-posts", range: 200, lowRange: 120 });
  const armMesh = new T.InstancedMesh(arm, P.material(T), gates.length);
  armMesh.name = "campus-parking-gate-arms"; armMesh.frustumCulled = false; armMesh.count = 0;
  armMesh.castShadow = !low; K.scene.add(armMesh);
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3();
  K.onFrame(dt => {
    const cam = K.camera.position, pl = K.player && K.player.pos, fleet = (K.vehicles && K.vehicles.fleet) || [];
    let n = 0;
    for (const g of gates) {
      if ((g.x - cam.x) ** 2 + (g.z - cam.z) ** 2 > 150 * 150) continue;
      const cx = g.x + Math.cos(g.yaw) * g.span * .5, cz = g.z - Math.sin(g.yaw) * g.span * .5;
      let open = pl && (pl.x - cx) ** 2 + (pl.z - cz) ** 2 < 100;
      if (!open) for (const c of fleet) if (c && Number.isFinite(c.x) && (c.x - cx) ** 2 + (c.z - cz) ** 2 < 100) { open = true; break; }
      const step = (dt || .016) * 1.2;
      g.lift += Math.max(-step, Math.min(step, (open ? 1 : 0) - g.lift));
      // 막대 끝이 위로: 로컬 z축 둘레로 최대 80도
      e.set(0, g.yaw, g.lift * 1.4, "YXZ"); q.setFromEuler(e);
      m.compose(v.set(g.x + Math.cos(g.yaw) * .2, g.y + .92, g.z - Math.sin(g.yaw) * .2), q, s.set(g.span, 1, 1));
      armMesh.setMatrixAt(n++, m);
    }
    armMesh.count = n; armMesh.instanceMatrix.needsUpdate = true;
  });
  if (P.solid) P.solid(K, gates.map(g => ({ x: g.x, z: g.z, yaw: g.yaw, hw: .2, hd: .2 })));
  K.parkingGates = { gates, refill() { posts.refill && posts.refill(); } };
});
