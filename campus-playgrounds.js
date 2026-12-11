/* campus-playgrounds.js: OSM playground 면(© OpenStreetMap contributors, ODbL)의 놀이 기구.
   면 크기에 맞춰 미끄럼틀 놀이대, 그네, 시소, 스프링 말 가운데 들어가는 만큼 놓는다(종류와 자리는 지어낸 것).
   면의 주성분 축을 따라 칸을 나누고 칸마다 면 안, 건물과 길 밖인지 확인한다.
   메시 하나로 합쳐 그리기 호출 1번. 기구 바닥만 보행 충돌(스프링 말 제외). */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D) return;
  const m = new T.Matrix4(), solids = [], spots = [];
  const geo = P.build(add => {
    const put = (g, color, x, y, z, yaw) => { m.makeRotationY(yaw).setPosition(x, y, z); add(g.applyMatrix4(m), color); };
    const bar = (a, b, r, color, x, y, z, yaw) => {
      const A = new T.Vector3(...a), B = new T.Vector3(...b), axis = B.clone().sub(A), g = new T.CylinderGeometry(r, r, axis.length(), 6, 1, true);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize())); A.lerp(B, .5);
      put(g.translate(A.x, A.y, A.z), color, x, y, z, yaw);
    };
    const box = (w, h, d, bx, by, bz, color, x, y, z, yaw) => put(new T.BoxGeometry(w, h, d).translate(bx, by, bz), color, x, y, z, yaw);
    const KIT = {
      slide: { r: 3.2, build(x, y, z, yaw) { // 놀이대(2m 높이 발판, 지붕), 계단, 미끄럼판
        for (const sx of [-.7, .7]) for (const sz of [-.7, .7]) bar([sx, 0, sz], [sx, 2.9, sz], .06, "#2f7fd0", x, y, z, yaw);
        box(1.5, .08, 1.5, 0, 1.6, 0, "#e2b13c", x, y, z, yaw);
        put(new T.ConeGeometry(1.15, .7, 4).rotateY(Math.PI / 4).translate(0, 3.25, 0), "#d8343c", x, y, z, yaw);
        for (let i = 0; i < 5; i++) box(.7, .05, .25, 0, .3 + i * .3, -.9 - i * .22, "#e2b13c", x, y, z, yaw);
        for (const sx of [-.38, .38]) bar([sx, 0, -2.05], [sx, 1.7, -.75], .035, "#2f7fd0", x, y, z, yaw);
        const s = new T.BoxGeometry(.6, .05, 2.6); s.rotateX(-.62); put(s.translate(0, .85, 1.75), "#2f9b55", x, y, z, yaw);
        for (const sx of [-.32, .32]) { const w = new T.BoxGeometry(.05, .2, 2.6); w.rotateX(-.62); put(w.translate(sx, .95, 1.75), "#2f9b55", x, y, z, yaw); }
        return [[0, 0, 1, 1]];
      } },
      swing: { r: 2.6, build(x, y, z, yaw) { // 그네 두 자리
        for (const sx of [-1.6, 1.6]) { bar([sx, 0, -.8], [sx, 2.3, 0], .055, "#d8343c", x, y, z, yaw); bar([sx, 0, .8], [sx, 2.3, 0], .055, "#d8343c", x, y, z, yaw); }
        bar([-1.7, 2.3, 0], [1.7, 2.3, 0], .06, "#d8343c", x, y, z, yaw);
        for (const sx of [-.7, .7]) {
          for (const dx of [-.22, .22]) bar([sx + dx, 2.3, 0], [sx + dx, .5, 0], .01, "#8a8f92", x, y, z, yaw);
          box(.5, .04, .2, sx, .48, 0, "#2b2f33", x, y, z, yaw);
        }
        return [[-1.6, 0, .12, .85], [1.6, 0, .12, .85]];
      } },
      seesaw: { r: 2.2, build(x, y, z, yaw) {
        put(new T.CylinderGeometry(.18, .25, .5, 8).translate(0, .25, 0), "#2f7fd0", x, y, z, yaw);
        const b = new T.BoxGeometry(3.2, .07, .28); b.rotateZ(.14); put(b.translate(0, .55, 0), "#f08a24", x, y, z, yaw);
        for (const s of [-1, 1]) { const hx = s * 1.3, hy = .55 + Math.sin(.14) * hx; bar([hx, hy, -.14], [hx, hy + .35, -.14], .025, "#2b2f33", x, y, z, yaw); bar([hx, hy + .35, -.14], [hx, hy + .35, .14], .02, "#2b2f33", x, y, z, yaw); }
        return [[0, 0, .3, .3]];
      } },
      spring: { r: 1.2, build(x, y, z, yaw) {
        put(new T.CylinderGeometry(.12, .12, .45, 8, 1, true).translate(0, .225, 0), "#9aa1a4", x, y, z, yaw);
        put(new T.SphereGeometry(.3, 10, 6).scale(1.5, .9, .8).translate(0, .62, 0), "#e2b13c", x, y, z, yaw);
        put(new T.SphereGeometry(.17, 8, 6).translate(.45, .92, 0), "#e2b13c", x, y, z, yaw);
        bar([.25, .85, -.18], [.25, .85, .18], .02, "#d8343c", x, y, z, yaw);
        return [];
      } }
    };
    const ORDER = ["slide", "swing", "seesaw", "spring", "spring"];
    for (const a of D.a) {
      if (a.t !== "playground" || !a.p || a.p.length < 3) continue;
      let cx = 0, cz = 0;
      for (const [x, z] of a.p) { cx += x; cz += z; }
      cx /= a.p.length; cz /= a.p.length;
      let sxx = 0, szz = 0, sxz = 0;
      for (const [x, z] of a.p) { const dx = x - cx, dz = z - cz; sxx += dx * dx; szz += dz * dz; sxz += dx * dz; }
      const ang = .5 * Math.atan2(2 * sxz, sxx - szz), ux = Math.cos(ang), uz = Math.sin(ang);
      let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
      for (const [x, z] of a.p) { const dx = x - cx, dz = z - cz, u = dx * ux + dz * uz, v = -dx * uz + dz * ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
      const rnd = P.rng(cx, cz), yawBase = Math.atan2(-uz, ux); // 로컬 x가 긴 축
      const placed = [];
      let k = 0;
      for (let u = u0 + 2.5; u <= u1 - 2 && k < ORDER.length; u += 1.5) for (let v = v0 + 2; v <= v1 - 2 && k < ORDER.length; v += 1.5) {
        const kind = ORDER[k], R = KIT[kind].r, x = cx + ux * u - uz * v, z = cz + uz * u + ux * v;
        if (!P.inside(a.p, x, z) || placed.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + R)) continue;
        if (![[0, 0], [R, 0], [-R, 0], [0, R], [0, -R]].every(([dx, dz]) => P.free(K, x + dx, z + dz) && !(K.roadAt(x + dx, z + dz) && !["footway", "pedestrian", "path"].includes(K.roadAt(x + dx, z + dz).type)))) continue;
        const yaw = yawBase + (rnd() < .5 ? 0 : Math.PI), y = P.ground(K, x, z);
        const feet = KIT[kind].build(x, y, z, yaw);
        for (const [fx, fz, hw, hd] of feet) solids.push({ x: x + Math.cos(yaw) * fx + Math.sin(yaw) * fz, z: z - Math.sin(yaw) * fx + Math.cos(yaw) * fz, yaw, hw, hd });
        placed.push([x, z, R]); spots.push({ kind, x, z }); k++;
      }
    }
  });
  if (!spots.length) return;
  const mesh = new T.Mesh(geo, P.material(T));
  mesh.name = "campus-playgrounds"; mesh.castShadow = !low; mesh.receiveShadow = true;
  K.scene.add(mesh);
  if (P.solid) P.solid(K, solids);
  K.playgrounds = { spots };
});
