/* campus-blocktray.js: 🟨 도안 관저 어린이집 색 블록 정리함 채우기 봉사. 월요일 10~13시, 주마다 한 번, 도안 관저 300m 안.
   - 6x6 정리함의 가로줄, 세로줄, 2x3 칸막이마다 여섯 색 블록이 하나씩(6x6 스도쿠).
   - 판 둘: 첫 판은 블록 16개를 꽂아 두고, 둘째 판은 답이 하나로 남는 데까지 빼되 칸마다 후보 하나뿐인 칸만 채워서는 안 풀리는 판만 낸다.
   - 색을 고르고 칸을 누르면 넣고, 같은 색을 다시 누르면 뺀다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 칸막이 하나를 채워 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 blockTray {stars, friend, first}
   API: KRPG.blockTray = {open(), start(friend), pick(v), put(p), check(), reset(), hint(), cur(), box, valid, solve, naive, make, state}
   저장 "kaist.blocktray.v1"  끄기 ?blocktray=0, 시험 ?blocktrayany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]blocktray=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.blocktray.v1", ANY = /[?&]blocktrayany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 6x6, 상자는 2줄 x 3칸. 값 1~6, 0은 빈칸
  const box = p => (((p / 6) | 0) >> 1) * 2 + (((p % 6) / 3) | 0);
  const PEERS = Array.from({ length: 36 }, (_, p) => { const o = []; for (let q = 0; q < 36; q++) if (q !== p && ((q / 6 | 0) === (p / 6 | 0) || q % 6 === p % 6 || box(q) === box(p))) o.push(q); return o; });
  const cand = (g, p) => { let m = 0; for (const q of PEERS[p]) if (g[q]) m |= 1 << g[q]; const o = []; for (let v = 1; v <= 6; v++) if (!(m & (1 << v))) o.push(v); return o; };
  function valid(g) { if (g.length !== 36 || g.some(v => !(v >= 1 && v <= 6))) return false; for (let p = 0; p < 36; p++) for (const q of PEERS[p]) if (g[q] === g[p]) return false; return true; }
  function solve(giv, lim = 2) {
    const g = giv.slice(); let cnt = 0, first = null, steps = 0;
    const go = () => {
      if (cnt >= lim) return; if (++steps > 200000) { cnt = lim; return; }
      let bp = -1, bc = null; for (let p = 0; p < 36; p++) if (!g[p]) { const c = cand(g, p); if (!c.length) return; if (!bc || c.length < bc.length) { bc = c; bp = p; if (c.length === 1) break; } }
      if (bp < 0) { cnt++; if (!first) first = g.slice(); return; }
      for (const v of bc) { g[bp] = v; go(); } g[bp] = 0;
    };
    go(); return { cnt, first, steps };
  }
  // 칸마다 후보가 하나뿐인 칸만 채워서 어디까지 가나(쉬운 길)
  function naive(giv) { const g = giv.slice(); for (let more = true; more;) { more = false; for (let p = 0; p < 36; p++) if (!g[p]) { const c = cand(g, p); if (c.length === 1) { g[p] = c[0]; more = true; } } } return g; }
  function make(seed) {
    let v = mix("sd1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const full = () => { const g = new Array(36).fill(0); const go = p => { if (p === 36) return true; for (const x of sh(cand(g, p))) { g[p] = x; if (go(p + 1)) return true; } g[p] = 0; return false; }; go(0); return g; };
    const one = hard => {
      for (let t = 0; t < 60; t++) {
        const sol = full(), giv = sol.slice();
        for (const p of sh([...Array(36).keys()])) { if (!hard && giv.filter(x => x).length <= 16) break; const k = giv[p]; giv[p] = 0; if (solve(giv).cnt !== 1) giv[p] = k; }
        const nv = naive(giv).every(x => x);
        if (hard && nv) continue;
        return { giv, sol };
      }
      return null;
    };
    const p = one(false), q = one(true);
    return p && q ? [p, q] : null;
  }

  const COL = [null, "#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#a855f7"];
  const CN = [null, ["빨강", "red"], ["주황", "orange"], ["노랑", "yellow"], ["초록", "green"], ["파랑", "blue"], ["보라", "purple"]];
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: ps[0].giv.slice(), brush: 1, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(v) { const c = S.cur; v = +v; if (!c || !(v >= 1 && v <= 6)) return null; c.brush = v; save(); return v; }
    function put(p) { const c = S.cur; p = +p; if (!c || !(p >= 0 && p < 36)) return null; const P = c.ps[c.i]; if (P.giv[p]) return null; c.g[p] = c.g[p] === c.brush ? 0 : c.brush; save(); return c.g[p]; }
    function check() {
      const c = S.cur; if (!c) return null;
      if (c.g.some(v => !v)) return { blank: true };
      if (!valid(c.g)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = c.ps[c.i].giv.slice(); c.brush = 1; save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "blockTray");
      K.rpg?.addXP?.(25 + stars * 12, L("어린이집 블록 봉사", "Daycare block volunteering"));
      K.emit("blockTray", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = c.ps[c.i].giv.slice(); save(); return true; }
    // 친구는 가장 많이 비었거나 틀린 상자 하나를 채워 준다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let best = -1, bo = 0; for (let b = 0; b < 6; b++) { let o = 0; for (let p = 0; p < 36; p++) if (box(p) === b && c.g[p] !== P.sol[p]) o++; if (o > bo) { bo = o; best = b; } }
      if (best < 0) return null;
      for (let p = 0; p < 36; p++) if (box(p) === best) c.g[p] = P.sol[p];
      c.hinted = c.i; save(); return { box: best, fixed: bo };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "blocktray"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🟨 도안 관저 어린이집 블록 정리함", "🟨 Doan Gwanjeo daycare block trays")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], Z = 50, M = 6, W = Z * 6 + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#78350f;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      for (let p = 0; p < 36; p++) {
        const x = p % 6, y = (p / 6) | 0, v = c.g[p], X = M + x * Z, Y = M + y * Z, gv = !!P.giv[p];
        const g = add("g", { "data-sq": p, style: gv ? "" : "cursor:pointer" }); if (!gv) g.addEventListener("click", () => { put(p); open(); });
        add("rect", { x: X + 2, y: Y + 2, width: Z - 4, height: Z - 4, rx: 5, fill: "#fef3c7" }, g);
        if (v) { add("rect", { x: X + 8, y: Y + 8, width: Z - 16, height: Z - 16, rx: 4, fill: COL[v], stroke: gv ? "#1c1917" : "none", "stroke-width": 3 }, g); add("text", { x: X + Z / 2, y: Y + Z / 2 + 6, "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: "#fff" }, g).textContent = v; }
      }
      for (let k = 0; k <= 6; k++) { if (k % 3 === 0) add("line", { x1: M + k * Z, y1: M, x2: M + k * Z, y2: M + 6 * Z, stroke: "#1c1917", "stroke-width": 4 }); if (k % 2 === 0) add("line", { x1: M, y1: M + k * Z, x2: M + 6 * Z, y2: M + k * Z, stroke: "#1c1917", "stroke-width": 4 }); }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 블록을 넣자 정리함 어느 줄, 어느 칸, 어느 칸막이를 봐도 여섯 색이 하나씩이다. 선생님: "이제 애들이 색 이름 배우기 딱 좋아요." 별 ${z.end.stars}개, 봉사 2시간.`, `With the last block in, every row, column and compartment holds each of the six colors once. Teacher: "Perfect for teaching color names now." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 정리함은 통과. 다음은 빈칸이 더 많은 정리함이에요.", "This tray passes. The next one has more gaps.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`정리함 ${c.i + 1}/2. 가로줄, 세로줄, 굵은 선 칸막이(2x3)마다 여섯 색 블록이 하나씩 들어가야 해요. 테두리 진한 블록은 이미 꽂혀 있어요. 아래에서 색을 고르고 칸을 누르면 넣고, 같은 색을 다시 누르면 빼요. 틀린 확인 ${c.miss}번.`, `Tray ${c.i + 1}/2. Every row, column and thick-lined compartment (2x3) needs each of the six colors exactly once. Dark-edged blocks are already in place. Pick a color below and tap a square to drop it in; tap again with the same color to take it out. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const pr = el("div", "row");
        for (let v = 1; v <= 6; v++) { const b = btn((c.brush === v ? "✅" : "") + v, () => { pick(v); open(); }); b.dataset.pick = v; b.style.background = COL[v]; b.title = L(CN[v][0], CN[v][1]); pr.append(b); }
        parts.push(pr);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 정리 확인", "✅ Check tray"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 빈칸이 있어요.", "Some squares are still empty."); else if (z) note = L("선생님이 보시더니 어느 줄이나 칸막이에 같은 색이 둘 들어갔대요. \"한 줄씩 다시 봐요.\"", "The teacher spots a repeated color in some line or compartment. \"Check one line at a time.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 칸막이 하나는 내가 채웠어. "칸마다 들어갈 색이 하나뿐인 데만 보지 말고, 한 줄에서 이 색이 갈 데가 한 칸뿐인 곳도 찾아봐."`, `${nm(c.friend)}: I filled one compartment. "Don't just look for squares with one possible color. Look for a color that has only one place to go in a line."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 10~13시, 도안 관저 어린이집에서 블록 정리함 채울 봉사자를 찾아요.", "Mondays 10:00-13:00, a Doan Gwanjeo daycare needs volunteers to refill its block trays."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 정리함은 다 채웠어요. 아이들이 색 이름을 외치며 블록을 쌓는다.", "This week's trays are full. The kids shout color names as they stack."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("블록 정리는 10~13시예요.", "Block sorting runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("서구 도안, 관저 쪽으로 가요.", "Head to Doan and Gwanjeo in Seo-gu."))); return frame(parts); }
      parts.push(el("p", null, L("선생님: \"색 배우기 정리함이에요. 줄마다, 칸막이마다 여섯 색이 하나씩 있어야 아이들이 헷갈리지 않아요. 몇 개는 꽂혀 있으니 나머지를 채워 주세요.\"", "Teacher: \"These are color-learning trays. Each line and compartment needs all six colors once so the kids don't get mixed up. A few are in already, please fill the rest.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🟨 정리함 받기", "🟨 Take the trays"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🟨", color: "#eab308", t: L("블록 정리함 채우는 중", "Filling block trays"), m: L(`정리함 ${S.cur.i + 1}/2`, `Tray ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🟨", color: "#eab308", t: L("어린이집 블록 봉사", "Daycare block volunteering"), m: L("월 10~13시, 도안 관저", "Mon 10:00-13:00, Doan Gwanjeo"), go: open, later: h() < 8 };
    });
    K.blockTray = { open, start, pick, put, check, reset, hint, cur, box, valid, solve, naive, make, get state() { return S; } };
  });
})();
