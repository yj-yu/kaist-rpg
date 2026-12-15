/* campus-gardenrope.js: 🏵️ 교수회관(N6) 앞 정원 화단 로프 울타리 알바. 수요일 15~18시, 주마다 한 번, 건물 카드.
   - 말뚝(점) 사이 토막에 로프를 걸어 끊기지도 갈라지지도 않는 고리 하나를 만든다. 숫자 칸은 둘레 네 변 가운데 로프가 걸린 변 수(슬리더링크 퍼즐).
   - 판 둘(5x5, 6x6). 답이 하나뿐인 판만, 숫자는 답이 하나로 남는 데까지 지운다. 고리가 네모에 가까운 판은 버린다.
   - 토막을 누르면 로프, 한 번 더 X, 한 번 더 지움. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 팻말 하나 둘레 네 토막을 바로잡아 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 gardenRope {stars, friend, first, pay}
   API: KRPG.gardenRope = {open(), start(friend), tap(e), check(), reset(), hint(), cur(), valid, solve, make, edgesOf, cellEdges, state}
   저장 "kaist.gardenrope.v1"  끄기 ?gardenrope=0, 시험 ?gardenropeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]gardenrope=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.gardenrope.v1", ANY = /[?&]gardenropeany=1\b/.test(location.search), CODE = "N6";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nbr = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  // 울타리 토막: 가로 토막 y*n+x (y 0..n), 세로 토막 H + y*(n+1)+x (x 0..n)
  const nE = n => (n + 1) * n * 2;
  const cellEdges = (n, p) => { const x = p % n, y = (p / n) | 0, H = (n + 1) * n; return [y * n + x, (y + 1) * n + x, H + y * (n + 1) + x, H + y * (n + 1) + x + 1]; };
  const edgeEnds = (n, e) => { const H = (n + 1) * n, W = n + 1; if (e < H) { const y = (e / n) | 0, x = e % n; return [y * W + x, y * W + x + 1]; } e -= H; const y = (e / W) | 0, x = e % W; return [y * W + x, (y + 1) * W + x]; };
  // 안쪽 칸 표시(in) -> 울타리
  function edgesOf(n, inn) { const E = new Array(nE(n)).fill(0); for (let p = 0; p < n * n; p++) if (inn[p]) for (const e of cellEdges(n, p)) E[e] ^= 1; return E; }
  const count = (n, E, p) => cellEdges(n, p).reduce((a, e) => a + (E[e] ? 1 : 0), 0);
  // 울타리가 하나로 이어진 고리이고 숫자와 맞는지
  function valid(n, clue, E) {
    const W = n + 1, deg = new Array(W * W).fill(0); let m = 0, s = -1;
    E.forEach((v, e) => { if (v) { m++; const [a, b] = edgeEnds(n, e); deg[a]++; deg[b]++; s = a; } });
    if (!m || deg.some(d => d !== 0 && d !== 2)) return false;
    for (let p = 0; p < n * n; p++) if (clue[p] >= 0 && count(n, E, p) !== clue[p]) return false;
    const adj = deg.map(() => []); E.forEach((v, e) => { if (v) { const [a, b] = edgeEnds(n, e); adj[a].push(b); adj[b].push(a); } });
    const seen = new Set([s]), st = [s]; while (st.length) { const u = st.pop(); for (const t of adj[u]) if (!seen.has(t)) { seen.add(t); st.push(t); } }
    return seen.size === deg.filter(d => d).length;
  }
  // 칸을 안/밖으로 칠해서 푼다(고리 안쪽은 이어지고 바깥도 판 밖과 이어짐, 꼭짓점에서 대각만 맞닿는 꼴 금지)
  function solve(n, clue, lim = 2) {
    const N = n * n, c = new Array(N).fill(-1); let cnt = 0, first = null, steps = 0;
    const col = (x, y) => x < 0 || y < 0 || x >= n || y >= n ? 0 : c[y * n + x];
    const okClue = p => { if (clue[p] < 0) return true; const x = p % n, y = (p / n) | 0, me = c[p]; if (me < 0) return true; let d = 0, u = 0; for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { const v = col(a, b); if (v < 0) u++; else if (v !== me) d++; } return d <= clue[p] && d + u >= clue[p]; };
    const okCorner = (x, y) => { const a = col(x - 1, y - 1), b = col(x, y - 1), d = col(x - 1, y), e = col(x, y); if (a < 0 || b < 0 || d < 0 || e < 0) return true; return !(a === e && b === d && a !== b); };
    const conn = v => { const cells = []; for (let p = 0; p < N; p++) if (c[p] === v) cells.push(p); if (v === 1 && !cells.length) return false; const seen = new Set(), st = []; if (v === 0) { for (let p = 0; p < N; p++) { const x = p % n, y = (p / n) | 0; if (c[p] === 0 && (x === 0 || y === 0 || x === n - 1 || y === n - 1)) { seen.add(p); st.push(p); } } } else { seen.add(cells[0]); st.push(cells[0]); } while (st.length) { const u = st.pop(); for (const t of nbr(n, u)) if (c[t] === v && !seen.has(t)) { seen.add(t); st.push(t); } } return seen.size === cells.length; };
    const go = i => {
      if (cnt >= lim) return; if (++steps > 300000) { cnt = lim; return; }
      if (i === N) { if (conn(1) && conn(0)) { cnt++; if (!first) first = c.slice(); } return; }
      const x = i % n, y = (i / n) | 0;
      for (const v of [0, 1]) {
        c[i] = v; let ok = okClue(i) && okCorner(x, y) && (x < n - 1 || okCorner(x + 1, y));
        if (ok) for (const q of nbr(n, i)) if (!okClue(q)) { ok = false; break; }
        if (ok && y === n - 1) ok = okCorner(x, y + 1) && (x < n - 1 || okCorner(x + 1, y + 1));
        if (ok) go(i + 1);
      }
      c[i] = -1;
    };
    go(0); return { cnt, first: first && edgesOf(n, first), steps };
  }
  function make(seed) {
    let v = mix("sl1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 400; t++) {
        const N = n * n, inn = new Array(N).fill(0), want = Math.round(N * (0.4 + R(20) / 100));
        inn[R(N)] = 1; let sz = 1;
        const outConn = () => { const seen = new Set(), st = []; for (let p = 0; p < N; p++) { const x = p % n, y = (p / n) | 0; if (!inn[p] && (x === 0 || y === 0 || x === n - 1 || y === n - 1)) { seen.add(p); st.push(p); } } while (st.length) { const u = st.pop(); for (const q of nbr(n, u)) if (!inn[q] && !seen.has(q)) { seen.add(q); st.push(q); } } return seen.size === N - sz; };
        const corner = () => { for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) { const g = (a, b) => a < 0 || b < 0 || a >= n || b >= n ? 0 : inn[b * n + a]; const a = g(x - 1, y - 1), b = g(x, y - 1), d = g(x - 1, y), e = g(x, y); if (a === e && b === d && a !== b) return false; } return true; };
        for (let g = 0; g < 400 && sz < want; g++) { const fr = []; for (let p = 0; p < N; p++) if (!inn[p] && nbr(n, p).some(q => inn[q])) fr.push(p); if (!fr.length) break; const p = fr[R(fr.length)]; inn[p] = 1; sz++; if (!outConn() || !corner()) { inn[p] = 0; sz--; } }
        const E = edgesOf(n, inn), clue = []; for (let p = 0; p < N; p++) clue.push(count(n, E, p));
        // 굴곡이 많아야 한다(네모에 가까우면 버림)
        const len = E.reduce((a, b) => a + b, 0); if (len < 2 * n + 6) continue;
        if (solve(n, clue).cnt !== 1) continue;
        // 숫자 지우기(답이 하나로 남는 동안)
        const ord = []; for (let p = 0; p < N; p++) ord.push(p); for (let i = N - 1; i > 0; i--) { const j = R(i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        for (const p of ord) { const k = clue[p]; clue[p] = -1; if (solve(n, clue).cnt !== 1) clue[p] = k; }
        return { n, clue, sol: E };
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
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => new Array(nE(P.n)).fill(0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 토막 누르기: 빈칸 -> 울타리 -> 안 침(X) -> 빈칸
    function tap(e) { const c = S.cur; e = +e; if (!c || !(e >= 0 && e < c.g.length)) return null; c.g[e] = (c.g[e] + 1) % 3; save(); return c.g[e]; }
    const lines = g => g.map(v => v === 1 ? 1 : 0);
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.g.some(v => v === 1)) return { blank: true };
      if (!valid(P.n, P.clue, lines(c.g))) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const sc = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: sc };
      c.stars += sc; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("정원 울타리 알바", "Garden fence shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "gardenRope");
      K.rpg?.addXP?.(20 + stars * 12, L("정원 울타리 잇기", "Garden fence loop"));
      K.emit("gardenRope", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    // 친구는 가장 많이 틀린 화단 하나의 네 토막을 바로잡아 준다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let best = -1, bo = -1;
      for (let p = 0; p < P.n * P.n; p++) { if (P.clue[p] < 0) continue; let o = 0; for (const e of cellEdges(P.n, p)) if ((c.g[e] === 1) !== !!P.sol[e]) o++; if (o > bo) { bo = o; best = p; } }
      if (best < 0) return null;
      for (const e of cellEdges(P.n, best)) c.g[e] = P.sol[e] ? 1 : 2;
      c.hinted = c.i; save(); return { cell: best, fixed: bo };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "gardenrope"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏵️ 교수회관 앞 정원", "🏵️ Faculty club garden")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 5 ? 54 : 46, M = 14, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#14532d;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const ln = lines(c.g);
      for (let p = 0; p < n * n; p++) {
        if (P.clue[p] < 0) continue; const x = p % n, y = (p / n) | 0, k = count(n, ln, p);
        add("rect", { x: M + x * Z + 6, y: M + y * Z + 6, width: Z - 12, height: Z - 12, rx: 8, fill: "#166534" });
        const tx = add("text", { x: M + x * Z + Z / 2, y: M + y * Z + Z / 2 + 7, "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: k === P.clue[p] ? "#bbf7d0" : k > P.clue[p] ? "#fca5a5" : "#fef9c3" }); tx.textContent = P.clue[p];
      }
      const H = (n + 1) * n;
      for (let e = 0; e < nE(n); e++) {
        const [a, b] = edgeEnds(n, e), W1 = n + 1, x1 = M + (a % W1) * Z, y1 = M + ((a / W1) | 0) * Z, x2 = M + (b % W1) * Z, y2 = M + ((b / W1) | 0) * Z, v = c.g[e];
        const g = add("g", { "data-edge": e, style: "cursor:pointer" }); g.addEventListener("click", () => { tap(e); open(); });
        add("rect", e < H ? { x: x1 + 6, y: y1 - 9, width: Z - 12, height: 18, fill: "transparent" } : { x: x1 - 9, y: y1 + 6, width: 18, height: Z - 12, fill: "transparent" }, g);
        if (v === 1) add("line", { x1, y1, x2, y2, stroke: "#fde68a", "stroke-width": 5, "stroke-linecap": "round" }, g);
        else if (v === 2) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; add("path", { d: `M${mx - 4} ${my - 4}L${mx + 4} ${my + 4}M${mx + 4} ${my - 4}L${mx - 4} ${my + 4}`, stroke: "#fca5a5", "stroke-width": 2 }, g); }
      }
      for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) add("circle", { cx: M + x * Z, cy: M + y * Z, r: 3.5, fill: "#d6d3d1" });
      return sv;
    }
    const doneMsg = z => z.end ? L(`로프 끝을 처음 말뚝에 묶자 화단 둘레가 한 줄로 둘러졌다. 정원 관리인: "숫자 팻말 하나 안 틀렸네요. 다음 주에도 부탁해요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `Tying the rope's end to the first stake closes one loop around the beds. Gardener: "Not a single sign is off. See you next week." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 화단은 다 둘렀어요. 더 넓은 화단으로.", "This bed is fenced. On to the wider one.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`화단 ${c.i + 1}/2. 말뚝 사이에 로프를 걸어 끊김 없는 고리 하나를 만들어요. 고리는 갈라지거나 겹치면 안 되고, 숫자 칸은 둘레에 로프가 걸린 변 수예요. 한 번 누르면 로프, 두 번 누르면 X 표시, 세 번이면 지워요. 틀린 확인 ${c.miss}번.`, `Bed ${c.i + 1}/2. String rope between stakes to make one unbroken loop that never branches or crosses. Each number tells how many of that square's sides carry rope. Tap once for rope, twice for an X, three times to clear. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 로프 당겨 보기", "✅ Pull the rope"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 로프를 하나도 안 걸었어요.", "No rope strung yet."); else if (z) note = L("로프를 당겨 보니 어딘가 끊겼거나 갈라졌거나 팻말 숫자와 안 맞는다. 관리인: \"팻말 하나씩 다시 세 봐요.\"", "Pulling the rope, it's broken, branching, or off from a sign. Gardener: \"Count each sign again.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 팻말 하나 둘레는 내가 맞춰 놨어. "0 둘레엔 X부터, 3은 모서리 쪽부터 봐."`, `${nm(c.friend)}: I set the rope around one sign. "X out everything around a 0 first, and check 3s from the corner side."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 15~18시, 교수회관 앞 정원에서 화단 둘레 로프 울타리 칠 사람을 구해요.", "Wednesdays 15:00-18:00, the faculty club garden hires help roping off the flower beds."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 화단은 다 둘렀어요. 로프 너머로 꽃이 한창이다.", "This week's beds are fenced. Flowers bloom past the rope."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("울타리 작업은 15~18시예요.", "Fence work runs 15:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("정원 관리인: \"새로 심은 데를 사람들이 자꾸 밟아서요. 말뚝 사이로 로프를 한 바퀴 둘러 주세요. 화단 팻말 숫자가 그 칸 몇 변에 로프가 걸리는지예요.\"", "Gardener: \"People keep stepping on the new plantings. Run one loop of rope between the stakes. The number on each sign says how many sides of that square get rope.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🏵️ 로프 받기", "🏵️ Take the rope"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#gardenrope-card")?.remove();
      const box = el("div", "fact"); box.id = "gardenrope-card";
      const b = btn(L("🏵️ 정원 울타리 알바", "🏵️ Garden fence shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🏵️", color: "#166534", t: L("정원 울타리 치는 중", "Roping the garden"), m: L(`화단 ${S.cur.i + 1}/2`, `Bed ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🏵️", color: "#166534", t: L("정원 울타리 알바", "Garden fence shift"), m: L("수 15~18시, 교수회관(N6)", "Wed 15:00-18:00, N6"), go: open, later: h() < 13 };
    });
    K.gardenRope = { open, start, tap, check, reset, hint, cur, valid, solve, make, edgesOf, cellEdges, get state() { return S; } };
  });
})();
