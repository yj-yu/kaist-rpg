/* campus-paperbridge.js: 🌉 종이 다리 대회. 목요일 16~19시, 기계공학동(N7) 건물 카드에서 주마다 한 번. 공대 동아리의 작은 대회.
   - 다리는 여섯 칸. 칸마다 종이 접는 법을 고른다: 평판(1장, 버팀 1), ㄷ자 접기(2장, 3), 둥근 관(3장, 6), I자 붙이기(4장, 10). 종이는 14장까지.
   - 가운데에 추를 단다. 칸마다 받는 굽힘은 가운데로 갈수록 크다(bend(i)). 다리는 버팀/굽힘이 가장 작은 칸에서 먼저 꺾인다.
   - 두 번 만들어 올려 볼 수 있다. 무너지면 어느 칸이 먼저 꺾였는지 보여 준다. 더 좋은 기록이 남는다.
   - 동아리 기록(그날 정해짐)을 넘기면 우승. 종이 14장으로 낼 수 있는 가장 좋은 기록은 하나뿐이다(2.0kg).
   - 친구(우정 1단계)와 오면 친구가 귀띔. 우정 +3(우승) 또는 +2(why paperbridge).
   - load(design) -> {kg, weak}, sheets(design) 순수 함수. design = 칸마다 0~3.
   이벤트 paperBridge {kg, best, win, friend, first}
   API: KRPG.paperBridge = {open(), start(friend), set(i, s), test(), finish(), cur(), load, sheets, SHAPES, state}  저장 "kaist.paperbridge.v1"  끄기 ?paperbridge=0, 시험 ?paperbridgeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]paperbridge=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.paperbridge.v1", ANY = /[?&]paperbridgeany=1\b/.test(location.search), N = 6, PAPER = 14, TRIES = 2;
  // [그림, 이름, 종이 장수, 버팀]
  const SHAPES = [["▭", ["평판", "Flat"], 1, 1], ["⊔", ["ㄷ자 접기", "U-fold"], 2, 3], ["◯", ["둥근 관", "Tube"], 3, 6], ["Ɪ", ["I자 붙이기", "I-beam"], 4, 10]];
  const BEND = [...Array(N)].map((_, i) => { const x = (i + 0.5) / N; return 4 * x * (1 - x); });
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const sheets = d => d.reduce((a, s) => a + SHAPES[s][2], 0);
  function load(d) {
    let weak = 0, min = Infinity;
    d.forEach((s, i) => { const r = SHAPES[s][3] / BEND[i]; if (r < min - 1e-9) { min = r; weak = i; } });
    return { kg: Math.round(min * 5) / 10, weak };
  }
  const record = seed => mix("pb:" + seed) % 3 === 0 ? 1.6 : 1.5;
  let S = { week: null, n: 0, wins: 0, best: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 17, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 16 && h() < 19);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { d: Array(N).fill(0), tries: [], friend, rec: record(wk()) };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function set(i, s) {
      const c = S.cur; if (!c || !(i >= 0 && i < N) || !SHAPES[s]) return null;
      const nd = c.d.slice(); nd[i] = s;
      if (sheets(nd) > PAPER) return { over: true };
      c.d = nd; save(); return { sheets: sheets(nd) };
    }
    function test() {
      const c = S.cur; if (!c || c.tries.length >= TRIES) return null;
      const r = load(c.d); c.tries.push({ d: c.d.slice(), ...r }); K.clock?.advance?.(30); save();
      if (c.tries.length >= TRIES) return { ...r, done: finish() };
      return r;
    }
    function finish() {
      const c = S.cur; if (!c || !c.tries.length) return null;
      const kg = Math.max(...c.tries.map(t => t.kg)), win = kg > c.rec; S.cur = null;
      S.n++; if (win) S.wins++; if (kg > S.best) S.best = kg;
      S.last = { day: d(), kg, win, rec: c.rec, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, win ? 3 : 2, "paperbridge");
      K.rpg?.addXP?.(40 + Math.round(kg * 30) + (win ? 40 : 0), L("종이 다리 대회", "Paper bridge contest"));
      K.life?.add?.("fun", 3);
      K.emit("paperBridge", { kg, best: S.best, win, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "paperbridge"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌉 종이 다리 대회", "🌉 Paper bridge contest")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const sname = s => `${SHAPES[s][0]} ${L(SHAPES[s][1][0], SHAPES[s][1][1])}`;
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "sub", L(`종이 ${sheets(c.d)}/${PAPER}장. 동아리 기록 ${c.rec}kg. 가운데 칸일수록 많이 굽어요. 올려 보기 ${TRIES - c.tries.length}번 남음.`, `Paper ${sheets(c.d)}/${PAPER}. Club record ${c.rec} kg. Middle spans bend the most. ${TRIES - c.tries.length} tests left.`)));
        parts.push(el("p", null, c.d.map(s => SHAPES[s][0]).join(" ")));
        for (let i = 0; i < N; i++) {
          const r = el("div", "row"); r.append(el("span", null, L(`${i + 1}칸`, `Span ${i + 1}`) + (i === 2 || i === 3 ? " ⬇" : "")));
          SHAPES.forEach((sh, s) => { const b = btn((c.d[i] === s ? "✅ " : "") + sh[0] + " " + sh[2], () => { const z = set(i, s); if (z?.over) note = L("종이가 모자라요.", "Not enough paper."); open(); }); b.dataset.span = i; b.dataset.shape = s; r.append(b); });
          parts.push(r);
        }
        parts.push(el("p", "sub", SHAPES.map(sh => L(`${sh[0]} ${sh[1][0]} ${sh[2]}장 버팀 ${sh[3]}`, `${sh[0]} ${sh[1][1]}: ${sh[2]} sheets, strength ${sh[3]}`)).join(" / ")));
        c.tries.forEach((t, i) => parts.push(el("p", "sub", L(`${i + 1}번째: ${t.kg}kg에서 ${t.weak + 1}칸이 먼저 꺾였다.`, `Try ${i + 1}: ${t.kg} kg, span ${t.weak + 1} buckled first.`))));
        if (c.friend && !c.tries.length) parts.push(el("p", "letter", L(`${nm(c.friend)}: "양 끝은 거의 안 굽어. 종이는 가운데에 몰아. 근데 끝도 너무 약하면 거기서 꺾여."`, `${nm(c.friend)}: "The ends barely bend. Put the paper in the middle. But if the ends are too weak, they'll go first."`)));
        const r = el("div", "row");
        const t = btn(L("🏋️ 추 올려 보기", "🏋️ Load it up"), () => { const z = test(); if (!z) return; note = z.done ? (z.done.win ? L(`${z.done.kg}kg! 동아리 기록 ${z.done.rec}kg을 넘었다. 우승!`, `${z.done.kg} kg! Beat the club record of ${z.done.rec} kg. You win!`) : L(`최고 ${z.done.kg}kg. 동아리 기록 ${z.done.rec}kg엔 못 미쳤다.`, `Best ${z.done.kg} kg. Short of the club record ${z.done.rec} kg.`)) : L(`${z.kg}kg에서 ${z.weak + 1}칸이 꺾였다. 한 번 더 만들 수 있어요.`, `Span ${z.weak + 1} buckled at ${z.kg} kg. You can rebuild once more.`); open(); }); t.dataset.test = "1"; r.append(t);
        if (c.tries.length) { const f = btn(L("🏁 이 기록으로 내기", "🏁 Submit this record"), () => { const z = finish(); note = z.win ? L(`${z.kg}kg로 우승!`, `Won with ${z.kg} kg!`) : L(`${z.kg}kg로 마쳤다.`, `Finished at ${z.kg} kg.`); open(); }); f.dataset.finish = "1"; r.append(f); }
        parts.push(r);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`나간 날 ${S.n}번, 우승 ${S.wins}번, 최고 ${S.best}kg`, `${S.n} contests, ${S.wins} wins, best ${S.best} kg`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 16~19시, 기계공학동에서 종이 다리 대회가 열려요.", "Thursdays 16:00-19:00, the paper bridge contest runs in the Mechanical Engineering building."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 대회는 나갔어요. 손가락에 풀이 아직 붙어 있다.", "You already entered this week. There's still glue on your fingers."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("대회는 16~19시.", "The contest runs 16:00-19:00."))); return frame(parts); }
      parts.push(el("p", null, L("동아리 회장: \"A4 열네 장, 풀, 그리고 다리 여섯 칸. 가운데에 추 달아서 제일 오래 버티면 이겨.\"", "Club president: \"Fourteen sheets of A4, glue, and six spans. Hang weights in the middle; last one standing wins.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("📄 종이 받기", "📄 Take the paper"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "1"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== "N7" || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#paperbridge-card")?.remove();
      const box = el("div", "fact"); box.id = "paperbridge-card";
      const b = btn(L("🌉 종이 다리 대회", "🌉 Paper bridge contest"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🌉", color: "#9ec1cf", t: L("종이 다리 만드는 중", "Building a paper bridge"), m: L(`종이 ${sheets(S.cur.d)}/${PAPER}장`, `Paper ${sheets(S.cur.d)}/${PAPER}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 19) return null;
      return { ic: "🌉", color: "#9ec1cf", t: L("종이 다리 대회", "Paper bridge contest"), m: L("목 16~19시, 기계공학동(N7)", "Thu 16:00-19:00, Mech. Eng. (N7)"), go: open, later: h() < 14 };
    });
    K.paperBridge = { open, start, set, test, finish, cur, load, sheets, record, SHAPES, get state() { return S; } };
  });
})();
