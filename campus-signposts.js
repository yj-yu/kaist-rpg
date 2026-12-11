/* campus-signposts.js: 보행로 갈림길의 방향 안내 기둥.
   캠퍼스 안 보행로(footway, pedestrian)에서 세 갈래 이상 만나는 점을 찾아, 서로 90m(휴대폰 120m) 넘게
   떨어진 곳에 최대 28개를 세운다. 판마다 번호 있는 교내 건물 하나를 가리키며 "E14 본관 120m"처럼 쓴다.
   가리킬 건물은 50~450m 안에서 가까운 순으로, 방향이 서로 40도 넘게 다른 것 셋까지.
   글자는 1024px 캔버스 한 장(256x48 칸 84개)에 쓰고 마지막 칸은 기둥용 단색이다.
   기둥과 판을 메시 하나로 합쳐 그리기 호출 1번. 장식이라 충돌은 넣지 않는다.
   건물 이름과 번호는 campus.json(OSM 건물 이름) 그대로다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !D.campus) return;
  const en = window.I18N && I18N.lang === "en";
  const MAX = 28, GAP = low ? 120 : 90;
  // 갈림길 찾기: 꼭짓점을 0.1m 격자로 묶어 이어진 조각 수를 센다.
  const deg = new Map();
  const key = (x, z) => Math.round(x * 10) + ":" + Math.round(z * 10);
  for (const r of D.r) {
    if ((r.t !== "footway" && r.t !== "pedestrian") || !r.p || r.tu) continue;
    r.p.forEach(([x, z], i) => {
      const k = key(x, z), e = deg.get(k) || { x, z, n: 0 };
      e.n += (i > 0) + (i < r.p.length - 1); deg.set(k, e);
    });
  }
  const entrances = new Map(K.interiors.entries.map(e => [e.building, window.KaistWayfinding.doorPoint(e)]));
  const targets = K.buildings.filter(B => B.b.in && B.b.d && B.b.n)
    .map(B => ({B, point: entrances.get(B.b) || B.c}));
  const posts = [];
  const junctions = [...deg.values()].filter(e => e.n >= 3 && P.onCampus(K, e.x, e.z))
    .sort((a, b) => (Math.abs(a.x * 13 + a.z * 7) % 97) - (Math.abs(b.x * 13 + b.z * 7) % 97));
  for (const j of junctions) {
    if (posts.length >= MAX) break;
    if (posts.some(p => (p.x - j.x) ** 2 + (p.z - j.z) ** 2 < GAP * GAP)) continue;
    // 갈림길 바로 옆 빈 땅
    let at = null;
    for (let a = 0; a < 8 && !at; a++) {
      const x = j.x + Math.cos(a * Math.PI / 4) * 2.2, z = j.z + Math.sin(a * Math.PI / 4) * 2.2;
      if (P.free(K, x, z) && !K.roadAt(x, z) && P.free(K, x + .7, z) && P.free(K, x - .7, z)) at = [x, z];
    }
    if (!at) continue;
    const near = targets.map(({B,point}) => {
      const dx = point[0] - at[0], dz = point[1] - at[1];
      return {B, d: Math.hypot(dx,dz), a: Math.atan2(dz,dx)};
    })
      .filter(t => t.d > 50 && t.d < 450).sort((a, b) => a.d - b.d);
    const pick = [];
    for (const t of near) {
      if (pick.length >= 3) break;
      if (pick.some(p => p.B.b.d === t.B.b.d || Math.abs(Math.atan2(Math.sin(p.a - t.a), Math.cos(p.a - t.a))) < .7)) continue;
      pick.push(t);
    }
    if (pick.length < 2) continue;
    posts.push({ x: at[0], z: at[1], y: P.ground(K, at[0], at[1]), arms: pick });
  }
  if (!posts.length) return;

  // 글자 캔버스
  const cv = document.createElement("canvas"); cv.width = cv.height = 1024;
  const g = cv.getContext("2d"), CW = 256, CH = 48, COLS = 4, ROWS = 21;
  const cell = i => [(i % COLS) * CW, Math.floor(i / COLS) * CH];
  const POLE = COLS * ROWS; // 단색 칸(마지막 줄 바로 다음)
  g.fillStyle = "#33424a"; g.fillRect(0, ROWS * CH, 1024, 1024 - ROWS * CH);
  let n = 0;
  for (const p of posts) for (const t of p.arms) {
    const [x, y] = cell(n);
    t.cell = n++;
    g.fillStyle = "#14485a"; g.fillRect(x, y, CW, CH);
    g.fillStyle = "#e6eef0"; g.fillRect(x + 2, y + 2, CW - 4, CH - 4);
    g.fillStyle = "#14485a"; g.fillRect(x + 4, y + 4, 58, CH - 8);
    g.fillStyle = "#ffffff"; g.textBaseline = "middle"; g.textAlign = "center";
    let fs = 24; g.font = "bold " + fs + "px sans-serif";
    while (g.measureText(t.B.b.d).width > 52 && fs > 12) g.font = "bold " + (--fs) + "px sans-serif";
    g.fillText(t.B.b.d, x + 33, y + CH / 2 + 1);
    const name = ((en && t.B.b.en) || t.B.b.n).replace(/\s*[(（].*?[)）]\s*/g, " ").trim() || t.B.b.n, dist = Math.round(t.d / 10) * 10 + "m";
    g.fillStyle = "#14485a"; g.textAlign = "left";
    fs = 24; g.font = "bold " + fs + "px sans-serif";
    while (g.measureText(name).width > CW - 122 && fs > 12) g.font = "bold " + (--fs) + "px sans-serif";
    g.fillText(name, x + 68, y + CH / 2 + 1, CW - 122);
    g.font = "bold 17px sans-serif"; g.textAlign = "right"; g.fillStyle = "#3d5560";
    g.fillText(dist, x + CW - 10, y + CH / 2 + 1);
  }
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const pos = [], nor = [], uv = [];
  const solid = [((POLE % COLS) + .5) * CW / 1024, 1 - (ROWS * CH + 20) / 1024];
  const m = new T.Matrix4(), nm = new T.Matrix3();
  function push(geo, mat, uvFn) {
    const s = geo.index ? geo.toNonIndexed() : geo;
    s.applyMatrix4(mat);
    pos.push(...s.attributes.position.array); nor.push(...s.attributes.normal.array);
    const a = s.attributes.uv.array;
    for (let i = 0; i < a.length; i += 2) { const u = uvFn ? uvFn(a[i], a[i + 1]) : solid; uv.push(u[0], u[1]); }
    if (s !== geo) s.dispose(); geo.dispose();
  }
  const cellUV = (c, flip) => (u, v) => {
    const [x, y] = cell(c), uu = flip ? 1 - u : u; // 뒷면도 회전한 평면이라 글자가 바로 읽힌다
    return [(x + 1 + uu * (CW - 2)) / 1024, 1 - (y + 1 + (1 - v) * (CH - 2)) / 1024];
  };
  for (const p of posts) {
    m.makeTranslation(p.x, p.y, p.z);
    push(new T.CylinderGeometry(.05, .06, 2.9, low ? 6 : 8).translate(0, 1.45, 0), m);
    push(new T.SphereGeometry(.07, 6, 3).translate(0, 2.92, 0), m);
    p.arms.forEach((t, i) => {
      // 판은 기둥에서 목적지 쪽으로 1.2m. 게임 yaw: 로컬 +x가 (cos, -sin)이므로 -각도.
      const yaw = -t.a, y = 2.55 - i * .3;
      const base = new T.Matrix4().makeTranslation(p.x, p.y + y, p.z).multiply(new T.Matrix4().makeRotationY(yaw));
      push(new T.BoxGeometry(1.2, .22, .035).translate(.62, 0, 0), base);
      push(new T.PlaneGeometry(1.2, .22).translate(.62, 0, .019), base, cellUV(t.cell, false));
      push(new T.PlaneGeometry(1.2, .22).rotateY(Math.PI).translate(.62, 0, -.019), base, cellUV(t.cell, false));
      // 판 끝 화살촉(앞뒤 어디서 봐도 같은 쪽을 가리키게 형상으로)
      push(new T.ConeGeometry(.13, .2, 3).rotateZ(-Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, .3).translate(1.31, 0, 0), base);
    });
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  const mesh = new T.Mesh(geo, new T.MeshLambertMaterial({ map: tex }));
  mesh.name = "campus-signposts"; mesh.castShadow = !low; mesh.receiveShadow = true;
  K.scene.add(mesh);
  K.signposts = { posts: posts.map(p => ({ x: p.x, z: p.z, to: p.arms.map(t => t.B.b.d) })) };
});
