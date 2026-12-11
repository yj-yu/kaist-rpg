/* 대전 시내 건물 앞 후퇴 공간(거리뷰 조사 findings-streetscape.md).
   - 아파트 단지, 학교: 길가 보도 뒤에 벽돌 기둥(약 2.6 m 간격) + 검은 철제 살 울타리. 단지 면(ground 층 cls)이 3 m 안쪽에 있을 때만.
   - 관청, 사무, 학교 건물: 길 쪽 벽과 보도 사이 앞마당이 2.5 m 넘으면 벽에서 띄워 회양목 생울타리 줄(입구 자리는 비운다).
   가까운 타일(detail)만 만든다. 타일마다 메시 둘(정점색 상자 하나, 살 무늬 판 하나), 재질은 모든 타일이 같이 쓴다. */
(function () {
  "use strict";
  const S = window.KaistDaejeonStreet;
  if (!S) return;
  if (new URLSearchParams(location.search).get("setbacks") === "off") return; // 성능 비교용

  const BRICK = [0xa0523d, 0x93503e, 0xab6047, 0x8a4a3a], CAP = 0xc9c3b6, HEDGE = 0x3d5c31, HEDGE_TOP = 0x4d6e3a;
  let shared = null;
  function materials(T) {
    if (shared) return shared;
    const solid = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
    solid.name = "daejeon-setback-solid"; solid.userData.shared = true;
    // 철제 살 울타리: 세로 살 8개와 위아래 띠를 그린 작은 판(알파 잘라내기)
    const c = Object.assign(document.createElement("canvas"), { width: 128, height: 64 }), g = c.getContext("2d");
    g.fillStyle = "#1f2326";
    g.fillRect(0, 4, 128, 5); g.fillRect(0, 50, 128, 5);
    for (let i = 0; i < 8; i++) { g.fillRect(i * 16 + 6, 0, 4, 64); g.beginPath(); g.arc(i * 16 + 8, 3, 3.5, 0, 7); g.fill(); }
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace; tex.wrapS = T.RepeatWrapping;
    const rail = new T.MeshStandardMaterial({ map: tex, alphaTest: .5, side: T.DoubleSide, roughness: .6, metalness: .3 });
    rail.name = "daejeon-setback-rail"; rail.userData.shared = true;
    shared = { solid, rail };
    return shared;
  }

  function batch() {
    const pos = [], nor = [], col = [], uv = [], idx = [];
    let color = [1, 1, 1];
    const quad = (a, b, c, d, n, uvs) => {
      const i = pos.length / 3;
      for (const p of [a, b, c, d]) { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); col.push(...color); }
      if (uvs) for (const t of uvs) uv.push(t[0], t[1]);
      idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
    };
    // 축(ux,uz)에 맞춘 상자(아랫면 없음)
    function box(cx, cz, ux, uz, hl, hw, y0, h, top) {
      const vx = -uz, vz = ux, y1 = y0 + h, P = (a, b, y) => [cx + ux * a + vx * b, y, cz + uz * a + vz * b];
      for (const [[a0, b0], [a1, b1], n] of [[[-hl, -hw], [hl, -hw], [-vx, 0, -vz]], [[hl, -hw], [hl, hw], [ux, 0, uz]],
        [[hl, hw], [-hl, hw], [vx, 0, vz]], [[-hl, hw], [-hl, -hw], [-ux, 0, -uz]]]) quad(P(a0, b0, y0), P(a0, b0, y1), P(a1, b1, y1), P(a1, b1, y0), n);
      if (top) color = top;
      quad(P(-hl, -hw, y1), P(-hl, hw, y1), P(hl, hw, y1), P(hl, -hw, y1), [0, 1, 0]);
    }
    function finish(T, material, name) {
      if (!idx.length) return null;
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      if (uv.length) g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeBoundingSphere();
      const m = new T.Mesh(g, material);
      m.name = name;
      return m;
    }
    return { quad, box, finish, set color(c) { color = c; } };
  }

  function edges(ring) {
    const out = [];
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i], [ex, ez] = ring[(i + 1) % ring.length], dx = ex - x, dz = ez - z, length = Math.hypot(dx, dz);
      if (length >= 6) out.push({ x, z, length, ux: dx / length, uz: dz / length, nx: dz / length, nz: -dx / length });
    }
    return out;
  }

  (window.KaistDaejeonLayers = window.KaistDaejeonLayers || []).push({
    name: "setbacks",
    build({ K, T, tile, tx, tz, data, detail, hAt, buildings, size, outside }) {
      if (!detail || !data.r?.length) return null;
      const ground = tile.extras?.ground;
      const st = S.streets(data, tx, tz, size);
      const TY = window.KaistDaejeonBuildings?.TYPES || {};
      const x0 = tx * size, z0 = tz * size;
      const inTile = (x, z) => x >= x0 && z >= z0 && x < x0 + size && z < z0 + size;
      const solid = batch(), rail = batch();
      const rgb = hex => { const c = new T.Color(hex); return [c.r, c.g, c.b]; };
      const inBuilding = (x, z) => buildings.at(x, z);
      const junctions = st.junctions;
      const nearJunction = (x, z, pad) => junctions.some(j => Math.abs(j.x - x) < j.radius + pad && Math.abs(j.z - z) < j.radius + pad && Math.hypot(j.x - x, j.z - z) < j.radius + pad);
      let pieces = 0;

      // 1) 단지, 학교 울타리: 보도 뒤 0.35 m
      if (ground) for (const s of st.list) {
        const prof = s.prof;
        if (prof.bridge || prof.motorway || !s.runs.length || prof.rank > 4 || prof.sidewalk < 1.2) continue;
        const off = prof.half + prof.sidewalk + .35;
        for (const side of [-1, 1]) {
          let prev = null;
          S.along(s, side * off, 2.6, (x, z, dx, dz) => {
            const nx = -dz * side, nz = dx * side; // 길에서 바깥(단지 쪽)
            const ix = x + nx * 3, iz = z + nz * 3;
            const kind = ground.cls(ix, iz);
            const ok = inTile(x, z) && outside(x, z) && (kind === "apartments" || kind === "school") &&
              !nearJunction(x, z, 5) && !st.onCarriageway(x, z, .4) && !inBuilding(x, z) && !inBuilding(ix, iz);
            if (!ok) { prev = null; return; }
            const y = hAt(x, z), seed = S.hash(x, z, 31);
            solid.color = rgb(BRICK[Math.floor(seed * BRICK.length)]);
            solid.box(x, z, dx, dz, .22, .22, y - .1, 1.75, rgb(CAP));
            pieces++;
            if (prev && Math.hypot(prev[0] - x, prev[1] - z) < 3.2) {
              const [px, pz, py] = prev, L = Math.hypot(x - px, z - pz), k = .22 / L;
              const ax = px + (x - px) * k, az = pz + (z - pz) * k, bx = x - (x - px) * k, bz = z - (z - pz) * k;
              // 낮은 벽돌 기단 + 살 울타리 판
              solid.color = rgb(BRICK[1]);
              solid.box((ax + bx) / 2, (az + bz) / 2, dx, dz, (L - .44) / 2, .14, Math.min(py, y) - .1, .5, rgb(CAP));
              const reps = Math.max(1, Math.round((L - .44) / 1.6));
              rail.quad([ax, py + .4, az], [ax, py + 1.55, az], [bx, y + 1.55, bz], [bx, y + .4, bz], [nx, 0, nz], [[0, 0], [0, 1], [reps, 1], [reps, 0]]);
            }
            prev = [x, z, y];
          }, { phase: 1.3 });
        }
      }

      // 2) 관청, 사무, 학교 앞마당 생울타리
      const hedgeTypes = new Set([TY.CIVIC, TY.OFFICE, TY.SCHOOL, TY.HOTEL]);
      for (const bd of buildings.buildings) {
        if (!hedgeTypes.has(bd.ty) || !bd.p) continue;
        for (const e of edges(bd.p)) {
          const mx = e.x + e.ux * e.length / 2, mz = e.z + e.uz * e.length / 2;
          if (!inTile(mx, mz) || !outside(mx, mz)) continue;
          // 벽 앞 2.5 m까지 비어 있고, 18 m 안에 보도나 차도가 있어야 길 쪽 앞마당이다
          let clear = true, street = false;
          for (let d = 1; d <= 18; d += 1.5) {
            const x = mx + e.nx * d, z = mz + e.nz * d;
            const onRoad = st.onSidewalk(x, z) || st.onCarriageway(x, z, 0);
            if (onRoad) { street = d > 3.4; break; }
            if (inBuilding(x, z)) { clear = false; break; }
          }
          if (!clear || !street) continue;
          const dist = 2.2, hw = .4, gap = Math.min(4, e.length * .25);
          for (const [s0, s1] of [[.8, e.length / 2 - gap / 2], [e.length / 2 + gap / 2, e.length - .8]]) {
            if (s1 - s0 < 1.5) continue;
            const a = (s0 + s1) / 2, cx = e.x + e.ux * a + e.nx * dist, cz = e.z + e.uz * a + e.nz * dist;
            if (st.onSidewalk(cx, cz) || st.onCarriageway(cx, cz, .5)) continue;
            const y = Math.min(hAt(e.x + e.ux * s0 + e.nx * dist, e.z + e.uz * s0 + e.nz * dist), hAt(e.x + e.ux * s1 + e.nx * dist, e.z + e.uz * s1 + e.nz * dist));
            solid.color = rgb(HEDGE);
            solid.box(cx, cz, e.ux, e.uz, (s1 - s0) / 2, hw, y - .1, 1, rgb(HEDGE_TOP));
            pieces++;
          }
        }
      }
      if (!pieces) return null;
      const m = materials(T), group = new T.Group();
      group.name = "daejeon-setbacks";
      const a = solid.finish(T, m.solid, "daejeon-setback-solid"), b = rail.finish(T, m.rail, "daejeon-setback-rail");
      if (a) { a.receiveShadow = true; group.add(a); }
      if (b) group.add(b);
      return { mesh: group };
    },
  });
})();
