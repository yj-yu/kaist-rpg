/* campus-street-furniture.js: 캠퍼스 보행로의 벤치, 휴지통, 분리수거함, 흡연구역 표지.
   - 벤치: 캠퍼스 안 보행로(footway, pedestrian, path)를 따라 대략 55m마다(휴대폰 85m), 길에서 1.8m 옆 빈 땅에
     길을 바라보게 놓는다. 세 번째 벤치마다 옆에 휴지통. OSM bench 점에도 놓는다.
   - 분리수거함: OSM recycling 점과 면(© OpenStreetMap contributors, ODbL)에 색이 다른 통 네 개
     (종이, 캔, 플라스틱, 일반). 색은 인스턴스 색이라 그리기 호출 1번.
   - 흡연구역: OSM smoking_area 점과 면에 표지판과 재떨이 통. 표지 글자는 캔버스 한 장.
   전부 KaistProps.near로 카메라 주변만 채운다. 장식이라 충돌은 넣지 않는다.
   그리기 호출: 벤치 1, 통(휴지통, 분리수거, 재떨이 같은 모양) 1, 표지 1. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !D.campus) return;
  const L = (ko, en) => (window.I18N ? I18N.L(ko, en) : ko);
  const ok = (x, z) => P.onCampus(K, x, z) && P.free(K, x, z) && !K.roadAt(x, z);
  const benches = [], bins = [], signs = [];
  const taken = [];
  const clear = (x, z, r) => taken.every(t => (t[0] - x) ** 2 + (t[1] - z) ** 2 > r * r);

  // 보행로 벤치
  const STEP = low ? 85 : 55;
  let walked = STEP * .5, count = 0;
  for (const s of P.segments(K, ["footway", "pedestrian", "path"])) {
    walked += s.L;
    while (walked >= STEP) {
      walked -= STEP;
      const t = Math.max(0, s.L - walked) / s.L, px = s.ax + (s.bx - s.ax) * t, pz = s.az + (s.bz - s.az) * t;
      const rnd = P.rng(px, pz);
      for (const side of rnd() < .5 ? [1, -1] : [-1, 1]) {
        const nx = -s.uz * side, nz = s.ux * side, x = px + nx * 1.8, z = pz + nz * 1.8;
        if (!ok(x, z) || !ok(x + s.ux * .9, z + s.uz * .9) || !ok(x - s.ux * .9, z - s.uz * .9) || !clear(x, z, 14)) continue;
        const yaw = Math.atan2(-nx, -nz);
        benches.push({ x, y: P.ground(K, x, z), z, yaw });
        taken.push([x, z]);
        if (++count % 3 === 0) {
          const bx = x + s.ux * 1.3, bz = z + s.uz * 1.3;
          if (ok(bx, bz)) bins.push({ x: bx, y: P.ground(K, bx, bz), z: bz, yaw, color: "#5d6b63" });
        }
        break;
      }
    }
  }
  // 보행로 방향을 모르는 점은 가장 가까운 길 방향을 쓴다.
  const allWays = P.segments(K, ["footway", "pedestrian", "path", "service", "residential", "unclassified", "tertiary", "secondary", "living_street"]);
  function nearestWay(x, z) {
    let best = null, bd = Infinity;
    for (const s of allWays) {
      const t = Math.max(0, Math.min(s.L, (x - s.ax) * s.ux + (z - s.az) * s.uz));
      const d = (s.ax + s.ux * t - x) ** 2 + (s.az + s.uz * t - z) ** 2;
      if (d < bd) { bd = d; best = { s, px: s.ax + s.ux * t, pz: s.az + s.uz * t, d: Math.sqrt(d) }; }
    }
    return best;
  }
  // 길을 등지지 않고 길을 바라보는 방향. 길이 없으면 남쪽.
  function facing(x, z) {
    const w = nearestWay(x, z);
    if (!w || w.d < .2 || w.d > 40) return w ? Math.atan2(w.s.ux, w.s.uz) : 0;
    return Math.atan2(w.px - x, w.pz - z);
  }
  const centroid = p => { let x = 0, z = 0; for (const q of p) { x += q[0]; z += q[1]; } return [x / p.length, z / p.length]; };
  const spots = t => [
    ...(D.poi || []).filter(p => p.t === t && p.c).map(p => p.c),
    ...D.a.filter(a => a.t === t && a.p && a.p.length > 2).map(a => centroid(a.p))
  ].filter(([x, z]) => P.onCampus(K, x, z));

  for (const [x, z] of spots("bench")) {
    if (!P.free(K, x, z) || !clear(x, z, 3)) continue;
    benches.push({ x, y: P.ground(K, x, z), z, yaw: facing(x, z) }); taken.push([x, z]);
  }
  // 분리수거함 네 칸: 종이(파랑), 캔(노랑), 플라스틱(주황), 일반(회색)
  const RECYCLE = ["#2f6fb3", "#e0b21f", "#e07b25", "#7c8486"];
  for (const [x, z] of spots("recycling")) {
    if (!P.free(K, x, z)) continue;
    const yaw = facing(x, z), ax = Math.cos(yaw), az = -Math.sin(yaw);
    RECYCLE.forEach((color, i) => {
      const o = (i - 1.5) * .62, bx = x + ax * o, bz = z + az * o;
      if (P.free(K, bx, bz)) bins.push({ x: bx, y: P.ground(K, bx, bz), z: bz, yaw, color, scale: 1.15 });
    });
    taken.push([x, z]);
  }
  // 흡연구역: 표지판 하나와 재떨이 통 하나
  for (const [x, z] of spots("smoking_area")) {
    if (!P.free(K, x, z)) continue;
    const yaw = facing(x, z), ax = Math.cos(yaw), az = -Math.sin(yaw);
    signs.push({ x, y: P.ground(K, x, z), z, yaw });
    const bx = x + ax * 1.1, bz = z + az * 1.1;
    if (P.free(K, bx, bz)) bins.push({ x: bx, y: P.ground(K, bx, bz), z: bz, yaw, color: "#3b3f42", scale: .9 });
    taken.push([x, z]);
  }

  // 벤치: 나무 살 다섯, 검은 주철 다리 둘, 팔걸이. 앉는 쪽이 +z, 길이 1.8m.
  const benchGeo = P.build(add => {
    const wood = "#a8784a", wood2 = "#966a40", iron = "#2e3133";
    for (let i = 0; i < 3; i++) P.box(add, 1.8, .035, .1, 0, .44, -.17 + i * .12, i % 2 ? wood2 : wood);
    for (let i = 0; i < 2; i++) P.box(add, 1.8, .1, .03, 0, .6 + i * .14, -.25 - i * .03, i % 2 ? wood2 : wood);
    for (const sx of [-.75, .75]) {
      P.box(add, .05, .42, .05, sx, .21, .14, iron);
      P.box(add, .05, .76, .05, sx, .38, -.24, iron);
      P.box(add, .05, .04, .42, sx, .42, -.04, iron);
      P.box(add, .05, .04, .36, sx, .62, -.02, iron);
      if (!low) P.box(add, .05, .2, .04, sx, .52, .16, iron);
    }
  });
  // 통: 원통 몸체(흰색이라 인스턴스 색), 어두운 뚜껑과 투입구
  const binGeo = P.build(add => {
    const seg = low ? 8 : 12;
    add(new T.CylinderGeometry(.24, .21, .82, seg).translate(0, .41, 0), "#ffffff");
    add(new T.CylinderGeometry(.26, .26, .08, seg).translate(0, .86, 0), "#3a3d40");
    add(new T.CylinderGeometry(.27, .27, .04, seg).translate(0, .03, 0), "#3a3d40");
    P.box(add, .2, .06, .04, 0, .74, .24, "#1c1d1e");
  });
  const benchSet = P.near(K, benchGeo, benches, { name: "campus-benches" });
  const binSet = P.near(K, binGeo, bins, { name: "campus-bins" });

  // 흡연구역 표지: 기둥(정점색)과 글자판(캔버스)을 한 지오메트리로, 글자판만 uv를 쓴다.
  let signSet = null;
  if (signs.length) {
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
    const g = cv.getContext("2d");
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 128);
    g.fillStyle = "#1f6b3a"; g.fillRect(0, 0, 256, 128);
    g.fillStyle = "#ffffff"; g.fillRect(6, 6, 244, 116);
    g.fillStyle = "#1f6b3a"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 44px sans-serif"; g.fillText(L("흡연구역", "Smoking"), 128, 50);
    g.font = "bold 22px sans-serif"; g.fillText(L("이곳에서만 흡연하세요", "Smoke only here"), 128, 96);
    // 왼쪽 위 2x2 픽셀은 흰 칸이 아니라 초록 테두리라, 기둥은 테두리 색을 쓴다.
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    const pos = [], nor = [], uv = [];
    const push = (geo, u) => {
      const n = geo.index ? geo.toNonIndexed() : geo;
      pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array);
      const a = n.attributes.uv.array;
      for (let i = 0; i < a.length; i += 2) uv.push(u ? a[i] : .01, u ? a[i + 1] : .99);
      if (n !== geo) n.dispose(); geo.dispose();
    };
    push(new T.CylinderGeometry(.04, .04, 2.1, 6).translate(0, 1.05, 0), false);
    push(new T.PlaneGeometry(.8, .4).translate(0, 1.85, .045), true);
    push(new T.PlaneGeometry(.8, .4).rotateY(Math.PI).translate(0, 1.85, -.045), true);
    push(new T.BoxGeometry(.82, .42, .07).translate(0, 1.85, 0), false);
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    signSet = P.near(K, geo, signs, { name: "campus-smoking-signs", material: new T.MeshLambertMaterial({ map: tex }) });
  }
  K.streetFurniture = { benches: benches.length, bins: bins.length, signs: signs.length, refill() { benchSet.refill(); binSet.refill(); signSet && signSet.refill(); }, list: { benches, bins, signs } };
});
