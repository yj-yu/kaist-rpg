/* campus-orienteer.js: 🎽 도안 호수공원 러닝 크루 오리엔티어링. 일요일 7~10시, 도안 관저 동네(정류장 300m)에서 주마다 한 번.
   - 동네 러닝 크루가 호수공원 지도에 깃발을 숨겨 둔다. 출발점에서 깃발을 모두 찍고 돌아오는 순서를 지도에서 고른다.
   - 지도는 칸(한 칸 50m), 호수와 꽃밭은 못 지나간다. 두 점 사이 거리는 막힌 칸을 돌아가는 최단 거리(BFS). 순서마다 전체 거리를 견준다(best 전수).
   - 코스 둘: 깃발 넷, 깃발 여섯. 최단과 같으면 별 둘, 10% 안이면 별 하나. 다 합쳐 별 넷까지.
   - 친구(우정 1단계)와 같이 뛰면 코스마다 한 번 "여기 먼저 가자" 하고 다음 깃발 하나를 짚어 준다(최단 순서 기준, why orienteer, 우정 +2, 별 넷이면 +3).
   이벤트 orienteer {stars, friend, first}
   API: KRPG.orienteer = {open(), start(friend), pick(k), reset(), hint(), cur(), dist, tour, best, make, state}  저장 "kaist.orienteer.v1"  끄기 ?orienteer=0, 시험 ?orienteerany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]orienteer=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.orienteer.v1", ANY = /[?&]orienteerany=1\b/.test(location.search), PLACE = "doan-gwanjeo", W = 14, H = 10, CELL = 50;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 호수: 가운데 타원. 꽃밭은 판마다 몇 칸.
  const lake = (x, y) => ((x - 6.5) / 3.6) ** 2 + ((y - 4.5) / 2.4) ** 2 <= 1;
  const key = (x, y) => y * W + x;
  function bfs(block, from) {
    const D = new Array(W * H).fill(-1), q = [from]; D[key(...from)] = 0;
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || block[key(nx, ny)] || D[key(nx, ny)] >= 0) continue; D[key(nx, ny)] = D[key(x, y)] + 1; q.push([nx, ny]); } }
    return D;
  }
  // 점 목록 pts(0은 출발점) 사이 거리표(칸 수)
  function dist(block, pts) { return pts.map(p => { const D = bfs(block, p); return pts.map(q => D[key(...q)]); }); }
  const tour = (M, order) => { let s = 0, at = 0; for (const k of order) { s += M[at][k]; at = k; } return s + M[at][0]; };
  function best(M) {
    const n = M.length - 1, idx = [...Array(n).keys()].map(i => i + 1); let b = null;
    const perm = (a, k) => { if (k === a.length) { const t = tour(M, a); if (!b || t < b.len) b = { len: t, order: a.slice() }; return; } for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
    perm(idx, 0); return b;
  }
  // 가까운 깃발부터 가는 흔한 방법
  function nearest(M) { const n = M.length - 1, left = new Set([...Array(n).keys()].map(i => i + 1)), o = []; let at = 0; while (left.size) { let bk = null; for (const k of left) if (bk == null || M[at][k] < M[at][bk]) bk = k; o.push(bk); left.delete(bk); at = bk; } return o; }
  function make(seed, n) {
    let v = mix("or" + seed + n); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 300; t++) {
      const block = new Array(W * H).fill(0); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lake(x, y)) block[key(x, y)] = 1;
      for (let f = 0; f < 3; f++) { const x = R(W), y = R(H), len = 2 + R(3), hz = R(2); for (let i = 0; i < len; i++) { const xx = hz ? x + i : x, yy = hz ? y : y + i; if (xx < W && yy < H) block[key(xx, yy)] = 1; } }
      const pts = [[0, H - 1]]; if (block[key(0, H - 1)]) continue;
      let g = 0; while (pts.length < n + 1 && g++ < 200) { const p = [R(W), R(H)]; if (block[key(...p)] || pts.some(q => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 3)) continue; pts.push(p); }
      if (pts.length < n + 1) continue;
      const M = dist(block, pts); if (M.some(r => r.some(x => x < 0))) continue;
      const b = best(M); if (tour(M, nearest(M)) <= b.len && t < 250) continue; // 가까운 곳부터 가면 손해 보는 판
      return { block, pts, best: b.len };
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, km: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 8, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 7 && h() < 10);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const cs = [4, 6].map(n => make(wk(), n)); if (cs.some(c => !c)) return null;
      S.cur = { cs, i: 0, order: [], stars: 0, len: 0, friend, hint: !!friend };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const M = () => { const c = S.cur, z = c.cs[c.i]; return z.M || (z.M = dist(z.block, z.pts)); };
    function pick(k) {
      const c = S.cur; if (!c) return null; const z = c.cs[c.i];
      if (!(k >= 1 && k < z.pts.length) || c.order.includes(k)) return null;
      c.order.push(k);
      if (c.order.length === z.pts.length - 1) return run();
      save(); return { ok: true };
    }
    function reset() { const c = S.cur; if (!c || !c.order.length) return null; c.order = []; save(); return true; }
    // 지금까지 고른 순서에 이어서 가장 짧게 끝나는 다음 깃발
    function hint() {
      const c = S.cur; if (!c || !c.hint) return null;
      const m = M(), at = c.order.length ? c.order[c.order.length - 1] : 0, left = [];
      for (let k = 1; k < m.length; k++) if (!c.order.includes(k)) left.push(k);
      let nx = null, bl = Infinity;
      const perm = (a, i) => { if (i === a.length) { let s = 0, p = at; for (const x of a) { s += m[p][x]; p = x; } s += m[p][0]; if (s < bl) { bl = s; nx = a[0]; } return; } for (let j = i; j < a.length; j++) { [a[i], a[j]] = [a[j], a[i]]; perm(a, i + 1); [a[i], a[j]] = [a[j], a[i]]; } };
      perm(left, 0); c.hint = false; save(); return nx;
    }
    function run() {
      const c = S.cur, z = c.cs[c.i], len = tour(M(), c.order), star = len <= z.best ? 2 : len <= z.best * 1.1 ? 1 : 0;
      c.stars += star; c.len += len; K.clock?.advance?.(Math.round(len * CELL / 160));
      const res = { ok: true, course: { len, best: z.best, star } };
      c.i++; c.order = []; c.hint = !!c.friend;
      if (c.i >= 2) { res.end = finish(); return res; }
      save(); return res;
    }
    function finish() {
      const c = S.cur; S.cur = null; S.n++; S.stars += c.stars; S.km = Math.round((S.km + c.len * CELL / 1000) * 10) / 10;
      S.last = { day: d(), stars: c.stars, friend: c.friend, km: Math.round(c.len * CELL / 100) / 10 }; save();
      if (c.friend) K.bonds?.add?.(c.friend, c.stars === 4 ? 3 : 2, "orienteer");
      K.rpg?.addXP?.(25 + c.stars * 8, L("러닝 크루 오리엔티어링", "Running crew orienteering"));
      K.emit("orienteer", { stars: c.stars, friend: c.friend, first: S.n === 1 });
      return S.last;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "orienteer"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎽 호수공원 러닝 크루 오리엔티어링", "🎽 Lake park running crew orienteering")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NS = "http://www.w3.org/2000/svg", U = 22;
    const sv = (tg, a) => { const n = document.createElementNS(NS, tg); for (const k in a) n.setAttribute(k, a[k]); return n; };
    function map(z, order, onPick) {
      const svg = sv("svg", { width: W * U, height: H * U, viewBox: `0 0 ${W * U} ${H * U}` }); svg.style.cssText = "background:#d9f99d;border-radius:8px;max-width:100%";
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (z.block[key(x, y)]) svg.append(sv("rect", { x: x * U, y: y * U, width: U, height: U, fill: lake(x, y) ? "#60a5fa" : "#f472b6", opacity: lake(x, y) ? 1 : 0.7 }));
      const seq = [0, ...order]; if (seq.length > 1) svg.append(sv("polyline", { points: seq.map(k => `${z.pts[k][0] * U + U / 2},${z.pts[k][1] * U + U / 2}`).join(" "), fill: "none", stroke: "#ea580c", "stroke-width": 3, "stroke-dasharray": "6 4" }));
      z.pts.forEach((p, k) => {
        const g = sv("g", {}); g.style.cursor = k && !order.includes(k) ? "pointer" : "default";
        g.append(sv("circle", { cx: p[0] * U + U / 2, cy: p[1] * U + U / 2, r: 9, fill: k === 0 ? "#16a34a" : order.includes(k) ? "#9ca3af" : "#ea580c", stroke: "#fff", "stroke-width": 2 }));
        const t = sv("text", { x: p[0] * U + U / 2, y: p[1] * U + U / 2 + 4, "text-anchor": "middle", "font-size": 11, fill: "#fff", "font-weight": 700 }); t.textContent = k === 0 ? "S" : String.fromCharCode(64 + k); g.append(t);
        if (k) { g.dataset.flag = k; g.addEventListener("click", () => onPick(k)); }
        svg.append(g);
      });
      return svg;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const z = c.cs[c.i], m = M(), so = c.order.length ? tour(m, c.order) - m[c.order[c.order.length - 1]][0] : 0;
        parts.push(el("p", "sub", L(`코스 ${c.i + 1}/2: 깃발 ${z.pts.length - 1}개. 지금까지 ${so * CELL}m`, `Course ${c.i + 1}/2: ${z.pts.length - 1} flags. So far ${so * CELL}m`)));
        parts.push(el("p", "sub", L("S에서 출발해 깃발을 다 찍고 S로 돌아와요. 호수(파랑)와 꽃밭(분홍)은 돌아가요. 깃발을 차례로 눌러 순서를 정해요.", "Start at S, tag every flag, return to S. Go around the lake (blue) and flower beds (pink). Tap flags in order.")));
        const onPick = k => { const r = pick(k); if (!r) return; if (r.course) {
          const q = r.course;
          note = q.star === 2 ? L(`${q.len * CELL}m, 크루에서 가장 짧은 길! 크루장: "지도 읽는 눈이 있네."`, `${q.len * CELL}m, the shortest route in the crew! Crew lead: "You can read a map."`)
            : q.star ? L(`${q.len * CELL}m. 최단 ${q.best * CELL}m와 거의 비슷했다.`, `${q.len * CELL}m. Close to the shortest, ${q.best * CELL}m.`)
            : L(`${q.len * CELL}m. 최단은 ${q.best * CELL}m. 가까운 깃발부터 가는 게 늘 빠르진 않다.`, `${q.len * CELL}m. Shortest was ${q.best * CELL}m. Nearest-first isn't always fastest.`);
          if (r.end) note += " " + L(`오늘 ${r.end.km}km를 뛰었다. 크루와 호숫가 편의점에서 바나나 우유를 나눠 마셨다.`, `You ran ${r.end.km}km today. The crew shared banana milk at a lakeside store.`);
        } open(); };
        const holder = el("div"); holder.append(map(z, c.order, onPick)); parts.push(holder);
        // 접근성: 깃발 단추도 둠
        const r = el("div", "row");
        z.pts.forEach((p, k) => { if (!k || c.order.includes(k)) return; const b = btn(L(`깃발 ${String.fromCharCode(64 + k)}`, `Flag ${String.fromCharCode(64 + k)}`), () => onPick(k)); b.dataset.pick = k; r.append(b); });
        parts.push(r);
        const r2 = el("div", "row");
        if (c.order.length) { const b = btn(L("↩️ 순서 다시", "↩️ Reset order"), () => { if (reset()) open(); }); b.dataset.go = "reset"; r2.append(b); }
        if (c.hint && c.friend) { const b = btn(L(`👟 같이 뛰는 ${nm(c.friend)}에게 묻기`, `👟 Ask ${nm(c.friend)}`), () => { const k = hint(); if (k) note = L(`${nm(c.friend)}: "다음은 ${String.fromCharCode(64 + k)} 쪽이 좋겠어."`, `${nm(c.friend)}: "Let's head to ${String.fromCharCode(64 + k)} next."`); open(); }); b.dataset.hint = "1"; r2.append(b); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}번 뛰었어요, 별 ${S.stars}개, ${S.km}km`, `${S.n} runs, ${S.stars} stars, ${S.km}km`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 7~10시, 도안 호수공원에서 동네 러닝 크루가 깃발 찾기 오리엔티어링을 해요.", "Sundays 7:00-10:00, a neighborhood running crew does flag orienteering at Doan lake park."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주는 뛰었어요. 종아리가 기억하고 있다.", "You ran this week. Your calves remember."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("크루는 아침 7~10시에 모여요.", "The crew meets 7:00-10:00 in the morning."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도안 관저 동네로 가야 해요. 일요일 아침 첫차를 타 보세요.", "Head to Doan-Gwanjeo. Try an early Sunday bus."))); return frame(parts); }
      parts.push(el("p", null, L("크루장: \"오늘 코스는 둘. 빨리 뛰는 것보다 순서를 잘 짜는 사람이 이겨요. 호수 가로질러 헤엄치기 없기!\"", "Crew lead: \"Two courses today. Good routing beats fast legs. No swimming across the lake!\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("🎽 지도 받기", "🎽 Get the map"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🎽", color: "#fb923c", t: L("오리엔티어링 중", "Orienteering"), m: L(`코스 ${S.cur.i + 1}/2`, `Course ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 10) return null;
      return { ic: "🎽", color: "#fb923c", t: L("호수공원 러닝 크루", "Lake park running crew"), m: L("일 7~10시, 도안 관저", "Sun 7:00-10:00, Doan-Gwanjeo"), go: open, later: h() < 6 };
    });
    K.orienteer = { open, start, pick, reset, hint, cur, dist, tour, best, nearest, make, get state() { return S; } };
  });
})();
