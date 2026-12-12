/* 벤치, 광장 화단, 카페 테라스 의자에 앉기: 소품 E 행동 "잠깐 앉아 쉬기"(campus-prop-actions.js)가 쉬기만 하고 캐릭터는 서 있었다.
   가장 가까운 벤치의 앉는 자리로 옮겨 벤치 앞을 보게 돌리고, K.avatar.perch로 다리를 접어 앉힌다.
   움직이거나 점프하거나 20초가 지나면 일어난다. 벤치 모양은 campus-street-furniture.js(앉는 쪽 +z, 앉는 면 높이 .46). */
(function () {
  const K = window.KRPG; if (!K) return;
  const SEAT_Y = .46, BACK = -.13;
  let until = 0, spot = null;
  const interrupted = P => !!(P.jumping || K.vehicles?.active || K.vehicles?.transition || K.combat?.down || K.combat?.recovering || K.waterbirds?.possessed || K.gooseCinema?.active);
  function stand() { if (K.avatar && K.avatar.perch) K.avatar.perch = null; spot = null; until = 0; }
  K.onBuilt(() => {
    const P = K.player;
    K.on("propAction", e => {
      if (!e || e.kind !== "rest" || !K.avatar || K.avatar.status !== "ready" || interrupted(P)) return;
      const list = (K.streetFurniture && K.streetFurniture.list.benches) || [];
      let best = null, bd = 1.9;
      for (const b of list) { const d = Math.hypot(b.x - P.pos.x, b.z - P.pos.z); if (d < bd) { bd = d; best = { b, x: b.x, z: b.z, yaw: b.yaw, y: b.y, half: .55, back: BACK, seat: SEAT_Y }; } }
      // 광장 화단(campus-plaza-planters.js): 2.4m 상자 네 변의 나무 테(높이 .51)에 바깥을 보고 앉는다
      for (const i of (K.plazaPlanters && K.plazaPlanters.items) || []) {
        const c = Math.cos(i.yaw), sn = Math.sin(i.yaw);
        for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          const ox = c * u + sn * v, oz = -sn * u + c * v, ex = i.x + ox * 1.33, ez = i.z + oz * 1.33;
          const d = Math.hypot(ex - P.pos.x, ez - P.pos.z) - .4; // 변이 길어서 가운데에서 조금 떨어져도 고른다
          if (d < bd) { bd = d; best = { x: ex, z: ez, yaw: Math.atan2(ox, oz), y: Number.isFinite(i.y) ? i.y : P.pos.y, half: .9, back: 0, seat: .51 }; }
        }
      }
      // 카페 테라스 탁자(campus-cafe-terraces.js): 의자 넷(45도마다, 반지름 .78, 앉는 면 .47)에 탁자를 보고 앉는다
      for (const t of (K.cafeTerraces && K.cafeTerraces.list.tables) || []) {
        if (Math.abs(t.x - P.pos.x) > 3 || Math.abs(t.z - P.pos.z) > 3) continue;
        const c = Math.cos(t.yaw), sn = Math.sin(t.yaw);
        for (let k = 0; k < 4; k++) {
          const a = k * Math.PI / 2 + Math.PI / 4, lx = Math.cos(a) * .84, lz = Math.sin(a) * .84;
          const ox = lx * c + lz * sn, oz = -lx * sn + lz * c, d = Math.hypot(t.x + ox - P.pos.x, t.z + oz - P.pos.z);
          if (d < bd) { bd = d; best = { x: t.x + ox, z: t.z + oz, yaw: Math.atan2(-ox, -oz), y: Number.isFinite(t.y) ? t.y : P.pos.y, half: 0, back: 0, seat: .47 }; }
        }
      }
      if (!best) return;
      // 앉을 면 길이 안에서 지금 선 자리에 가까운 쪽에 앉는다
      const ax = Math.cos(best.yaw), az = -Math.sin(best.yaw), fx = Math.sin(best.yaw), fz = Math.cos(best.yaw);
      const along = Math.max(-best.half, Math.min(best.half, (P.pos.x - best.x) * ax + (P.pos.z - best.z) * az));
      const x = best.x + ax * along + fx * best.back, z = best.z + az * along + fz * best.back;
      P.clearInput?.(); P.speed = 0;
      P.pos.x = x; P.pos.z = z; P.yaw = best.yaw;
      spot = { x, z }; until = performance.now() + 20000;
      K.avatar.perch = { y: best.y + best.seat };
    });
    K.onFrame(() => {
      if (!spot) return;
      // 몸을 움직이면(입력, 점프, 다른 곳으로 옮겨짐) 일어난다
      if (P.hasControlInput || interrupted(P) || performance.now() > until || Math.hypot(P.pos.x - spot.x, P.pos.z - spot.z) > .3) stand();
    });
  });
})();
