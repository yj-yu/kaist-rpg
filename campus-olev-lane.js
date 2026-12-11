/* campus-olev-lane.js: OSM의 교내 "무선 충전소"(amenity=charging_station, © OpenStreetMap contributors, ODbL) 옆 찻길에
   온라인 전기차(OLEV) 무선 충전 구간을 그린다. 길 가운데 파란 띠(번개 무늬), 길가 전력 함과 안내 기둥.
   띠의 길이, 색, 글씨는 지어낸 것. 실제 충전 코일은 도로 밑에 묻혀 있어 겉으로는 잘 안 보인다.
   셔틀(K.vehicles.fleet)이나 내가 탄 차가 띠 위를 지나면 띠가 밝아진다. 길가 함에서 E로 짧은 설명을 본다.
   띠 메시 1개 + 함과 기둥 합친 메시 1개(그리기 호출 2번, 200m 밖에서는 숨김). */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !D || !D.poi) return;
  const CAR = ["unclassified", "service", "residential", "tertiary", "secondary", "primary", "living_street"];
  const lanes = [];
  for (const q of D.poi) {
    if (q.t !== "charging_station" || !q.c || !P.onCampus(K, q.c[0], q.c[1])) continue;
    const w = P.nearestWay(K, q.c[0], q.c[1], CAR);
    if (!w || w.d > 30) continue;
    const s = w.s, LEN = Math.min(14, s.L - 1), t0 = Math.max(LEN / 2, Math.min(s.L - LEN / 2, (w.px - s.ax) * s.ux + (w.pz - s.az) * s.uz));
    lanes.push({ cx: s.ax + s.ux * t0, cz: s.az + s.uz * t0, ux: s.ux, uz: s.uz, LEN, poi: q });
  }
  if (!lanes.length) return;
  // 띠 무늬 캔버스: 파란 바탕, 번개, OLEV 글씨
  const cv = document.createElement("canvas"); cv.width = 128; cv.height = 512;
  const g = cv.getContext("2d");
  g.fillStyle = "#1f5fa8"; g.fillRect(0, 0, 128, 512);
  g.strokeStyle = "#e8f1ff"; g.lineWidth = 5; g.strokeRect(6, 4, 116, 504);
  for (let i = 0; i < 3; i++) {
    const y = 40 + i * 170; g.fillStyle = "#ffd23a"; g.beginPath();
    g.moveTo(70, y); g.lineTo(40, y + 60); g.lineTo(62, y + 60); g.lineTo(52, y + 110); g.lineTo(90, y + 44); g.lineTo(68, y + 44); g.lineTo(80, y); g.closePath(); g.fill();
  }
  g.save(); g.translate(64, 470); g.rotate(-Math.PI / 2); g.fillStyle = "#e8f1ff"; g.font = "bold 30px sans-serif"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("OLEV", 0, 0); g.restore();
  const tex = new T.CanvasTexture(cv); if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace;
  const stripMat = new T.MeshLambertMaterial({ map: tex, emissive: new T.Color("#3a8cff"), emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const box = P.build(add => {
    P.box(add, .9, 1.2, .5, 0, .6, 0, "#b9c2c9");
    P.box(add, .95, .06, .55, 0, 1.23, 0, "#8d969c");
    P.box(add, .5, .12, .02, 0, .95, .26, "#ffd23a");
    P.box(add, .08, .08, .02, .3, .95, .26, "#3ad16a");
    P.box(add, .08, 2.4, .08, 1, 1.2, 0, "#4a4f54");
    P.box(add, .9, .5, .05, 1, 2.2, 0, "#1f5fa8");
    P.box(add, .8, .08, .055, 1, 2.05, 0, "#ffd23a");
  });
  const surf = (x, z) => { const r = K.roadAt(x, z); return r && Number.isFinite(r.surfaceY) ? r.surfaceY : K.hAt(x, z); };
  for (const l of lanes) {
    // 길을 따라 8칸으로 나눈 띠(경사를 따라감)
    const N = 8, W = 1.1, pos = [], uv = [], idx = [], nx = -l.uz, nz = l.ux;
    for (let i = 0; i <= N; i++) {
      const t = -l.LEN / 2 + l.LEN * i / N, x = l.cx + l.ux * t, z = l.cz + l.uz * t, y = surf(x, z) + .025;
      pos.push(x - nx * W / 2, y, z - nz * W / 2, x + nx * W / 2, y, z + nz * W / 2);
      uv.push(0, i / N, 1, i / N);
      if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    if (geo.attributes.normal.getY(0) < 0) { idx.reverse(); geo.setIndex(idx); geo.computeVertexNormals(); }
    l.strip = new T.Mesh(geo, stripMat); l.strip.name = "campus-olev-lane"; l.strip.receiveShadow = true; K.scene.add(l.strip);
    // 길가(가까운 쪽 연석 밖)에 함과 기둥
    const side = ((l.poi.c[0] - l.cx) * nx + (l.poi.c[1] - l.cz) * nz) >= 0 ? 1 : -1;
    let bx = l.cx + nx * side * 4.5, bz = l.cz + nz * side * 4.5;
    for (let k = 0; k < 8 && K.roadAt(bx, bz) && K.roadAt(bx, bz).type !== "footway"; k++) { bx += nx * side; bz += nz * side; }
    const yaw = Math.atan2(l.cx - bx, l.cz - bz);
    l.box = new T.Mesh(box, P.material(T)); l.box.name = "campus-olev-box"; l.box.castShadow = K.tier !== "low";
    l.box.position.set(bx, K.hAt(bx, bz), bz); l.box.rotation.y = yaw; K.scene.add(l.box);
    l.bx = bx; l.bz = bz;
    if (P.solid) P.solid(K, [{ x: bx, z: bz, yaw, hw: .5, hd: .3 }]);
  }
  // 차가 띠 위에 있으면 밝게
  let glow = 0, wait = 0;
  K.onFrame(dt => {
    dt = dt || .016;
    const p = K.player && K.player.pos;
    wait -= dt;
    if (wait <= 0) {
      wait = .25;
      let on = false;
      for (const l of lanes) {
        const show = !p || (p.x - l.cx) ** 2 + (p.z - l.cz) ** 2 < 200 * 200;
        l.strip.visible = l.box.visible = show;
        if (!show) continue;
        const over = (x, z) => { const dx = x - l.cx, dz = z - l.cz, a = dx * l.ux + dz * l.uz, b = dx * -l.uz + dz * l.ux; return Math.abs(a) < l.LEN / 2 + 1 && Math.abs(b) < 2.5; };
        if (K.vehicles && K.vehicles.active && p && over(p.x, p.z)) on = true;
        const fleet = K.vehicles && K.vehicles.fleet;
        if (fleet) for (const v of fleet) if (v && Number.isFinite(v.x) && over(v.x, v.z)) { on = true; break; }
      }
      glow = on ? 1 : 0;
    }
    stripMat.emissiveIntensity += ((glow ? .55 + Math.sin(performance.now() / 180) * .2 : 0) - stripMat.emissiveIntensity) * Math.min(1, dt * 6);
  });
  const near = () => {
    const p = K.player && K.player.pos;
    if (!p || document.querySelector("dialog[open]") || (K.vehicles && K.vehicles.active)) return null;
    return lanes.find(l => (l.bx - p.x) ** 2 + (l.bz - p.z) ** 2 < 5) || null;
  };
  const KEY = "kaist.olevLane.v1";
  let seen = false; try { seen = localStorage.getItem(KEY) === "1"; } catch (e) {}
  K.interactors = K.interactors || [];
  K.interactors.push({
    prompt() { return near() ? L("무선 충전 구간 안내 읽기", "Read the wireless charging sign") : null; },
    interact() {
      if (!near()) return false;
      let msg = "⚡ " + L("무선 충전 구간. 도로 밑에 묻은 코일이 지나가는 전기 버스에 전기를 보내요. KAIST가 연구한 온라인 전기차(OLEV) 방식이에요.",
        "Wireless charging lane. Coils under the road feed power to electric buses as they drive over. It is the Online Electric Vehicle (OLEV) idea researched at KAIST.");
      if (!seen) { seen = true; try { localStorage.setItem(KEY, "1"); } catch (e) {} if (K.rpg) { K.rpg.addXP(10, L("무선 충전 구간", "Wireless charging lane")); msg += "  +10 XP"; } }
      K.toast(msg); K.emit && K.emit("propAction", { kind: "olevLane" });
      return true;
    }
  });
  K.olevLane = { lanes, get glowing() { return glow > 0; } };
});
