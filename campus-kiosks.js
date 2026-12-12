/* campus-kiosks.js: OSM atm, toilets 점(© OpenStreetMap contributors, ODbL) 가운데 건물 밖에 있는 것에 작은 부스를 세운다.
   - ATM: 한 사람 들어가는 부스(유리 문, 위 간판 "ATM 24"). 은행 상표는 넣지 않는다.
   - 공중화장실: 공원 화장실 크기의 작은 단층 건물(남녀 표지 판).
   길 쪽을 보게 돌리고(KaistProps.facing) 합친 메시는 160m 칸으로 나눠 가까운 칸만 그리고(KaistProps.chunks), 간판 글자는 캔버스 한 장(부스가 가까울 때만). 부스 전체를 보행 충돌로 막는다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low", L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !D || !D.poi) return;
  const sites = [], solids = [];
  for (const p of D.poi) {
    if (p.t !== "atm" && p.t !== "toilets") continue;
    const [x, z] = p.c, r = p.t === "atm" ? 1 : 2.6;
    if (![[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => P.free(K, x + a, z + b) && !K.roadAt(x + a, z + b))) continue;
    sites.push({ kind: p.t, x, z, y: P.ground(K, x, z), yaw: P.facing(K, x, z) });
  }
  if (!sites.length) return;
  // 간판 글자: 위 칸 ATM, 아래 칸 화장실 표지
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
  const g = cv.getContext("2d");
  g.fillStyle = "#1d4f8f"; g.fillRect(0, 0, 256, 64);
  g.fillStyle = "#ffffff"; g.font = "bold 40px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("ATM 24", 128, 33);
  g.fillStyle = "#f2f2ee"; g.fillRect(0, 64, 256, 64);
  g.fillStyle = "#2d6cc0"; g.fillRect(8, 72, 116, 48); g.fillStyle = "#d24a4a"; g.fillRect(132, 72, 116, 48);
  g.fillStyle = "#fff"; g.font = "bold 26px sans-serif";
  g.fillText(L("남", "Men"), 66, 97); g.fillText(L("여", "Women"), 190, 97);
  const tex = new T.CanvasTexture(cv); if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace;
  const m = new T.Matrix4();
  const geo = P.build(add => {
    for (const s of sites) {
      const put = (gg, c) => { m.makeRotationY(s.yaw).setPosition(s.x, s.y, s.z); add(gg.applyMatrix4(m), c); };
      const box = (w, h, d, x, y, z, c) => put(new T.BoxGeometry(w, h, d).translate(x, y, z), c);
      if (s.kind === "atm") {
        box(1.5, .1, 1.5, 0, .05, 0, "#9a9a96");
        box(1.5, 2.3, .08, 0, 1.2, -.71, "#d9dcdf");
        for (const sx of [-.71, .71]) box(.08, 2.3, 1.5, sx, 1.2, 0, "#d9dcdf");
        box(1.6, .12, 1.6, 0, 2.41, 0, "#7d8287");
        box(.6, 1.3, .35, 0, .75, -.5, "#5e646a"); box(.4, .25, .02, 0, 1.2, -.32, "#2a3a4a");
        for (const sx of [-.71, .71]) box(.06, 2.3, .06, sx, 1.2, .71, "#7d8287");
        solids.push({ x: s.x, z: s.z, yaw: s.yaw, hw: .78, hd: .78 });
      } else {
        box(4.6, 2.8, 3.4, 0, 1.4, 0, "#c9bba5");
        box(5, .2, 3.8, 0, 2.9, 0, "#6c5f52");
        for (const sx of [-1.2, 1.2]) box(.9, 2, .05, sx, 1, 1.71, "#7b8a8f");
        box(4.7, .25, .2, 0, .12, 1.72, "#9a9a96");
        solids.push({ x: s.x, z: s.z, yaw: s.yaw, hw: 2.4, hd: 1.8 });
      }
    }
  });
  P.chunks(K, geo, { name: "campus-kiosks", cell: 160, range: low ? 160 : 260, castShadow: !low });
  // 간판 판과 ATM 유리 문(반투명 하나)
  const pos = [], uv = [], glass = [];
  const quad = (s, w, h, x, y, z, v0, v1) => {
    const c = Math.cos(s.yaw), n = Math.sin(s.yaw), w2 = w / 2, h2 = h / 2;
    const pt = (lx, ly) => [s.x + c * lx + n * z, s.y + y + ly, s.z - n * lx + c * z];
    const A = pt(x - w2, -h2), B = pt(x + w2, -h2), C = pt(x + w2, h2), Dd = pt(x - w2, h2);
    pos.push(...A, ...B, ...C, ...A, ...C, ...Dd);
    uv.push(0, v0, 1, v0, 1, v1, 0, v0, 1, v1, 0, v1);
  };
  for (const s of sites) {
    if (s.kind === "atm") { quad(s, 1.4, .3, 0, 2.62, .72, .5, 1); glass.push(s); }
    else quad(s, 1.6, .4, 0, 2.3, 1.72, 0, .5);
  }
  const sg = new T.BufferGeometry();
  sg.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); sg.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  sg.computeVertexNormals();
  const sign = new T.Mesh(sg, new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide }));
  sign.name = "campus-kiosk-signs"; K.scene.add(sign);
  if (glass.length) {
    const gg = P.build(add => { for (const s of glass) { m.makeRotationY(s.yaw).setPosition(s.x, s.y, s.z); add(new T.BoxGeometry(1.34, 2.2, .03).translate(0, 1.2, .71).applyMatrix4(m), "#9fc4d8"); } });
    const gm = new T.Mesh(gg, new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .35, depthWrite: false }));
    gm.name = "campus-kiosk-glass"; K.scene.add(gm);
  }
  // 간판과 유리는 부스가 하나라도 가까울 때만 그린다
  const extra = [sign, K.scene.getObjectByName("campus-kiosk-glass")].filter(Boolean), R2 = (low ? 160 : 260) ** 2;
  let wait = 0;
  K.onFrame(dt => {
    wait -= dt || .016; if (wait > 0) return; wait = .5;
    const p = K.camera.position, on = sites.some(s => (s.x - p.x) ** 2 + (s.z - p.z) ** 2 < R2);
    for (const o of extra) o.visible = on;
  });
  if (P.solid) P.solid(K, solids);
  K.kiosks = { sites };
});
