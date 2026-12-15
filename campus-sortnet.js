/* campus-sortnet.js: ⏬ IT융합 빌딩(N1) 정렬 회로 기판 꽂기 알바. 금요일 10~13시, 주마다 한 번, 건물 카드.
   - 신호선 n개에 비교 칩을 차례로 꽂는다. 칩은 두 선을 이어 작은 값을 위쪽 선으로 보낸다(정렬망, sorting network).
   - 몇몇 선 묶음은 이미 정렬되어 들어온다(묶음 표시). 어떤 입력이 와도 위에서 아래로 작은 값부터 나오게 칩을 가장 적게 꽂는다.
   - 판 둘(선 4~5개, 선 5~6개). 0과 1만으로 된 입력을 다 넣어 보아 확인한다(0-1 원리). 가장 적은 칩 수는 너비 우선 탐색으로 구한다.
   - "이웃한 선끼리 차례로 끌어올리기"(삽입 정렬 망, naive)는 칩이 더 드는 판만 낸다.
   - 선 두 개를 차례로 누르면 칩 하나. 확인에서 틀리거나 칩이 예산보다 많으면 틀린 한 번. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 적은 답의 앞 절반을 꽂아 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 sortNet {stars, friend, first, pay}
   API: KRPG.sortNet = {open(), start(friend), wire(i), undo(), check(), reset(), hint(), cur(), run, sortsAll, best, naive, make, state}
   저장 "kaist.sortnet.v1"  끄기 ?sortnet=0, 시험 ?sortnetany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sortnet=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.sortnet.v1", ANY = /[?&]sortnetany=1\b/.test(location.search), CODE = "N1";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 0-1 입력 집합(비트마스크 배열 대신 2^n 칸 bool). 입력 v의 비트 i = 줄 i 값
  const sorted = (n, v) => { for (let i = 0; i + 1 < n; i++) if ((v >> i & 1) > (v >> (i + 1) & 1)) return false; return true; };
  // 묶음 groups [[a,b],..]: 줄 a..b는 이미 작은 것이 위(번호 작은 줄)로 정렬되어 들어옴
  function inputs(n, groups) { const o = []; for (let v = 0; v < 1 << n; v++) if (groups.every(([a, b]) => { for (let i = a; i < b; i++) if ((v >> i & 1) > (v >> (i + 1) & 1)) return false; return true; })) o.push(v); return o; }
  // 비교기 (i<j): 작은 값을 i로. 0-1에선 v_i=1, v_j=0 이면 바꿈
  const apply = (v, i, j) => ((v >> i & 1) && !(v >> j & 1)) ? v ^ (1 << i) ^ (1 << j) : v;
  function run(n, groups, net) { let s = new Set(inputs(n, groups)); for (const [i, j] of net) s = new Set([...s].map(v => apply(v, i, j))); return [...s]; }
  const sortsAll = (n, groups, net) => run(n, groups, net).every(v => sorted(n, v));
  const PAIRS = n => { const o = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) o.push([i, j]); return o; };
  // 가장 적은 비교기 수(너비 우선, 상태 = 남은 입력 집합)
  function best(n, groups, cap = 12) {
    const key = s => s.slice().sort((a, b) => a - b).join(","), P = PAIRS(n);
    let layer = new Map([[key(inputs(n, groups)), [inputs(n, groups), []]]]), seen = new Set(layer.keys());
    for (let d = 0; d <= cap; d++) {
      for (const [, [s, net]] of layer) if (s.every(v => sorted(n, v))) return { k: d, net };
      const nx = new Map();
      for (const [, [s, net]] of layer) for (const [i, j] of P) { const t = [...new Set(s.map(v => apply(v, i, j)))], k = key(t); if (!seen.has(k)) { seen.add(k); nx.set(k, [t, net.concat([[i, j]])]); } }
      layer = nx; if (layer.size > 400000) return null;
    }
    return null;
  }
  // 쉬운 길: 삽입 정렬 망(줄 j를 위로 끌어올림), 아무것도 안 바꾸는 비교기는 뺌
  function naive(n, groups) {
    let s = inputs(n, groups); const net = [];
    for (let j = 1; j < n; j++) for (let i = j - 1; i >= 0; i--) { const t = [...new Set(s.map(v => apply(v, i, i + 1)))]; if (s.some(v => apply(v, i, i + 1) !== v)) { net.push([i, i + 1]); s = t; } }
    return net;
  }
  function make(seed) {
    let v = mix("sn1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (ns, lo) => {
      for (let t = 0; t < 300; t++) {
        const n = ns[R(ns.length)], groups = []; let a = 0;
        while (a < n) { const len = 1 + R(3), b = Math.min(n - 1, a + len - 1); if (b > a) groups.push([a, b]); a = b + 1; }
        const B = best(n, groups); if (!B || B.k < lo || B.k > 9) continue;
        if (naive(n, groups).length <= B.k) continue;
        return { n, groups, k: B.k, net: B.net };
      }
      return null;
    };
    const p = one([4, 5], 4), q = one([5, 6], 5);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, net: [], sel: -1, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 선 누르기: 첫 선 고르고, 둘째 선에서 칩 하나(같은 선 다시 누르면 취소)
    function wire(i) {
      const c = S.cur; i = +i; if (!c) return null; const P = c.ps[c.i]; if (!(i >= 0 && i < P.n)) return null;
      if (c.sel < 0) { c.sel = i; save(); return { sel: i }; }
      if (c.sel === i) { c.sel = -1; save(); return { sel: -1 }; }
      const a = Math.min(c.sel, i), b = Math.max(c.sel, i); c.net.push([a, b]); c.sel = -1; save(); return { chip: [a, b] };
    }
    function undo() { const c = S.cur; if (!c || !c.net.length) return false; c.net.pop(); c.sel = -1; save(); return true; }
    const left = c => { const P = c.ps[c.i]; return run(P.n, P.groups, c.net).filter(v => !sorted(P.n, v)).length; };
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.net.length) return { blank: true };
      const bad = left(c), over = c.net.length > P.k;
      if (bad || over) { c.miss++; save(); return { wrong: true, bad, over, miss: c.miss }; }
      const sc = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: sc };
      c.stars += sc; c.i++; c.miss = 0; c.net = []; c.sel = -1;
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("정렬 회로 알바", "Sorting circuit shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "sortNet");
      K.rpg?.addXP?.(20 + stars * 12, L("정렬 회로 꽂기", "Sorting circuit build"));
      K.emit("sortNet", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.net = []; c.sel = -1; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const m = Math.ceil(P.k / 2); c.net = P.net.slice(0, m).map(x => x.slice()); c.sel = -1; c.hinted = c.i; save(); return { m };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sortnet"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("⏬ IT융합 빌딩 회로 실습실", "⏬ N1 circuit lab")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, W = 300, H = 30 + n * 40, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${H}`); sv.setAttribute("width", W); sv.setAttribute("height", H); sv.style.cssText = "display:block;margin:6px auto;background:#052e16;border-radius:10px";
      const add = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); sv.append(e); return e; };
      const y = i => 30 + i * 40, x0 = 56, step = Math.min(26, (W - x0 - 16) / Math.max(1, c.net.length));
      P.groups.forEach(([a, b]) => { add("rect", { x: 4, y: y(a) - 14, width: 20, height: y(b) - y(a) + 28, rx: 6, fill: "#facc15", opacity: 0.35 }); });
      for (let i = 0; i < n; i++) {
        add("line", { x1: 28, y1: y(i), x2: W - 8, y2: y(i), stroke: "#86efac", "stroke-width": 2 });
        const g = add("g", { "data-wire": i, style: "cursor:pointer" }); g.addEventListener("click", () => { wire(i); open(); });
        const ci = document.createElementNS(NS, "circle"); ci.setAttribute("cx", 40); ci.setAttribute("cy", y(i)); ci.setAttribute("r", 13); ci.setAttribute("fill", c.sel === i ? "#f472b6" : "#166534"); ci.setAttribute("stroke", "#bbf7d0"); g.append(ci);
        const tx = document.createElementNS(NS, "text"); tx.setAttribute("x", 40); tx.setAttribute("y", y(i) + 5); tx.setAttribute("text-anchor", "middle"); tx.setAttribute("fill", "#f0fdf4"); tx.setAttribute("font-size", 14); tx.textContent = i + 1; g.append(tx);
      }
      c.net.forEach(([a, b], k) => { const x = x0 + 10 + k * step; add("line", { x1: x, y1: y(a), x2: x, y2: y(b), stroke: "#fbbf24", "stroke-width": 3 }); add("circle", { cx: x, cy: y(a), r: 5, fill: "#fbbf24" }); add("circle", { cx: x, cy: y(b), r: 5, fill: "#fbbf24" }); });
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 기판까지 시험기에 꽂자 모든 입력이 작은 값부터 줄지어 나온다. 조교님: "칩 하나 안 남기고 딱 맞췄네요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `The last board goes into the tester and every input comes out smallest first. TA: "Not a single chip to spare." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 기판은 통과. 선이 더 많은 기판이 온다.", "This board passes. A board with more lines comes next.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], bad = left(c), tot = inputs(P.n, P.groups).length;
        parts.push(el("p", "letter", L(`기판 ${c.i + 1}/2, 선 ${P.n}개, 칩 예산 ${P.k}개. 선 두 개를 차례로 누르면 비교 칩 하나가 꽂혀요. 칩은 작은 값을 위쪽 선으로 보내요. 노란 띠로 묶인 선들은 이미 정렬되어 들어와요. 틀린 확인 ${c.miss}번.`, `Board ${c.i + 1}/2, ${P.n} lines, budget ${P.k} chips. Tap two lines in turn to plug in a compare chip, which sends the smaller value to the upper line. Lines in a yellow band arrive already sorted. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        parts.push(el("p", "sub", L(`꽂은 칩 ${c.net.length}개. 시험 입력 ${tot}가지 가운데 아직 안 맞는 것 ${bad}가지.`, `${c.net.length} chips in. Of ${tot} test inputs, ${bad} still come out wrong.`)));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 시험기에 꽂기", "✅ Run the tester"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 꽂은 칩이 없어요.", "No chips in yet."); else if (z?.bad) note = L(`조교님: "${z.bad}가지 입력이 순서가 틀리게 나와요."`, `TA: "${z.bad} inputs still come out in the wrong order."`); else if (z) note = L("조교님: \"정렬은 되는데 칩이 예산보다 많아요. 더 줄일 수 있어요.\"", "TA: \"It sorts, but you're over the chip budget. It can be done with fewer.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const ub = btn(L("↩️ 칩 하나 빼기", "↩️ Pull one chip"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 앞 칩 ${z.m}개는 내가 꽂았어. "이웃한 선만 잇지 말고 멀리 떨어진 선도 이어 봐. 이미 정렬된 묶음끼리는 합치기만 하면 돼."`, `${nm(c.friend)}: I plugged in the first ${z.m} chips. "Don't only join neighboring lines; try far ones too. Already-sorted bands just need merging."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 10~13시, IT융합 빌딩 회로 실습실에서 정렬 회로 기판 꽂을 알바를 구해요.", "Fridays 10:00-13:00, the N1 circuit lab hires help building sorting boards."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 기판은 다 꽂았어요. 시험기 초록 불만 켜져 있다.", "This week's boards are done. Only the tester's green light is on."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("기판 꽂기는 10~13시예요.", "Board building runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("조교님: \"실습용 정렬 회로예요. 비교 칩이 비싸서 예산이 빠듯해요. 어떤 값이 들어와도 위 선부터 작은 값이 나오게, 칩은 최대한 적게 꽂아 주세요.\"", "TA: \"These are sorting circuits for the lab class. Compare chips are pricey, so the budget is tight. Whatever comes in, the smallest value should come out on top, with as few chips as possible.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("⏬ 기판 받기", "⏬ Take the boards"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#sortnet-card")?.remove();
      const box = el("div", "fact"); box.id = "sortnet-card";
      const b = btn(L("⏬ 정렬 회로 알바", "⏬ Sorting circuit shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "⏬", color: "#15803d", t: L("정렬 회로 꽂는 중", "Building sorting circuits"), m: L(`기판 ${S.cur.i + 1}/2`, `Board ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "⏬", color: "#15803d", t: L("정렬 회로 알바", "Sorting circuit shift"), m: L("금 10~13시, IT융합 빌딩(N1)", "Fri 10:00-13:00, N1"), go: open, later: h() < 8 };
    });
    K.sortNet = { open, start, wire, undo, check, reset, hint, cur, run, sortsAll, best, naive, make, get state() { return S; } };
  });
})();
