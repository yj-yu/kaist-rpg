/* campus-stallmap.js: ⛱️ 유성 장터 천막 지도 되살리기 봉사. 목요일 9~12시, 주마다 한 번, 유성 온천 300m 안.
   - 장터 칸 지도에 가로나 세로로 긴 천막(길이 1~3칸)이 목록대로 있다. 천막끼리는 대각선으로도 맞닿지 않는다.
   - 줄마다, 칸마다 천막이 차지한 칸 수만 적혀 있고, 몇 칸은 미리 알려 준다(천막 칸 또는 빈 칸). 바이마루(배 찾기) 퍼즐.
   - 답이 하나뿐인 판만 낸다(알려 주는 칸을 답이 하나가 될 때까지 하나씩 더함).
   - 판 둘(6x6 천막 여섯, 7x7 천막 일곱). 칸을 누르면 모름, 천막, 빈 칸 차례. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 틀린 칸 하나를 고치거나 천막 칸 하나를 알려 준다(why stallMap, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 stallMap {stars, friend, first}
   API: KRPG.stallMap = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), solve, verdict, make, state}
   저장 "kaist.stallmap.v1"  끄기 ?stallmap=0, 시험 ?stallmapany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]stallmap=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.stallmap.v1", ANY = /[?&]stallmapany=1\b/.test(location.search), PLACE = "yuseong-center";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 칸 배열 g(1 천막)에서 천막 덩어리 길이들(일자가 아니면 -1)
  function pieces(n, g) {
    const seen = new Set(), out = [];
    for (let v = 0; v < n * n; v++) {
      if (!g[v] || seen.has(v)) continue; const q = [v], cells = []; seen.add(v);
      while (q.length) { const u = q.pop(); cells.push(u); const x = u % n, y = (u / n) | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = x + dx, Y = y + dy, w = Y * n + X; if (X >= 0 && Y >= 0 && X < n && Y < n && g[w] && !seen.has(w)) { seen.add(w); q.push(w); } }); }
      const xs = new Set(cells.map(u => u % n)), ys = new Set(cells.map(u => (u / n) | 0));
      out.push(xs.size === 1 || ys.size === 1 ? cells.length : -1);
    }
    return out.sort((a, b) => b - a);
  }
  const diagTouch = (n, g) => { for (let v = 0; v < n * n; v++) { if (!g[v]) continue; const x = v % n, y = (v / n) | 0; for (const [dx, dy] of [[1, 1], [-1, 1]]) { const X = x + dx, Y = y + dy; if (X >= 0 && X < n && Y < n && g[Y * n + X]) return true; } } return false; };
  // 풀이 수(최대 cap). P: {n, fleet, rows, cols, given: {칸: 1 천막 / 2 빈칸}}
  function solve(P, cap = 2) {
    const { n, fleet, rows, cols, given } = P, g = Array(n * n).fill(0), rs = Array(n).fill(0), cs = Array(n).fill(0);
    let found = 0, sol = null;
    const free = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < n && Y < n && g[Y * n + X]) return false; } return true; };
    const go = (k, minStart) => {
      if (found >= cap) return;
      if (k === fleet.length) {
        for (let i = 0; i < n; i++) if (rs[i] !== rows[i] || cs[i] !== cols[i]) return;
        for (const v in given) if ((given[v] === 1) !== !!g[v]) return;
        found++; if (!sol) sol = g.slice(); return;
      }
      const len = fleet[k], same = k > 0 && fleet[k - 1] === len;
      for (let start = same ? minStart : 0; start < n * n * 2; start++) {
        const v = start >> 1, dir = start & 1, x = v % n, y = (v / n) | 0;
        if (len === 1 && dir) continue;
        const cells = []; let ok = true;
        for (let t = 0; t < len && ok; t++) { const X = dir ? x : x + t, Y = dir ? y + t : y; if (X >= n || Y >= n || given[Y * n + X] === 2 || !free(X, Y)) ok = false; else cells.push([X, Y]); }
        if (!ok) continue;
        const addR = {}, addC = {}; cells.forEach(([X, Y]) => { addR[Y] = (addR[Y] || 0) + 1; addC[X] = (addC[X] || 0) + 1; });
        if (Object.keys(addR).some(Y => rs[Y] + addR[Y] > rows[Y]) || Object.keys(addC).some(X => cs[X] + addC[X] > cols[X])) continue;
        cells.forEach(([X, Y]) => { g[Y * n + X] = 1; rs[Y]++; cs[X]++; });
        go(k + 1, start + 1);
        cells.forEach(([X, Y]) => { g[Y * n + X] = 0; rs[Y]--; cs[X]--; });
      }
    };
    go(0, 0); return { n: found, sol };
  }
  // 판정: 줄 수, 맞닿음, 천막 크기
  function verdict(P, g) {
    const { n, fleet, rows, cols } = P, t = g.map(x => x === 1 ? 1 : 0);
    for (let i = 0; i < n; i++) { let r = 0, c = 0; for (let k = 0; k < n; k++) { r += t[i * n + k]; c += t[k * n + i]; } if (r !== rows[i]) return { ok: false, row: i }; if (c !== cols[i]) return { ok: false, col: i }; }
    if (diagTouch(n, t)) return { ok: false, touch: true };
    const ps = pieces(n, t); if (ps.join() !== fleet.slice().sort((a, b) => b - a).join()) return { ok: false, shape: true };
    return { ok: true };
  }
  function make(seed) {
    let v = mix("sm" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (n, fleet) => {
      for (let t = 0; t < 200; t++) {
        const g = Array(n * n).fill(0); let ok = true;
        for (const len of fleet) {
          let placed = false;
          for (let a = 0; a < 200 && !placed; a++) {
            const dir = R(2), x = R(n), y = R(n), cells = [];
            for (let k = 0; k < len; k++) cells.push(dir ? [x, y + k] : [x + k, y]);
            if (cells.some(([X, Y]) => X >= n || Y >= n)) continue;
            if (cells.some(([X, Y]) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const A = X + dx, B = Y + dy; if (A >= 0 && B >= 0 && A < n && B < n && g[B * n + A]) return true; } return false; })) continue;
            cells.forEach(([X, Y]) => { g[Y * n + X] = 1; }); placed = true;
          }
          if (!placed) { ok = false; break; }
        }
        if (!ok) continue;
        const rows = [], cols = []; for (let i = 0; i < n; i++) { let r = 0, c = 0; for (let k = 0; k < n; k++) { r += g[i * n + k]; c += g[k * n + i]; } rows.push(r); cols.push(c); }
        const P = { n, fleet, rows, cols, given: {} };
        for (let s = 0; s < 12; s++) {
          const r = solve(P); if (r.n === 1) return { ...P, sol: g };
          // 다른 풀이와 갈리는 칸 하나를 알려 줌
          const other = r.sol && r.sol.join() !== g.join() ? r.sol : null;
          let cand = []; if (other) for (let w = 0; w < n * n; w++) if (other[w] !== g[w] && !(w in P.given)) cand.push(w);
          if (!cand.length) for (let w = 0; w < n * n; w++) if (!(w in P.given)) cand.push(w);
          const w = cand[R(cand.length)]; P.given[w] = g[w] ? 1 : 2;
        }
      }
      return null;
    };
    const p = one(6, [3, 2, 2, 1, 1, 1]), q = one(7, [3, 3, 2, 2, 1, 1, 1]);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { const P = c.ps[c.i]; c.g = Array(P.n * P.n).fill(0); for (const w in P.given) c.g[w] = P.given[w]; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(x) {
      const c = S.cur; x = +x; if (!c) return null; const P = c.ps[c.i]; if (!(x >= 0 && x < P.n * P.n) || x in P.given) return null;
      c.g[x] = (c.g[x] + 1) % 3; save(); return c.g[x];
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], v = verdict(P, c.g);
      if (!v.ok) { c.miss++; save(); return { ...v, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "stallMap");
      K.rpg?.addXP?.(25 + stars * 12, L("장터 천막 지도 봉사", "Market tent map volunteering"));
      K.emit("stallMap", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let x = c.g.findIndex((v, k) => (v === 1 && !P.sol[k]) || (v === 2 && P.sol[k])); const fix = x >= 0;
      if (!fix) x = P.sol.findIndex((v, k) => v && c.g[k] !== 1); if (x < 0) return null;
      c.g[x] = P.sol[x] ? 1 : 2; c.hinted = c.i; save(); return { x, fix };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "stallmap"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("⛱️ 장터 천막 지도", "⛱️ Market tent map")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`천막 지도가 되살아났어요. 장터 회장님이 "다음 장날엔 자리싸움 없겠네" 하신다. 별 ${z.end.stars}개, 봉사 2시간.`, `The tent map is restored. The market chair says, "No spot fights next market day." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 구역 지도는 다 맞췄어요. 다음 구역.", "This section matches. Next section.");
    const why = z => z.row != null ? L(`가로 ${z.row + 1}번째 줄 천막 칸 수가 안 맞아요.`, `Row ${z.row + 1} has the wrong number of tent cells.`) : z.col != null ? L(`세로 ${z.col + 1}번째 줄 천막 칸 수가 안 맞아요.`, `Column ${z.col + 1} has the wrong number of tent cells.`) : z.touch ? L("천막끼리 맞닿아 있어요. 대각선도 안 돼요.", "Tents are touching, diagonally too.") : L("천막 크기가 목록과 달라요.", "The tent sizes don't match the list.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n;
        parts.push(el("p", "letter", L(`구역 ${c.i + 1}/2. 천막 목록: ${P.fleet.join(", ")}칸짜리. 천막은 가로나 세로 일자이고 서로 대각선으로도 안 닿아요. 바깥 숫자는 그 줄의 천막 칸 수. 칸을 누르면 모름, 천막, 빈 칸 차례. 틀린 점검 ${c.miss}번.`, `Section ${c.i + 1}/2. Tents: ${P.fleet.join(", ")} cells long. Tents are straight lines and never touch, not even diagonally. Outside numbers count tent cells in that line. Tap: unknown, tent, empty. Wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${n + 1},1fr);gap:3px;max-width:${(n + 1) * 42}px;margin:6px auto`;
        const num = t => { const s = el("div", null, t); s.style.cssText = "display:flex;align-items:center;justify-content:center;font-weight:700;color:#fde047;aspect-ratio:1"; return s; };
        for (let r = 0; r <= n; r++) for (let q = 0; q <= n; q++) {
          if (r === n && q === n) { g.append(el("div")); continue; }
          if (r === n) { g.append(num(String(P.cols[q]))); continue; }
          if (q === n) { g.append(num(String(P.rows[r]))); continue; }
          const x = r * n + q, v = c.g[x], fixed = x in P.given, k = el("button"); k.type = "button"; k.dataset.cell = x;
          k.textContent = v === 1 ? "⛺" : v === 2 ? "~" : "";
          k.style.cssText = `aspect-ratio:1;padding:0;font-size:16px;border-radius:6px;color:#0f172a;border:${fixed ? "2px solid #fde047" : "1px solid #475569"};background:${v === 1 ? "#fdba74" : v === 2 ? "#bae6fd" : "#334155"}`;
          k.onclick = () => { tap(x); open(); };
          g.append(k);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 칸 하나를 ${z.fix ? "고쳤어요" : "천막으로 짚었어요"}. "숫자가 0인 줄부터 다 빈 칸으로 지우고, 큰 천막이 들어갈 데부터 찾아."`, `${nm(c.friend)} ${z.fix ? "fixes a cell" : "marks a tent cell"}. "Clear the zero lines first, then find where the long tents fit."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 9~12시, 유성 장터 상인회에서 잃어버린 천막 지도를 되살릴 봉사자를 찾아요.", "Thursdays 09:00-12:00, the Yuseong market association needs volunteers to rebuild a lost tent map."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 지도는 다 맞췄어요. 상인회 사무실 벽에 붙어 있다.", "This week's map is done. It's pinned on the association office wall."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("천막 지도 봉사는 9~12시예요.", "Tent map volunteering is 09:00-12:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("유성 온천 동네로 가요.", "Head to Yuseong."))); return frame(parts); }
      parts.push(el("p", null, L("상인회장님: \"장날 천막 지도가 비에 젖어 다 번졌어. 줄마다 천막 칸 수랑 몇 군데 기억나는 자리만 남았네. 천막은 서로 안 붙게 쳤으니 그걸로 다시 그려 줄 수 있겠어?\"", "Market chair: \"Rain smeared the market-day tent map. All that's left are tent counts for each line and a few spots we remember. Tents never touch each other. Can you redraw it from that?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("⛱️ 젖은 지도 받기", "⛱️ Take the soggy map"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "⛱️", color: "#fdba74", t: L("천막 지도 그리는 중", "Redrawing the tent map"), m: L(`구역 ${S.cur.i + 1}/2`, `Section ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "⛱️", color: "#fdba74", t: L("장터 천막 지도 봉사", "Market tent map volunteering"), m: L("목 9~12시, 유성 온천", "Thu 09:00-12:00, Yuseong"), go: open, later: h() < 7 };
    });
    K.stallMap = { open, start, tap, check, reset, hint, cur, solve, verdict, make, get state() { return S; } };
  });
})();
