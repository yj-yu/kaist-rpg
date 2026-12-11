/* campus-festival-dressing.js: 축제 기간에 축제 자리(campus-festival.js의 K.festival.site())를 꾸미는 소품.
   - 천막 부스 두세 개: 흰 지붕과 축제 색 차양, 안에 긴 탁자. 축제 자리를 둘러 건물 반대쪽 빈 땅에 세운다.
   - 깃발 줄: 축제 자리 둘레 기둥 다섯 개 사이에 처진 줄과 삼각 깃발.
   - 축제마다 덧붙이는 것: 눈사람 축제(snow)에는 눈사람 셋, 기말 간식 나눔(exam)과 여름 수박(summer)에는 탁자 위 상자와 수박.
   축제가 바뀌거나 끝나면 치운다(2초마다 확인). 메시 하나로 합쳐 그리기 호출 1번. 장식이라 충돌은 넣지 않는다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, low = K.tier === "low";
  if (!P) return;
  const COLORS = {
    newyear: ["#d8343c", "#f2c230"], founding: ["#c8402d", "#f4d6a0"], welcome: ["#2f7fd0", "#f2c230"], petal: ["#f39ab8", "#ffffff"],
    spring: ["#7b4ba0", "#f2c230"], summer: ["#2f9b55", "#e0453a"], fall: ["#e07b25", "#3a4d9a"], leaf: ["#c9452c", "#f08a24"],
    exam: ["#004191", "#f2c230"], snow: ["#2f7fd0", "#e8f2fb"]
  };
  const FLAGS = ["#d8343c", "#f2c230", "#2f9b55", "#2f7fd0", "#7b4ba0", "#f08a24"];
  let mesh = null, cur = null;
  function clear() { if (mesh) { K.scene.remove(mesh); mesh.geometry.dispose(); mesh = null; } }
  function build(id, site) {
    const [main, accent] = COLORS[id] || ["#004191", "#f2c230"];
    const rnd = P.rng(site.x, site.z), ok = (x, z) => P.free(K, x, z) && !K.roadAt(x, z) || (K.roadAt(x, z) && ["footway", "pedestrian"].includes(K.roadAt(x, z).type));
    // 카페 파라솔 탁자, 벤치와 겹치지 않게
    const others = [...((K.cafeTerraces && K.cafeTerraces.list.tables) || []), ...((K.streetFurniture && K.streetFurniture.list.benches) || [])];
    const roomy = (x, z) => others.every(o => (o.x - x) ** 2 + (o.z - z) ** 2 > 3.2 * 3.2);
    const B = site.B;
    let ax = 1, az = 0;
    if (B && B.c) { ax = site.x - B.c[0]; az = site.z - B.c[1]; const L = Math.hypot(ax, az) || 1; ax /= L; az /= L; }
    const base = Math.atan2(az, ax), m = new T.Matrix4(), parts = [];
    const geo = P.build(add => {
      const put = (g, color, x, y, z, yaw = 0) => { m.makeRotationY(yaw).setPosition(x, y, z); add(g.applyMatrix4(m), color); };
      // 천막: 축제 자리에서 건물 반대쪽으로 부채꼴
      const tents = [];
      for (const da of [-.9, 0, .9, -1.6, 1.6]) {
        if (tents.length >= 3) break;
        const a = base + da, x = site.x + Math.cos(a) * 7, z = site.z + Math.sin(a) * 7;
        if (!roomy(x, z) || ![[0, 0], [1.4, 1.4], [-1.4, 1.4], [1.4, -1.4], [-1.4, -1.4]].every(([u, v]) => ok(x + u, z + v))) continue;
        const yaw = Math.atan2(site.x - x, site.z - z), y = P.ground(K, x, z);
        tents.push({ x, y, z, yaw });
        for (const [u, v] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) put(new T.CylinderGeometry(.035, .035, 2.3, 5).translate(u, 1.15, v), "#c9ccce", x, y, z, yaw);
        put(new T.ConeGeometry(2.15, .9, 4, 1, true).rotateY(Math.PI / 4).translate(0, 2.75, 0), "#f7f7f4", x, y, z, yaw);
        put(new T.ConeGeometry(2.15, .9, 4, 1, true).rotateY(Math.PI / 4).rotateX(Math.PI).translate(0, 2.74, 0), "#f7f7f4", x, y, z, yaw);
        for (let i = 0; i < 4; i++) put(new T.BoxGeometry(2.86, .3, .02).translate(0, 2.15, 1.43).rotateY(i * Math.PI / 2), i % 2 ? accent : main, x, y, z, yaw);
        put(new T.BoxGeometry(2.2, .05, .7).translate(0, .76, .6), "#e9e4d8", x, y, z, yaw);
        put(new T.BoxGeometry(2.24, .7, .02).translate(0, .38, .95), main, x, y, z, yaw);
        // 탁자 위 축제 물건
        if (id === "exam") for (let i = 0; i < 4; i++) put(new T.BoxGeometry(.24, .14, .18).translate(-.75 + i * .5, .86, .6), ["#f4f0e4", "#e8c49a", "#c8d8a8", "#f0b8a0"][i], x, y, z, yaw);
        if (id === "summer") for (let i = 0; i < 3; i++) { put(new T.SphereGeometry(.17, 10, 6).scale(1, .9, 1).translate(-.6 + i * .6, .93, .6), "#2f7a3a", x, y, z, yaw); }
      }
      // 깃발 줄: 둘레 기둥 다섯 개
      const poles = [];
      for (let i = 0; i < 5; i++) {
        const a = base + Math.PI + (i - 2) * .55, x = site.x + Math.cos(a) * 11, z = site.z + Math.sin(a) * 11;
        if (ok(x, z)) poles.push([x, P.ground(K, x, z), z]);
      }
      for (const [x, y, z] of poles) put(new T.CylinderGeometry(.05, .06, 3.6, 6).translate(0, 1.8, 0), "#8a8f98", x, y, z);
      for (let i = 1; i < poles.length; i++) {
        const [x0, y0, z0] = poles[i - 1], [x1, y1, z1] = poles[i], n = Math.max(4, Math.round(Math.hypot(x1 - x0, z1 - z0) / .55));
        const yaw = Math.atan2(z0 - z1, x1 - x0);
        for (let k = 0; k <= n; k++) {
          const t = k / n, sag = Math.sin(t * Math.PI) * .7, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t + 3.5 - sag;
          if (k < n) {
            const t2 = (k + 1) / n, y2 = y0 + (y1 - y0) * t2 + 3.5 - Math.sin(t2 * Math.PI) * .7;
            P.bar(add, [x, y, z], [x0 + (x1 - x0) * t2, y2, z0 + (z1 - z0) * t2], .008, "#ececec", 3);
          }
          if (k > 0 && k < n) {
            const tri = new T.BufferGeometry();
            tri.setAttribute("position", new T.Float32BufferAttribute([-.17, 0, 0, .17, 0, 0, 0, -.38, 0, .17, 0, 0, -.17, 0, 0, 0, -.38, 0], 3));
            tri.computeVertexNormals();
            put(tri, FLAGS[(k + i) % FLAGS.length], x, y, z, yaw);
          }
        }
      }
      // 눈사람 축제에는 눈사람 셋
      if (id === "snow") for (let i = 0; i < 3; i++) {
        const a = base + (i - 1) * .7, x = site.x + Math.cos(a) * 4, z = site.z + Math.sin(a) * 4;
        if (!ok(x, z)) continue;
        const y = P.ground(K, x, z), s = .8 + rnd() * .4, yaw = Math.atan2(site.x - x, site.z - z);
        put(new T.SphereGeometry(.45 * s, 12, 8).translate(0, .4 * s, 0), "#f6f8fb", x, y, z, yaw);
        put(new T.SphereGeometry(.32 * s, 12, 8).translate(0, 1.0 * s, 0), "#f6f8fb", x, y, z, yaw);
        put(new T.SphereGeometry(.22 * s, 10, 6).translate(0, 1.45 * s, 0), "#f6f8fb", x, y, z, yaw);
        put(new T.ConeGeometry(.04 * s, .2 * s, 6).rotateX(Math.PI / 2).translate(0, 1.45 * s, .27 * s), "#f08a24", x, y, z, yaw);
        put(new T.CylinderGeometry(.24 * s, .24 * s, .05 * s, 10).translate(0, 1.62 * s, 0), main, x, y, z, yaw);
        put(new T.TorusGeometry(.23 * s, .05 * s, 4, 10).rotateX(Math.PI / 2).translate(0, 1.27 * s, 0), main, x, y, z, yaw);
      }
      parts.push(tents.length, poles.length);
    });
    mesh = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
    mesh.name = "campus-festival-dressing"; mesh.castShadow = !low; mesh.receiveShadow = true;
    K.scene.add(mesh);
    return { tents: parts[0], poles: parts[1] };
  }
  let acc = 2, info = null;
  K.onFrame(dt => {
    if ((acc += dt) < 2) return;
    acc = 0;
    const F = K.festival, id = F && F.active && F.active(), site = id && F.site && F.site();
    const key = id && site ? id + ":" + Math.round(site.x) + ":" + Math.round(site.z) : null;
    if (key === cur) return;
    cur = key; clear(); info = null;
    if (key) {
      // site()는 좌표만 주므로 축제 건물을 다시 찾는다.
      const near = K.buildingsNear ? K.buildingsNear(site.x, site.z, 40) : [];
      let B = null, bd = Infinity;
      for (const b of near) { const d = K.distToBuilding(b, site.x, site.z); if (d < bd) { bd = d; B = b; } }
      info = build(id, { x: site.x, z: site.z, B });
    }
  });
  K.festivalDressing = { get active() { return cur; }, get info() { return info; }, get mesh() { return mesh; } };
});
