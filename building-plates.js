// 건물 번호판: 정면 간판(campus-realism의 campus-signs)이 없는 교내 번호 건물에 번호와 이름을 적은 판을 단다.
// 판은 가장 가까운 길을 바라보는 벽 한가운데, 땅에서 3m 남짓 높이에 붙인다. 글자 캔버스 한 장, 그리기 호출 1번.
// ?plates=0 으로 끈다. K.buildingPlates = { mesh, list }
(() => {
  const K = window.KRPG, T = window.THREE;
  if (!K || !T) return;
  const WALK = new Set(["footway", "pedestrian", "path", "living_street", "service", "residential", "unclassified", "tertiary", "secondary", "primary", "cycleway", "steps"]);

  K.onBuilt(() => {
    if (new URLSearchParams(location.search).get("plates") === "0") return;
    let tries = 0;
    const wait = () => {
      // campus-realism이 간판을 다 만든 뒤에 빈 건물만 고른다(최대 10초 기다림).
      let found = false;
      K.scene.traverse(o => { if (o.name === "campus-signs") found = true; });
      if (!found && ++tries < 20) return setTimeout(wait, 500);
      build();
    };
    setTimeout(wait, 800);
  });

  function signedBoxes() {
    K.scene.updateMatrixWorld(true);
    const pts = [], v = new T.Vector3();
    K.scene.traverse(o => {
      if (o.name !== "campus-signs") return;
      const pos = o.geometry.attributes.position;
      for (let i = 0; i < pos.count; i += 4) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); pts.push([v.x, v.z]); }
    });
    return pts;
  }

  const inside = (x, z, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

  // 벽마다 바깥 방향으로 걸어 나가 가장 먼저 길에 닿는 벽을 고른다.
  function pickWall(B) {
    const p = B.p; let best = null;
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
      if (len < 7) continue;
      const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
      let nx = dz / len, nz = -dx / len;
      if (inside(mx + nx * .6, mz + nz * .6, p)) { nx = -nx; nz = -nz; }
      if (inside(mx + nx * .6, mz + nz * .6, p)) continue;
      // 바로 앞이 다른 건물이면 붙은 벽이다.
      const front = K.buildingAt && K.buildingAt(mx + nx * 1.5, mz + nz * 1.5);
      if (front && front !== B && front.b !== B.b) continue;
      let d = 40;
      for (let s = 2; s < 40; s += 2) {
        const r = K.roadAt(mx + nx * s, mz + nz * s);
        if (r && WALK.has(r.type)) { d = s; break; }
        const hit = K.buildingAt && K.buildingAt(mx + nx * s, mz + nz * s);
        if (hit && hit !== B && hit.b !== B.b) break;
      }
      const score = d - Math.min(len, 40) * .15;
      if (!best || score < best.score) best = { score, mx, mz, nx, nz, len, d };
    }
    return best && best.d < 40 ? best : null;
  }

  function build() {
    const signed = signedBoxes(), list = [];
    for (const B of K.buildings || []) {
      const b = B.b;
      if (!b || !b.in || !b.d || !B.p || B.p.length < 3) continue;
      const xs = B.p.map(q => q[0]), zs = B.p.map(q => q[1]);
      const x0 = Math.min(...xs) - 1, x1 = Math.max(...xs) + 1, z0 = Math.min(...zs) - 1, z1 = Math.max(...zs) + 1;
      if (signed.some(q => q[0] > x0 && q[0] < x1 && q[1] > z0 && q[1] < z1)) continue;
      // 같은 번호의 다른 조각에 이미 달았으면 건너뛴다.
      if (list.some(e => e.code === b.d)) continue;
      const w = pickWall(B); if (!w) continue;
      const top = B.top != null ? B.top : (B.y0 || 0) + (b.h || 10);
      const g = K.hAt(w.mx + w.nx * .8, w.mz + w.nz * .8);
      const y = Math.min(g + 3.3, top - .8);
      if (y < g + 2) continue;
      const name = (window.I18N && I18N.lang === "en" && b.en ? b.en.replace(/\s*\([^)]*\)\s*$/, "") : b.n) || "";
      list.push({ code: b.d, name, w, y });
    }
    if (!list.length) return;

    // 글자 캔버스: 칸 256x64, 4열 16행.
    const S = 1024, CW = 256, CH = 64, cv = document.createElement("canvas");
    cv.width = cv.height = S; const c = cv.getContext("2d");
    const pos = [], uv = [], nor = [], idx = [];
    list.slice(0, 64).forEach((e, i) => {
      const cx = (i % 4) * CW, cy = Math.floor(i / 4) * CH;
      c.fillStyle = "#28363d"; c.fillRect(cx, cy, CW, CH);
      c.fillStyle = "#c9a54a"; c.fillRect(cx, cy + CH - 5, CW, 5);
      c.fillStyle = "#ffffff"; c.textBaseline = "middle";
      c.font = '800 34px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
      const cwid = c.measureText(e.code).width; c.fillText(e.code, cx + 10, cy + CH / 2 - 2);
      const room = CW - cwid - 30;
      if (e.name && room > 40) {
        c.font = '600 19px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
        const tw = c.measureText(e.name).width, k = Math.min(1, room / tw);
        c.save(); c.translate(cx + cwid + 20, cy + CH / 2 - 2); c.scale(k, 1); c.fillStyle = "#e7ece9"; c.fillText(e.name, 0, 0); c.restore();
      }
      // 판 크기: 2.6m x 0.65m, 벽에서 12cm 띄운다(창틀 돌출 위).
      const { mx, mz, nx, nz } = e.w, hw = 1.3, hh = .325, off = .12;
      const tx = -nz, tz = nx; // 벽을 바라볼 때 오른쪽
      const bx = mx + nx * off, bz = mz + nz * off, base = pos.length / 3;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        pos.push(bx - tx * u * hw, e.y + v * hh, bz - tz * u * hw);
        nor.push(nx, 0, nz);
      }
      const u0 = cx / S, u1 = (cx + CW) / S, v0 = 1 - (cy + CH) / S, v1 = 1 - cy / S;
      uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeBoundingSphere();
    const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    const mesh = new T.Mesh(geo, new T.MeshLambertMaterial({ map, side: T.DoubleSide }));
    mesh.name = "building-plates";
    K.scene.add(mesh);
    K.buildingPlates = { mesh, list };
  }
})();
