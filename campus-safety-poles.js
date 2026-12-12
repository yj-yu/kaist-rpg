/* campus-safety-poles.js: 캠퍼스 보행로의 방범 CCTV 기둥과 안심 비상벨.
   보행로(footway, pedestrian, path)를 따라 약 170m마다, 길에서 1.4m 옆 빈 땅에 하나. 벤치, 안내 기둥과 8m 이상 띄운다.
   4m 기둥 위 돔 카메라 둘, 1.3m 높이 노란 비상벨 함(빨간 단추), 위쪽 파란 표시등.
   밤(K.liveEnvironment.night)에는 표시등이 천천히 깜빡인다(MeshBasic 인스턴스 하나, 실제 광원 없음).
   자리는 지어낸 것. 그리기 호출: 낮 1번, 밤 2번(KaistProps.near). 기둥은 보행 충돌. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, low = K.tier === "low";
  if (!P || !K.D) return;
  const taken = [];
  for (const b of (K.streetFurniture && K.streetFurniture.list.benches) || []) taken.push([b.x, b.z]);
  for (const p of (K.signposts && K.signposts.posts) || []) taken.push([p.x, p.z]);
  const clear = (x, z) => !taken.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 64);
  const ok = (x, z) => P.onCampus(K, x, z) && P.free(K, x, z) && !K.roadAt(x, z);
  const poles = [];
  const STEP = 170;
  let walked = STEP * .4;
  for (const s of P.segments(K, ["footway", "pedestrian", "path"])) {
    walked += s.L;
    while (walked >= STEP) {
      walked -= STEP;
      const t = Math.max(0, s.L - walked) / s.L, px = s.ax + (s.bx - s.ax) * t, pz = s.az + (s.bz - s.az) * t;
      for (const side of [-1, 1]) {
        const nx = -s.uz * side, nz = s.ux * side;
        let at = null;
        for (let d = 1.4; d <= 3.4 && !at; d += .4) { const x = px + nx * d, z = pz + nz * d; if (ok(x, z) && clear(x, z) && !P.crowded(K, x, z, 1.2)) at = [x, z]; }
        if (!at) continue;
        poles.push({ x: at[0], y: P.ground(K, at[0], at[1]), z: at[1], yaw: Math.atan2(-nx, -nz) });
        taken.push(at);
        break;
      }
    }
  }
  if (!poles.length) return;
  const seg = low ? 6 : 8;
  const geo = P.build(add => {
    add(new T.CylinderGeometry(.06, .08, 4.2, seg).translate(0, 2.1, 0), "#8e979c");
    P.box(add, .9, .06, .06, 0, 4.05, 0, "#8e979c");
    for (const sx of [-.42, .42]) {
      add(new T.CylinderGeometry(.09, .09, .1, seg).translate(sx, 3.97, 0), "#e9ecee");
      add(new T.SphereGeometry(.09, seg, 4, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(sx, 3.92, 0), "#2a2f33");
    }
    P.box(add, .34, .46, .14, 0, 1.3, .1, "#f0c330");
    add(new T.CylinderGeometry(.06, .06, .03, seg).rotateX(Math.PI / 2).translate(0, 1.27, .18), "#d43a32");
    P.box(add, .26, .06, .02, 0, 1.47, .175, "#2a2f33");
    P.box(add, .14, .14, .14, 0, 2.9, .05, "#1f4fa8");
  });
  const near = P.near(K, geo, poles, { name: "campus-safety-poles", range: 170, lowRange: 100 });
  // 밤 표시등
  const lampGeo = new T.BoxGeometry(.16, .16, .16).translate(0, 2.9, .05);
  const lampMat = new T.MeshBasicMaterial({ color: "#4f8dff", transparent: true, opacity: 1, toneMapped: false });
  const lamps = P.near(K, lampGeo, poles, { name: "campus-safety-lamps", range: 170, lowRange: 100, material: lampMat, shadow: false });
  let t = 0;
  K.onFrame(dt => {
    const night = !!(K.liveEnvironment && K.liveEnvironment.night);
    lamps.mesh.visible = night;
    if (night) { t += dt || .016; lampMat.opacity = .45 + .55 * (Math.sin(t * 2.2) * .5 + .5); }
  });
  if (P.solid) P.solid(K, poles.map(p => ({ x: p.x, z: p.z, yaw: p.yaw, hw: .12, hd: .12 })));
  K.safetyPoles = { poles, refill() { near.refill(); lamps.refill(); } };
});
