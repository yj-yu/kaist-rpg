/* campus-court-fences.js: 테니스장, 농구장, 풋살장 둘레의 높은 철망 울타리.
   OSM pitch 면(© OpenStreetMap contributors, ODbL) 가운데 캠퍼스 안, 종목(KaistRoadData.forArea의 sport)이 tennis, basketball, futsal인 것.
   면 테두리를 따라 3m마다 초록 기둥, 위아래 가로대, 반투명 철망 판(높이 테니스 3.6m, 그 밖 3m). 각 면의 가장 긴 변 가운데 1.6m는 출입구로 비운다.
   기둥과 가로대는 정점색 메시, 철망은 반투명 메시 하나. 둘 다 160m 칸으로 나눠 가까운 칸만 그린다(KaistProps.chunks).
   충돌은 넣지 않는다(코트 안 NPC 길과 출입을 막지 않게). 테두리 모양은 OSM 그대로, 높이와 간격은 지어낸 값. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !P.chunks || !window.KaistRoadData || !window.KaistRoadData.forArea) return;
  const WANT = { tennis: 3.6, basketball: 3, futsal: 3 };
  const courts = [];
  for (const a of D.a) {
    if (a.t !== "pitch" || !a.p || a.p.length < 3) continue;
    const sports = String((window.KaistRoadData.forArea(a) || {}).sport || "").split(";");
    const sport = Object.keys(WANT).find(s => sports.includes(s));
    if (!sport) continue;
    let cx = 0, cz = 0; for (const [x, z] of a.p) { cx += x; cz += z; } cx /= a.p.length; cz /= a.p.length;
    if (!P.onCampus(K, cx, cz)) continue;
    courts.push({ a, sport, h: WANT[sport] });
  }
  if (!courts.length) return;
  const mesh = [], gpos = [], gnor = [], gcol = [];
  const c = new T.Color("#2f5a3a");
  const panel = (A, B, y0a, y0b, h) => {
    // 철망 판 한 장(앞뒤 두 면)
    const p = [[A[0], y0a + .1, A[1]], [B[0], y0b + .1, B[1]], [B[0], y0b + h, B[1]], [A[0], y0a + h, A[1]]];
    const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L;
    for (const [tri, s] of [[[0, 1, 2, 0, 2, 3], 1], [[0, 2, 1, 0, 3, 2], -1]]) for (const i of tri) { gpos.push(...p[i]); gnor.push(nx * s, 0, nz * s); gcol.push(c.r, c.g, c.b); }
  };
  const geo = P.build(add => {
    for (const { a, h } of courts) {
      const pts = a.p.slice(); if (pts.length > 2 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
      // 가장 긴 변에 출입구
      let gate = 0, gl = 0;
      for (let i = 0; i < pts.length; i++) { const A = pts[i], B = pts[(i + 1) % pts.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l > gl) { gl = l; gate = i; } }
      for (let i = 0; i < pts.length; i++) {
        const A = pts[i], B = pts[(i + 1) % pts.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]);
        if (L < .5) continue;
        const n = Math.max(1, Math.round(L / 3));
        for (let k = 0; k < n; k++) {
          const t0 = k / n, t1 = (k + 1) / n;
          let a0 = t0, a1 = t1;
          if (i === gate) { const g0 = .5 - .8 / L, g1 = .5 + .8 / L; if (t1 > g0 && t0 < g1) { if (t0 < g0) a1 = g0; else if (t1 > g1) a0 = g1; else continue; } }
          const p0 = [A[0] + (B[0] - A[0]) * a0, A[1] + (B[1] - A[1]) * a0], p1 = [A[0] + (B[0] - A[0]) * a1, A[1] + (B[1] - A[1]) * a1];
          const y0 = K.hAt(p0[0], p0[1]), y1 = K.hAt(p1[0], p1[1]);
          P.bar(add, [p0[0], y0, p0[1]], [p0[0], y0 + h, p0[1]], .04, "#2f5a3a", low ? 5 : 6);
          P.bar(add, [p0[0], y0 + h, p0[1]], [p1[0], y1 + h, p1[1]], .025, "#2f5a3a", 5);
          if (!low) P.bar(add, [p0[0], y0 + .1, p0[1]], [p1[0], y1 + .1, p1[1]], .02, "#2f5a3a", 5);
          panel(p0, p1, y0, y1, h);
          if (k === n - 1 || (i === gate && a1 < t1)) P.bar(add, [p1[0], y1, p1[1]], [p1[0], y1 + h, p1[1]], .04, "#2f5a3a", low ? 5 : 6);
        }
      }
    }
  });
  P.chunks(K, geo, { name: "campus-court-fences", cell: 160, range: low ? 140 : 260 });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(gpos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(gnor, 3)); g.setAttribute("color", new T.Float32BufferAttribute(gcol, 3));
  P.chunks(K, g, { name: "campus-court-fence-mesh", cell: 160, range: low ? 100 : 200, material: new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .28, depthWrite: false, side: T.FrontSide }) });
  K.courtFences = { courts: courts.length };
});
