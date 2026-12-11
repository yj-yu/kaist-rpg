/* campus-parking-signs.js: 교내(campus.json campus 경계 안) 주차장(OSM parking 면, 300m² 넘는 곳)마다
   차가 드나드는 쪽 가장자리에 파란 "P 주차장" 표지 기둥을 하나 세운다. 차도에서 보이게 바깥을 본다.
   - 가장자리를 2m 간격으로 걸으며 바깥 2.5m 안에 차도가 있는 자리 중 차도가 가장 넓게 닿는 곳.
   - 기둥 자리는 차도, 건물 위가 아니고 다른 기둥(신호등, 횡단보도 표지)과 4m 넘게 떨어진 곳.
   - 표지 캔버스 한 칸, 기둥 정점색 메시. 그리기 호출 2번. 기둥 보행 충돌. ?parksigns=0 으로 끈다.
   API: KRPG.parkingSigns = { group, count } */
(function () {
  "use strict";
  const K = window.KRPG, T = window.THREE;
  if (!K || !T) return;
  const DRIVE = new Set(["primary", "primary_link", "secondary", "secondary_link", "tertiary", "tertiary_link", "residential", "unclassified", "service", "living_street"]);

  K.onBuilt(() => {
    if (new URLSearchParams(location.search).get("parksigns") === "0") return;
    setTimeout(build, 2000); // 횡단보도 표지, 서행 표지 뒤
  });

  function drivable(x, z) { const r = K.roadAt(x, z); return !!(r && DRIVE.has(r.type) && !r.bridge); }

  function build() {
    const Kit = window.KaistBuildKit;
    if (!Kit || !K.D) return;
    const campus = (K.D.campus || []).filter(p => p && p.length > 2);
    const inCampus = (x, z) => campus.some(p => Kit.inPoly(x, z, p));
    const areaOf = p => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return Math.abs(s / 2); };
    const taken = [];
    for (const s of (K.trafficLights && K.trafficLights.sites) || []) taken.push([s.x, s.z]);
    const W = Kit.writer(), pole = Kit.rgb("#9aa2a5"), faces = [], solids = [];
    for (const a of K.D.a || []) {
      if (a.t !== "parking" || !a.p || a.p.length < 3 || areaOf(a.p) < 300) continue;
      let cx = 0, cz = 0; for (const q of a.p) { cx += q[0]; cz += q[1]; } cx /= a.p.length; cz /= a.p.length;
      if (!inCampus(cx, cz)) continue;
      let best = null;
      for (let i = 0; i < a.p.length; i++) {
        const A = a.p[i], B = a.p[(i + 1) % a.p.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]);
        if (L < 1) continue;
        const dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L;
        let nx = dz, nz = -dx;
        const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2;
        if (Kit.inPoly(mx + nx * .5, mz + nz * .5, a.p)) { nx = -nx; nz = -nz; }
        for (let s = 1; s < L - 1; s += 2) {
          const x = A[0] + dx * s, z = A[1] + dz * s;
          if (!drivable(x + nx * 2.5, z + nz * 2.5)) continue;
          // 차도가 바깥으로 얼마나 이어지나(넓은 길 쪽 입구를 고른다)
          let run = 0; for (let d = 2.5; d < 14 && drivable(x + nx * d, z + nz * d); d += 1) run++;
          if (!best || run > best.run) best = { x, z, nx, nz, dx, dz, run };
        }
      }
      if (!best) continue;
      // 입구 옆 1.8m, 가장자리 안쪽 0.6m
      let px = 0, pz = 0, ok = false;
      for (const side of [1, -1, 2.5, -2.5]) {
        px = best.x + best.dx * 1.8 * side - best.nx * .6; pz = best.z + best.dz * 1.8 * side - best.nz * .6;
        if (drivable(px, pz) || (K.buildingAt && K.buildingAt(px, pz)) || (window.KaistProps && KaistProps.crowded && KaistProps.crowded(K, px, pz, 1)) || taken.some(t => Math.hypot(t[0] - px, t[1] - pz) < 4)) continue;
        ok = true; break;
      }
      if (!ok) continue;
      taken.push([px, pz]);
      const y = K.hAt(px, pz);
      W.at(px, y, pz, 0); W.cyl(0, 0, 0, .045, 2.6, 6, pole);
      faces.push({ x: px, y: y + 2.15, z: pz, fx: best.nx, fz: best.nz });
      solids.push({ x: px, z: pz, yaw: 0, hw: .1, hd: .1 });
    }
    if (!faces.length) return;

    // 표지 256x128: 왼쪽 128은 앞면(파란 바탕 흰 P, 아래 주차장), 오른쪽 128은 회색 뒷면
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
    const c = cv.getContext("2d");
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#1e56a8"; c.fillRect(4, 4, 120, 120);
    c.fillStyle = "#ffffff"; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = '900 84px system-ui,sans-serif'; c.fillText("P", 64, 52);
    c.font = '800 22px system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    { const t = L("주차장", "PARKING"), k = Math.min(1, 108 / c.measureText(t).width); c.save(); c.translate(64, 106); c.scale(k, 1); c.fillText(t, 0, 0); c.restore(); }
    c.fillStyle = "#a7adb0"; c.fillRect(128, 0, 128, 128);
    const pos = [], uv = [], nor = [], idx = [], hw = .32;
    for (const f of faces) {
      for (const [side, u0, u1] of [[1, 0, .5], [-1, .5, 1]]) {
        const fx = f.fx * side, fz = f.fz * side, rx = fz, rz = -fx, ox = f.x + fx * .03, oz = f.z + fz * .03, base = pos.length / 3;
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(ox + rx * a * hw, f.y + b * hw, oz + rz * a * hw); nor.push(fx, 0, fz); }
        uv.push(u0, 0, u1, 0, u1, 1, u0, 1);
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
    const group = new T.Group(); group.name = "campus-parking-signs";
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(W.pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(W.nor, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(W.col, 3));
    g.computeBoundingSphere();
    group.add(new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .4 })));
    const sg = new T.BufferGeometry();
    sg.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    sg.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    sg.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    sg.setIndex(idx); sg.computeBoundingSphere();
    const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    const signs = new T.Mesh(sg, new T.MeshLambertMaterial({ map }));
    signs.name = "campus-parking-signs-faces";
    group.add(signs);
    K.scene.add(group);
    if (window.KaistProps && KaistProps.solid) {
      // 물새 산책길(campus-waterbirds.js)과 3m 안 기둥은 막지 않는다(construction-sites.js와 같은 방법)
      const near = new Set();
      for (const bird of (K.waterbirds && K.waterbirds.flock) || []) {
        if (bird.swimming || !bird.path || !bird.path.getPointAt) continue;
        for (let i = 0; i <= 200; i++) { const q = bird.path.getPointAt(i / 200); near.add(Math.round(q.x / 3) + ":" + Math.round(q.z / 3)); }
      }
      const clear = b => { for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (near.has((Math.round(b.x / 3) + dx) + ":" + (Math.round(b.z / 3) + dz))) return false; return true; };
      KaistProps.solid(K, near.size ? solids.filter(clear) : solids);
    }
    K.parkingSigns = { group, count: faces.length, spots: faces.map(f => ({ x: f.x, z: f.z, fx: f.fx, fz: f.fz })) };
  }

  function L(ko, en) { return window.I18N && I18N.L ? I18N.L(ko, en) : ko; }
})();
