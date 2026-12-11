/* campus-leaf-litter.js: 나무 밑 낙엽과 꽃잎. 나무 자리는 campus-planting.js의 K.trees.points([x, z, 크기, 반지름]).
   게임 달(K.clock.month, campus-env-bridge.js) 4월은 벚꽃잎(연분홍, 흰색), 10~11월은 은행잎과 단풍(노랑, 주황, 빨강)이 수관 밑에 깔린다.
   그 밖의 달에는 그리지 않는다. 달이 바뀌면 10초 안에 색과 보이기를 다시 정한다.
   잎 조각 28장(휴대폰 14장)을 납작하게 흩은 판 하나를 나무마다 수관 크기로 늘린 InstancedMesh 하나(KaistProps.near, 그리기 호출 1번).
   길, 건물, 물 위는 뺀다. 회오리(campus-whirl.js)와 같은 철 규칙. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, low = K.tier === "low";
  if (!P) return;
  let built = null;
  const COLORS = { petals: ["#f6d6e2", "#fbeef3", "#f2c2d4"], leaves: ["#f2c230", "#e89a2c", "#d4552e", "#e8b43a"] };
  const seasonOf = m => m === 4 ? "petals" : m === 10 || m === 11 ? "leaves" : null;
  function build() {
    const pts = K.trees && K.trees.points;
    if (!pts || !pts.length) return null;
    const items = [];
    for (const [x, z, s, r] of pts) {
      const rad = Math.max(1.2, Math.min(4.5, (r || 2.5) * .9));
      if (!P.free(K, x, z) || K.roadAt(x, z)) continue;
      const rnd = P.rng(x, z);
      items.push({ x, y: K.hAt(x, z) + .03, z, yaw: rnd() * 6.28, scale: rad, color: "#ffffff", k: rnd() });
    }
    const geo = P.build(add => {
      const rnd = P.rng(7, 11);
      for (let i = 0; i < (low ? 14 : 28); i++) {
        const a = rnd() * 6.28, d = Math.sqrt(rnd()) * .95, g = new T.PlaneGeometry(.15, .1);
        g.rotateX(-Math.PI / 2); g.rotateY(rnd() * 6.28);
        add(g.translate(Math.cos(a) * d, .002 * i, Math.sin(a) * d), "#ffffff");
      }
    });
    const near = P.near(K, geo, items, { name: "campus-leaf-litter", range: 110, lowRange: 60, shadow: false });
    return { items, near, season: undefined };
  }
  let wait = 0;
  K.onFrame(dt => {
    wait -= dt || .016; if (wait > 0) return; wait = 10;
    if (!built) { built = build(); if (!built) { wait = 2; return; } }
    const m = K.clock && K.clock.month || (new Date(2026, 2, 2 + (K.clock ? K.clock.day : 0)).getMonth() + 1);
    const season = seasonOf(m);
    if (season === built.season) return;
    built.season = season;
    built.near.mesh.visible = !!season;
    if (!season) return;
    const pal = COLORS[season];
    for (const it of built.items) { if (it.c) it.c.set(pal[Math.floor(it.k * pal.length)]); }
    built.near.refill();
  });
  K.leafLitter = { get season() { return built && built.season; }, get count() { return built ? built.items.length : 0; } };
});
