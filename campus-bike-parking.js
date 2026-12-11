/* campus-bike-parking.js: 캠퍼스 자전거 거치대와 세워 둔 자전거.
   자리는 campus.json에 이미 있는 OpenStreetMap 자료를 그대로 쓴다(© OpenStreetMap contributors, ODbL).
     - amenity=bicycle_parking 면(a, t="bicycle_parking"): 긴 축을 따라 거치대 줄을 깐다.
     - amenity=bicycle_parking 점(poi): 가까운 길 방향으로 짧은 거치대 하나.
   관악 RPG bike-rack.js처럼 실제 주차 지점을 쓰되, KRPG API로 새로 썼다.
   그리기 호출은 3번(거치대, 가까운 자전거, 먼 자전거 InstancedMesh). 전체 자리는 배열로 들고 있다가
   카메라 주변 것만 0.4초마다 인스턴스에 채워 넣는다(휴대폰 110m, 그 밖 190m).
   자전거 몸체는 흰 정점색, 바퀴와 안장은 검은 정점색이라 인스턴스 색이 몸체에만 묻는다.
   기숙사 옆 거치대는 밤에, 강의동 옆은 낮에 차고, 반대 시간엔 절반쯤 빈다(게임 시각 기준, 지어낸 비율).
   장식이라 충돌은 넣지 않는다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, D = K.D, low = K.tier === "low";
  if (!D || !D.campus || !D.campus[0]) return;
  const RANGE = low ? 110 : 190, NEAR = low ? 40 : 65, SLOT = .62, FILL = low ? .45 : .68;
  const ring = D.campus[0];
  function inside(poly, x, z) {
    let hit = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, zi] = poly[i], [xj, zj] = poly[j];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) hit = !hit;
    }
    return hit;
  }
  // 자리마다 같은 결과가 나오게 좌표로 씨앗을 만든다.
  let seed = 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const reseed = (x, z) => { seed = (Math.abs(Math.floor(x * 73 + z * 191)) % 2147483646) + 1; };
  const free = (x, z) => !K.buildingAt(x, z) && K.waterAt(x, z) === null;
  const ground = (x, z) => {
    const r = K.roadAt && K.roadAt(x, z);
    return r && Number.isFinite(r.surfaceY) ? Math.max(r.surfaceY, K.hAt(x, z)) : K.hAt(x, z);
  };

  const racks = [], bikes = [];
  const COLORS = ["#2b2f33", "#e8e6e0", "#b3262a", "#1f4f8f", "#3c6e47", "#9aa3a8", "#d9a21b", "#5a3d78", "#e46f8e", "#264653", "#7f4f24", "#111111"];
  // 거치대 한 줄: 중심(cx,cz), 방향 yaw(줄이 놓이는 축), 칸 수 n. 자전거는 줄과 직각으로 선다.
  function row(cx, cz, yaw, n, fill) {
    const ax = Math.cos(yaw), az = -Math.sin(yaw);
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * SLOT, x = cx + ax * o, z = cz + az * o;
      if (!free(x, z)) continue;
      const y = ground(x, z);
      racks.push({ x, y, z, yaw });
      if (rnd() < fill) {
        const flip = rnd() < .5 ? Math.PI : 0;
        bikes.push({ x: x + (rnd() - .5) * .06, y, z: z + (rnd() - .5) * .06, yaw: yaw + Math.PI / 2 + flip + (rnd() - .5) * .16,
          lean: (rnd() - .5) * .07, color: COLORS[Math.floor(rnd() * COLORS.length)] });
      }
    }
  }
  // 면: 주성분 축으로 긴 방향을 잡고, 2.2m 간격 줄로 채운다(자전거 길이 1.7m + 통로).
  for (const a of D.a) {
    if (a.t !== "bicycle_parking" || !a.p || a.p.length < 3) continue;
    let cx = 0, cz = 0;
    for (const [x, z] of a.p) { cx += x; cz += z; }
    cx /= a.p.length; cz /= a.p.length;
    if (!inside(ring, cx, cz)) continue;
    let sxx = 0, szz = 0, sxz = 0;
    for (const [x, z] of a.p) { const dx = x - cx, dz = z - cz; sxx += dx * dx; szz += dz * dz; sxz += dx * dz; }
    const ang = .5 * Math.atan2(2 * sxz, sxx - szz), ux = Math.cos(ang), uz = Math.sin(ang);
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const [x, z] of a.p) {
      const dx = x - cx, dz = z - cz, u = dx * ux + dz * uz, v = -dx * uz + dz * ux;
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
    }
    const len = u1 - u0, wid = v1 - v0;
    if (len < 1.2) continue;
    reseed(cx, cz);
    const rows = Math.max(1, Math.min(6, Math.floor((wid + .4) / 2.2)));
    const n = Math.min(40, Math.floor((len - .4) / SLOT));
    const fill = FILL * (.7 + rnd() * .5);
    for (let r = 0; r < rows; r++) {
      const v = v0 + (wid / rows) * (r + .5), uc = (u0 + u1) / 2;
      const x = cx + ux * uc - uz * v, z = cz + uz * uc + ux * v;
      // 게임 yaw는 x=cos, z=-sin 이므로 축 각도의 부호를 뒤집는다.
      if (inside(a.p, x, z) || rows === 1) row(x, z, -ang, n, fill);
    }
  }
  // 점: 가장 가까운 길 조각과 나란히 6칸.
  const ways = D.r.filter(r => r.p && r.p.length > 1 && r.t !== "waterway");
  function along(x, z) {
    let best = Infinity, yaw = 0;
    for (const r of ways) for (let i = 1; i < r.p.length; i++) {
      const [ax, az] = r.p[i - 1], [bx, bz] = r.p[i], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz;
      if (!L) continue;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)), px = ax + dx * t - x, pz = az + dz * t - z, d = px * px + pz * pz;
      if (d < best) { best = d; yaw = Math.atan2(-dz, dx); }
    }
    return best < 30 * 30 ? yaw : 0;
  }
  for (const p of D.poi || []) {
    if (p.t !== "bicycle_parking" || !p.c || !inside(ring, p.c[0], p.c[1])) continue;
    reseed(p.c[0], p.c[1]);
    row(p.c[0], p.c[1], along(p.c[0], p.c[1]), low ? 5 : 7, FILL);
  }
  if (!racks.length) return;

  // 모양 하나씩: 정점색으로 칠한 조각을 합친다. 기준은 바닥 가운데, 자전거 앞은 +x.
  function build(fn) {
    const pos = [], nor = [], col = [], c = new T.Color();
    fn((g, color) => {
      const n = g.index ? g.toNonIndexed() : g;
      pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array);
      c.set(color); for (let i = 0; i < n.attributes.position.count; i++) col.push(c.r, c.g, c.b);
      if (n !== g) n.dispose(); g.dispose();
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    return g;
  }
  const UP = new T.Vector3(0, 1, 0);
  function bar(add, a, b, r, color, seg = 6) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), axis = B.clone().sub(A), g = new T.CylinderGeometry(r, r, axis.length(), seg, 1, true);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, axis.normalize()));
    A.lerp(B, .5); add(g.translate(A.x, A.y, A.z), color);
  }
  // 거치대 한 칸: 땅에 닿는 낮은 받침 두 줄과 바퀴를 끼우는 반원 고리. 줄 방향이 x.
  const rackGeo = build(add => {
    const steel = "#9aa1a6", dark = "#6b7176";
    bar(add, [-SLOT / 2, .05, -.32], [SLOT / 2, .05, -.32], .022, dark, 5);
    bar(add, [-SLOT / 2, .05, .32], [SLOT / 2, .05, .32], .022, dark, 5);
    bar(add, [0, .05, -.32], [0, .05, .32], .018, dark, 5);
    const hoop = new T.TorusGeometry(.2, .014, 4, low ? 6 : 10, Math.PI);
    hoop.rotateY(Math.PI / 2); add(hoop.translate(0, .05, -.06), steel);
  });
  // 자전거: 몸체(흰색이라 인스턴스 색을 받음), 바퀴, 안장, 손잡이.
  const bikeGeo = build(add => {
    const W = .33, wseg = low ? 10 : 14, tire = "#1c1c1c", hub = "#2a2a2a", frame = "#ffffff";
    for (const x of [-.53, .53]) {
      add(new T.TorusGeometry(W, .025, low ? 3 : 4, wseg).translate(x, W, 0), tire);
      bar(add, [x, W, -.03], [x, W, .03], .03, hub, 5);
    }
    const BB = [-.04, .3, 0], ST = [-.17, .82, 0], HT = [.38, .86, 0], HB = [.43, .62, 0];
    bar(add, BB, ST, .02, frame); bar(add, ST, HT, .019, frame); bar(add, BB, HB, .022, frame); bar(add, HT, HB, .022, frame);
    bar(add, BB, [-.53, W, 0], .014, frame); bar(add, ST, [-.53, W, 0], .013, frame);
    bar(add, HB, [.53, W, 0], .016, frame);
    bar(add, ST, [-.2, .92, 0], .013, "#3a3a3a");
    add(new T.BoxGeometry(.24, .05, .13).translate(-.22, .95, 0), "#1f1f1f");
    bar(add, HT, [.36, .99, 0], .014, "#3a3a3a");
    bar(add, [.36, .99, -.26], [.36, .99, .26], .013, "#3a3a3a");
    bar(add, [-.06, .3, 0], [-.06, .3, .12], .012, "#3a3a3a", 4);
    // 장바구니(대학 자전거에 흔한 앞 바구니)
    add(new T.BoxGeometry(.24, .17, .3).translate(.55, .98, 0), "#4a4a4a");
  });
  // 몸체(순백)만 인스턴스 색을 받게 소품 공용 재질을 쓴다.
  const mat = window.KaistProps ? KaistProps.tintMaterial(T) : new T.MeshLambertMaterial({ vertexColors: true });
  const rackMesh = new T.InstancedMesh(rackGeo, mat, racks.length);
  // 먼 자전거(NEAR 밖)는 판 바퀴와 상자 몸체로 만든 싼 모양(약 90 삼각형)
  const farGeo = build(add => {
    for (const x of [-.53, .53]) add(new T.CylinderGeometry(.33, .33, .04, 7).rotateX(Math.PI / 2).translate(x, .33, 0), "#1c1c1c");
    bar(add, [-.04, .3, 0], [-.17, .82, 0], .03, "#ffffff", 3); bar(add, [-.17, .82, 0], [.38, .86, 0], .03, "#ffffff", 3);
    bar(add, [-.04, .3, 0], [.43, .62, 0], .03, "#ffffff", 3); bar(add, [.38, .86, 0], [.53, .33, 0], .03, "#ffffff", 3);
    add(new T.BoxGeometry(.24, .17, .3).translate(.55, .98, 0), "#4a4a4a");
  });
  const bikeMesh = new T.InstancedMesh(bikeGeo, mat, Math.max(1, bikes.length));
  const farMesh = new T.InstancedMesh(farGeo, mat, Math.max(1, bikes.length));
  for (const m of [bikeMesh, farMesh]) m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(Math.max(1, bikes.length) * 3), 3);
  for (const m of [rackMesh, bikeMesh, farMesh]) {
    m.name = "campus-bike-parking"; m.frustumCulled = false; m.count = 0;
    m.castShadow = !low; m.receiveShadow = true; K.scene.add(m);
  }
  const mtx = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1), at = new T.Vector3(), tint = new T.Color();
  // 시간대별 빈자리: 가까운 교내 건물이 기숙사면 밤에 차고 낮에 빈다, 그 밖(강의동, 연구동)은 낮에 차고 밤에 빈다.
  const inBld = K.buildings.filter(B => B.b.in);
  for (const b of bikes) {
    let best = null, bd = 90 * 90;
    for (const B of inBld) { const d = (B.c[0] - b.x) ** 2 + (B.c[1] - b.z) ** 2; if (d < bd) { bd = d; best = B; } }
    b.dorm = !!best && best.b.k === "dorm"; b.roll = rnd(); // 시간대별 빈자리 주사위(0~1, 낮을수록 늘 차 있음)
  }
  const occupancy = (dorm, h) => {
    const day = h >= 9.5 && h < 18, night = h >= 21 || h < 7.5;
    return dorm ? (night ? 1 : day ? .5 : .75) : (day ? 1 : night ? .4 : .7);
  };
  let occ = { d: 1, o: 1 };
  for (const b of bikes) { b.m = new T.Matrix4().compose(at.set(b.x, b.y, b.z), q.setFromEuler(e.set(b.lean, b.yaw, 0, "YXZ")), one); b.c = new T.Color(b.color); }
  for (const r of racks) r.m = new T.Matrix4().compose(at.set(r.x, r.y, r.z), q.setFromEuler(e.set(0, r.yaw, 0)), one);

  let last = null, wait = 0;
  function refill() {
    const p = K.camera.position, R2 = RANGE * RANGE;
    let n = 0;
    for (const r of racks) { const dx = r.x - p.x, dz = r.z - p.z; if (dx * dx + dz * dz < R2) rackMesh.setMatrixAt(n++, r.m); }
    rackMesh.count = n; rackMesh.instanceMatrix.needsUpdate = true;
    n = 0;
    let f = 0;
    const N2 = NEAR * NEAR;
    for (const b of bikes) {
      if (b.roll >= (b.dorm ? occ.d : occ.o)) continue;
      const dx = b.x - p.x, dz = b.z - p.z, d = dx * dx + dz * dz;
      if (d < N2) { bikeMesh.setMatrixAt(n, b.m); bikeMesh.setColorAt(n, b.c); n++; }
      else if (d < R2) { farMesh.setMatrixAt(f, b.m); farMesh.setColorAt(f, b.c); f++; }
    }
    for (const [m, c] of [[bikeMesh, n], [farMesh, f]]) { m.count = c; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  }
  K.onFrame(dt => {
    wait -= dt || .016;
    if (wait > 0) return;
    wait = .4;
    const h = K.clock ? K.clock.hour : 12, nd = occupancy(true, h), no = occupancy(false, h);
    if (nd !== occ.d || no !== occ.o) { occ = { d: nd, o: no }; last = null; }
    const p = K.camera.position;
    if (last && (p.x - last.x) ** 2 + (p.z - last.z) ** 2 < 64) return;
    last = { x: p.x, z: p.z }; refill();
  });
  K.bikeParking = { racks: racks.length, bikes: bikes.length, refill };
});
