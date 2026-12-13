/* campus-mt.js: 🏕️ 친구들과 MT(1박). 학기(게임 28일)마다 한 번, 금, 토요일 15~21시(게임 시각)에 떠날 수 있다.
   - 우정 1단계 이상 친구 둘~넷을 고르고 회비 20,000원(지갑). MT 장소는 보문산 아래 펜션(중구 남쪽, junggu-south)이라 버스로 간다.
   - 장면 넷: 장보기 역할, 저녁 놀이, 밤 이야기(한 사람을 골라 오래 이야기), 아침. 끝나면 다음 날 아침 9시.
   - 같이 간 친구 모두 우정 +3, 밤에 이야기 나눈 친구 +3 더. XP 150. 역할과 놀이 고르기는 능력치 경험.
   이벤트 mt {sem, ids, talk}
   API: KRPG.mt = {open(), canGo(), start(ids), step(i), state}  저장 "kaist.mt.v1"  끄기 ?mt=0  시험 ?mtday=1(요일, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]mt=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.mt.v1", PLACE = "junggu-south", FEE = 20000;
  const anyDay = /[?&]mtday=1\b/.test(location.search);
  let S = { sem: -1, cur: null, n: 0, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? 0, sem = () => Math.floor(day() / 28);
  const ROLES = [[["🛒 장보기 대장", "🛒 Head shopper"], "int", ["고기 몇 근, 라면 몇 개. 계산기를 두드려 회비 안에 딱 맞췄다.", "Meat, ramen, all tallied to fit the budget exactly."]],
    [["🍳 요리 담당", "🍳 Head cook"], "art", ["김치찌개에 라면 사리까지. 다들 말없이 숟가락만 움직인다.", "Kimchi stew with ramen noodles. Nobody talks, only spoons move."]],
    [["🔥 불 피우기, 짐 나르기", "🔥 Fire and luggage"], "str", ["숯불이 한 번에 붙었다. 박수가 터졌다.", "The charcoal lit first try. Applause."]],
    [["🎤 분위기 담당", "🎤 Mood maker"], "cha", ["노래 한 곡 부르니 어색함이 녹았다.", "One song and the awkwardness melted."]]];
  const GAMES = [[["🃏 마피아 게임", "🃏 Mafia"], "int", ["끝까지 시민인 척했다. 사실 마피아였다.", "You played innocent to the end. You were the mafia."]],
    [["🤫 진실 게임", "🤫 Truth game"], "cha", ["'제일 웃겼던 실수'를 털어놓자 다들 배를 잡았다.", "You confessed your funniest blunder. Everyone doubled over."]],
    [["🎨 몸으로 말해요", "🎨 Charades"], "art", ["'기숙사 아침 7시'를 몸으로 표현해 한 번에 맞혔다.", "You acted out 'dorm at 7 a.m.' and they got it instantly."]]];
  const NIGHT = [["사실 요즘 진로 때문에 고민이 많아. 다들 잘하는 것 같아서.", "Honestly, I worry a lot about what's next. Everyone seems to have it figured out."],
    ["처음 학교 왔을 때 아는 사람이 하나도 없었는데, 지금은 이렇게 MT를 오네.", "When I first got here I knew no one. Now look, an MT."],
    ["졸업하고도 이렇게 모일 수 있을까?", "Do you think we'll still get together after graduation?"],
    ["오늘 진짜 오랜만에 아무 생각 없이 웃었다.", "Today I laughed without thinking for the first time in ages."]];
  const REPLY = [["\"나도 그래. 같이 천천히 찾아보자.\"", "\"Me too. Let's figure it out slowly, together.\""], ["\"말해 줘서 고마워.\"", "\"Thanks for telling me.\""], ["(조용히 귤을 하나 까서 건넨다)", "(Quietly peel a tangerine and hand it over)"]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const nm = id => K.specials?.info?.(id)?.name || id, emo = id => K.specials?.info?.(id)?.emoji || "🙂";
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const timeOk = () => { if (anyDay) return true; const w = K.clock?.calendar?.weekday ?? 5, h = K.clock?.hour ?? 12; return (w === 5 || w === 6) && h >= 15 && h < 21; };
    const near = () => { const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), me = K.player?.pos; return !!(q && me && Math.hypot(q.x - me.x, q.z - me.z) < 260); };
    const canGo = () => !S.cur && S.sem !== sem() && timeOk() && friends().length >= 2;
    function start(ids) {
      ids = (ids || []).filter(id => friends().includes(id)).slice(0, 4);
      if (!canGo() || ids.length < 2 || !near()) return false;
      if (!K.wallet?.spend?.(FEE, L("MT 회비", "MT fee"))) return false;
      S.cur = { ids, i: 0, talk: null }; S.sem = sem(); save(); return true;
    }
    function step(i) {
      const c = S.cur; if (!c) return null;
      if (c.i === 0) { const r = ROLES[i]; if (!r) return null; K.skills?.gain?.(r[1], 4); c.i++; save(); return { say: P(r[2]) }; }
      if (c.i === 1) { const g = GAMES[i]; if (!g) return null; K.skills?.gain?.(g[1], 4); c.i++; save(); const h = K.clock?.hour ?? 23; if (h < 23) K.clock?.advance?.(Math.round((23 - h) * 60)); return { say: P(g[2]) }; }
      if (c.i === 2) { const id = c.ids[i]; if (!id) return null; c.talk = id; c.i++; save(); return { talk: id }; }
      if (c.i === 3) {
        if (!REPLY[i]) return null;
        const ids = c.ids, talk = c.talk; S.cur = null; S.n++; S.last = { ids, talk, day: day() }; save();
        for (const id of ids) K.bonds?.add?.(id, id === talk ? 6 : 3, "mt");
        const h = K.clock?.hour ?? 22; K.clock?.advance?.(Math.max(60, Math.round((24 - h + 9) * 60)));
        K.rpg?.addXP?.(150, L("MT", "MT trip"));
        K.emit("mt", { sem: sem(), ids, talk });
        return { end: true, ids, talk };
      }
      return null;
    }

    let dialog = null;
    const css = el("style");
    css.textContent = "#mt .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#mt .say{white-space:pre-line;background:#14262a;border:1px solid #3a8a8a;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#mt .opts{display:flex;flex-direction:column;gap:6px}#mt .opts button{text-align:left}#mt button{color:#eef2ff!important}#mt .big{font-size:40px;text-align:center}#mt .pick.on{outline:2px solid #f2cc8f}";
    document.head.append(css);
    function frame(parts, lock) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "mt"; dialog.addEventListener("click", e => { if (e.target === dialog && !S.cur) dialog.close(); }); dialog.addEventListener("cancel", e => { if (S.cur) e.preventDefault(); }); document.body.append(dialog); }
      if (!lock) { const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const TITLES = [["🛒 오후: 역할 나누기", "🛒 Afternoon: who does what"], ["🌙 저녁: 무슨 놀이 할까", "🌙 Evening: pick a game"], ["✨ 밤: 둘러앉아 이야기", "✨ Late night: talking in a circle"], ["💬 누군가의 속마음", "💬 Someone opens up"]];
    function scene(msg) {
      const c = S.cur; if (!c) return;
      const parts = [el("h2", null, `🏕️ MT ${c.i + 1}/4`), el("p", "sub", c.ids.map(id => `${emo(id)} ${nm(id)}`).join(", ")), el("h3", null, P(TITLES[c.i]))];
      if (msg) parts.push(el("div", "say", msg));
      const box = el("div", "opts"), add = (t, i) => { const b = btn(t, () => { const r = step(i); if (!r) return; if (r.end) return done(r); scene(r.say || null); }); b.dataset.opt = i; box.append(b); };
      if (c.i === 0) ROLES.forEach((r, i) => add(P(r[0]), i));
      else if (c.i === 1) GAMES.forEach((g, i) => add(P(g[0]), i));
      else if (c.i === 2) { parts.push(el("p", null, L("불 꺼진 방, 다들 이불 속에서 속닥인다. 누구 옆에 누울까?", "Lights out, everyone whispering under blankets. Who do you lie next to?"))); c.ids.forEach((id, i) => add(`${emo(id)} ${nm(id)}`, i)); }
      else { const k = (c.ids.indexOf(c.talk) + S.n) % NIGHT.length; parts.push(el("div", "say", `${emo(c.talk)} ${nm(c.talk)}: "${P(NIGHT[k])}"`)); REPLY.forEach((r, i) => add(P(r), i)); }
      parts.push(box); frame(parts, true);
    }
    function done(r) {
      frame([el("div", "big", "🌅"), el("h2", null, L("다음 날 아침", "The next morning")), el("div", "say", L("라면 냄새에 하나둘 깬다. 다들 눈이 부었는데 이상하게 다 웃고 있다.", "One by one you wake to the smell of ramen. Puffy eyes, but everyone's smiling.")), el("p", "sub", L(`XP +150, 같이 간 친구 우정 +3, ${nm(r.talk)} +6`, `+150 XP, +3 friendship each, +6 with ${nm(r.talk)}`))]);
    }
    function open() {
      if (S.cur) return scene();
      const parts = [el("h2", null, L("🏕️ 친구들과 MT", "🏕️ Friends' MT trip"))];
      parts.push(el("p", "sub", L(`학기마다 한 번, 금, 토 오후 3시~밤 9시 출발. 회비 ${FEE.toLocaleString()}원, 보문산 아래 펜션(${K.transit?.nameOf?.(PLACE) || PLACE}).`, `Once a term, leave Fri or Sat 3 to 9 p.m. Fee ₩${FEE.toLocaleString()}, a lodge below Bomunsan (${K.transit?.nameOf?.(PLACE) || PLACE}).`)));
      if (S.sem === sem()) { parts.push(el("p", null, L("이번 학기 MT는 다녀왔어요. 다음 학기에 또!", "You've had this term's MT. Next term!"))); return frame(parts); }
      if (friends().length < 2) { parts.push(el("p", null, L("우정 1단계 이상 친구가 둘은 있어야 해요.", "You need at least two friends at friendship level 1."))); return frame(parts); }
      if (!timeOk()) { parts.push(el("p", null, L("금요일이나 토요일 오후에 떠날 수 있어요.", "You can leave on a Friday or Saturday afternoon."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("다 같이 펜션 앞에서 만나기로 했어요. 버스로 가요.", "Everyone's meeting at the lodge. Take the bus."))); const r = el("div", "row"); r.append(btn(L("🚌 버스, 지하철", "🚌 Bus, subway"), () => { dialog.close(); K.transit?.open?.(); })); parts.push(r); return frame(parts); }
      const ids = [], box = el("div", "opts");
      parts.push(el("p", "sub", L("같이 갈 친구(둘~넷)", "Who's coming (two to four)")));
      for (const id of friends().slice(0, 10)) { const b = btn(`${emo(id)} ${nm(id)}`, () => { const k = ids.indexOf(id); if (k >= 0) ids.splice(k, 1); else if (ids.length < 4) ids.push(id); box.querySelectorAll(".pick").forEach(x => x.classList.toggle("on", ids.includes(x.dataset.mate))); }); b.className = "pick"; b.dataset.mate = id; box.append(b); }
      parts.push(box);
      const r = el("div", "row"), go = btn(L("회비 내고 출발", "Pay and go"), () => { if (start(ids)) scene(); else K.toast?.(L("친구 둘 이상, 회비가 있어야 해요.", "Need two friends and the fee.")); }); go.id = "mt-go"; r.append(go); parts.push(r);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => S.cur || canGo() ? { ic: "🏕️", color: "#3a8a8a", t: L("친구들과 MT", "Friends' MT trip"), m: S.cur ? L("MT 이어 하기", "Continue the trip") : near() ? L("펜션 도착! 출발해요", "At the lodge, let's start") : L("이번 주말 떠나 볼까?", "Head out this weekend?"), go: () => open() } : null);
    K.mt = { open, canGo, start, step, get state() { return S; } };
  });
})();
