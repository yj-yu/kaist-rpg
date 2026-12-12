/* campus-pingpong.js: 🏓 탁구 한 판. 스포츠 컴플렉스(N3) 카드에서 만난 친구 하나(또는 라이벌 한결)와 5점 먼저 내기 탁구.
   - 캔버스 하나: 공이 상대 쪽에서 내 쪽으로 오면 맞히는 칸(초록)에 들어왔을 때 스페이스(휴대폰은 화면 누르기). 칸 한가운데일수록 세게 받아친다.
   - 랠리가 길어질수록 공이 빨라진다. 상대 실력(이름으로 정해짐, 한결은 높음)과 내 받아치기 세기로 상대가 놓칠 확률이 정해진다.
   - 이기면 우정 +3(친구마다 하루 한 번), 지면 +1. 한결과 겨루면 rivalDuel {kind:"pong"}. 체력 능력치가 오른다.
   이벤트 pingpong {id, win, me, foe}
   API: KRPG.pingpong = {open(), start(id), hit(), state, game}  저장 "kaist.pingpong.v1"  끄기 ?pingpong=0, 시험 ?pongluck=1(늘 한가운데로 받음) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pingpong=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.pingpong.v1", LUCK = /[?&]pongluck=1\b/.test(location.search), WIN = 5;
  let S = { n: 0, w: 0, day: {}, best: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const nm = id => id === "rival" ? L("윤한결", "Hangyeol") : K.specials?.info?.(id)?.name || id;
    const emo = id => id === "rival" ? "😼" : K.specials?.info?.(id)?.emoji || "🙂";
    const skill = id => id === "rival" ? 0.8 : 0.45 + (hash("pong" + id) % 30) / 100;
    const foes = () => [...(K.rival && (K.rpg?.level?.() ?? 1) >= 2 ? ["rival"] : []), ...(K.specials?.list?.() || []).filter(s => s.met).map(s => s.id)];
    const n3 = () => { const B = (K.buildings || []).find(b => b?.b?.d === "N3"); return B?.c ? { x: B.c[0], z: B.c[1] } : null; };
    const near = () => { const q = n3(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 80); };
    // 게임 상태: 공은 t0부터 dur 동안 상대(위) → 나(아래), 맞히는 칸은 진행률 0.78~0.98
    let G = null, raf = 0, dialog = null, cv = null, info = null;
    const ZONE = [0.78, 0.98];
    function serve(toMe = true) { G.t0 = performance.now(); G.dur = Math.max(520, 1300 - G.rally * 70); G.x0 = G.x1; G.x1 = 0.2 + Math.random() * 0.6; G.toMe = toMe; G.hitDone = false; }
    function start(id) {
      if (!foes().includes(id) || G) return null;
      G = { id, me: 0, foe: 0, rally: 0, x0: 0.5, x1: 0.5, msg: "", over: false };
      serve(); return G;
    }
    const prog = () => G ? Math.min(1.2, (performance.now() - G.t0) / G.dur) : 0;
    function point(mine, why) {
      if (mine) G.me++; else G.foe++;
      G.msg = why; G.rally = 0;
      if (G.me >= WIN || G.foe >= WIN) return end();
      G.x1 = 0.5; serve(true);
    }
    function hit() {
      if (!G || G.over || !G.toMe || G.hitDone) return null;
      const p = prog(); if (p < ZONE[0] - 0.12) return null;
      G.hitDone = true;
      const c = (ZONE[0] + ZONE[1]) / 2, q = LUCK ? 1 : Math.max(0, 1 - Math.abs(p - c) / ((ZONE[1] - ZONE[0]) / 2 + 0.06));
      if (q <= 0) { point(false, L("💦 헛스윙!", "💦 Whiffed!")); return { q }; }
      G.rally++;
      // 상대가 받을 확률: 실력 - 내 세기 x 0.35 - 랠리 x 0.03
      const miss = LUCK || Math.random() > Math.max(0.12, skill(G.id) - q * 0.35 - G.rally * 0.03);
      if (miss) { setTimeout(() => G && !G.over && point(true, q > 0.85 ? L("💥 스매시!", "💥 Smash!") : L("✅ 상대가 놓쳤다!", "✅ They missed!")), 350); G.toMe = false; G.t0 = performance.now(); }
      else { G.msg = q > 0.85 ? L("💥 세게 받아쳤다!", "💥 Hard return!") : L("🏓 받아쳤다", "🏓 Returned"); G.toMe = false; G.t0 = performance.now(); setTimeout(() => G && !G.over && serve(true), 450); }
      return { q, miss };
    }
    function end() {
      G.over = true; const win = G.me > G.foe, id = G.id, first = S.day[id] !== d();
      S.n++; if (win) S.w++; S.day[id] = d(); save();
      if (id !== "rival" && first) K.bonds?.add?.(id, win ? 3 : 1, "pingpong");
      K.skills?.gain?.("str", win ? 3 : 1);
      K.rpg?.addXP?.(win ? 20 : 8, L("탁구", "Ping-pong"));
      K.life?.add?.("fun", 15); K.life?.add?.("energy", -8);
      if (id === "rival") K.emit("rivalDuel", { kind: "pong", win });
      K.emit("pingpong", { id, win, me: G.me, foe: G.foe });
      G.msg = win ? L(`🏆 ${G.me}:${G.foe} 승리!`, `🏆 Won ${G.me}:${G.foe}!`) : L(`😵 ${G.me}:${G.foe} 졌다`, `😵 Lost ${G.me}:${G.foe}`);
      setTimeout(() => { if (info) { const r = el("div", "row"); r.id = "pong-done"; r.append(btn(L("한 판 더", "Rematch"), () => { G = null; start(id); }), btn(L("닫기", "Close"), close)); info.after(r); } }, 50);
      return G;
    }
    function draw() {
      raf = requestAnimationFrame(draw);
      if (!cv || !G) return;
      const c = cv.getContext("2d"), W = cv.width, H = cv.height;
      c.fillStyle = "#1d5c3a"; c.fillRect(0, 0, W, H);
      c.strokeStyle = "#e8f5ec"; c.lineWidth = 3; c.strokeRect(8, 8, W - 16, H - 16);
      c.beginPath(); c.moveTo(8, H / 2); c.lineTo(W - 8, H / 2); c.stroke();
      c.fillStyle = "rgba(120,255,150,.25)"; c.fillRect(8, 8 + (H - 16) * ZONE[0], W - 16, (H - 16) * (ZONE[1] - ZONE[0]));
      if (!G.over) {
        const p = prog(), u = Math.min(1, p), x = G.x0 + (G.x1 - G.x0) * u, y = G.toMe ? u : 1 - u;
        c.fillStyle = "#fff"; c.beginPath(); c.arc(8 + x * (W - 16), 8 + y * (H - 16), 7, 0, Math.PI * 2); c.fill();
        if (G.toMe && !G.hitDone && p > ZONE[1] + 0.1) point(false, L("💦 놓쳤다!", "💦 Missed it!"));
      }
      c.font = "bold 18px sans-serif"; c.fillStyle = "#fff"; c.fillText(`${emo(G.id)} ${G.foe}`, 16, 30); c.fillText(`🙋 ${G.me}`, 16, H - 16);
      if (info) info.textContent = G.msg || L("공이 초록 칸에 오면 스페이스(또는 화면 누르기)!", "Press Space (or tap) when the ball is in the green!");
    }
    const key = e => { if (dialog?.open && (e.code === "Space" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); hit(); } };
    window.addEventListener("keydown", key, true);
    function close() { cancelAnimationFrame(raf); raf = 0; G = null; dialog?.close(); }
    function play(id) {
      if (!start(id)) return;
      cv = el("canvas"); cv.width = 260; cv.height = 360; cv.style.cssText = "display:block;margin:6px auto;border-radius:10px;touch-action:none;max-width:100%";
      cv.addEventListener("pointerdown", e => { e.preventDefault(); hit(); });
      info = el("p", null, ""); info.style.textAlign = "center";
      frame([el("h2", null, `🏓 ${emo(id)} ${nm(id)}  vs  🙋`), cv, info], true);
      cancelAnimationFrame(raf); draw();
    }
    function frame(parts, game) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pingpong"; dialog.addEventListener("close", () => { cancelAnimationFrame(raf); raf = 0; G = null; }); document.body.append(dialog); }
      if (!game) { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), close)); parts.push(r); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [el("h2", null, L("🏓 탁구 한 판", "🏓 Ping-pong"))];
      if (!near()) { parts.push(el("p", null, L("스포츠 컴플렉스(N3)에 탁구대가 있어요.", "The tables are at the sports complex (N3)."))); return frame(parts); }
      parts.push(el("p", "sub", L(`5점 먼저 내면 이겨요. 지금까지 ${S.n}판 ${S.w}승.`, `First to 5. Record so far: ${S.w} wins in ${S.n}.`)));
      const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const id of foes().slice(0, 12)) { const b = btn(`${emo(id)} ${nm(id)}` + (S.day[id] === d() ? " ✔" : ""), () => play(id)); b.dataset.foe = id; box.append(b); }
      if (!box.children.length) parts.push(el("p", null, L("같이 칠 사람이 없어요. 인물들을 먼저 만나 봐요.", "No one to play with yet. Meet some people first.")));
      parts.push(box); frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "N3") return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#pong-card")?.remove();
      const box = el("div", "fact"); box.id = "pong-card";
      const x = btn(L("🏓 탁구 한 판", "🏓 Play ping-pong"), () => { K.closeCard?.(); open(); }); x.id = "pong-open"; x.style.color = ""; box.append(x); row.before(box);
    });
    K.pingpong = { open, start, hit, play, get state() { return S; }, get game() { return G; } };
  });
})();
