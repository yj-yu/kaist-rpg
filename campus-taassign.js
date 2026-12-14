/* campus-taassign.js: 🗃️ 산업경영학동(E2) 조교 배정 알바. 월요일 13~16시, 주마다 한 번, 건물 카드.
   - 학과 사무실에서 조교들을 과목에 하나씩 배정한다(조교 한 명에 과목 하나, 과목 하나에 조교 한 명).
   - 표의 숫자는 그 조교가 그 과목을 맡을 때 드는 준비 시간. 합이 가장 적은 배정(전수 탐색)에 닿아야 통과.
   - "표에서 제일 작은 칸부터"나 "조교 차례로 제일 싼 과목"으로는 최소에 못 닿는 판만 낸다.
   - 판 둘(5명, 6명). 칸을 누르면 그 조교를 그 과목에 배정한다(같은 줄, 같은 칸의 예전 배정은 풀림). 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 내 배정에 가장 가까운 최소 배정과 다른 조교 하나를 고쳐 준다(why taAssign, 우정 +2, 별 둘 +3).
   이벤트 taAssign {stars, friend, first, pay}
   API: KRPG.taAssign = {open(), start(friend), tap(r, c), check(), reset(), hint(), cur(), cost, best, greedyCell, greedyRow, make, state}
   저장 "kaist.taassign.v1"  끄기 ?taassign=0, 시험 ?taassignany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]taassign=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.taassign.v1", ANY = /[?&]taassignany=1\b/.test(location.search), CODE = "E2";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const COURSES = [["확률", "Prob"], ["최적화", "Optim"], ["통계", "Stats"], ["회계", "Acct"], ["물류", "Logist"], ["코딩", "Code"]];

  const cost = (M, a) => a.reduce((s, c, r) => s + (c >= 0 ? M[r][c] : 0), 0);
  // pref가 있으면 합이 최소인 배정 중 pref와 같은 줄이 가장 많은 것
  function best(M, pref) {
    const n = M.length, used = Array(n).fill(false), cur = []; let bc = Infinity, bs = -1, ba = null;
    const rec = (r, s, same) => {
      if (s > bc) return;
      if (r === n) { if (s < bc || same > bs) { bc = s; bs = same; ba = cur.slice(); } return; }
      for (let c = 0; c < n; c++) if (!used[c]) { used[c] = true; cur.push(c); rec(r + 1, s + M[r][c], same + (pref && pref[r] === c ? 1 : 0)); cur.pop(); used[c] = false; }
    };
    rec(0, 0, 0); return { c: bc, a: ba };
  }
  function greedyCell(M) {
    const n = M.length, a = Array(n).fill(-1), cu = Array(n).fill(false), cells = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) cells.push([M[r][c], r, c]);
    cells.sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]);
    for (const [, r, c] of cells) if (a[r] < 0 && !cu[c]) { a[r] = c; cu[c] = true; }
    return cost(M, a);
  }
  function greedyRow(M) { const n = M.length, cu = Array(n).fill(false), a = []; for (let r = 0; r < n; r++) { let bc = -1; for (let c = 0; c < n; c++) if (!cu[c] && (bc < 0 || M[r][c] < M[r][bc])) bc = c; a.push(bc); cu[bc] = true; } return cost(M, a); }
  function make(seed) {
    let v = mix("ta" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = n => {
      for (let t = 0; t < 3000; t++) {
        const M = Array.from({ length: n }, () => Array.from({ length: n }, () => 1 + R(9))), b = best(M);
        if (greedyCell(M) <= b.c || greedyRow(M) <= b.c) continue;
        const cs = COURSES.map((_, i) => i); for (let i = cs.length - 1; i > 0; i--) { const j = R(i + 1); [cs[i], cs[j]] = [cs[j], cs[i]]; }
        return { M, best: b.c, names: cs.slice(0, n) };
      }
      return null;
    };
    const p = one(5), q = one(6);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 16);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.a = Array(c.ps[c.i].M.length).fill(-1); };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(r, col) {
      const c = S.cur; r = +r; col = +col; if (!c) return null; const n = c.a.length; if (!(r >= 0 && r < n && col >= 0 && col < n)) return null;
      if (c.a[r] === col) c.a[r] = -1; else { for (let k = 0; k < n; k++) if (c.a[k] === col) c.a[k] = -1; c.a[r] = col; }
      save(); return c.a[r];
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = c.a.filter(x => x < 0).length, s = cost(P.M, c.a);
      if (left || s > P.best) { c.miss++; save(); return { left, s, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("조교 배정 알바", "TA assignment shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "taAssign");
      K.rpg?.addXP?.(20 + stars * 12, L("조교 배정", "TA assignment"));
      K.emit("taAssign", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], b = best(P.M, c.a).a;
      const r = c.a.findIndex((x, k) => x !== b[k]); if (r < 0) return null;
      tap(r, b[r]); c.hinted = c.i; save(); return { r, c: b[r] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "taassign"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🗃️ 조교 배정표", "🗃️ TA assignment sheet")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`배정표가 게시판에 붙었어요. 학과 선생님이 "올 학기 조교들 덜 괴롭겠네" 한다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The sheet goes up on the board. The department staff says, "The TAs will suffer less this term." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 학기 배정은 끝났어요. 다음 표.", "This sheet is done. Next one.");
    const why = z => z.left ? L(`아직 과목이 없는 조교가 ${z.left}명이에요.`, `${z.left} TAs have no course yet.`) : L(`준비 시간 합이 ${z.s}시간이에요. ${z.best}시간까지 줄일 수 있어요.`, `Total prep is ${z.s} hours. It can go down to ${z.best}.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.M.length, s = cost(P.M, c.a);
        parts.push(el("p", "letter", L(`배정표 ${c.i + 1}/2. 줄은 조교, 칸은 과목, 숫자는 준비 시간. 칸을 누르면 그 조교를 그 과목에 배정해요. 조교마다 한 과목, 과목마다 한 조교. 지금 ${s}시간, 최소 ${P.best}시간. 틀린 점검 ${c.miss}번.`, `Sheet ${c.i + 1}/2. Rows are TAs, columns are courses, numbers are prep hours. Tap a cell to assign that TA to that course. One course per TA, one TA per course. Now ${s}, minimum ${P.best}. Wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:auto repeat(${n},1fr);gap:3px;max-width:${n * 48 + 40}px;margin:6px auto;font-size:12px`;
        g.append(el("div"));
        P.names.forEach(k => { const t = el("div", null, L(COURSES[k][0], COURSES[k][1])); t.style.cssText = "text-align:center;color:#cbd5e1"; g.append(t); });
        const taken = new Set(c.a.filter(x => x >= 0));
        for (let r = 0; r < n; r++) {
          const lab = el("div", null, L(`조교${r + 1}`, `TA${r + 1}`)); lab.style.cssText = "color:#cbd5e1;align-self:center;white-space:nowrap"; g.append(lab);
          for (let col = 0; col < n; col++) {
            const on = c.a[r] === col, dim = !on && (c.a[r] >= 0 || taken.has(col));
            const b = el("button", null, String(P.M[r][col])); b.type = "button"; b.dataset.r = r; b.dataset.c = col;
            b.style.cssText = `aspect-ratio:1;padding:0;font-size:16px;font-weight:700;border-radius:6px;border:2px solid ${on ? "#facc15" : "#334155"};background:${on ? "#a16207" : "#1e293b"};color:#fff;opacity:${dim ? 0.45 : 1}`;
            b.onclick = () => { tap(r, col); open(); };
            g.append(b);
          }
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 풀기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 조교${z.r + 1}의 과목을 바꿨어요. "제일 싼 칸부터 잡으면 남은 조교가 비싼 과목을 떠안아."`, `${nm(c.friend)} changes TA${z.r + 1}'s course. "Grab the cheapest cells first and the last TA is stuck with an expensive one."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 13~16시, 산업경영학동 학과 사무실에서 조교 배정표를 짤 학생을 찾아요.", "Mondays 13:00-16:00, the industrial engineering office needs students to build the TA assignment sheet."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 배정은 끝났어요. 조교들이 단톡방에서 안도한다.", "This week's sheet is done. The TAs sigh with relief in the group chat."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("배정표 짜기는 13~16시예요.", "Sheet planning runs 13:00-16:00."))); return frame(parts); }
      parts.push(el("p", null, L("학과 선생님: \"조교마다 과목 하나씩. 표에 적힌 건 각자 그 과목 맡으면 드는 준비 시간이야. 다 합쳐서 제일 적게 나오게 짜 줘.\"", "Department staff: \"One course per TA. The table shows how many prep hours each TA needs for each course. Make the total as small as possible.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🗃️ 배정표 받기", "🗃️ Take the sheets"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#taassign-card")?.remove();
      const box = el("div", "fact"); box.id = "taassign-card";
      const b = btn(L("🗃️ 조교 배정 알바", "🗃️ TA assignment shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🗃️", color: "#facc15", t: L("조교 배정 중", "Assigning TAs"), m: L(`배정표 ${S.cur.i + 1}/2`, `Sheet ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 16) return null;
      return { ic: "🗃️", color: "#facc15", t: L("조교 배정 알바", "TA assignment shift"), m: L("월 13~16시, 산업경영학동(E2)", "Mon 13:00-16:00, E2"), go: open, later: h() < 11 };
    });
    K.taAssign = { open, start, tap, check, reset, hint, cur, cost, best, greedyCell, greedyRow, make, get state() { return S; } };
  });
})();
