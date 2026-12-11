/* campus-monuments.js: OSM 점(© OpenStreetMap contributors, ODbL)에 있는데 아직 아무것도 없던 기념물과 작은 시설.
   - artwork "장영실상": 화강석 받침 위 청동빛 서 있는 인물상(조선 세종 때 과학 기술자. 모양은 지어낸 것, 실제 조각을 본뜬 것 아님).
   - artwork "석림의 종": 돌 받침과 두 기둥, 들보에 매단 종(모양은 지어낸 것).
   - clock: 기둥 시계 하나. 바늘이 게임 시계(K.clock)를 따라 돈다.
   - taxi: 택시 승강장 표지 기둥. bicycle_repair_station: 공기 주입기 달린 자전거 정비대.
   정적 부분은 합친 메시를 160m 칸으로 나눠 가까운 칸만(KaistProps.chunks), 시계 바늘은 시계에서 120m 안일 때만 그린다. 기념물 앞에서 E로 안내문을 읽는다(처음이면 +5 XP). */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low", L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !D || !D.poi) return;
  const m = new T.Matrix4(), sites = [], solids = [];
  let clock = null;
  const seg = low ? 8 : 14;
  const geo = P.build(add => {
    const put = (g, color, x, y, z, yaw) => { m.makeRotationY(yaw).setPosition(x, y, z); add(g.applyMatrix4(m), color); };
    const box = (w, h, d, bx, by, bz, c, x, y, z, yaw) => put(new T.BoxGeometry(w, h, d).translate(bx, by, bz), c, x, y, z, yaw);
    const cyl = (r0, r1, h, bx, by, bz, c, x, y, z, yaw, n = seg) => put(new T.CylinderGeometry(r0, r1, h, n).translate(bx, by, bz), c, x, y, z, yaw);
    for (const p of D.poi) {
      const [x, z] = p.c;
      if (K.buildingAt(x, z) || K.waterAt(x, z) !== null) continue;
      const y = P.ground(K, x, z), f = P.facing ? P.facing(K, x, z) : 0;
      if (p.t === "artwork" && /장영실/.test(p.n || "")) {
        box(2.4, .5, 2.4, 0, .25, 0, "#a9a49a", x, y, z, f); box(1.5, 1.6, 1.5, 0, 1.3, 0, "#c3bdb1", x, y, z, f);
        box(.9, .35, .03, 0, 1.25, .76, "#6d5a3a", x, y, z, f);
        const B = "#5f5a45", top = 2.1;
        cyl(.34, .42, 1.15, 0, top + .58, 0, B, x, y, z, f); // 두루마기 자락
        cyl(.24, .32, .7, 0, top + 1.5, 0, B, x, y, z, f); // 몸통
        put(new T.SphereGeometry(.17, seg, 8).translate(0, top + 2.03, 0), B, x, y, z, f);
        cyl(.24, .24, .03, 0, top + 2.17, 0, B, x, y, z, f); cyl(.1, .12, .17, 0, top + 2.27, 0, B, x, y, z, f); // 갓
        box(.12, .5, .12, .3, top + 1.35, .12, B, x, y, z, f); // 팔
        box(.36, .26, .2, -.2, top + 1.3, .3, B, x, y, z, f); // 손에 든 물건(측우기 같은 원통 대신 상자)
        sites.push({ kind: "statue", x, z, name: p.n, en: p.en });
        solids.push({ x, z, yaw: f, hw: 1.2, hd: 1.2 });
      } else if (p.t === "artwork") {
        box(3.4, .4, 2, 0, .2, 0, "#a9a49a", x, y, z, f);
        for (const sx of [-1.25, 1.25]) box(.35, 3.4, .35, sx, 2.1, 0, "#7a6a55", x, y, z, f);
        box(3.2, .35, .45, 0, 3.9, 0, "#7a6a55", x, y, z, f);
        put(new T.ConeGeometry(1.6, .5, 4).rotateY(Math.PI / 4).scale(1.1, 1, .55).translate(0, 4.3, 0), "#4a5a50", x, y, z, f);
        // 종: 아래가 넓은 몸통과 위 고리
        put(new T.CylinderGeometry(.42, .62, 1.3, seg, 1, true).translate(0, 2.95, 0), "#5c6b52", x, y, z, f);
        put(new T.SphereGeometry(.42, seg, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 3.6, 0), "#5c6b52", x, y, z, f);
        cyl(.64, .64, .08, 0, 2.32, 0, "#4d5a45", x, y, z, f);
        cyl(.05, .05, .3, 0, 3.72, 0, "#3e3a33", x, y, z, f, 6);
        sites.push({ kind: "bell", x, z, name: p.n, en: p.en });
        solids.push({ x, z, yaw: f, hw: 1.7, hd: 1 });
      } else if (p.t === "clock") {
        cyl(.09, .11, 3.4, 0, 1.7, 0, "#2f3a3f", x, y, z, f, 8);
        put(new T.CylinderGeometry(.42, .42, .16, seg).rotateX(Math.PI / 2).translate(0, 3.55, 0), "#2f3a3f", x, y, z, f);
        for (const s of [1, -1]) put(new T.CircleGeometry(.36, seg).rotateY(s > 0 ? 0 : Math.PI).translate(0, 3.55, .082 * s), "#f6f3ea", x, y, z, f);
        clock = { x, y: y + 3.55, z, yaw: f };
        solids.push({ x, z, yaw: f, hw: .15, hd: .15 });
      } else if (p.t === "taxi") {
        cyl(.05, .05, 2.6, 0, 1.3, 0, "#8d969a", x, y, z, f, 6);
        box(.7, .5, .04, 0, 2.45, 0, "#f2c230", x, y, z, f);
        box(.6, .12, .045, 0, 2.55, 0, "#1d2a3a", x, y, z, f);
        solids.push({ x, z, yaw: f, hw: .1, hd: .1 });
      } else if (p.t === "bicycle_repair_station") {
        box(.3, 1.3, .18, 0, .65, 0, "#2f8a4c", x, y, z, f);
        box(.7, .06, .06, 0, 1.25, 0, "#c9cfd2", x, y, z, f);
        cyl(.06, .06, .8, .45, .4, 0, "#2b2d2f", x, y, z, f, 6);
        solids.push({ x, z, yaw: f, hw: .2, hd: .15 });
      }
    }
  });
  if (geo.attributes.position.count) {
    P.chunks(K, geo, { name: "campus-monuments", cell: 160, range: low ? 160 : 300, castShadow: !low });
  }
  if (P.solid) P.solid(K, solids);
  // 시계 바늘: 앞뒤 두 면, 시침과 분침
  if (clock) {
    const hands = new T.Group(), mat = new T.MeshBasicMaterial({ color: "#1e2326" });
    const make = (len, w) => { const g = new T.Group(), b = new T.Mesh(new T.BoxGeometry(w, len, .01).translate(0, len / 2, 0), mat); g.add(b); return g; };
    const faces = [1, -1].map(s => { const f = new T.Group(); f.position.z = .09 * s; if (s < 0) f.rotation.y = Math.PI; const h = make(.2, .04), mi = make(.3, .025); f.add(h, mi); hands.add(f); return { h, mi }; });
    hands.position.set(clock.x, clock.y, clock.z); hands.rotation.y = clock.yaw; hands.name = "campus-monument-clock"; K.scene.add(hands);
    let wait = 0;
    K.onFrame(dt => {
      wait -= dt || .016; if (wait > 0 || !K.clock) return; wait = .5;
      const cp = K.camera.position; hands.visible = (cp.x - clock.x) ** 2 + (cp.z - clock.z) ** 2 < 120 * 120;
      if (!hands.visible) return;
      const mins = K.clock.minutes % 1440, hr = mins / 60;
      for (const f of faces) { f.h.rotation.z = -(hr % 12) / 12 * Math.PI * 2; f.mi.rotation.z = -(mins % 60) / 60 * Math.PI * 2; }
    });
  }
  // 안내문
  const SEEN = "kaist.monuments.v1";
  let seen = {};
  try { seen = JSON.parse(localStorage.getItem(SEEN) || "{}") || {}; } catch (e) {}
  const TEXT = {
    statue: [L("장영실상. 조선 세종 때 해시계, 물시계 같은 기구를 만든 과학 기술자를 기린다.", "Statue of Jang Yeong-sil, the Joseon-era engineer known for sundials and water clocks."), L("장영실상", "Statue of Jang Yeong-sil")],
    bell: [L("석림의 종. 오가는 사람들이 한 번씩 올려다보고 지나간다.", "The Carillon of Great Scholars. People glance up at it as they pass."), L("석림의 종", "Carillon of Great Scholars")]
  };
  K.interactors = K.interactors || [];
  const near = () => {
    const p = K.player && K.player.pos;
    if (!p || document.querySelector("dialog[open]") || (K.vehicles && K.vehicles.active)) return null;
    return sites.find(s => Math.hypot(s.x - p.x, s.z - p.z) < 3.2) || null;
  };
  K.interactors.push({
    prompt() { const s = near(); return s ? L(`${TEXT[s.kind][1]} 안내문 읽기`, `Read the ${TEXT[s.kind][1]} plaque`) : null; },
    interact() {
      const s = near();
      if (!s) return false;
      let msg = TEXT[s.kind][0];
      if (!seen[s.kind]) { seen[s.kind] = 1; try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (e) {} if (K.rpg) { K.rpg.addXP(5, TEXT[s.kind][1]); msg += "  +5 XP"; } }
      K.toast(msg); K.emit && K.emit("propAction", { kind: s.kind });
      return true;
    }
  });
  K.monuments = { sites, clock };
});
