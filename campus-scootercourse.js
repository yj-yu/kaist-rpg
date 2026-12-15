/* campus-scootercourse.js: 🛴 대흥동 주민센터 앞 공터 어린이 킥보드 교실 코스 그리기 봉사. 일요일 14~17시, 주마다 한 번, 대흥 은행 선화 300m 안.
   - 칸 가운데를 잇는 분필 선으로 갈라지지 않는 한 바퀴 코스를 그린다. 원판은 모두 지난다. 흰 원판은 곧게 지나고 바로 앞뒤 칸 중 하나에서 꺾는다. 빨간 원판에선 꺾고 양쪽 다음 칸은 곧게 간다(마슈 퍼즐).
   - 판 둘(6x6, 7x7). 코스는 면 (n-1)x(n-1)을 안팎으로 칠한 둘레로 만들고, 답이 하나로 남는 데까지 원판을 뺀다. 흰 원판, 빨간 원판이 둘 이상씩 있어야 한다.
   - 토막을 누르면 선, X, 지움. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 원판 하나 둘레 토막을 바로잡아 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 scooterCourse {stars, friend, first}
   API: KRPG.scooterCourse = {open(), start(friend), tap(e), check(), reset(), hint(), cur(), valid, solve, make, loopOf, segOf, state}
   저장 "kaist.scootercourse.v1"  끄기 ?scootercourse=0, 시험 ?scootercourseany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]scootercourse=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.scootercourse.v1", ANY = /[?&]scootercourseany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nbr = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  // 길 토막: 칸 p와 오른쪽 칸 사이 가로 토막 y*(n-1)+x, 아래 칸 사이 세로 토막 V + y*n+x
  const nE = n => 2 * n * (n - 1);
  const segOf = (n, p, q) => { if (q < p) [p, q] = [q, p]; const x = p % n, y = (p / n) | 0; return q === p + 1 ? y * (n - 1) + x : n * (n - 1) + y * n + x; };
  const ends = (n, e) => { const V = n * (n - 1); if (e < V) { const y = (e / (n - 1)) | 0, x = e % (n - 1); return [y * n + x, y * n + x + 1]; } e -= V; return [e, e + n]; };
  // 칸마다 이어진 방향 [왼, 오, 위, 아래]
  const dirs = (n, E, p) => { const x = p % n, y = (p / n) | 0; return [x > 0 && E[segOf(n, p, p - 1)], x < n - 1 && E[segOf(n, p, p + 1)], y > 0 && E[segOf(n, p, p - n)], y < n - 1 && E[segOf(n, p, p + n)]].map(v => v ? 1 : 0); };
  const deg = (n, E, p) => dirs(n, E, p).reduce((a, b) => a + b, 0);
  const straight = (n, E, p) => { const d = dirs(n, E, p); return (d[0] && d[1]) || (d[2] && d[3]); };
  // 진주 규칙: 흰 돌(1)은 곧게 지나고 앞뒤 칸 중 하나에서 꺾임, 검은 돌(2)은 꺾이고 양쪽 다음 칸은 곧게
  function pearlOk(n, E, pe, p) {
    if (deg(n, E, p) !== 2) return false; const d = dirs(n, E, p), off = [-1, 1, -n, n], nx = [];
    for (let k = 0; k < 4; k++) if (d[k]) nx.push(p + off[k]);
    if (pe === 1) return straight(n, E, p) && nx.some(q => !straight(n, E, q));
    return !straight(n, E, p) && nx.every(q => straight(n, E, q));
  }
  function valid(n, pr, E) {
    let s = -1, m = 0; for (let p = 0; p < n * n; p++) { const g = deg(n, E, p); if (g !== 0 && g !== 2) return false; if (g) { s = p; m++; } }
    if (!m) return false;
    for (let p = 0; p < n * n; p++) if (pr[p] && !pearlOk(n, E, pr[p], p)) return false;
    const seen = new Set([s]), st = [s]; while (st.length) { const u = st.pop(); for (const q of nbr(n, u)) if (E[segOf(n, u, q)] && !seen.has(q)) { seen.add(q); st.push(q); } }
    return seen.size === m;
  }
  // 고리 = 칸 사이 (n-1)x(n-1) 면 가운데 안쪽 면들의 둘레. 면을 안/밖으로 칠해서 푼다
  function loopOf(n, f) { const m = n - 1, E = new Array(nE(n)).fill(0), F = (x, y) => x < 0 || y < 0 || x >= m || y >= m ? 0 : f[y * m + x]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = y * n + x; if (x < n - 1 && F(x, y - 1) !== F(x, y)) E[segOf(n, p, p + 1)] = 1; if (y < n - 1 && F(x - 1, y) !== F(x, y)) E[segOf(n, p, p + n)] = 1; } return E; }
  function solve(n, pr, lim = 2) {
    const m = n - 1, M = m * m, f = new Array(M).fill(-1); let cnt = 0, first = null, steps = 0;
    const F = (x, y) => x < 0 || y < 0 || x >= m || y >= m ? 0 : f[y * m + x];
    // 칸(점) p에 닿은 네 면: (x-1,y-1) (x,y-1) (x-1,y) (x,y)
    const local = p => { const x = p % n, y = (p / n) | 0, a = F(x - 1, y - 1), b = F(x, y - 1), c = F(x - 1, y), d = F(x, y); if (a < 0 || b < 0 || c < 0 || d < 0) return true; if (a === d && b === c && a !== b) return false; const on = !(a === b && b === c && c === d); if (!pr[p]) return true; if (!on) return false; const st = (a === b && c === d) || (a === c && b === d); return pr[p] === 1 ? st : !st; };
    // 면만 보고 칸의 길 방향 [왼, 오, 위, 아래]
    const dF = p => { const x = p % n, y = (p / n) | 0, a = F(x - 1, y - 1), b = F(x, y - 1), c = F(x - 1, y), d = F(x, y); return [a !== c, b !== d, a !== b, c !== d]; };
    const stF = p => { const d = dF(p); return (d[0] && d[1]) || (d[2] && d[3]); };
    // 진주 p의 넓은 검사는 둘레 면 가운데 마지막(행 순서) 면을 칠할 때 한 번
    const trig = Array.from({ length: M }, () => []); for (let p = 0; p < n * n; p++) if (pr[p]) { const x = p % n, y = (p / n) | 0; trig[Math.min(m - 1, y + 1) * m + Math.min(m - 1, x + 1)].push(p); }
    const wide = p => { const d = dF(p), off = [-1, 1, -n, n], nx = []; for (let k = 0; k < 4; k++) if (d[k]) nx.push(p + off[k]); return pr[p] === 1 ? nx.some(q => !stF(q)) : nx.every(q => stF(q)); };
    const conn = v => { const cells = []; for (let p = 0; p < M; p++) if (f[p] === v) cells.push(p); if (v === 1 && !cells.length) return false; const seen = new Set(), st = []; if (v === 0) { for (let p = 0; p < M; p++) { const x = p % m, y = (p / m) | 0; if (f[p] === 0 && (x === 0 || y === 0 || x === m - 1 || y === m - 1)) { seen.add(p); st.push(p); } } } else { seen.add(cells[0]); st.push(cells[0]); } while (st.length) { const u = st.pop(); for (const t of nbr(m, u)) if (f[t] === v && !seen.has(t)) { seen.add(t); st.push(t); } } return seen.size === cells.length; };
    const go = i => {
      if (cnt >= lim) return; if (++steps > 400000) { cnt = lim; return; }
      if (i === M) { if (conn(1) && conn(0)) { const E = loopOf(n, f); if (valid(n, pr, E)) { cnt++; if (!first) first = E; } } return; }
      const x = i % m, y = (i / m) | 0;
      for (const v of [0, 1]) {
        f[i] = v; let ok = true;
        for (let py = y; py <= y + 1 && ok; py++) for (let px = x; px <= x + 1 && ok; px++) { const p = py * n + px; if (!local(p)) ok = false; }
        if (ok) for (const p of trig[i]) if (!wide(p)) { ok = false; break; }
        if (ok) go(i + 1);
      }
      f[i] = -1;
    };
    go(0); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("ms1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      const m = n - 1, M = m * m;
      for (let t = 0; t < 800; t++) {
        const f = new Array(M).fill(0), want = Math.round(M * (0.45 + R(25) / 100));
        f[R(M)] = 1; let sz = 1;
        const outConn = () => { const seen = new Set(), st = []; for (let p = 0; p < M; p++) { const x = p % m, y = (p / m) | 0; if (!f[p] && (x === 0 || y === 0 || x === m - 1 || y === m - 1)) { seen.add(p); st.push(p); } } while (st.length) { const u = st.pop(); for (const q of nbr(m, u)) if (!f[q] && !seen.has(q)) { seen.add(q); st.push(q); } } return seen.size === M - sz; };
        const corner = () => { for (let y = 0; y <= m; y++) for (let x = 0; x <= m; x++) { const g = (a, b) => a < 0 || b < 0 || a >= m || b >= m ? 0 : f[b * m + a]; const a = g(x - 1, y - 1), b = g(x, y - 1), d = g(x - 1, y), e = g(x, y); if (a === e && b === d && a !== b) return false; } return true; };
        for (let g = 0; g < 400 && sz < want; g++) { const fr = []; for (let p = 0; p < M; p++) if (!f[p] && nbr(m, p).some(q => f[q])) fr.push(p); if (!fr.length) break; const p = fr[R(fr.length)]; f[p] = 1; sz++; if (!outConn() || !corner()) { f[p] = 0; sz--; } }
        const E = loopOf(n, f), pr = new Array(n * n).fill(0);
        for (let p = 0; p < n * n; p++) { if (deg(n, E, p) !== 2) continue; if (pearlOk(n, E, 2, p)) pr[p] = 2; else if (pearlOk(n, E, 1, p)) pr[p] = 1; }
        if (pr.filter(x => x === 2).length < 2 || pr.filter(x => x === 1).length < 2) continue;
        if (solve(n, pr).cnt !== 1) continue;
        const ord = []; for (let p = 0; p < n * n; p++) if (pr[p]) ord.push(p); for (let i = ord.length - 1; i > 0; i--) { const j = R(i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
        for (const p of ord) { const k = pr[p]; pr[p] = 0; if (solve(n, pr).cnt !== 1) pr[p] = k; }
        return { n, pr, sol: E };
      }
      return null;
    };
    const p = one(6), q = one(7);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => new Array(nE(P.n)).fill(0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 토막 누르기: 빈칸 -> 분필 선 -> 안 지남(X) -> 빈칸
    function tap(e) { const c = S.cur; e = +e; if (!c || !(e >= 0 && e < c.g.length)) return null; c.g[e] = (c.g[e] + 1) % 3; save(); return c.g[e]; }
    const lines = g => g.map(v => v === 1 ? 1 : 0);
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.g.some(v => v === 1)) return { blank: true };
      if (!valid(P.n, P.pr, lines(c.g))) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "scooterCourse");
      K.rpg?.addXP?.(25 + stars * 12, L("킥보드 교실 봉사", "Scooter class volunteering"));
      K.emit("scooterCourse", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    // 친구는 가장 많이 틀린 원판 하나 둘레 토막을 바로잡아 준다
    const around = (n, p) => nbr(n, p).map(q => segOf(n, p, q));
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let best = -1, bo = -1;
      for (let p = 0; p < P.n * P.n; p++) { if (!P.pr[p]) continue; let o = 0; for (const e of around(P.n, p)) if ((c.g[e] === 1) !== !!P.sol[e]) o++; if (o > bo) { bo = o; best = p; } }
      if (best < 0) return null;
      for (const e of around(P.n, best)) c.g[e] = P.sol[e] ? 1 : 2;
      c.hinted = c.i; save(); return { cell: best, red: P.pr[best] === 2 };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "scootercourse"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🛴 대흥동 어린이 킥보드 교실", "🛴 Daeheung kids' scooter class")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 6 ? 50 : 44, M = 8, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#44403c;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const cx = p => M + (p % n) * Z + Z / 2, cy = p => M + ((p / n) | 0) * Z + Z / 2;
      for (let p = 0; p < n * n; p++) add("rect", { x: M + (p % n) * Z + 1, y: M + ((p / n) | 0) * Z + 1, width: Z - 2, height: Z - 2, rx: 3, fill: "#57534e" });
      const V = n * (n - 1);
      for (let e = 0; e < nE(n); e++) {
        const [a, b] = ends(n, e), x1 = cx(a), y1 = cy(a), x2 = cx(b), y2 = cy(b), v = c.g[e];
        const g = add("g", { "data-seg": e, style: "cursor:pointer" }); g.addEventListener("click", () => { tap(e); open(); });
        add("rect", e < V ? { x: x1 + 8, y: y1 - 10, width: Z - 16, height: 20, fill: "transparent" } : { x: x1 - 10, y: y1 + 8, width: 20, height: Z - 16, fill: "transparent" }, g);
        if (v === 1) add("line", { x1, y1, x2, y2, stroke: "#f8fafc", "stroke-width": 6, "stroke-linecap": "round" }, g);
        else if (v === 2) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; add("path", { d: `M${mx - 4} ${my - 4}L${mx + 4} ${my + 4}M${mx + 4} ${my - 4}L${mx - 4} ${my + 4}`, stroke: "#fca5a5", "stroke-width": 2 }, g); }
      }
      for (let p = 0; p < n * n; p++) if (P.pr[p]) add("circle", { cx: cx(p), cy: cy(p), r: Z * 0.24, fill: P.pr[p] === 1 ? "#fafaf9" : "#dc2626", stroke: P.pr[p] === 1 ? "#78716c" : "#7f1d1d", "stroke-width": 3, "pointer-events": "none" });
      return sv;
    }
    const doneMsg = z => z.end ? L(`분필 코스가 한 바퀴로 이어지자 아이들이 킥보드를 타고 줄지어 돈다. 흰 원판에선 곧게, 빨간 원판에선 천천히 꺾는다. 강사님: "이 코스면 속도 조절 연습 딱이에요." 별 ${z.end.stars}개, 봉사 2시간.`, `With the chalk course closed into one loop, the kids ride it in a line, straight through white discs and slowing to turn at red ones. Instructor: "Perfect for practicing speed control." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 코스는 통과. 더 큰 공터로.", "This course passes. On to the bigger lot.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`코스 ${c.i + 1}/2. 칸 가운데를 잇는 분필 선으로 갈라지지 않는 한 바퀴 코스를 그려요. 원판은 모두 지나야 해요. 흰 원판에선 곧게 지나가되 바로 앞이나 뒤 칸 하나에선 꺾고, 빨간 원판에선 꺾되 양쪽으로 한 칸씩은 곧게 나가요. 한 번 누르면 선, 두 번 누르면 X, 세 번이면 지워요. 틀린 확인 ${c.miss}번.`, `Course ${c.i + 1}/2. Draw chalk lines between square centers to make one loop that never branches. It must pass every disc. Go straight through white discs, turning on a square right before or after; turn on red discs, going straight for one square on both sides. Tap once for a line, twice for an X, three times to clear. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 시범 주행", "✅ Test ride"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 분필 선을 하나도 안 그렸어요.", "No chalk lines yet."); else if (z) note = L("시범으로 한 바퀴 돌아 보니 코스가 끊겼거나 갈라졌거나 원판 규칙에 안 맞는다. 강사님: \"원판 하나씩 다시 봐요.\"", "On a test lap the course breaks, branches, or misses a disc rule. Instructor: \"Check each disc again.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.red ? L(`${nm(c.friend)}: 빨간 원판 하나 둘레는 내가 그렸어. "빨간 건 벽 쪽으로 못 꺾어. 양쪽 한 칸씩 곧게 나갈 자리가 있어야 해."`, `${nm(c.friend)}: I drew around one red disc. "A red disc can't turn toward a wall. It needs room to go straight one square both ways."`) : L(`${nm(c.friend)}: 흰 원판 하나 둘레는 내가 그렸어. "흰 게 가장자리에 붙으면 가장자리 따라 곧게 갈 수밖에 없어."`, `${nm(c.friend)}: I drew around one white disc. "A white disc on the edge has to run straight along the edge."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 14~17시, 대흥동 주민센터 앞 공터에서 어린이 킥보드 교실 코스 그릴 봉사자를 찾아요.", "Sundays 14:00-17:00, the lot by the Daeheung community center needs volunteers to chalk a kids' scooter course."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 코스는 다 그렸어요. 아이들이 헬멧 쓰고 줄 서 있다.", "This week's courses are drawn. Kids line up in helmets."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("킥보드 교실은 14~17시예요.", "Scooter class runs 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("중구 대흥, 은행, 선화 쪽으로 가요.", "Head to Daeheung, Eunhaeng and Seonhwa in Jung-gu."))); return frame(parts); }
      parts.push(el("p", null, L("강사님: \"흰 원판은 곧게 달리는 연습, 빨간 원판은 꺾는 연습이에요. 원판을 다 지나는 한 바퀴 코스를 분필로 그려 주세요. 꺾기 바로 앞뒤로 곧은 길이 있어야 애들이 안 넘어져요.\"", "Instructor: \"White discs are for riding straight, red ones for turning. Chalk one loop that passes every disc. The kids need a straight stretch right around each turn so they don't tip over.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🛴 분필 받기", "🛴 Take the chalk"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🛴", color: "#dc2626", t: L("킥보드 코스 그리는 중", "Chalking a scooter course"), m: L(`코스 ${S.cur.i + 1}/2`, `Course ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🛴", color: "#dc2626", t: L("킥보드 교실 봉사", "Scooter class volunteering"), m: L("일 14~17시, 대흥 은행 선화", "Sun 14:00-17:00, Daeheung Eunhaeng Seonhwa"), go: open, later: h() < 12 };
    });
    K.scooterCourse = { open, start, tap, check, reset, hint, cur, valid, solve, make, loopOf, segOf, get state() { return S; } };
  });
})();
