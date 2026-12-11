/* district-guard-fences.js: 캠퍼스 밖 큰길 횡단보도 양옆 보도의 보행자 방호울타리. koreaworld-rpg sidewalk-props의 울타리 생각을 새로 만들었다.
   OSM crossing 점(© OpenStreetMap contributors, ODbL) 가운데 캠퍼스 밖, 큰길(primary, secondary, tertiary와 _link)에 있는 것만.
   차도 가장자리에서 0.35m 보도 쪽, 횡단보도 양옆 2.2m부터 길을 따라 2m 판을 셋씩(휴대폰 둘) 세운다. 흰 기둥과 위아래 난간, 세로살.
   판 한 장을 InstancedMesh로(KaistProps.near, 그리기 호출 1번). 판마다 보행 충돌(얇은 상자). */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !D.poi) return;
  const BIG = ["primary", "secondary", "tertiary", "primary_link", "secondary_link", "tertiary_link"];
  const CAR = new Set(BIG.concat(["residential", "unclassified", "service", "living_street"]));
  const isCar = (x, z) => { const r = K.roadAt(x, z); return !!r && CAR.has(r.type); };
  const panels = [];
  const N = low ? 2 : 3;
  for (const p of D.poi) {
    if (p.t !== "crossing" || !p.c || P.onCampus(K, p.c[0], p.c[1])) continue;
    const w = P.nearestWay(K, p.c[0], p.c[1], BIG);
    if (!w || w.d > 4) continue;
    const ux = w.s.ux, uz = w.s.uz;
    for (const sd of [1, -1]) {
      const nx = -uz * sd, nz = ux * sd;
      let edge = null;
      for (let d = .5; d <= 14; d += .25) if (!isCar(w.px + nx * d, w.pz + nz * d)) { edge = d + .35; break; }
      if (edge === null) continue;
      const bx = w.px + nx * edge, bz = w.pz + nz * edge;
      for (const dir of [1, -1]) for (let k = 0; k < N; k++) {
        const o = dir * (2.2 + 1 + k * 2), x = bx + ux * o, z = bz + uz * o;
        const ends = [[x - ux, z - uz], [x + ux, z + uz], [x, z]];
        if (!ends.every(([ex, ez]) => !isCar(ex, ez) && P.free(K, ex, ez))) break;
        if (P.crowded(K, x, z, .8) || panels.some(q => (q.x - x) ** 2 + (q.z - z) ** 2 < 1)) break;
        panels.push({ x, y: P.ground(K, x, z), z, yaw: Math.atan2(-uz, ux) });
      }
    }
  }
  if (!panels.length) return;
  const geo = P.build(add => {
    for (const sx of [-1, 1]) P.bar(add, [sx, 0, 0], [sx, 1, 0], .035, "#f2f2ee", 6);
    P.bar(add, [-1, .95, 0], [1, .95, 0], .025, "#f2f2ee", 6);
    P.bar(add, [-1, .25, 0], [1, .25, 0], .02, "#f2f2ee", 5);
    for (let i = 1; i < (low ? 8 : 14); i++) { const x = -1 + i * 2 / (low ? 8 : 14); P.box(add, .02, .68, .02, x, .6, 0, "#f2f2ee"); }
    P.box(add, .5, .14, .015, 0, .75, .02, "#2f6fc0");
    P.box(add, .46, .03, .016, 0, .75, .021, "#f2d23a");
  });
  P.near(K, geo, panels, { name: "district-guard-fences", range: 140, lowRange: 80 });
  if (P.solid) P.solid(K, panels.map(q => ({ x: q.x, z: q.z, yaw: q.yaw, hw: 1, hd: .06 })));
  K.guardFences = { panels };
});
