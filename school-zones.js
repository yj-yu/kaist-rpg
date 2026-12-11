/* school-zones.js: 초등학교, 유치원(OSM school 중 이름에 초등, kindergarten) 둘레 200m를 어린이 보호구역으로 보고,
   차도가 구역으로 들어가는 자리마다 들어가는 차로에 붉은 포장과 흰 글씨 "어린이 보호구역", 길가에 보호구역 표지(제한 속도 30)를 세운다.
   - 글씨는 가까운 줄부터 읽게(어린이가 앞, 보호구역이 뒤). 우측 통행이라 진행 방향 오른쪽 차로에 칠한다.
   - 글자 캔버스 한 장(바닥 칠과 표지 앞뒤), 기둥 정점색 메시. 그리기 호출 2번. 기둥 보행 충돌. ?schoolzones=0 으로 끈다.
   API: KRPG.schoolZones = { group, count, zones } */
(function () {
  "use strict";
  const K = window.KRPG, T = window.THREE;
  if (!K || !T) return;
  const DRIVE = new Set(["primary", "primary_link", "secondary", "secondary_link", "tertiary", "tertiary_link", "residential", "unclassified", "living_street"]);
  const R = 200, STEP = 2;

  K.onBuilt(() => {
    if (new URLSearchParams(location.search).get("schoolzones") === "0") return;
    setTimeout(build, 1800); // 횡단보도 표지(1600ms) 뒤
  });

  function drivable(x, z) { const r = K.roadAt(x, z); return !!(r && DRIVE.has(r.type) && !r.bridge); }
  function roadY(x, z) { const r = K.roadAt(x, z); return r && Number.isFinite(r.surfaceY) ? r.surfaceY : K.hAt(x, z); }

  function build() {
    const Kit = window.KaistBuildKit;
    if (!Kit || !K.D) return;
    const zones = (K.D.a || []).filter(a => a.p && a.p.length > 2 && (a.t === "kindergarten" || (a.t === "school" && /초등/.test(a.n || ""))));
    if (!zones.length) return;
    const dist = (x, z) => { let m = Infinity; for (const a of zones) m = Math.min(m, Kit.inPoly(x, z, a.p) ? 0 : Kit.edgeDist(x, z, a.p)); return m; };

    // 구역으로 들어가는 자리: 차도 선을 2m 간격으로 걷다 밖에서 안으로 바뀌는 곳(거꾸로 걸을 때도 셈)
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
      if (!drivable(e.x, e.z) || !drivable(e.x + e.dx * 10, e.z + e.dz * 10)) continue;
      if (taken.some(t => Math.hypot(t[0] - e.x, t[1] - e.z) < 20 && t[2] * e.dx + t[3] * e.dz > .5)) continue;
      const rx = -e.dz, rz = e.dx; // 진행 방향 오른쪽
      let wr = 0; while (wr < 8 && drivable(e.x + rx * (wr + .25), e.z + rz * (wr + .25))) wr += .25;
      let wl = 0; while (wl < 8 && drivable(e.x - rx * (wl + .25), e.z - rz * (wl + .25))) wl += .25;
      if (wr + wl < 3 || wr >= 8) continue;
      taken.push([e.x, e.z, e.dx, e.dz]);
      const a = wr >= 2.6 ? .2 : -wl + .3, b = wr - .3, len = 9;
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

    // 그림 한 장 512x256: 왼쪽 256은 바닥 칠, 다음 128은 표지 앞면, 끝 128은 뒷면
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
    const c = cv.getContext("2d");
    c.fillStyle = "#a8322b"; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#f4f1ea"; c.textAlign = "center"; c.textBaseline = "middle";
    const fit = (t, y, px) => { c.font = `900 ${px}px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif`; const k = Math.min(1, 220 / c.measureText(t).width); c.save(); c.translate(128, y); c.scale(k, 1); c.fillText(t, 0, 0); c.restore(); };
    fit(I18N_L("보호구역", "SCHOOL"), 70, 86);
    fit(I18N_L("어린이", "ZONE"), 186, 96);
    // 표지 앞면: 위는 제한 속도 30, 아래는 노란 판 "어린이 보호구역"
    c.fillStyle = "#ffffff"; c.fillRect(256, 0, 128, 256);
    c.fillStyle = "#d32a24"; c.beginPath(); c.arc(320, 62, 54, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(320, 62, 41, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#1d1d1d"; c.font = '900 50px system-ui,sans-serif'; c.fillText("30", 320, 65);
    c.fillStyle = "#f2c230"; c.fillRect(262, 128, 116, 122);
    c.strokeStyle = "#1d1d1d"; c.lineWidth = 4; c.strokeRect(266, 132, 108, 114);
    c.fillStyle = "#1d1d1d";
    const sfit = (t, y) => { c.font = '800 30px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif'; const k = Math.min(1, 96 / c.measureText(t).width); c.save(); c.translate(320, y); c.scale(k, 1); c.fillText(t, 0, 0); c.restore(); };
    sfit(I18N_L("어린이", "SCHOOL"), 168); sfit(I18N_L("보호구역", "ZONE"), 210);
    c.fillStyle = "#a7adb0"; c.fillRect(384, 0, 128, 256);

    const pos = [], uv = [], nor = [], idx = [];
    const quad = (p, u, n) => { const base = pos.length / 3; for (const q of p) pos.push(...q); for (const q of u) uv.push(...q); for (let i = 0; i < 4; i++) nor.push(...n); idx.push(base, base + 1, base + 2, base, base + 2, base + 3); };
    for (const d of decals) {
      const pt = (s, f) => { const x = d.x + d.rx * s + d.dx * f, z = d.z + d.rz * s + d.dz * f; return [x, roadY(x, z) + .035, z]; };
      // 가까운 쪽이 그림 아래(v=0), 운전자 왼쪽이 u=0
      quad([pt(d.a, 0), pt(d.b, 0), pt(d.b, d.len), pt(d.a, d.len)], [[0, 0], [.5, 0], [.5, 1], [0, 1]], [0, 1, 0]);
    }
    const hw = .3, hh = .6;
    for (const f of faces) {
      for (const [side, u0, u1] of [[1, .5, .75], [-1, .75, 1]]) {
        const fx = f.fx * side, fz = f.fz * side, vx = fz, vz = -fx, ox = f.x + fx * .03, oz = f.z + fz * .03;
        quad([[ox - vx * hw, f.y - hh, oz - vz * hw], [ox + vx * hw, f.y - hh, oz + vz * hw], [ox + vx * hw, f.y + hh, oz + vz * hw], [ox - vx * hw, f.y + hh, oz - vz * hw]],
          [[u0, 0], [u1, 0], [u1, 1], [u0, 1]], [fx, 0, fz]);
      }
    }
    const group = new T.Group(); group.name = "school-zones";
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
    const mesh = new T.Mesh(sg, new T.MeshLambertMaterial({ map, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    mesh.name = "school-zones-paint";
    group.add(mesh);
    K.scene.add(group);
    if (window.KaistProps && KaistProps.solid) KaistProps.solid(K, solids);
    K.schoolZones = { group, count: decals.length, spots: decals.map(d => ({ x: d.x, z: d.z, dx: d.dx, dz: d.dz })), signs: faces.length, zones: zones.map(a => a.n || a.t) };
  }

  function I18N_L(ko, en) { return window.I18N && I18N.L ? I18N.L(ko, en) : ko; }
})();
