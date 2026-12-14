/* campus-outingguide.js: 🦯 대전역 시장 동네 경로당 나들이 길동무 봉사. 월요일 10~13시, 주마다 한 번.
   - 어르신 나들이 노선도(지어낸 마을 노선 넷, 정류장 열둘). 탈 때마다 기다리는 7분, 구간마다 걸리는 분.
   - 출발 정류장에서 목적지까지 노선을 골라 타고 내린다. 판 둘:
     하나는 갈아타는 게 빠른 판(안 갈아타기만 고집하면 손해), 하나는 덜 갈아타는 게 빠른 판(차 안 시간만 보면 손해).
   - 가장 짧은 시간(다익스트라)보다 2분 안이면 판마다 별 하나. 한 번 무르기, 처음부터.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 좋은 다음 탈 것을 대신 고른다(why outingGuide, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 outingGuide {stars, friend, first}
   API: KRPG.outingGuide = {open(), start(friend), board(l), ride(to), undo(), reset(), hint(), cur(), rides, plan, make, state}
   저장 "kaist.outingguide.v1"  끄기 ?outingguide=0, 시험 ?outingguideany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]outingguide=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.outingguide.v1", ANY = /[?&]outingguideany=1\b/.test(location.search), PLACE = "station-market";
  const W = 4, H = 3, WAIT = 7;
  const STOPS = [["경로당", "Senior hall"], ["보건소", "Clinic"], ["시장", "Market"], ["공원", "Park"], ["도서관", "Library"], ["목욕탕", "Bathhouse"], ["대전역", "Station"], ["하늘공원", "Sky park"], ["옛 도청", "Old hall"], ["천변", "Stream"], ["소제동", "Soje"], ["꽃시장", "Flowers"]];
  const LINES = [["🟢", "초록 마을버스", "Green shuttle", "#22c55e"], ["🔵", "파랑 간선", "Blue trunk", "#3b82f6"], ["🟠", "주황 지선", "Orange branch", "#f97316"], ["🟣", "보라 순환", "Purple loop", "#a855f7"]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const sv = (tg, a) => { const n = document.createElementNS("http://www.w3.org/2000/svg", tg); for (const k in a) n.setAttribute(k, a[k]); return n; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 정류장 s에서 탈 수 있는 것: 노선, 내릴 곳, 차 안 시간, 정류장 수
  function rides(lines, s) {
    const o = [];
    lines.forEach((ln, l) => { const i = ln.p.indexOf(s); if (i < 0) return; for (const dir of [-1, 1]) { let t = 0; for (let j = i + dir; j >= 0 && j < ln.p.length; j += dir) { t += ln.t[dir > 0 ? j - 1 : j]; o.push({ l, to: ln.p[j], t, n: Math.abs(j - i) }); } } });
    return o;
  }
  // cost(r) => [먼저 볼 값, 다음 값]. 돌려주기 {key, time, path}
  function dij(lines, a, b, cost) {
    const N = W * H, D = Array(N).fill(null), prev = Array(N).fill(null), done = new Set(), cmp = (x, y) => x[0] - y[0] || x[1] - y[1];
    D[a] = [0, 0, 0];
    for (;;) {
      let u = -1; for (let i = 0; i < N; i++) if (D[i] && !done.has(i) && (u < 0 || cmp(D[i], D[u]) < 0)) u = i;
      if (u < 0) break; done.add(u);
      for (const r of rides(lines, u)) { const c = cost(r), nd = [D[u][0] + c[0], D[u][1] + c[1], D[u][2] + WAIT + r.t]; if (!D[r.to] || cmp(nd, D[r.to]) < 0) { D[r.to] = nd; prev[r.to] = [u, r]; } }
    }
    if (!D[b]) return null;
    const path = []; for (let k = b; k !== a; k = prev[k][0]) path.unshift({ l: prev[k][1].l, to: k });
    return { time: D[b][2], path };
  }
  const plan = (lines, a, b) => dij(lines, a, b, r => [WAIT + r.t, 0]);
  const fewRides = (lines, a, b) => dij(lines, a, b, () => [1, 0]);
  const fewRideT = (lines, a, b) => dij(lines, a, b, r => [1, WAIT + r.t]);
  const onBoard = (lines, a, b) => dij(lines, a, b, r => [r.t, 1]);
  function make(seed) {
    let v = mix("og" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const gen = () => {
      const lines = [];
      for (let l = 0; l < 4; l++) for (let t = 0; t < 50; t++) {
        let x = R(W), y = R(H); const p = [y * W + x], len = 3 + R(3);
        for (let s = 0; s < 60 && p.length < len; s++) {
          const dd = [[1, 0], [-1, 0], [0, 1], [0, -1]][R(4)], nx = x + dd[0], ny = y + dd[1]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const id = ny * W + nx, last = p[p.length - 1]; if (p.includes(id)) continue;
          if (lines.some(ln => ln.p.some((q, i) => i && ((ln.p[i - 1] === id && q === last) || (q === id && ln.p[i - 1] === last))))) continue;
          p.push(id); x = nx; y = ny;
        }
        if (p.length < len) continue;
        lines.push({ p, t: p.slice(1).map(() => R(4) === 0 ? 9 + R(6) : 2 + R(4)) }); break;
      }
      return lines.length === 4 ? lines : null;
    };
    const out = [];
    for (const kind of [0, 1]) {
      for (let t = 0; t < 200 && out.length === kind; t++) {
        const lines = gen(); if (!lines) continue;
        let best = null;
        for (let a = 0; a < W * H; a++) for (let b = 0; b < W * H; b++) {
          if (a === b) continue; const o = plan(lines, a, b); if (!o || o.time < 22) continue;
          const naive = kind ? onBoard(lines, a, b) : fewRideT(lines, a, b);
          if (naive.time > o.time && (!best || o.time > best.best)) best = { lines, a, b, best: o.time, kind };
        }
        if (best) out.push(best);
      }
    }
    return out.length === 2 ? out : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const sn = i => L(STOPS[i][0], STOPS[i][1]), ln = l => L(LINES[l][1], LINES[l][2]);
    const fresh = c => { const P = c.ps[c.i]; c.at = P.a; c.time = 0; c.rides = 0; c.line = -1; c.hist = []; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function board(l) { const c = S.cur; l = +l; if (!c) return null; const P = c.ps[c.i]; if (!P.lines[l] || !P.lines[l].p.includes(c.at)) return null; c.line = c.line === l ? -1 : l; save(); return c.line; }
    function ride(to) {
      const c = S.cur; to = +to; if (!c || c.line < 0) return null; const P = c.ps[c.i];
      const r = rides(P.lines, c.at).find(x => x.l === c.line && x.to === to); if (!r) return null;
      c.hist.push([c.at, c.time, c.rides]); c.at = to; c.time += WAIT + r.t; c.rides++; c.line = -1;
      if (c.at !== P.b) { save(); return { at: c.at, time: c.time }; }
      const st = c.time <= P.best + 2 ? 1 : 0, res = { done: true, time: c.time, best: P.best, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "outingGuide");
      K.rpg?.addXP?.(25 + stars * 12, L("어르신 나들이 길동무", "Seniors' outing guide"));
      K.emit("outingGuide", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function undo() { const c = S.cur; if (!c || !c.hist.length) return false; [c.at, c.time, c.rides] = c.hist.pop(); c.line = -1; save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const o = plan(P.lines, c.at, P.b); if (!o || !o.path.length) return null;
      const s = o.path[0]; c.hinted = c.i; c.line = s.l; return { l: s.l, to: s.to, z: ride(s.to) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "outingguide"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🦯 어르신 나들이 길동무", "🦯 Seniors' outing guide")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`도착했어요. ${z.time}분(가장 빠르게 ${z.best}분). 어르신들이 사탕을 한 줌 쥐여 준다. 별 ${z.end.stars}개, 봉사 2시간.`, `Arrived. ${z.time} min (fastest ${z.best}). The seniors press a handful of candy into your palm. ${z.end.stars} stars, 2 volunteer hours.`) : L(`도착했어요. ${z.time}분(가장 빠르게 ${z.best}분). 다음 모둠.`, `Arrived. ${z.time} min (fastest ${z.best}). Next group.`);
    const XY = i => [40 + (i % W) * 74, 34 + ((i / W) | 0) * 72];
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], reach = c.line >= 0 ? rides(P.lines, c.at).filter(r => r.l === c.line) : [];
        parts.push(el("p", "letter", L(`모둠 ${c.i + 1}/2. 지금 ${sn(c.at)}, 목적지 ${sn(P.b)}. 탈 때마다 기다리는 ${WAIT}분. 노선을 고르고 내릴 정류장을 눌러요. 지금까지 ${c.time}분, ${c.rides}번 탐.`, `Group ${c.i + 1}/2. Now at ${sn(c.at)}, heading to ${sn(P.b)}. Each boarding means a ${WAIT}-minute wait. Pick a line, then tap where to get off. So far: ${c.time} min, ${c.rides} rides.`)));
        const svg = sv("svg", { viewBox: "0 0 300 210", width: "100%" }); svg.style.cssText = "max-width:330px;display:block;margin:6px auto;background:#0f172a;border-radius:10px";
        P.lines.forEach((ln0, l) => {
          const off = (l - 1.5) * 3.2, pts = ln0.p.map(i => XY(i).map(v => v + off));
          svg.append(sv("polyline", { points: pts.map(p => p.join(",")).join(" "), fill: "none", stroke: LINES[l][3], "stroke-width": c.line === l ? 5 : 3, opacity: c.line < 0 || c.line === l ? 1 : 0.3 }));
          ln0.t.forEach((t, k) => { const [x1, y1] = pts[k], [x2, y2] = pts[k + 1], tx = sv("text", { x: (x1 + x2) / 2 + (y1 === y2 ? 0 : 5), y: (y1 + y2) / 2 + (y1 === y2 ? -4 + off : 3), fill: LINES[l][3], "font-size": 9, "text-anchor": "middle" }); tx.textContent = t; svg.append(tx); });
        });
        for (let i = 0; i < W * H; i++) {
          const [x, y] = XY(i), can = reach.some(r => r.to === i), g = sv("g", { "data-stop": i, style: can ? "cursor:pointer" : "" });
          g.append(sv("circle", { cx: x, cy: y, r: can ? 11 : 8, fill: i === c.at ? "#fbbf24" : i === P.b ? "#f43f5e" : "#e2e8f0", stroke: can ? "#facc15" : "#0f172a", "stroke-width": can ? 3 : 1.5 }));
          const tx = sv("text", { x, y: y + 21, fill: "#cbd5e1", "font-size": 9, "text-anchor": "middle" }); tx.textContent = (i === P.b ? "🏁" : "") + sn(i); g.append(tx);
          if (can) g.addEventListener("click", () => { const z = ride(i); if (z?.done) note = doneMsg(z); open(); });
          svg.append(g);
        }
        parts.push(svg);
        const r1 = el("div", "row");
        P.lines.forEach((ln0, l) => { if (!ln0.p.includes(c.at)) return; const b = btn(`${c.line === l ? "✅ " : ""}${LINES[l][0]} ${ln(l)}`, () => { board(l); open(); }); b.dataset.line = l; r1.append(b); });
        parts.push(r1);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 한 번 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.z?.done ? doneMsg(z.z) : L(`${jo(nm(c.friend), "이", "가")} ${LINES[z.l][0]} ${jo(ln(z.l), "을", "를")} 타고 ${sn(z.to)}에서 내렸어요. "기다리는 시간까지 더해 봐야 해."`, `${nm(c.friend)} takes the ${ln(z.l)} to ${sn(z.to)}. "Add the waiting time too."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 10~13시, 대전역 근처 경로당에서 어르신 나들이 길동무를 찾아요.", "Mondays 10:00-13:00, a senior hall near Daejeon Station needs a guide for outings."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 나들이는 끝났어요. 경로당에서 화투 치는 소리가 들린다.", "This week's outing is done. You hear card games clacking at the senior hall."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("나들이는 10~13시예요.", "Outings run 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대전역 시장 동네로 가요.", "Head to the Daejeon Station market area."))); return frame(parts); }
      parts.push(el("p", null, L("경로당 회장님: \"우리는 오래 서서 기다리는 게 제일 힘들어. 그렇다고 한 번에 가는 버스만 타면 빙빙 돌고. 기다리는 시간까지 다 쳐서 제일 빨리 가는 길로 데려가 줘.\"", "Senior hall head: \"Standing and waiting is the hardest part for us. But taking only the one-seat ride means going in circles. Count the waits too and take us the fastest way.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🦯 노선도 받기", "🦯 Take the route map"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🦯", color: "#fca5a5", t: L("어르신 모시고 가는 중", "Guiding the seniors"), m: L(`모둠 ${S.cur.i + 1}/2`, `Group ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🦯", color: "#fca5a5", t: L("어르신 나들이 길동무", "Seniors' outing guide"), m: L("월 10~13시, 대전역 시장", "Mon 10:00-13:00, station market"), go: open, later: h() < 8 };
    });
    K.outingGuide = { open, start, board, ride, undo, reset, hint, cur, rides, plan, fewRides, onBoard, make, get state() { return S; } };
  });
})();
