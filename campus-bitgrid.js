/* campus-bitgrid.js: 🎛️ 고성능집적시스템연구센터(N26) 메모리 셀 시험 패턴 알바. 토요일 10~13시, 주마다 한 번, 건물 카드.
   - 칸마다 0 또는 1. 줄과 열마다 0과 1이 같은 수, 같은 숫자 셋이 잇달아 놓이면 안 됨, 같은 줄(열) 둘이 있으면 안 됨.
   - 판 둘(6x6, 8x8). 처음 적힌 칸은 못 바꾼다. 답이 하나뿐인 판에 몇 칸을 더 적어 둔다.
   - 점검에서 한 번까지 틀리면 판마다 별 하나. 다 지우기 있음.
   - 친구(우정 1단계)와 오면 판마다 한 번 틀린 칸 하나를 고치거나 빈칸 하나를 채운다(why bitGrid, 우정 +2, 별 둘 +3).
   이벤트 bitGrid {stars, friend, first, pay}
   API: KRPG.bitGrid = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), verdict, count, make, state}
   저장 "kaist.bitgrid.v1"  끄기 ?bitgrid=0, 시험 ?bitgridany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bitgrid=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.bitgrid.v1", ANY = /[?&]bitgridany=1\b/.test(location.search), CODE = "N26";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  const ROWS = {};
  function rowsOf(n) {
    if (ROWS[n]) return ROWS[n]; const out = [];
    for (let m = 0; m < 1 << n; m++) { let ones = 0; for (let i = 0; i < n; i++) ones += m >> i & 1; if (ones !== n / 2) continue; let ok = true; for (let i = 0; i + 2 < n; i++) { const a = m >> i & 7; if (a === 0 || a === 7) ok = false; } if (ok) out.push(m); }
    return (ROWS[n] = out);
  }
  const colOk = (rows, k, n) => {
    for (let c = 0; c < n; c++) {
      let ones = 0; for (let r = 0; r < k; r++) ones += rows[r] >> c & 1; if (ones > n / 2 || k - ones > n / 2) return false;
      if (k >= 3) { const a = rows[k - 1] >> c & 1, b = rows[k - 2] >> c & 1, d = rows[k - 3] >> c & 1; if (a === b && b === d) return false; }
    }
    return true;
  };
  const colsDistinct = (rows, n) => { const s = new Set(); for (let c = 0; c < n; c++) { let m = 0; for (let r = 0; r < n; r++) m |= (rows[r] >> c & 1) << r; s.add(m); } return s.size === n; };
  // g: -1 빈칸, 0, 1. 답 세기(lim에서 멈춤), 줄 단위 되짚기
  function count(g, n, lim = 2) {
    const R = rowsOf(n), rows = []; let sols = 0, found = null;
    const fits = (m, r) => { for (let c = 0; c < n; c++) { const v = g[r * n + c]; if (v >= 0 && (m >> c & 1) !== v) return false; } return true; };
    const rec = k => {
      if (sols >= lim) return;
      if (k === n) { if (!colsDistinct(rows, n)) return; sols++; if (!found) found = rows.slice(); return; }
      for (const m of R) { if (rows.includes(m) || !fits(m, k)) continue; rows[k] = m; if (colOk(rows, k + 1, n)) rec(k + 1); rows.length = k; }
    };
    rec(0); return { sols, found };
  }
  function verdict(g, n) {
    if (g.some(x => x < 0)) return { empty: true };
    for (let k = 0; k < n; k++) for (const col of [false, true]) {
      const at = i => col ? g[i * n + k] : g[k * n + i]; let ones = 0;
      for (let i = 0; i < n; i++) { ones += at(i); if (i >= 2 && at(i) === at(i - 1) && at(i) === at(i - 2)) return { three: { k, col } }; }
      if (ones !== n / 2) return { balance: { k, col } };
    }
    const rs = new Set(), cs = new Set();
    for (let k = 0; k < n; k++) { let a = "", b = ""; for (let i = 0; i < n; i++) { a += g[k * n + i]; b += g[i * n + k]; } if (rs.has(a)) return { same: { col: false } }; if (cs.has(b)) return { same: { col: true } }; rs.add(a); cs.add(b); }
    return { ok: true };
  }
  function make(seed) {
    let v = mix("bg" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    return [[6, 3], [8, 6]].map(([n, extra]) => {
      const rows = []; let full = null;
      const rec = k => {
        if (full) return; if (k === n) { if (colsDistinct(rows, n)) full = rows.slice(); return; }
        for (const m of shuf(rowsOf(n).slice())) { if (rows.includes(m)) continue; rows[k] = m; if (colOk(rows, k + 1, n)) rec(k + 1); rows.length = k; if (full) return; }
      };
      rec(0);
      const sol = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) sol.push(full[r] >> c & 1);
      const q = sol.slice(), gone = [];
      for (const i of shuf(q.map((_, i) => i))) { const x = q[i]; q[i] = -1; if (count(q, n).sols !== 1) q[i] = x; else gone.push(i); }
      for (const i of gone.slice(0, extra)) q[i] = sol[i];
      return { n, g: q, sol };
    });
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.g = c.ps[c.i].g.slice(); };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk());
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 빈칸 → 0 → 1 → 빈칸
    function tap(i) { const c = S.cur; i = +i; if (!c) return null; const P = c.ps[c.i]; if (!(i >= 0 && i < P.n * P.n) || P.g[i] >= 0) return null; c.g[i] = c.g[i] < 0 ? 0 : c.g[i] === 0 ? 1 : -1; save(); return c.g[i]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], v = verdict(c.g, P.n);
      if (v.empty) return v;
      if (!v.ok) { c.miss++; save(); return { ...v, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 13000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("메모리 셀 시험 패턴 알바", "Memory test pattern shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "bitGrid");
      K.rpg?.addXP?.(20 + stars * 12, L("메모리 셀 시험 패턴", "Memory test pattern"));
      K.emit("bitGrid", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let i = c.g.findIndex((x, k) => x >= 0 && x !== P.sol[k]); const fix = i >= 0;
      if (!fix) i = c.g.findIndex(x => x < 0); if (i < 0) return null;
      c.hinted = c.i; c.g[i] = P.sol[i]; save(); return { i, fix };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bitgrid"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎛️ 메모리 셀 시험 패턴", "🎛️ Memory test pattern")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`패턴이 맞아요. 시험기가 초록 불을 켠다. 연구원님이 주말 출근 간식을 나눠 준다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `Pattern accepted. The tester lights green. The researcher shares weekend snacks. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("패턴이 맞아요. 다음 칩.", "Pattern accepted. Next chip.");
    const why = v => v.empty ? L("아직 빈칸이 있어요.", "Some cells are still empty.") : v.three ? L(`${v.three.k + 1}번째 ${v.three.col ? "열" : "줄"}에 같은 숫자가 셋 잇달아 있어요.`, `${v.three.col ? "Column" : "Row"} ${v.three.k + 1} has three in a row.`) : v.balance ? L(`${v.balance.k + 1}번째 ${v.balance.col ? "열" : "줄"}의 0과 1 수가 달라요.`, `${v.balance.col ? "Column" : "Row"} ${v.balance.k + 1} has unequal 0s and 1s.`) : L(`똑같은 ${v.same.col ? "열" : "줄"}이 둘 있어요.`, `Two ${v.same.col ? "columns" : "rows"} are identical.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`칩 ${c.i + 1}/2. 빈칸을 눌러 0, 1, 빈칸으로 바꿔요. 줄과 열마다 0과 1이 같은 수, 같은 숫자 셋이 잇달면 안 되고, 똑같은 줄이나 열이 둘이면 안 돼요. 틀린 점검 ${c.miss}번.`, `Chip ${c.i + 1}/2. Tap an empty cell to cycle 0, 1, blank. Each row and column needs equal 0s and 1s, no three alike in a row, and no two identical rows or columns. Wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${P.n},1fr);gap:3px;max-width:${P.n * 40}px;margin:6px auto;padding:4px;background:#0f172a;border-radius:8px`;
        c.g.forEach((x, i) => {
          const fixed = P.g[i] >= 0, b = btn(x < 0 ? "" : String(x), () => { tap(i); open(); }); b.dataset.cell = i;
          b.style.cssText += `;aspect-ratio:1;padding:0;min-width:0;font-size:${P.n > 6 ? 15 : 18}px;font-weight:700;border-radius:4px;background:${fixed ? "#1e293b" : x === 1 ? "#0e7490" : x === 0 ? "#334155" : "#475569"};color:${fixed ? "#fbbf24" : "#f8fafc"}`;
          if (fixed) b.disabled = true; box.append(b);
        });
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 지우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.fix ? L(`${jo(nm(c.friend), "이", "가")} 틀린 칸 하나를 고쳤어요. "같은 숫자 둘 옆엔 반대 숫자야."`, `${nm(c.friend)} fixes a wrong cell. "Next to two alike, it has to be the other digit."`) : L(`${jo(nm(c.friend), "이", "가")} 빈칸 하나를 채웠어요. "같은 숫자 둘 옆엔 반대 숫자야."`, `${nm(c.friend)} fills a blank. "Next to two alike, it has to be the other digit."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 10~13시, 고성능집적시스템연구센터(N26)에서 메모리 셀 시험 패턴을 짤 학생을 찾아요.", "Saturdays 10:00-13:00, the integrated systems center (N26) needs a student to write memory test patterns."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 시험 패턴은 끝났어요. 시험기 팬 소리만 웅웅거린다.", "This week's patterns are done. Only the tester's fans hum."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("시험 패턴 알바는 10~13시예요.", "The pattern shift runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"새 메모리 칩 시험 패턴이야. 줄마다 0과 1이 반반이어야 전류가 고르고, 같은 값 셋이 붙으면 옆 셀이 흔들려. 똑같은 줄이 둘이면 주소가 겹친 건지 못 가려. 노란 칸은 이미 정해진 값이야.\"", "Researcher: \"Test patterns for a new memory chip. Half 0s and half 1s per line keeps current even, three alike in a row disturbs neighbors, and two identical lines hide address faults. Yellow cells are fixed.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🎛️ 칩 받기", "🎛️ Take the chips"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#bitgrid-card")?.remove();
      const box = el("div", "fact"); box.id = "bitgrid-card";
      const b = btn(L("🎛️ 메모리 시험 패턴 알바", "🎛️ Memory pattern shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🎛️", color: "#67e8f9", t: L("메모리 시험 패턴 짜는 중", "Writing test patterns"), m: L(`칩 ${S.cur.i + 1}/2`, `Chip ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🎛️", color: "#67e8f9", t: L("메모리 셀 시험 패턴 알바", "Memory test pattern shift"), m: L("토 10~13시, N26", "Sat 10:00-13:00, N26"), go: open, later: h() < 8 };
    });
    K.bitGrid = { open, start, tap, check, reset, hint, cur, verdict, count, make, get state() { return S; } };
  });
})();
