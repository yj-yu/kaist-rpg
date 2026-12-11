/* campus-downspouts.js: 교내 건물 바깥 모서리와 긴 벽을 따라 내려오는 빗물 홈통(선홈통)과 밑동 받침.
   자리: K.buildings 가운데 교내 건물(b.in)의 테두리. 바깥으로 튀어나온 모서리마다 하나, 25m 넘는 벽은 약 18m마다 하나 더.
   높이는 건물 바닥(y0)에서 옥상(top) 조금 아래까지. 색은 벽돌 건물(hs가 brick)이면 진회색, 아니면 밝은 회색. 위치는 지어낸 규칙.
   높이 1짜리 관을 세로로 늘린 InstancedMesh 하나(그리기 호출 1번, 카메라 170m 안만, 휴대폰 90m). 충돌 없음. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, low = K.tier === "low";
  if (!P || !K.buildings) return;
  const R = .055, OFF = .14, SEG = low ? 5 : 6;
  const items = [];
  {
    for (const B of K.buildings) {
      const b = B.b;
      if (!b || !b.in || !b.p || b.p.length < 3 || !Number.isFinite(B.y0) || !Number.isFinite(B.top)) continue;
      const h = B.top - B.y0;
      if (h < 4) continue;
      const col = /brick/.test(b.hs || "") ? "#5d6266" : "#c3c7ca";
      const pts = b.p, m = pts.length;
      const pipe = (x, z) => {
        if (K.roadAt(x, z) && K.roadAt(x, z).type !== "footway") return;
        items.push({ x, z, y: B.y0 + .05, h: h - .3, c: col });
      };
      for (let i = 0; i < m; i++) {
        const a = pts[(i + m - 1) % m], c = pts[i], d = pts[(i + 1) % m];
        const l1 = Math.hypot(c[0] - a[0], c[1] - a[1]), l2 = Math.hypot(d[0] - c[0], d[1] - c[1]);
        if (l1 < 3 || l2 < 3) continue;
        // 두 벽의 바깥 방향 가운데로 OFF만큼 나간 점이 건물 밖이면 바깥 모서리
        const u1x = (c[0] - a[0]) / l1, u1z = (c[1] - a[1]) / l1, u2x = (d[0] - c[0]) / l2, u2z = (d[1] - c[1]) / l2;
        let bx = u1x - u2x, bz = u1z - u2z; const bl = Math.hypot(bx, bz);
        if (bl < .3) continue; // 거의 곧은 꺾임은 건너뜀
        bx /= bl; bz /= bl;
        for (const s of [1, -1]) {
          const x = c[0] + bx * OFF * s * 1.4, z = c[1] + bz * OFF * s * 1.4;
          if (!P.inside(pts, x, z) && P.inside(pts, c[0] - bx * s * .5, c[1] - bz * s * .5)) { pipe(x, z); break; }
        }
        // 긴 벽 가운데 홈통
        if (!low && l2 > 25) {
          let nx = -u2z, nz = u2x;
          const mx = (c[0] + d[0]) / 2, mz = (c[1] + d[1]) / 2;
          if (P.inside(pts, mx + nx * .5, mz + nz * .5)) { nx = -nx; nz = -nz; }
          const k = Math.floor(l2 / 18);
          for (let j = 1; j <= k; j++) {
            const t = l2 * j / (k + 1), x = c[0] + u2x * t + nx * OFF, z = c[1] + u2z * t + nz * OFF;
            if (!P.inside(pts, x, z)) pipe(x, z);
          }
        }
      }
    }
  }
  if (!items.length) return;
  // 높이 1짜리 관(밑동 받침, 꼭대기 깔때기 포함)을 건물 높이만큼 세로로 늘린 인스턴스. 받침과 깔때기는 늘어나도 티가 덜 나게 얇게.
  const geo = P.build(add => {
    add(new T.CylinderGeometry(R, R, 1, SEG, 1, true).translate(0, .5, 0), "#ffffff");
    add(new T.CylinderGeometry(R * 1.6, R * 1.6, .012, SEG).translate(0, .006, 0), "#ffffff");
    add(new T.CylinderGeometry(R * 1.9, R, .01, SEG).translate(0, .995, 0), "#ffffff");
  });
  const mesh = new T.InstancedMesh(geo, P.tintMaterial(T), items.length);
  mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(items.length * 3), 3);
  mesh.name = "campus-downspouts"; mesh.frustumCulled = false; mesh.count = 0; mesh.receiveShadow = true; K.scene.add(mesh);
  const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3();
  for (const i of items) { i.m = M.compose(V.set(i.x, i.y, i.z), Q, S.set(1, i.h, 1)).clone(); i.col = new T.Color(i.c); }
  const RANGE = low ? 90 : 170;
  let wait = 0, last = null;
  K.onFrame(dt => {
    wait -= dt || .016; if (wait > 0) return; wait = .5;
    const p = K.camera.position;
    if (last && (p.x - last.x) ** 2 + (p.z - last.z) ** 2 < 64) return;
    last = { x: p.x, z: p.z };
    let k = 0;
    for (const i of items) if ((i.x - p.x) ** 2 + (i.z - p.z) ** 2 < RANGE * RANGE) { mesh.setMatrixAt(k, i.m); mesh.setColorAt(k, i.col); k++; }
    mesh.count = k; mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
  });
  K.downspouts = { count: items.length, mesh };
});
