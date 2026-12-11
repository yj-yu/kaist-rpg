/* 벤치에 걸터앉기: 소품 E 행동 "잠깐 앉아 쉬기"(campus-prop-actions.js)가 쉬기만 하고 캐릭터는 서 있었다.
   가장 가까운 벤치의 앉는 자리로 옮겨 벤치 앞을 보게 돌리고, K.avatar.perch로 다리를 접어 앉힌다.
   움직이거나 점프하거나 20초가 지나면 일어난다. 벤치 모양은 campus-street-furniture.js(앉는 쪽 +z, 앉는 면 높이 .46). */
(function () {
  const K = window.KRPG; if (!K) return;
  const SEAT_Y = .46, BACK = -.13;
  let until = 0, spot = null;
  function stand() { if (K.avatar && K.avatar.perch) K.avatar.perch = null; spot = null; until = 0; }
  K.onBuilt(() => {
    const P = K.player;
    K.on("propAction", e => {
      if (!e || e.kind !== "rest" || !K.avatar || K.avatar.status !== "ready" || K.vehicles?.active) return;
      const list = (K.streetFurniture && K.streetFurniture.list.benches) || [];
      let best = null, bd = 1.9;
      for (const b of list) { const d = Math.hypot(b.x - P.pos.x, b.z - P.pos.z); if (d < bd) { bd = d; best = b; } }
      if (!best) return;
      // 벤치 길이 1.8m 안에서 지금 선 자리에 가까운 쪽에 앉는다
      const ax = Math.cos(best.yaw), az = -Math.sin(best.yaw), fx = Math.sin(best.yaw), fz = Math.cos(best.yaw);
      const along = Math.max(-.55, Math.min(.55, (P.pos.x - best.x) * ax + (P.pos.z - best.z) * az));
      const x = best.x + ax * along + fx * BACK, z = best.z + az * along + fz * BACK;
      P.clearInput?.(); P.speed = 0;
      P.pos.x = x; P.pos.z = z; P.yaw = best.yaw;
      spot = { x, z }; until = performance.now() + 20000;
      K.avatar.perch = { y: (Number.isFinite(best.y) ? best.y : P.pos.y) + SEAT_Y };
    });
    K.onFrame(() => {
      if (!spot) return;
      // 몸을 움직이면(입력, 점프, 다른 곳으로 옮겨짐) 일어난다
      if (P.hasControlInput || P.jumping || K.vehicles?.active || performance.now() > until || Math.hypot(P.pos.x - spot.x, P.pos.z - spot.z) > .3) stand();
    });
  });
})();
