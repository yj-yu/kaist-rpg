/* campus-coraltank.js: 🪸 궁리실험관(E6-5) 산호 수조실 물 높이 맞추기 알바. 목요일 10~13시, 주마다 한 번, 건물 카드.
   - 굵은 벽으로 나뉜 수조마다 물을 채운다. 수조 안 물 높이는 어디나 같고 아래부터 찬다. 줄 옆, 칸 위 숫자는 그 줄의 물 칸 수(아쿠아리움 퍼즐).
   - 판 둘(6x6, 7x7). 수조는 3~6칸, 물이 판의 30~70%, 숫자만으로 답이 하나뿐인 판만 낸다.
   - 칸을 누르면 그 수조가 그 줄까지 차고, 맨 위 물 칸을 다시 누르면 한 줄 빠진다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 틀린 수조 하나(가장 큰 것)를 맞춰 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 coralTank {stars, friend, first, pay}
   API: KRPG.coralTank = {open(), start(friend), pour(p), check(), reset(), hint(), cur(), span, water, valid, solve, make, state}
   저장 "kaist.coraltank.v1"  끄기 ?coraltank=0, 시험 ?coraltankany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]coraltank=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.coraltank.v1", ANY = /[?&]coraltankany=1\b/.test(location.search), CODE = "E6-5";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nbr = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  // 수조마다 물 높이 lv(이 줄부터 아래로 물). 위 끝 줄 ~ 아래 끝 줄+1(빈 수조)
  const span = (n, tank, t) => { let a = n, b = -1; tank.forEach((v, p) => { if (v === t) { const y = (p / n) | 0; if (y < a) a = y; if (y > b) b = y; } }); return [a, b]; };
  const water = (n, tank, lv) => tank.map((t, p) => ((p / n) | 0) >= lv[t] ? 1 : 0);
  const counts = (n, w) => { const r = new Array(n).fill(0), c = new Array(n).fill(0); w.forEach((v, p) => { if (v) { r[(p / n) | 0]++; c[p % n]++; } }); return [r, c]; };
  function valid(P, lv) { const [r, c] = counts(P.n, water(P.n, P.tank, lv)); return r.every((v, i) => v === P.row[i]) && c.every((v, i) => v === P.col[i]); }
  function solve(P, lim = 2) {
    const n = P.n, T = Math.max(...P.tank) + 1, sp = [...Array(T)].map((_, t) => span(n, P.tank, t)), ord = [...Array(T).keys()].sort((a, b) => sp[a][0] - sp[b][0]);
    const cells = [...Array(T)].map((_, t) => { const o = []; P.tank.forEach((v, p) => { if (v === t) o.push(p); }); return o; });
    const r = new Array(n).fill(0), c = new Array(n).fill(0), rr = new Array(n).fill(0), rc = new Array(n).fill(0), lv = new Array(T).fill(0); let cnt = 0, first = null, steps = 0;
    P.tank.forEach((t, p) => { rr[(p / n) | 0]++; rc[p % n]++; });
    const ok = () => { for (let i = 0; i < n; i++) if (r[i] > P.row[i] || c[i] > P.col[i] || r[i] + rr[i] < P.row[i] || c[i] + rc[i] < P.col[i]) return false; return true; };
    const go = k => {
      if (cnt >= lim) return; if (++steps > 300000) { cnt = lim; return; }
      if (k === T) { cnt++; if (!first) first = lv.slice(); return; }
      const t = ord[k], [a, b] = sp[t];
      for (const p of cells[t]) { rr[(p / n) | 0]--; rc[p % n]--; }
      for (let L = a; L <= b + 1; L++) {
        lv[t] = L; const f = cells[t].filter(p => ((p / n) | 0) >= L);
        for (const p of f) { r[(p / n) | 0]++; c[p % n]++; }
        if (ok()) go(k + 1);
        for (const p of f) { r[(p / n) | 0]--; c[p % n]--; }
      }
      for (const p of cells[t]) { rr[(p / n) | 0]++; rc[p % n]++; }
    };
    go(0); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("aq1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      const N = n * n;
      for (let t = 0; t < 400; t++) {
        // 수조 나누기: 빈칸에서 시작해 3~6칸으로 키움
        const tank = new Array(N).fill(-1); let T = 0;
        for (let p = 0; p < N; p++) { if (tank[p] >= 0) continue; const want = 3 + R(4), cs = [p]; tank[p] = T; while (cs.length < want) { const fr = []; for (const q of cs) for (const u of nbr(n, q)) if (tank[u] < 0) fr.push(u); if (!fr.length) break; const u = fr[R(fr.length)]; tank[u] = T; cs.push(u); } T++; }
        // 한 칸짜리 수조는 이웃에 붙임
        for (let k = 0; k < T; k++) { const cs = []; tank.forEach((x, p) => { if (x === k) cs.push(p); }); if (cs.length === 1) { const u = nbr(n, cs[0])[R(nbr(n, cs[0]).length)]; tank[cs[0]] = tank[u]; } }
        const ids = [...new Set(tank)]; const map = new Map(ids.map((x, i) => [x, i])); for (let p = 0; p < N; p++) tank[p] = map.get(tank[p]); T = ids.length;
        const lv = [...Array(T)].map((_, k) => { const [a, b] = span(n, tank, k); return a + R(b - a + 2); });
        const w = water(n, tank, lv), [row, col] = counts(n, w);
        const fill = w.reduce((s, x) => s + x, 0); if (fill < N * 0.3 || fill > N * 0.7) continue;
        const P = { n, tank, row, col };
        const r = solve(P); if (r.cnt !== 1) continue;
        return { ...P, sol: lv };
      }
      return null;
    };
    const p = one(6), q = one(7);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const T = P => Math.max(...P.tank) + 1;
    // 처음엔 모든 수조가 비어 있음(물 높이 = 아래 끝 줄 + 1)
    const fresh = P => [...Array(T(P))].map((_, t) => span(P.n, P.tank, t)[1] + 1);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 칸을 누르면 그 수조 물이 그 줄까지 차고, 맨 윗물 칸을 다시 누르면 한 줄 내려간다
    function pour(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n)) return null; const t = P.tank[p], y = (p / P.n) | 0; c.g[t] = c.g[t] === y ? y + 1 : y; save(); return c.g[t]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!water(P.n, P.tank, c.g).some(x => x)) return { blank: true };
      if (!valid(P, c.g)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("산호 수조 알바", "Coral tank shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "coralTank");
      K.rpg?.addXP?.(20 + stars * 12, L("산호 수조 물 높이", "Coral tank levels"));
      K.emit("coralTank", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    // 친구는 물 높이가 틀린 수조 가운데 가장 큰 것 하나를 맞춰 준다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let best = -1, bs = 0; for (let t = 0; t < T(P); t++) { if (c.g[t] === P.sol[t]) continue; const sz = P.tank.filter(x => x === t).length; if (sz > bs) { bs = sz; best = t; } }
      if (best < 0) return null;
      c.g[best] = P.sol[best]; c.hinted = c.i; save(); return { tank: best, size: bs };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "coraltank"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪸 궁리실험관 산호 수조실", "🪸 Gungni lab coral tank room")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 6 ? 46 : 40, M = 26, W = Z * n + M + 6, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#0f172a;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const w = water(n, P.tank, c.g), [r, k] = counts(n, w), fc = (got, want) => got === want ? "#86efac" : got > want ? "#fca5a5" : "#e5e7eb";
      for (let i = 0; i < n; i++) {
        add("text", { x: M / 2, y: M + i * Z + Z / 2 + 6, "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: fc(r[i], P.row[i]) }).textContent = P.row[i];
        add("text", { x: M + i * Z + Z / 2, y: M / 2 + 6, "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: fc(k[i], P.col[i]) }).textContent = P.col[i];
      }
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, X = M + x * Z, Y = M + y * Z;
        const g = add("g", { "data-sq": p, style: "cursor:pointer" }); g.addEventListener("click", () => { pour(p); open(); });
        add("rect", { x: X, y: Y, width: Z, height: Z, fill: w[p] ? "#38bdf8" : "#e2e8f0", stroke: "#94a3b8", "stroke-width": 0.5 }, g);
      }
      // 수조 벽
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, X = M + x * Z, Y = M + y * Z, t = P.tank[p], s = { stroke: "#0f172a", "stroke-width": 3.5, "stroke-linecap": "round", "pointer-events": "none" };
        if (x === n - 1 || P.tank[p + 1] !== t) add("line", { x1: X + Z, y1: Y, x2: X + Z, y2: Y + Z, ...s });
        if (y === n - 1 || P.tank[p + n] !== t) add("line", { x1: X, y1: Y + Z, x2: X + Z, y2: Y + Z, ...s });
        if (x === 0) add("line", { x1: X, y1: Y, x2: X, y2: Y + Z, ...s });
        if (y === 0) add("line", { x1: X, y1: Y, x2: X + Z, y2: Y, ...s });
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 수조까지 물을 맞추자 줄마다 붙은 수위 센서가 모두 초록불이다. 연구원: "산호들이 딱 좋아하는 깊이예요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `With the last tank set, every row and column sensor glows green. Researcher: "Exactly the depth the corals like." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 수조 줄은 통과. 큰 수조실로.", "This rack passes. On to the bigger room.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`수조실 ${c.i + 1}/2. 굵은 벽으로 나뉜 수조마다 물을 채워요. 수조 안은 아래가 서로 이어져 있어서 물 높이가 어디나 같아요(아래 칸부터 차요). 줄 옆, 칸 위 숫자는 그 줄에 물이 든 칸 수예요. 칸을 누르면 그 수조가 그 줄까지 차고, 맨 위 물 칸을 다시 누르면 한 줄 빠져요. 틀린 확인 ${c.miss}번.`, `Room ${c.i + 1}/2. Fill each tank outlined by thick walls. Each tank is connected at the bottom, so its water is level everywhere (it fills from the bottom). Numbers beside rows and above columns count water squares in that line. Tap a square to fill its tank up to that row; tap the top water square again to drain one row. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 센서 확인", "✅ Check sensors"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 물을 하나도 안 채웠어요.", "No water poured yet."); else if (z) note = L("수위 센서 어딘가가 빨간불이다. 연구원: \"줄마다 숫자를 다시 세 봐요. 수조 물은 어디나 높이가 같아요.\"", "Some level sensor is red. Researcher: \"Recount each line. Water in a tank is the same height everywhere.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.size}칸짜리 수조 하나는 내가 맞췄어. "숫자가 0인 줄 위로는 물이 못 올라가고, 꽉 찬 줄 아래는 다 물이야."`, `${nm(c.friend)}: I set one ${z.size}-square tank. "Water can't rise above a 0 line, and everything below a full line is water."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 10~13시, 궁리실험관 산호 수조실에서 물 높이 맞출 알바를 구해요.", "Thursdays 10:00-13:00, the Gungni lab coral tank room hires help setting water levels."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 수조는 다 맞췄어요. 산호 사이로 작은 물고기가 오간다.", "This week's tanks are set. Little fish drift between the corals."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("수조 작업은 10~13시예요.", "Tank work runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"물 갈고 나서 수조마다 높이를 다시 맞춰야 해요. 기록지는 없고, 줄마다 달린 수위 센서 숫자만 남았어요.\"", "Researcher: \"After the water change, each tank needs its level set again. The log is gone, only the per-line level sensors are left.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🪸 수위표 받기", "🪸 Take the level sheet"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#coraltank-card")?.remove();
      const box = el("div", "fact"); box.id = "coraltank-card";
      const b = btn(L("🪸 산호 수조 알바", "🪸 Coral tank shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪸", color: "#0ea5e9", t: L("수조 물 맞추는 중", "Setting tank levels"), m: L(`수조실 ${S.cur.i + 1}/2`, `Room ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🪸", color: "#0ea5e9", t: L("산호 수조 알바", "Coral tank shift"), m: L("목 10~13시, 궁리실험관(E6-5)", "Thu 10:00-13:00, E6-5"), go: open, later: h() < 8 };
    });
    K.coralTank = { open, start, pour, check, reset, hint, cur, span, water, valid, solve, make, get state() { return S; } };
  });
})();
