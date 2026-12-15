/* campus-duesbook.js: 🖊️ 신뢰관(N20) 기숙사 자치회 회비 장부 맞추기 알바. 화요일 19~22시, 주마다 한 번, 건물 카드.
   - 장부 칸마다 금액(천 원, 1~9). 두 번 적힌 칸을 지워서 가로줄(달) 합과 세로줄(항목) 합을 통장 내역에 맞춘다(Sumplete).
   - 판 둘(6x6, 7x7). 답이 하나뿐이고, 줄마다 큰 금액부터 남기는 쉬운 길로는 안 맞는 판만.
   - 칸을 누르면 지움, 남김 표시, 모름. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가로줄 하나를 맞춰 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 duesBook {stars, friend, first, pay}
   API: KRPG.duesBook = {open(), start(friend), tap(p), check(), reset(), hint(), cur(), sums, valid, solve, make, state}
   저장 "kaist.duesbook.v1"  끄기 ?duesbook=0, 시험 ?duesbookany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]duesbook=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.duesbook.v1", ANY = /[?&]duesbookany=1\b/.test(location.search), CODE = "N20";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // v[p] 숫자, keep[p] 1이면 남김. 가로줄 합 rs, 세로줄 합 cs(남긴 칸만 더함)
  function sums(n, v, keep) {
    const rs = new Array(n).fill(0), cs = new Array(n).fill(0);
    for (let p = 0; p < n * n; p++) if (keep[p]) { rs[(p / n) | 0] += v[p]; cs[p % n] += v[p]; }
    return { rs, cs };
  }
  function valid(P, keep) { const s = sums(P.n, P.v, keep); return s.rs.every((x, i) => x === P.rs[i]) && s.cs.every((x, i) => x === P.cs[i]); }
  function solve(P, lim = 2) {
    const n = P.n, v = P.v, cs = new Array(n).fill(0), rows = []; let cnt = 0, first = null;
    // 줄마다 합이 맞는 남김 무늬
    const pats = []; for (let y = 0; y < n; y++) { const o = []; for (let m = 0; m < 1 << n; m++) { let s = 0; for (let x = 0; x < n; x++) if (m >> x & 1) s += v[y * n + x]; if (s === P.rs[y]) o.push(m); } pats.push(o); }
    // 아래 줄들에서 열마다 더 얻을 수 있는 최대
    const rest = Array.from({ length: n + 1 }, () => new Array(n).fill(0));
    for (let y = n - 1; y >= 0; y--) for (let x = 0; x < n; x++) rest[y][x] = rest[y + 1][x] + v[y * n + x];
    const go = y => {
      if (cnt >= lim) return;
      if (y === n) { if (cs.every((s, x) => s === P.cs[x])) { cnt++; if (!first) { first = []; rows.forEach(m => { for (let x = 0; x < n; x++) first.push(m >> x & 1); }); } } return; }
      for (const m of pats[y]) {
        let ok = true;
        for (let x = 0; x < n; x++) { if (m >> x & 1) cs[x] += v[y * n + x]; }
        for (let x = 0; x < n && ok; x++) if (cs[x] > P.cs[x] || cs[x] + rest[y + 1][x] < P.cs[x]) ok = false;
        rows[y] = m; if (ok) go(y + 1);
        for (let x = 0; x < n; x++) { if (m >> x & 1) cs[x] -= v[y * n + x]; }
        if (cnt >= lim) return;
      }
    };
    go(0); return { cnt, first };
  }
  function make(seed) {
    let s0 = mix("su1" + seed); const R = q => { s0 = Math.imul(s0 ^ (s0 >>> 15), 2246822507) >>> 0; s0 = (s0 ^ (s0 >>> 13)) >>> 0; return s0 % q; };
    const one = n => {
      for (let t = 0; t < 4000; t++) {
        const N = n * n, v = [], keep = [];
        for (let p = 0; p < N; p++) { v.push(1 + R(9)); keep.push(R(100) < 58 ? 1 : 0); }
        let ok = true;
        for (let i = 0; i < n && ok; i++) { let a = 0, b = 0; for (let j = 0; j < n; j++) { a += keep[i * n + j]; b += keep[j * n + i]; } if (a < 2 || a > n - 1 || b < 2 || b > n - 1) ok = false; }
        if (!ok) continue;
        const { rs, cs } = sums(n, v, keep), P = { n, v, rs, cs };
        // 큰 수부터 남기는 쉬운 길로는 안 맞는 판만: 줄마다 큰 수부터 합을 채우면 어딘가 틀려야
        const greedy = []; for (let y = 0; y < n; y++) { const xs = [...Array(n).keys()].sort((a, b) => v[y * n + b] - v[y * n + a]); let s = 0; const row = new Array(n).fill(0); for (const x of xs) if (s + v[y * n + x] <= rs[y]) { s += v[y * n + x]; row[x] = 1; } greedy.push(...row); }
        if (valid(P, greedy)) continue;
        if (solve(P).cnt !== 1) continue;
        return { ...P, sol: keep };
      }
      return null;
    };
    const p = one(6), q = one(7);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    // 칸 값: 0 모름, 1 지움, 2 남김 표시
    const fresh = P => new Array(P.n * P.n).fill(0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n)) return null; c.g[p] = (c.g[p] + 1) % 3; save(); return c.g[p]; }
    const asKeep = g => g.map(v => v === 1 ? 0 : 1);
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.g.some(v => v === 1)) return { blank: true };
      if (!valid(P, asKeep(c.g))) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("자치회 장부 알바", "Dorm council ledger shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "duesBook");
      K.rpg?.addXP?.(20 + stars * 12, L("회비 장부 맞추기", "Balancing the dues book"));
      K.emit("duesBook", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    // 친구는 가장 많이 틀린 가로줄(달) 하나를 맞춰 준다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], n = P.n;
      let best = -1, bo = 0;
      for (let y = 0; y < n; y++) { let o = 0; for (let x = 0; x < n; x++) { const p = y * n + x; if (c.g[p] !== (P.sol[p] ? 2 : 1)) o++; } if (o > bo) { bo = o; best = y; } }
      if (best < 0) return null;
      for (let x = 0; x < n; x++) { const p = best * n + x; c.g[p] = P.sol[p] ? 2 : 1; }
      c.hinted = c.i; save(); return { row: best };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "duesbook"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🖊️ 신뢰관 자치회 회비 장부", "🖊️ Sinroe hall council dues book")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 6 ? 44 : 40, M = 6, E = 34, W = Z * n + M + E, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#fefce8;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const now = sums(n, P.v, asKeep(c.g));
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, v = c.g[p], X = M + x * Z, Y = M + y * Z;
        const g = add("g", { "data-sq": p, style: "cursor:pointer" }); g.addEventListener("click", () => { tap(p); open(); });
        add("rect", { x: X, y: Y, width: Z, height: Z, fill: v === 2 ? "#dcfce7" : "#ffffff", stroke: "#cbd5e1", "stroke-width": 1 }, g);
        if (v === 2) add("circle", { cx: X + Z / 2, cy: Y + Z / 2, r: Z * 0.36, fill: "none", stroke: "#16a34a", "stroke-width": 2 }, g);
        add("text", { x: X + Z / 2, y: Y + Z / 2 + 7, "text-anchor": "middle", "font-size": 19, "font-weight": 700, fill: v === 1 ? "#cbd5e1" : "#1e293b" }, g).textContent = P.v[p];
        if (v === 1) add("line", { x1: X + 8, y1: Y + Z - 8, x2: X + Z - 8, y2: Y + 8, stroke: "#dc2626", "stroke-width": 3, "stroke-linecap": "round" }, g);
      }
      // 통장 합: 지금 남은 합과 같으면 초록, 넘치면 빨강
      const tag = (x, y, want, got) => { add("text", { x, y, "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: got === want ? "#15803d" : got < want ? "#b91c1c" : "#1e293b" }).textContent = want; };
      for (let i = 0; i < n; i++) { tag(M + n * Z + E / 2, M + i * Z + Z / 2 + 6, P.rs[i], now.rs[i]); tag(M + i * Z + Z / 2, M + n * Z + E / 2 + 6, P.cs[i], now.cs[i]); }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 줄까지 맞추자 장부 합계가 통장 내역과 한 원도 안 틀린다. 자치회장: "감사 때 이제 할 말이 없겠네요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `With the last line done, the book matches the bank statement to the won. Council head: "Nothing left for the auditors to ask." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 장은 맞았다. 다음 학기 장으로.", "This page balances. On to next term's page.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`장부 ${c.i + 1}/2. 칸마다 금액(천 원)이에요. 두 번 적힌 칸을 지워서 오른쪽 달별 합과 아래 항목별 합을 통장에 맞춰요. 한 번 누르면 지움, 두 번 누르면 남김 표시, 세 번이면 처음으로. 합 숫자가 초록이면 맞고, 빨강이면 너무 많이 지운 거예요. 틀린 확인 ${c.miss}번.`, `Ledger ${c.i + 1}/2. Each square is an amount in thousands of won. Strike the double entries so the month totals on the right and category totals below match the bank. Tap once to strike, twice to mark kept, three times to reset. A green total matches; red means too much is struck. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 통장과 맞춰 보기", "✅ Check against the bank"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 하나도 안 지웠어요.", "Nothing struck yet."); else if (z) note = L("통장 내역과 대 보니 어딘가 합이 안 맞는다. 자치회장: \"달별 합, 항목별 합을 둘 다 다시 더해 봐요.\"", "Against the bank statement, some total is off. Council head: \"Add up both the months and the categories again.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 한 달은 내가 맞췄어. "큰 금액부터 남기면 꼭 꼬여. 줄 합보다 큰 칸, 다 더해도 모자라는 칸처럼 확실한 것부터 봐."`, `${nm(c.friend)}: I balanced one month. "Keeping the big amounts first always tangles. Start with sure things, like a square bigger than its total, or one you can't do without."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 19~22시, 신뢰관 자치회에서 회비 장부 맞출 사람을 구해요.", "Tuesdays 19:00-22:00, the Sinroe hall council hires help balancing the dues book."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 장부는 다 맞췄어요. 자치회 방 불이 일찍 꺼졌다.", "This week's book balances. The council room lights went out early."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("장부 정리는 19~22시예요.", "Ledger work runs 19:00-22:00."))); return frame(parts); }
      parts.push(el("p", null, L("자치회장: \"총무 둘이 같은 영수증을 따로 적는 바람에 장부 곳곳에 두 번 들어간 칸이 있어요. 통장에 찍힌 달별, 항목별 합계는 맞으니까 거기 맞게 지워 주세요.\"", "Council head: \"Two treasurers logged the same receipts separately, so some entries are doubled. The bank's month and category totals are right, so strike until it matches.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🖊️ 장부 받기", "🖊️ Take the ledger"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#duesbook-card")?.remove();
      const box = el("div", "fact"); box.id = "duesbook-card";
      const b = btn(L("🖊️ 회비 장부 알바", "🖊️ Dues book shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🖊️", color: "#a16207", t: L("회비 장부 맞추는 중", "Balancing the dues book"), m: L(`장부 ${S.cur.i + 1}/2`, `Ledger ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 22) return null;
      return { ic: "🖊️", color: "#a16207", t: L("회비 장부 알바", "Dues book shift"), m: L("화 19~22시, 신뢰관(N20)", "Tue 19:00-22:00, N20"), go: open, later: h() < 17 };
    });
    K.duesBook = { open, start, tap, check, reset, hint, cur, sums, valid, solve, make, get state() { return S; } };
  });
})();
