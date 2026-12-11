/* campus-garden-flowers.js: OSM garden 면(© OpenStreetMap contributors, ODbL)에 계절 꽃 무더기를 심는다.
   관악 RPG flowerbeds.js의 계절 화단 생각을 가져와 KAIST 정원 면에 맞게 새로 썼다.
   면 안 2.2m 격자(휴대폰 3m)에 무더기 하나, 건물, 길, 물 위는 뺀다. 면의 긴 축을 따라 색 띠(줄무늬 화단)를 만든다.
   계절은 게임 달력: 봄 철쭉 분홍, 개나리 노랑, 튤립 빨강 / 여름 수국 파랑, 페튜니아 보라 / 가을 국화 노랑, 코스모스 분홍 / 겨울은 꽃 없이 낮은 회양목.
   잎은 제 색, 꽃송이는 흰 정점색에 인스턴스 색(KaistProps.tintMaterial). 그리기 호출 1번(KaistProps.near). */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D) return;
  const month = new Date(2026, 2, 2 + (K.clock ? K.clock.day : 0)).getMonth() + 1;
  const season = month >= 3 && month <= 5 ? "spring" : month <= 8 ? "summer" : month <= 11 ? "autumn" : "winter";
  const PALETTE = { spring: ["#e86aa0", "#f4d23c", "#d8343c", "#f29cc0"], summer: ["#5b7fd6", "#8a5bc4", "#e8e8f4", "#c04a9a"], autumn: ["#f0b72c", "#e7849c", "#d9643a", "#f4e3a0"], winter: [] }[season];
  const GRID = low ? 3 : 2.2, items = [];
  for (const a of D.a) {
    if (a.t !== "garden" || !a.p || a.p.length < 3) continue;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, cx = 0, cz = 0;
    for (const [x, z] of a.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); cx += x; cz += z; }
    cx /= a.p.length; cz /= a.p.length;
    const across = x1 - x0 > z1 - z0; // 긴 축과 직각으로 색 띠
    const rnd = P.rng(cx, cz);
    for (let x = x0 + GRID / 2; x < x1; x += GRID) for (let z = z0 + GRID / 2; z < z1; z += GRID) {
      const jx = x + (rnd() - .5) * GRID * .5, jz = z + (rnd() - .5) * GRID * .5;
      if (!P.inside(a.p, jx, jz) || !P.free(K, jx, jz) || K.roadAt(jx, jz)) continue;
      const band = Math.floor(((across ? jx - x0 : jz - z0)) / (GRID * 2));
      items.push({ x: jx, y: K.hAt(jx, jz), z: jz, yaw: rnd() * 6.28, scale: .8 + rnd() * .45, color: PALETTE.length ? PALETTE[((band % PALETTE.length) + PALETTE.length) % PALETTE.length] : "#ffffff" });
    }
  }
  if (!items.length) return;
  const geo = P.build(add => {
    const leaf = season === "winter" ? "#3f6a3a" : "#4f8a3c";
    for (const [x, z, s] of [[0, 0, .32], [.28, .12, .24], [-.22, .2, .26], [.05, -.27, .24]])
      add(new T.IcosahedronGeometry(s, 0).scale(1, season === "winter" ? .8 : .55, 1).translate(x, s * .45, z), leaf);
    if (season !== "winter") for (let i = 0; i < 7; i++) {
      const a = i * 2.4, r = .1 + (i % 3) * .12;
      add(new T.IcosahedronGeometry(.075 + (i % 2) * .02, 0).translate(Math.cos(a) * r, .26 + (i % 3) * .04, Math.sin(a) * r), "#ffffff");
    }
  });
  const near = P.near(K, geo, items, { name: "campus-garden-flowers", range: 120, lowRange: 70, shadow: false });
  K.gardenFlowers = { season, count: items.length, refill: near.refill };
});
