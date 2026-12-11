/* campus-plaza-planters.js: 넓은 보행 광장 한가운데의 화단 의자(네모난 돌 화단 + 둘레 나무 걸터앉기 + 작은 나무).
   캠퍼스 안에서 roadAt이 pedestrian이고 사방 6m가 모두 pedestrian인 넓은 광장 자리를 12m 격자로 찾아, 16m 이상 띄워 놓는다.
   출입구(K.entrancePlanters.doorList) 8m 안, 다른 소품 3m 안은 피한다. 자리와 모양은 지어낸 것.
   InstancedMesh 1개(KaistProps.near). 화단 몸통은 보행 충돌. E로 걸터앉아 쉬면 벤치와 같다(K.plazaPlanters.seats를 campus-prop-actions가 읽는다). */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !D.bounds) return;
  const isP = (x, z) => { const r = K.roadAt(x, z); return !!r && r.type === "pedestrian"; };
  const doors = (K.entrancePlanters && K.entrancePlanters.doorList) || [];
  const items = [];
  const [x0, z0, x1, z1] = D.bounds;
  for (let x = x0 + 6; x < x1; x += 12) for (let z = z0 + 6; z < z1; z += 12) {
    if (!P.onCampus(K, x, z) || !isP(x, z)) continue;
    if (![[6, 0], [-6, 0], [0, 6], [0, -6], [4, 4], [-4, -4], [4, -4], [-4, 4]].every(([u, v]) => isP(x + u, z + v) && P.free(K, x + u, z + v))) continue;
    if (doors.some(d => (d.x - x) ** 2 + (d.z - z) ** 2 < 64)) continue;
    if (P.crowded(K, x, z, 3) || items.some(i => (i.x - x) ** 2 + (i.z - z) ** 2 < 256)) continue;
    const w = P.nearestWay(K, x, z, ["footway", "pedestrian"]);
    items.push({ x, y: P.ground(K, x, z), z, yaw: w ? Math.atan2(w.s.ux, w.s.uz) : 0 });
  }
  if (!items.length) return;
  const seg = low ? 6 : 8;
  const geo = P.build(add => {
    P.box(add, 2.4, .45, 2.4, 0, .225, 0, "#b9b2a6");
    P.box(add, 2.2, .04, 2.2, 0, .46, 0, "#5a4632");
    for (const [x, z, w, d] of [[0, 1.3, 2.6, .36], [0, -1.3, 2.6, .36], [1.3, 0, .36, 1.9], [-1.3, 0, .36, 1.9]]) P.box(add, w, .06, d, x, .48, z, "#a8794a");
    add(new T.CylinderGeometry(.07, .09, 1.6, seg).translate(0, 1.2, 0), "#6b4a30");
    for (const [x, y, z, r] of [[0, 2.2, 0, .75], [.35, 1.95, .2, .5], [-.35, 2.0, -.2, .55]]) add(new T.IcosahedronGeometry(r, 0).translate(x, y, z), "#4f8a3c");
    for (let i = 0; i < 6; i++) { const a = i * 1.05; add(new T.IcosahedronGeometry(.22, 0).scale(1, .6, 1).translate(Math.cos(a) * .7, .55, Math.sin(a) * .7), "#5f9e3c"); }
  });
  P.near(K, geo, items, { name: "campus-plaza-planters", range: 170, lowRange: 100 });
  if (P.solid) P.solid(K, items.map(i => ({ x: i.x, z: i.z, yaw: i.yaw, hw: 1.2, hd: 1.2 })));
  // 걸터앉기: campus-prop-actions.js가 벤치처럼 쉬는 자리로 읽는다(화단 네 변)
  const seats = [];
  for (const i of items) for (const [u, v] of [[0, 1.7], [0, -1.7], [1.7, 0], [-1.7, 0]]) {
    const c = Math.cos(i.yaw), s = Math.sin(i.yaw);
    seats.push({ x: i.x + c * u + s * v, z: i.z - s * u + c * v });
  }
  K.plazaPlanters = { items, seats };
});
