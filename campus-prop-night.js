/* campus-prop-night.js: 밤에 불이 들어오는 소품.
   - 자판기(campus-cafe-terraces.js): 진열창과 상품 칸이 밝게 빛나고, 앞 바닥에 옅은 불빛.
   - 버스 쉼터(campus-bus-shelters.js): 지붕 아래 등줄과 옆벽 노선 안내판 뒷불.
   K.liveEnvironment.night 가 참일 때만 보인다. 빛을 받지 않는 MeshBasicMaterial이라 실제 광원은 늘지 않는다.
   그리기 호출은 밤에만 2번(빛나는 면, 바닥 불빛). 카메라 주변만 채운다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps;
  if (!P) return;
  let sets = null;
  function build() {
    const machines = (K.cafeTerraces && K.cafeTerraces.list.machines) || [];
    const shelters = (K.busShelters && K.busShelters.sites) || [];
    if (!K.busShelters && performance.now() < 20000) return null; // 쉼터는 첫 프레임에 생긴다
    const items = [];
    for (const m of machines) items.push({ x: m.x, y: m.y, z: m.z, yaw: m.yaw, kind: 0 });
    for (const s of shelters) items.push({ x: s.x, y: s.y, z: s.z, yaw: s.yaw, kind: 1 });
    const vend = items.filter(i => i.kind === 0), shel = items.filter(i => i.kind === 1);
    // 자판기 앞 빛나는 진열창(자판기 기준 좌표, 앞이 +z)
    const vendGlow = P.build(add => {
      add(new T.PlaneGeometry(.6, .93).translate(-.08, 1.25, .377), "#fff6dc");
      add(new T.PlaneGeometry(.08, .68).translate(.33, 1.2, .377), "#bfe3ff");
      add(new T.PlaneGeometry(.86, .05).translate(0, 1.78, .363), "#ffffff");
    });
    // 쉼터 지붕 아래 등줄(아래를 향함)과 안내판 뒷불(옆벽 바깥쪽)
    const shelterGlow = P.build(add => {
      add(new T.PlaneGeometry(3.2, .12).rotateX(Math.PI / 2).translate(0, 2.5, .1), "#fff1d0");
      add(new T.PlaneGeometry(.46, .72).rotateY(Math.PI / 2).translate(1.78, 1.45, -.1), "#e9fbff");
      add(new T.PlaneGeometry(.46, .72).rotateY(-Math.PI / 2).translate(1.71, 1.45, -.1), "#e9fbff");
    });
    const glowMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: T.DoubleSide });
    // 바닥 불빛: 부드러운 원형 그림을 가산 혼합
    const cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const g = cv.getContext("2d"), grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,240,205,.55)"); grad.addColorStop(1, "rgba(255,240,205,0)");
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    const poolMat = new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const poolGeo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const pools = [];
    for (const m of vend) {
      const x = m.x + Math.sin(m.yaw) * .9, z = m.z + Math.cos(m.yaw) * .9;
      pools.push({ x, y: P.ground(K, x, z) + .04, z, yaw: m.yaw, scale: 2.4 });
    }
    for (const s of shel) pools.push({ x: s.x, y: s.y + .04, z: s.z, yaw: s.yaw, scale: 4.2 });
    const out = [];
    if (vend.length) out.push(P.near(K, vendGlow, vend, { name: "campus-vending-glow", material: glowMat, shadow: false, range: 220, lowRange: 130 }));
    if (shel.length) out.push(P.near(K, shelterGlow, shel, { name: "campus-shelter-glow", material: glowMat, shadow: false, range: 260, lowRange: 150 }));
    if (pools.length) out.push(P.near(K, poolGeo, pools, { name: "campus-prop-light-pools", material: poolMat, shadow: false, range: 160, lowRange: 90 }));
    for (const s of out) { s.mesh.castShadow = s.mesh.receiveShadow = false; s.mesh.visible = false; s.refill(); }
    return out;
  }
  let lastNight = null;
  K.onFrame(() => {
    if (!sets) { sets = build(); if (!sets) return; }
    const night = K.liveEnvironment?.night === true;
    if (night === lastNight) return;
    lastNight = night;
    for (const s of sets) s.mesh.visible = night;
  });
  K.propNight = { get sets() { return sets; } };
});
