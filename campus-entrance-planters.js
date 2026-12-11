/* campus-entrance-planters.js: 교내 건물 출입구 양옆의 화분(콘크리트 화분, 둥근 관목, 계절 꽃).
   출입구 자리:
     - 들어갈 수 있는 건물 입구(K.interiors.entries의 문 위치와 바깥 방향)
     - 보행로(footway, pedestrian)가 교내 건물 벽에 닿아 끝나는 점. 길이 벽에서 끝나면 대개 문이다(추정).
   한 건물에 입구 둘까지, 문 가운데에서 옆으로 1.9m(문이 넓으면 더), 바깥으로 0.9m에 하나씩 둔다.
   꽃 색은 게임 달(K.nature.month)로 정한다: 봄 분홍과 노랑, 여름 빨강과 보라, 가을 주황과 노랑(국화), 겨울은 꽃 없이 상록 관목만.
   그리기 호출 1번(KaistProps.near), 장식이라 충돌은 넣지 않는다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !D.campus) return;
  const doors = [];
  const perBuilding = new Map();
  const ownerAt = (x, z) => { const B = K.buildingAt(x, z); return B && B.b && B.b.in ? B : null; };
  function addDoor(x, z, nx, nz, half, B) {
    const bb = B && (B.b || B), key = bb ? (bb.d || bb.osm || bb.n || Math.round(x) + ":" + Math.round(z)) : Math.round(x) + ":" + Math.round(z);
    const n = perBuilding.get(key) || 0;
    if (n >= 2 || doors.some(d => (d.x - x) ** 2 + (d.z - z) ** 2 < 100)) return;
    perBuilding.set(key, n + 1);
    doors.push({ x, z, nx, nz, half, b: bb || null });
  }
  for (const e of (K.interiors && K.interiors.entries) || []) {
    const os = e.openings && e.openings.length ? e.openings : [{ x: 0, width: e.width || 2 }];
    const lo = Math.min(...os.map(o => o.x - o.width / 2)), hi = Math.max(...os.map(o => o.x + o.width / 2)), mid = (lo + hi) / 2;
    addDoor(e.x + e.nz * mid, e.z - e.nx * mid, e.nx, e.nz, (hi - lo) / 2, e.building); // e.building은 campus.json 건물 자료
  }
  // 보행로 끝점이 교내 건물 벽 1.5m 안에 있으면 출입구로 본다.
  for (const r of D.r) {
    if ((r.t !== "footway" && r.t !== "pedestrian") || !r.p || r.p.length < 2 || r.tu) continue;
    for (const [a, b] of [[r.p[0], r.p[1]], [r.p[r.p.length - 1], r.p[r.p.length - 2]]]) {
      let ux = a[0] - b[0], uz = a[1] - b[1];
      const L = Math.hypot(ux, uz);
      if (L < .5) continue;
      ux /= L; uz /= L;
      if (!P.onCampus(K, a[0], a[1])) continue;
      // 끝점에서 길 방향으로 1.5m 안에 건물이 시작되어야 한다.
      let hit = null, wall = 0;
      for (let d = -.5; d <= 1.5; d += .25) { const B = ownerAt(a[0] + ux * d, a[1] + uz * d); if (B) { hit = B; wall = d; break; } }
      if (!hit) continue;
      // 벽 바로 바깥(빈 땅)에 문 가운데를 둔다.
      let x = a[0] + ux * wall, z = a[1] + uz * wall, k = 0;
      while (K.buildingAt(x, z) && k++ < 12) { x -= ux * .25; z -= uz * .25; }
      addDoor(x, z, -ux, -uz, .9, hit);
    }
  }
  // 게임 달력(campus-clock.js, 3월 2일 시작)과 같은 셈. campus-env-bridge.js의 K.clock.month와 같다.
  const month = K.clock && Number.isFinite(K.clock.day) ? new Date(2026, 2, 2 + K.clock.day).getMonth() + 1 : new Date().getMonth() + 1;
  const season = month >= 3 && month <= 5 ? "spring" : month >= 6 && month <= 8 ? "summer" : month >= 9 && month <= 11 ? "autumn" : "winter";
  const FLOWERS = { spring: ["#f39ab8", "#f4d23c", "#f7f0f5"], summer: ["#d8343c", "#8a4fc4", "#f06a9a"], autumn: ["#f08a24", "#f2c230", "#c9452c"], winter: [] }[season];
  const pots = [];
  for (const d of doors) {
    const ax = d.nz, az = -d.nx, rnd = P.rng(d.x, d.z);
    for (const side of [-1, 1]) {
      const o = side * (d.half + 1.0), x = d.x + ax * o + d.nx * .9, z = d.z + az * o + d.nz * .9;
      if (!P.free(K, x, z) || K.roadAt(x, z) && K.roadAt(x, z).type !== "footway" && K.roadAt(x, z).type !== "pedestrian") continue;
      if (P.crowded(K, x, z, .9)) continue;
      pots.push({ x, y: P.ground(K, x, z), z, yaw: Math.atan2(d.nx, d.nz) + (rnd() - .5) * .1,
        color: FLOWERS.length ? FLOWERS[Math.floor(rnd() * FLOWERS.length)] : "#2e5a32" });
    }
  }
  if (!pots.length) return;
  const seg = low ? 6 : 9;
  // 화분: 네모 콘크리트 통, 흙, 둥근 관목 둘, 앞쪽 꽃 무더기(순백이라 인스턴스 색을 받음)
  const potGeo = P.build(add => {
    P.box(add, .9, .55, .9, 0, .275, 0, "#b9b5ab");
    P.box(add, .96, .05, .96, 0, .575, 0, "#a39f95");
    P.box(add, .8, .04, .8, 0, .58, 0, "#4a3a2a");
    add(new T.IcosahedronGeometry(.36, low ? 0 : 1).scale(1, .85, 1).translate(-.08, .88, -.1), "#2f5e33");
    add(new T.IcosahedronGeometry(.24, 0).translate(.2, .78, -.16), "#3b6d3c");
    for (let i = 0; i < (low ? 4 : 7); i++) {
      const a = i * 2.4, r = .18 + (i % 3) * .07;
      add(new T.SphereGeometry(.065, seg, 3).translate(Math.cos(a) * r + .05, .66 + (i % 2) * .04, Math.abs(Math.sin(a)) * r + .12), "#ffffff");
    }
  });
  const set = P.near(K, potGeo, pots, { name: "campus-planters", range: 170, lowRange: 100 });
  K.entrancePlanters = { doors: doors.length, doorList: doors, pots: pots.length, season, list: pots, refill: set.refill };
});
