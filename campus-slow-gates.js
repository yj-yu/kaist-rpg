/* campus-slow-gates.js: 차도가 KAIST 캠퍼스 경계(campus.json campus 다각형) 안으로 들어가는 자리마다
   들어가는 차로에 흰 글씨 "천천히"를 칠하고, 길가에 서행 표지(빨간 테 거꾸로 세모)를 세운다. 캠퍼스는 걷는 사람이 많은 곳이라서.
   - school-zones.js와 같은 방법(우측 통행, 진행 방향 오른쪽 차로). 그리기 호출 2번. 기둥 보행 충돌. ?slowgates=0 으로 끈다.
   API: KRPG.campusSlowGates = { group, count, signs, spots } */
(function () {
  "use strict";
  const K = window.KRPG, T = window.THREE;
  if (!K || !T) return;
  const DRIVE = new Set(["primary", "primary_link", "secondary", "secondary_link", "tertiary", "tertiary_link", "residential", "unclassified", "living_street"]);
  const R = 0, STEP = 2;

  K.onBuilt(() => {
    if (new URLSearchParams(location.search).get("slowgates") === "0") return;
    setTimeout(build, 1900); // 어린이 보호구역(1800ms) 뒤
  });

  function drivable(x, z) { const r = K.roadAt(x, z); return !!(r && DRIVE.has(r.type) && !r.bridge); }
  function roadY(x, z) { const r = K.roadAt(x, z); return r && Number.isFinite(r.surfaceY) ? r.surfaceY : K.hAt(x, z); }

  function build() {
    const Kit = window.KaistBuildKit;
    if (!Kit || !K.D) return;
    const zones = (K.D.campus || []).filter(p => p && p.length > 2);
    if (!zones.length) return;
    const dist = (x, z) => zones.some(p => Kit.inPoly(x, z, p)) ? 0 : Infinity;

    // 캠퍼스로 들어가는 자리: 차도 선을 2m 간격으로 걷다 밖에서 안으로 바뀌는 곳(거꾸로 걸을 때도 셈)
    const entries = [];
    for (const r of K.D.r || []) {
      if (!DRIVE.has(r.t) || !r.p || r.p.length < 2) continue;
      const pts = [];
      for (let i = 0; i + 1 < r.p.length; i++) {
        const a = r.p[i], b = r.p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / STEP));
        for (let k = 0; k < n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
      }
      pts.push(r.p[r.p.length - 1]);
      if (pts.length < 8) continue;
      let prev = dist(pts[0][0], pts[0][1]) <= R;
      for (let i = 1; i < pts.length; i++) {
        const cur = dist(pts[i][0], pts[i][1]) <= R;
        if (cur !== prev) {
          const fwd = cur, j = fwd ? i : i - 1, k = fwd ? Math.min(pts.length - 1, j + 3) : Math.max(0, j - 3);
          const dx = pts[k][0] - pts[j][0], dz = pts[k][1] - pts[j][1], L = Math.hypot(dx, dz);
          if (L > 1) entries.push({ x: pts[j][0], z: pts[j][1], dx: dx / L, dz: dz / L });
        }
        prev = cur;
      }
    }

    const W = Kit.writer(), pole = Kit.rgb("#9aa2a5"), taken = [];
    const decals = [], faces = [], solids = [];
    for (const e of entries) {
      // 경계에서 8m 안쪽에 칠한다(문 차단기와 겹치지 않게)
      e.x += e.dx * 8; e.z += e.dz * 8;
      if (!drivable(e.x, e.z) || !drivable(e.x + e.dx * 7, e.z + e.dz * 7)) continue;
      if (taken.some(t => Math.hypot(t[0] - e.x, t[1] - e.z) < 20 && t[2] * e.dx + t[3] * e.dz > .5)) continue;
      const rx = -e.dz, rz = e.dx; // 진행 방향 오른쪽
      let wr = 0; while (wr < 8 && drivable(e.x + rx * (wr + .25), e.z + rz * (wr + .25))) wr += .25;
      let wl = 0; while (wl < 8 && drivable(e.x - rx * (wl + .25), e.z - rz * (wl + .25))) wl += .25;
      if (wr + wl < 3 || wr >= 8) continue;
      taken.push([e.x, e.z, e.dx, e.dz]);
      const a = wr >= 2.6 ? .2 : -wl + .3, b = wr - .3, len = 6;
      decals.push({ x: e.x, z: e.z, dx: e.dx, dz: e.dz, rx, rz, a, b, len });
      // 표지: 칠 시작 1m 앞, 오른쪽 길가
      const px = e.x + rx * (wr + .6) - e.dx, pz = e.z + rz * (wr + .6) - e.dz;
      if ((K.buildingAt && K.buildingAt(px, pz)) || drivable(px, pz)) continue;
      const y = K.hAt(px, pz);
      W.at(px, y, pz, 0); W.cyl(0, 0, 0, .04, 2.9, 6, pole);
      faces.push({ x: px, y: y + 2.35, z: pz, fx: -e.dx, fz: -e.dz });
      solids.push({ x: px, z: pz, yaw: 0, hw: .09, hd: .09 });
    }
    if (!decals.length) return;

    // 그림 한 장 512x256: 왼쪽 256은 바닥 글씨(바탕 투명), 다음 128은 서행 표지 앞면, 끝 128은 뒷면
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
    const c = cv.getContext("2d");
    c.fillStyle = "#f4f1ea"; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = '900 110px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    { const t = I18N_L("천천히", "SLOW"), k = Math.min(1, 230 / c.measureText(t).width); c.save(); c.translate(128, 128); c.scale(k, 1.6); c.fillText(t, 0, 0); c.restore(); }
    // 서행 표지: 빨간 테 거꾸로 세모, 안은 흰 바탕에 검은 글씨
    const tri = (m) => { c.beginPath(); c.moveTo(256 + m, 40 + m * .6); c.lineTo(384 - m, 40 + m * .6); c.lineTo(320, 150 - m * 1.1); c.closePath(); c.fill(); };
    c.fillStyle = "#d32a24"; tri(4); c.fillStyle = "#ffffff"; tri(17);
    c.fillStyle = "#1d1d1d"; c.font = '800 26px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    { const t = I18N_L("천천히", "SLOW"), k = Math.min(1, 70 / c.measureText(t).width); c.save(); c.translate(320, 70); c.scale(k, 1); c.fillText(t, 0, 0); c.restore(); }
    c.fillStyle = "#a7adb0"; c.fillRect(384, 40, 128, 112);
    const pos = [], uv = [], nor = [], idx = [];
    const quad = (p, u, n) => { const base = pos.length / 3; for (const q of p) pos.push(...q); for (const q of u) uv.push(...q); for (let i = 0; i < 4; i++) nor.push(...n); idx.push(base, base + 1, base + 2, base, base + 2, base + 3); };
    for (const d of decals) {
      const pt = (s, f) => { const x = d.x + d.rx * s + d.dx * f, z = d.z + d.rz * s + d.dz * f; return [x, roadY(x, z) + .035, z]; };
      // 가까운 쪽이 그림 아래(v=0), 운전자 왼쪽이 u=0
      quad([pt(d.a, 0), pt(d.b, 0), pt(d.b, d.len), pt(d.a, d.len)], [[0, 0], [.5, 0], [.5, 1], [0, 1]], [0, 1, 0]);
    }
    const hw = .45, hh = .39;
    for (const f of faces) {
      for (const [side, u0, u1] of [[1, .5, .75], [-1, .75, 1]]) {
        const fx = f.fx * side, fz = f.fz * side, vx = fz, vz = -fx, ox = f.x + fx * .03, oz = f.z + fz * .03;
        quad([[ox - vx * hw, f.y - hh, oz - vz * hw], [ox + vx * hw, f.y - hh, oz + vz * hw], [ox + vx * hw, f.y + hh, oz + vz * hw], [ox - vx * hw, f.y + hh, oz - vz * hw]],
          [[u0, 1 - 152 / 256], [u1, 1 - 152 / 256], [u1, 1 - 38 / 256], [u0, 1 - 38 / 256]], [fx, 0, fz]);
      }
    }
    const group = new T.Group(); group.name = "campus-slow-gates";
    if (W.pos.length) {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(W.pos, 3));
      g.setAttribute("normal", new T.Float32BufferAttribute(W.nor, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(W.col, 3));
      g.computeBoundingSphere();
      group.add(new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .4 })));
    }
    const sg = new T.BufferGeometry();
    sg.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    sg.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    sg.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    sg.setIndex(idx); sg.computeBoundingSphere();
    const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
    const mesh = new T.Mesh(sg, new T.MeshLambertMaterial({ map, side: T.DoubleSide, transparent: true, alphaTest: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    mesh.name = "campus-slow-gates-paint";
    group.add(mesh);
    K.scene.add(group);
    if (window.KaistProps && KaistProps.solid) KaistProps.solid(K, solids);
    K.campusSlowGates = { group, count: decals.length, spots: decals.map(d => ({ x: d.x, z: d.z, dx: d.dx, dz: d.dz })), signs: faces.length };
  }

  function I18N_L(ko, en) { return window.I18N && I18N.L ? I18N.L(ko, en) : ko; }
})();
