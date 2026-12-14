/* campus-sandbag.js: 🛡️ 도안 갑천 물길 모래주머니 쌓기 봉사. 화요일 9~12시, 주마다 한 번.
   - 장마 전 점검. 강(왼쪽)에서 마을(오른쪽)로 물이 흘러들 수 있는 물길 그물망. 물길마다 막는 데 드는 모래주머니 수가 적혀 있다.
   - 강에서 마을로 이어진 길이 하나도 없게 막되, 모래주머니 합이 가장 적어야 한다(최소 절단 = 최대 흐름).
   - "강 쪽 입구를 다 막기", "마을 쪽 입구를 다 막기"로는 최소에 못 닿는 판만 낸다.
   - 판 둘(4x3, 5x4 갈림목). 물길을 누르면 막고 다시 누르면 튼다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 최소 절단과 다른 물길 하나를 고쳐 준다(why sandBag, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 sandBag {stars, friend, first}
   API: KRPG.sandBag = {open(), start(friend), tap(k), check(), reset(), hint(), cur(), flow, leaks, make, state}
   저장 "kaist.sandbag.v1"  끄기 ?sandbag=0, 시험 ?sandbagany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sandbag=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.sandbag.v1", ANY = /[?&]sandbagany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const sv = (tg, a) => { const n = document.createElementNS("http://www.w3.org/2000/svg", tg); for (const k in a) n.setAttribute(k, a[k]); return n; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 꼭짓점: 0..w*h-1 갈림목, S = w*h(강), T = w*h+1(마을). E: [a, b, 모래주머니]
  // 막지 않은 물길로 S에서 T까지 가면 새는 길(true)
  function leaks(P, block) {
    const n = P.w * P.h + 2, adj = Array.from({ length: n }, () => []); P.E.forEach(([a, b], k) => { if (!block[k]) { adj[a].push(b); adj[b].push(a); } });
    const S = n - 2, T = n - 1, seen = new Set([S]), st = [S];
    while (st.length) { const v = st.pop(); if (v === T) return true; for (const u of adj[v]) if (!seen.has(u)) { seen.add(u); st.push(u); } }
    return false;
  }
  // 최대 흐름(에드먼즈 카프)과 강 쪽에서 닿는 꼭짓점으로 정한 최소 절단 물길들
  function flow(P) {
    const n = P.w * P.h + 2, S = n - 2, T = n - 1, cap = Array.from({ length: n }, () => Array(n).fill(0));
    P.E.forEach(([a, b, c]) => { cap[a][b] += c; cap[b][a] += c; });
    let f = 0;
    for (;;) {
      const par = Array(n).fill(-1); par[S] = S; const q = [S];
      while (q.length && par[T] < 0) { const v = q.shift(); for (let u = 0; u < n; u++) if (par[u] < 0 && cap[v][u] > 0) { par[u] = v; q.push(u); } }
      if (par[T] < 0) break;
      let m = Infinity; for (let v = T; v !== S; v = par[v]) m = Math.min(m, cap[par[v]][v]);
      for (let v = T; v !== S; v = par[v]) { cap[par[v]][v] -= m; cap[v][par[v]] += m; }
      f += m;
    }
    const side = new Set([S]), q = [S]; while (q.length) { const v = q.shift(); for (let u = 0; u < n; u++) if (!side.has(u) && cap[v][u] > 0) { side.add(u); q.push(u); } }
    const cut = P.E.map(([a, b]) => side.has(a) !== side.has(b) ? 1 : 0);
    return { f, cut };
  }
  function make(seed) {
    let v = mix("sg" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (w, h) => {
      for (let t = 0; t < 3000; t++) {
        const S = w * h, T = S + 1, E = [];
        for (let y = 0; y < h; y++) { E.push([S, y * w, 2 + R(4)]); E.push([y * w + w - 1, T, 2 + R(4)]); }
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = y * w + x; if (x < w - 1 && R(6)) E.push([c, c + 1, 1 + R(4)]); if (y < h - 1 && R(3) === 0) E.push([c, c + w, 1 + R(3)]); }
        const P = { w, h, E };
        if (!leaks(P, E.map(() => 0))) continue;
        const { f } = flow(P);
        const inS = E.reduce((s, e) => s + (e[0] === S ? e[2] : 0), 0), inT = E.reduce((s, e) => s + (e[1] === T ? e[2] : 0), 0);
        if (inS <= f || inT <= f || f < 3) continue;
        return { ...P, best: f };
      }
      return null;
    };
    const p = one(4, 3), q = one(5, 4);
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
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.b = Array(c.ps[c.i].E.length).fill(0); };
    const bags = (P, b) => P.E.reduce((s, e, k) => s + (b[k] ? e[2] : 0), 0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(k) { const c = S.cur; k = +k; if (!c || !(k >= 0 && k < c.b.length)) return null; c.b[k] = c.b[k] ? 0 : 1; save(); return c.b[k]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], leak = leaks(P, c.b), n = bags(P, c.b);
      if (leak || n > P.best) { c.miss++; save(); return { leak, n, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "sandBag");
      K.rpg?.addXP?.(25 + stars * 12, L("물길 모래주머니 봉사", "Sandbag volunteering"));
      K.emit("sandBag", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], cut = flow(P).cut;
      let k = c.b.findIndex((x, i) => x && !cut[i]); if (k < 0) k = cut.findIndex((x, i) => x && !c.b[i]); if (k < 0) return null;
      c.b[k] = cut[k]; c.hinted = c.i; save(); return { k, on: !!cut[k] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sandbag"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🛡️ 물길 모래주머니", "🛡️ Floodway sandbags")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`물막이가 끝났어요. 하천 관리소 주무관이 "장마 와도 마을은 괜찮겠다" 한다. 별 ${z.end.stars}개, 봉사 2시간.`, `The barriers are done. The river officer says, "The village will be fine when the rains come." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 물길은 다 막았어요. 다음 물길.", "This floodway is sealed. Next one.");
    const why = z => z.leak ? L("아직 강에서 마을까지 물이 새는 길이 있어요(파란 길).", "Water can still reach the village (blue path).") : L(`다 막긴 했는데 모래주머니 ${z.n}개예요. ${z.best}개면 돼요.`, `It's sealed, but with ${z.n} sandbags. ${z.best} is enough.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], S0 = P.w * P.h, T0 = S0 + 1, n = bags(P, c.b), gx = 240 / P.w, gy = 220 / P.h;
        const XY = v => v === S0 ? null : v === T0 ? null : [40 + gx * (v % P.w) + gx / 2, 20 + gy * ((v / P.w) | 0) + gy / 2];
        // 물이 닿는 곳(막지 않은 길로 강에서)
        const adj = Array.from({ length: S0 + 2 }, () => []); P.E.forEach(([a, b], k) => { if (!c.b[k]) { adj[a].push(b); adj[b].push(a); } });
        const wet = new Set([S0]), st = [S0]; while (st.length) { const v = st.pop(); for (const u of adj[v]) if (!wet.has(u)) { wet.add(u); st.push(u); } }
        parts.push(el("p", "letter", L(`물길 ${c.i + 1}/2. 왼쪽 강에서 오른쪽 마을까지 물이 못 가게 물길을 눌러 막아요(다시 누르면 틈). 숫자는 그 물길을 막는 모래주머니 수. 지금 ${n}개, 최소 ${P.best}개. 틀린 점검 ${c.miss}번.`, `Floodway ${c.i + 1}/2. Tap channels to block them so the river (left) can't reach the village (right). Tap again to reopen. Numbers are sandbags needed. Now ${n}, minimum ${P.best}. Wrong checks: ${c.miss}.`)));
        const svg = sv("svg", { viewBox: "0 0 320 260", width: "100%" }); svg.style.cssText = "max-width:340px;display:block;margin:6px auto;background:#14532d;border-radius:10px";
        svg.append(sv("rect", { x: 0, y: 0, width: 22, height: 260, fill: "#2563eb" })); svg.append(sv("rect", { x: 298, y: 0, width: 22, height: 260, fill: wet.has(T0) ? "#1d4ed8" : "#a16207" }));
        const lt = sv("text", { x: 11, y: 135, fill: "#fff", "font-size": 12, "text-anchor": "middle" }); lt.textContent = "🌊"; svg.append(lt);
        const rt = sv("text", { x: 309, y: 135, fill: "#fff", "font-size": 12, "text-anchor": "middle" }); rt.textContent = "🏘️"; svg.append(rt);
        P.E.forEach(([a, b, cap], k) => {
          const pa = a === S0 ? [22, XY(b)[1]] : XY(a), pb = b === T0 ? [298, XY(a)[1]] : XY(b), blocked = !!c.b[k], w = !blocked && wet.has(a) && wet.has(b);
          const g = sv("g", { "data-ch": k, style: "cursor:pointer" });
          g.append(sv("line", { x1: pa[0], y1: pa[1], x2: pb[0], y2: pb[1], stroke: "transparent", "stroke-width": 18 }));
          g.append(sv("line", { x1: pa[0], y1: pa[1], x2: pb[0], y2: pb[1], stroke: blocked ? "#a16207" : w ? "#60a5fa" : "#86efac", "stroke-width": blocked ? 7 : 4, "stroke-dasharray": blocked ? "" : w ? "" : "4 4" }));
          const mx = (pa[0] + pb[0]) / 2, my = (pa[1] + pb[1]) / 2;
          g.append(sv("circle", { cx: mx, cy: my, r: 9, fill: blocked ? "#78350f" : "#0f172a", stroke: "#e2e8f0", "stroke-width": 1 }));
          const t = sv("text", { x: mx, y: my + 4, fill: "#fff", "font-size": 11, "font-weight": 700, "text-anchor": "middle" }); t.textContent = cap; g.append(t);
          g.addEventListener("click", () => { tap(k); open(); });
          svg.append(g);
        });
        for (let v = 0; v < S0; v++) { const [x, y] = XY(v); svg.append(sv("circle", { cx: x, cy: y, r: 5, fill: wet.has(v) ? "#60a5fa" : "#d6d3d1" })); }
        parts.push(svg);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 트기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 물길 하나를 ${z.on ? "막았어요" : "텄어요"}. "입구만 보지 말고 물길이 좁아지는 허리를 찾아."`, `${nm(c.friend)} ${z.on ? "blocks" : "reopens"} one channel. "Don't just watch the ends. Find where the network narrows."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 9~12시, 도안 갑천 하천 관리소에서 장마 대비 모래주머니를 쌓을 봉사자를 찾아요.", "Tuesdays 09:00-12:00, the Doan Gapcheon river office needs volunteers to place sandbags before the monsoon."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 물막이는 끝났어요. 왜가리가 둑 위에 서 있다.", "This week's barriers are done. A heron stands on the levee."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("모래주머니 봉사는 9~12시예요.", "Sandbag volunteering runs 09:00-12:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도안 관저 동네로 가요.", "Head to Doan-Gwanjeo."))); return frame(parts); }
      parts.push(el("p", null, L("하천 관리소 주무관: \"강물이 마을까지 들어올 물길을 다 끊어야 해. 물길마다 막는 데 드는 모래주머니 수가 달라. 주머니가 모자라니 제일 적게.\"", "River officer: \"Cut every route the river could take into the village. Each channel needs a different number of sandbags. We're short, so use as few as possible.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🛡️ 물길 지도 받기", "🛡️ Take the floodway map"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🛡️", color: "#60a5fa", t: L("물길 막는 중", "Blocking floodways"), m: L(`물길 ${S.cur.i + 1}/2`, `Floodway ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🛡️", color: "#60a5fa", t: L("물길 모래주머니 봉사", "Sandbag volunteering"), m: L("화 9~12시, 도안 갑천", "Tue 09:00-12:00, Doan Gapcheon"), go: open, later: h() < 7 };
    });
    K.sandBag = { open, start, tap, check, reset, hint, cur, flow, leaks, make, get state() { return S; } };
  });
})();
