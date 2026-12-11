/* 대전 하천 둔치(koreaworld 방식): 갑천, 유등천, 대전천 같은 도심 하천 물가에 돌 호안 둑, 둔치 자전거길, 갈대숲을 얹는다.
   물 면 자체는 daejeon-ground-layer.js(Overture water 면, 셰이더 잔물결)가 그린다. 다리 상판, 교각은 daejeon-roads.js 몫이라
   여기서는 다루지 않는다. 물 면 둘레 가운데 타일 경계가 아닌 변만 따라가며
   - 호안: 물가에서 3.2 m 바깥까지 돌 쌓은 경사(0.9 m 올라감), 다시 2.3 m 풀 비탈로 내려간다(작은 못은 1.5 m 돌띠만).
   - 자전거길: 물가에서 9 m 바깥 둔치에 폭 3 m 붉은 포장과 흰 점선. 건물, 차도, 단지, 주차장, 물 위는 건너뛴다.
   - 갈대: 물가 안쪽 0.5~2.5 m에 무리 지어(데스크톱만). 철 따라 초록에서 누런 색.
   호안과 길은 타일당 메시 하나, 갈대는 InstancedMesh 하나. 대청호 쪽(x > 9 km)은 자연 호숫가라 하지 않는다. ?rivers=off로 끈다. */
(function () {
  "use strict";
  const S = window.KaistDaejeonStreet;
  if (!S || new URLSearchParams(location.search).get("rivers") === "off") return;
  const RIVER_AREA = 8000, LAKE_X = 9000;
  const STONE = [0.38, 0.37, 0.34], PATH = [0.50, 0.27, 0.24], DASH = [0.86, 0.86, 0.82];
  // 갈대 색: 1~12월
  const REED = ["#b8a77e", "#b5a47b", "#ad9f78", "#8f9a5c", "#6f8f45", "#5f8a3c", "#5c873a", "#64883c", "#7f8d48",
    "#a7a064", "#bdaa7a", "#bba97c"];
  let mat = null, reedMat = null, reedGeo = null;
  const h2 = (x, z) => { const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return v - Math.floor(v); };

  function materials(K) {
    if (mat) return;
    const T = K.T;
    mat = S.shared(new T.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    reedMat = S.shared(new T.MeshLambertMaterial({ color: 0xffffff, side: T.DoubleSide }));
    // 갈대 한 무리: 위로 벌어진 세 장의 엇갈린 잎 판(아래 폭 0.3 m, 위 1.2 m, 높이 1.8 m), 끝은 들쭉날쭉.
    const P = [];
    for (let k = 0; k < 3; k++) {
      const a = k * Math.PI / 3, c = Math.cos(a), s = Math.sin(a);
      const pt = (u, y) => [u * c, y, u * s];
      const q = [pt(-.15, 0), pt(.15, 0), pt(.6, 1.7), pt(-.6, 1.55), pt(0, 1.85)];
      P.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[4], ...q[0], ...q[4], ...q[3]);
    }
    reedGeo = new T.BufferGeometry();
    reedGeo.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    reedGeo.computeVertexNormals();
  }

  function month(K) { return window.KaistDaejeonGround?.month?.(K) || 11; }

  (window.KaistDaejeonLayers = window.KaistDaejeonLayers || []).push({
    name: "rivers",
    build({ K, T, tile, tx, tz, data, detail, hAt, buildings, size, outside }) {
      const ground = tile.extras?.ground;
      if (!ground?.polys || !ground.poly) return null;
      const waters = ground.polys.filter(p => p.name === "water");
      if (!waters.length) return null;
      materials(K);
      const x0 = tx * size, z0 = tz * size, x1 = x0 + size, z1 = z0 + size;
      const onEdge = v => Math.abs(v - x0) < .05 || Math.abs(v - x1) < .05;
      const onEdgeZ = v => Math.abs(v - z0) < .05 || Math.abs(v - z1) < .05;
      const st = data.r?.length ? S.streets(data, tx, tz, size) : null;
      const isWater = (x, z) => ground.poly(x, z)?.name === "water";
      const BLOCK = new Set(["apartments", "residential", "industrial", "parking", "school", "plaza", "campus", "railway"]);
      const pos = [], col = [];
      const reeds = [];
      const m = month(K);

      const quad = (a, b, c, d, ca, cb) => { // a,b 안쪽 줄, c,d 바깥 줄. 위를 보게 감는다.
        const cross = (c[0] - a[0]) * (b[2] - a[2]) - (c[2] - a[2]) * (b[0] - a[0]);
        const tri = cross > 0 ? [a, b, c, b, d, c] : [a, c, b, b, c, d];
        const cs = cross > 0 ? [ca, cb, ca, cb, cb, ca] : [ca, ca, cb, cb, ca, cb];
        for (let i = 0; i < 6; i++) { pos.push(...tri[i]); col.push(...cs[i]); }
      };
      const shade = (c, x, z, k) => { const v = .86 + .26 * h2(Math.round(x * k), Math.round(z * k)); return [c[0] * v, c[1] * v, c[2] * v]; };

      for (const p of waters) {
        const ring0 = p.ring, n0 = ring0.length / 2;
        let area = 0;
        for (let i = 0; i < n0; i++) { const j = (i + 1) % n0; area += ring0[i * 2] * ring0[j * 2 + 1] - ring0[j * 2] * ring0[i * 2 + 1]; }
        area = Math.abs(area) / 2;
        const lake = (ring0[0] > LAKE_X);
        const river = !lake && area > RIVER_AREA;
        if (lake) continue;
        for (const ring of p.rings) {
          const n = ring.length / 2;
          if (n < 3) continue;
          const P = i => [ring[(i % n) * 2], ring[(i % n) * 2 + 1]];
          // 변마다 바깥(물 반대쪽) 법선과 남길지 여부.
          const E = [];
          for (let i = 0; i < n; i++) {
            const [ax, az] = P(i), [bx, bz] = P(i + 1);
            const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz);
            if (l < .3 || (onEdge(ax) && onEdge(bx) && Math.abs(ax - bx) < .05) || (onEdgeZ(az) && onEdgeZ(bz) && Math.abs(az - bz) < .05)) { E.push(null); continue; }
            let nx = dz / l, nz = -dx / l;
            const mx = (ax + bx) / 2, mz = (az + bz) / 2;
            if (isWater(mx + nx * 2, mz + nz * 2) && !isWater(mx - nx * 2, mz - nz * 2)) { nx = -nx; nz = -nz; }
            E.push({ ax, az, bx, bz, l, nx, nz, dx: dx / l, dz: dz / l });
          }
          // 꼭짓점 법선(이웃 변 평균, 꺾임 길이 제한).
          const VN = i => {
            const a = E[(i - 1 + n) % n], b = E[i % n];
            let nx = (a ? a.nx : 0) + (b ? b.nx : 0), nz = (a ? a.nz : 0) + (b ? b.nz : 0);
            const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
            const ref = b || a, k = 1 / Math.max(.6, nx * ref.nx + nz * ref.nz);
            return [nx * k, nz * k];
          };
          const OFF = river ? [[0, .03, STONE], [3.2, .9, STONE], [5.5, .04, null]] : [[0, .03, STONE], [1.5, .12, STONE]];
          const lawn = new T.Color(window.KaistDaejeonGround?.LAWN?.[m - 1] || "#8a8a66");
          const grass = [lawn.r * .95, lawn.g * .95, lawn.b * .95];
          for (let i = 0; i < n; i++) {
            const e = E[i];
            if (!e) continue;
            const na = VN(i), nb = VN(i + 1);
            const row = (k, ax, az, bx, bz) => {
              const [o, y] = OFF[k];
              const A = [ax + na[0] * o, 0, az + na[1] * o], B = [bx + nb[0] * o, 0, bz + nb[1] * o];
              A[1] = hAt(A[0], A[2]) + y; B[1] = hAt(B[0], B[2]) + y;
              return [A, B];
            };
            const cx = (e.ax + e.bx) / 2 + e.nx * 2, cz = (e.az + e.bz) / 2 + e.nz * 2;
            if (!outside(cx, cz) || (buildings && buildings.at(cx, cz))) continue;
            // 호안 띠는 긴 변을 6 m 이하로 잘라 지형을 따르게 한다.
            const parts = Math.max(1, Math.ceil(e.l / 6));
            for (let q = 0; q < parts; q++) {
              const t0 = q / parts, t1 = (q + 1) / parts;
              const ax = e.ax + (e.bx - e.ax) * t0, az = e.az + (e.bz - e.az) * t0;
              const bx = e.ax + (e.bx - e.ax) * t1, bz = e.az + (e.bz - e.az) * t1;
              for (let k = 0; k + 1 < OFF.length; k++) {
                const [A0, B0] = row(k, ax, az, bx, bz), [A1, B1] = row(k + 1, ax, az, bx, bz);
                const c0 = OFF[k][2] ? shade(OFF[k][2], ax, az, .7) : grass, c1 = OFF[k + 1][2] ? shade(OFF[k + 1][2], bx, bz, .7) : grass;
                quad(A0, B0, A1, B1, k === 1 ? grass : c0, k === 1 ? grass : c1);
              }
            }
            if (!river || !detail) continue;
            // 갈대: 물가 안쪽, 무리 지어.
            for (let d = .8; d < e.l; d += 1.1 + h2(e.ax + d, e.az) * 1.4) {
              const bx = e.ax + e.dx * d, bz = e.az + e.dz * d;
              if (window.KaistDaejeonGround.vn(bx / 14, bz / 14) < .56) continue;
              const inward = .5 + 2 * h2(bx, bz);
              const x = bx - e.nx * inward, z = bz - e.nz * inward;
              if (!isWater(x, z) || K.mobile) continue;
              reeds.push([x, hAt(x, z), z, .55 + .7 * h2(z, x), h2(x + 1, z) * 6.28]);
            }
            // 둔치 자전거길: 9 m 바깥, 폭 3 m.
            const PO = 9, PW = 1.5;
            for (let q = 0; q < parts; q++) {
              const t0 = q / parts, t1 = (q + 1) / parts;
              const ax = e.ax + (e.bx - e.ax) * t0 + (na[0] + (nb[0] - na[0]) * t0) * PO, az = e.az + (e.bz - e.az) * t0 + (na[1] + (nb[1] - na[1]) * t0) * PO;
              const bx = e.ax + (e.bx - e.ax) * t1 + (na[0] + (nb[0] - na[0]) * t1) * PO, bz = e.az + (e.bz - e.az) * t1 + (na[1] + (nb[1] - na[1]) * t1) * PO;
              const ok = (x, z) => x >= x0 && z >= z0 && x < x1 && z < z1 && outside(x, z) && !isWater(x, z) &&
                !(buildings && buildings.at(x, z)) && !(st && st.onCarriageway(x, z, 1)) && !BLOCK.has(ground.poly(x, z)?.name);
              if (!ok(ax, az) || !ok(bx, bz)) continue;
              const ux = e.nx, uz = e.nz;
              const pt = (x, z, s, lift) => [x + ux * s, hAt(x + ux * s, z + uz * s) + lift, z + uz * s];
              const A0 = pt(ax, az, -PW, .1), B0 = pt(bx, bz, -PW, .1), A1 = pt(ax, az, PW, .1), B1 = pt(bx, bz, PW, .1);
              quad(A0, B0, A1, B1, PATH, PATH);
              // 흰 점선(3 m 칠하고 3 m 띄움, 폭 12 cm)
              const seg = Math.hypot(bx - ax, bz - az), sx = (bx - ax) / (seg || 1), sz = (bz - az) / (seg || 1);
              const base = t0 * e.l;
              for (let d = 0; d < seg; d += .5) {
                if (Math.floor((base + d) / 3) % 2) continue;
                const d1 = Math.min(seg, d + .5);
                const p0x = ax + sx * d, p0z = az + sz * d, p1x = ax + sx * d1, p1z = az + sz * d1;
                quad(pt(p0x, p0z, -.06, .13), pt(p1x, p1z, -.06, .13), pt(p0x, p0z, .06, .13), pt(p1x, p1z, .06, .13), DASH, DASH);
              }
            }
          }
        }
      }
      if (!pos.length && !reeds.length) return null;
      const group = new T.Group();
      group.name = "daejeon-rivers";
      const disposers = [];
      if (pos.length) {
        const geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
        geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
        geo.computeVertexNormals();
        const mesh = new T.Mesh(geo, mat);
        mesh.receiveShadow = !!K.renderer.shadowMap.enabled;
        group.add(mesh);
        disposers.push(() => geo.dispose());
      }
      if (reeds.length) {
        const inst = new T.InstancedMesh(reedGeo, reedMat, reeds.length);
        const mm = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), v = new T.Vector3(), up = new T.Vector3(0, 1, 0), c = new T.Color(REED[m - 1]), cc = new T.Color();
        reeds.forEach(([x, y, z, k, a], i) => {
          q.setFromAxisAngle(up, a);
          inst.setMatrixAt(i, mm.compose(v.set(x, y - .1, z), q, s.set(k, k, k)));
          inst.setColorAt(i, cc.copy(c).multiplyScalar(.85 + .3 * h2(z, x)));
        });
        inst.castShadow = false;
        group.add(inst);
      }
      stats.tiles++; stats.reeds += reeds.length; stats.verts += pos.length / 3;
      return { mesh: group, dispose: () => disposers.forEach(f => f()) };
    },
  });
  const stats = { tiles: 0, reeds: 0, verts: 0 };
  window.KaistDaejeonRivers = { stats };
})();
