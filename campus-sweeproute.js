/* campus-sweeproute.js: 🚜 시설팀 새벽 길 청소 차 몰기. 화요일 6~9시, 교육지원동(W8) 건물 카드에서 주마다 한 번.
   - 캠퍼스 길 지도(갈림길 7~8, 길 9~12). 차고(0번)에서 출발해 모든 길을 한 번 이상 지나고 차고로 돌아온다. 같은 길을 다시 지나면 거리만 늘어난다.
   - 철 따라 할 일 이름만 바뀐다(겨울 제설, 가을 낙엽, 그 밖엔 물청소).
   - 가장 짧은 거리(상태 = 위치 + 지난 길 묶음, 다익스트라)와 같으면 별 둘, 10% 안이면 별 하나.
   - 판은 "가장 가까운 안 지난 길부터" 욕심이 가장 짧은 거리보다 길게 나오는 것만 낸다(홀수 갈림길이 넷 이상).
   - 한 칸 무르기와 처음부터 있음. 친구(우정 1단계)와 타면 한 번 다음 갈림길을 골라 준다(why sweepRoute, 우정 +2, 별 둘 +3). 수고비 14000 + 별마다 2500.
   이벤트 sweepRoute {stars, friend, first, pay, dist, best}
   API: KRPG.sweepRoute = {open(), start(friend), go(node), undo(), reset(), hint(), cur(), best, greedy, make, state}
   저장 "kaist.sweeproute.v1"  끄기 ?sweeproute=0, 시험 ?sweeprouteany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sweeproute=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.sweeproute.v1", ANY = /[?&]sweeprouteany=1\b/.test(location.search), CODE = "W8";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const NS = "http://www.w3.org/2000/svg";
  const sv = (tg, a) => { const n = document.createElementNS(NS, tg); for (const k in a) n.setAttribute(k, a[k]); return n; };
  // 판 G = {pts:[[x,y]], edges:[[a,b,w]]}. 길 묶음은 비트
  const edgeOf = (G, a, b) => G.edges.findIndex(([p, q]) => (p === a && q === b) || (p === b && q === a));
  // 가장 짧은 다 쓸고 돌아오기 거리와 길(갈림길 목록). from, done에서 시작
  function best(G, from = 0, done = 0) {
    const ALL = (1 << G.edges.length) - 1, N = G.pts.length, adj = Array.from({ length: N }, () => []);
    G.edges.forEach(([a, b, w], i) => { adj[a].push([b, w, i]); adj[b].push([a, w, i]); });
    const kk = (v, m) => m * N + v, dist = new Map([[kk(from, done), 0]]), prev = new Map(), pq = [[0, from, done]];
    while (pq.length) {
      let bi = 0; for (let i = 1; i < pq.length; i++) if (pq[i][0] < pq[bi][0]) bi = i;
      const [dd, v, m] = pq[bi]; pq[bi] = pq[pq.length - 1]; pq.pop();
      if (dd > (dist.get(kk(v, m)) ?? Infinity)) continue;
      if (v === 0 && m === ALL) {
        const path = []; let c = kk(v, m); while (prev.has(c)) { path.unshift(c % N); c = prev.get(c); }
        return { d: dd, path };
      }
      for (const [u, w, i] of adj[v]) { const m2 = m | (1 << i), k2 = kk(u, m2), nd = dd + w; if (nd < (dist.get(k2) ?? Infinity)) { dist.set(k2, nd); prev.set(k2, kk(v, m)); pq.push([nd, u, m2]); } }
    }
    return null;
  }
  // 욕심: 가장 가까운(최단 거리) 안 지난 길의 가까운 끝으로 가서 그 길을 지난다. 다 하면 차고로
  function greedy(G) {
    const N = G.pts.length, INF = 1e9, D = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => i === j ? 0 : INF));
    G.edges.forEach(([a, b, w]) => { D[a][b] = Math.min(D[a][b], w); D[b][a] = Math.min(D[b][a], w); });
    for (let k = 0; k < N; k++) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (D[i][k] + D[k][j] < D[i][j]) D[i][j] = D[i][k] + D[k][j];
    let v = 0, tot = 0; const left = new Set(G.edges.map((_, i) => i));
    while (left.size) {
      let bc = INF, be = -1, bend = 0;
      for (const i of left) { const [a, b, w] = G.edges[i]; if (D[v][a] + w < bc) { bc = D[v][a] + w; be = i; bend = b; } if (D[v][b] + w < bc) { bc = D[v][b] + w; be = i; bend = a; } }
      tot += bc; v = bend; left.delete(be);
    }
    return tot + D[v][0];
  }
  function make(seed) {
    let v = mix("sw" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 400; t++) {
      const cells = [0, 1, 2, 3, 4, 5, 6, 7, 8]; for (let i = 8; i > 0; i--) { const j = R(i + 1); [cells[i], cells[j]] = [cells[j], cells[i]]; }
      const n = 7 + R(2), pick = cells.slice(0, n);
      const pts = pick.map(c => [60 + (c % 3) * 110 + R(30) - 15, 50 + ((c / 3) | 0) * 100 + R(30) - 15]);
      const cand = [], sq = new Set(); // 대각선은 한 칸에 하나만(서로 엇갈리지 않게)
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
        const ca = pick[a], cb = pick[b], dx = Math.abs(ca % 3 - cb % 3), dy = Math.abs(((ca / 3) | 0) - ((cb / 3) | 0));
        if (dx + dy === 1) cand.push([a, b]);
        else if (dx === 1 && dy === 1 && R(3) === 0) { const k = Math.min(ca % 3, cb % 3) + 3 * Math.min((ca / 3) | 0, (cb / 3) | 0); if (!sq.has(k)) { sq.add(k); cand.push([a, b]); } }
      }
      const edges = cand.filter(() => R(10) < 8).map(([a, b]) => [a, b, Math.round(Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]) / 10) * 10]);
      if (edges.length < 9 || edges.length > 12) continue;
      const deg = Array(n).fill(0); edges.forEach(([a, b]) => { deg[a]++; deg[b]++; });
      if (deg.some(x => !x) || deg.filter(x => x % 2).length < 4) continue;
      const seen = new Set([0]), st = [0]; while (st.length) { const x = st.pop(); edges.forEach(([a, b]) => { const y = a === x ? b : b === x ? a : -1; if (y >= 0 && !seen.has(y)) { seen.add(y); st.push(y); } }); } if (seen.size < n) continue;
      const G = { pts, edges }, b = best(G); if (!b) continue;
      if (greedy(G) <= b.d) continue;
      return { ...G, best: b.d };
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 7, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 6 && h() < 9);
    const job = () => { const m = cal().month || 3; return m === 12 || m <= 2 ? [L("제설", "snow clearing"), "❄️"] : m >= 9 ? [L("낙엽 쓸기", "leaf sweeping"), "🍂"] : [L("물청소", "street washing"), "💦"]; };
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const G = make(wk()); if (!G) return null;
      S.cur = { G, at: 0, done: 0, dist: 0, hist: [], friend, hinted: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function go(u) {
      const c = S.cur; if (!c) return null; u = +u; const i = edgeOf(c.G, c.at, u); if (i < 0) return null;
      c.hist.push([c.at, c.done, c.dist]); c.at = u; c.done |= 1 << i; c.dist += c.G.edges[i][2]; save();
      if (!(c.at === 0 && c.done === (1 << c.G.edges.length) - 1)) return { at: u };
      const bd = c.G.best, stars = c.dist <= bd ? 2 : c.dist <= bd * 1.1 ? 1 : 0, pay = 14000 + 2500 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("시설팀 새벽 청소", "Facilities dawn sweep"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "sweepRoute");
      K.rpg?.addXP?.(25 + stars * 12, L("새벽 길 청소", "Dawn sweep"));
      K.emit("sweepRoute", { stars, friend: c.friend, first: S.n === 1, pay, dist: c.dist, best: bd });
      return { done: true, dist: c.dist, best: bd, stars, pay };
    }
    function undo() { const c = S.cur; if (!c || !c.hist.length) return false; [c.at, c.done, c.dist] = c.hist.pop(); save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; c.at = 0; c.done = 0; c.dist = 0; c.hist = []; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted) return null;
      const b = best(c.G, c.at, c.done); if (!b || !b.path.length) return null;
      c.hinted = true; return { u: b.path[0], z: go(b.path[0]) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sweeproute"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚜 시설팀 새벽 길 청소", "🚜 Facilities dawn sweep")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => L(`차고로 돌아왔어요. ${z.dist}m(가장 짧게 ${z.best}m). 주임님이 따뜻한 캔커피를 건넨다. 별 ${z.stars}개, 수고비 ${z.pay.toLocaleString()}원.`, `Back at the garage. ${z.dist} m (shortest ${z.best} m). The supervisor hands you a warm canned coffee. ${z.stars} stars, ${z.pay.toLocaleString()} won.`);
    const lab = i => i === 0 ? L("차고", "Garage") : String.fromCharCode(64 + i);
    function open() {
      const parts = [], c = S.cur, [jn, ji] = job();
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const G = c.G, ne = G.edges.length, left = ne - [...Array(ne).keys()].filter(i => c.done >> i & 1).length;
        parts.push(el("p", "letter", L(`${ji} 오늘은 ${jn}. 모든 길을 한 번 이상 지나고 차고로 돌아오세요. 지금 ${lab(c.at)}, 지난 거리 ${c.dist}m, 남은 길 ${left}.`, `${ji} Today: ${jn}. Cover every road at least once and return to the garage. At ${lab(c.at)}, ${c.dist} m so far, ${left} roads left.`)));
        const svg = sv("svg", { viewBox: "0 0 340 300", width: "100%" }); svg.style.cssText = "max-width:340px;display:block;margin:6px auto;background:#1c1917;border-radius:10px";
        G.edges.forEach(([a, b, w], i) => {
          const dn = c.done >> i & 1, [x1, y1] = G.pts[a], [x2, y2] = G.pts[b];
          svg.append(sv("line", { x1, y1, x2, y2, stroke: dn ? "#4ade80" : "#a8a29e", "stroke-width": dn ? 6 : 4, "stroke-dasharray": dn ? "" : "6 4" }));
          const t = sv("text", { x: (x1 + x2) / 2 + 4, y: (y1 + y2) / 2 - 4, fill: "#fde68a", "font-size": 12 }); t.textContent = w; svg.append(t);
        });
        G.pts.forEach(([x, y], i) => {
          const can = edgeOf(G, c.at, i) >= 0, here = i === c.at;
          const g = sv("g", { "data-node": i, style: "cursor:pointer" });
          g.append(sv("circle", { cx: x, cy: y, r: here ? 17 : 14, fill: here ? "#f59e0b" : can ? "#0ea5e9" : "#44403c", stroke: i === 0 ? "#fef3c7" : "#1c1917", "stroke-width": 3 }));
          const t = sv("text", { x, y: y + 5, fill: "#fff", "font-size": i === 0 ? 10 : 14, "text-anchor": "middle" }); t.textContent = here ? "🚜" : lab(i); g.append(t);
          g.addEventListener("click", () => { const z = go(i); if (z?.done) note = doneMsg(z); open(); });
          svg.append(g);
        });
        parts.push(svg);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 한 칸 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && !c.hinted) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.z?.done ? doneMsg(z.z) : L(`${jo(nm(c.friend), "이", "가")} 핸들을 ${lab(z.u)} 쪽으로 꺾었어요. "같은 길 두 번 갈 거면 짧은 데서."`, `${nm(c.friend)} turns the wheel toward ${lab(z.u)}. "If you must repeat a road, repeat a short one."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 6~9시, 교육지원동 시설팀에서 새벽 길 청소 차를 몰 사람을 찾아요.", "Tuesdays 06:00-09:00, the facilities team at W8 needs a driver for the dawn sweep."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 새벽 청소는 끝났어요. 길이 반짝인다.", "This week's dawn sweep is done. The roads shine."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("새벽 청소는 6~9시예요. 첫 수업 전에 끝내야 해요.", "The sweep runs 06:00-09:00, before the first classes."))); return frame(parts); }
      parts.push(el("p", null, L(`주임님: "오늘은 ${jo(jn, "이야", "야")}. 길은 전부 한 번씩은 지나야 하고, 끝나면 차고로. 가까운 길부터 쓸다 보면 막판에 먼 길을 혼자 왕복하게 돼. 어차피 두 번 지날 길이면 짧은 걸로 골라."`, `Supervisor: "Today is ${jn}. Every road at least once, then back to the garage. Sweep the nearest first and you end up shuttling down a far road alone. If some road has to be driven twice, pick a short one."`)));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🚜 시동 걸기", "🚜 Start the engine"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#sweeproute-card")?.remove();
      const box = el("div", "fact"); box.id = "sweeproute-card";
      const b = btn(L("🚜 시설팀 새벽 청소", "🚜 Facilities dawn sweep"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚜", color: "#fcd34d", t: L("새벽 청소 차 모는 중", "Driving the dawn sweep"), m: `${S.cur.dist}m`, go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 9) return null;
      return { ic: "🚜", color: "#fcd34d", t: L("시설팀 새벽 청소", "Facilities dawn sweep"), m: L("화 6~9시, 교육지원동(W8)", "Tue 06:00-09:00, W8"), go: open, later: h() < 5 };
    });
    K.sweepRoute = { open, start, go, undo, reset, hint, cur, best, greedy, make, get state() { return S; } };
  });
})();
