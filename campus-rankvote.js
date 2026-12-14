/* campus-rankvote.js: 🗂️ 동아리 연합 순위 투표 개표. 목요일 18~21시, 학생회관(N12) 건물 카드에서 주마다 한 번.
   - 동아리 연합회가 정할 것 둘(다음 MT 장소, 축제 부스 메뉴)을 순위 투표로 정했다. 표마다 1순위부터 4순위까지.
     개표는 라운드마다: 남은 후보 가운데 1순위 표가 절반을 넘는 후보가 있으면 당선, 없으면 1순위 표가 가장 적은 후보를 떨어뜨리고
     그 표는 다음 순위(남은 후보 중)로 넘어간다. 플레이어가 라운드마다 "누가 당선" 또는 "누가 탈락"을 직접 고른다.
   - make는 1순위가 가장 많은 후보와 최종 당선자가 다른 판만, 라운드마다 꼴찌가 하나뿐인 판만 낸다.
   - 실수 없으면 별 둘, 한 번이면 하나(개표 둘, 별 넷까지). 틀리면 선관위원이 바로잡아 준다.
   - 친구(우정 1단계)와 오면 개표마다 한 번, 지금 라운드의 1순위 표 수를 세어 준다(why rankVote, 우정 +2, 별 넷이면 +3).
   이벤트 rankVote {stars, friend, first}
   API: KRPG.rankVote = {open(), start(friend), act(kind, opt), hint(), cur(), tally, step, plurality, run, make, state}  저장 "kaist.rankvote.v1"  끄기 ?rankvote=0, 시험 ?rankvoteany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]rankvote=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.rankvote.v1", ANY = /[?&]rankvoteany=1\b/.test(location.search), CODE = "N12";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const TOPICS = [
    { n: ["다음 MT 장소", "Next retreat spot"], o: [["🏖️", "바다", "Beach"], ["⛰️", "산", "Mountains"], ["🏞️", "계곡", "Valley"], ["🏙️", "도시", "City"]] },
    { n: ["축제 부스 메뉴", "Festival booth menu"], o: [["🌭", "핫도그", "Corn dogs"], ["🍢", "어묵", "Fish cakes"], ["🧇", "와플", "Waffles"], ["🍧", "빙수", "Shaved ice"]] }
  ];
  // groups: [[count, [순위 배열]]], out: 탈락한 후보 집합(배열)
  function tally(groups, out) { const t = [0, 0, 0, 0]; for (const [c, r] of groups) { const top = r.find(x => !out.includes(x)); if (top != null) t[top] += c; } return t; }
  // 지금 라운드의 바른 처리: {kind: "win"|"cut", opt}
  function step(groups, out) {
    const t = tally(groups, out), tot = t.reduce((a, b) => a + b, 0), live = [0, 1, 2, 3].filter(i => !out.includes(i));
    const w = live.find(i => t[i] * 2 > tot); if (w != null) return { kind: "win", opt: w, t };
    const lo = Math.min(...live.map(i => t[i])), lows = live.filter(i => t[i] === lo);
    return { kind: "cut", opt: lows.length === 1 ? lows[0] : null, t };
  }
  function run(groups) { const out = [], seq = []; for (let k = 0; k < 4; k++) { const s = step(groups, out); seq.push(s); if (s.kind === "win" || s.opt == null) return { seq, winner: s.kind === "win" ? s.opt : null }; out.push(s.opt); } return { seq, winner: null }; }
  const plurality = groups => { const t = tally(groups, []); return t.indexOf(Math.max(...t)); };
  function make(seed) {
    let v = mix("rv" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const perms = []; (function p(a, r) { if (!a.length) return perms.push(r); a.forEach((x, i) => p(a.filter((_, j) => j !== i), [...r, x])); })([0, 1, 2, 3], []);
    const out = [];
    for (let t = 0; t < 2000 && out.length < 2; t++) {
      const k = 5 + R(3), groups = [], used = new Set();
      while (groups.length < k) { const i = R(24); if (used.has(i)) continue; used.add(i); groups.push([1 + R(6), perms[i]]); }
      const tot = groups.reduce((a, g) => a + g[0], 0); if (tot < 15 || tot > 29) continue;
      const r = run(groups); if (r.winner == null || r.seq.length < 3) continue;
      const pl = plurality(groups), t0 = tally(groups, []); if (t0.filter(x => x === t0[pl]).length > 1 || pl === r.winner) continue;
      out.push({ topic: out.length, groups });
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 19, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 18 && h() < 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const cs = make(wk()); if (!cs) return null;
      S.cur = { cs, i: 0, out: [], miss: 0, stars: 0, friend, hinted: false, shown: null };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const C = () => S.cur.cs[S.cur.i];
    function act(kind, opt) {
      const c = S.cur; if (!c || (kind !== "win" && kind !== "cut") || !(opt >= 0 && opt < 4) || c.out.includes(opt)) return null;
      const s = step(C().groups, c.out), ok = s.kind === kind && s.opt === opt; if (!ok) c.miss++;
      c.shown = null;
      if (s.kind === "cut") { c.out.push(s.opt); K.clock?.advance?.(10); save(); return { ok, right: s, done: false }; }
      // 당선 확정
      const st = c.miss === 0 ? 2 : c.miss === 1 ? 1 : 0; c.stars += st;
      const res = { ok, right: s, done: true, stars: st, plural: plurality(C().groups) };
      c.i++; c.out = []; c.miss = 0; c.hinted = false; K.clock?.advance?.(30);
      if (c.i >= c.cs.length) { res.end = finish(); return res; }
      save(); return res;
    }
    function hint() { const c = S.cur; if (!c || !c.friend || c.hinted) return null; c.hinted = true; c.shown = tally(C().groups, c.out); save(); return c.shown; }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars;
      S.last = { day: d(), stars: c.stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === 4 ? 3 : 2, "rankVote");
      K.rpg?.addXP?.(25 + c.stars * 8, L("순위 투표 개표", "Ranked-vote count"));
      K.emit("rankVote", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "rankvote"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🗂️ 동아리 연합 순위 투표 개표", "🗂️ Club council ranked-vote count")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const cs = C(), tp = TOPICS[cs.topic], tot = cs.groups.reduce((a, g) => a + g[0], 0);
        parts.push(el("p", "sub", L(`개표 ${c.i + 1}/2: ${T(tp.n)}. 표 ${tot}장, 라운드 ${c.out.length + 1}. 별 ${c.stars}개`, `Count ${c.i + 1}/2: ${T(tp.n)}. ${tot} ballots, round ${c.out.length + 1}. ${c.stars} stars`)));
        parts.push(el("p", "letter", L("남은 후보 중 1순위 표가 절반을 넘으면 당선, 아니면 1순위 표가 가장 적은 후보가 탈락해요. 탈락한 후보의 표는 다음 순위로 넘어가요.", "If a remaining option has over half the first choices, it wins. Otherwise the one with the fewest first choices is cut, and its ballots pass to their next choice.")));
        const box = el("div", "letter");
        cs.groups.forEach(([n, r]) => {
          const row = el("div"); row.append(el("b", null, `×${n} `));
          r.forEach((x, k) => { const s = el("span", null, tp.o[x][0]); if (c.out.includes(x)) { s.style.opacity = "0.25"; s.style.textDecoration = "line-through"; } row.append(s); if (k < 3) row.append(el("span", "sub", " > ")); });
          box.append(row);
        });
        parts.push(box);
        if (c.shown) parts.push(el("p", "sub", L("1순위 표: ", "First choices: ") + [0, 1, 2, 3].filter(i => !c.out.includes(i)).map(i => `${tp.o[i][0]} ${c.shown[i]}`).join(", ")));
        const tpi = cs.topic, ON = i => `${TOPICS[tpi].o[i][0]} ${L(TOPICS[tpi].o[i][1], TOPICS[tpi].o[i][2])}`;
        const doAct = (kind, i) => {
          const z = act(kind, i); if (!z) return; const rt = z.right;
          note = z.ok ? L("맞아요.", "Correct.") : L(`선관위원: "아니에요, ${ON(rt.opt)} ${rt.kind === "win" ? "당선" : "탈락"}이에요."`, `Election officer: "No, ${ON(rt.opt)} is ${rt.kind === "win" ? "the winner" : "cut"}."`);
          if (z.done) note += " " + L(`당선은 ${ON(rt.opt)}. 1순위만 셌다면 ${ON(z.plural)}였을 거예요.`, `${ON(rt.opt)} wins. Counting first choices alone would have picked ${ON(z.plural)}.`);
          if (z.end) note += " " + L(`개표 끝. 별 ${z.end.stars}개.`, `Counting done. ${z.end.stars} stars.`);
          open();
        };
        const rw = el("div", "row"), rc = el("div", "row");
        [0, 1, 2, 3].filter(i => !c.out.includes(i)).forEach(i => {
          const w = btn(L(`🏆 ${ON(i)} 당선`, `🏆 ${ON(i)} wins`), () => doAct("win", i)); w.dataset.win = i; rw.append(w);
          const x = btn(L(`✂️ ${ON(i)} 탈락`, `✂️ Cut ${ON(i)}`), () => doAct("cut", i)); x.dataset.cut = i; rc.append(x);
        });
        parts.push(rw, rc);
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 세어 달라기`, `🙋 Ask ${nm(c.friend)} to count`), () => { if (hint()) note = L(`${nm(c.friend)}: "1순위만 세어 봤어. 한 번뿐이야."`, `${nm(c.friend)}: "I counted the first choices. Just this once."`); open(); }); hb.dataset.go = "hint"; parts.push(hb); }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}번 개표, 별 ${S.stars}개`, `${S.n} counts, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 18~21시, 학생회관에서 동아리 연합회 순위 투표를 개표해요.", "Thursdays 18:00-21:00, the club council counts ranked votes at the student center."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 개표는 끝났어요. 결과 공고가 게시판에 붙었다.", "This week's count is done. The results are on the board."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("개표는 18~21시예요.", "Counting runs 18:00-21:00."))); return frame(parts); }
      parts.push(el("p", null, L("선관위원: \"1순위만 세면 쉽지만, 그러면 다수가 싫어하는 쪽이 뽑히기도 해요. 그래서 라운드마다 꼴찌를 떨어뜨리며 표를 넘겨요.\"", "Election officer: \"Counting only first choices is easy, but it can pick something most people dislike. So each round we cut the last place and pass its ballots on.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🗂️ 개표 시작", "🗂️ Start counting"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#rankvote-card")?.remove();
      const box = el("div", "fact"); box.id = "rankvote-card";
      const b = btn(L("🗂️ 순위 투표 개표", "🗂️ Ranked-vote count"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🗂️", color: "#c4b5fd", t: L("순위 투표 개표 중", "Counting ranked votes"), m: L(`개표 ${S.cur.i + 1}/2`, `Count ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 21) return null;
      return { ic: "🗂️", color: "#c4b5fd", t: L("동아리 연합 순위 투표 개표", "Club council ranked-vote count"), m: L("목 18~21시, N12", "Thu 18:00-21:00, N12"), go: open, later: h() < 16 };
    });
    K.rankVote = { open, start, act, hint, cur, tally, step, plurality, run, make, get state() { return S; } };
  });
})();
