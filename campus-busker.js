/* campus-busker.js: 캠퍼스 버스킹. 관악 RPG busker.js(명당에서 라이브, 관객이 모임)를 KAIST에 맞게 작게 다시 썼다.
   - 명당 다섯 곳: 노천극장(W9), 학생식당 앞(N11), 태울관 앞(N13), 학술문화관 앞(E9), 오리연못가. 바깥에서 35m 안이면 공연할 수 있다.
   - 🎸(놀거리)로 연다. 곡 셋 가운데 하나를 고르면 박자 놀이: 움직이는 표시가 초록 칸에 들어왔을 때 ♪(또는 스페이스, J).
     음 8개, 맞힐 때마다 오음계 소리(WebAudio, 파일 없음). 칸은 갈수록 좁아진다.
   - 둘레 25m 보행자가 멈추고 나를 본다(combat.js person.chat). 관객 수와 맞힌 음으로 XP(하루 3번까지 XP). 명당마다 그날 첫 공연은 +10.
   저장 localStorage "kaist.busker.v1" {day, today, best, total, spots:{}}
   API: KRPG.busker = {open, spot(), start(songId), press(), game, SPOTS, state}  끄기: ?busker=0 */
(function () {
  "use strict";
  if (/[?&]busker=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.busker.v1", DAILY = 3, NOTES = 8, REACH = 35, CROWD_R = 25;
  const SONGS = [
    { id: "slow", ic: "🌙", n: ["연못가 자장가", "Pondside Lullaby"], speed: 0.55 },
    { id: "mid", ic: "🚌", n: ["셔틀 기다리며", "Waiting for the Shuttle"], speed: 0.8 },
    { id: "fast", ic: "⚡", n: ["마감 전날 밤", "The Night Before the Deadline"], speed: 1.1 }
  ];
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  let S = { day: -1, today: 0, best: 0, total: 0, spots: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, spots: s.spots || {} }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(function () {
    const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
    const sync = () => { const d = day(); if (S.day !== d) { S.day = d; S.today = 0; S.spots = {}; save(); } };
    const SPOTS = [];
    const addB = (code, ic, n) => { const B = (K.buildings || []).find(B => B.b.d === code); if (B) SPOTS.push({ id: code, ic, n, x: B.c[0], z: B.c[1], B }); };
    addB("W9", "🎭", ["노천극장", "Amphitheater"]); addB("N11", "🍚", ["학생식당 앞", "Cafeteria front"]); addB("N13", "🎤", ["태울관 앞", "Taeul Hall front"]); addB("E9", "📚", ["학술문화관 앞", "Library front"]);
    const addPond = () => {
      if (SPOTS.some(s => s.id === "pond")) return;
      const ps = K.nature?.ponds || [], pd = ps.find(q => /오리/.test(q.name || "")) || ps.slice().sort((a, b) => b.p.length - a.p.length)[0];
      if (!pd) return;
      let cx = 0, cz = 0; for (const q of pd.p) { cx += q[0]; cz += q[1]; }
      SPOTS.push({ id: "pond", ic: "🦆", n: ["오리연못가", "Duck pond"], x: cx / pd.p.length, z: cz / pd.p.length, edge: pd.p });
    };
    setTimeout(addPond, 3000);
    function spot() {
      const p = K.player?.pos; if (!p || K.inside || K.vehicles?.active) return null;
      for (const s of SPOTS) {
        const d = s.B ? K.distToBuilding(s.B, p.x, p.z) : Math.min(...s.edge.map(q => Math.hypot(q[0] - p.x, q[1] - p.z)));
        if (d < REACH) return s;
      }
      return null;
    }
    // 소리
    let ac = null;
    function tone(f, ok) {
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
        o.type = ok ? "triangle" : "sawtooth"; o.frequency.value = ok ? f : 196;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(ok ? 0.18 : 0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + (ok ? 0.5 : 0.2));
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.55);
      } catch (e) {}
    }
    // 관객
    function crowd(sec) {
      const p = K.player.pos, list = K.combat?.pedestrians || []; let n = 0;
      for (const q of list) {
        if (!q?.position || q.visible === false || q.driver || !(q.hp > 0) || q.anger || q.prone) continue;
        if (Math.hypot(q.position.x - p.x, q.position.z - p.z) > CROWD_R) continue;
        n++; if (sec) q.chat = Math.max(q.chat || 0, sec);
      }
      return n;
    }
    // 놀이
    let game = null, dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#busker .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#busker .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.55}#busker .opts{display:flex;flex-direction:column;gap:6px;margin-top:8px}#busker .opts button{text-align:left}"
      + "#busker .lane{position:relative;height:34px;border-radius:17px;background:#1d2a3e;margin:14px 0 8px;overflow:hidden}#busker .zone{position:absolute;top:0;bottom:0;background:rgba(123,216,143,.45);border-left:2px solid #7bd88f;border-right:2px solid #7bd88f}#busker .mark{position:absolute;top:3px;width:12px;height:28px;margin-left:-6px;border-radius:6px;background:#f6c453;box-shadow:0 0 10px #f6c453}"
      + "#busker .notes{font-size:20px;letter-spacing:4px;text-align:center;min-height:28px}#busker .hit{width:100%;font-size:22px;padding:14px 0;margin-top:6px}";
    document.head.append(css);
    function frame(parts, keep) {
      if (!dialog) {
        dialog = el("dialog", "album"); dialog.id = "busker"; dialog.setAttribute("aria-labelledby", "busk-title");
        dialog.addEventListener("click", e => { if (e.target === dialog && !game) dialog.close(); });
        dialog.addEventListener("close", () => { if (game && !game.over) finish(true); });
        dialog.addEventListener("keydown", e => { if (game && !game.over && (e.code === "Space" || e.key === "j" || e.key === "J")) { e.preventDefault(); press(); } });
        document.body.append(dialog);
      }
      if (!keep) { const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(msg) {
      sync();
      const h = el("h2", null, "🎸 " + L("캠퍼스 버스킹", "Campus Busking")); h.id = "busk-title";
      const sp = spot(), parts = [h];
      parts.push(el("p", "sub", L(`오늘 공연 ${S.today}/${DAILY} (그 뒤는 연습, XP 없음). 최고 관객 ${S.best}명, 지금까지 ${S.total}번 공연.`, `Shows today ${S.today}/${DAILY} (then practice, no XP). Best crowd ${S.best}, ${S.total} shows so far.`)));
      if (msg) parts.push(el("p", "say", msg));
      if (sp) {
        parts.push(el("p", "say", sp.ic + " " + L(`여기는 ${P(sp.n)}. 지금 둘레에 ${crowd(0)}명이 있어요. 곡을 고르세요.`, `You're at the ${P(sp.n)}. ${crowd(0)} people nearby. Pick a song.`)));
        const o = el("div", "opts"); SONGS.forEach(s => o.append(btn(`${s.ic} ${P(s.n)}`, () => start(s.id)))); parts.push(o);
      } else {
        parts.push(el("p", "sub", L("명당에 가야 공연할 수 있어요.", "Head to a busking spot to perform.")));
        const o = el("div", "opts");
        for (const s of SPOTS) o.append(btn(`📍 ${s.ic} ${P(s.n)}${S.spots[s.id] ? " ✔️" : ""}`, () => { dialog.close(); K.gwanakUI?.guideToStop?.({ x: s.x, z: s.z, name: P(s.n), en: s.n[1] }); }));
        parts.push(o);
      }
      frame(parts);
    }
    function start(id) {
      const sp = spot(), song = SONGS.find(s => s.id === id); if (!sp || !song) return false;
      game = { song, sp, t: 0, dir: 1, n: 0, hits: 0, marks: [], zone: [0.4, 0.6], over: false, wait: 0 };
      crowd(30);
      const h = el("h2", null, `🎸 ${song.ic} ${P(song.n)}`); h.id = "busk-title";
      const lane = el("div", "lane"), zone = el("div", "zone"), mark = el("div", "mark"); lane.append(zone, mark);
      const notes = el("div", "notes"), hit = btn("♪", () => press()); hit.className = "hit";
      game.ui = { lane, zone, mark, notes };
      frame([h, el("p", "sub", L(`${P(game.sp.n)}. 노란 표시가 초록 칸에 있을 때 ♪ (스페이스, J)`, `${P(game.sp.n)}. Hit ♪ (Space, J) when the marker is in the green zone`)), lane, notes, hit], true);
      draw(); setTimeout(() => hit.focus(), 0);
      return true;
    }
    function draw() {
      if (!game?.ui) return;
      const { zone, mark, notes } = game.ui;
      zone.style.left = game.zone[0] * 100 + "%"; zone.style.width = (game.zone[1] - game.zone[0]) * 100 + "%";
      mark.style.left = game.t * 100 + "%";
      notes.textContent = game.marks.join("") + "○".repeat(NOTES - game.marks.length);
    }
    function nextZone() {
      const w = Math.max(0.1, 0.22 - game.n * 0.015), c = 0.15 + Math.random() * 0.7;
      game.zone = [Math.max(0, c - w / 2), Math.min(1, c + w / 2)];
    }
    function press() {
      if (!game || game.over || game.wait > 0) return null;
      const ok = game.t >= game.zone[0] && game.t <= game.zone[1];
      game.n++; if (ok) game.hits++; game.marks.push(ok ? "🎵" : "✖️");
      tone(PENTA[(game.n * 2 + game.hits) % PENTA.length], ok);
      game.wait = 0.25; nextZone(); draw();
      if (ok) crowd(20);
      if (game.n >= NOTES) setTimeout(() => finish(false), 350);
      return ok;
    }
    function finish(quit) {
      if (!game || game.over) return; game.over = true;
      sync();
      const g = game, n = crowd(quit ? 0 : 8), counted = !quit && S.today < DAILY;
      let xp = 0, bonus = 0;
      if (counted) {
        S.today++; S.total++; if (!S.spots[g.sp.id]) { S.spots[g.sp.id] = 1; bonus = 10; }
        xp = 10 + g.hits * 5 + Math.min(10, n) * 3 + bonus; K.rpg?.addXP?.(xp, L("버스킹", "Busking"));
      }
      if (!quit) { S.best = Math.max(S.best, n); save(); K.emit("busk", { hits: g.hits, crowd: n, spot: g.sp.id }); }
      game = null;
      if (quit) return;
      const grade = g.hits >= 7 ? L("앙코르가 쏟아졌다!", "Encore! Encore!") : g.hits >= 5 ? L("박수가 꽤 길었다.", "A good long round of applause.") : g.hits >= 3 ? L("몇몇이 고개를 끄덕였다.", "A few people nodded along.") : L("거위 한 마리만 끝까지 들었다.", "Only a goose stayed till the end.");
      open(`🎶 ${g.hits}/${NOTES}, ${L(`관객 ${n}명`, `${n} listeners`)}. ${grade}` + (xp ? ` +${xp} XP` : "") + (bonus ? L(" (명당 첫 공연 보너스)", " (first show here today)") : ""));
    }
    K.onFrame(dt => {
      if (!game || game.over) return;
      if (game.wait > 0) game.wait -= dt;
      game.t += game.dir * game.song.speed * dt;
      if (game.t >= 1) { game.t = 1; game.dir = -1; } else if (game.t <= 0) { game.t = 0; game.dir = 1; }
      if (game.ui) game.ui.mark.style.left = game.t * 100 + "%";
    });
    if (K.addButton) K.addButton("busker", "🎸", L("버스킹", "Busking"), () => open());
    try { K.dock?.assign?.("busker", "play"); } catch (e) {}
    K.busker = { open: () => open(), spot: () => spot()?.id || null, start, press, get game() { return game; }, SPOTS, get state() { return S; } };
  });
})();
