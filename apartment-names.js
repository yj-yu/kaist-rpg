/* apartment-names.js: 이름 있는 아파트 단지(OSM landuse=residential, 이름에 아파트, 단지, 타운, 마을) 안의 높은 동(25m 이상) 꼭대기 벽에
   단지 이름과 동 번호를 크게 쓴다. 동 번호는 OSM 건물 이름(예: 131, 101동)에 있을 때만 쓰고 지어내지 않는다.
   - 벽은 바깥이 가장 트인 긴 변. 글자 캔버스 한 장(칸마다 단지 이름 + 동 번호), 그리기 호출 1번. ?aptnames=0 으로 끈다.
   API: KRPG.apartmentNames = { mesh, count } */
(function () {
  "use strict";
  const K = window.KRPG, T = window.THREE;
  if (!K || !T) return;
  const inside = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

  K.onBuilt(() => {
    if (new URLSearchParams(location.search).get("aptnames") === "0") return;
    setTimeout(build, 1500);
  });

  function build() {
    const areas = ((K.D && K.D.a) || []).filter(a => a.t === "residential" && a.n && a.p && /아파트|단지|타운|마을/.test(a.n) && !/^한빛/.test(a.n)); // 한빛은 district-buildings.js 끝벽 글씨가 이미 있음
    const items = [];
    for (const a of areas) {
      const short = a.n.replace(/\s*(아파트|APT)\s*$/i, "").trim() || a.n;
      for (const B of K.buildings || []) {
        if (!B.c || !B.p || B.p.length < 3 || !inside(B.c[0], B.c[1], a.p)) continue;
        const top = B.top || 0, h = top - (B.y0 || 0);
        if (h < 25) continue;
        if (B.b && B.b.district === 0 && /^1\d\d(?:;|$)/.test(B.b.n || "")) continue; // 한빛 동은 district-buildings.js 끝벽 글씨가 이미 있음
        const m = /^(\d{2,4})\s*동?$/.exec((B.b && B.b.n) || "");
        // 바깥이 트인 가장 긴 변
        let best = null;
        for (let i = 0; i < B.p.length; i++) {
          const p = B.p[i], q = B.p[(i + 1) % B.p.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
          if (L < 8) continue;
          let nx = (q[1] - p[1]) / L, nz = -(q[0] - p[0]) / L;
          const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
          if (inside(mx + nx * .5, mz + nz * .5, B.p)) { nx = -nx; nz = -nz; }
          let open = 0;
          for (let s = 3; s <= 30; s += 3) { const o = K.buildingAt && K.buildingAt(mx + nx * s, mz + nz * s); if (o && o !== B && o.b !== B.b) break; open = s; }
          const score = L + open;
          if (!best || score > best.score) best = { score, mx, mz, nx, nz, L };
        }
        if (!best) continue;
        items.push({ name: short, dong: m ? m[1] : "", w: best, y: top - 4 });
      }
    }
    if (!items.length) return;
    const S = 1024, CW = 256, CH = 128, cols = 4, rows = 8, cv = document.createElement("canvas");
    cv.width = cv.height = S; const c = cv.getContext("2d");
    const cells = new Map();
    const pos = [], uv = [], nor = [], idx = [];
    for (const it of items) {
      const key = it.name + "|" + it.dong;
      if (!cells.has(key)) {
        if (cells.size >= cols * rows) continue;
        const i = cells.size, x0 = (i % cols) * CW, y0 = Math.floor(i / cols) * CH;
        cells.set(key, i);
        c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#2b3f6b";
        c.font = '800 40px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
        const fit = (t, y, max) => { const tw = c.measureText(t).width, k = Math.min(1, max / tw); c.save(); c.translate(x0 + CW / 2, y); c.scale(k, 1); c.fillText(t, 0, 0); c.restore(); };
        if (it.dong) { fit(it.name, y0 + 30, CW - 16); c.font = '900 62px system-ui,sans-serif'; fit(it.dong, y0 + 88, CW - 16); }
        else { c.font = '900 76px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif'; fit(it.name, y0 + CH / 2, CW - 12); }
      }
      const i = cells.get(key), x0 = (i % cols) * CW, y0 = Math.floor(i / cols) * CH;
      const { mx, mz, nx, nz, L } = it.w, hw = Math.min(L * .35, 9), hh = hw / 2, rx = nz, rz = -nx; // 밖에서 볼 때 오른쪽
      const ox = mx + nx * .5, oz = mz + nz * .5, base = pos.length / 3;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(ox + rx * a * hw, it.y + b * hh, oz + rz * a * hw); nor.push(nx, 0, nz); }
      uv.push(x0 / S, 1 - (y0 + CH) / S, (x0 + CW) / S, 1 - (y0 + CH) / S, (x0 + CW) / S, 1 - y0 / S, x0 / S, 1 - y0 / S);
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeBoundingSphere();
    const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ map, transparent: true, alphaTest: .35, depthWrite: false }));
    mesh.name = "apartment-names";
    K.scene.add(mesh);
    K.apartmentNames = { mesh, count: items.length };
  }
})();
