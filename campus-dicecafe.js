/* campus-dicecafe.js: 🎲 월평 보드게임 카페 주사위 한 판. 월평 동네(wolpyeong-galma, 260m)에서 12~24시, 친구 1~2명과(자리값 6천 원). 하루 한 번.
   - 주사위 다섯 개, 네 라운드. 라운드마다 세 번까지 굴리고 남길 주사위를 고른 뒤, 남은 족보 하나에 점수를 적는다.
     족보 여섯: 아무거나(합), 같은 수 셋(합), 풀하우스(25), 작은 스트레이트(4연속 30), 큰 스트레이트(5연속 40), 다섯 같음(50).
   - 친구들도 같은 규칙으로 (간단히 욕심내서) 굴린다. 1등이면 XP 40, 친구마다 우정 +3(지면 +2). 다섯 같음이 나오면 다 같이 소리 지른다.
   이벤트 diceCafe {win, score, foes, ids, yacht}
   API: KRPG.diceCafe = {open(), start(ids), roll(), hold(i), write(cat), score(dice, cat), state, game}  저장 "kaist.dicecafe.v1"  끄기 ?dicecafe=0, 시험 ?diceany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dicecafe=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  const KEY = "kaist.dicecafe.v1", ANY = /[?&]diceany=1\b/.test(location.search), PLACE = "wolpyeong-galma", FEE = 6000, ROUNDS = 4;
  let S = { day: -1, n: 0, w: 0, best: 0, yacht: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const CATS = { chance: ["아무거나", "Chance"], three: ["같은 수 셋", "Three of a kind"], full: ["풀하우스", "Full house"], small: ["작은 스트레이트", "Small straight"], large: ["큰 스트레이트", "Large straight"], yacht: ["다섯 같음", "Five of a kind"] };
  const CK = Object.keys(CATS), FACE = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
  const counts = ds => { const c = [0, 0, 0, 0, 0, 0, 0]; for (const x of ds) c[x]++; return c; };
  const run = (ds, n) => { const u = new Set(ds); for (let s = 1; s + n - 1 <= 6; s++) { let ok = true; for (let k = s; k < s + n; k++) if (!u.has(k)) { ok = false; break; } if (ok) return true; } return false; };
  function score(ds, cat) {
    const c = counts(ds), sum = ds.reduce((a, b) => a + b, 0), mx = Math.max(...c);
    if (cat === "chance") return sum;
    if (cat === "three") return mx >= 3 ? sum : 0;
    if (cat === "full") return c.includes(3) && c.includes(2) ? 25 : 0;
    if (cat === "small") return run(ds, 4) ? 30 : 0;
    if (cat === "large") return run(ds, 5) ? 40 : 0;
    if (cat === "yacht") return mx === 5 ? 50 : 0;
    return 0;
  }
  const d6 = () => 1 + Math.floor(Math.random() * 6);
  // 친구 차례: 가장 많은 수를 남기고 두 번 더 굴린 뒤, 남은 족보 중 가장 높은 것
  function botTurn(left) {
    let ds = [d6(), d6(), d6(), d6(), d6()];
    for (let r = 0; r < 2; r++) { const c = counts(ds); let keep = 1; for (let k = 1; k <= 6; k++) if (c[k] > c[keep] || (c[k] === c[keep] && k > keep)) keep = k; ds = ds.map(x => x === keep ? x : d6()); }
    let best = left[0], bs = -1; for (const k of left) { const s = score(ds, k); if (s > bs) { bs = s; best = k; } }
    return { cat: best, pts: bs };
  }
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 15;
    const openNow = () => ANY || h() >= 12;
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 260); };
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    let G = null, dialog = null;
    function start(ids) {
      if (G || S.day === d() || !near() || !openNow()) return null;
      ids = [...new Set(ids || [])].filter(id => friends().includes(id)).slice(0, 2); if (!ids.length) return null;
      if (!ANY && K.wallet && !K.wallet.spend?.(FEE, L("보드게임 카페", "Board game cafe"))) return null;
      G = { ids, round: 0, dice: [0, 0, 0, 0, 0], hold: [false, false, false, false, false], rolls: 0, me: 0, used: [], foes: ids.map(() => ({ pts: 0, left: CK.slice() })), log: [] };
      S.day = d(); save(); return G;
    }
    function roll() { if (!G || G.over || G.rolls >= 3) return null; G.dice = G.dice.map((x, i) => G.hold[i] && G.rolls ? x : d6()); G.rolls++; return G.dice.slice(); }
    function hold(i) { if (!G || !G.rolls || G.rolls >= 3 || i < 0 || i > 4) return null; G.hold[i] = !G.hold[i]; return G.hold[i]; }
    function write(cat) {
      if (!G || G.over || !G.rolls || !CATS[cat] || G.used.includes(cat)) return null;
      const pts = score(G.dice, cat); G.me += pts; G.used.push(cat); if (cat === "yacht" && pts) { S.yacht++; G.yachts = (G.yachts || 0) + 1; save(); }
      const fr = G.foes.map(f => { const t = botTurn(f.left); f.left = f.left.filter(k => k !== t.cat); f.pts += t.pts; return t; });
      G.log.push({ cat, pts, fr }); G.round++; G.rolls = 0; G.hold = [false, false, false, false, false];
      if (G.round >= ROUNDS) return finish();
      return { pts, fr };
    }
    function finish() {
      G.over = true; const foes = G.foes.map(f => f.pts), win = G.me > Math.max(...foes);
      S.n++; if (win) S.w++; if (G.me > S.best) S.best = G.me; save();
      for (const id of G.ids) K.bonds?.add?.(id, win ? 3 : 2, "diceCafe");
      K.rpg?.addXP?.(win ? 40 : 15, L("보드게임 카페", "Board game cafe"));
      K.life?.add?.("fun", 18); K.clock?.advance?.(90);
      K.emit("diceCafe", { win, score: G.me, foes, ids: G.ids.slice(), yacht: G.yachts || 0 });
      return { end: true, win, me: G.me, foes };
    }
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dicecafe"; dialog.addEventListener("close", () => { if (G?.over) G = null; }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🎲 월평 보드게임 카페", "🎲 Wolpyeong Board Game Cafe"));
    function board() {
      const t = el("p", "sub", L(`라운드 ${Math.min(G.round + 1, ROUNDS)}/${ROUNDS}  |  나 ${G.me}`, `Round ${Math.min(G.round + 1, ROUNDS)}/${ROUNDS}  |  Me ${G.me}`) + G.ids.map((id, i) => `  |  ${emo(id)} ${G.foes[i].pts}`).join(""));
      return t;
    }
    function view(msg) {
      if (!G) return open();
      const parts = [title(), board()]; if (msg) parts.push(el("p", "say", msg));
      const row = el("div"); row.style.cssText = "display:flex;gap:6px;justify-content:center;margin:8px 0";
      G.dice.forEach((x, i) => { const b = btn(x ? FACE[x] : "▫️", () => { if (hold(i) != null) view(); }); b.dataset.die = i; b.style.cssText += `;font-size:32px;padding:2px 8px;${G.hold[i] ? "outline:3px solid #f2cc8f" : ""}`; row.append(b); });
      parts.push(row, el("p", "sub", G.rolls ? L(`굴린 횟수 ${G.rolls}/3. 남길 주사위를 누르고 다시 굴리거나, 아래 족보에 적어요.`, `Rolls ${G.rolls}/3. Tap dice to keep, roll again, or score below.`) : L("굴려요!", "Roll!")));
      if (G.rolls < 3) { const r = btn(L("🎲 굴리기", "🎲 Roll"), () => { roll(); view(); }); r.id = "dice-roll"; parts.push(r); }
      if (G.rolls) {
        const box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin-top:6px";
        for (const k of CK) { if (G.used.includes(k)) continue; const b = btn(`${P(CATS[k])} +${score(G.dice, k)}`, () => { const r = write(k); if (!r) return; if (r.end) return endView(r); view(L(`${P(CATS[k])}에 ${r.pts}점. `, `${r.pts} on ${P(CATS[k])}. `) + r.fr.map((f, i) => `${emo(G.ids[i])} ${P(CATS[f.cat])} ${f.pts}`).join(", ") + (r.fr.some(f => f.cat === "yacht" && f.pts) ? L("  다섯 같음이다! 다 같이 소리 질렀다.", "  Five of a kind! Everyone shouts.") : "")); }); b.dataset.cat = k; box.append(b); }
        parts.push(box);
      }
      frame(parts);
    }
    function endView(r) {
      const h3 = el("h3", null, r.win ? L(`🏆 ${r.me}점으로 1등!`, `🏆 First place with ${r.me}!`) : L(`${r.me}점. 이번엔 졌다`, `${r.me} points. Lost this time`)); h3.id = "dice-done";
      frame([title(), h3, el("p", null, G.ids.map((id, i) => `${emo(id)} ${nm(id)} ${r.foes[i]}`).join(", ")), el("p", "sub", L(`같이 한 친구 우정 +${r.win ? 3 : 2}. 카페 사장님이 다음엔 새 게임 들여놓겠다고 한다.`, `Friendship +${r.win ? 3 : 2} each. The owner promises a new game next time.`))]);
    }
    function open() {
      if (G && !G.over) return view();
      const parts = [title()];
      if (S.day === d()) { parts.push(el("p", null, L("오늘은 충분히 굴렸어요.", "Enough dice for today."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 동네에 있어요. 버스나 도시철도로 가요.`, `It's in ${pname()}. Take a bus or the metro.`))); return frame(parts); }
      if (!openNow()) { parts.push(el("p", null, L("낮 12시부터 자정까지 해요.", "Open noon to midnight."))); return frame(parts); }
      const fs = friends(); if (!fs.length) { parts.push(el("p", null, L("주사위는 같이 굴려야 재밌다. 친구를 데려와요.", "Dice are better with friends. Bring one."))); return frame(parts); }
      parts.push(el("p", null, L(`주사위 다섯 개, 네 라운드. 자리값 ${FEE.toLocaleString()}원, 친구는 둘까지. 지금까지 ${S.n}판 ${S.w}승.`, `Five dice, four rounds. ₩${FEE.toLocaleString()} table fee, up to two friends. ${S.w} wins in ${S.n}.`)));
      const pick = new Set(), box = el("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:4px";
      for (const id of fs.slice(0, 10)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { if (pick.has(id)) pick.delete(id); else if (pick.size < 2) pick.add(id); b.style.outline = pick.has(id) ? "2px solid #f2cc8f" : ""; }); b.dataset.mate = id; box.append(b); }
      const go = btn(L("🎲 자리 잡기", "🎲 Grab a table"), () => { if (start([...pick])) view(); else K.toast?.(L("친구를 고르거나 돈을 확인해요.", "Pick a friend, or check your wallet.")); }); go.id = "dice-go"; go.style.marginTop = "8px";
      parts.push(box, go); frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => G && !G.over ? { ic: "🎲", color: "#6a8ad0", t: L("보드게임 카페에서", "At the board game cafe"), m: L(`라운드 ${G.round + 1}/${ROUNDS}`, `Round ${G.round + 1}/${ROUNDS}`), go: () => open() } : null);
    K.diceCafe = { open, start, roll, hold, write, score, get state() { return S; }, get game() { return G; } };
  });
})();
