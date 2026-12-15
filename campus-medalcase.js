/* campus-medalcase.js: 🥇 관평 전민 주민센터 운동회 메달 진열장 정리 봉사. 금요일 10~13시, 주마다 한 번, 관평 전민 300m 안.
   - 줄마다 1등부터 n등 메달이 하나씩. 흰 점은 이웃 둘의 등수가 하나 차이, 검은 점은 두 배(1과 2는 흰 점), 점이 없으면 둘 다 아님(크롭키 퍼즐, 점은 모두 보임).
   - 판 둘(5x5는 메달 넷을 걸어 둠, 6x6은 답이 하나로 남는 데까지만 걸어 둠, 대개 하나도 없음).
   - 등수를 고르고 칸을 누르면 걸고, 같은 등수를 다시 누르면 내린다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 줄 하나를 걸어 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 medalCase {stars, friend, first}
   API: KRPG.medalCase = {open(), start(friend), pick(v), put(p), check(), reset(), hint(), cur(), dotOf, dotsOf, valid, solve, make, state}
   저장 "kaist.medalcase.v1"  끄기 ?medalcase=0, 시험 ?medalcaseany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]medalcase=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.medalcase.v1", ANY = /[?&]medalcaseany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 이웃 두 칸 사이 점: 1 흰 점(하나 차이), 2 검은 점(두 배), 0 없음. 1과 2는 흰 점
  const dotOf = (a, b) => Math.abs(a - b) === 1 ? 1 : (a === 2 * b || b === 2 * a) ? 2 : 0;
  // 가로 점 y*(n-1)+x (칸 p와 오른쪽), 세로 점 H + y*n+x (칸 p와 아래)
  function dotsOf(n, g) { const H = n * (n - 1), o = new Array(2 * H).fill(0); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = y * n + x; if (x < n - 1) o[y * (n - 1) + x] = dotOf(g[p], g[p + 1]); if (y < n - 1) o[H + p] = dotOf(g[p], g[p + n]); } return o; }
  function valid(P, g) {
    const n = P.n; if (g.some(v => !(v >= 1 && v <= n))) return false;
    for (let i = 0; i < n; i++) { const r = new Set(), c = new Set(); for (let j = 0; j < n; j++) { r.add(g[i * n + j]); c.add(g[j * n + i]); } if (r.size !== n || c.size !== n) return false; }
    for (const [p, v] of P.giv) if (g[p] !== v) return false;
    const d = dotsOf(n, g); return d.every((v, i) => v === P.dots[i]);
  }
  function solve(P, lim = 2) {
    const n = P.n, N = n * n, H = n * (n - 1), g = new Array(N).fill(0), fx = new Map(P.giv); let cnt = 0, first = null, steps = 0;
    const go = p => {
      if (cnt >= lim) return; if (++steps > 300000) { cnt = lim; return; }
      if (p === N) { cnt++; if (!first) first = g.slice(); return; }
      const x = p % n, y = (p / n) | 0;
      for (let v = 1; v <= n; v++) {
        if (fx.has(p) && fx.get(p) !== v) continue;
        let ok = true; for (let k = 0; k < x && ok; k++) if (g[y * n + k] === v) ok = false; for (let k = 0; k < y && ok; k++) if (g[k * n + x] === v) ok = false;
        if (!ok) continue;
        if (x > 0 && dotOf(g[p - 1], v) !== P.dots[y * (n - 1) + x - 1]) continue;
        if (y > 0 && dotOf(g[p - n], v) !== P.dots[H + p - n]) continue;
        g[p] = v; go(p + 1); g[p] = 0;
      }
    };
    go(0); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("kp1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const latin = n => { const g = new Array(n * n).fill(0); const go = p => { if (p === n * n) return true; const x = p % n, y = (p / n) | 0; for (const c of sh([...Array(n)].map((_, i) => i + 1))) { let ok = true; for (let k = 0; k < x; k++) if (g[y * n + k] === c) ok = false; for (let k = 0; k < y; k++) if (g[k * n + x] === c) ok = false; if (!ok) continue; g[p] = c; if (go(p + 1)) return true; } g[p] = 0; return false; }; go(0); return g; };
    const one = (n, minGiv) => {
      for (let t = 0; t < 60; t++) {
        const sol = latin(n), P = { n, dots: dotsOf(n, sol), giv: [] };
        let r = solve(P);
        for (const p of sh([...Array(n * n).keys()])) { if (r.cnt === 1) break; if (r.first && r.first[p] === sol[p]) continue; P.giv.push([p, sol[p]]); r = solve(P); }
        if (r.cnt !== 1) continue;
        for (const s of P.giv.slice()) { const k = P.giv.indexOf(s); P.giv.splice(k, 1); if (solve(P).cnt !== 1) P.giv.splice(k, 0, s); }
        // 쉬운 판은 몇 칸 더 보여 준다
        for (const p of sh([...Array(n * n).keys()])) { if (P.giv.length >= minGiv) break; if (!P.giv.some(s => s[0] === p)) P.giv.push([p, sol[p]]); }
        return { ...P, sol };
      }
      return null;
    };
    const p = one(5, 4), q = one(6, 0);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const MC = ["#facc15", "#d1d5db", "#d97706", "#60a5fa", "#4ade80", "#f472b6"];

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => { const g = new Array(P.n * P.n).fill(0); for (const [p, v] of P.giv) g[p] = v; return g; };
    const locked = (P, p) => P.giv.some(s => s[0] === p);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0]), brush: 1, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(v) { const c = S.cur; v = +v; if (!c || !(v >= 1 && v <= c.ps[c.i].n)) return null; c.brush = v; save(); return v; }
    function put(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n) || locked(P, p)) return null; c.g[p] = c.g[p] === c.brush ? 0 : c.brush; save(); return c.g[p]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (c.g.some(v => !v)) return { blank: true };
      if (!valid(P, c.g)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); c.brush = 1; save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "medalCase");
      K.rpg?.addXP?.(25 + stars * 12, L("운동회 메달 봉사", "Sports day medal volunteering"));
      K.emit("medalCase", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    // 친구는 가장 많이 틀린 줄 하나를 채워 준다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], n = P.n;
      let best = -1, bo = 0; for (let y = 0; y < n; y++) { let o = 0; for (let x = 0; x < n; x++) if (c.g[y * n + x] !== P.sol[y * n + x]) o++; if (o > bo) { bo = o; best = y; } }
      if (best < 0) return null;
      for (let x = 0; x < n; x++) c.g[best * n + x] = P.sol[best * n + x];
      c.hinted = c.i; save(); return { row: best };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "medalcase"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🥇 관평 전민 운동회 메달 진열장", "🥇 Gwanpyeong Jeonmin sports day medal case")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 5 ? 56 : 50, M = 6, W = Z * n + 2 * M, H = n * (n - 1), NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#1e3a8a;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, v = c.g[p], X = M + x * Z, Y = M + y * Z, lk = locked(P, p);
        const g = add("g", { "data-sq": p, style: lk ? "" : "cursor:pointer" }); if (!lk) g.addEventListener("click", () => { put(p); open(); });
        add("rect", { x: X + 2, y: Y + 2, width: Z - 4, height: Z - 4, rx: 5, fill: "#dbeafe" }, g);
        if (v) { add("circle", { cx: X + Z / 2, cy: Y + Z / 2, r: Z * 0.3, fill: MC[v - 1], stroke: lk ? "#0f172a" : "#92400e", "stroke-width": lk ? 3 : 1.5 }, g); add("text", { x: X + Z / 2, y: Y + Z / 2 + 6, "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: "#1f2937" }, g).textContent = v; }
      }
      for (let i = 0; i < 2 * H; i++) {
        const t = P.dots[i]; if (!t) continue; let cx, cy;
        if (i < H) { const y = (i / (n - 1)) | 0, x = i % (n - 1); cx = M + (x + 1) * Z; cy = M + y * Z + Z / 2; } else { const p = i - H, x = p % n, y = (p / n) | 0; cx = M + x * Z + Z / 2; cy = M + (y + 1) * Z; }
        add("circle", { cx, cy, r: 6, fill: t === 1 ? "#ffffff" : "#111827", stroke: t === 1 ? "#111827" : "#ffffff", "stroke-width": 1.5, "pointer-events": "none" });
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 메달을 걸자 진열장 어느 줄을 봐도 1등부터 6등까지 하나씩이고, 점마다 이웃 메달 사이가 딱 맞는다. 통장님: "내년 운동회까지 이대로 둘게요." 별 ${z.end.stars}개, 봉사 2시간.`, `With the last medal hung, every row and column holds one of each place, and every dot matches its neighbors. Neighborhood head: "We'll leave it like this till next year's sports day." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 진열장은 통과. 더 큰 진열장으로.", "This case passes. On to the bigger one.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`진열장 ${c.i + 1}/2. 가로줄, 세로줄마다 1등부터 ${P.n}등 메달이 하나씩 걸려요. 흰 점은 이웃 두 메달 등수가 하나 차이, 검은 점은 한쪽이 다른 쪽의 두 배예요(1과 2는 흰 점). 점이 없으면 둘 다 아니에요. 등수를 고르고 칸을 누르면 걸고, 같은 등수를 다시 누르면 내려요. 틀린 확인 ${c.miss}번.`, `Case ${c.i + 1}/2. Every row and column holds one medal of each place from 1 to ${P.n}. A white dot means the two neighbors differ by one place; a black dot means one is double the other (1 and 2 get white). No dot means neither. Pick a place and tap a square to hang it; tap again with the same place to take it down. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const pr = el("div", "row");
        for (let v = 1; v <= P.n; v++) { const b = btn((c.brush === v ? "✅" : "") + v, () => { pick(v); open(); }); b.dataset.pick = v; b.style.background = MC[v - 1]; b.style.color = "#1f2937"; pr.append(b); }
        parts.push(pr);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 진열 확인", "✅ Check the case"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 빈 고리가 있어요.", "Some hooks are still empty."); else if (z) note = L("통장님이 보시더니 어느 줄에 같은 등수가 둘이거나 점과 안 맞는 데가 있대요. \"점 하나씩 다시 봐요.\"", "The neighborhood head finds a repeated place in a line, or a dot that doesn't fit. \"Check the dots one by one.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 한 줄은 내가 걸었어. "검은 점 옆엔 1, 2, 3, 4, 6만 올 수 있고, 점 없는 자리 옆엔 붙은 등수가 못 와."`, `${nm(c.friend)}: I hung one row. "Only 1, 2, 3, 4 or 6 can sit by a black dot, and neighbors with no dot can't be one apart."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 10~13시, 관평 전민 주민센터에서 운동회 메달 진열장 정리할 봉사자를 찾아요.", "Fridays 10:00-13:00, the Gwanpyeong Jeonmin community center needs volunteers to arrange its sports day medal case."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 진열장은 다 걸었어요. 지나가던 어르신이 자기 메달을 찾아 웃으신다.", "This week's cases are done. A passing elder finds their own medal and smiles."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("메달 정리는 10~13시예요.", "Medal work runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("유성구 관평, 전민 쪽으로 가요.", "Head to Gwanpyeong and Jeonmin in Yuseong-gu."))); return frame(parts); }
      parts.push(el("p", null, L("통장님: \"종목마다 등수 메달을 줄 맞춰 걸었는데 떨어져서 섞였어요. 진열장 고리 사이에 붙여 둔 점 스티커가 남아 있으니 그걸로 맞춰 주세요.\"", "Neighborhood head: \"The medals were hung neatly by event, but they fell and got mixed up. The dot stickers between the hooks are still there, so use those to put them back.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🥇 메달 상자 받기", "🥇 Take the medal box"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🥇", color: "#1e3a8a", t: L("메달 거는 중", "Hanging medals"), m: L(`진열장 ${S.cur.i + 1}/2`, `Case ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🥇", color: "#1e3a8a", t: L("운동회 메달 봉사", "Sports day medal volunteering"), m: L("금 10~13시, 관평 전민", "Fri 10:00-13:00, Gwanpyeong Jeonmin"), go: open, later: h() < 8 };
    });
    K.medalCase = { open, start, pick, put, check, reset, hint, cur, dotOf, dotsOf, valid, solve, make, get state() { return S; } };
  });
})();
