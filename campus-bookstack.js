/* campus-bookstack.js: 📙 월평 갈마 작은도서관 반납 책 수레 정리 봉사. 토요일 10~13시, 주마다 한 번, 월평 갈마 300m 안.
   - 반납 책이 수레 칸마다 뒤섞여 꽂혀 있다. 칸은 좁아 맨 위 책만 꺼낼 수 있고, 같은 색 책 위나 빈 칸에만 올릴 수 있다(볼 소트).
   - 칸마다 한 갈래(색 하나)로 꽉 차거나 비면 끝. 팔 힘이 정해져 있어 옮기는 횟수는 가장 짧은 수 + 2번까지.
   - 판 둘(갈래 셋 칸 다섯 높이 4, 갈래 넷 칸 여섯 높이 4). "같은 색 위가 있으면 거기, 없으면 빈 칸"(greedy)은 횟수 안에 못 끝내는 판만 낸다.
   - 칸을 눌러 책을 집고, 다른 칸을 눌러 내려놓는다. 되돌리기는 마음껏. 횟수를 넘기면 틀린 한 번으로 세고 처음부터.
   - 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 다음 한 수를 알려 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 bookStack {stars, friend, first}
   API: KRPG.bookStack = {open(), start(friend), tap(col), undo(), reset(), hint(), cur(), solve, naive, make, state}
   저장 "kaist.bookstack.v1"  끄기 ?bookstack=0, 시험 ?bookstackany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bookstack=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.bookstack.v1", ANY = /[?&]bookstackany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const COL = ["#ef4444", "#3b82f6", "#22c55e", "#eab308"];
  const KIND = [["소설", "Novels"], ["과학", "Science"], ["역사", "History"], ["그림책", "Picture books"]];

  // T: 칸마다 아래에서 위로 갈래 번호
  const top = t => t[t.length - 1];
  const done = (T, cap) => T.every(t => !t.length || (t.length === cap && t.every(x => x === t[0])));
  const ok = (T, cap, a, b) => a !== b && T[a]?.length > 0 && T[b] && T[b].length < cap && (!T[b].length || top(T[b]) === top(T[a]));
  const apply = (T, [a, b]) => { const U = T.map(t => t.slice()); U[b].push(U[a].pop()); return U; };
  const key = T => T.map(t => t.join("")).sort().join("|");
  // 쓸모없는 수(한 색뿐인 칸을 빈 칸으로)는 빼고 넓이 우선
  function moves(T, cap) {
    const out = [];
    for (let a = 0; a < T.length; a++) for (let b = 0; b < T.length; b++) {
      if (!ok(T, cap, a, b)) continue; if (!T[b].length && T[a].every(x => x === T[a][0])) continue; out.push([a, b]);
    }
    return out;
  }
  // 가장 짧은 수와 첫 수
  function solve(T, cap, lim = 60000) {
    if (done(T, cap)) return { opt: 0, first: null };
    const seen = new Set([key(T)]); let q = [[T, null]], dep = 0;
    while (q.length && seen.size < lim) {
      const nq = []; dep++;
      for (const [S, f] of q) for (const m of moves(S, cap)) {
        const U = apply(S, m), k = key(U); if (seen.has(k)) continue; seen.add(k);
        if (done(U, cap)) return { opt: dep, first: f || m };
        nq.push([U, f || m]);
      }
      q = nq;
    }
    return null;
  }
  // 같은 색 위로 먼저, 없으면 빈 칸, 없으면 아무 데나. 몇 수 만에 끝나나(못 끝내면 Infinity)
  function naive(T, cap, lim) {
    let S = T, n = 0;
    while (!done(S, cap)) {
      if (n >= lim) return Infinity; const ms = moves(S, cap); if (!ms.length) return Infinity;
      const m = ms.find(([, b]) => S[b].length) || ms[0]; S = apply(S, m); n++;
    }
    return n;
  }
  function make(seed) {
    let v = mix("bk1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (n, cap, lo) => {
      for (let t = 0; t < 300; t++) {
        const balls = []; for (let c = 0; c < n; c++) for (let j = 0; j < cap; j++) balls.push(c);
        for (let i = balls.length - 1; i > 0; i--) { const j = R(i + 1); [balls[i], balls[j]] = [balls[j], balls[i]]; }
        const T = []; for (let i = 0; i < n; i++) T.push(balls.slice(i * cap, i * cap + cap)); T.push([], []);
        if (T.some(t => t.length && t.every(x => x === t[0]))) continue;
        const s = solve(T, cap); if (!s || s.opt < lo) continue;
        if (naive(T, cap, s.opt + 2) <= s.opt + 2) continue;
        return { T, cap, opt: s.opt, lim: s.opt + 2 };
      }
      return null;
    };
    const p = one(3, 4, 8), q = one(4, 4, 11);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => ({ T: P.T.map(t => t.slice()), log: [], hold: -1 });
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, b: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function finish() {
      const c = S.cur, st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.b = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "bookStack");
      K.rpg?.addXP?.(25 + stars * 12, L("작은도서관 책 수레 정리 봉사", "Library book cart volunteering"));
      K.emit("bookStack", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    // 칸 누르기: 집기, 내려놓기, 같은 칸이면 내려놓기 취소
    function tap(col) {
      const c = S.cur; col = +col; if (!c) return null; const P = c.ps[c.i], b = c.b;
      if (!(col >= 0 && col < b.T.length)) return null;
      if (b.hold < 0) { if (!b.T[col].length) return null; b.hold = col; save(); return { hold: col }; }
      const a = b.hold; b.hold = -1;
      if (!ok(b.T, P.cap, a, col)) { save(); return { bad: true }; }
      b.log.push(b.T.map(t => t.slice())); b.T = apply(b.T, [a, col]);
      if (done(b.T, P.cap)) return finish();
      if (b.log.length >= P.lim) { c.miss++; c.b = fresh(P); save(); return { tired: true, miss: c.miss }; }
      save(); return { moved: true, n: b.log.length };
    }
    function undo() { const c = S.cur; if (!c || !c.b.log.length) return false; c.b.T = c.b.log.pop(); c.b.hold = -1; save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; c.b = fresh(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], b = c.b;
      let s = solve(b.T, P.cap), back = false;
      if (!s || !s.first || b.log.length + s.opt > P.lim) { back = true; c.b = fresh(P); s = solve(c.b.T, P.cap); }
      c.hinted = c.i; c.b.hold = s.first[0]; save(); return { m: s.first, back };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bookstack"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📙 작은도서관 책 수레 정리", "📙 Library book cart sorting")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`사서 선생님이 수레를 서가로 밀고 간다. "갈래별로 딱딱 모여 있으니 꽂는 데 십 분이면 되겠네." 별 ${z.end.stars}개, 봉사 2시간.`, `The librarian wheels the cart to the stacks. "Sorted like this, shelving takes ten minutes." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 수레는 됐어요. 다음 수레.", "This cart is done. Next cart.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], b = c.b, n = P.T.length;
        parts.push(el("p", "letter", L(`수레 ${c.i + 1}/2. 칸을 눌러 맨 위 책을 집고, 다른 칸을 눌러 내려놔요. 같은 색 위나 빈 칸에만, 한 칸에 ${P.cap}권까지. 칸마다 한 갈래로 모으면 끝. 옮긴 횟수 ${b.log.length}/${P.lim}, 틀린 횟수 ${c.miss}번.`, `Cart ${c.i + 1}/2. Tap a slot to pick up its top book, then tap another slot to set it down. Only on the same color or an empty slot, ${P.cap} books per slot. Done when every slot holds one kind. Moves ${b.log.length}/${P.lim}, misses: ${c.miss}.`)));
        const lg = el("p", "sub", KIND.slice(0, P.T.length - 2).map((k, j) => `${["🟥", "🟦", "🟩", "🟨"][j]} ${L(k[0], k[1])}`).join("  ")); parts.push(lg);
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${n},1fr);gap:6px;max-width:340px;margin:6px auto`;
        for (let i = 0; i < n; i++) {
          const x = el("button"); x.type = "button"; x.dataset.col = i;
          x.style.cssText = `display:flex;flex-direction:column-reverse;justify-content:flex-start;gap:3px;height:${P.cap * 30 + 16}px;padding:5px 4px;border-radius:8px;background:#0f172a;border:3px solid ${b.hold === i ? "#fde047" : "#475569"}`;
          b.T[i].forEach((k, j) => { const bk = el("div"); bk.style.cssText = `height:24px;border-radius:4px;background:${COL[k]};${b.hold === i && j === b.T[i].length - 1 ? "transform:translateY(-6px);box-shadow:0 0 0 2px #fff" : ""}`; x.append(bk); });
          x.onclick = () => { const z = tap(i); if (z?.bad) note = L("거기엔 못 올려요. 같은 색 위나 빈 칸에만.", "Can't put it there. Only on the same color or an empty slot."); else if (z?.tired) note = L("팔이 후들거려요. 수레를 처음 모양으로 되돌리고 다시.", "Your arms are shaking. The cart goes back to how it was. Try again."); else if (z?.done) note = doneMsg(z); open(); };
          g.append(x);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 되돌리기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.back ? "이대로는 횟수가 모자라. 처음부터. " : ""}${z.m[0] + 1}번 칸 책을 ${z.m[1] + 1}번 칸으로. "빈 칸은 아껴 둬. 아무 데나 쌓으면 정작 필요할 때 자리가 없어."`, `${nm(c.friend)}: ${z.back ? "Not enough moves left this way. Start over. " : ""}Slot ${z.m[0] + 1} to slot ${z.m[1] + 1}. "Save the empty slots. Fill them carelessly and there's no room when you really need it."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 10~13시, 월평 갈마 작은도서관이 반납 책 수레를 정리할 봉사자를 찾아요.", "Saturdays 10:00-13:00, the Wolpyeong-Galma community library needs help sorting book return carts."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 수레는 다 정리했어요. 열람실에서 책장 넘기는 소리만 난다.", "This week's carts are sorted. Only the sound of turning pages in the reading room."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("도서관 봉사는 10~13시예요.", "Library volunteering runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("월평, 갈마 동네로 가요.", "Head to Wolpyeong and Galma."))); return frame(parts); }
      parts.push(el("p", null, L("사서 선생님: \"주말 반납이 한꺼번에 몰려서 수레가 엉망이에요. 칸이 좁아 맨 위 책만 빠지니까 같은 갈래끼리 한 칸에 모아 주세요. 같은 색만 보이면 일단 올리다 보면 빈 칸이 금방 사라져요.\"", "Librarian: \"Weekend returns all came in at once and the carts are a mess. The slots are narrow, so only the top book comes out. Gather each kind into its own slot. If you stack wherever a color matches, the empty slots vanish fast.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("📙 수레 받기", "📙 Take the cart"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "📙", color: "#ea580c", t: L("책 수레 정리 중", "Sorting book carts"), m: L(`수레 ${S.cur.i + 1}/2`, `Cart ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "📙", color: "#ea580c", t: L("작은도서관 책 수레 정리 봉사", "Library book cart volunteering"), m: L("토 10~13시, 월평 갈마", "Sat 10:00-13:00, Wolpyeong-Galma"), go: open, later: h() < 8 };
    });
    K.bookStack = { open, start, tap, undo, reset, hint, cur, solve, naive, make, get state() { return S; } };
  });
})();
