/* campus-foundation-shrubs.js: 교내 건물 벽 밑 잔디에 줄지어 심은 낮은 회양목, 철쭉 덤불(기초 식재).
   자리: campus.json 교내 건물(in=true) 테두리를 1.15m마다 보고, 벽에서 1.1m 바깥이 OSM grass 면(© OpenStreetMap contributors, ODbL)이고
   길, 건물, 물이 아니고 출입구(K.entrancePlanters.doorList) 4m 밖이면 덤불 하나. 3포기 넘게 이어지는 줄만 남겨 듬성듬성한 점은 뺀다.
   4~5월에는 줄마다 몇 포기가 철쭉 꽃색(분홍, 진분홍, 흰색)을 띤다(KaistProps.season). 배치와 종은 지어낸 것.
   덤불 모양 하나를 KaistProps.near로(그리기 호출 1번, 인스턴스 색). 충돌 없음(낮아서 걸어 넘는다고 보지 않고 그냥 둔다). */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !D.b) return;
  let tries = 0;
  const start = () => { if (!K.entrancePlanters && tries++ < 20) return setTimeout(start, 500); build(); };
  setTimeout(start, 0);
  function build() {
    const grass = [];
    for (const a of D.a) {
      if (a.t !== "grass" || !a.p || a.p.length < 3) continue;
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (const [x, z] of a.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      grass.push({ p: a.p, x0: x0 - 2, x1: x1 + 2, z0: z0 - 2, z1: z1 + 2 });
    }
    const inGrass = (x, z) => grass.some(g => x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1 && P.inside(g.p, x, z));
    const doors = (K.entrancePlanters && K.entrancePlanters.doorList) || [];
    const nearDoor = (x, z) => doors.some(d => (d.x - x) ** 2 + (d.z - z) ** 2 < 16);
    const shrubs = [], STEP = 1.15, OUT = 1.1;
    const spring = (() => { const m = P.season(K).month; return m === 4 || m === 5; })();
    const FLOWER = ["#e86aa8", "#d8346f", "#f4eef2"];
    for (const b of D.b) {
      if (!b.in || !b.p || b.p.length < 3) continue;
      const pts = b.p;
      for (let i = 0; i < pts.length; i++) {
        const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length];
        const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
        if (L < 5) continue;
        const ux = dx / L, uz = dz / L;
        // 바깥쪽: 가운데에서 한 발 나간 점이 건물이 아닌 쪽
        const mx = (ax + bx) / 2, mz = (az + bz) / 2;
        let nx = -uz, nz = ux;
        if (K.buildingAt(mx + nx * OUT, mz + nz * OUT)) { nx = -nx; nz = -nz; }
        if (K.buildingAt(mx + nx * OUT, mz + nz * OUT)) continue;
        const run = [];
        const flush = () => { if (run.length >= 3) shrubs.push(...run); run.length = 0; };
        for (let t = 1.2; t < L - 1.2; t += STEP) {
          const x = ax + ux * t + nx * OUT, z = az + uz * t + nz * OUT;
          if (!inGrass(x, z) || !P.free(K, x, z) || K.roadAt(x, z) || nearDoor(x, z) || P.crowded(K, x, z, 1)) { flush(); continue; }
          const r = P.rng(x, z), k = r();
          const base = k < .5 ? "#3f6e34" : k < .85 ? "#4a7a3a" : "#567f3c";
          run.push({ x, y: K.hAt(x, z) - .05, z, yaw: r() * 6.28, scale: .8 + r() * .45, color: spring && r() < .35 ? FLOWER[Math.floor(r() * 3)] : base });
        }
        flush();
      }
    }
    if (!shrubs.length) return;
    // 덤불: 아래가 넓은 둥근 덩이 두 개를 합친 모양(흰 정점색이라 인스턴스 색이 그대로 나온다)
    const geo = P.build(add => {
      const a = new T.IcosahedronGeometry(.55, low ? 0 : 1); a.scale(1.15, .62, 1); add(a.translate(0, .36, 0), "#ffffff");
      const b2 = new T.IcosahedronGeometry(.38, 0); b2.scale(1, .8, 1); add(b2.translate(.28, .52, .12), "#ffffff");
    });
    P.near(K, geo, shrubs, { name: "campus-foundation-shrubs", range: 130, lowRange: 70, shadow: false });
    K.foundationShrubs = { shrubs, spring };
  }
});
