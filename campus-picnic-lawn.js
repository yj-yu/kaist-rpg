/* campus-picnic-lawn.js: 게임 달력 4월, 중앙도서관 앞 잔디밭(strawberry-party.js의 딸기파티 자리 둘레)에 돗자리와 딸기 상자를 편다.
   딸기파티 이야기(content/campus-stories.json, strawberry-party.js)와 짝이 되는 장식이다. 배치와 색은 지어낸 것.
   잔디밭 가운데(85, 110)에서 35m 안 OSM grass 면(© OpenStreetMap contributors, ODbL) 위 빈 땅에 돗자리 24장(휴대폰 14장), 절반에 딸기 상자.
   돗자리는 흰 정점색에 인스턴스 색, 상자와 딸기는 제 색. 상자 있는 돗자리와 없는 돗자리 InstancedMesh 2개(KaistProps.near, 그리기 호출 2번). 4월이 아니면 숨긴다.
   시험: ?picnic=on 이면 달과 상관없이 보인다. 충돌 없음(앉을 자리를 막지 않게). */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D) return;
  const force = new URLSearchParams(location.search).get("picnic") === "on";
  const CX = 85, CZ = 110, R = 35, N = low ? 14 : 24;
  const grass = D.a.filter(a => a.t === "grass" && a.p && a.p.some(([x, z]) => (x - CX) ** 2 + (z - CZ) ** 2 < (R + 40) ** 2));
  const onGrass = (x, z) => grass.some(a => P.inside(a.p, x, z));
  const mats = [];
  const COLORS = ["#3f7fd6", "#e85d4a", "#f2c230", "#4caf6a", "#9b6ad0", "#f08bb0", "#2fa3a0"];
  const rnd = P.rng(CX, CZ);
  for (let tries = 0; tries < 900 && mats.length < N; tries++) {
    const a = rnd() * 6.28, d = 6 + Math.sqrt(rnd()) * (R - 6), x = CX + Math.cos(a) * d, z = CZ + Math.sin(a) * d;
    if (!onGrass(x, z) || !P.free(K, x, z) || K.roadAt(x, z) || P.crowded(K, x, z, 2.5)) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => !P.free(K, x + u, z + v) || K.roadAt(x + u, z + v))) continue;
    if (mats.some(m => (m.x - x) ** 2 + (m.z - z) ** 2 < 7)) continue;
    if (K.benchPoems && K.benchPoems.spots.some(s => (s.x - x) ** 2 + (s.z - z) ** 2 < 9)) continue;
    mats.push({ x, y: K.hAt(x, z) + .015, z, yaw: rnd() * 6.28, color: COLORS[Math.floor(rnd() * COLORS.length)], tray: rnd() < .55 });
  }
  if (!mats.length) return;
  const build = tray => P.build(add => {
    P.box(add, 1.8, .015, 1.4, 0, .008, 0, "#ffffff");
    for (let i = 0; i < 5; i++) P.box(add, 1.8, .016, .06, 0, .009, -.6 + i * .3, "#e8e8e2");
    if (!tray) return;
    P.box(add, .42, .08, .3, .3, .05, .1, "#f4f4ee");
    for (let i = 0; i < 12; i++) {
      const x = .14 + (i % 4) * .1, z = -.0 + Math.floor(i / 4) * .09;
      add(new T.ConeGeometry(.035, .06, 6).rotateX(Math.PI).translate(x, .11, z), "#d8283a");
    }
    P.box(add, .3, .12, .2, -.4, .06, -.25, "#c98b4a");
  });
  const a = P.near(K, build(true), mats.filter(m => m.tray), { name: "campus-picnic-mats", range: 140, lowRange: 90, shadow: false });
  const b = P.near(K, build(false), mats.filter(m => !m.tray), { name: "campus-picnic-mats-plain", range: 140, lowRange: 90, shadow: false });
  let wait = 0;
  K.onFrame(dt => {
    wait -= dt || .016; if (wait > 0) return; wait = 5;
    const on = force || P.season(K).month === 4;
    a.mesh.visible = b.mesh.visible = on;
  });
  K.picnicLawn = { mats, get on() { return a.mesh.visible; } };
});
