/* 먼저 찾아오는 친구: 단짝(우정 2단계) 이상인 특수 인물이 가끔 캠퍼스에서 나를 발견하고 먼저 다가온다.
   게임 이틀에 한 번쯤(8~21시, 캠퍼스 건물 150m 안, 차 밖) 25m 떨어진 곳에 나타나 걸어와서 손을 흔들고 한마디, 우정 +2.
   다가온 뒤 E로 이야기하면 평소 특수 인물 창이 열린다. 20초 뒤 제자리로 돌아간다.
   이벤트 dropBy {id}
   API: KRPG.dropBy = {start(id?), cur(), state}  저장 localStorage "kaist.dropby.v1" {next, total}  ?dropby=1이면 곧바로(시험용) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dropby=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.dropby.v1";
  let S = { next: -1, total: 0 };
  try { S = { ...S, ...(JSON.parse(localStorage.getItem(KEY) || "null") || {}) }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const HI = [
    ["어! 멀리서 봐도 너인 줄 알았어.", "Hey! I knew it was you from way over there."],
    ["지나가다 보여서. 그냥 인사하고 싶었어.", "Saw you passing by. Just wanted to say hi."],
    ["마침 잘 만났다. 오늘 하루 어땠어?", "Perfect timing. How's your day going?"],
    ["너 찾으러 온 건 아니고... 사실 맞아.", "I wasn't looking for you... okay, I was."],
    ["이거 봐, 오늘 하늘 진짜 맑지? 같이 보려고 왔어.", "Look, isn't the sky clear today? Came to see it with you."],
    ["요즘 바빠 보이더라. 밥은 먹고 다녀?", "You've looked busy lately. Are you eating?"]
  ];
  K.onBuilt(() => {
    const info = id => K.specials?.info?.(id), nm = id => info(id)?.name || id, emo = id => info(id)?.emoji || "🙂";
    const jo = w => { const c = (w || "").charCodeAt((w || "").length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? "과" : "와"); };
    const gy = (x, z) => (K.walkHeightAt ? K.walkHeightAt(x, z) : K.hAt?.(x, z)) || 0;
    const onCampus = p => (K.buildings || []).some(B => B.b?.in && Math.hypot(B.c[0] - p.x, B.c[1] - p.z) < 150);
    let cur = null; // {id, mesh, t, arrived}
    function start(id) {
      if (cur || K.escort?.who?.()) return false;
      const pool = (K.specials?.list?.() || []).filter(x => x.met && !K.abroad?.away?.(x.id) && (K.bonds?.level?.(x.id) || 0) >= 2).map(x => x.id);
      id = id || pool[Math.floor(Math.random() * pool.length)]; if (!id || !pool.includes(id)) return false;
      const mesh = K.specials?.follow?.(id, true); if (!mesh) return false;
      const p = K.player.pos, a = Math.random() * Math.PI * 2;
      mesh.position.set(p.x + Math.sin(a) * 25, 0, p.z + Math.cos(a) * 25); mesh.position.y = gy(mesh.position.x, mesh.position.z); mesh.visible = true;
      cur = { id, mesh, t: 0, arrived: false }; S.next = day() + 2; save();
      return true;
    }
    function end() { if (!cur) return; K.specials?.follow?.(cur.id, false); cur = null; }
    let acc = 0;
    K.onFrame(dt => {
      if (!cur) {
        if ((acc += dt) < 3) return; acc = 0;
        const h = K.clock?.hour ?? 12, p = K.player?.pos;
        const force = /[?&]dropby=1\b/.test(location.search) && !S.total;
        if (!p || K.vehicles?.active || document.querySelector("dialog[open]")) return;
        if (force || (day() >= S.next && h >= 8 && h < 21 && onCampus(p) && Math.random() < .03)) start();
        return;
      }
      const c = cur, m = c.mesh, p = K.player.pos; c.t += dt;
      if (K.vehicles?.active || c.t > (c.arrived ? 20 : 30)) return end();
      const dx = p.x - m.position.x, dz = p.z - m.position.z, d = Math.hypot(dx, dz);
      const want = Math.atan2(dx, dz); let dy = want - m.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); m.rotation.y += dy * Math.min(1, dt * 6);
      if (!c.arrived) {
        if (d > 2.2) { const sp = Math.min(d - 2, 3.2 * dt); m.position.x += dx / d * sp; m.position.z += dz / d * sp; m.position.y = gy(m.position.x, m.position.z); }
        else {
          c.arrived = true; c.t = 0; m.userData.avatarWave = performance.now() + 1600;
          S.total++; save(); K.bonds?.add?.(c.id, 2, "dropby");
          const t = HI[(S.total + c.id.length) % HI.length];
          K.toast?.(`${emo(c.id)} ${nm(c.id)}: ` + L(t[0], t[1]) + L(" (우정 +2, E로 이야기)", " (Friendship +2, E to talk)"), true);
          K.emit("dropBy", { id: c.id });
        }
      } else if (d > 12) end();
    });
    // 다가온 친구에게 E: 평소 창으로(창을 열면 제자리로 돌아가게 끝냄)
    (K.interactors = K.interactors || []).push({
      priority: 2.5,
      prompt: () => cur?.arrived ? `${emo(cur.id)} ` + L(`${jo(nm(cur.id))} 이야기하기`, `Talk to ${nm(cur.id)}`) : null,
      interact: () => { if (!cur?.arrived) return false; const id = cur.id; end(); K.specials?.open?.(id); return true; }
    });
    K.dropBy = { start, cur: () => cur && { id: cur.id, arrived: cur.arrived }, end, get state() { return S; } };
  });
})();
