/* campus-guardpost.js: 🧑‍✈️ 중구 남쪽 안심 귀갓길 지킴이 자리 정하기 봉사. 월요일 19~22시, 주마다 한 번.
   - 골목 지도(갈림길과 골목, 고리 없는 나무 모양). 지킴이는 갈림길에 선다. 골목은 양 끝 중 한쪽에 지킴이가 있으면 지켜진다.
   - 모든 골목을 지키는 가장 적은 지킴이 수(나무 DP)에 닿아야 통과.
   - "골목이 제일 많이 모인 갈림길부터"(greedy)로는 최소에 못 닿는 판만 낸다.
   - 판 둘(갈림길 12곳, 20곳). 갈림길을 누르면 지킴이를 세우거나 뺀다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 내 배치에 가장 가까운 최소 배치와 다른 갈림길 하나를 고쳐 준다(why guardPost, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 guardPost {stars, friend, first}
   API: KRPG.guardPost = {open(), start(friend), tap(v), check(), reset(), hint(), cur(), best, greedy, verdict, make, state}
   저장 "kaist.guardpost.v1"  끄기 ?guardpost=0, 시험 ?guardpostany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]guardpost=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.guardpost.v1", ANY = /[?&]guardpostany=1\b/.test(location.search), PLACE = "junggu-south";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const sv = (tg, a) => { const n = document.createElementNS("http://www.w3.org/2000/svg", tg); for (const k in a) n.setAttribute(k, a[k]); return n; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 나무 DP. pref가 있으면 지킴이 수 최소 안에서 pref와 다른 갈림길이 가장 적은 배치
  function best(P, pref) {
    const n = P.w * P.h, adj = Array.from({ length: n }, () => []); P.E.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
    const on = v => 1000 + (pref && !pref[v] ? 1 : 0), off = v => (pref && pref[v] ? 1 : 0);
    const order = [], par = Array(n).fill(-1), seen = Array(n).fill(false), st = [0]; seen[0] = true;
    while (st.length) { const v = st.pop(); order.push(v); for (const u of adj[v]) if (!seen[u]) { seen[u] = true; par[u] = v; st.push(u); } }
    const D0 = Array(n).fill(0), D1 = Array(n).fill(0);
    for (let i = order.length - 1; i >= 0; i--) {
      const v = order[i]; let a = off(v), b = on(v);
      for (const u of adj[v]) if (par[u] === v) { a += D1[u]; b += Math.min(D0[u], D1[u]); }
      D0[v] = a; D1[v] = b;
    }
    const pick = Array(n).fill(0), want = Array(n).fill(0); want[0] = D1[0] <= D0[0] ? 1 : 0;
    for (const v of order) { pick[v] = want[v]; for (const u of adj[v]) if (par[u] === v) want[u] = pick[v] ? (D1[u] <= D0[u] ? 1 : 0) : 1; }
    return { k: pick.reduce((s, x) => s + x, 0), pick };
  }
  function greedy(P) {
    const left = P.E.slice(); let k = 0;
    while (left.length) {
      const deg = new Map(); left.forEach(([a, b]) => { deg.set(a, (deg.get(a) || 0) + 1); deg.set(b, (deg.get(b) || 0) + 1); });
      let v = -1, m = -1; for (const [x, c] of deg) if (c > m || (c === m && x < v)) { v = x; m = c; }
      k++; for (let i = left.length - 1; i >= 0; i--) if (left[i][0] === v || left[i][1] === v) left.splice(i, 1);
    }
    return k;
  }
  function verdict(P, g) {
    const open = P.E.findIndex(([a, b]) => !g[a] && !g[b]); if (open >= 0) return { open };
    const k = g.reduce((s, x) => s + x, 0), b = best(P).k; if (k > b) return { more: k, best: b };
    return { ok: true, k };
  }
  function make(seed) {
    let s = mix("gp" + seed); const R = m => { s = Math.imul(s ^ (s >>> 15), 2246822507) >>> 0; s = (s ^ (s >>> 13)) >>> 0; return s % m; };
    const one = (w, h) => {
      for (let t = 0; t < 2000; t++) {
        const all = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y * w + x; if (x < w - 1) all.push([v, v + 1]); if (y < h - 1) all.push([v, v + w]); }
        for (let i = all.length - 1; i > 0; i--) { const j = R(i + 1); [all[i], all[j]] = [all[j], all[i]]; }
        const pa = Array.from({ length: w * h }, (_, i) => i), f = x => pa[x] === x ? x : (pa[x] = f(pa[x])), E = [];
        for (const [a, b] of all) if (f(a) !== f(b)) { pa[f(a)] = f(b); E.push([a, b]); }
        const P = { w, h, E }, b = best(P).k;
        if (greedy(P) <= b) continue;
        return { ...P, best: b };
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
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { const P = c.ps[c.i]; c.g = Array(P.w * P.h).fill(0); };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(v) { const c = S.cur; v = +v; if (!c || !(v >= 0 && v < c.g.length)) return null; c.g[v] = c.g[v] ? 0 : 1; save(); return c.g[v]; }
    function check() {
      const c = S.cur; if (!c) return null; const v = verdict(c.ps[c.i], c.g);
      if (!v.ok) { c.miss++; save(); return { ...v, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "guardPost");
      K.rpg?.addXP?.(25 + stars * 12, L("안심 귀갓길 봉사", "Safe-walk volunteering"));
      K.emit("guardPost", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], b = best(P, c.g).pick;
      const v = c.g.findIndex((x, i) => x !== b[i]); if (v < 0) return null;
      c.g[v] = b[v]; c.hinted = c.i; save(); return { v, on: !!b[v] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "guardpost"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧑‍✈️ 안심 귀갓길 지킴이", "🧑‍✈️ Safe-walk guards")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`배치표가 확정됐어요. 늦게 귀가하는 학생이 지킴이에게 고개 숙여 인사한다. 별 ${z.end.stars}개, 봉사 2시간.`, `The roster is set. A student heading home late bows to a guard. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 구역은 다 지켜져요. 다음 구역.", "This zone is covered. Next zone.");
    const why = v => v.open != null ? L("아무도 안 지키는 골목이 있어요(빨간 점선).", "An alley has no guard on either end (red dashes).") : L(`다 지켜지긴 하는데 지킴이 ${v.more}명이에요. ${v.best}명이면 돼요.`, `Everything is covered, but with ${v.more} guards. ${v.best} is enough.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], k = c.g.reduce((s, x) => s + x, 0), S0 = 300 / Math.max(P.w, P.h), ox = (300 - S0 * P.w) / 2, oy = (300 - S0 * P.h) / 2;
        const XY = v => [ox + S0 * (v % P.w) + S0 / 2, oy + S0 * ((v / P.w) | 0) + S0 / 2];
        parts.push(el("p", "letter", L(`구역 ${c.i + 1}/2. 갈림길을 누르면 지킴이를 세우거나 빼요. 골목은 양 끝 중 한쪽에 지킴이가 있으면 지켜져요. 지킴이 ${k}명, 목표 ${P.best}명. 틀린 점검 ${c.miss}번.`, `Zone ${c.i + 1}/2. Tap a junction to place or remove a guard. An alley is covered if either end has a guard. Guards: ${k}, goal ${P.best}. Wrong checks: ${c.miss}.`)));
        const svg = sv("svg", { viewBox: `0 0 300 ${oy * 2 + S0 * P.h}`, width: "100%" }); svg.style.cssText = "max-width:320px;display:block;margin:6px auto;background:#0b1220;border-radius:10px";
        P.E.forEach(([a, b]) => { const [x1, y1] = XY(a), [x2, y2] = XY(b), ok = c.g[a] || c.g[b]; svg.append(sv("line", { x1, y1, x2, y2, stroke: ok ? "#4ade80" : "#f87171", "stroke-width": ok ? 5 : 3, "stroke-dasharray": ok ? "" : "6 5" })); });
        for (let v = 0; v < P.w * P.h; v++) {
          const [x, y] = XY(v), g = sv("g", { "data-node": v, style: "cursor:pointer" });
          g.append(sv("circle", { cx: x, cy: y, r: S0 * 0.28, fill: c.g[v] ? "#facc15" : "#1e293b", stroke: "#e2e8f0", "stroke-width": 2 }));
          if (c.g[v]) { const t = sv("text", { x, y: y + 6, "font-size": 16, "text-anchor": "middle" }); t.textContent = "🦺"; g.append(t); }
          g.addEventListener("click", () => { tap(v); open(); });
          svg.append(g);
        }
        parts.push(svg);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 빼기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 지킴이 한 명을 ${z.on ? "세웠어요" : "뺐어요"}. "막다른 골목 끝엔 세우지 마. 한 칸 안쪽이 더 많이 지켜."`, `${nm(c.friend)} ${z.on ? "places" : "removes"} one guard. "Never at a dead end. One step in covers more."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 19~22시, 중구 남쪽 주민센터에서 안심 귀갓길 지킴이 자리를 정할 봉사자를 찾아요.", "Mondays 19:00-22:00, the south Jung-gu community center needs volunteers to place safe-walk guards."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 배치는 끝났어요. 지킴이들이 형광 조끼를 입는다.", "This week's roster is done. The guards put on their vests."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("지킴이 배치는 19~22시예요.", "Guard placement runs 19:00-22:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("중구 남쪽 동네로 가요.", "Head to south Jung-gu."))); return frame(parts); }
      parts.push(el("p", null, L("자율방범대장: \"지킴이는 갈림길에 서서 이어진 골목을 다 봐. 모든 골목에 한쪽 끝이라도 지킴이가 있어야 해. 사람이 모자라니 제일 적게.\"", "Patrol captain: \"A guard at a junction watches every alley touching it. Each alley needs a guard on at least one end. We're short on people, so use as few as possible.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🧑‍✈️ 골목 지도 받기", "🧑‍✈️ Take the alley map"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧑‍✈️", color: "#facc15", t: L("지킴이 자리 정하는 중", "Placing guards"), m: L(`구역 ${S.cur.i + 1}/2`, `Zone ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 22) return null;
      return { ic: "🧑‍✈️", color: "#facc15", t: L("안심 귀갓길 지킴이 봉사", "Safe-walk guard volunteering"), m: L("월 19~22시, 중구 남쪽", "Mon 19:00-22:00, south Jung-gu"), go: open, later: h() < 17 };
    });
    K.guardPost = { open, start, tap, check, reset, hint, cur, best, greedy, verdict, make, get state() { return S; } };
  });
})();
