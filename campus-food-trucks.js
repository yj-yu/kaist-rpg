/* campus-food-trucks.js: 학생회관(W2)과 교내 식당 건물(k="food") 근처 광장에 평일 점심, 저녁에만 서는 푸드트럭.
   자리: 건물 가운데에서 15~60m 안(건물 테두리 안 중정은 뺌), 찻길에서 12m 안, 트럭 크기(6m x 2.6m)가 길 밖 빈 땅에 들어가고 다른 소품과 겹치지 않는 곳. 앞(서빙 창)은 가까운 보행로를 본다.
   시간: 게임 달력 평일(월~금) 11~14시, 17~20시. 메뉴, 이름, 색은 지어낸 것(실제 업체 아님).
   트럭 몸체와 차양 KaistProps.near 1개 + 메뉴판 글씨 1개(그리기 호출 2번). E로 사 먹기: 체력 +20, 시간 10분, 트럭마다 15초 쉬었다가 다시, 하루 처음 +3XP. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !D || !D.b) return;
  const force = /[?&]foodtruck=on\b/.test(location.search);
  const hosts = D.b.filter(b => b.in && b.c && (b.d === "W2" || b.k === "food"));
  const trucks = [];
  const LEN = 6, WID = 2.6, CAR = ["service", "unclassified", "residential", "tertiary", "living_street"];
  for (const b of hosts) {
    if (trucks.length >= 4) break;
    let best = null;
    for (let r = 15; r <= 60 && !best; r += 3) {
      for (let k = 0; k < 20 && !best; k++) {
        const a = k / 20 * Math.PI * 2 + r, x = b.c[0] + Math.cos(a) * r, z = b.c[1] + Math.sin(a) * r;
        if (!P.onCampus(K, x, z) || P.inside(b.p, x, z) || trucks.some(t => (t.x - x) ** 2 + (t.z - z) ** 2 < 80 * 80)) continue;
        const yaw = P.facing(K, x, z, ["footway", "pedestrian", "path"]), c = Math.cos(yaw), s = Math.sin(yaw);
        let ok = true;
        for (const u of [-LEN / 2, -LEN / 4, 0, LEN / 4, LEN / 2]) for (const v of [-WID / 2, 0, WID / 2, WID / 2 + 1.2]) {
          const px = x + u * c + v * s, pz = z - u * s + v * c, rd = K.roadAt(px, pz);
          if (!P.free(K, px, pz) || rd && rd.type !== "footway" && rd.type !== "pedestrian" || P.crowded(K, px, pz, 1.2)) { ok = false; break; }
        }
        const car = ok && P.nearestWay(K, x, z, CAR);
        if (ok && car && car.d < 12) best = { x, z, yaw }; // 차가 들어올 수 있게 찻길 12m 안
      }
    }
    if (best) trucks.push({ ...best, y: K.hAt(best.x, best.z), host: b.d || b.n || "", hostName: b.n || "", n: trucks.length });
  }
  if (!trucks.length) return;
  const COL = ["#e85d4a", "#3f7fd6", "#f2c230", "#4caf6a"];
  // 몸체는 흰색(인스턴스 색), 나머지는 제 색. 로컬 x가 트럭 길이, +z가 서빙 창.
  const geo = P.build(add => {
    const W = "#ffffff";
    P.box(add, 4.2, 2.2, WID, -.6, 1.55, 0, W);
    P.box(add, 1.6, 1.6, WID - .1, 2.2, 1.25, 0, W);
    P.box(add, .05, .7, WID - .3, 3.02, 1.55, 0, "#9fc6dc");
    P.box(add, 2.6, 1, .04, -.6, 1.75, WID / 2 + .01, "#2b2b2b");
    P.box(add, 2.6, .08, .6, -.6, 1.2, WID / 2 + .3, "#d8d8d8");
    const awn = new T.BoxGeometry(2.9, .05, 1.1); awn.rotateX(.35); add(awn.translate(-.6, 2.55, WID / 2 + .5), "#f4f1e6");
    for (let i = 0; i < 6; i++) { const st = new T.BoxGeometry(.24, .055, 1.1); st.rotateX(.35); add(st.translate(-1.85 + i * .5, 2.56, WID / 2 + .5), "#e85d4a"); }
    for (const x of [-2.2, -.4, 1, 2.3]) for (const z of [-WID / 2 + .05, WID / 2 - .05]) add(new T.CylinderGeometry(.38, .38, .25, 10).rotateX(Math.PI / 2).translate(x, .4, z), "#1c1c1c");
    P.box(add, LEN - .3, .2, WID - .2, -.1, .55, 0, "#5a5a5a");
  });
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
  const g = cv.getContext("2d");
  g.fillStyle = "#2b2b2b"; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#f2c230"; g.font = "bold 44px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(L("캠퍼스 푸드트럭", "Campus Food Truck"), 256, 42);
  const MENU = [["닭꼬치", "Chicken skewer", "3,500"], ["타코야키", "Takoyaki", "4,000"], ["떡볶이", "Tteokbokki", "3,000"], ["아이스티", "Iced tea", "2,000"]];
  g.font = "30px sans-serif"; g.textAlign = "left";
  MENU.forEach((m, i) => { g.fillStyle = "#f4f1e6"; g.fillText(L(m[0], m[1]), 40, 100 + i * 42); g.textAlign = "right"; g.fillStyle = "#f2c230"; g.fillText(m[2], 472, 100 + i * 42); g.textAlign = "left"; });
  const tex = new T.CanvasTexture(cv); if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace;
  const face = new T.PlaneGeometry(2.5, .95).translate(-.6, 1.75, WID / 2 + .035);
  const items = trucks.map(t => ({ ...t, color: COL[t.n % COL.length] }));
  const body = P.near(K, geo, items, { name: "campus-food-trucks", range: 160, lowRange: 100 });
  const menu = P.near(K, face, trucks, { name: "campus-food-truck-menus", range: 60, lowRange: 40, shadow: false, material: new T.MeshLambertMaterial({ map: tex }) });
  const open = () => {
    if (force) return true;
    const c = K.clock && K.clock.calendar, h = K.clock ? K.clock.hour : 12;
    if (c && (c.weekday === 0 || c.weekday === 6)) return false;
    return h >= 11 && h < 14 || h >= 17 && h < 20;
  };
  let wait = 0, isOpen = null;
  K.onFrame(dt => {
    wait -= dt || .016; if (wait > 0) return; wait = 1;
    const o = open(); if (o === isOpen) return; isOpen = o;
    body.mesh.visible = menu.mesh.visible = o;
  });
  // 충돌 없음: 트럭은 시간에 따라 사라지는데 보행 충돌(KaistProps.solid)은 켜고 끌 수 없어서.
  const KEY = "kaist.foodTrucks.v1", today = () => new Date().toISOString().slice(0, 10);
  let xpDay = ""; try { xpDay = localStorage.getItem(KEY) || ""; } catch (e) {}
  const cool = new Map();
  const near = () => {
    const p = K.player && K.player.pos;
    if (!p || !isOpen || document.querySelector("dialog[open]") || (K.vehicles && K.vehicles.active)) return null;
    return trucks.find(t => { const fx = t.x + Math.sin(t.yaw) * (WID / 2 + 1), fz = t.z + Math.cos(t.yaw) * (WID / 2 + 1); return (fx - p.x) ** 2 + (fz - p.z) ** 2 < 6; }) || null;
  };
  K.interactors = K.interactors || [];
  K.interactors.push({
    prompt() {
      const t = near(); if (!t) return null;
      const left = Math.ceil(((cool.get(t) || 0) - performance.now()) / 1000);
      return left > 0 ? L("푸드트럭: 조리 중 " + left + "초", "Food truck: cooking, " + left + "s") : L("푸드트럭에서 사 먹기", "Buy from the food truck");
    },
    interact() {
      const t = near(); if (!t) return false;
      if ((cool.get(t) || 0) > performance.now()) return true;
      cool.set(t, performance.now() + 15000);
      const m = MENU[Math.floor(Math.random() * MENU.length)], c = K.combat, before = c && c.hp;
      if (c && c.hp > 0 && c.applyHealth) c.applyHealth(Math.min(c.maxHp, c.hp + 20));
      let msg = "🚚 " + L(`${m[0]} 하나 (${m[2]}원).`, `One ${m[1]} (${m[2]} won).`);
      if (K.clock?.speed > 0) {
        K.clock.advance(10);
        msg += L(" 줄 서는 동안 10분이 갔어요.", " Ten minutes in line.");
      }
      if (c && c.hp > before) msg += L("  체력 +", "  HP +") + Math.round(c.hp - before);
      if (xpDay !== today()) { xpDay = today(); try { localStorage.setItem(KEY, xpDay); } catch (e) {} if (K.rpg) { K.rpg.addXP(3, L("푸드트럭", "Food truck")); msg += "  +3 XP"; } }
      K.toast(msg); K.emit && K.emit("propAction", { kind: "foodTruck", host: t.host });
      return true;
    }
  });
  K.foodTrucks = { trucks, get open() { return !!isOpen; } };
});
