/* campus-targetnum.js: 🔟 진리관(N18) 기숙사 보드게임 밤 숫자 카드 진행 알바. 금요일 19~22시, 주마다 한 번, 건물 카드.
   - 숫자 카드 둘을 골라 +, -, ×, ÷ 로 합쳐 새 카드 하나를 만든다(빼기는 양수, 나누기는 나누어떨어질 때만). 목표 수 카드가 나오면 성공. 카드를 다 쓸 필요는 없다.
   - 판 둘(카드 넷으로 두 자리 목표, 카드 다섯(큰 수 하나)으로 세 자리 목표). 가장 적은 연산이 셋 이상인 판만(깊이 우선 탐색, 같은 카드 묶음은 한 번만).
   - 되돌리기와 처음부터가 있다. 목표가 안 나왔는데 확인하면 틀림. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 지금 카드에서 목표로 가는 한 수를 둔다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 targetNum {stars, friend, first, pay}
   API: KRPG.targetNum = {open(), start(friend), pickNum(i), pickOp(o), undo(), check(), reset(), hint(), cur(), apply, reach, make, state}
   저장 "kaist.targetnum.v1"  끄기 ?targetnum=0, 시험 ?targetnumany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]targetnum=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.targetnum.v1", ANY = /[?&]targetnumany=1\b/.test(location.search), CODE = "N18";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 숫자 카드로 목표 수 만들기: 카드 둘을 골라 +, -, ×, ÷ 로 합쳐 새 카드 하나(빼기는 양수, 나누기는 나누어떨어질 때만). 카드는 한 번씩만.
  const OPS = ["+", "-", "×", "÷"];
  function apply(a, op, b) { if (op === 0) return a + b; if (op === 1) return a > b ? a - b : null; if (op === 2) return a * b; if (op === 3) return b > 1 && a % b === 0 ? a / b : null; return null; }
  // 가장 적은 연산 수로 목표에 닿는 길: [[a, op, b, r], ...] 또는 null
  function reach(nums, target) {
    let best = null; const memo = new Set();
    const go = (ns, path) => {
      if (ns.includes(target)) { if (!best || path.length < best.length) best = path.slice(); return; }
      if (ns.length < 2 || (best && path.length + 1 >= best.length)) return;
      const key = ns.slice().sort((a, b) => a - b).join(",") + "|" + path.length; if (memo.has(key)) return; memo.add(key);
      for (let i = 0; i < ns.length; i++) for (let j = 0; j < ns.length; j++) {
        if (i === j) continue;
        for (let op = 0; op < 4; op++) {
          if ((op === 0 || op === 2) && i > j) continue;
          const r = apply(ns[i], op, ns[j]); if (r == null || r > 100000) continue;
          const rest = ns.filter((_, k) => k !== i && k !== j); rest.push(r);
          path.push([ns[i], op, ns[j], r]); go(rest, path); path.pop();
        }
      }
    };
    go(nums.slice(), []); return best;
  }
  function make(seed) {
    let s0 = mix("tn1" + seed); const R = q => { s0 = Math.imul(s0 ^ (s0 >>> 15), 2246822507) >>> 0; s0 = (s0 ^ (s0 >>> 13)) >>> 0; return s0 % q; };
    const one = (k, big, lo, hi) => {
      for (let t = 0; t < 400; t++) {
        const nums = []; for (let i = 0; i < k - (big ? 1 : 0); i++) nums.push(1 + R(10));
        if (big) nums.push([25, 50, 75, 100][R(4)]);
        const target = lo + R(hi - lo + 1); if (nums.includes(target)) continue;
        const p = reach(nums, target); if (!p || p.length < 3) continue;
        return { nums, target, sol: p };
      }
      return null;
    };
    const p = one(4, false, 20, 99), q = one(5, true, 101, 499);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = (c, P) => { c.nums = P.nums.slice(); c.hist = []; c.a = -1; c.op = -1; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur, ps[0]);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 두 카드 합치기
    function combine(i, op, j) {
      const c = S.cur, r = apply(c.nums[i], op, c.nums[j]); if (r == null) return null;
      c.hist.push({ nums: c.nums.slice(), line: [c.nums[i], op, c.nums[j], r] });
      const rest = c.nums.filter((_, k) => k !== i && k !== j); rest.push(r); c.nums = rest; c.a = -1; c.op = -1; return r;
    }
    function pickNum(i) {
      const c = S.cur; i = +i; if (!c || !(i >= 0 && i < c.nums.length)) return null;
      if (c.a < 0 || c.op < 0) { c.a = c.a === i ? -1 : i; save(); return { a: c.a }; }
      if (i === c.a) { c.a = -1; c.op = -1; save(); return { a: -1 }; }
      const r = combine(c.a, c.op, i); if (r == null) { c.op = -1; save(); return { bad: true }; }
      save(); return { r };
    }
    function pickOp(o) { const c = S.cur; o = +o; if (!c || c.a < 0 || !(o >= 0 && o < 4)) return null; c.op = o; save(); return o; }
    function undo() { const c = S.cur; if (!c || !c.hist.length) return false; c.nums = c.hist.pop().nums; c.a = -1; c.op = -1; save(); return true; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.hist.length) return { blank: true };
      if (!c.nums.includes(P.target)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st, ops: c.hist.length };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c, c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("보드게임 밤 진행 알바", "Board game night shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "targetNum");
      K.rpg?.addXP?.(20 + stars * 12, L("숫자 카드 목표 수", "Number card target"));
      K.emit("targetNum", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c, c.ps[c.i]); save(); return true; }
    // 친구는 지금 카드에서 목표로 가는 가장 짧은 길의 첫 수를 둔다(막혔으면 처음 카드에서)
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let p = reach(c.nums, P.target); if (!p) { fresh(c, P); p = reach(c.nums, P.target); } if (!p || !p.length) return null;
      const [a, op, b] = p[0], i = c.nums.indexOf(a), j = c.nums.findIndex((v, k) => v === b && k !== i);
      combine(i, op, j); c.hinted = c.i; save(); return { line: p[0] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "targetnum"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔟 진리관 보드게임 밤", "🔟 Jinri hall board game night")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`마지막 목표 카드를 내려놓자 휴게실이 박수로 들썩인다. 층장: "다음 주에도 진행 부탁해요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `The last target card lands and the lounge erupts in applause. Floor lead: "Please run it again next week." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`목표 수가 나왔어요(${z.ops}번 계산). 다음 판은 카드가 하나 더.`, `Target made in ${z.ops} steps. Next round adds a card.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`판 ${c.i + 1}/2. 목표 🎯 ${P.target}. 카드 하나, 기호 하나, 카드 하나를 차례로 누르면 두 카드가 합쳐져요(빼기는 큰 수에서, 나누기는 나누어떨어질 때만). 카드를 다 안 써도 돼요. 목표 카드가 나오면 확인을 눌러요. 틀린 확인 ${c.miss}번.`, `Round ${c.i + 1}/2. Target 🎯 ${P.target}. Tap a card, an operator, then another card to merge them (subtract from the larger, divide only when exact). You don't have to use every card. Press check once the target appears. Wrong checks: ${c.miss}.`)));
        const box = el("div", "row"); box.style.cssText = "flex-wrap:wrap;gap:6px;justify-content:center";
        c.nums.forEach((v, i) => { const b = btn(String(v), () => { const z = pickNum(i); if (z?.bad) note = L("그 계산은 안 돼요. 빼기는 큰 수에서, 나누기는 나누어떨어질 때만.", "That one doesn't work. Subtract from the larger; divide only when exact."); open(); }); b.dataset.num = i; b.style.cssText = `color:#0f172a;font-size:22px;font-weight:800;min-width:58px;padding:10px 8px;border-radius:10px;background:${v === P.target ? "#86efac" : c.a === i ? "#fde047" : "#e2e8f0"}`; box.append(b); });
        parts.push(box);
        const ob = el("div", "row"); OPS.forEach((o, k) => { const b = btn((c.op === k ? "✅" : "") + o, () => { pickOp(k); open(); }); b.dataset.op = k; if (c.a < 0) b.style.opacity = "0.5"; ob.append(b); }); parts.push(ob);
        if (c.hist.length) parts.push(el("p", "sub", c.hist.map(h => `${h.line[0]} ${OPS[h.line[1]]} ${h.line[2]} = ${h.line[3]}`).join(", ")));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 목표 확인", "✅ Check target"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 카드를 하나도 안 합쳤어요.", "No cards merged yet."); else if (z) note = L(`아직 ${P.target} 카드가 없어요. 층장: "곱하기로 가까이 간 다음 작은 수로 맞춰 봐요."`, `No ${P.target} card yet. Floor lead: "Get close with a multiply, then fix it with the small cards."`); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const ub = btn(L("↩️ 되돌리기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 한 수는 내가 뒀어(${z.line[0]} ${OPS[z.line[1]]} ${z.line[2]}). "큰 수끼리 곱해 버리면 되돌아오기 어려워. 목표를 작은 카드로 나눠 보고 거꾸로 생각해."`, `${nm(c.friend)}: I made one move (${z.line[0]} ${OPS[z.line[1]]} ${z.line[2]}). "Multiplying the big cards right away is hard to undo. Try dividing the target by a small card and work backward."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 19~22시, 진리관 휴게실 보드게임 밤에서 숫자 카드 판을 진행할 사람을 구해요.", "Fridays 19:00-22:00, the Jinri hall lounge board game night hires someone to run the number card table."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 판은 다 진행했어요. 휴게실에 아직 계산하는 소리가 들린다.", "This week's rounds are done. People in the lounge are still calculating."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("보드게임 밤은 19~22시예요.", "Board game night runs 19:00-22:00."))); return frame(parts); }
      parts.push(el("p", null, L("층장: \"진행자가 먼저 시범을 보여야 사람들이 따라 해요. 카드 두 장씩 합쳐서 목표 수를 만들면 돼요. 몇 번 만에 만드는지도 다들 봐요.\"", "Floor lead: \"The host has to demo first so people join in. Merge two cards at a time until you make the target. Everyone watches how many steps you take.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🔟 카드 받기", "🔟 Take the cards"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#targetnum-card")?.remove();
      const box = el("div", "fact"); box.id = "targetnum-card";
      const b = btn(L("🔟 보드게임 밤 알바", "🔟 Board game night shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔟", color: "#0f766e", t: L("숫자 카드 판 진행 중", "Running the number cards"), m: L(`판 ${S.cur.i + 1}/2`, `Round ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 22) return null;
      return { ic: "🔟", color: "#0f766e", t: L("보드게임 밤 알바", "Board game night shift"), m: L("금 19~22시, 진리관(N18)", "Fri 19:00-22:00, N18"), go: open, later: h() < 17 };
    });
    K.targetNum = { open, start, pickNum, pickOp, undo, check, reset, hint, cur, apply, reach, make, get state() { return S; } };
  });
})();
