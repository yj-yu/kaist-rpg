/* campus-flagpoles.js: 본관(E14) 앞 국기 게양대 셋. 가운데 태극기, 양옆 KAIST 깃발(파란 바탕에 흰 글자, 지어낸 단순한 모양).
   자리는 본관 입구(K.interiors 입구)에서 바깥으로 13m, 옆으로 3.2m 간격. 빈 땅이 아니면 바깥으로 더 나간다.
   깃발은 가로 12칸 세로 6칸 판을 매 프레임 물결치게 한다(150m 안에서만). 바람 세기와 방향은 K.wind(campus-env-bridge.js)를 따른다.
   깃발 그림은 캔버스 한 장(왼쪽 태극기, 오른쪽 KAIST). 기둥 1, 깃발 1, 그리기 호출 2번. 장식이라 충돌은 기둥만 넣는다.
   태극기 그림은 국기법의 비율(가로 3 세로 2, 태극 지름 1/2, 괘)을 따라 단순하게 그린 것이다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, low = K.tier === "low";
  if (!P) return;
  const entry = ((K.interiors && K.interiors.entries) || []).find(e => e.building && e.building.d === "E14");
  if (!entry) return;
  const nx = entry.nx, nz = entry.nz, ax = nz, az = -nx;
  let poles = null;
  for (let f = 13; f <= 26 && !poles; f += 1) {
    const ps = [-3.2, 0, 3.2].map(o => [entry.x + nx * f + ax * o, entry.z + nz * f + az * o]);
    if (ps.every(([x, z]) => P.free(K, x, z) && !(K.roadAt(x, z) && !["footway", "pedestrian"].includes(K.roadAt(x, z).type)))) poles = ps;
  }
  if (!poles) return;
  const H = 9, FW = 1.8, FH = 1.2;
  const items = poles.map(([x, z], i) => ({ x, z, y: P.ground(K, x, z), kind: i === 1 ? 0 : 1, h: i === 1 ? H + .6 : H }));

  // 깃발 그림
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
  const g = cv.getContext("2d");
  (function taegeuk() {
    const w = 240, h = 160, x0 = 8, y0 = 48, cx = x0 + w / 2, cy = y0 + h / 2, R = h / 4;
    g.fillStyle = "#ffffff"; g.fillRect(x0, y0, w, h);
    const ang = Math.atan2(2, 3);
    g.save(); g.translate(cx, cy); g.rotate(ang);
    g.fillStyle = "#cd2e3a"; g.beginPath(); g.arc(0, 0, R, Math.PI, 0); g.fill();
    g.fillStyle = "#0047a0"; g.beginPath(); g.arc(0, 0, R, 0, Math.PI); g.fill();
    g.fillStyle = "#cd2e3a"; g.beginPath(); g.arc(-R / 2, 0, R / 2, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#0047a0"; g.beginPath(); g.arc(R / 2, 0, R / 2, 0, Math.PI * 2); g.fill();
    g.restore();
    // 괘: 건(좌상), 곤(우하), 감(우상), 리(좌하). 막대 셋, 끊긴 막대는 가운데를 비운다.
    const bars = { geon: [0, 0, 0], gon: [1, 1, 1], gam: [1, 0, 1], ri: [0, 1, 0] };
    const bw = R * .9, bh = R / 6, gap = R / 12;
    function gwae(px, py, rot, pattern) {
      g.save(); g.translate(px, py); g.rotate(rot); g.fillStyle = "#000000";
      pattern.forEach((broken, i) => {
        const y = (i - 1) * (bh + gap) - bh / 2;
        if (broken) { g.fillRect(-bw / 2, y, bw / 2 - gap / 2, bh); g.fillRect(gap / 2, y, bw / 2 - gap / 2, bh); }
        else g.fillRect(-bw / 2, y, bw, bh);
      });
      g.restore();
    }
    const d = R * 1.5 + R * .5;
    const at = a => [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
    gwae(...at(Math.PI + ang), ang + Math.PI / 2, bars.geon);
    gwae(...at(ang), ang + Math.PI / 2, bars.gon);
    gwae(...at(-ang), -ang + Math.PI / 2, bars.gam);
    gwae(...at(Math.PI - ang), -ang + Math.PI / 2, bars.ri);
  })();
  (function kaist() {
    const x0 = 264, y0 = 48, w = 240, h = 160;
    g.fillStyle = "#004191"; g.fillRect(x0, y0, w, h);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 58px sans-serif";
    g.fillText("KAIST", x0 + w / 2, y0 + h / 2 + 2);
  })();
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const UV = [[8 / 512, 48 / 256, 248 / 512, 208 / 256], [264 / 512, 48 / 256, 504 / 512, 208 / 256]];

  // 기둥(정적)
  const poleGeo = P.build(add => {
    for (const it of items) {
      add(new T.CylinderGeometry(.045, .07, it.h, low ? 6 : 10).translate(it.x, it.y + it.h / 2, it.z), "#d9dcde");
      add(new T.SphereGeometry(.08, 8, 4).translate(it.x, it.y + it.h + .05, it.z), "#c9a64a");
      add(new T.CylinderGeometry(.35, .4, .25, low ? 6 : 10).translate(it.x, it.y + .12, it.z), "#a9a59c");
    }
  });
  const poleMesh = new T.Mesh(poleGeo, P.material(T));
  poleMesh.name = "campus-flagpoles"; poleMesh.castShadow = !low; poleMesh.receiveShadow = true;
  K.scene.add(poleMesh);

  // 깃발: 칸 SX x SY 판 셋을 한 지오메트리에
  const SX = low ? 8 : 12, SY = low ? 4 : 6, per = (SX + 1) * (SY + 1);
  const pos = new Float32Array(per * items.length * 3), uv = new Float32Array(per * items.length * 2), idx = [];
  items.forEach((it, f) => {
    const [u0, v0, u1, v1] = UV[it.kind];
    for (let j = 0; j <= SY; j++) for (let i = 0; i <= SX; i++) {
      const k = f * per + j * (SX + 1) + i;
      uv[k * 2] = u0 + (u1 - u0) * i / SX; uv[k * 2 + 1] = 1 - (v0 + (v1 - v0) * (1 - j / SY));
      if (i < SX && j < SY) { const a = k, b = k + 1, c = k + SX + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    }
  });
  const flagGeo = new T.BufferGeometry();
  flagGeo.setAttribute("position", new T.BufferAttribute(pos, 3));
  flagGeo.setAttribute("uv", new T.BufferAttribute(uv, 2));
  flagGeo.setIndex(idx);
  const flagMesh = new T.Mesh(flagGeo, new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide }));
  flagMesh.name = "campus-flags"; flagMesh.frustumCulled = false; flagMesh.castShadow = !low;
  K.scene.add(flagMesh);
  let t = 0, settled = false;
  function wave(dt) {
    t += dt;
    const W = K.wind || {}, strength = Math.max(.35, Math.min(1, Number.isFinite(W.strength) ? W.strength * 3 : .6));
    // 바람 방향: K.wind.dx, dz(campus-env-bridge.js)가 있으면 따르고, 없으면 동쪽
    const wl = Math.hypot(W.dx || 0, W.dz || 0), wx = wl ? W.dx / wl : 1, wz = wl ? W.dz / wl : 0;
    items.forEach((it, f) => {
      const top = it.y + it.h - .1;
      for (let j = 0; j <= SY; j++) for (let i = 0; i <= SX; i++) {
        const k = f * per + j * (SX + 1) + i, s = i / SX, along = s * FW * (.75 + .25 * strength);
        const flap = Math.sin(t * (3 + 3 * strength) - s * 5 + f) * .22 * s * strength;
        const droop = (1 - strength) * s * .9;
        pos[k * 3] = it.x + wx * along - wz * flap;
        pos[k * 3 + 1] = top - (1 - j / SY) * FH - droop * (1 - j / SY * .3);
        pos[k * 3 + 2] = it.z + wz * along + wx * flap;
      }
    });
    flagGeo.attributes.position.needsUpdate = true;
    flagGeo.computeVertexNormals();
  }
  wave(0);
  K.onFrame(dt => {
    const c = K.camera.position, near = (c.x - items[1].x) ** 2 + (c.z - items[1].z) ** 2 < 150 * 150;
    if (!near) { if (!settled) { settled = true; } return; }
    settled = false; wave(dt || .016);
  });
  if (P.solid) P.solid(K, items.map(it => ({ x: it.x, z: it.z, yaw: 0, hw: .3, hd: .3 })));
  K.flagpoles = { poles: items.map(it => [it.x, it.z]) };
});
