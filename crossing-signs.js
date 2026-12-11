/* crossing-signs.js: 신호등 없이 표시만 된 횡단보도(OSM crossing=marked, uncontrolled)에 횡단보도 표지(파란 네모, 흰 세모 안 걷는 사람)를 세운다.
   - 자리마다 차도 방향을 K.roadAt으로 재고, 양쪽 보도 끝에 기둥 하나씩. 표지는 그 쪽 차로로 다가오는 차를 본다(우측 통행). 뒷면은 회색.
   - 신호등(traffic-lights.js) 기둥과 4m 안이면 세우지 않는다. 표지 글자 캔버스 한 칸, 기둥 정점색 메시. 그리기 호출 2번. 기둥 보행 충돌.
   ?crosssigns=0 으로 끈다. API: KRPG.crossingSigns = { group, count } */
(function () {
  "use strict";
  const K = window.KRPG, T = window.THREE;
  if (!K || !T) return;
  const DRIVE = new Set(["primary", "primary_link", "secondary", "secondary_link", "tertiary", "tertiary_link", "residential", "unclassified", "service", "living_street"]);
  const KINDS = new Set(["marked", "uncontrolled"]);

  K.onBuilt(() => {
    if (new URLSearchParams(location.search).get("crosssigns") === "0") return;
    setTimeout(build, 1600); // 신호등(1000ms) 뒤
  });

  function drivable(x, z) { const r = K.roadAt(x, z); return !!(r && DRIVE.has(r.type) && !r.bridge); }

  function build() {
    const Kit = window.KaistBuildKit, RD = window.KaistRoadData;
    if (!Kit || !RD) return;
    const taken = [];
    for (const s of (K.trafficLights && K.trafficLights.sites) || []) taken.push([s.x, s.z]);
    const W = Kit.writer(), pole = Kit.rgb("#9aa2a5");
    const faces = [], solids = [];
    for (const n of RD.crossings || []) {
      if (!KINDS.has(n.crossing) || n.markings === "no" || !drivable(n.x, n.z)) continue;
      if (taken.some(t => Math.hypot(t[0] - n.x, t[1] - n.z) < 12)) continue;
      let best = 0, ang = 0;
      for (let a = 0; a < 180; a += 7.5) {
        const r = a * Math.PI / 180, dx = Math.cos(r), dz = Math.sin(r);
        let run = 0;
        for (const s of [1, -1]) for (let d = 1; d <= 18; d++) { if (!drivable(n.x + dx * d * s, n.z + dz * d * s)) break; run++; }
        if (run > best) { best = run; ang = r; }
      }
      if (best < 8) continue;
      const nx = -Math.sin(ang), nz = Math.cos(ang);
      for (const side of [1, -1]) {
        let d = 0; while (d < 12 && drivable(n.x + nx * side * d, n.z + nz * side * d)) d += .5;
        if (d >= 12 || d < 1.5) continue;
        const sx = nx * side, sz = nz * side, vx = sz, vz = -sx; // 이 쪽 차로 진행 방향(보도가 오른쪽)
        // 횡단보도 바로 앞(차가 오는 쪽 2.5m) 보도 끝
        const px = n.x + sx * (d + .5) - vx * 2.5, pz = n.z + sz * (d + .5) - vz * 2.5;
        if (taken.some(t => Math.hypot(t[0] - px, t[1] - pz) < 4)) continue;
        if (K.buildingAt && K.buildingAt(px, pz)) continue;
        taken.push([px, pz]);
        const y = K.hAt(px, pz);
        W.at(px, y, pz, 0); W.cyl(0, 0, 0, .04, 2.55, 6, pole);
        faces.push({ x: px, y: y + 2.25, z: pz, fx: -vx, fz: -vz });
        solids.push({ x: px, z: pz, yaw: 0, hw: .09, hd: .09 });
      }
    }
    if (!faces.length) return;
    const group = new T.Group(); group.name = "crossing-signs";
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(W.pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(W.nor, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(W.col, 3));
    g.computeBoundingSphere();
    group.add(new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .4 })));

    // 표지 그림(128x128): 왼쪽 반은 앞면, 오른쪽 반은 회색 뒷면.
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
    const c = cv.getContext("2d");
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#1e56a8"; c.fillRect(5, 5, 118, 118);
    c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(64, 16); c.lineTo(112, 104); c.lineTo(16, 104); c.closePath(); c.fill();
    // 걷는 사람
    c.fillStyle = "#1d1d1d"; c.beginPath(); c.arc(62, 46, 7, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#1d1d1d"; c.lineWidth = 7; c.lineCap = "round";
    c.beginPath(); c.moveTo(61, 55); c.lineTo(57, 76); c.lineTo(48, 94); c.moveTo(57, 76); c.lineTo(68, 94); c.moveTo(60, 60); c.lineTo(48, 70); c.moveTo(60, 60); c.lineTo(72, 68); c.stroke();
    // 발밑 줄무늬(횡단보도)
    c.fillStyle = "#1d1d1d"; for (let i = 0; i < 5; i++) c.fillRect(34 + i * 13, 97, 8, 4);
    c.fillStyle = "#a7adb0"; c.fillRect(128, 0, 128, 128);
    const pos = [], uv = [], nor = [], idx = [], hw = .3;
    for (const f of faces) {
      for (const [side, u0, u1] of [[1, 0, .5], [-1, .5, 1]]) {
        const fx = f.fx * side, fz = f.fz * side, rx = fz, rz = -fx;
        const base = pos.length / 3, ox = f.x + fx * .03, oz = f.z + fz * .03;
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(ox + rx * a * hw, f.y + b * hw, oz + rz * a * hw); nor.push(fx, 0, fz); }
        uv.push(u0, 0, u1, 0, u1, 1, u0, 1);
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
    const sg = new T.BufferGeometry();
    sg.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    sg.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    sg.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    sg.setIndex(idx); sg.computeBoundingSphere();
    const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    const signs = new T.Mesh(sg, new T.MeshLambertMaterial({ map }));
    signs.name = "crossing-signs-faces";
    group.add(signs);
    K.scene.add(group);
    if (window.KaistProps && KaistProps.solid) KaistProps.solid(K, solids);
    K.crossingSigns = { group, count: faces.length };
  }
})();
