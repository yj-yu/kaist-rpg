/* rooftop-kit.js: 교내 평지붕 위 옥상 설비. 관악 RPG buildings.js의 옥상 설비(계단실, 실외기, 물탱크, 환기구)를 KAIST 판으로 옮긴 것.
   - 지붕 높이는 짐작하지 않는다. 실제로 그려진 교내 외벽 메시(K.buildingMeshes.campus)에서 위를 보는 넓은 평면 삼각형을 모아
     건물마다 가장 높은 평지붕 면을 찾고, 그 면 안쪽(외곽선에서 띄움)에만 놓는다. 박공, 곡면 지붕과 좁은 지붕은 그대로 둔다.
   - 배치는 건물 OSM id로 정하는 난수라 매번 같다. 방향은 건물의 가장 긴 벽을 따른다.
   - 캠퍼스 밖 어은동, 궁동 건물(district-buildings 메시)도 같은 방법. 다세대(housing)는 계단실과 물탱크 위주로 작게.
   - 1km 칸마다 메시 하나(정점색 한 재질, 화면 밖 칸은 그리지 않음). 그림자는 high 단계에서만, 낮은 단계는 실외기 수를 반으로.
   - 충돌 없음(옥상에는 올라갈 수 없다). ?roofkit=0 끄기.
   API: KRPG.rooftops = { group, stats } */
(function () {
  "use strict";
  const K = window.KRPG;

  // 작은 난수(mulberry32)
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const edgeDist = (x, z, p) => { let d = Infinity; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[j], b = p[i], ex = b[0] - a[0], ez = b[1] - a[1], l = ex * ex + ez * ez || 1; const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / l)); d = Math.min(d, Math.hypot(x - a[0] - t * ex, z - a[1] - t * ez)); } return d; };
  const inTri = (x, z, t) => { const [ax, az, bx, bz, cx, cz] = t; const d1 = (x - bx) * (az - bz) - (ax - bx) * (z - bz), d2 = (x - cx) * (bz - cz) - (bx - cx) * (z - cz), d3 = (x - ax) * (cz - az) - (cx - ax) * (z - az); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };

  /* 도형 쓰기: 정점색 상자, 원기둥. 모두 위치(x,y,z), 방향(yaw)을 받아 세계 좌표로 쓴다. */
  function writer() {
    const pos = [], nor = [], col = [];
    let ox = 0, oy = 0, oz = 0, cs = 1, sn = 0;
    const at = (x, y, z, yaw) => { ox = x; oy = y; oz = z; cs = Math.cos(yaw); sn = Math.sin(yaw); };
    const P = (x, y, z) => [ox + x * cs + z * sn, oy + y, oz - x * sn + z * cs];
    const N = (x, y, z) => [x * cs + z * sn, y, -x * sn + z * cs];
    function quad(a, b, c, d, n, rgb) {
      for (const v of [a, b, c, a, c, d]) { pos.push(...P(...v)); nor.push(...N(...n)); col.push(...rgb); }
    }
    // 가운데 (cx,cz), 바닥 y0, 반폭 w/2, 반깊이 d/2, 높이 h. 아랫면은 안 그린다.
    function box(cx, y0, cz, w, h, d, rgb, top) {
      const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, y1 = y0 + h;
      quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], top || rgb);
      quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], rgb);
      quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], rgb);
      quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], rgb);
      quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], rgb);
    }
    function cyl(cx, y0, cz, r, h, seg, rgb, top) {
      const y1 = y0 + h;
      for (let i = 0; i < seg; i++) {
        const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2, m = (a + b) / 2;
        const ax = cx + Math.cos(a) * r, az = cz + Math.sin(a) * r, bx = cx + Math.cos(b) * r, bz = cz + Math.sin(b) * r;
        quad([ax, y0, az], [ax, y1, az], [bx, y1, bz], [bx, y0, bz], [Math.cos(m), 0, Math.sin(m)], rgb);
        if (top) for (const v of [[cx, y1, cz], [bx, y1, bz], [ax, y1, az]]) { pos.push(...P(...v)); nor.push(...N(0, 1, 0)); col.push(...top); }
      }
    }
    function disc(cx, y, cz, r, seg, rgb) {
      for (let i = 0; i < seg; i++) {
        const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2;
        for (const v of [[cx, y, cz], [cx + Math.cos(b) * r, y, cz + Math.sin(b) * r], [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]]) { pos.push(...P(...v)); nor.push(...N(0, 1, 0)); col.push(...rgb); }
      }
    }
    // 앞(+z)을 보는 세운 원판(벽걸이 실외기 팬)
    function vdisc(cx, cy, z, r, seg, rgb) {
      for (let i = 0; i < seg; i++) {
        const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2;
        for (const v of [[cx, cy, z], [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z], [cx + Math.cos(b) * r, cy + Math.sin(b) * r, z]]) { pos.push(...P(...v)); nor.push(...N(0, 0, 1)); col.push(...rgb); }
      }
    }
    return { at, box, cyl, disc, vdisc, pos, nor, col };
  }
  const rgb = h => { const c = new K.T.Color(h); return [c.r, c.g, c.b]; };
  // 벽 설비(facade-kit.js)도 같은 도형 쓰기를 쓴다
  window.KaistBuildKit = { writer, rng, inPoly, edgeDist, rgb };

  K.onBuilt(function () {
    if (/[?&]roofkit=0\b/.test(location.search)) return;
    const T = K.T;
    const C = {
      ac: rgb("#c9ccc8"), acTop: rgb("#b5b9b6"), fan: rgb("#3a3f42"), grille: rgb("#8d9290"),
      core: rgb("#bdbab1"), coreTop: rgb("#9a9d98"), door: rgb("#5c6468"),
      tank: rgb("#9fb3bd"), tankTop: rgb("#8ea2ac"), steel: rgb("#6e7476"), pipe: rgb("#a7aaa6"), duct: rgb("#b0b4b1")
    };
    const low = K.tier === "low";
    let tries = 0;
    function build() {
      const meshes = ((K.buildingMeshes && K.buildingMeshes.campus) || []).slice();
      K.scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && /^(district-buildings|buildings-roofs)/.test(o.name || "")) meshes.push(o); });
      const sites = K.buildings.filter(B => B.p && B.p.length >= 3 && B.box);
      // 건물 찾기 격자(50m)
      const CELL = 50, grid = new Map();
      for (const S of sites) for (let gx = Math.floor(S.box[0] / CELL); gx <= Math.floor(S.box[2] / CELL); gx++) for (let gz = Math.floor(S.box[1] / CELL); gz <= Math.floor(S.box[3] / CELL); gz++) {
        const k = gx + "," + gz; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(S);
      }
      // 1) 넓은 평면 삼각형 모으기(세계 좌표, 위쪽 법선)
      const tris = [];
      const v = new T.Vector3();
      K.scene.updateMatrixWorld(true); // 구역 LOD 메시는 부모(sector) 위치로 옮겨져 있다
      const seenGeo = new Set();
      for (const m of meshes) {
        if (!m || m.isInstancedMesh || !m.geometry || !m.geometry.attributes.position) continue;
        // 같은 구역의 가까운, 먼 메시는 지붕 삼각형이 같다. 먼 쪽(지붕만)만 있으면 그것도 쓴다.
        const gk = m.parent && m.parent.isLOD ? m.parent.uuid : m.uuid;
        if (m.parent && m.parent.isLOD && m !== m.parent.levels[0].object && seenGeo.has(gk)) continue;
        seenGeo.add(gk);
        const g = m.geometry, p = g.attributes.position.array, ix = g.index ? g.index.array : null, n = ix ? ix.length : p.length / 3;
        const ident = m.matrixWorld.equals(new T.Matrix4());
        const W = i => { if (ident) return [p[i], p[i + 1], p[i + 2]]; v.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(m.matrixWorld); return [v.x, v.y, v.z]; };
        for (let i = 0; i < n; i += 3) {
          const a = (ix ? ix[i] : i) * 3, b = (ix ? ix[i + 1] : i + 1) * 3, c = (ix ? ix[i + 2] : i + 2) * 3;
          const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
          const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz);
          if (!l || Math.abs(ny) / l < .995 || l / 2 < 6) continue;
          const A = W(a), B = W(b), Cc = W(c);
          if (Math.abs(A[1] - B[1]) > .05 || Math.abs(A[1] - Cc[1]) > .05) continue;
          tris.push({ t: [A[0], A[2], B[0], B[2], Cc[0], Cc[2]], y: A[1], area: l / 2 });
        }
      }
      if (!tris.length) { if (++tries < 20) setTimeout(build, 500); return; }
      // 2) 건물별로 나누고 가장 높은 평면만 남긴다
      const per = new Map();
      for (const tr of tris) {
        const x = (tr.t[0] + tr.t[2] + tr.t[4]) / 3, z = (tr.t[1] + tr.t[3] + tr.t[5]) / 3;
        for (const S of grid.get(Math.floor(x / CELL) + "," + Math.floor(z / CELL)) || []) {
          const bx = S.box; if (x < bx[0] || x > bx[2] || z < bx[1] || z > bx[3]) continue;
          if (tr.y < S.y0 + 4 || !inPoly(x, z, S.p)) continue;
          if (!per.has(S)) per.set(S, []);
          per.get(S).push(tr); break;
        }
      }
      const tiles = new Map(), TILE = 1000;
      let w = null;
      const stats = { buildings: 0, ac: 0, core: 0, tank: 0, vent: 0, tris: tris.length };
      for (const [S, list] of per) {
        // 가장 넓은 지붕 층을 고른다(옥탑이 가장 높아도 설비는 넓은 본 지붕에 선다)
        const levels = new Map();
        for (const t of list) { const k = Math.round(t.y / .35); levels.set(k, (levels.get(k) || 0) + t.area); }
        // 들어갈 수 있는 건물은 층마다 바닥이 있어 가장 넓은 층이 속 바닥일 수 있다: 가장 넓은 층의 35% 넘는 층 중 가장 높은 층
        let la = 0; for (const a of levels.values()) la = Math.max(la, a);
        let lk = -Infinity; for (const [k, a] of levels) if (a >= la * .35 && k > lk) lk = k;
        const top = Math.max(...list.filter(t => Math.abs(Math.round(t.y / .35) - lk) <= 1).map(t => t.y));
        const roof = list.filter(t => Math.abs(t.y - top) < .36);
        const above = list.filter(t => t.y > top + .4);
        const area = roof.reduce((s, t) => s + t.area, 0);
        const style = S.b.style || (S.b.in ? "campus" : "other"), home = style === "housing";
        if (area < (home ? 60 : 120)) continue;
        const tk = Math.floor(S.c[0] / TILE) + "," + Math.floor(S.c[1] / TILE);
        if (!tiles.has(tk)) tiles.set(tk, writer());
        w = tiles.get(tk);
        const rand = rng((S.b.osm || S.i) * 2654435761 >>> 0);
        // 가장 긴 벽 방향
        let yaw = 0, best = 0;
        for (let i = 0; i < S.p.length; i++) { const a = S.p[i], b = S.p[(i + 1) % S.p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > best) { best = L; yaw = Math.atan2(b[0] - a[0], b[1] - a[1]); } }
        const placed = [];
        const fits = (x, z, r) => {
          if (!inPoly(x, z, S.p) || edgeDist(x, z, S.p) < r + 1.4) return false;
          for (const [dx, dz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r * .7, r * .7], [-r * .7, -r * .7], [r * .7, -r * .7], [-r * .7, r * .7]]) {
            if (!roof.some(t => inTri(x + dx, z + dz, t.t)) || above.some(t => inTri(x + dx, z + dz, t.t))) return false;
          }
          return !placed.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r + .9);
        };
        const sample = () => {
          let k = rand() * area;
          for (const t of roof) { k -= t.area; if (k <= 0) { let u = rand(), v2 = rand(); if (u + v2 > 1) { u = 1 - u; v2 = 1 - v2; } const q = t.t; return [q[0] + u * (q[2] - q[0]) + v2 * (q[4] - q[0]), q[1] + u * (q[3] - q[1]) + v2 * (q[5] - q[1])]; } }
          return null;
        };
        const put = (r, draw) => { for (let i = 0; i < 40; i++) { const s = sample(); if (s && fits(s[0], s[1], r)) { placed.push([s[0], s[1], r]); w.at(s[0], top, s[1], yaw); draw(); return true; } } return false; };
        let any = false;
        // 계단실(옥상 출입): 넓은 지붕마다 하나
        if ((home ? area > 60 : area > 350) && put(home ? 1.9 : 2.9, () => {
          const wd = home ? 2.6 + rand() * .6 : 3.6 + rand() * 1.4, dp = home ? 2.4 + rand() * .6 : 3.2 + rand() * 1.2, h = 2.6 + rand() * .5;
          w.box(0, 0, 0, wd, h, dp, C.core, C.coreTop);
          w.box(0, h, 0, wd + .3, .15, dp + .3, C.coreTop);
          w.box(-wd * .2, .05, dp / 2 + .01, .95, 2.1, .02, C.door);
        })) { stats.core++; any = true; }
        // 물탱크(FRP 판넬형): 큰 지붕 일부
        if ((home ? rand() < .6 : area > 900 && rand() < .55) && put(home ? 1.3 : 2.0, () => {
          const s = home ? 1.4 + rand() * .4 : 2.2 + rand() * .8;
          w.box(0, 0, 0, s + .3, .35, s + .3, C.steel);
          w.box(0, .35, 0, s, 1.9, s, C.tank, C.tankTop);
          for (const f of [-.25, .25]) w.box(f * s, .35, s / 2 + .01, .05, 1.9, .02, C.tankTop);
        })) { stats.tank++; any = true; }
        // 실외기 무리: 지붕 넓이에 비례, 줄 세워 놓기
        let units = home ? (rand() < .5 ? 1 : 0) : Math.max(1, Math.min(S.b.in ? 14 : 4, Math.round(area / (S.b.in ? 220 : 300))));
        if (low) units = S.b.in ? Math.ceil(units / 2) : 0;
        for (let g = 0; g < units;) {
          const row = Math.min(units - g, 1 + Math.floor(rand() * 3));
          const r = .55 * row + .4;
          if (!put(r, () => {
            w.box(0, 0, 0, row * 1.1 + .2, .15, 1.0, C.steel);
            for (let j = 0; j < row; j++) {
              const x = (j - (row - 1) / 2) * 1.1;
              w.box(x, .15, 0, 1.0, .85, .7, C.ac, C.acTop);
              w.disc(x, 1.005, 0, .3, 8, C.fan);
              w.box(x, .3, .36, .8, .5, .01, C.grille);
            }
          })) break;
          g += row; stats.ac += row; any = true;
        }
        // 환기구, 배기 덕트 몇 개
        const vents = low && !S.b.in ? 0 : Math.min(S.b.in ? 5 : 1, Math.floor(area / 400) + (rand() < .5 ? 1 : 0));
        for (let i = 0; i < vents; i++) if (put(.5, () => {
          if (rand() < .6) { w.cyl(0, 0, 0, .18, 1.1, 8, C.pipe); w.cyl(0, 1.1, 0, .3, .12, 8, C.pipe, C.pipe); }
          else { w.box(0, 0, 0, .7, .7, .7, C.duct, C.acTop); w.box(0, .7, 0, .9, .08, .9, C.acTop); }
        })) { stats.vent++; any = true; }
        if (any) stats.buildings++;
      }
      const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: .05 });
      const group = new T.Group(); group.name = "rooftop-kit";
      let triangles = 0;
      for (const [k, tw] of tiles) {
        if (!tw.pos.length) continue;
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(tw.pos, 3));
        g.setAttribute("normal", new T.Float32BufferAttribute(tw.nor, 3));
        g.setAttribute("color", new T.Float32BufferAttribute(tw.col, 3));
        g.computeBoundingSphere();
        const mesh = new T.Mesh(g, mat);
        mesh.name = "rooftop-kit-" + k;
        window.KaistDrawRanges?.(T,mesh);
        mesh.matrixAutoUpdate = false;
        mesh.castShadow = K.tier === "high"; mesh.receiveShadow = K.tier !== "low";
        group.add(mesh); triangles += tw.pos.length / 9;
      }
      if (!group.children.length) return;
      group.matrixAutoUpdate = false;
      K.scene.add(group);
      stats.triangles = triangles; stats.tiles = group.children.length;
      K.rooftops = { group, stats };
    }
    setTimeout(build, 0);
  });
})();
