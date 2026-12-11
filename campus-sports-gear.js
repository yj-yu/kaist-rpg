/* campus-sports-gear.js: 운동장과 코트의 골대, 농구 골대, 네트.
   OSM pitch 면(© OpenStreetMap contributors, ODbL)과 종목(KaistRoadData.forArea, sport 태그)을 쓴다.
   면의 주성분 축으로 긴 방향과 크기를 잡는다(campus-ground.js가 선을 그리는 방식과 같은 생각, 실측 위치 아님).
     - soccer, futsal(및 "baseball;soccer"): 긴 축 양 끝에 골대(축구 7.32x2.44m, 풋살 3x2m), 안쪽을 본다.
     - basketball: 양 끝에서 1.2m 안쪽에 기둥, 백보드, 림.
     - tennis: 가운데 네트(높이 0.914m)와 양쪽 기둥, badminton, volleyball: 가운데 높은 네트.
   한 면에 여러 코트가 붙은 큰 면(종목 규격보다 훨씬 큰 것)은 개수를 추정하지 않고 건너뛴다.
   흰 정점색 부분(골대 틀, 네트 띠)과 나머지로 메시 하나. 그리기 호출 1번(KaistProps.near), 골대 기둥만 보행 충돌. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !window.KaistRoadData || !window.KaistRoadData.forArea) return;
  const REG = { soccer: [68, 105], futsal: [20, 40], basketball: [15, 28], tennis: [10.97, 23.77], badminton: [6.1, 13.4], volleyball: [9, 18] };
  const pieces = [], solids = [];
  const m = new T.Matrix4();
  const geo = P.build(add => {
    const put = (g, color, x, y, z, yaw) => { m.makeRotationY(yaw).setPosition(x, y, z); add(g.applyMatrix4(m), color); };
    const bar = (a, b, r, color, x, y, z, yaw) => {
      const A = new T.Vector3(...a), B = new T.Vector3(...b), axis = B.clone().sub(A), g = new T.CylinderGeometry(r, r, axis.length(), 6, 1, true);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize())); A.lerp(B, .5);
      put(g.translate(A.x, A.y, A.z), color, x, y, z, yaw);
    };
    for (const a of D.a) {
      if (a.t !== "pitch" || !a.p || a.p.length < 3) continue;
      const info = window.KaistRoadData.forArea(a) || {};
      const sports = String(info.sport || "").split(";");
      const sport = ["soccer", "futsal", "basketball", "tennis", "badminton", "volleyball"].find(s => sports.includes(s));
      if (!sport) continue;
      let cx = 0, cz = 0;
      for (const [x, z] of a.p) { cx += x; cz += z; }
      cx /= a.p.length; cz /= a.p.length;
      let sxx = 0, szz = 0, sxz = 0;
      for (const [x, z] of a.p) { const dx = x - cx, dz = z - cz; sxx += dx * dx; szz += dz * dz; sxz += dx * dz; }
      const ang = .5 * Math.atan2(2 * sxz, sxx - szz), ux = Math.cos(ang), uz = Math.sin(ang);
      let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
      for (const [x, z] of a.p) { const dx = x - cx, dz = z - cz, u = dx * ux + dz * uz, v = -dx * uz + dz * ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
      const halfL = (u1 - u0) / 2, halfW = (v1 - v0) / 2, reg = REG[sport];
      // campus-ground.js의 코트 선과 같은 기준: 한 코트로 보이는 면만
      if (halfW > reg[0] * .91 || halfL > reg[1] * .82 || halfW < reg[0] * .27 || halfL < reg[1] * .29) continue;
      // 가운데 다시 맞추기
      const uc = (u0 + u1) / 2, vc = (v0 + v1) / 2, ccx = cx + ux * uc - uz * vc, ccz = cz + uz * uc + ux * vc;
      const at = (u, v) => [ccx + ux * u - uz * v, ccz + uz * u + ux * v];
      // 로컬 +z가 긴 축(+u)을 향하는 yaw
      const yawU = Math.atan2(ux, uz);
      const y0 = P.ground(K, ccx, ccz);
      if (sport === "soccer" || sport === "futsal") {
        const [gw, gh, gd] = sport === "soccer" ? [7.32, 2.44, 1.8] : [3, 2, 1];
        for (const s of [-1, 1]) {
          const [x, z] = at(s * (halfL - .3), 0), y = P.ground(K, x, z), yaw = s > 0 ? yawU + Math.PI : yawU;
          // 로컬: 입이 +z(경기장 안쪽), 뒤가 -z
          for (const sx of [-gw / 2, gw / 2]) {
            bar([sx, 0, 0], [sx, gh, 0], .06, "#ffffff", x, y, z, yaw);
            bar([sx, gh, 0], [sx, gh * .8, -gd], .03, "#d9dcde", x, y, z, yaw);
            bar([sx, 0, -gd], [sx, gh * .8, -gd], .03, "#d9dcde", x, y, z, yaw);
            solids.push({ x: x + Math.cos(yaw) * sx, z: z - Math.sin(yaw) * sx, yaw: 0, hw: .12, hd: .12 });
          }
          bar([-gw / 2, gh, 0], [gw / 2, gh, 0], .06, "#ffffff", x, y, z, yaw);
          bar([-gw / 2, gh * .8, -gd], [gw / 2, gh * .8, -gd], .03, "#d9dcde", x, y, z, yaw);
          bar([-gw / 2, 0, -gd], [gw / 2, 0, -gd], .03, "#d9dcde", x, y, z, yaw);
          // 그물: 뒤와 지붕을 반투명 대신 성긴 줄로
          if (!low) for (let i = 1; i < 8; i++) { const t = -gw / 2 + gw * i / 8; bar([t, gh, 0], [t, gh * .8, -gd], .008, "#eef0f0", x, y, z, yaw); bar([t, gh * .8, -gd], [t, 0, -gd], .008, "#eef0f0", x, y, z, yaw); }
          pieces.push({ sport, x: ccx, z: ccz });
        }
      } else if (sport === "basketball") {
        for (const s of [-1, 1]) {
          const [x, z] = at(s * (halfL + .2), 0), y = P.ground(K, x, z), yaw = s > 0 ? yawU + Math.PI : yawU;
          bar([0, 0, -.6], [0, 3.2, -.6], .08, "#3b5f8a", x, y, z, yaw);
          bar([0, 3.2, -.6], [0, 3.2, 1.0], .06, "#3b5f8a", x, y, z, yaw);
          put(new T.BoxGeometry(1.8, 1.05, .05).translate(0, 3.4, 1.2), "#ffffff", x, y, z, yaw);
          put(new T.BoxGeometry(.59, .45, .06).translate(0, 3.2, 1.2), "#d8343c", x, y, z, yaw);
          put(new T.TorusGeometry(.23, .015, 4, 12).rotateX(Math.PI / 2).translate(0, 3.05, 1.47), "#e0602a", x, y, z, yaw);
          solids.push({ x: x - Math.sin(yaw) * .6, z: z - Math.cos(yaw) * .6, yaw: 0, hw: .15, hd: .15 });
          pieces.push({ sport, x: ccx, z: ccz });
        }
      } else {
        const h = sport === "tennis" ? .914 : sport === "badminton" ? 1.55 : 2.43, half = sport === "tennis" ? halfW + .9 : halfW + .5;
        const [x, z] = at(0, 0), yaw = yawU; // 로컬 x가 짧은 축(v)을 따라 네트를 친다
        for (const s of [-1, 1]) {
          bar([s * half, 0, 0], [s * half, h + .07, 0], .04, "#4c5a52", x, y0, z, yaw);
          solids.push({ x: x + Math.cos(yaw) * s * half, z: z - Math.sin(yaw) * s * half, yaw: 0, hw: .1, hd: .1 });
        }
        const top = sport === "tennis" ? h : h, low_ = sport === "tennis" ? .02 : h - .76;
        put(new T.BoxGeometry(half * 2, top - low_, .01).translate(0, (top + low_) / 2, 0), "#2a2d2c", x, y0, z, yaw);
        put(new T.BoxGeometry(half * 2, .06, .025).translate(0, top - .03, 0), "#ffffff", x, y0, z, yaw);
        pieces.push({ sport, x: ccx, z: ccz });
      }
    }
  });
  if (!pieces.length) return;
  const mesh = new T.Mesh(geo, P.material(T));
  mesh.name = "campus-sports-gear"; mesh.castShadow = !low; mesh.receiveShadow = true;
  K.scene.add(mesh);
  if (P.solid) P.solid(K, solids);
  const count = {};
  for (const p of pieces) count[p.sport] = (count[p.sport] || 0) + 1;
  K.sportsGear = { count, solids: solids.length, spots: pieces };
});
