/* campus-stepbridge.js: 🌉 도안 호수공원 습지 데크 다리 놓기 봉사. 토요일 9~12시, 주마다 한 번.
   - 습지 쉼터(동그라미)마다 숫자: 그 쉼터에 이어질 데크 수. 데크는 가로세로로만, 두 쉼터 사이에 하나나 둘.
   - 데크끼리 엇갈리면 안 되고, 모든 쉼터가 하나로 이어져야 한다. 답이 하나뿐인 판만 낸다.
   - 판 둘(7x7 쉼터 아홉, 8x8 쉼터 열둘). 점검에서 한 번까지 틀리면 판마다 별 하나. 다 걷기 있음.
   - 친구(우정 1단계)와 오면 판마다 한 번 틀린 데크 하나를 고친다(why stepBridge, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 stepBridge {stars, friend, first}
   API: KRPG.stepBridge = {open(), start(friend), cycle(k), check(), reset(), hint(), cur(), cands, verdict, count, make, state}
   저장 "kaist.stepbridge.v1"  끄기 ?stepbridge=0, 시험 ?stepbridgeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]stepbridge=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.stepbridge.v1", ANY = /[?&]stepbridgeany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const sv = (tg, a) => { const n = document.createElementNS("http://www.w3.org/2000/svg", tg); for (const k in a) n.setAttribute(k, a[k]); return n; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 이을 수 있는 쌍(오른쪽, 아래로 처음 만나는 쉼터)과 엇갈리는 쌍
  function cands(isl, n) {
    const at = new Map(isl.map((p, i) => [p.y * n + p.x, i])), E = [];
    isl.forEach((p, i) => { for (const [dx, dy] of [[1, 0], [0, 1]]) { let x = p.x + dx, y = p.y + dy; while (x < n && y < n) { const j = at.get(y * n + x); if (j != null) { E.push({ a: i, b: j, h: dy === 0 }); break; } x += dx; y += dy; } } });
    const cross = E.map(() => []);
    E.forEach((e, i) => E.forEach((f, j) => {
      if (i >= j || e.h === f.h) return; const Hh = e.h ? e : f, V = e.h ? f : e;
      const hy = isl[Hh.a].y, hx1 = isl[Hh.a].x, hx2 = isl[Hh.b].x, vx = isl[V.a].x, vy1 = isl[V.a].y, vy2 = isl[V.b].y;
      if (vx > hx1 && vx < hx2 && hy > vy1 && hy < vy2) { cross[i].push(j); cross[j].push(i); }
    }));
    return { E, cross };
  }
  function connected(isl, E, w) { const p = isl.map((_, i) => i), f = x => p[x] === x ? x : (p[x] = f(p[x])); E.forEach((e, i) => { if (w[i] > 0) p[f(e.a)] = f(e.b); }); return isl.every((_, i) => f(i) === f(0)); }
  function verdict(P, w) {
    const { E, cross } = cands(P.isl, P.n), deg = P.isl.map(() => 0);
    for (let k = 0; k < E.length; k++) { if (w[k] > 0 && cross[k].some(j => w[j] > 0)) return { cross: k }; deg[E[k].a] += w[k]; deg[E[k].b] += w[k]; }
    const bad = deg.findIndex((x, i) => x !== P.num[i]); if (bad >= 0) return { num: bad };
    if (!connected(P.isl, E, w)) return { apart: true };
    return { ok: true };
  }
  function count(P, lim = 2) {
    const { E, cross } = cands(P.isl, P.n), w = Array(E.length).fill(-1), deg = P.isl.map(() => 0), inc = P.isl.map(() => []);
    E.forEach((e, i) => { inc[e.a].push(i); inc[e.b].push(i); });
    let sols = 0, found = null;
    const room = i => { let r = 0; for (const k of inc[i]) if (w[k] < 0) r += 2; return r; };
    const rec = k => {
      if (sols >= lim) return;
      if (k === E.length) { if (P.isl.every((_, i) => deg[i] === P.num[i]) && connected(P.isl, E, w)) { sols++; if (!found) found = w.slice(); } return; }
      const e = E[k];
      for (const v of [0, 1, 2]) {
        if (v && cross[k].some(j => w[j] > 0)) continue; if (deg[e.a] + v > P.num[e.a] || deg[e.b] + v > P.num[e.b]) continue;
        w[k] = v; deg[e.a] += v; deg[e.b] += v;
        if (deg[e.a] + room(e.a) >= P.num[e.a] && deg[e.b] + room(e.b) >= P.num[e.b]) rec(k + 1);
        w[k] = -1; deg[e.a] -= v; deg[e.b] -= v;
      }
    };
    rec(0); return { sols, found };
  }
  function make(seed) {
    let v = mix("sb" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const one = (n, cnt) => {
      for (let t = 0; t < 500; t++) {
        const isl = [{ x: R(n), y: R(n) }], occ = new Set([isl[0].y * n + isl[0].x]);
        for (let s = 0; s < 300 && isl.length < cnt; s++) {
          const p = isl[R(isl.length)], [dx, dy] = D4[R(4)], Ln = 2 + R(3), x = p.x + dx * Ln, y = p.y + dy * Ln;
          if (x < 0 || y < 0 || x >= n || y >= n || occ.has(y * n + x)) continue;
          let clear = true; for (let k = 1; k < Ln; k++) if (occ.has((p.y + dy * k) * n + p.x + dx * k)) clear = false; if (!clear) continue;
          if (D4.some(([a, b]) => occ.has((y + b) * n + x + a))) continue;
          isl.push({ x, y }); occ.add(y * n + x);
        }
        if (isl.length < cnt) continue;
        const { E, cross } = cands(isl, n), w = Array(E.length).fill(0), pa = isl.map((_, i) => i), f = x => pa[x] === x ? x : (pa[x] = f(pa[x]));
        const order = E.map((_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = R(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
        for (const k of order) { const e = E[k]; if (cross[k].some(j => w[j])) continue; if (f(e.a) !== f(e.b) || R(3) === 0) { w[k] = 1 + R(2); pa[f(e.a)] = f(e.b); } }
        if (!isl.every((_, i) => f(i) === f(0))) continue;
        const num = isl.map(() => 0); E.forEach((e, k) => { num[e.a] += w[k]; num[e.b] += w[k]; });
        const P = { n, isl, num }; if (count(P).sols !== 1) continue;
        return { ...P, sol: w };
      }
      return null;
    };
    const a = one(7, 9), b = one(8, 12);
    return a && b ? [a, b] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.w = Array(c.ps[c.i].sol.length).fill(0); };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function cycle(k) { const c = S.cur; k = +k; if (!c || !(k >= 0 && k < c.w.length)) return null; c.w[k] = (c.w[k] + 1) % 3; save(); return c.w[k]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], v = verdict(P, c.w);
      if (!v.ok) { c.miss++; save(); return { ...v, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "stepBridge");
      K.rpg?.addXP?.(25 + stars * 12, L("습지 데크 봉사", "Wetland deck volunteering"));
      K.emit("stepBridge", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const k = c.w.findIndex((x, i) => x !== P.sol[i]); if (k < 0) return null;
      c.hinted = c.i; c.w[k] = P.sol[k]; save(); return { k, v: P.sol[k] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "stepbridge"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🌉 습지 데크 다리 놓기", "🌉 Wetland deck bridges")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`모든 쉼터가 이어졌어요. 첫 산책객이 데크를 건너며 고개를 끄덕인다. 별 ${z.end.stars}개, 봉사 2시간.`, `Every rest spot is linked. The first walkers cross and nod. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 습지는 다 이어졌어요. 다음 습지.", "This wetland is linked. Next one.");
    const why = v => v.cross != null ? L("데크 두 개가 엇갈려요.", "Two decks cross.") : v.num != null ? L("숫자와 데크 수가 안 맞는 쉼터가 있어요.", "A rest spot has the wrong number of decks.") : L("쉼터가 두 덩이로 끊겨 있어요.", "The rest spots are split into separate groups.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], { E } = cands(P.isl, P.n), deg = P.isl.map(() => 0); E.forEach((e, k) => { deg[e.a] += c.w[k]; deg[e.b] += c.w[k]; });
        parts.push(el("p", "letter", L(`습지 ${c.i + 1}/2. 쉼터 사이 점선을 누르면 데크가 0, 1, 2개로 바뀌어요. 숫자는 그 쉼터에 이어질 데크 수. 엇갈리면 안 되고 모두 하나로 이어져야 해요. 틀린 점검 ${c.miss}번.`, `Wetland ${c.i + 1}/2. Tap a dotted line to cycle 0, 1, 2 decks. A number is how many decks touch that spot. No crossings, and everything must connect. Wrong checks: ${c.miss}.`)));
        const S0 = 300 / P.n, XY = p => [S0 * p.x + S0 / 2, S0 * p.y + S0 / 2];
        const svg = sv("svg", { viewBox: "0 0 300 300", width: "100%" }); svg.style.cssText = "max-width:320px;display:block;margin:6px auto;background:#14532d;border-radius:10px";
        E.forEach((e, k) => {
          const [x1, y1] = XY(P.isl[e.a]), [x2, y2] = XY(P.isl[e.b]), w = c.w[k], g = sv("g", { "data-edge": k, style: "cursor:pointer" });
          g.append(sv("line", { x1, y1, x2, y2, stroke: "transparent", "stroke-width": 16 }));
          if (!w) g.append(sv("line", { x1, y1, x2, y2, stroke: "#86efac", "stroke-width": 1.5, "stroke-dasharray": "3 5", opacity: 0.6 }));
          else { const o = w === 2 ? 3.5 : 0; for (const s of w === 2 ? [-1, 1] : [0]) g.append(sv("line", { x1: x1 + (e.h ? 0 : s * o), y1: y1 + (e.h ? s * o : 0), x2: x2 + (e.h ? 0 : s * o), y2: y2 + (e.h ? s * o : 0), stroke: "#d6a35c", "stroke-width": 4 })); }
          g.addEventListener("click", () => { cycle(k); open(); });
          svg.append(g);
        });
        P.isl.forEach((p, i) => {
          const [x, y] = XY(p), full = deg[i] === P.num[i], over = deg[i] > P.num[i];
          svg.append(sv("circle", { cx: x, cy: y, r: S0 * 0.36, fill: over ? "#b91c1c" : full ? "#065f46" : "#f8fafc", stroke: "#0f172a", "stroke-width": 2 }));
          const t = sv("text", { x, y: y + 5, fill: over || full ? "#fff" : "#0f172a", "font-size": 15, "font-weight": 700, "text-anchor": "middle" }); t.textContent = P.num[i]; svg.append(t);
        });
        parts.push(svg);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 걷기", "🔄 Remove all"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 데크 하나를 고쳐 놨어요. "이웃이 하나뿐인 쉼터부터 보면 돼."`, `${nm(c.friend)} fixes one deck. "Start with spots that have only one neighbor."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 9~12시, 도안 호수공원 습지에서 나무 데크 다리 놓기 봉사자를 찾아요.", "Saturdays 09:00-12:00, the Doan lake park wetland needs volunteers to lay wooden deck bridges."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 데크는 다 놓았어요. 개구리가 데크 밑에서 운다.", "This week's decks are laid. Frogs croak underneath."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("데크 봉사는 9~12시예요.", "Deck volunteering runs 09:00-12:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도안 관저 동네로 가요.", "Head to Doan-Gwanjeo."))); return frame(parts); }
      parts.push(el("p", null, L("공원 관리소 주무관: \"쉼터마다 받칠 수 있는 데크 수가 정해져 있어. 가로세로로만 놓고, 데크끼리 엇갈리면 안 되고, 어느 쉼터에서든 다른 쉼터로 다 갈 수 있어야 해.\"", "Park officer: \"Each rest spot can hold a set number of decks. Only straight across or down, no crossings, and every spot must reach every other.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🌉 도면 받기", "🌉 Take the plan"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🦢", color: "#86efac", t: L("습지 데크 놓는 중", "Laying wetland decks"), m: L(`습지 ${S.cur.i + 1}/2`, `Wetland ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🦢", color: "#86efac", t: L("습지 데크 다리 놓기 봉사", "Wetland deck volunteering"), m: L("토 9~12시, 도안 호수공원", "Sat 09:00-12:00, Doan lake park"), go: open, later: h() < 7 };
    });
    K.stepBridge = { open, start, cycle, check, reset, hint, cur, cands, verdict, count, make, get state() { return S; } };
  });
})();
