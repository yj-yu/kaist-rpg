/* campus-cafe-terraces.js: 캠퍼스 카페와 편의점 앞의 파라솔 탁자, 자판기.
   자리는 campus.json의 OSM 점(© OpenStreetMap contributors, ODbL)에서 시작한다. 점은 대개 건물 안에 있으므로
   가장 가까운 보행로 쪽으로 걸어 나가 건물 벽을 벗어난 첫 빈 땅을 문 앞으로 본다.
     - cafe, bakery, ice_cream, fast_food, food_court: 문 앞 3m 바깥에 파라솔 탁자 두세 개
     - convenience: 벽에 등을 댄 자판기 둘과 파라솔 탁자 하나
     - vending_machine 점: 자판기 하나
     - outdoor_seating 면: 면 안을 3m 격자로 채운 파라솔 탁자
   파라솔 색과 자판기 색은 인스턴스 색(흰 정점색 부분에만 묻음). 그리기 호출 2번, 카메라 주변만 채운다.
   장식이라 충돌은 넣지 않는다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !D.campus) return;
  const WALK = ["footway", "pedestrian", "path", "service", "living_street", "residential", "unclassified"];
  const open = (x, z) => P.free(K, x, z) && !K.roadAt(x, z) && P.onCampus(K, x, z);
  const tables = [], machines = [], used = [];
  const roomy = (x, z, r) => used.every(u => (u[0] - x) ** 2 + (u[1] - z) ** 2 > r * r);
  const PARASOL = ["#2f7d4f", "#c8402d", "#1f5f99", "#e2b13c", "#f2efe6", "#7b4ba0"];
  const MACHINE = ["#c22a2f", "#1d5fa8", "#e9e7e1", "#2f8a4c"];
  function table(x, z, rnd) {
    if (!open(x, z) || !roomy(x, z, 2.3)) return false;
    tables.push({ x, y: P.ground(K, x, z), z, yaw: rnd() * Math.PI, color: PARASOL[Math.floor(rnd() * PARASOL.length)] });
    used.push([x, z]); return true;
  }
  // 점에서 보행로 쪽으로 나가 벽 밖 첫 빈 땅. {x,z,ox,oz(바깥 방향),wx,wz(벽 쪽 마지막 막힌 점)}
  function doorstep(x, z) {
    const w = P.nearestWay(K, x, z, WALK);
    if (!w || w.d > 60) return null;
    let ox = w.px - x, oz = w.pz - z;
    const L = Math.hypot(ox, oz) || 1; ox /= L; oz /= L;
    let inBuilding = !!K.buildingAt(x, z);
    for (let d = 0; d <= Math.min(60, w.d + 2); d += .3) {
      const px = x + ox * d, pz = z + oz * d;
      if (K.buildingAt(px, pz)) { inBuilding = true; continue; }
      if (!inBuilding && d === 0) return { x: px, z: pz, ox, oz, wall: false };
      if (open(px, pz)) return { x: px, z: pz, ox, oz, wall: inBuilding };
    }
    return null;
  }
  const FOOD = new Set(["cafe", "bakery", "ice_cream", "fast_food", "food_court"]);
  for (const p of D.poi || []) {
    if (!p.c || !P.onCampus(K, p.c[0], p.c[1])) continue;
    const food = FOOD.has(p.t), shop = p.t === "convenience", vend = p.t === "vending_machine";
    if (!food && !shop && !vend) continue;
    const s = doorstep(p.c[0], p.c[1]);
    if (!s) continue;
    const rnd = P.rng(p.c[0], p.c[1]), ax = -s.oz, az = s.ox;
    if (shop || vend) {
      // 자판기: 벽에 등을 대고 바깥을 본다. 문을 막지 않게 옆으로 2m 비킨다.
      const n = vend ? 1 : 2, side = rnd() < .5 ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const o = side * (2 + i * 1.0), x = s.x + ax * o + s.ox * .45, z = s.z + az * o + s.oz * .45;
        if (!open(x, z) || !roomy(x, z, .8)) continue;
        machines.push({ x, y: P.ground(K, x, z), z, yaw: Math.atan2(s.ox, s.oz), color: MACHINE[Math.floor(rnd() * MACHINE.length)] });
        used.push([x, z]);
      }
    }
    if (food || shop) {
      const want = shop ? 1 : 2 + (rnd() < .5);
      let placed = 0;
      for (let k = 0; k < 10 && placed < want; k++) {
        const f = 3.2 + (k % 2) * 2.6, o = (Math.floor(k / 2) - 2) * 2.6 * (k % 2 ? 1 : -1);
        if (table(s.x + s.ox * f + ax * o, s.z + s.oz * f + az * o, rnd)) placed++;
      }
    }
  }
  for (const a of D.a) {
    if (a.t !== "outdoor_seating" || !a.p || a.p.length < 3) continue;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of a.p) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    const rnd = P.rng(x0, z0);
    let n = 0;
    for (let x = x0 + 1.5; x < x1 - 1; x += 3) for (let z = z0 + 1.5; z < z1 - 1; z += 3) {
      if (n < 24 && P.inside(a.p, x, z) && table(x, z, rnd)) n++;
    }
  }

  const seg = low ? 8 : 14;
  // 둥근 탁자, 의자 넷, 가운데 기둥과 파라솔(흰색 덮개가 인스턴스 색을 받는다)
  const tableGeo = P.build(add => {
    const metal = "#3b3f42", top = "#d9d4c8", seat = "#8a8f92";
    add(new T.CylinderGeometry(.45, .45, .04, seg).translate(0, .74, 0), top);
    add(new T.CylinderGeometry(.035, .035, .72, 6).translate(0, .36, 0), metal);
    add(new T.CylinderGeometry(.25, .28, .03, seg).translate(0, .015, 0), metal);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4, x = Math.cos(a) * .78, z = Math.sin(a) * .78;
      add(new T.CylinderGeometry(.19, .19, .04, seg).translate(x, .45, z), seat);
      add(new T.CylinderGeometry(.025, .03, .43, 5).translate(x, .22, z), metal);
      if (!low) add(new T.BoxGeometry(.34, .3, .03).rotateY(-a + Math.PI / 2).translate(Math.cos(a) * .95, .62, Math.sin(a) * .95), seat);
    }
    add(new T.CylinderGeometry(.025, .025, 1.8, 6).translate(0, 1.6, 0), "#dcdcdc");
    add(new T.ConeGeometry(1.35, .45, low ? 8 : 12, 1, true).translate(0, 2.35, 0), "#ffffff");
    add(new T.ConeGeometry(1.35, .45, low ? 8 : 12, 1, true).rotateX(Math.PI).translate(0, 2.34, 0), "#ffffff");
    add(new T.CylinderGeometry(1.36, 1.36, .12, low ? 8 : 12, 1, true).translate(0, 2.08, 0), "#ffffff");
  });
  // 자판기: 몸체(흰색, 인스턴스 색), 앞 진열창, 버튼 줄, 꺼내는 칸. 앞이 +z
  const machineGeo = P.build(add => {
    P.box(add, .9, 1.83, .72, 0, .915, 0, "#ffffff");
    P.box(add, .62, .95, .02, -.08, 1.25, .365, "#1d2a33");
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) P.box(add, .08, .16, .015, -.32 + c * .12, 1.02 + r * .3, .378, ["#d94a3a", "#f0c03a", "#3a8ad9", "#e8e8e8", "#5bb35b"][(r + c) % 5]);
    P.box(add, .1, .7, .02, .33, 1.2, .365, "#cfd4d6");
    P.box(add, .56, .16, .03, -.08, .32, .37, "#111417");
    P.box(add, .92, .06, .74, 0, 1.86, 0, "#2a2e31");
  });
  const t = P.near(K, tableGeo, tables, { name: "campus-terrace-tables", range: 170, lowRange: 100 });
  const m = P.near(K, machineGeo, machines, { name: "campus-vending", range: 150, lowRange: 90 });
  K.cafeTerraces = { tables: tables.length, machines: machines.length, list: { tables, machines }, refill() { t.refill(); m.refill(); } };
});
