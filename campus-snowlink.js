/* campus-snowlink.js: 🛣️ 유성 도심 골목 눈길 샛길 트기 봉사. 월요일 10~13시, 주마다 한 번, 유성 도심 300m 안.
   - 골목 지도에 집 앞 길목(점)과 골목(선)이 있다. 눈에 골목 하나만 막혀도 동네가 둘로 갈리는 골목은 주황색(다리, bridge).
   - 점선은 틀 수 있는 샛길(쪽문, 공터 통로). 가장 적은 샛길을 터서 어느 골목 하나가 막혀도 다들 오갈 수 있게 한다(2-변 연결).
   - 판 둘(길목 8, 10). "주황 골목을 하나씩, 목록에서 처음 맞는 샛길로 메우기"(greedy)는 샛길이 더 드는 판만 낸다.
   - 점선을 누르면 트고 다시 누르면 닫는다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 맞는 샛길 하나를 터 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 snowLink {stars, friend, first}
   API: KRPG.snowLink = {open(), start(friend), tap(k), check(), reset(), hint(), cur(), bridges, best, naive, make, state}
   저장 "kaist.snowlink.v1"  끄기 ?snowlink=0, 시험 ?snowlinkany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]snowlink=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.snowlink.v1", ANY = /[?&]snowlinkany=1\b/.test(location.search), PLACE = "yuseong-center";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // n 점, E [[a,b]] 골목. 다리 = 빼면 연결이 끊기는 골목의 번호들
  function conn(n, E, skip) {
    const adj = Array.from({ length: n }, () => []); E.forEach(([a, b], k) => { if (k !== skip) { adj[a].push(b); adj[b].push(a); } });
    const seen = new Set([0]), st = [0]; while (st.length) { const u = st.pop(); for (const v of adj[u]) if (!seen.has(v)) { seen.add(v); st.push(v); } }
    return seen.size === n;
  }
  const bridges = (n, E) => E.map((_, k) => k).filter(k => !conn(n, E, k));
  // 가장 적은 샛길 묶음(작은 것부터 다 해 봄)
  function best(P) {
    const m = P.C.length;
    for (let s = 1; s <= m; s++) {
      const pick = []; let out = null;
      const go = from => { if (out) return; if (pick.length === s) { if (!bridges(P.n, P.E.concat(pick.map(k => P.C[k]))).length) out = pick.slice(); return; } for (let k = from; k < m; k++) { pick.push(k); go(k + 1); pick.pop(); } };
      go(0); if (out) return out;
    }
    return null;
  }
  // 첫 주황 골목을 메우는 목록의 첫 샛길을 차례로
  function naive(P) {
    const on = [];
    for (let t = 0; t < P.C.length; t++) {
      const E = P.E.concat(on.map(k => P.C[k])), br = bridges(P.n, E); if (!br.length) return on.length;
      const b0 = br[0], k = P.C.findIndex((c, j) => !on.includes(j) && !bridges(P.n, E.concat([c])).includes(b0)); if (k < 0) return Infinity; on.push(k);
    }
    return bridges(P.n, P.E.concat(on.map(k => P.C[k]))).length ? Infinity : on.length;
  }
  const cross = (p, q, r, s) => { const o = (a, b, c) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)); return o(p, q, r) * o(p, q, s) < 0 && o(r, s, p) * o(r, s, q) < 0; };
  function make(seed) {
    let v = mix("sl1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (n, lo) => {
      for (let t = 0; t < 400; t++) {
        const cols = n <= 8 ? 3 : 4, pt = [];
        for (let i = 0; i < n; i++) pt.push({ x: 12 + (i % cols) * (76 / (cols - 1)) + R(9) - 4, y: 12 + ((i / cols) | 0) * 30 + R(9) - 4 });
        const d = (a, b) => Math.hypot(pt[a].x - pt[b].x, pt[a].y - pt[b].y), E = [], has = (a, b) => E.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
        // 선분이 다른 점 곁을 스치면 겹쳐 보이니 뺀다
        const clear = (a, b) => pt.every((p, i) => { if (i === a || i === b) return true; const A = pt[a], B = pt[b], dx = B.x - A.x, dy = B.y - A.y, t = Math.max(0, Math.min(1, ((p.x - A.x) * dx + (p.y - A.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(A.x + t * dx - p.x, A.y + t * dy - p.y) > 6; });
        const ok = (a, b, L2) => clear(a, b) && !L2.some(([x, y]) => x !== a && x !== b && y !== a && y !== b && cross(pt[a], pt[b], pt[x], pt[y]));
        for (let i = 1; i < n; i++) { const c = [...Array(i).keys()].sort((a, b) => d(i, a) - d(i, b)).filter(j => ok(i, j, E)); if (!c.length) break; const j = c[R(Math.min(2, c.length))]; E.push([j, i]); }
        if (E.length !== n - 1) continue;
        const pairs = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (!has(a, b) && d(a, b) < 46) pairs.push([a, b]);
        for (let k = pairs.length - 1; k > 0; k--) { const j = R(k + 1); [pairs[k], pairs[j]] = [pairs[j], pairs[k]]; }
        let extra = 1 + R(2); for (const [a, b] of pairs) { if (extra && ok(a, b, E)) { E.push([a, b]); extra--; } }
        const C = []; for (const [a, b] of pairs) { if (C.length >= n - 1) break; if (!has(a, b) && ok(a, b, E) && ok(a, b, C)) C.push([a, b]); }
        const P = { n, pt: pt.map(p => ({ x: Math.round(p.x), y: Math.round(p.y) })), E, C };
        if (bridges(n, E).length < 3 || bridges(n, E.concat(C)).length) continue;
        const B = best(P); if (!B || B.length < lo || naive(P) <= B.length) continue;
        return { ...P, opt: B.length, sol: B };
      }
      return null;
    };
    const p = one(8, 2), q = one(10, 3);
    return p && q ? [p, q] : null;
  }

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
      S.cur = { ps, i: 0, on: [], stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const live = c => { const P = c.ps[c.i]; return bridges(P.n, P.E.concat(c.on.map(k => P.C[k]))).filter(k => k < P.E.length); };
    function tap(k) { const c = S.cur; k = +k; if (!c || !(k >= 0 && k < c.ps[c.i].C.length)) return null; const j = c.on.indexOf(k); if (j >= 0) c.on.splice(j, 1); else c.on.push(k); save(); return c.on.includes(k); }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = live(c).length;
      if (left || c.on.length > P.opt) { c.miss++; save(); return { left, k: c.on.length, opt: P.opt, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.on = [];
      if (c.i < 2) { save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "snowLink");
      K.rpg?.addXP?.(25 + stars * 12, L("골목 눈길 샛길 봉사", "Snowy alley shortcut volunteering"));
      K.emit("snowLink", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.on = []; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      // 지금 튼 샛길을 그대로 두고 맞출 수 있으면 그 답에서, 아니면 정답에서 하나
      const keep = c.on.filter(k => P.sol.includes(k)); let k = P.sol.find(x => !c.on.includes(x)), back = false;
      if (keep.length < c.on.length) { back = true; c.on = keep; }
      if (k == null) return null; c.on.push(k); c.hinted = c.i; save(); return { k, back };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "snowlink"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🛣️ 골목 눈길 샛길 트기", "🛣️ Snowy alley shortcuts")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`통장님이 지도에 동그라미를 친다. "이제 어느 골목에 눈이 쌓여도 다들 돌아서 나올 수 있겠네." 별 ${z.end.stars}개, 봉사 2시간.`, `The neighborhood head circles the map. "Now whichever alley snows in, everyone can get around." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 동네는 됐어요. 옆 동네 지도.", "This block is done. Next block's map.");
    const why = z => z.left ? L(`아직 막히면 동네가 갈리는 골목이 ${z.left}개 있어요(주황).`, `${z.left} alleys would still cut the block in two (orange).`) : L(`다 이어졌지만 샛길을 ${z.k}개 텄어요. ${z.opt}개면 돼요.`, `Everything's covered, but you opened ${z.k} shortcuts. ${z.opt} is enough.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], br = new Set(live(c));
        parts.push(el("p", "letter", L(`지도 ${c.i + 1}/2. 주황 골목은 눈에 막히면 동네가 갈려요. 점선 샛길을 눌러 트고, 가장 적은 샛길로 주황을 다 없애요. 튼 샛길 ${c.on.length}개, 틀린 점검 ${c.miss}번.`, `Map ${c.i + 1}/2. If an orange alley snows in, the block splits. Tap dashed shortcuts to open them and clear all the orange with as few as possible. Opened: ${c.on.length}, wrong checks: ${c.miss}.`)));
        const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
        const s = mk("svg", { viewBox: `0 0 100 ${Math.max(...P.pt.map(p => p.y)) + 12}` }); s.style.cssText = "width:100%;max-width:340px;display:block;margin:6px auto;background:#0f172a;border-radius:10px";
        const at = i => P.pt[i];
        P.E.forEach(([a, b], k) => s.append(mk("line", { x1: at(a).x, y1: at(a).y, x2: at(b).x, y2: at(b).y, stroke: br.has(k) ? "#f97316" : "#94a3b8", "stroke-width": br.has(k) ? 2.6 : 2, "stroke-linecap": "round" })));
        P.C.forEach(([a, b], k) => {
          const on = c.on.includes(k), g = mk("g", { "data-link": k }); g.style.cursor = "pointer";
          g.append(mk("line", { x1: at(a).x, y1: at(a).y, x2: at(b).x, y2: at(b).y, stroke: "transparent", "stroke-width": 8 }));
          g.append(mk("line", { x1: at(a).x, y1: at(a).y, x2: at(b).x, y2: at(b).y, stroke: on ? "#38bdf8" : "#64748b", "stroke-width": on ? 2.4 : 1.4, "stroke-dasharray": on ? "" : "3 2.5" }));
          g.addEventListener("click", () => { tap(k); open(); }); s.append(g);
        });
        P.pt.forEach(p => s.append(mk("circle", { cx: p.x, cy: p.y, r: 3.4, fill: "#e2e8f0", stroke: "#0f172a", "stroke-width": 1 })));
        parts.push(s);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 닫기", "🔄 Close all"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.back ? "몇 개는 닫자. " : ""}이 샛길 하나 텄어. "막다른 골목 끝끼리 이어 봐. 샛길 하나로 주황 여러 개가 한꺼번에 꺼져."`, `${nm(c.friend)}: ${z.back ? "Let's close a few. " : ""}I opened this one. "Link dead ends to each other. One shortcut can clear several orange alleys at once."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 10~13시, 유성 도심 주민센터가 골목 눈길 샛길을 같이 정할 봉사자를 찾아요.", "Mondays 10:00-13:00, the Yuseong community center needs helpers to plan snowy alley shortcuts."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 샛길은 다 정했어요. 쪽문마다 '겨울 통행' 표지가 붙었다.", "This week's shortcuts are set. Every side gate has a winter passage sign."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("주민센터 봉사는 10~13시예요.", "Community center volunteering runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("유성 도심(온천역 쪽)으로 가요.", "Head to downtown Yuseong (Oncheon station)."))); return frame(parts); }
      parts.push(el("p", null, L("통장님: \"눈 오면 골목 하나만 막혀도 안쪽 집들이 고립돼요. 쪽문이나 공터 통로를 몇 군데 열 수 있는데, 열 때마다 관리가 일이라 최대한 적게요. 막힌 골목마다 하나씩 메우다 보면 꼭 남아돌더라고요.\"", "Neighborhood head: \"When it snows, one blocked alley can strand the houses behind it. We can open a few side gates or lot passages, but each one is work to keep up, so as few as possible. Patching each risky alley one by one always ends up with extras.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🛣️ 지도 받기", "🛣️ Take the map"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🛣️", color: "#38bdf8", t: L("골목 샛길 정하는 중", "Planning alley shortcuts"), m: L(`지도 ${S.cur.i + 1}/2`, `Map ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🛣️", color: "#38bdf8", t: L("골목 눈길 샛길 봉사", "Snowy alley shortcut volunteering"), m: L("월 10~13시, 유성 도심", "Mon 10:00-13:00, downtown Yuseong"), go: open, later: h() < 8 };
    });
    K.snowLink = { open, start, tap, check, reset, hint, cur, bridges, best, naive, make, get state() { return S; } };
  });
})();
