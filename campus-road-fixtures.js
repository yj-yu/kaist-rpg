/* campus-road-fixtures.js: 캠퍼스 차도 가의 소화전과 횡단보도 볼라드.
   - 소화전: 캠퍼스 안 차도(tertiary, secondary, residential, unclassified, service)를 따라 약 110m마다(휴대폰 160m)
     차도 가장자리 바로 바깥에 빨간 지상식 소화전. 간격은 지어낸 값이다.
   - 볼라드: OSM crossing 점(© OpenStreetMap contributors, ODbL) 양쪽 보도 끝에 두 개씩.
     차가 보도로 올라오지 못하게 막는 낮은 기둥으로, 노란 반사띠를 둘렀다.
   둘 다 KaistProps.near로 카메라 주변만 채운다. 그리기 호출 2번. 장식이라 충돌은 넣지 않는다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !D.campus) return;
  const ROADS = ["primary", "secondary", "tertiary", "residential", "unclassified", "service", "living_street", "primary_link", "secondary_link", "tertiary_link"];
  const offRoad = (x, z) => P.onCampus(K, x, z) && P.free(K, x, z) && !K.roadAt(x, z);
  // 길 위 점(px,pz)에서 법선 n 방향으로 차도를 벗어난 첫 자리 + extra
  function edge(px, pz, nx, nz, extra, max = 9) {
    for (let d = .5; d <= max; d += .25) {
      const x = px + nx * d, z = pz + nz * d;
      if (!K.roadAt(x, z)) {
        const fx = x + nx * extra, fz = z + nz * extra;
        return offRoad(fx, fz) ? [fx, fz] : null;
      }
    }
    return null;
  }
  const hydrants = [], bollards = [];
  const STEP = low ? 160 : 110;
  let walked = STEP * .3;
  for (const s of P.segments(K, ["tertiary", "secondary", "residential", "unclassified", "service"])) {
    walked += s.L;
    while (walked >= STEP) {
      walked -= STEP;
      const t = Math.max(0, s.L - walked) / s.L, px = s.ax + (s.bx - s.ax) * t, pz = s.az + (s.bz - s.az) * t;
      if (!P.onCampus(K, px, pz)) continue;
      const side = P.rng(px, pz)() < .5 ? 1 : -1;
      for (const sd of [side, -side]) {
        const nx = -s.uz * sd, nz = s.ux * sd, at = edge(px, pz, nx, nz, .45);
        if (!at) continue;
        if (hydrants.some(h => (h.x - at[0]) ** 2 + (h.z - at[1]) ** 2 < 2500)) break;
        hydrants.push({ x: at[0], y: P.ground(K, at[0], at[1]), z: at[1], yaw: Math.atan2(-nx, -nz) });
        break;
      }
    }
  }
  for (const p of D.poi || []) {
    if (p.t !== "crossing" || !p.c || !P.onCampus(K, p.c[0], p.c[1])) continue;
    const w = P.nearestWay(K, p.c[0], p.c[1], ROADS);
    if (!w || w.d > 3) continue;
    for (const sd of [1, -1]) {
      const nx = -w.s.uz * sd, nz = w.s.ux * sd, at = edge(w.px, w.pz, nx, nz, .35, 7);
      if (!at) continue;
      for (const o of [-1.6, 1.6]) {
        const x = at[0] + w.s.ux * o, z = at[1] + w.s.uz * o;
        if (!offRoad(x, z) || bollards.some(b => (b.x - x) ** 2 + (b.z - z) ** 2 < 1) || hydrants.some(h => (h.x - x) ** 2 + (h.z - z) ** 2 < 1) || P.crowded(K, x, z, .9)) continue;
        bollards.push({ x, y: P.ground(K, x, z), z, yaw: 0 });
      }
    }
  }
  const seg = low ? 7 : 10;
  // 지상식 소화전: 빨간 몸통, 위 뚜껑, 양옆 방수구, 앞 큰 방수구
  const hydrantGeo = P.build(add => {
    const red = "#c4262b", dark = "#8f1b1f", cap = "#b0b4b6";
    add(new T.CylinderGeometry(.16, .18, .08, seg).translate(0, .04, 0), dark);
    add(new T.CylinderGeometry(.12, .13, .72, seg).translate(0, .44, 0), red);
    add(new T.CylinderGeometry(.14, .14, .05, seg).translate(0, .82, 0), dark);
    add(new T.SphereGeometry(.12, seg, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, .84, 0), red);
    add(new T.CylinderGeometry(.03, .03, .06, 6).translate(0, .98, 0), cap);
    for (const sx of [-1, 1]) add(new T.CylinderGeometry(.05, .05, .1, 8).rotateZ(Math.PI / 2).translate(sx * .16, .58, 0), cap);
    add(new T.CylinderGeometry(.065, .065, .1, 8).rotateX(Math.PI / 2).translate(0, .52, .15), cap);
  });
  // 볼라드: 진회색 기둥, 노란 반사띠, 둥근 머리
  const bollardGeo = P.build(add => {
    add(new T.CylinderGeometry(.07, .08, .8, seg).translate(0, .4, 0), "#4b5154");
    add(new T.CylinderGeometry(.075, .075, .08, seg).translate(0, .64, 0), "#e7c43a");
    add(new T.SphereGeometry(.07, seg, 3, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, .8, 0), "#4b5154");
  });
  const h = P.near(K, hydrantGeo, hydrants, { name: "campus-hydrants", range: 160, lowRange: 100 });
  const b = P.near(K, bollardGeo, bollards, { name: "campus-bollards", range: 160, lowRange: 100 });
  K.roadFixtures = { hydrants: hydrants.length, bollards: bollards.length, list: { hydrants, bollards }, refill() { h.refill(); b.refill(); } };
});
