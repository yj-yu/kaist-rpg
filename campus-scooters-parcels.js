/* campus-scooters-parcels.js: 아무렇게나 세워 둔 공유 전동 킥보드와 기숙사 앞 택배 상자.
   - 킥보드: OSM 자전거 주차 점(© OpenStreetMap contributors, ODbL) 옆, 그리고 교내 건물 출입구
     (campus-entrance-planters.js의 doorList) 세 곳 중 한 곳쯤에 받침대를 내리고 살짝 기울여 세운다.
     색은 지어낸 공유 서비스 색 네 가지(상표 없음).
   - 택배 상자: 기숙사(b.k === "dorm") 출입구 한쪽 벽 앞에 크기가 다른 상자 더미.
   그리기 호출 2번(KaistProps.near), 장식이라 충돌은 넣지 않는다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !D.campus) return;
  const open = (x, z) => P.onCampus(K, x, z) && P.free(K, x, z) && !(K.roadAt(x, z) && !["footway", "pedestrian", "path"].includes(K.roadAt(x, z).type));
  const scooters = [], parcels = [];
  const COLORS = ["#2fb36a", "#19a7a0", "#f07d2a", "#7a54c7"];
  function scooter(x, z, rnd) {
    if (!open(x, z) || scooters.some(s => (s.x - x) ** 2 + (s.z - z) ** 2 < .8)) return;
    scooters.push({ x, y: P.ground(K, x, z), z, yaw: rnd() * Math.PI * 2, tilt: .1 + rnd() * .06, color: COLORS[Math.floor(rnd() * COLORS.length)] });
  }
  for (const p of D.poi || []) {
    if (p.t !== "bicycle_parking" || !p.c || !P.onCampus(K, p.c[0], p.c[1])) continue;
    const rnd = P.rng(p.c[0] + 3, p.c[1] - 7), n = rnd() < .5 ? 1 : 2 + (rnd() < .3);
    for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, r = 3 + rnd() * 2.5; scooter(p.c[0] + Math.cos(a) * r, p.c[1] + Math.sin(a) * r, rnd); }
  }
  const doors = (K.entrancePlanters && K.entrancePlanters.doorList) || [];
  for (const d of doors) {
    const rnd = P.rng(d.x - 11, d.z + 5), ax = d.nz, az = -d.nx;
    if (rnd() < .33) {
      const o = (rnd() < .5 ? -1 : 1) * (d.half + 2.6 + rnd() * 1.5), f = 1.5 + rnd() * 2;
      scooter(d.x + ax * o + d.nx * f, d.z + az * o + d.nz * f, rnd);
    }
    if (d.b && d.b.k === "dorm") {
      // 문 옆 벽 앞(화분 바깥쪽)에 상자 더미 하나
      const side = rnd() < .5 ? -1 : 1, o = side * (d.half + 2.2), x = d.x + ax * o + d.nx * .55, z = d.z + az * o + d.nz * .55;
      if (open(x, z)) parcels.push({ x, y: P.ground(K, x, z), z, yaw: Math.atan2(d.nx, d.nz) + (rnd() - .5) * .3, color: ["#c89a62", "#b98a55", "#d4a873"][Math.floor(rnd() * 3)] });
    }
  }
  // 킥보드: 앞이 +x. 발판, 앞 기둥, 손잡이, 작은 바퀴 둘, 받침대. 발판과 기둥이 순백이라 인스턴스 색.
  const seg = low ? 6 : 10;
  const scooterGeo = P.build(add => {
    const dark = "#262a2d", grey = "#5b6166";
    P.box(add, .78, .06, .17, 0, .12, 0, "#ffffff");
    P.box(add, .7, .012, .14, 0, .156, 0, "#30343a");
    P.bar(add, [.36, .12, 0], [.42, 1.08, 0], .028, "#ffffff", 6);
    P.bar(add, [.42, 1.08, -.24], [.42, 1.08, .24], .018, dark, 5);
    for (const z of [-.25, .25]) P.bar(add, [.42, 1.08, z * .92], [.42, 1.08, z * 1.08], .026, dark, 5);
    P.box(add, .08, .05, .1, .42, 1.1, 0, grey);
    for (const x of [-.4, .44]) add(new T.CylinderGeometry(.1, .1, .05, seg).rotateX(Math.PI / 2).translate(x, .1, 0), dark);
    P.bar(add, [-.4, .1, 0], [-.3, .13, 0], .02, grey, 4);
    P.bar(add, [-.1, .1, .08], [-.18, .01, .2], .012, grey, 4);
  });
  // 택배 상자 더미: 순백 상자(인스턴스 색이 골판지 색), 테이프와 송장은 제 색
  const parcelGeo = P.build(add => {
    const tape = "#c9b48a", label = "#f4f4f0";
    const boxes = [[.6, .42, .45, 0, 0, 0], [.42, .3, .36, .05, .42, .02], [.34, .26, .3, .56, 0, .05], [.3, .2, .24, .58, .26, 0], [.5, .22, .38, -.02, 0, .5]];
    for (const [w, h, d, x, y, z] of boxes) {
      P.box(add, w, h, d, x, y + h / 2, z, "#ffffff");
      P.box(add, w + .004, .02, .06, x, y + h + .001, z, tape);
      P.box(add, .14, .09, .004, x - w * .15, y + h * .6, z + d / 2 + .002, label);
    }
  });
  const a = P.near(K, scooterGeo, scooters, { name: "campus-scooters", range: 150, lowRange: 90 });
  const b = parcels.length ? P.near(K, parcelGeo, parcels, { name: "campus-parcels", range: 120, lowRange: 80 }) : null;
  K.scootersParcels = { scooters: scooters.length, parcels: parcels.length, list: { scooters, parcels }, refill() { a.refill(); b && b.refill(); } };
});
