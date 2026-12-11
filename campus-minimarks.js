/* campus-minimarks.js: 미니맵에 퀘스트와 NPC 자리 표시(ui.js K.miniHooks 고리).
   - 지금 나와 있는 특수 인물(만난 사람은 이모지, 못 만난 사람은 ❔), 열린 축제장, 밤의 망원경
   - 진행 중인 보물찾기 다음 장소(🗺️), 내 역할 이야기 다음 장소(역할 이모지)
   목표(보물찾기, 역할, 축제)는 미니맵 밖이면 테두리에 붙여 방향을 알려 준다. 그리기만 하고 상태는 없다. 끄기: ?minimarks=0 */
(function () {
  "use strict";
  if (/[?&]minimarks=0\b/.test(location.search)) return;
  const K = window.KRPG;
  K.onBuilt(() => {
    (K.miniHooks = K.miniHooks || []).push((g, pos, k, R) => {
      const yaw = K.player.cam.yaw, max = R * k - 9, out = [];
      for (const n of K.specials?.present?.() || []) out.push([n.x, n.z, n.met ? n.emoji : "❔", false]);
      const f = K.festival?.site?.(); if (f) out.push([f.x, f.z, f.ic || "🎪", true]);
      const h = K.clock?.hour ?? 12, s = (h >= 19 || h < 5) && K.stargaze?.site?.(); if (s) out.push([s.x, s.z, "🔭", false]);
      const c = K.cluehunt?.target?.(); if (c) out.push([c.x, c.z, "🗺️", true]);
      const r = K.role?.target?.(); if (r) out.push([r.x, r.z, r.ic, true]);
      for (const t of K.lostfound?.targets?.() || []) out.push([t.x, t.z, t.ic, true]);
      g.font = "13px system-ui,'Apple Color Emoji','Segoe UI Emoji',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      for (const [x, z, ic, pin] of out) {
        let dx = (x - pos.x) * k, dz = (z - pos.z) * k; const d = Math.hypot(dx, dz);
        if (d > max) { if (!pin) continue; dx *= max / d; dz *= max / d; }
        g.save(); g.translate(dx, dz); g.rotate(-yaw);
        g.beginPath(); g.arc(0, 0, 8, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,.88)"; g.fill();
        g.fillText(ic, 0, 1); g.restore();
      }
    });
  });
})();
