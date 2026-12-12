/* campus-wheel-stops.js: 주차 칸마다 차바퀴 멈춤턱 한 쌍.
   칸 자리는 campus-ground.js가 주차선을 그릴 때 쓰는 content/ground/parking-rows.json([ax,az,bx,bz,depth,count])을 그대로 읽는다.
   줄 A-B가 열린 쪽(통로), depth 쪽 끝선이 막힌 쪽이므로 막힌 선에서 0.8m 앞에 놓는다.
   노란 콘크리트 블록 둘을 InstancedMesh 하나로, 카메라 주변만(KaistProps.near). 낮아서 보행 충돌은 두지 않는다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps;
  if (!P) return;
  fetch("content/ground/parking-rows.json").then(r => r.ok ? r.json() : null).then(rows => {
    if (!rows) return;
    const items = [];
    for (const [ax, az, bx, bz, depth, count] of rows) {
      const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
      if (len < 1 || !count || Math.abs(depth) < 3) continue;
      const nx = -dz / len, nz = dx / len, across = depth - Math.sign(depth) * .8, yaw = Math.atan2(-dz, dx);
      for (let i = 0; i < count; i++) {
        const t = (i + .5) / count, x = ax + dx * t + nx * across, z = az + dz * t + nz * across;
        if (!P.free(K, x, z)) continue;
        items.push({ x, y: K.hAt(x, z) + .02, z, yaw });
      }
    }
    const geo = P.build(add => {
      for (const s of [-.5, .5]) {
        P.box(add, .62, .12, .16, s, .06, 0, "#e3b23a");
        P.box(add, .1, .121, .161, s - .18, .06, 0, "#2b2b2b");
        P.box(add, .1, .121, .161, s + .18, .06, 0, "#2b2b2b");
      }
    });
    const near = P.near(K, geo, items, { name: "campus-wheel-stops", range: 110, lowRange: 60, shadow: false });
    K.wheelStops = { count: items.length, refill: near.refill };
  }).catch(() => {});
});
