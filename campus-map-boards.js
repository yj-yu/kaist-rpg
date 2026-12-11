/* campus-map-boards.js: 캠퍼스 안내도 게시판.
   campus.json(OSM 자료, © OpenStreetMap contributors, ODbL)으로 캠퍼스 경계, 교내 건물, 길, 물을 캔버스 한 장에
   그리고 건물 번호를 적는다. 북쪽이 위. 게시판마다 "현 위치" 빨간 점을 판 위의 작은 형상으로 얹어
   글자 캔버스는 하나로 같이 쓴다.
   자리: 버스 쉼터(campus-bus-shelters.js) 옆 2.8m, 그리고 본관(E14), 학술문화관(E9), 카이마루(N11), 학생회관(W2) 앞 보행로.
   기둥, 판, 점을 메시 하나로 합쳐 그리기 호출 1번. 첫 프레임(쉼터가 생긴 뒤)에 만든다. 장식이라 충돌은 넣지 않는다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !D.campus || !D.campus[0]) return;
  const L = (ko, en) => I18N.L(ko, en), en = I18N.lang === "en";
  const ring = D.campus[0];
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of ring) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
  const pad = 30; x0 -= pad; z0 -= pad; x1 += pad; z1 += pad;
  // 캔버스: 위 64px 제목, 아래 지도. 지도 칸 비율에 맞춰 판 크기를 정한다.
  const W = 1024, H = 1024, TOP = 72, MARGIN = 16;
  const mw = W - MARGIN * 2, mh = H - TOP - MARGIN;
  const scale = Math.min(mw / (x1 - x0), mh / (z1 - z0));
  const ox = MARGIN + (mw - (x1 - x0) * scale) / 2, oz = TOP + (mh - (z1 - z0) * scale) / 2;
  const px = x => ox + (x - x0) * scale, pz = z => oz + (z - z0) * scale;
  function drawMap() {
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    g.fillStyle = "#0f3d4c"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#ffffff"; g.font = "bold 40px sans-serif"; g.textBaseline = "middle";
    g.fillText(L("KAIST 캠퍼스 안내도", "KAIST Campus Map"), 24, TOP / 2);
    g.font = "22px sans-serif"; g.textAlign = "right"; g.fillStyle = "#cfe3e8";
    g.fillText(L("▲ 북쪽", "▲ North"), W - 24, TOP / 2);
    g.textAlign = "left";
    g.fillStyle = "#eef1e6"; g.fillRect(MARGIN, TOP, mw, mh);
    const trace = (pts, close) => { pts.forEach(([x, z], i) => i ? g.lineTo(px(x), pz(z)) : g.moveTo(px(x), pz(z))); if (close) g.closePath(); };
    const path = (pts, close) => { g.beginPath(); trace(pts, close); };
    g.fillStyle = "#dbe8cf"; path(ring, true); g.fill();
    for (const a of D.a) {
      if (!a.p || a.p.length < 3) continue;
      const col = a.t === "water" ? "#9cc8e0" : (a.t === "grass" || a.t === "park" || a.t === "garden" || a.t === "wood" || a.t === "forest") ? "#c4ddb0" : a.t === "pitch" ? "#b9d9a6" : null;
      if (!col) continue;
      g.fillStyle = col; path(a.p, true); g.fill();
    }
    g.lineCap = "round"; g.lineJoin = "round";
    for (const r of D.r) {
      if (r.tu || !r.p || r.p.length < 2 || r.t === "waterway" || r.t === "corridor") continue;
      const big = ["primary", "secondary", "tertiary", "primary_link", "secondary_link", "tertiary_link"].includes(r.t);
      const car = big || ["residential", "unclassified", "service", "living_street"].includes(r.t);
      g.strokeStyle = car ? "#ffffff" : "#f3e6c8"; g.lineWidth = big ? 6 : car ? 3.5 : 1.6;
      path(r.p, false); g.stroke();
    }
    g.strokeStyle = "#2b6f80"; g.lineWidth = 3; g.setLineDash([10, 6]); path(ring, true); g.stroke(); g.setLineDash([]);
    const inside = K.buildings.filter(B => B.b.in);
    for (const B of inside) {
      g.fillStyle = B.b.d ? "#7e8f9a" : "#a7b1b6";
      path(B.p, true);
      for (const hole of B.holes) trace(hole, true);
      g.fill("evenodd");
    }
    g.font = "bold 15px sans-serif"; g.textAlign = "center"; g.lineWidth = 3; g.strokeStyle = "#ffffff"; g.fillStyle = "#123c4a";
    const courtyards = inside.flatMap(B => B.holes.map(hole => {
      const xs = hole.map(p => px(p[0])), ys = hole.map(p => pz(p[1]));
      return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
    }));
    const placed = [];
    for (const B of inside) {
      if (!B.b.d) continue;
      const cx = px(B.c[0]), cy = pz(B.c[1]), half = g.measureText(B.b.d).width/2+2;
      const overlaps = (box,x,y) => x+half>box[0] && x-half<box[2] && y+9>box[1] && y-9<box[3];
      const hole = courtyards.find(box => overlaps(box,cx,cy));
      let positions = [[cx,cy]];
      if (hole) {
        positions = [[cx,hole[1]-10],[cx,hole[3]+10],[hole[0]-half-1,cy],[hole[2]+half+1,cy]];
        // Prefer the nearest part of the building before placing its label outside.
        const cost = ([x,y]) => Math.hypot(x-cx,y-cy) + 4*scale*K.distToBuilding(B,x0+(x-ox)/scale,z0+(y-oz)/scale);
        positions.sort((a,b) => cost(a)-cost(b));
      }
      const at = positions.find(([x,y]) => !courtyards.some(box => overlaps(box,x,y)) &&
        !placed.some(([a,b]) => Math.abs(a-x)<30 && Math.abs(b-y)<14));
      if (!at) continue;
      placed.push(at); g.strokeText(B.b.d,...at); g.fillText(B.b.d,...at);
    }
    g.textAlign = "left"; g.font = "16px sans-serif"; g.fillStyle = "#3d5560";
    g.fillText("© OpenStreetMap contributors", MARGIN + 8, H - MARGIN - 12);
    // 빨간 점과 기둥에 쓰는 단색 칸(오른쪽 아래 모서리)
    g.fillStyle = "#e0262d"; g.fillRect(W - 8, H - 8, 4, 4);
    g.fillStyle = "#33424a"; g.fillRect(W - 4, H - 8, 4, 4);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    return tex;
  }
  const RED = [(W - 6) / W, 1 - (H - 6) / H], DARK = [(W - 2) / W, 1 - (H - 6) / H];
  const BW = 1.5, BH = 1.5 * (H / W) * (mh / mh), BOARD_Y = 1.75;

  let built = false;
  function build() {
    built = true;
    const sites = [];
    for (const s of (K.busShelters && K.busShelters.sites) || []) {
      // 쉼터 옆, 길을 같은 쪽으로 바라보게
      const ax = Math.cos(s.yaw), az = -Math.sin(s.yaw);
      for (const side of [1, -1]) {
        const x = s.x + ax * 2.9 * side, z = s.z + az * 2.9 * side;
        if (P.free(K, x, z) && !K.roadAt(x, z) && !P.crowded(K, x, z, 1.2)) { sites.push({ x, z, yaw: s.yaw }); break; }
      }
    }
    for (const code of ["E14", "E9", "N11", "W2"]) {
      const B = K.buildings.find(B => B.b.in && B.b.d === code);
      if (!B) continue;
      const w = P.nearestWay(K, B.c[0], B.c[1], ["footway", "pedestrian"]);
      if (!w) continue;
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4, x = w.px + Math.cos(a) * 2.2, z = w.pz + Math.sin(a) * 2.2;
        if (P.free(K, x, z) && !K.roadAt(x, z) && !P.crowded(K, x, z, 1.2)) { sites.push({ x, z, yaw: P.facing(K, x, z, ["footway", "pedestrian"]) }); break; }
      }
    }
    if (!sites.length) return;
    const pos = [], nor = [], uv = [];
    const solid = c => () => c;
    function push(geo, m, uvFn) {
      const s = geo.index ? geo.toNonIndexed() : geo;
      s.applyMatrix4(m);
      pos.push(...s.attributes.position.array); nor.push(...s.attributes.normal.array);
      const a = s.attributes.uv.array;
      for (let i = 0; i < a.length; i += 2) { const u = uvFn(a[i], a[i + 1]); uv.push(u[0], u[1]); }
      if (s !== geo) s.dispose(); geo.dispose();
    }
    const mapUV = (u, v) => [u, v];
    for (const s of sites) {
      s.y = P.ground(K, s.x, s.z);
      const m = new T.Matrix4().makeTranslation(s.x, s.y, s.z).multiply(new T.Matrix4().makeRotationY(s.yaw));
      for (const sx of [-BW / 2 - .05, BW / 2 + .05]) push(new T.BoxGeometry(.07, BOARD_Y + BH / 2 + .1, .07).translate(sx, (BOARD_Y + BH / 2 + .1) / 2, 0), m, solid(DARK));
      push(new T.BoxGeometry(BW + .1, BH + .1, .05).translate(0, BOARD_Y, -.01), m, solid(DARK));
      push(new T.BoxGeometry(BW + .2, .06, .2).translate(0, BOARD_Y + BH / 2 + .08, .02), m, solid(DARK));
      push(new T.PlaneGeometry(BW, BH).translate(0, BOARD_Y, .017), m, mapUV);
      // 현 위치: 판 위 좌표 = 캔버스 좌표를 판 크기로
      const u = px(s.x) / W, v = pz(s.z) / H;
      if (u > 0 && u < 1 && v > 0 && v < 1) {
        const dx = (u - .5) * BW, dy = (.5 - v) * BH;
        push(new T.CircleGeometry(.03, 10).translate(dx, BOARD_Y + dy, .021), m, solid(RED));
        push(new T.RingGeometry(.04, .05, 12).translate(dx, BOARD_Y + dy, .021), m, solid(RED));
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    const mesh = new T.Mesh(geo, new T.MeshLambertMaterial({ map: drawMap() }));
    mesh.name = "campus-map-boards"; mesh.castShadow = !low; mesh.receiveShadow = true;
    K.scene.add(mesh);
    K.mapBoards = { sites: sites.map(s => ({ x: s.x, z: s.z, yaw: s.yaw })) };
  }
  K.onFrame(() => { if (!built && (K.busShelters || performance.now() > 20000)) build(); });
});
