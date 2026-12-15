/* campus-lanternpost.js: ↗️ 유성 온천거리 등불 행렬 길 표지 봉사. 화요일 18~21시, 주마다 한 번, 유성 동네 300m 안.
   - 등불 기둥마다 다음 기둥 쪽을 가리키는 화살표(여덟 방향, 거리는 모름). 1번부터 화살표를 따라 모든 기둥을 한 번씩 지나 끝 기둥까지 잇는다(Signpost).
   - 판 둘(5x5, 6x6). 여왕 이동으로 모든 칸을 지나는 무작위 길을 만들고, 다른 답이 갈라지는 곳에 번호를 더한 뒤 필요 없는 번호는 뺀다.
   - 기둥을 누르고 화살표 쪽 기둥을 누르면 잇는다. 고른 기둥을 다시 누르면 그 줄을 푼다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 처음 틀린 곳부터 네 줄을 이어 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 lanternPost {stars, friend, first}
   API: KRPG.lanternPost = {open(), start(friend), tap(p), check(), reset(), hint(), cur(), line, dirTo, valid, solve, make, state}
   저장 "kaist.lanternpost.v1"  끄기 ?lanternpost=0, 시험 ?lanternpostany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lanternpost=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.lanternpost.v1", ANY = /[?&]lanternpostany=1\b/.test(location.search), PLACE = "yuseong-center";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 등불 기둥마다 다음 기둥 쪽 화살표(여덟 방향). 1번부터 화살표를 따라 모든 기둥을 한 번씩 지나 마지막 기둥까지(Signpost).
  const DX = [0, 1, 1, 1, 0, -1, -1, -1], DY = [-1, -1, 0, 1, 1, 1, 0, -1];
  // p에서 화살표 방향으로 보이는 칸들
  function line(n, p, a) { const o = []; let x = p % n + DX[a], y = ((p / n) | 0) + DY[a]; while (x >= 0 && y >= 0 && x < n && y < n) { o.push(y * n + x); x += DX[a]; y += DY[a]; } return o; }
  function dirTo(n, p, q) { const dx = q % n - p % n, dy = ((q / n) | 0) - ((p / n) | 0); if (!dx && !dy) return -1; if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return -1; const sx = Math.sign(dx), sy = Math.sign(dy); for (let a = 0; a < 8; a++) if (DX[a] === sx && DY[a] === sy) return a; return -1; }
  // nx[p] = 다음 칸. 1번 칸부터 따라가 모두 지나고 번호가 맞으면 통과
  function valid(P, nx) {
    const n = P.n, N = n * n, seen = new Set(); let p = P.ord[0];
    for (let k = 1; k <= N; k++) {
      if (p == null || p < 0 || seen.has(p)) return false; seen.add(p);
      if (P.giv[p] && P.giv[p] !== k) return false;
      if (k === N) return p === P.ord[N - 1];
      const q = nx[p]; if (q == null || q < 0 || P.arr[p] !== dirTo(n, p, q)) return false;
      p = q;
    }
    return false;
  }
  function solve(P, lim = 2) {
    const n = P.n, N = n * n, at = new Array(N + 1).fill(-1), used = new Array(N).fill(false), ord = []; let cnt = 0, first = null, steps = 0;
    P.giv.forEach((g, p) => { if (g) at[g] = p; });
    const L = Array.from({ length: N }, (_, p) => P.arr[p] >= 0 ? line(n, p, P.arr[p]) : []);
    const go = (p, k) => {
      if (cnt >= lim) return; if (++steps > 400000) { cnt = lim; return; }
      used[p] = true; ord.push(p);
      if (k === N) { cnt++; if (!first) first = ord.slice(); }
      else {
        const want = at[k + 1];
        for (const q of L[p]) { if (used[q] || (want >= 0 && q !== want) || (P.giv[q] && P.giv[q] !== k + 1)) continue; go(q, k + 1); if (cnt >= lim) break; }
      }
      used[p] = false; ord.pop();
    };
    go(P.ord[0], 1); return { cnt, first, steps };
  }
  function make(seed) {
    let s0 = mix("lp1" + seed); const R = q => { s0 = Math.imul(s0 ^ (s0 >>> 15), 2246822507) >>> 0; s0 = (s0 ^ (s0 >>> 13)) >>> 0; return s0 % q; };
    const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const one = n => {
      const N = n * n;
      for (let t = 0; t < 400; t++) {
        // 무작위 해밀턴 길(여왕 이동, 갈 곳 적은 칸 먼저 + 무작위)
        const used = new Array(N).fill(false), ord = []; let steps = 0;
        const moves = p => { const o = []; for (let a = 0; a < 8; a++) for (const q of line(n, p, a)) if (!used[q]) o.push(q); return o; };
        const go = p => {
          used[p] = true; ord.push(p); if (ord.length === N) return true; if (++steps > 20000) return false;
          const ms = sh(moves(p)).map(q => [q, moves(q).length + R(4)]).sort((a, b) => a[1] - b[1]);
          for (const [q] of ms.slice(0, 4)) if (go(q)) return true;
          used[p] = false; ord.pop(); return false;
        };
        if (!go(R(N))) continue;
        const arr = new Array(N).fill(-1); for (let k = 0; k < N - 1; k++) arr[ord[k]] = dirTo(n, ord[k], ord[k + 1]);
        const giv = new Array(N).fill(0); giv[ord[0]] = 1; giv[ord[N - 1]] = N;
        const P = { n, arr, giv, ord };
        // 답이 하나가 될 때까지 번호를 더하고, 필요 없는 번호는 뺀다(처음과 끝은 남김)
        let guard = 0;
        for (;;) {
          const r = solve(P, 2); if (r.cnt === 1 || guard++ > N) break;
          // 다른 답이 처음 갈라지는 곳 근처에 번호 하나
          const alt = r.first && r.first.join() === ord.join() ? null : r.first;
          let k = alt ? alt.findIndex((p, i) => p !== ord[i]) : 1 + R(N - 2);
          if (k < 1 || k > N - 2) k = 1 + R(N - 2); else k = Math.min(N - 2, k + R(3));
          giv[ord[k]] = k + 1;
        }
        if (solve(P).cnt !== 1) continue;
        for (const k of sh([...Array(N - 2).keys()].map(i => i + 1))) { const p = ord[k]; if (!giv[p]) continue; giv[p] = 0; if (solve(P).cnt !== 1) giv[p] = k + 1; }
        const shown = giv.filter(Boolean).length;
        // 번호가 너무 많으면 그냥 따라가기라 다시
        if (shown > Math.floor(N / 3)) continue;
        return P;
      }
      return null;
    };
    const p = one(5), q = one(6);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 19, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 18 && h() < 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    // nx[p] 다음 칸(-1 없음), sel 고른 칸
    const fresh = P => new Array(P.n * P.n).fill(-1);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, nx: fresh(ps[0]), sel: -1, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 기둥 누르기: 고르기, 화살표 쪽 기둥이면 잇기, 고른 기둥 다시 누르면 그 줄 풀기
    function tap(p) {
      const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i], N = P.n * P.n; if (!(p >= 0 && p < N)) return null;
      const s = c.sel;
      if (s < 0 || s === p) { if (s === p) { c.nx[p] = -1; c.sel = -1; } else if (P.arr[p] >= 0) c.sel = p; save(); return { sel: c.sel }; }
      if (dirTo(P.n, s, p) === P.arr[s] && p !== P.ord[0]) {
        for (let r = 0; r < N; r++) if (c.nx[r] === p) c.nx[r] = -1;
        c.nx[s] = p; c.sel = -1; save(); return { link: [s, p] };
      }
      c.sel = P.arr[p] >= 0 ? p : -1; save(); return { sel: c.sel };
    }
    // 번호 매기기: 1번과 주어진 번호에서 이어진 줄을 따라
    function numbers(P, nx) {
      const N = P.n * P.n, num = new Array(N).fill(0);
      P.giv.forEach((g, p) => { if (!g) return; let q = p, k = g; const seen = new Set(); while (q >= 0 && !seen.has(q) && k <= N) { seen.add(q); if (!num[q]) num[q] = k; q = nx[q]; k++; } });
      return num;
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.nx.some(q => q >= 0)) return { blank: true };
      if (!valid(P, c.nx)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.nx = fresh(c.ps[c.i]); c.sel = -1; save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "lanternPost");
      K.rpg?.addXP?.(25 + stars * 12, L("등불 행렬 길 봉사", "Lantern parade route volunteering"));
      K.emit("lanternPost", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.nx = fresh(c.ps[c.i]); c.sel = -1; save(); return true; }
    // 친구는 답 순서에서 처음 틀린 곳부터 네 줄을 이어 준다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], o = P.ord;
      const k0 = o.findIndex((p, k) => k < o.length - 1 && c.nx[p] !== o[k + 1]); if (k0 < 0) return null;
      for (let k = k0; k < Math.min(o.length - 1, k0 + 4); k++) { for (let r = 0; r < c.nx.length; r++) if (c.nx[r] === o[k + 1]) c.nx[r] = -1; c.nx[o[k]] = o[k + 1]; }
      c.sel = -1; c.hinted = c.i; save(); return { from: k0 + 1 };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lanternpost"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("↗️ 유성 온천거리 등불 행렬", "↗️ Yuseong spa street lantern parade")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 5 ? 60 : 52, M = 6, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#1c1917;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const num = numbers(P, c.nx), cx = p => M + (p % n) * Z + Z / 2, cy = p => M + ((p / n) | 0) * Z + Z / 2;
      const into = new Set(c.nx.filter(q => q >= 0));
      for (let p = 0; p < n * n; p++) {
        const X = M + (p % n) * Z, Y = M + ((p / n) | 0) * Z, done = c.nx[p] >= 0 || P.arr[p] < 0;
        const g = add("g", { "data-sq": p, style: "cursor:pointer" }); g.addEventListener("click", () => { tap(p); open(); });
        const lit = c.sel === p || (done && (into.has(p) || p === P.ord[0]));
        add("rect", { x: X + 2, y: Y + 2, width: Z - 4, height: Z - 4, rx: 8, fill: c.sel === p ? "#fde047" : lit ? "#fed7aa" : "#44403c", stroke: c.sel === p ? "#facc15" : "#78716c", "stroke-width": 1.5 }, g);
        if (P.arr[p] >= 0) { const a = P.arr[p] * 45, ar = add("g", { transform: `translate(${X + Z / 2},${Y + Z / 2}) rotate(${a})` }, g); add("path", { d: `M0 ${-Z * 0.36} L${Z * 0.13} ${-Z * 0.18} L${Z * 0.05} ${-Z * 0.18} L${Z * 0.05} ${-Z * 0.04} L${-Z * 0.05} ${-Z * 0.04} L${-Z * 0.05} ${-Z * 0.18} L${-Z * 0.13} ${-Z * 0.18} Z`, fill: c.sel === p ? "#78350f" : "#f59e0b" }, ar); }
        else add("text", { x: X + Z / 2, y: Y + 18, "text-anchor": "middle", "font-size": 14 }, g).textContent = "🏁";
        if (num[p]) add("text", { x: X + Z / 2, y: Y + Z - 8, "text-anchor": "middle", "font-size": P.giv[p] ? 17 : 14, "font-weight": P.giv[p] ? 800 : 500, fill: lit ? (P.giv[p] ? "#7c2d12" : "#c2410c") : (P.giv[p] ? "#fef3c7" : "#a8a29e") }, g).textContent = num[p];
      }
      // 이은 줄은 판을 다 그린 뒤 위에
      for (let p = 0; p < n * n; p++) { const q = c.nx[p]; if (q < 0) continue; add("line", { x1: cx(p), y1: cy(p), x2: cx(q), y2: cy(q), stroke: "#fb923c", "stroke-width": 3, "stroke-opacity": 0.75, "stroke-linecap": "round", "pointer-events": "none" }); add("circle", { cx: cx(q), cy: cy(q), r: 4, fill: "#fb923c", "pointer-events": "none" }); }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 기둥까지 등불이 이어지자 행렬이 온천거리를 한 번도 겹치지 않고 다 돈다. 축제 담당자: "길 잃는 아이가 하나도 없겠어요." 별 ${z.end.stars}개, 봉사 2시간.`, `With the lanterns linked to the last post, the parade winds through the spa street without doubling back once. Festival lead: "Not a single kid will get lost." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 거리는 통과. 다음 골목으로.", "This street passes. On to the next lane.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const N = c.ps[c.i].n ** 2;
        parts.push(el("p", "letter", L(`거리 ${c.i + 1}/2. 기둥마다 화살표가 다음 기둥 쪽을 가리켜요(얼마나 먼지는 몰라요). 1번에서 시작해 모든 기둥을 한 번씩 지나 🏁 ${N}번까지 이어요. 기둥을 누르고 화살표 쪽 기둥을 누르면 이어지고, 고른 기둥을 다시 누르면 풀려요. 틀린 확인 ${c.miss}번.`, `Street ${c.i + 1}/2. Each post's arrow points toward the next post (distance unknown). Start at 1, pass every post once, and finish at 🏁 ${N}. Tap a post, then a post in its arrow's direction to link; tap the chosen post again to unlink. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 등불 켜 보기", "✅ Light the route"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 하나도 안 이었어요.", "Nothing linked yet."); else if (z) note = L("등불을 켜 보니 중간에 끊기거나 번호가 안 맞는 기둥이 있다. 담당자: \"1번부터 끝까지 한 줄로, 번호 적힌 기둥은 그 차례에.\"", "Lighting up, the route breaks somewhere or a numbered post is out of turn. Lead: \"One line from 1 to the end, numbered posts on their turn.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.from}번부터 네 개는 내가 이었어. "화살표 하나만 닿는 기둥은 들어올 길이 하나뿐이야. 그런 기둥부터 봐."`, `${nm(c.friend)}: I linked four from post ${z.from}. "A post only one arrow can reach has just one way in. Start with those."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 18~21시, 유성 온천거리 상인회에서 등불 행렬 길을 이을 봉사자를 찾아요.", "Tuesdays 18:00-21:00, the Yuseong spa street association needs volunteers to link the lantern parade route."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 등불 길은 다 이었어요. 족욕장 앞까지 등불이 길게 흔들린다.", "This week's route is linked. Lanterns sway all the way to the footbath."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("등불 길 잇기는 18~21시예요.", "Route linking runs 18:00-21:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("유성 온천거리 쪽으로 가요.", "Head to the Yuseong spa street."))); return frame(parts); }
      parts.push(el("p", null, L("축제 담당자: \"기둥마다 다음 기둥 방향 화살표는 붙여 놨는데 순서표를 잃어버렸어요. 행렬이 모든 기둥을 한 번씩만 지나야 하고, 몇 군데 번호는 남아 있어요.\"", "Festival lead: \"Every post has an arrow toward the next, but we lost the order sheet. The parade has to pass each post exactly once, and a few numbers survived.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("↗️ 등불 받기", "↗️ Take the lanterns"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "↗️", color: "#ea580c", t: L("등불 길 잇는 중", "Linking lantern posts"), m: L(`거리 ${S.cur.i + 1}/2`, `Street ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 21) return null;
      return { ic: "↗️", color: "#ea580c", t: L("등불 행렬 길 봉사", "Lantern parade route volunteering"), m: L("화 18~21시, 유성 온천거리", "Tue 18:00-21:00, Yuseong spa street"), go: open, later: h() < 16 };
    });
    K.lanternPost = { open, start, tap, check, reset, hint, cur, line, dirTo, valid, solve, make, get state() { return S; } };
  });
})();
