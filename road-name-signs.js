/* road-name-signs.js: 이름 있는 찻길이 다른 찻길과 만나는 곳에 파란 도로명판 기둥을 세운다.
   - 지도(K.D.r)의 이름 있는 찻길마다 교차점(꼭짓점 공유)을 찾고, 같은 이름은 150m 안에 하나만. 판은 교차점에서 그 길을 따라 7m 들어간
     오른쪽 보도 끝에 길과 나란히 선다(양면). 글자는 도로 이름.
   - 글자 캔버스 한 장(이름마다 한 칸), 기둥은 정점색 메시. 그리기 호출 2번. 기둥은 보행 충돌. ?roadsigns=0 으로 끈다.
   API: KRPG.roadNameSigns = { group, signs } */
(function () {
  "use strict";
  const K = window.KRPG, T = window.THREE;
  if (!K || !T) return;
  const DRIVE = new Set(["primary", "primary_link", "secondary", "secondary_link", "tertiary", "tertiary_link", "residential", "unclassified", "living_street", "service"]);
  const NAMED = new Set(["primary", "secondary", "tertiary", "residential", "unclassified", "living_street"]);

  K.onBuilt(() => {
    if (new URLSearchParams(location.search).get("roadsigns") === "0") return;
    setTimeout(build, 1300);
  });

  function build() {
    const Kit = window.KaistBuildKit; if (!Kit) return;
    const roads = ((K.D && K.D.r) || []).filter(r => r.p && r.p.length > 1 && !r.tu && DRIVE.has(r.t));
    const key = p => Math.round(p[0] * 2) + ":" + Math.round(p[1] * 2);
    const at = new Map();
    roads.forEach((r, i) => r.p.forEach(p => { const k = key(p); if (!at.has(k)) at.set(k, new Set()); at.get(k).add(i); }));
    const drivable = (x, z) => { const q = K.roadAt(x, z); return !!(q && DRIVE.has(q.type) && !q.bridge); };
    const W = Kit.writer(), rgb = Kit.rgb, pole = rgb("#8d969a");
    const signs = [], solids = [], names = new Map();
    roads.forEach((r, i) => {
      if (!r.n || !NAMED.has(r.t)) return;
      for (let j = 0; j < r.p.length; j++) {
        const set = at.get(key(r.p[j]));
        if (!set || set.size < 2) continue;
        // 들어가는 방향: 교차점에서 이 길의 다음(또는 앞) 꼭짓점 쪽.
        const q = r.p[j + 1] || r.p[j - 1], dx = q[0] - r.p[j][0], dz = q[1] - r.p[j][1], L = Math.hypot(dx, dz);
        if (L < 8) continue;
        const ux = dx / L, uz = dz / L, cx = r.p[j][0] + ux * 7, cz = r.p[j][1] + uz * 7;
        if (signs.some(s => s.name === r.n && Math.hypot(s.x - cx, s.z - cz) < 150)) continue;
        // 오른쪽 보도 끝(진행 방향 오른쪽 = (−uz, ux))
        const sx = -uz, sz = ux;
        let d = 0; while (d < 14 && drivable(cx + sx * d, cz + sz * d)) d += .5;
        if (d >= 14 || d < 1.5) continue;
        const px = cx + sx * (d + .6), pz = cz + sz * (d + .6);
        if (K.buildingAt && K.buildingAt(px, pz)) continue;
        if (signs.some(s => Math.hypot(s.x - px, s.z - pz) < 4)) continue;
        if (!names.has(r.n)) names.set(r.n, names.size);
        signs.push({ name: r.n, x: px, z: pz, ux, uz, y: K.hAt(px, pz) });
        solids.push({ x: px, z: pz, yaw: 0, hw: .1, hd: .1 });
      }
    });
    if (!signs.length) return;
    // 기둥
    for (const s of signs) { W.at(s.x, s.y, s.z, 0); W.cyl(0, 0, 0, .05, 2.9, 6, pole); }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(W.pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(W.nor, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(W.col, 3));
    g.computeBoundingSphere();
    const group = new T.Group(); group.name = "road-name-signs";
    group.add(new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .4 })));

    // 판 글자: 칸 256x64, 4열 16행.
    const S = 1024, CW = 256, CH = 64, cv = document.createElement("canvas"); cv.width = cv.height = S;
    const c = cv.getContext("2d");
    for (const [name, i] of names) {
      if (i >= 64) break;
      const x0 = (i % 4) * CW, y0 = Math.floor(i / 4) * CH;
      c.fillStyle = "#1f4f97"; c.fillRect(x0, y0, CW, CH);
      c.strokeStyle = "#ffffff"; c.lineWidth = 3; c.strokeRect(x0 + 4, y0 + 4, CW - 8, CH - 8);
      c.fillStyle = "#ffffff"; c.textBaseline = "middle";
      c.font = '700 30px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
      const tw = c.measureText(name).width, k = Math.min(1, (CW - 28) / tw);
      c.textAlign = "center"; c.save(); c.translate(x0 + CW / 2, y0 + CH / 2 + 1); c.scale(k, 1); c.fillText(name, 0, 0); c.restore();
    }
    const pos = [], uv = [], nor = [], idx = [];
    for (const s of signs) {
      const i = names.get(s.name); if (i >= 64) continue;
      const x0 = (i % 4) * CW, y0 = Math.floor(i / 4) * CH;
      const u0 = x0 / S, u1 = (x0 + CW) / S, v0 = 1 - (y0 + CH) / S, v1 = 1 - y0 / S;
      // 판은 길과 나란히, 양면(보도 쪽과 차도 쪽)에 따로 붙여 글자가 뒤집히지 않게 한다.
      const hw = .7, hh = .175, y = s.y + 2.6, nx = -s.uz, nz = s.ux; // 판 앞면 법선: 길 오른쪽(보도 쪽)
      for (const side of [1, -1]) {
        // 앞면(side 1)은 보도 쪽에서, 뒷면(side -1)은 차도 쪽에서 본다.
        const fx = nx * side, fz = nz * side, rx = fz, rz = -fx; // 보는 사람(앞면 쪽에서 -f를 봄)의 오른쪽
        const base = pos.length / 3, ox = s.x + fx * .04, oz = s.z + fz * .04;
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          pos.push(ox + rx * a * hw, y + b * hh, oz + rz * a * hw);
          nor.push(fx, 0, fz);
        }
        uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
    const sg = new T.BufferGeometry();
    sg.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    sg.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    sg.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    sg.setIndex(idx); sg.computeBoundingSphere();
    const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    const plates = new T.Mesh(sg, new T.MeshLambertMaterial({ map, side: T.FrontSide }));
    plates.name = "road-name-signs-plates";
    group.add(plates);
    K.scene.add(group);
    if (window.KaistProps && KaistProps.solid) KaistProps.solid(K, solids);
    K.roadNameSigns = { group, signs };
  }
})();
