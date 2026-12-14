/* campus-ineqgrid.js: 🔺 도룡 신성 과학관 어린이 탐구 교실 부등호 퍼즐 봉사. 금요일 15~18시, 주마다 한 번, 도룡 신성 300m 안.
   - 줄마다, 칸마다 1..n이 하나씩(라틴 방진). 이웃한 두 칸 사이 부등호(<, >, ∧, ∨)를 지켜야 한다(후토시키).
   - 처음엔 이웃 부등호를 다 적고, 답이 하나로 남는 동안 하나씩 지운다. 몇 칸은 숫자를 미리 준다.
   - 판 둘(4x4, 5x5). 칸을 누르면 숫자가 빈칸, 1, 2, ... 차례로 바뀐다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 틀린 칸 하나를 고치거나 빈칸 하나를 채워 준다(why ineqGrid, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 ineqGrid {stars, friend, first}
   API: KRPG.ineqGrid = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), count, verdict, make, state}
   저장 "kaist.ineqgrid.v1"  끄기 ?ineqgrid=0, 시험 ?ineqgridany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]ineqgrid=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.ineqgrid.v1", ANY = /[?&]ineqgridany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // P: {n, rel: {"a,b": -1(a<b) | 1(a>b)}, given: {칸: 값}}. 답 수(최대 cap)
  function count(P, cap = 2) {
    const { n, rel, given } = P, g = Array(n * n).fill(0), row = Array(n).fill(0), col = Array(n).fill(0); let found = 0, sol = null;
    const ok = (i, v) => {
      for (const j of [i - 1, i - n]) {
        if (j < 0 || (j === i - 1 && i % n === 0)) continue; const r = rel[j + "," + i]; if (r == null) continue;
        if (r < 0 && !(g[j] < v)) return false; if (r > 0 && !(g[j] > v)) return false;
      }
      return true;
    };
    const go = i => {
      if (found >= cap) return;
      if (i === n * n) { found++; if (!sol) sol = g.slice(); return; }
      const r = (i / n) | 0, c = i % n;
      for (let v = 1; v <= n; v++) {
        if (given[i] && given[i] !== v) continue;
        if (row[r] >> v & 1 || col[c] >> v & 1 || !ok(i, v)) continue;
        g[i] = v; row[r] |= 1 << v; col[c] |= 1 << v; go(i + 1); row[r] &= ~(1 << v); col[c] &= ~(1 << v); g[i] = 0;
      }
    };
    go(0); return { n: found, sol };
  }
  function verdict(P, g) {
    const { n, rel } = P, empty = g.filter(x => !x).length;
    for (let i = 0; i < n; i++) { const r = g.slice(i * n, i * n + n).filter(Boolean), c = Array.from({ length: n }, (_, k) => g[k * n + i]).filter(Boolean); if (new Set(r).size < r.length) return { ok: false, dup: ["row", i] }; if (new Set(c).size < c.length) return { ok: false, dup: ["col", i] }; }
    for (const k in rel) { const [a, b] = k.split(",").map(Number); if (!g[a] || !g[b]) continue; if ((rel[k] < 0) !== (g[a] < g[b])) return { ok: false, sign: k }; }
    if (empty) return { ok: false, empty };
    return { ok: true };
  }
  function make(seed) {
    let v = mix("ig" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const one = (n, gv) => {
      for (let t = 0; t < 40; t++) {
        const rp = shuf([...Array(n).keys()]), cp = shuf([...Array(n).keys()]), vp = shuf([...Array(n).keys()].map(x => x + 1));
        const g = Array.from({ length: n * n }, (_, i) => vp[(rp[(i / n) | 0] + cp[i % n]) % n]);
        const rel = {}; for (let i = 0; i < n * n; i++) { if (i % n < n - 1) rel[i + "," + (i + 1)] = g[i] < g[i + 1] ? -1 : 1; if (i + n < n * n) rel[i + "," + (i + n)] = g[i] < g[i + n] ? -1 : 1; }
        const given = {}; shuf([...Array(n * n).keys()]).slice(0, gv).forEach(i => { given[i] = g[i]; });
        const P = { n, rel, given }; if (count(P).n !== 1) continue;
        for (const k of shuf(Object.keys(rel))) { const keep = rel[k]; delete rel[k]; if (count(P).n !== 1) rel[k] = keep; }
        return { ...P, sol: g };
      }
      return null;
    };
    const p = one(4, 1), q = one(5, 2);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { const P = c.ps[c.i]; c.g = Array(P.n * P.n).fill(0); for (const k in P.given) c.g[k] = P.given[k]; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(x) { const c = S.cur; x = +x; if (!c) return null; const P = c.ps[c.i]; if (!(x >= 0 && x < P.n * P.n) || x in P.given) return null; c.g[x] = (c.g[x] + 1) % (P.n + 1); save(); return c.g[x]; }
    function check() {
      const c = S.cur; if (!c) return null; const v = verdict(c.ps[c.i], c.g);
      if (!v.ok) { c.miss++; save(); return { ...v, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "ineqGrid");
      K.rpg?.addXP?.(25 + stars * 12, L("과학관 부등호 퍼즐 봉사", "Science museum puzzle volunteering"));
      K.emit("ineqGrid", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let x = c.g.findIndex((v, k) => v && v !== P.sol[k]); const fix = x >= 0;
      if (!fix) x = c.g.findIndex(v => !v); if (x < 0) return null;
      c.g[x] = P.sol[x]; c.hinted = c.i; save(); return { x, fix };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "ineqgrid"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔺 부등호 숫자판", "🔺 Inequality grid")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`아이들이 "형, 누나 천재다!" 하며 따라 풀기 시작한다. 과학관 선생님이 봉사 확인서에 도장을 찍어 준다. 별 ${z.end.stars}개, 봉사 2시간.`, `The kids shout "You're a genius!" and start solving along. The museum teacher stamps your volunteer form. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 판은 맞아요. 다음 판.", "This board is right. Next board.");
    const why = z => z.dup ? L(`${z.dup[0] === "row" ? "가로" : "세로"} ${z.dup[1] + 1}번째 줄에 같은 숫자가 둘 있어요.`, `${z.dup[0] === "row" ? "Row" : "Column"} ${z.dup[1] + 1} has a repeated number.`) : z.sign ? L("부등호 하나가 거꾸로예요.", "One inequality is backwards.") : L(`빈칸이 ${z.empty}개 남았어요.`, `${z.empty} empty cells left.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n, m = 2 * n - 1;
        parts.push(el("p", "letter", L(`판 ${c.i + 1}/2. 줄마다, 칸마다 1~${n}이 하나씩. 칸 사이 부등호는 큰 쪽으로 벌어져요. 노란 테두리 칸은 처음부터 있는 숫자. 칸을 누르면 숫자가 바뀌어요. 틀린 점검 ${c.miss}번.`, `Board ${c.i + 1}/2. Each row and column has 1-${n} once. Signs between cells open toward the bigger one. Yellow-bordered cells are given. Tap to change a number. Wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:${Array.from({ length: m }, (_, k) => k % 2 ? "18px" : "1fr").join(" ")};gap:2px;max-width:${n * 52 + (n - 1) * 20}px;margin:6px auto;align-items:center`;
        for (let R = 0; R < m; R++) for (let Q = 0; Q < m; Q++) {
          if (R % 2 === 0 && Q % 2 === 0) {
            const x = (R / 2) * n + Q / 2, fixed = x in P.given, k = el("button", null, c.g[x] ? String(c.g[x]) : ""); k.type = "button"; k.dataset.cell = x;
            k.style.cssText = `aspect-ratio:1;padding:0;font-size:20px;font-weight:800;border-radius:6px;color:#0f172a;border:${fixed ? "3px solid #fde047" : "1px solid #475569"};background:${c.g[x] ? "#e0f2fe" : "#f8fafc"}`;
            k.onclick = () => { tap(x); open(); }; g.append(k);
          } else if (R % 2 === 0) {
            const a = (R / 2) * n + (Q - 1) / 2, r = P.rel[a + "," + (a + 1)], s = el("div", null, r == null ? "" : r < 0 ? "<" : ">"); s.style.cssText = "text-align:center;font-weight:900;color:#fde047"; g.append(s);
          } else if (Q % 2 === 0) {
            const a = ((R - 1) / 2) * n + Q / 2, r = P.rel[a + "," + (a + n)], s = el("div", null, r == null ? "" : r < 0 ? "∧" : "∨"); s.style.cssText = "text-align:center;font-weight:900;color:#fde047;line-height:14px"; g.append(s);
          } else g.append(el("div"));
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 지우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 칸 하나를 ${z.fix ? "고쳤어요" : "채웠어요"}. "부등호가 줄줄이 이어진 데를 봐. 거기 끝은 제일 크거나 제일 작아."`, `${nm(c.friend)} ${z.fix ? "fixes" : "fills"} one cell. "Look for chains of signs. The ends are the biggest or the smallest."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 15~18시, 도룡 과학관 어린이 탐구 교실에서 부등호 퍼즐을 같이 풀어 줄 봉사자를 찾아요.", "Fridays 15:00-18:00, the Doryong science museum kids' lab needs volunteers to solve inequality puzzles with children."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 교실은 끝났어요. 칠판에 아이들 낙서가 남아 있다.", "This week's class is over. Kids' doodles are still on the board."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("탐구 교실은 15~18시예요.", "The kids' lab is 15:00-18:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도룡 신성 동네로 가요.", "Head to Doryong-Sinseong."))); return frame(parts); }
      parts.push(el("p", null, L("과학관 선생님: \"오늘은 부등호 숫자판이야. 아이들이 막히면 같이 풀어 줘. 줄마다 숫자가 한 번씩, 부등호는 벌어진 쪽이 커.\"", "Museum teacher: \"Today it's inequality grids. Help the kids when they get stuck. Each number once per line, and the open side of a sign is bigger.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🔺 퍼즐판 받기", "🔺 Take the boards"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔺", color: "#fde047", t: L("부등호 숫자판 푸는 중", "Solving inequality grids"), m: L(`판 ${S.cur.i + 1}/2`, `Board ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🔺", color: "#fde047", t: L("과학관 부등호 퍼즐 봉사", "Science museum puzzle volunteering"), m: L("금 15~18시, 도룡 신성", "Fri 15:00-18:00, Doryong-Sinseong"), go: open, later: h() < 13 };
    });
    K.ineqGrid = { open, start, tap, check, reset, hint, cur, count, verdict, make, get state() { return S; } };
  });
})();
