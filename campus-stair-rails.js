/* campus-stair-rails.js: OSM steps 길(© OpenStreetMap contributors, ODbL)의 양쪽 난간.
   campus-roads.js가 계단 디딤판을 그리고, 이 파일은 그 가장자리에 스테인리스 손잡이와 기둥만 더한다(계단 모양은 바꾸지 않는다).
   길 가운데에서 직각으로 걸어 roadAt이 steps가 아닌 첫 자리를 가장자리로 잡고 0.15m 안쪽에 기둥을 1.6m마다 세운다.
   높이는 K.walkHeightAt(디딤판 위)에서 0.9m. 길이 3m 미만이거나 오르내림이 0.4m 미만인 계단은 건너뛴다.
   합친 메시 하나를 160m 칸으로 나눠 가까운 칸만 그린다(KaistProps.chunks). 보행 충돌 없음(난간이 계단 끝에 붙어 있어 길을 막지 않게). */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !P.chunks) return;
  const isStep = (x, z) => { const r = K.roadAt(x, z); return !!r && r.type === "steps"; };
  const H = (x, z) => { const y = K.walkHeightAt ? K.walkHeightAt(x, z) : NaN; return Number.isFinite(y) ? y : K.hAt(x, z); };
  let flights = 0;
  const geo = P.build(add => {
    const rail = (a, b, r, seg) => P.bar(add, a, b, r, "#c4ccd0", seg);
    for (const w of D.r) {
      if (w.t !== "steps" || !w.p || w.p.length < 2 || w.tu) continue;
      let len = 0; for (let i = 1; i < w.p.length; i++) len += Math.hypot(w.p[i][0] - w.p[i - 1][0], w.p[i][1] - w.p[i - 1][1]);
      if (len < 3) continue;
      const ys = w.p.map(([x, z]) => H(x, z));
      if (Math.max(...ys) - Math.min(...ys) < .4) continue;
      flights++;
      for (const side of [-1, 1]) {
        const posts = [];
        for (let i = 1; i < w.p.length; i++) {
          const [ax, az] = w.p[i - 1], [bx, bz] = w.p[i], L = Math.hypot(bx - ax, bz - az);
          if (L < .3) continue;
          const ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz * side, nz = ux * side;
          // 가장자리: 가운데에서 0.2m씩 나가며 steps가 끝나는 곳
          const mx = (ax + bx) / 2, mz = (az + bz) / 2;
          let edge = 0;
          for (let d = .2; d <= 6; d += .2) { if (!isStep(mx + nx * d, mz + nz * d)) { edge = d - .2; break; } }
          if (edge < .5) continue;
          const off = edge - .15;
          const n = Math.max(1, Math.round(L / 1.6));
          for (let k = i === 1 ? 0 : 1; k <= n; k++) {
            const t = k / n, x = ax + (bx - ax) * t + nx * off, z = az + (bz - az) * t + nz * off;
            if (!isStep(x, z)) { posts.push(null); continue; }
            posts.push([x, H(x, z), z]);
          }
        }
        let prev = null;
        for (const p of posts) {
          if (!p) { prev = null; continue; }
          rail([p[0], p[1], p[2]], [p[0], p[1] + .92, p[2]], .025, low ? 5 : 6);
          if (prev && Math.hypot(prev[0] - p[0], prev[2] - p[2]) < 3) {
            rail([prev[0], prev[1] + .9, prev[2]], [p[0], p[1] + .9, p[2]], .022, low ? 5 : 6);
            if (!low) rail([prev[0], prev[1] + .45, prev[2]], [p[0], p[1] + .45, p[2]], .015, 5);
          }
          prev = p;
        }
      }
    }
  });
  if (!geo.attributes.position.count) return;
  P.chunks(K, geo, { name: "campus-stair-rails", cell: 160, range: low ? 120 : 220, castShadow: false });
  K.stairRails = { flights };
});
