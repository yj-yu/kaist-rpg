/* campus-cableduct.js: 🩻 fMRI 센터(N23) 촬영실 바닥 케이블 덕트 깔기 알바. 월요일 14~17시, 주마다 한 번, 건물 카드.
   - 왼쪽 조종실 입구에서 아래 촬영기 출구까지 덕트 한 줄. 위 숫자는 세로줄, 오른쪽 숫자는 가로줄의 덕트 칸 수(Tracks). 몇 칸은 모양이 깔려 있다.
   - 판 둘(6x6, 7x7). 무작위 길을 만들고 다른 답이 갈라지는 곳에 깔린 칸을 더한 뒤 필요 없는 칸은 뺀다(넷 이하).
   - 칸 사이를 누르면 덕트를 잇거나 떼고, 칸 가운데를 누르면 빈 칸 표시. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 처음 틀린 곳부터 다섯 칸을 이어 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 cableDuct {stars, friend, first, pay}
   API: KRPG.cableDuct = {open(), start(friend), tapEdge(e), tapCell(p), check(), reset(), hint(), cur(), edgeId, toEdges, valid, solve, make, state}
   저장 "kaist.cableduct.v1"  끄기 ?cableduct=0, 시험 ?cableductany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cableduct=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.cableduct.v1", ANY = /[?&]cableductany=1\b/.test(location.search), CODE = "N23";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 케이블 덕트(Tracks): 입구 칸 A에서 출구 칸 B까지 이어진 한 줄. 줄마다, 칸마다 덕트 칸 수(rs, cs). 몇 칸은 모양(gv[p] = 방향 비트)이 주어짐.
  // 방향 0 위, 1 오른쪽, 2 아래, 3 왼쪽
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  const step = (n, p, d) => { const x = p % n + DX[d], y = ((p / n) | 0) + DY[d]; return x < 0 || y < 0 || x >= n || y >= n ? -1 : y * n + x; };
  // 칸 사이 선 번호: 가로 이웃 (x,y)-(x+1,y)는 y*(n-1)+x, 세로 이웃 (x,y)-(x,y+1)는 n*(n-1)+y*n+x
  function edgeId(n, p, d) {
    const q = step(n, p, d); if (q < 0) return -1;
    const a = Math.min(p, q), x = a % n, y = (a / n) | 0;
    return d === 1 || d === 3 ? y * (n - 1) + x : n * (n - 1) + y * n + x;
  }
  const nEdges = n => 2 * n * (n - 1);
  // 칸마다 이어진 방향 비트(입구, 출구 바깥 쪽 포함)
  function masks(P, E) {
    const n = P.n, m = new Array(n * n).fill(0);
    for (let p = 0; p < n * n; p++) for (let d = 0; d < 4; d++) { const e = edgeId(n, p, d); if (e >= 0 && E[e]) m[p] |= 1 << d; }
    m[P.a] |= 1 << P.ad; m[P.b] |= 1 << P.bd; return m;
  }
  const bits = v => (v & 1) + (v >> 1 & 1) + (v >> 2 & 1) + (v >> 3 & 1);
  function valid(P, E) {
    const n = P.n, m = masks(P, E), rs = new Array(n).fill(0), cs = new Array(n).fill(0);
    for (let p = 0; p < n * n; p++) { const k = bits(m[p]); if (k && k !== 2) return false; if (k) { rs[(p / n) | 0]++; cs[p % n]++; } if (P.gv[p] && P.gv[p] !== m[p]) return false; }
    if (rs.some((v, i) => v !== P.rs[i]) || cs.some((v, i) => v !== P.cs[i])) return false;
    // A에서 따라가 B로 나가고, 덕트 칸을 다 지나야(고리 없음)
    let p = P.a, from = P.ad, cnt = 0;
    for (let g = 0; g <= n * n; g++) {
      cnt++; const out = [0, 1, 2, 3].find(d => d !== from && (m[p] >> d & 1));
      if (p === P.b && out === P.bd) break;
      const q = step(n, p, out); if (q < 0) return false; from = (out + 2) % 4; p = q;
    }
    return p === P.b && cnt === rs.reduce((a, b) => a + b, 0);
  }
  function solve(P, lim = 2) {
    const n = P.n, N = n * n, rs = new Array(n).fill(0), cs = new Array(n).fill(0), used = new Array(N).fill(false), path = [];
    const total = P.rs.reduce((a, b) => a + b, 0), gl = []; P.gv.forEach((g, p) => { if (g) gl.push(p); });
    let cnt = 0, first = null, steps = 0;
    const go = (p, from) => {
      if (cnt >= lim) return; if (++steps > 500000) { cnt = lim; return; }
      const y = (p / n) | 0, x = p % n;
      if (used[p] || rs[y] >= P.rs[y] || cs[x] >= P.cs[x]) return;
      used[p] = true; rs[y]++; cs[x]++; path.push(p);
      const g = P.gv[p];
      if (g && !(g >> from & 1)) { /* 주어진 모양과 들어온 쪽이 다름 */ }
      else if (p === P.b) {
        if ((!g || g === ((1 << from) | (1 << P.bd))) && path.length === total && rs.every((v, i) => v === P.rs[i]) && cs.every((v, i) => v === P.cs[i]) && gl.every(q => used[q])) { cnt++; if (!first) first = path.slice(); }
      } else if (path.length < total) {
        // 남은 줄 칸 수가 남은 길이보다 크면 안 됨(아래 줄 가운데 아직 모자란 칸 수 합)
        for (let d = 0; d < 4; d++) {
          if (d === from) continue; if (g && g !== ((1 << from) | (1 << d))) continue;
          const q = step(n, p, d); if (q < 0) continue;
          go(q, (d + 2) % 4); if (cnt >= lim) break;
        }
      }
      used[p] = false; rs[y]--; cs[x]--; path.pop();
    };
    go(P.a, P.ad); return { cnt, first, steps };
  }
  // 길 순서 칸들로 선 배열 만들기
  function toEdges(n, path) { const E = new Array(nEdges(n)).fill(0); for (let i = 0; i + 1 < path.length; i++) { const p = path[i], q = path[i + 1]; const d = [0, 1, 2, 3].find(d => step(n, p, d) === q); E[edgeId(n, p, d)] = 1; } return E; }
  function make(seed) {
    let s0 = mix("cd1" + seed); const R = q => { s0 = Math.imul(s0 ^ (s0 >>> 15), 2246822507) >>> 0; s0 = (s0 ^ (s0 >>> 13)) >>> 0; return s0 % q; };
    const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const one = n => {
      const N = n * n;
      for (let t = 0; t < 500; t++) {
        // 입구: 왼쪽 변 무작위 칸, 출구: 아래나 오른쪽 변
        const a = R(n) * n, ad = 3, bside = 0, lo = Math.floor(N * 0.4), hi = Math.floor(N * 0.62);
        const used = new Array(N).fill(false), path = []; let steps = 0, res = null;
        const isB = p => bside ? p % n === n - 1 : ((p / n) | 0) === n - 1;
        const go = p => {
          if (res || ++steps > 4000) return; used[p] = true; path.push(p);
          if (path.length >= lo && isB(p) && path.length <= hi) { res = path.slice(); return; }
          if (path.length < hi) for (const d of sh([0, 1, 2, 3])) { const q = step(n, p, d); if (q >= 0 && !used[q]) { go(q); if (res) return; } }
          used[p] = false; path.pop();
        };
        go(a); if (!res) continue;
        const b = res[res.length - 1], bd = bside ? 1 : 2;
        const rs = new Array(n).fill(0), cs = new Array(n).fill(0); res.forEach(p => { rs[(p / n) | 0]++; cs[p % n]++; });
        const gv = new Array(N).fill(0), P = { n, a, ad, b, bd, rs, cs, gv };
        const shape = i => { const p = res[i]; let m = 0; for (const q of [res[i - 1], res[i + 1]]) { if (q == null) continue; m |= 1 << [0, 1, 2, 3].find(d => step(n, p, d) === q); } if (i === 0) m |= 1 << ad; if (i === res.length - 1) m |= 1 << bd; return m; };
        // 다른 답이 갈라지는 곳에 모양 하나씩
        let guard = 0, bad = false;
        for (;;) {
          const r = solve(P, 2); if (r.cnt === 1) break; if (r.cnt === 0 || guard++ > 6) { bad = true; break; }
          const alt = r.first && r.first.join() !== res.join() ? r.first : null;
          let i = alt ? alt.findIndex((p, k) => p !== res[k]) : 1 + R(res.length - 2); if (i < 1) i = 1 + R(res.length - 2);
          i = Math.min(res.length - 2, i + R(2)); gv[res[i]] = shape(i);
        }
        if (bad) continue;
        for (const p of sh(gv.map((g, p) => g ? p : -1).filter(p => p >= 0))) { const o = gv[p]; gv[p] = 0; if (solve(P).cnt !== 1) gv[p] = o; }
        if (gv.filter(Boolean).length > 4) continue;
        return { ...P, path: res };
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
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    // 깔려 있는 칸의 선은 처음부터 이어 두고 잠근다
    const lockedEdges = P => { const s = new Set(); P.gv.forEach((g, p) => { if (!g) return; for (let k = 0; k < 4; k++) if (g >> k & 1) { const e = edgeId(P.n, p, k); if (e >= 0) s.add(e); } }); return s; };
    const fresh = P => { const E = new Array(nEdges(P.n)).fill(0); lockedEdges(P).forEach(e => E[e] = 1); return E; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, E: fresh(ps[0]), x: [], stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tapEdge(e) { const c = S.cur; e = +e; if (!c) return null; const P = c.ps[c.i]; if (!(e >= 0 && e < nEdges(P.n)) || lockedEdges(P).has(e)) return null; c.E[e] = c.E[e] ? 0 : 1; save(); return c.E[e]; }
    function tapCell(p) { const c = S.cur; p = +p; if (!c) return null; const i = c.x.indexOf(p); if (i >= 0) c.x.splice(i, 1); else c.x.push(p); save(); return i < 0; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], lk = lockedEdges(P);
      if (!c.E.some((v, e) => v && !lk.has(e))) return { blank: true };
      if (!valid(P, c.E)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.E = fresh(c.ps[c.i]); c.x = []; save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("케이블 덕트 알바", "Cable duct shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "cableDuct");
      K.rpg?.addXP?.(20 + stars * 12, L("촬영실 케이블 덕트", "Scanner room cable ducts"));
      K.emit("cableDuct", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.E = fresh(c.ps[c.i]); c.x = []; save(); return true; }
    // 친구는 입구부터 따라가다 처음 어긋난 곳에서 다섯 칸을 이어 준다(길 밖 선은 그 칸들 둘레만 걷어 냄)
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], pa = P.path, n = P.n;
      const eAt = i => edgeId(n, pa[i], [0, 1, 2, 3].find(k => step(n, pa[i], k) === pa[i + 1]));
      const k0 = pa.findIndex((p, i) => i < pa.length - 1 && !c.E[eAt(i)]); if (k0 < 0) return null;
      const on = new Set(); for (let i = 0; i < pa.length - 1; i++) on.add(eAt(i));
      for (let i = k0; i < Math.min(pa.length - 1, k0 + 5); i++) { c.E[eAt(i)] = 1; for (const p of [pa[i], pa[i + 1]]) for (let k = 0; k < 4; k++) { const e = edgeId(n, p, k); if (e >= 0 && !on.has(e)) c.E[e] = 0; } }
      c.hinted = c.i; save(); return { from: k0 };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cableduct"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🩻 fMRI 센터 촬영실 바닥", "🩻 fMRI center scanner room floor")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 6 ? 46 : 40, M = 28, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#e2e8f0;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const cx = p => M + (p % n) * Z + Z / 2, cy = p => M + ((p / n) | 0) * Z + Z / 2, lk = lockedEdges(P);
      const m = masks(P, c.E), rs = new Array(n).fill(0), cs = new Array(n).fill(0);
      for (let p = 0; p < n * n; p++) if (m[p]) { rs[(p / n) | 0]++; cs[p % n]++; }
      for (let p = 0; p < n * n; p++) {
        const X = M + (p % n) * Z, Y = M + ((p / n) | 0) * Z;
        const g = add("g", { "data-sq": p, style: "cursor:pointer" }); g.addEventListener("click", () => { tapCell(p); open(); });
        add("rect", { x: X, y: Y, width: Z, height: Z, fill: P.gv[p] ? "#cbd5e1" : "#f8fafc", stroke: "#94a3b8", "stroke-width": 0.8 }, g);
        if (c.x.includes(p)) add("text", { x: X + Z / 2, y: Y + Z / 2 + 6, "text-anchor": "middle", "font-size": 16, fill: "#94a3b8" }, g).textContent = "✕";
      }
      // 덕트 선(판 다 그린 뒤)
      const seg = (x1, y1, x2, y2, col) => add("line", { x1, y1, x2, y2, stroke: col, "stroke-width": 7, "stroke-linecap": "round", "pointer-events": "none" });
      for (let p = 0; p < n * n; p++) for (const k of [1, 2]) { const e = edgeId(n, p, k); if (e >= 0 && c.E[e]) { const q = step(n, p, k); seg(cx(p), cy(p), cx(q), cy(q), lk.has(e) ? "#334155" : "#f59e0b"); } }
      seg(M - 6, cy(P.a), cx(P.a), cy(P.a), "#334155"); seg(cx(P.b), cy(P.b), cx(P.b), W - M + 6, "#334155");
      add("text", { x: M / 2, y: cy(P.a) + 6, "text-anchor": "middle", "font-size": 16, "pointer-events": "none" }).textContent = "🖥️";
      add("text", { x: cx(P.b), y: W - 6, "text-anchor": "middle", "font-size": 16, "pointer-events": "none" }).textContent = "🧲";
      // 칸 사이 누를 자리(위에)
      for (let p = 0; p < n * n; p++) for (const k of [1, 2]) {
        const e = edgeId(n, p, k); if (e < 0) continue; const q = step(n, p, k), mx = (cx(p) + cx(q)) / 2, my = (cy(p) + cy(q)) / 2, w = k === 1 ? Z * 0.36 : Z * 0.7, hh = k === 1 ? Z * 0.7 : Z * 0.36;
        const g = add("g", { "data-edge": e, style: "cursor:pointer" }); g.addEventListener("click", ev => { ev.stopPropagation(); tapEdge(e); open(); });
        add("rect", { x: mx - w / 2, y: my - hh / 2, width: w, height: hh, fill: "transparent" }, g);
      }
      // 숫자: 위는 세로줄, 오른쪽은 가로줄
      const tag = (x, y, want, got) => { add("text", { x, y, "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: got === want ? "#15803d" : got > want ? "#b91c1c" : "#1e293b", "pointer-events": "none" }).textContent = want; };
      for (let i = 0; i < n; i++) { tag(M + i * Z + Z / 2, M - 8, P.cs[i], cs[i]); tag(W - M / 2, M + i * Z + Z / 2 + 6, P.rs[i], rs[i]); }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 덕트 뚜껑을 닫고 전원을 넣자 조종실 화면에 촬영기 신호가 깨끗하게 들어온다. 연구원: "발에 걸리는 선이 하나도 없네요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `With the last duct lid closed and power on, the scanner signal comes through clean on the console. Researcher: "Not a single cable to trip on." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 방은 통과. 옆 촬영실로.", "This room passes. On to the next scanner room.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`촬영실 ${c.i + 1}/2. 🖥️ 조종실에서 🧲 촬영기까지 덕트를 한 줄로 깔아요(갈라지거나 고리가 생기면 안 돼요). 위 숫자는 세로줄, 오른쪽 숫자는 가로줄에 덕트가 지나는 칸 수예요. 회색 칸은 이미 깔린 덕트예요. 칸 사이를 누르면 잇거나 떼고, 칸 가운데를 누르면 빈 칸 표시. 틀린 확인 ${c.miss}번.`, `Room ${c.i + 1}/2. Lay one duct from the 🖥️ console to the 🧲 scanner (no branches, no loops). Numbers on top count duct squares in each column, numbers on the right in each row. Gray squares already have duct. Tap between squares to link or unlink, tap a square's center to mark it empty. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 전원 넣어 보기", "✅ Power it up"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 덕트를 하나도 안 깔았어요.", "No duct laid yet."); else if (z) note = L("전원을 넣어 보니 신호가 안 들어온다. 연구원: \"한 줄로 이어졌는지, 줄마다 칸 수가 맞는지 다시 봐요.\"", "Power on, but no signal. Researcher: \"Check it's one unbroken line and every row and column count matches.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 처음 끊긴 데서부터 다섯 칸은 내가 깔았어. "숫자가 0인 줄은 통째로 비워 두고, 숫자가 꽉 찬 줄은 통째로 채워. 그다음은 막다른 칸이 없게."`, `${nm(c.friend)}: I laid five squares from where it first broke off. "Leave 0 lines empty and full lines full. After that, never leave a dead end."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 14~17시, fMRI 센터에서 촬영실 바닥 케이블 덕트 깔 사람을 구해요.", "Mondays 14:00-17:00, the fMRI center hires help laying cable ducts in the scanner rooms."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 덕트는 다 깔았어요. 촬영실 바닥이 말끔하다.", "This week's ducts are laid. The scanner room floors are spotless."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("덕트 작업은 14~17시예요.", "Duct work runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"촬영 장비를 바꾸면서 바닥 덕트를 새로 까는데 도면이 칸 수만 남았어요. 조종실에서 촬영기까지 한 줄이면 되고, 줄마다 몇 칸 지나가는지는 맞아요.\"", "Researcher: \"We're relaying floor ducts for the new scanner, but only the square counts survived on the plan. One line from the console to the scanner, and the per-line counts are right.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🩻 도면 받기", "🩻 Take the plan"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#cableduct-card")?.remove();
      const box = el("div", "fact"); box.id = "cableduct-card";
      const b = btn(L("🩻 케이블 덕트 알바", "🩻 Cable duct shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🩻", color: "#475569", t: L("케이블 덕트 까는 중", "Laying cable ducts"), m: L(`촬영실 ${S.cur.i + 1}/2`, `Room ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🩻", color: "#475569", t: L("케이블 덕트 알바", "Cable duct shift"), m: L("월 14~17시, fMRI 센터(N23)", "Mon 14:00-17:00, N23"), go: open, later: h() < 12 };
    });
    K.cableDuct = { open, start, tapEdge, tapCell, check, reset, hint, cur, edgeId, toEdges, valid, solve, make, get state() { return S; } };
  });
})();
