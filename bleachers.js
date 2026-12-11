/* bleachers.js: 지도의 관람석 면(OSM leisure=bleachers 3곳)을 계단식 콘크리트 스탠드로 세운다.
   - 면을 가장 긴 변에 맞춘 사각형으로 보고, 가까운 운동장(pitch) 쪽 변을 앞으로 삼아 뒤로 갈수록 한 단(깊이 .8m, 높이 .42m)씩 올린다.
   - 단마다 앞쪽에 색 의자 띠. 정점색 메시 하나, 그리기 호출 1번. 충돌 없음. ?bleachers=0 으로 끈다. */
(function () {
  "use strict";
  const K = window.KRPG, T = window.THREE;
  if (!K || !T) return;
  K.onBuilt(() => {
    if (new URLSearchParams(location.search).get("bleachers") === "0") return;
    const Kit = window.KaistBuildKit; if (!Kit) return;
    const W = Kit.writer(), rgb = Kit.rgb;
    const concrete = rgb("#b9b8b1"), riser = rgb("#9c9b94"), seats = [rgb("#2f6db5"), rgb("#d9d4c7")];
    const pitches = ((K.D && K.D.a) || []).filter(a => a.t === "pitch" && a.p).map(a => { let x = 0, z = 0; for (const q of a.p) { x += q[0]; z += q[1]; } return [x / a.p.length, z / a.p.length]; });
    let made = 0;
    for (const a of (K.D && K.D.a) || []) {
      if (a.t !== "bleachers" || !a.p || a.p.length < 3) continue;
      const p = a.p;
      // 가장 긴 변의 방향으로 사각형을 잡는다.
      let best = 0, ux = 1, uz = 0;
      for (let i = 0; i < p.length; i++) { const A = p[i], B = p[(i + 1) % p.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l > best) { best = l; ux = (B[0] - A[0]) / l; uz = (B[1] - A[1]) / l; } }
      const vx = -uz, vz = ux;
      let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
      for (const q of p) { const u = q[0] * ux + q[1] * uz, v = q[0] * vx + q[1] * vz; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
      const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, cx = cu * ux + cv * vx, cz = cu * uz + cv * vz;
      // 앞(낮은 쪽): 가까운 운동장 쪽 v 방향.
      let near = null, nd = Infinity; for (const c of pitches) { const d = Math.hypot(c[0] - cx, c[1] - cz); if (d < nd) { nd = d; near = c; } }
      let dir = 1; if (near && ((near[0] - cx) * vx + (near[1] - cz) * vz) > 0) dir = -1; // 앞이 -v 쪽이면 뒤는 +v
      const len = u1 - u0, depth = v1 - v0, rows = Math.max(2, Math.min(14, Math.floor(depth / .8)));
      const y = Math.min(...p.map(q => K.hAt(q[0], q[1]))) - .05;
      // 로컬 x = u, 로컬 z = 뒤쪽이 -z가 되도록 돌린다.
      const fx = -vx * dir, fz = -vz * dir; // 앞 방향(운동장 쪽)
      W.at(cx, y, cz, Math.atan2(fx, fz));
      // at()의 로컬 +z가 앞 방향이 되게: P(x,y,z)=o + x*(cos,-sin) + z*(sin,cos), yaw=atan2(fx,fz)면 로컬 +z가 (fx,fz).
      const d = depth / rows;
      for (let r = 0; r < rows; r++) {
        const zc = depth / 2 - d * (r + .5), h = .42 * (r + 1);
        W.box(0, 0, zc, len, h, d, riser, concrete);
        W.box(0, h, zc + d * .25, len - .4, .08, d * .35, seats[r % 2]);
      }
      made++;
    }
    if (!made) return;
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(W.pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(W.nor, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(W.col, 3));
    g.computeBoundingSphere();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }));
    m.name = "bleachers"; m.receiveShadow = true; if (K.tier === "high") m.castShadow = true;
    K.scene.add(m);
    K.bleachers = { mesh: m, count: made };
  });
})();
