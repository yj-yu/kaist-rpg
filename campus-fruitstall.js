/* campus-fruitstall.js: 🍏 노은 농수산물시장 과일 좌판 진열 봉사. 토요일 10~13시, 주마다 한 번, 노은 동네 300m 안.
   - 좌판 칸마다 과일 상자 하나 또는 빈 자리. 가로줄마다, 세로줄마다 과일이 종류별로 딱 하나씩, 나머지는 빈 자리.
   - 가장자리 그림은 그쪽 손님 눈에 처음 보이는 과일(Easy as ABC). 5x5 과일 셋, 6x6 과일 넷, 두 판.
   - 답을 먼저 만들고 가장자리 그림을 다 붙인 뒤, 빼도 답이 하나면 뺀다.
   - 과일이나 빈 자리를 고르고 칸을 누르면 놓고, 같은 걸 다시 누르면 지운다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가로줄 하나를 맞춰 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 fruitStall {stars, friend, first}
   API: KRPG.fruitStall = {open(), start(friend), pick(v), tap(p), check(), reset(), hint(), cur(), edges, valid, solve, make, state}
   저장 "kaist.fruitstall.v1"  끄기 ?fruitstall=0, 시험 ?fruitstallany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]fruitstall=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.fruitstall.v1", ANY = /[?&]fruitstallany=1\b/.test(location.search), PLACE = "noeun";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 줄마다, 칸마다 과일(1..k)이 하나씩, 나머지는 빈 칸(0). 가장자리 숫자는 그쪽에서 처음 보이는 과일(Easy as ABC).
  // clue = {t:[n], b:[n], l:[n], r:[n]} 값 0이면 표시 없음
  const firstOf = arr => { for (const v of arr) if (v > 0) return v; return 0; };
  function edges(n, g) {
    const t = [], b = [], l = [], r = [];
    for (let i = 0; i < n; i++) {
      const row = g.slice(i * n, i * n + n), col = []; for (let y = 0; y < n; y++) col.push(g[y * n + i]);
      l.push(firstOf(row)); r.push(firstOf(row.slice().reverse())); t.push(firstOf(col)); b.push(firstOf(col.slice().reverse()));
    }
    return { t, b, l, r };
  }
  function valid(P, g) {
    const n = P.n, k = P.k;
    for (let i = 0; i < n; i++) for (let v = 1; v <= k; v++) {
      let a = 0, c = 0; for (let j = 0; j < n; j++) { if (g[i * n + j] === v) a++; if (g[j * n + i] === v) c++; }
      if (a !== 1 || c !== 1) return false;
    }
    const e = edges(n, g);
    for (const s of ["t", "b", "l", "r"]) for (let i = 0; i < n; i++) if (P.clue[s][i] && P.clue[s][i] !== e[s][i]) return false;
    return true;
  }
  const rowsCache = {};
  function rowPats(n, k) {
    const key = n + ":" + k; if (rowsCache[key]) return rowsCache[key];
    const out = [], cur = new Array(n).fill(0);
    const go = v => { if (v > k) { out.push(cur.slice()); return; } for (let j = 0; j < n; j++) if (!cur[j]) { cur[j] = v; go(v + 1); cur[j] = 0; } };
    go(1); return (rowsCache[key] = out);
  }
  function solve(P, lim = 2) {
    const n = P.n, k = P.k, C = P.clue, pats = rowPats(n, k);
    // 열마다 과일 쓴 표시(비트), 위에서 처음 본 과일
    const used = new Array(n).fill(0), top = new Array(n).fill(0), rows = []; let cnt = 0, first = null;
    const byRow = []; for (let y = 0; y < n; y++) byRow.push(pats.filter(p => (!C.l[y] || firstOf(p) === C.l[y]) && (!C.r[y] || firstOf(p.slice().reverse()) === C.r[y])));
    const go = y => {
      if (cnt >= lim) return;
      if (y === n) {
        const g = [].concat(...rows), e = edges(n, g);
        for (let i = 0; i < n; i++) if (C.b[i] && C.b[i] !== e.b[i]) return;
        cnt++; if (!first) first = g; return;
      }
      for (const p of byRow[y]) {
        let ok = true;
        for (let x = 0; x < n && ok; x++) { const v = p[x]; if (!v) continue; if (used[x] & (1 << v)) ok = false; else if (!top[x] && C.t[x] && C.t[x] !== v) ok = false; }
        if (!ok) continue;
        // 남은 줄 수로 열마다 못 채울 과일이 있으면 가지치기
        const sv = used.slice(), st = top.slice();
        for (let x = 0; x < n; x++) { const v = p[x]; if (v) { used[x] |= 1 << v; if (!top[x]) top[x] = v; } }
        const left = n - 1 - y; let feas = true;
        for (let x = 0; x < n && feas; x++) { let miss = 0; for (let v = 1; v <= k; v++) if (!(used[x] & (1 << v))) miss++; if (miss > left) feas = false; if (!top[x] && C.t[x] && left === 0) feas = false; }
        rows[y] = p; if (feas) go(y + 1);
        for (let x = 0; x < n; x++) { used[x] = sv[x]; top[x] = st[x]; }
        if (cnt >= lim) return;
      }
    };
    go(0); return { cnt, first };
  }
  function make(seed) {
    let v = mix("abc1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const one = (n, k) => {
      const pats = rowPats(n, k);
      for (let t = 0; t < 200; t++) {
        // 답 만들기: 줄마다 무작위 패턴, 열에 과일 겹치지 않게
        const used = new Array(n).fill(0), rows = [];
        const go = y => { if (y === n) return true; for (const p of sh(pats.slice())) { if (p.some((v, x) => v && used[x] & (1 << v))) continue; const sv = used.slice(); p.forEach((v, x) => { if (v) used[x] |= 1 << v; }); const left = n - 1 - y; let ok = true; for (let x = 0; x < n && ok; x++) { let m = 0; for (let w = 1; w <= k; w++) if (!(used[x] & (1 << w))) m++; if (m > left) ok = false; } rows[y] = p; if (ok && go(y + 1)) return true; for (let x = 0; x < n; x++) used[x] = sv[x]; } return false; };
        if (!go(0)) continue;
        const sol = [].concat(...rows), full = edges(n, sol), clue = { t: full.t.slice(), b: full.b.slice(), l: full.l.slice(), r: full.r.slice() };
        const P = { n, k, clue };
        if (solve(P).cnt !== 1) continue;
        // 숫자 빼기: 빼도 답이 하나면 뺀다
        const keys = sh([].concat(...["t", "b", "l", "r"].map(s => [...Array(n).keys()].map(i => [s, i]))));
        for (const [s, i] of keys) { const o = clue[s][i]; clue[s][i] = 0; if (solve(P).cnt !== 1) clue[s][i] = o; }
        // 줄마다 가장자리 숫자만 보고 바로 정해지는 칸(첫 과일이 바로 첫 칸에 오는 경우)만으로는 못 풀어야
        const shown = ["t", "b", "l", "r"].reduce((a, s) => a + clue[s].filter(Boolean).length, 0);
        if (shown > 4 * n - 4) continue;
        return { ...P, sol };
      }
      return null;
    };
    const p = one(5, 3), q = one(6, 4);
    return p && q ? [p, q] : null;
  }

  const FR = ["", "🍎", "🍐", "🍇", "🍊"], FN = [null, ["사과", "apples"], ["배", "pears"], ["포도", "grapes"], ["귤", "tangerines"]], EMPTY = 9;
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
    // 칸 값: 0 모름, 1~4 과일, 9 빈 자리 표시
    const fresh = P => new Array(P.n * P.n).fill(0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0]), pick: 1, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(v) { const c = S.cur; v = +v; if (!c || !(v === EMPTY || (v >= 1 && v <= c.ps[c.i].k))) return null; c.pick = v; save(); return v; }
    function tap(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n)) return null; c.g[p] = c.g[p] === c.pick ? 0 : c.pick; save(); return c.g[p]; }
    const asG = g => g.map(v => v === EMPTY ? 0 : v);
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.g.some(v => v > 0 && v !== EMPTY)) return { blank: true };
      if (!valid(P, asG(c.g))) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); c.pick = 1; save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "fruitStall");
      K.rpg?.addXP?.(25 + stars * 12, L("시장 과일 좌판 봉사", "Market fruit stall volunteering"));
      K.emit("fruitStall", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    // 친구는 가장 많이 틀린 가로줄 하나를 맞춰 준다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], n = P.n;
      let best = -1, bo = 0;
      for (let y = 0; y < n; y++) { let o = 0; for (let x = 0; x < n; x++) { const p = y * n + x; if ((c.g[p] === EMPTY ? 0 : c.g[p] || -1) !== P.sol[p]) o++; } if (o > bo) { bo = o; best = y; } }
      if (best < 0) return null;
      for (let x = 0; x < n; x++) { const p = best * n + x; c.g[p] = P.sol[p] || EMPTY; }
      c.hinted = c.i; save(); return { row: best };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "fruitstall"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🍏 노은 시장 과일 좌판", "🍏 Noeun market fruit stall")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 5 ? 50 : 44, E = 30, W = Z * n + 2 * E, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#78350f;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, v = c.g[p], X = E + x * Z, Y = E + y * Z;
        const g = add("g", { "data-sq": p, style: "cursor:pointer" }); g.addEventListener("click", () => { tap(p); open(); });
        add("rect", { x: X + 1, y: Y + 1, width: Z - 2, height: Z - 2, rx: 3, fill: v > 0 && v !== EMPTY ? "#fde68a" : "#fef3c7" }, g);
        if (v > 0 && v !== EMPTY) add("text", { x: X + Z / 2, y: Y + Z / 2 + 9, "text-anchor": "middle", "font-size": Z * 0.55 }, g).textContent = FR[v];
        else if (v === EMPTY) add("line", { x1: X + Z * 0.3, y1: Y + Z * 0.3, x2: X + Z * 0.7, y2: Y + Z * 0.7, stroke: "#a8a29e", "stroke-width": 3, "stroke-linecap": "round" }, g);
      }
      // 가장자리 그림: 지금 그쪽에서 처음 보이는 과일과 다르면 빨간 테
      const G = asG(c.g), e = edges(n, G), filled = (s, i) => { for (let j = 0; j < n; j++) { const p = s === "l" || s === "r" ? i * n + j : j * n + i; if (G[p]) return true; } return false; };
      for (const s of ["t", "b", "l", "r"]) for (let i = 0; i < n; i++) {
        const v = P.clue[s][i]; if (!v) continue;
        const cx = s === "l" ? E / 2 : s === "r" ? W - E / 2 : E + i * Z + Z / 2, cy = s === "t" ? E / 2 : s === "b" ? W - E / 2 : E + i * Z + Z / 2;
        const bad = filled(s, i) && e[s][i] !== v;
        add("circle", { cx, cy, r: 13, fill: bad ? "#fecaca" : "#fffbeb", stroke: bad ? "#dc2626" : "none", "stroke-width": 2 });
        add("text", { x: cx, y: cy + 6, "text-anchor": "middle", "font-size": 16, "pointer-events": "none" }).textContent = FR[v];
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 상자를 내려놓자 좌판 어느 쪽에서 봐도 과일이 고르게 보인다. 상인회장님: "손님들이 줄 서서 사 가겠네." 별 ${z.end.stars}개, 봉사 2시간.`, `With the last crate down, the fruit looks even from every side of the stall. Market head: "Customers will line up for this." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 좌판은 통과. 옆 좌판으로.", "This stall passes. On to the next one.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], names = FN.slice(1, P.k + 1).map(f => L(f[0], f[1])).join(", ");
        parts.push(el("p", "letter", L(`좌판 ${c.i + 1}/2. 가로줄마다, 세로줄마다 과일(${names})이 종류마다 한 상자씩, 나머지 ${P.n - P.k}칸은 빈 자리예요. 가장자리 그림은 그쪽 손님 눈에 처음 보이는 과일이에요. 아래에서 고르고 칸을 눌러 놓아요(같은 걸 다시 누르면 지워요). 틀린 확인 ${c.miss}번.`, `Stall ${c.i + 1}/2. Every row and column holds one crate each of ${names}; the other ${P.n - P.k} squares stay empty. Edge pictures show the first fruit a customer sees from that side. Pick below and tap a square (tap again to clear). Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const pr = el("div", "row");
        for (let v = 1; v <= P.k; v++) { const b = btn((c.pick === v ? "✅" : "") + FR[v], () => { pick(v); open(); }); b.dataset.pick = v; pr.append(b); }
        const eb = btn((c.pick === EMPTY ? "✅" : "") + L("빈 자리", "Empty"), () => { pick(EMPTY); open(); }); eb.dataset.pick = EMPTY; pr.append(eb);
        parts.push(pr);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 진열 확인", "✅ Check the display"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 과일을 하나도 안 놓았어요.", "No fruit placed yet."); else if (z) note = L("한 바퀴 돌아보니 어딘가 과일이 겹치거나 빠졌고, 손님 눈에 먼저 보이는 과일이 다르다. 상인회장님: \"줄마다 한 상자씩, 가장자리 그림부터 다시 봐요.\"", "Walking around the stall, some fruit repeats or is missing, or a customer sees the wrong one first. Market head: \"One crate per line. Check the edge pictures again.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 한 줄은 내가 놨어. "가장자리 그림이 있으면 그 과일보다 앞에는 빈 자리나 같은 과일만 와. 줄 끝 두 칸을 먼저 봐."`, `${nm(c.friend)}: I set one row. "If an edge shows a fruit, only empty squares can sit in front of it. Look at the two squares nearest each edge first."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 10~13시, 노은 농수산물시장 상인회에서 주말 좌판 진열을 도울 봉사자를 찾아요.", "Saturdays 10:00-13:00, the Noeun produce market association needs volunteers to set up weekend fruit stalls."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 좌판은 다 놓았어요. 점심 무렵 사과 상자부터 비어 간다.", "This week's stalls are set. By lunch the apple crates are emptying first."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("좌판 진열은 10~13시예요.", "Stall setup runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("노은 농수산물시장 쪽으로 가요.", "Head to the Noeun produce market."))); return frame(parts); }
      parts.push(el("p", null, L("상인회장님: \"주말엔 손님이 사방에서 와요. 줄마다 과일이 한 종류씩 다 있어야 하고, 손님이 서는 쪽마다 처음 보이는 과일은 정해 뒀어요. 나머지는 빈 자리로 둬서 손이 들어가게 해요.\"", "Market head: \"Weekend customers come from every side. Each line needs one of every fruit, and we've decided which fruit each side sees first. Leave the rest empty so hands can reach in.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🍏 상자 나르기", "🍏 Carry the crates"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🍏", color: "#65a30d", t: L("과일 좌판 진열하는 중", "Setting up the fruit stall"), m: L(`좌판 ${S.cur.i + 1}/2`, `Stall ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🍏", color: "#65a30d", t: L("시장 과일 좌판 봉사", "Market fruit stall volunteering"), m: L("토 10~13시, 노은 농수산물시장", "Sat 10:00-13:00, Noeun produce market"), go: open, later: h() < 8 };
    });
    K.fruitStall = { open, start, pick, tap, check, reset, hint, cur, edges, valid, solve, make, get state() { return S; } };
  });
})();
