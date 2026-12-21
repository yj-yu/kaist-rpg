/* campus-omok.js: ⚫ 유성 족욕장 오목 할아버지. 유성 도심(yuseong-center, 260m) 10~18시, 하루 세 판까지.
   - 9x9 판, 다섯 줄 먼저 놓으면 이긴다. 나는 흑(먼저), 할아버지는 백. 할아버지는 줄 세기로 두는데, 내가 이길수록 실력이 오른다(1~5단).
   - 처음 이긴 날, 세 번째, 다섯 번째 이긴 날 할아버지(지어낸 인물, 옛 연구 단지 이야기를 하는 어르신) 이야기가 한 토막씩 열린다. 다섯 번 이기면 손때 묻은 바둑알 통.
   이벤트 omok {win, lv, moves, wins}
   API: KRPG.omok = {open(), start(), put(i), ai(), state, cur, N}  저장 "kaist.omok.v1"  끄기 ?omok=0, 시험 ?omokany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]omok=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.omok.v1", ANY = /[?&]omokany=1\b/.test(location.search), PLACE = "yuseong-center", N = 9, MAXDAY = 3;
  let S = { day: -1, today: 0, n: 0, wins: 0, lv: 1, told: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const TALES = [
    ["할아버지: \"나 젊을 땐 저 연구 단지 자리가 다 논이었어. 첫 연구소 짓던 날 흙먼지 마시면서 오목 뒀지.\"", "Grandpa: \"When I was young, that whole research town was rice paddies. The day they built the first institute, I played omok in the dust.\""],
    ["할아버지: \"실험이 안 풀리면 여기 와서 발 담갔어. 물이 따뜻하면 생각이 풀려. 자네도 막히면 와.\"", "Grandpa: \"When an experiment wouldn't work, I came here to soak my feet. Warm water loosens the mind. You come too, when you're stuck.\""],
    ["할아버지: \"이 바둑알 통, 동료들이랑 점심마다 쓰던 거야. 이제 자네가 가져. 이기는 사람이 갖기로 했었거든.\"", "Grandpa: \"This stone box, my colleagues and I used it every lunch. Take it. We agreed the winner keeps it.\""]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
  // 한 칸에서 한 방향 줄 길이(양쪽), 막힌 끝 수
  function line(b, x, y, dx, dy, who) {
    let n = 1, open = 0;
    for (const s of [1, -1]) { let i = 1; while (true) { const X = x + dx * i * s, Y = y + dy * i * s; if (X < 0 || Y < 0 || X >= N || Y >= N) break; const v = b[Y * N + X]; if (v === who) { n++; i++; continue; } if (v === 0) open++; break; } }
    return [n, open];
  }
  const five = (b, i, who) => DIRS.some(([dx, dy]) => line(b, i % N, Math.floor(i / N), dx, dy, who)[0] >= 5);
  // 칸 점수: 내 줄을 잇는 값 + 상대 줄을 막는 값
  const W = (n, open) => n >= 5 ? 100000 : open === 0 ? 0 : [0, 1, 10, open === 2 ? 120 : 30, open === 2 ? 3000 : 800][n] || 0;
  function score(b, i, who) {
    const x = i % N, y = Math.floor(i / N); let s = 0;
    for (const [dx, dy] of DIRS) { b[i] = who; const [n, o] = line(b, x, y, dx, dy, who); b[i] = 0; s += W(n, o); }
    return s;
  }

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12;
    const openNow = () => ANY || (h() >= 10 && h() < 18);
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.stonebox) K.bag.ITEMS.stonebox = { ic: "⚫", n: ["손때 묻은 바둑알 통", "Well-worn stone box"], price: 0, buff: 20, d: ["족욕장 할아버지의 바둑알 통. 열어 보면 20분 동안 XP +10%", "The foot-bath grandpa's stone box. Open it for +10% XP for 20 min"] }; };
    setTimeout(reg, 0);
    let G = null, dialog = null;
    const left = () => S.day === d() ? MAXDAY - S.today : MAXDAY;
    function start() {
      if (G || left() <= 0 || !near() || !openNow()) return null;
      if (S.day !== d()) { S.day = d(); S.today = 0; }
      S.today++; save();
      G = { b: new Array(N * N).fill(0), moves: 0, over: false, last: -1 }; return G;
    }
    // 할아버지 수: 단이 낮으면 덜 막고 가끔 엉뚱한 데 둔다
    function ai() {
      const b = G.b; let best = -1, bs = -1;
      const blockW = [0, .45, .7, .85, 1, 1.15][S.lv] || 1, slop = [0, .45, .3, .18, .08, .02][S.lv] || 0;
      const empties = []; for (let i = 0; i < N * N; i++) if (!b[i]) empties.push(i);
      if (!empties.length) return -1;
      if (Math.random() < slop) { const near1 = empties.filter(i => DIRS.some(([dx, dy]) => [1, -1].some(s => { const X = i % N + dx * s, Y = Math.floor(i / N) + dy * s; return X >= 0 && Y >= 0 && X < N && Y < N && b[Y * N + X]; }))); const pool = near1.length ? near1 : empties; return pool[Math.floor(Math.random() * pool.length)]; }
      for (const i of empties) { const c = Math.abs(i % N - 4) + Math.abs(Math.floor(i / N) - 4); const s = score(b, i, 2) * 1.05 + score(b, i, 1) * blockW - c * .5 + Math.random(); if (s > bs) { bs = s; best = i; } }
      return best;
    }
    function end(win) {
      const g = G; g.over = true; G = null; S.n++;
      let tale = null;
      if (win) { S.wins++; if (S.lv < 5) S.lv++; if ((S.wins === 1 || S.wins === 3 || S.wins === 5) && S.told < 3) { tale = TALES[S.told]; S.told++; } }
      save();
      const box = win && S.wins === 5; if (box) { reg(); K.bag?.add?.("stonebox", 1); }
      K.rpg?.addXP?.(win ? 25 + S.lv * 5 : 10, L("족욕장 오목", "Foot-bath omok")); K.clock?.advance?.(20); K.life?.add?.("fun", 8);
      K.emit("omok", { win, lv: S.lv, moves: g.moves, wins: S.wins });
      return { win, tale, box, g };
    }
    // 내 수 i. 할아버지가 바로 받는다
    function put(i) {
      if (!G || G.over || i < 0 || i >= N * N || G.b[i]) return null;
      G.b[i] = 1; G.moves++; G.last = i;
      if (five(G.b, i, 1)) return { end: end(true) };
      const j = ai(); if (j < 0) return { end: end(false), draw: true };
      G.b[j] = 2; G.last = j;
      if (five(G.b, j, 2)) return { end: end(false), j };
      if (!G.b.includes(0)) return { end: end(false), draw: true };
      return { j };
    }
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "omok"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("⚫ 유성 족욕장 오목", "⚫ Omok at the Yuseong Foot Bath"));
    function boardEl(b, last, live) {
      const grid = el("div"); grid.style.cssText = `display:grid;grid-template-columns:repeat(${N},1fr);gap:2px;width:min(306px,80vw);margin:8px auto;padding:6px;background:#c89b5a;border-radius:6px`;
      b.forEach((v, i) => { const c = el("button", null, v === 1 ? "⚫" : v === 2 ? "⚪" : ""); c.type = "button"; c.dataset.cell = i; c.style.cssText = `aspect-ratio:1;padding:0;border:none;border-radius:3px;font-size:18px;line-height:1;background:${i === last ? "#f6d58e" : "#ddb36f"};color:#000;min-width:0`; if (live && !v) c.onclick = () => { const r = put(i); if (!r) return; if (r.end) return endView(r); play(); }; grid.append(c); });
      return grid;
    }
    function play() {
      const parts = [title(), el("p", "sub", L(`할아버지 ${S.lv}단. 나는 흑, 다섯 줄 먼저!`, `Grandpa is rank ${S.lv}. I'm black. Five in a row wins!`)), boardEl(G.b, G.last, true)];
      frame(parts);
    }
    function endView(r) {
      const e = r.end, h3 = el("h3", null, e.win ? L("🎉 이겼다!", "🎉 You win!") : r.draw ? L("🤝 무승부", "🤝 Draw") : L("😅 졌다", "😅 You lost")); h3.id = "omok-done";
      const parts = [title(), h3, boardEl(e.g.b, e.g.last, false)];
      parts.push(el("p", null, e.win ? L("할아버지가 무릎을 탁 친다. \"허허, 내가 졌네. 한 판 더?\"", "Grandpa slaps a knee. \"Ha, you got me. Another?\"") : L("할아버지: \"서두르면 지는 거야. 물에 발 좀 더 담그고 와.\"", "Grandpa: \"Rush and you lose. Soak your feet a bit longer.\"")));
      if (e.tale) parts.push(el("p", "say", L(e.tale[0], e.tale[1])));
      if (e.box) parts.push(el("p", "sub", L("가방에 손때 묻은 바둑알 통", "Well-worn stone box in your bag")));
      if (left() > 0) { const b = btn(L("⚫ 한 판 더", "⚫ One more"), () => { if (start()) play(); }); b.id = "omok-again"; parts.push(b); }
      frame(parts);
    }
    function open() {
      if (G) return play();
      const parts = [title()];
      if (!near()) { parts.push(el("p", null, L(`${pname()} 족욕장에 오목 두는 할아버지가 계세요. 버스나 도시철도로 가요.`, `A grandpa plays omok at the foot bath in ${pname()}. Take a bus or the metro.`))); return frame(parts); }
      if (!openNow()) { parts.push(el("p", null, L("할아버지는 아침 10시부터 저녁 6시까지 계세요.", "Grandpa's there from 10 a.m. to 6 p.m."))); return frame(parts); }
      if (left() <= 0) { parts.push(el("p", null, L("할아버지: \"오늘은 세 판이면 됐어. 내일 또 와.\"", "Grandpa: \"Three games is plenty for today. Come back tomorrow.\""))); return frame(parts); }
      parts.push(el("p", null, S.n ? L(`할아버지가 판을 펼친다. "왔나. 오늘은 ${left()}판 남았어."`, `Grandpa unfolds the board. "You're here. ${left()} games left today."`) : L("족욕장 끝자리, 발을 담근 할아버지가 오목판을 무릎에 올려놓고 있다. \"학생, 한 판 둘 줄 알아?\"", "At the end of the foot bath, a grandpa soaks their feet with an omok board across their lap. \"Student, do you play?\"")));
      const go = btn(L("⚫ 한 판 두기", "⚫ Play a game"), () => { if (start()) play(); }); go.id = "omok-go"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => G ? { ic: "⚫", color: "#34495e", t: L("족욕장 오목", "Foot-bath omok"), m: L(`${S.lv}단`, `Rank ${S.lv}`), go: () => open() } : null);
    K.omok = { open, start, put, ai, N, get state() { return S; }, get cur() { return G; } };
  });
})();
