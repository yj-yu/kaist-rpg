/* campus-carevisit.js: 🫓 대덕 송촌 홀몸 어르신 안부 방문 길 짜기 봉사. 목요일 10~13시, 주마다 한 번.
   - 골목 지도(바둑판 길)에 경로당과 방문할 집들. 경로당에서 나가 모든 집을 한 번씩 들르고 경로당으로 돌아온다. 거리는 골목 칸 수(가로세로).
   - 총 걸음이 가장 짧은 순서(전수 탐색)에 닿아야 통과. "지금 제일 가까운 집부터"(greedy)로는 최단에 못 닿는 판만 낸다.
   - 판 둘(집 여섯, 집 여덟). 집을 누르면 순서에 붙고, 마지막 집을 다시 누르면 빠진다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 최단으로 갈 수 있는 데까지 되돌리고 다음 집 하나를 붙여 준다(why careVisit, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 careVisit {stars, friend, first}
   API: KRPG.careVisit = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), dist, best, greedy, make, state}
   저장 "kaist.carevisit.v1"  끄기 ?carevisit=0, 시험 ?carevisitany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]carevisit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.carevisit.v1", ANY = /[?&]carevisitany=1\b/.test(location.search), PLACE = "daedeok-songchon", G = 9;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const sv = (tg, a) => { const n = document.createElementNS("http://www.w3.org/2000/svg", tg); for (const k in a) n.setAttribute(k, a[k]); return n; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const md = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

  // pts[0]은 경로당. order는 집 번호(1부터) 차례. 경로당에서 나가 돌아오는 거리
  function dist(pts, order) { let s = 0, p = pts[0]; for (const i of order) { s += md(p, pts[i]); p = pts[i]; } return s + md(p, pts[0]); }
  // 지금까지 order로 갔을 때 남은 집을 다 돌고 돌아오는 최단 거리(가지치기 전수)
  function rest(pts, order) {
    const used = new Set(order), left = []; for (let i = 1; i < pts.length; i++) if (!used.has(i)) left.push(i);
    let best = Infinity, path = null; const cur = [];
    const rec = (p, acc) => {
      if (acc >= best) return;
      if (cur.length === left.length) { const t = acc + md(p, pts[0]); if (t < best) { best = t; path = cur.slice(); } return; }
      for (const i of left) if (!cur.includes(i)) { cur.push(i); rec(pts[i], acc + md(p, pts[i])); cur.pop(); }
    };
    let s = 0, p = pts[0]; for (const i of order) { s += md(p, pts[i]); p = pts[i]; }
    rec(p, s); return { d: best, path };
  }
  const best = pts => rest(pts, []);
  function greedy(pts) { const order = [], left = new Set(pts.map((_, i) => i).slice(1)); let p = pts[0]; while (left.size) { let bi = -1, bd = Infinity; for (const i of left) { const v = md(p, pts[i]); if (v < bd) { bd = v; bi = i; } } order.push(bi); left.delete(bi); p = pts[bi]; } return dist(pts, order); }
  function make(seed) {
    let v = mix("cv" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = n => {
      for (let t = 0; t < 2000; t++) {
        const pts = [], key = new Set();
        while (pts.length < n + 1) { const x = R(G), y = R(G), k = x + "," + y; if (key.has(k)) continue; key.add(k); pts.push({ x, y }); }
        const b = best(pts); if (greedy(pts) <= b.d) continue;
        return { pts, best: b.d, sol: b.path };
      }
      return null;
    };
    const p = one(6), q = one(8);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.order = []; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(i) {
      const c = S.cur; i = +i; if (!c) return null; const P = c.ps[c.i]; if (!(i >= 1 && i < P.pts.length)) return null;
      const k = c.order.indexOf(i);
      if (k < 0) c.order.push(i); else if (k === c.order.length - 1) c.order.pop(); else return null;
      save(); return c.order.length;
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = P.pts.length - 1 - c.order.length, dd = dist(P.pts, c.order);
      if (left || dd > P.best) { c.miss++; save(); return { left, d: dd, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "careVisit");
      K.rpg?.addXP?.(25 + stars * 12, L("안부 방문 봉사", "Check-in visit volunteering"));
      K.emit("careVisit", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      while (c.order.length && rest(P.pts, c.order).d > P.best) c.order.pop();
      const r = rest(P.pts, c.order); if (!r.path || !r.path.length) return null;
      c.order.push(r.path[0]); c.hinted = c.i; save(); return { at: c.order.length };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "carevisit"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🫓 어르신 안부 방문 길", "🫓 Senior check-in route")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`방문표가 확정됐어요. 복지관 선생님이 "점심 전에 다 돌겠네요" 한다. 별 ${z.end.stars}개, 봉사 2시간.`, `The visit list is set. The welfare worker says, "We'll finish before lunch." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 동네 방문 길은 다 짰어요. 다음 동네.", "This block's route is set. Next block.");
    const why = z => z.left ? L(`아직 안 들른 집이 ${z.left}곳이에요.`, `${z.left} homes are still unvisited.`) : L(`다 돌긴 하는데 ${z.d}칸이에요. ${z.best}칸이면 돼요.`, `It covers everyone in ${z.d} blocks. ${z.best} is possible.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], U = 300 / G, XY = p => [U * p.x + U / 2, U * p.y + U / 2], dd = dist(P.pts, c.order);
        parts.push(el("p", "letter", L(`동네 ${c.i + 1}/2. 경로당(🏠)에서 나가 집을 누른 순서대로 들르고 경로당으로 돌아와요. 마지막 집을 다시 누르면 빠져요. 거리는 골목 칸 수. 지금 ${dd}칸, 최단 ${P.best}칸. 틀린 점검 ${c.miss}번.`, `Block ${c.i + 1}/2. Leave the senior center (🏠), visit homes in the order you tap, then return. Tap the last home again to remove it. Distance is in alley blocks. Now ${dd}, shortest ${P.best}. Wrong checks: ${c.miss}.`)));
        const svg = sv("svg", { viewBox: "0 0 300 300", width: "100%" }); svg.style.cssText = "max-width:320px;display:block;margin:6px auto;background:#1c1917;border-radius:10px";
        for (let k = 0; k < G; k++) { const z = U * k + U / 2; svg.append(sv("line", { x1: U / 2, y1: z, x2: 300 - U / 2, y2: z, stroke: "#44403c", "stroke-width": 1 })); svg.append(sv("line", { x1: z, y1: U / 2, x2: z, y2: 300 - U / 2, stroke: "#44403c", "stroke-width": 1 })); }
        const seq = [0, ...c.order, ...(c.order.length === P.pts.length - 1 ? [0] : [])];
        for (let k = 1; k < seq.length; k++) { const [x1, y1] = XY(P.pts[seq[k - 1]]), [x2, y2] = XY(P.pts[seq[k]]); svg.append(sv("polyline", { points: `${x1},${y1} ${x2},${y1} ${x2},${y2}`, fill: "none", stroke: "#fb923c", "stroke-width": 3, opacity: 0.85 })); }
        P.pts.forEach((p, i) => {
          const [x, y] = XY(p), g = sv("g", { "data-home": i, style: "cursor:pointer" }), k = c.order.indexOf(i);
          g.append(sv("circle", { cx: x, cy: y, r: U * 0.42, fill: i === 0 ? "#065f46" : k >= 0 ? "#c2410c" : "#f5f5f4", stroke: "#0c0a09", "stroke-width": 2 }));
          const t = sv("text", { x, y: y + 5, fill: i === 0 || k >= 0 ? "#fff" : "#1c1917", "font-size": 14, "font-weight": 700, "text-anchor": "middle" }); t.textContent = i === 0 ? "🏠" : k >= 0 ? String(k + 1) : "";
          g.append(t); if (i) g.addEventListener("click", () => { tap(i); open(); });
          svg.append(g);
        });
        parts.push(svg);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${z.at}번째 집까지 순서를 고쳐 놨어요. "가까운 집만 쫓다 보면 끝에 먼 길을 돌아와야 해."`, `${nm(c.friend)} fixes the order up to home ${z.at}. "Chase the nearest home every time and you walk a long way back at the end."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 10~13시, 대덕 송촌 복지관에서 홀몸 어르신 안부 방문 길을 짤 봉사자를 찾아요.", "Thursdays 10:00-13:00, the Daedeok-Songchon welfare center needs volunteers to plan check-in visits to seniors living alone."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 방문은 다 짰어요. 어르신들이 대문을 열어 두셨대요.", "This week's visits are planned. The seniors left their gates open."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("방문 길 짜기는 10~13시예요.", "Route planning runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대덕 송촌 동네로 가요.", "Head to Daedeok-Songchon."))); return frame(parts); }
      parts.push(el("p", null, L("복지관 선생님: \"경로당에서 반찬 들고 나가서 집마다 한 번씩 들르고 다시 경로당으로 와. 골목이 바둑판이라 가로세로로만 걸어. 점심 전에 끝나게 제일 짧게.\"", "Welfare worker: \"Take side dishes from the senior center, stop at each home once, and come back. The alleys are a grid, so you only walk across and down. Shortest route, so we finish before lunch.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🫓 방문 명단 받기", "🫓 Take the visit list"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🫓", color: "#fb923c", t: L("안부 방문 길 짜는 중", "Planning check-in visits"), m: L(`동네 ${S.cur.i + 1}/2`, `Block ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🫓", color: "#fb923c", t: L("어르신 안부 방문 봉사", "Senior check-in volunteering"), m: L("목 10~13시, 대덕 송촌", "Thu 10:00-13:00, Daedeok-Songchon"), go: open, later: h() < 8 };
    });
    K.careVisit = { open, start, tap, check, reset, hint, cur, dist, best, greedy, make, get state() { return S; } };
  });
})();
