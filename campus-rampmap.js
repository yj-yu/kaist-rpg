/* campus-rampmap.js: ♿ 중구 산성동 무장애 길 지도 봉사. 토요일 13~17시, 중구 남쪽 동네에서 주마다 한 번.
   - 전동 휠체어를 타는 이웃이 집(🏠)에서 그 주 갈 곳(시장, 보건소, 우체국 같은)까지 갈 길을 골목 지도에 그린다. 지도는 7x7 칸.
     평지 1분, 오르막 3분, 계단과 공사 칸(🚧)은 못 지난다. 칸을 이어 누르면 길이 된다(바로 옆 칸만, 마지막 칸을 다시 누르면 지움).
   - 가장 빠른 길이면 별 둘, 2분 안쪽으로 더 걸리면 별 하나. 목적지에 닿아야 낼 수 있다.
   - make는 "칸 수가 가장 적은 길"이 오르막을 넘어 손해인 지도만 낸다.
   - 친구(우정 1단계)와 오면 한 번, 지금 끝에서 가장 빠른 길 세 칸을 그려 준다(why rampMap, 우정 +2, 별 둘이면 +3). 봉사 2시간(volunteerhours).
   이벤트 rampMap {stars, mins, friend, first}
   API: KRPG.rampMap = {open(), start(friend), tap(cell), submit(), hint(), cur(), cost, best, fewest, make, state}  저장 "kaist.rampmap.v1"  끄기 ?rampmap=0, 시험 ?rampmapany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]rampmap=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const T = a => L(a[0], a[1]);
  const KEY = "kaist.rampmap.v1", ANY = /[?&]rampmapany=1\b/.test(location.search), PLACE = "junggu-south", W = 7, H = 7, N = W * H;
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const GOALS = [["🏪", "시장", "the market"], ["🏥", "보건소", "the health center"], ["📮", "우체국", "the post office"], ["🏛️", "주민센터", "the community center"]];
  // g[i]: 0 평지, 1 오르막, 2 계단, 3 공사
  const COST = [1, 3, Infinity, Infinity];
  const nb = i => { const x = i % W, y = Math.floor(i / W), o = []; if (x > 0) o.push(i - 1); if (x < W - 1) o.push(i + 1); if (y > 0) o.push(i - W); if (y < H - 1) o.push(i + W); return o; };
  const cost = (P, path) => path.slice(1).reduce((s, i) => s + COST[P.g[i]], 0);
  function best(P, from = P.s) {
    const dist = Array(N).fill(Infinity), prev = Array(N).fill(-1), done = Array(N).fill(false); dist[from] = 0;
    for (;;) { let u = -1; for (let i = 0; i < N; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i; if (u < 0) break; done[u] = true; for (const w of nb(u)) { const c = dist[u] + COST[P.g[w]]; if (c < dist[w]) { dist[w] = c; prev[w] = u; } } }
    const path = []; if (dist[P.e] < Infinity) for (let i = P.e; i >= 0; i = prev[i]) path.unshift(i);
    return { mins: dist[P.e], path };
  }
  // 칸 수가 가장 적은 길(지나갈 수 있는 칸만, 같으면 먼저 찾은 것)
  function fewest(P) {
    const prev = Array(N).fill(-2), q = [P.s]; prev[P.s] = -1;
    while (q.length) { const u = q.shift(); if (u === P.e) break; for (const w of nb(u)) if (prev[w] === -2 && P.g[w] < 2) { prev[w] = u; q.push(w); } }
    if (prev[P.e] === -2) return null; const path = []; for (let i = P.e; i >= 0; i = prev[i]) path.unshift(i); return path;
  }
  function make(seed) {
    let v = mix("rm" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    for (let t = 0; t < 500; t++) {
      const g = Array.from({ length: N }, () => { const r = R(100); return r < 22 ? 1 : r < 34 ? 2 : r < 40 ? 3 : 0; });
      const s = R(W) + W * R(2), e = (W - 1 - R(W)) + W * (H - 1 - R(2)); if (s === e) continue; g[s] = 0; g[e] = 0;
      const P = { g, s, e, goal: R(GOALS.length) }, B = best(P), f = fewest(P);
      if (!isFinite(B.mins) || !f || B.path.length < 9) continue;
      if (cost(P, f) < B.mins + 3) continue;
      P.best = B.mins; return P;
    }
    return null;
  }
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const P = make(wk()); if (!P) return null;
      S.cur = { P, path: [P.s], lockN: 1, friend, hinted: false };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(i) {
      const c = S.cur; if (!c || !(i >= 0 && i < N)) return null;
      const last = c.path[c.path.length - 1];
      if (i === last && c.path.length > c.lockN) { c.path.pop(); save(); return "undo"; }
      if (c.P.g[i] >= 2 || c.path.includes(i) || !nb(last).includes(i) || last === c.P.e) return null;
      c.path.push(i); save(); return "add";
    }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted) return null;
      const last = c.path[c.path.length - 1], b = best(c.P, last); if (!isFinite(b.mins)) return null;
      const add = b.path.slice(1, 4).filter(i => !c.path.includes(i)); add.forEach(i => c.path.push(i)); c.lockN = c.path.length; c.hinted = true; save(); return add;
    }
    function submit() {
      const c = S.cur; if (!c || c.path[c.path.length - 1] !== c.P.e) return null;
      const m = cost(c.P, c.path), st = m <= c.P.best ? 2 : m <= c.P.best + 2 ? 1 : 0;
      S.cur = null; S.n++; S.stars += st; S.last = { day: d(), stars: st, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, st === 2 ? 3 : 2, "rampMap");
      K.rpg?.addXP?.(25 + st * 12, L("무장애 길 지도", "Barrier-free map"));
      K.emit("rampMap", { stars: st, mins: m, friend: c.friend, first: S.n === 1 });
      return { mins: m, best: c.P.best, stars: st };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "rampmap"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("♿ 무장애 길 지도", "♿ Barrier-free map")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
    const C = 40, FILL = ["#f5f5f4", "#fde68a", "#a8a29e", "#fca5a5"], MARK = ["", "⛰️", "🪜", "🚧"];
    function mapSvg(c) {
      const P = c.P, s = mk("svg", { viewBox: `0 0 ${W * C} ${H * C}` }); s.style.cssText = "width:100%;max-width:330px;display:block;margin:4px auto;border-radius:6px;touch-action:manipulation";
      for (let i = 0; i < N; i++) {
        const x = (i % W) * C, y = Math.floor(i / W) * C, on = c.path.includes(i);
        const r = mk("rect", { x: x + 1, y: y + 1, width: C - 2, height: C - 2, rx: 4, fill: on ? "#93c5fd" : FILL[P.g[i]], "data-cell": i, style: "cursor:pointer" });
        r.addEventListener("click", () => { tap(i); open(); }); s.append(r);
        const t = mk("text", { x: x + C / 2, y: y + C / 2 + 6, "font-size": 17, "text-anchor": "middle", "pointer-events": "none" });
        t.textContent = i === P.s ? "🏠" : i === P.e ? GOALS[P.goal][0] : MARK[P.g[i]]; s.append(t);
      }
      const pts = c.path.map(i => `${(i % W) * C + C / 2},${Math.floor(i / W) * C + C / 2}`).join(" ");
      s.append(mk("polyline", { points: pts, fill: "none", stroke: "#1d4ed8", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0.6, "pointer-events": "none" }));
      return s;
    }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.P, at = c.path[c.path.length - 1] === P.e;
        parts.push(el("p", "letter", L(`🏠에서 ${GOALS[P.goal][0]} ${GOALS[P.goal][1]}까지. 평지 1분, ⛰️ 오르막 3분, 🪜 계단과 🚧 공사는 못 지나요. 옆 칸을 이어 누르고, 마지막 칸을 다시 누르면 지워요. 지금 ${cost(P, c.path)}분.`, `From 🏠 to ${GOALS[P.goal][0]} ${GOALS[P.goal][2]}. Flat 1 min, ⛰️ slope 3 min, 🪜 stairs and 🚧 works are impassable. Tap neighboring cells; tap the last one again to undo. Now ${cost(P, c.path)} min.`)));
        parts.push(mapSvg(c));
        const r2 = el("div", "row");
        if (c.friend && !c.hinted && !at) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); note = z && z.length ? L(`${nm(c.friend)}: "여기서부터 세 칸은 이쪽이 편해." 하고 그려 줬어요.`, `${nm(c.friend)}: "From here, these three are easiest," and draws them in.`) : L(`${nm(c.friend)}: "음, 조금 되돌아가야겠는데."`, `${nm(c.friend)}: "Hmm, we need to back up a bit."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        if (at) { const go = btn(L("✅ 지도에 올리기", "✅ Add to the map"), () => { const z = submit(); if (!z) return; note = (z.stars === 2 ? L(`이웃 아저씨: "이 길이면 오르막 걱정 없겠네! 고마워요." (${z.mins}분)`, `Neighbor: "No hills to worry about on this one! Thank you." (${z.mins} min)`) : L(`이웃 아저씨: "고마워요. 동네 분이 ${z.best}분 길도 있다고 하더라고요." (${z.mins}분)`, `Neighbor: "Thanks. Someone mentioned a ${z.best}-minute way too." (${z.mins} min)`)) + " " + L(`별 ${z.stars}개, 봉사 2시간.`, `${z.stars} stars, 2 volunteer hours.`); open(); }); go.dataset.go = "done"; r2.append(go); }
        if (r2.children.length) parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 13~17시, 산성동 주민들이 휠체어로 다닐 수 있는 골목 지도를 같이 만들어요.", "Saturdays 13:00-17:00, Sanseong-dong residents map alleys a wheelchair can use."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 길은 지도에 올렸어요.", "This week's route is on the map."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("지도 모임은 13~17시예요.", "The mapping group meets 13:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("중구 남쪽 동네로 가야 해요. 버스를 타 보세요.", "Head to south Jung-gu. Try the bus."))); return frame(parts); }
      parts.push(el("p", null, L("전동 휠체어를 타는 이웃 아저씨: \"지도 앱은 늘 제일 짧은 길만 알려 줘요. 그 길에 언덕이 있으면 배터리가 반으로 줄죠.\"", "A neighbor who uses a power wheelchair: \"Map apps always give the shortest way. If there's a hill on it, my battery drops by half.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const go = btn(L("♿ 지도 펴기", "♿ Open the map"), () => { if (start(mate)) mate = null; open(); }); go.dataset.go = "start"; parts.push(go);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "♿", color: "#bfdbfe", t: L("무장애 길 그리는 중", "Drawing a barrier-free route"), m: L("산성동", "Sanseong-dong"), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "♿", color: "#bfdbfe", t: L("무장애 길 지도 봉사", "Barrier-free map volunteering"), m: L("토 13~17시, 중구 남쪽", "Sat 13:00-17:00, south Jung-gu"), go: open, later: h() < 11 };
    });
    K.rampMap = { open, start, tap, submit, hint, cur, cost, best, fewest, make, get state() { return S; } };
  });
})();
