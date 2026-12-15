/* campus-botdock.js: 🕹️ 도룡 신성 동네 과학관 바닥 로봇 체험 봉사. 일요일 10~13시, 주마다 한 번, 도룡 신성 300m 안.
   - 5x5 바닥에 로봇 여럿. 방향을 명령하면 다른 로봇에 막힐 때까지 굴러간다. 막아 줄 로봇이 없으면 바닥 밖으로 떨어지니 그 명령은 못 한다.
     빨간 로봇을 가운데 충전대에 세운다(Lunar Lockout).
   - 판 둘(도우미 로봇 셋에 가장 짧은 길 4~5번, 넷에 6~8번). 빨간 로봇만 굴려선 못 닿는 판만.
   - 로봇을 누르고 방향 단추. 떨어질 명령은 틀림 하나(로봇은 그대로). 가장 짧은 길 +2 안이고 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 짧은 길의 다음 명령을 대신 한다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 botDock {stars, friend, first}
   API: KRPG.botDock = {open(), start(friend), sel(b), move(d), reset(), hint(), cur(), slide, solve, make, state}
   저장 "kaist.botdock.v1"  끄기 ?botdock=0, 시험 ?botdockany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]botdock=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.botdock.v1", ANY = /[?&]botdockany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 5x5 바닥, 로봇 위치 배열(0번이 빨간 로봇). 명령한 방향으로 다른 로봇에 막힐 때까지 굴러간다. 막을 로봇이 없으면 판 밖으로 떨어지니 못 함(Lunar Lockout)
  const N = 5, GOAL = 12, DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  function slide(bots, b, d) {
    const [dx, dy] = DIRS[d]; let x = bots[b] % N, y = (bots[b] / N) | 0, moved = 0;
    const occ = new Set(bots);
    for (;;) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N) return null;
      if (occ.has(ny * N + nx)) break;
      x = nx; y = ny; moved++;
    }
    if (!moved) return null;
    const t = bots.slice(); t[b] = y * N + x; return t;
  }
  // 너비 우선: 빨간 로봇이 가운데에 서기까지 가장 적은 명령 수와 첫 명령. only면 빨간 로봇만 움직임
  function solve(bots, only, cap) {
    const key = s => s[0] + ":" + s.slice(1).sort((a, b) => a - b).join(",");
    if (bots[0] === GOAL) return { d: 0, first: null };
    const seen = new Map([[key(bots), null]]); let q = [bots], dep = 0;
    while (q.length && dep < (cap || 12)) {
      const nq = []; dep++;
      for (const s of q) for (let b = 0; b < (only ? 1 : s.length); b++) for (let d = 0; d < 4; d++) {
        const t = slide(s, b, d); if (!t) continue; const k = key(t); if (seen.has(k)) continue;
        seen.set(k, { from: key(s), mv: [b, d], s });
        if (t[0] === GOAL) { let k2 = k, first = null; while (seen.get(k2)) { first = seen.get(k2).mv; k2 = seen.get(k2).from; } return { d: dep, first }; }
        nq.push(t);
      }
      q = nq;
    }
    return null;
  }
  // 판 둘(도우미 로봇 셋, 넷). 가장 짧은 길 4~5번, 6~8번이고 빨간 로봇만 굴려선 못 닿는 판만
  function make(seed) {
    let x = mix("botdock" + seed) || 1; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    const out = [];
    for (const [k, lo, hi] of [[4, 4, 5], [5, 6, 8]]) {
      let P = null;
      for (let t = 0; t < 2000 && !P; t++) {
        const s = new Set(); while (s.size < k) { const p = (rnd() * 25) | 0; if (p !== GOAL) s.add(p); }
        const bots = [...s];
        if (solve(bots, true, 12)) continue;
        const r = solve(bots, false, hi); if (!r || r.d < lo || r.d > hi) continue;
        P = { bots, opt: r.d };
      }
      if (!P) return null; out.push(P);
    }
    return out;
  }

  const BC = ["#ef4444", "#38bdf8", "#a3e635", "#facc15", "#c084fc"], ARW = ["⬆️", "➡️", "⬇️", "⬅️"];
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, bots: ps[0].bots.slice(), pick: 0, moves: 0, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function sel(b) { const c = S.cur; b = +b; if (!c || !(b >= 0 && b < c.bots.length)) return null; c.pick = b; save(); return b; }
    function finish(c) {
      const P = c.ps[c.i], st = c.miss <= 1 && c.moves <= P.opt + 2 ? 1 : 0, res = { done: true, moves: c.moves, opt: P.opt, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.bots = c.ps[c.i].bots.slice(); c.pick = 0; c.moves = 0; save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "botDock");
      K.rpg?.addXP?.(25 + stars * 12, L("과학관 로봇 체험 봉사", "Science museum robot volunteering"));
      K.emit("botDock", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function move(dir) {
      const c = S.cur; dir = +dir; if (!c || !(dir >= 0 && dir < 4)) return null;
      const t = slide(c.bots, c.pick, dir);
      if (!t) { c.miss++; save(); return { fall: true, miss: c.miss }; }
      c.bots = t; c.moves++; save();
      if (t[0] === GOAL) return finish(c);
      return { moved: true };
    }
    function reset() { const c = S.cur; if (!c) return false; c.bots = c.ps[c.i].bots.slice(); c.moves = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const s = solve(c.bots, false, 14); if (!s || !s.first) return null;
      c.hinted = c.i; c.pick = s.first[0]; const z = move(s.first[1]); return { mv: s.first, ...z };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "botdock"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🕹️ 과학관 바닥 로봇", "🕹️ Science museum floor robots")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const Z = 58, M = 8, W = Z * N + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#0f172a;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      for (let p = 0; p < N * N; p++) { const X = M + (p % N) * Z, Y = M + ((p / N) | 0) * Z; add("rect", { x: X + 1, y: Y + 1, width: Z - 2, height: Z - 2, rx: 4, fill: p === GOAL ? "#365314" : "#1e293b", stroke: "#334155" }); }
      add("text", { x: M + 2.5 * Z, y: M + 2.5 * Z + 22, "text-anchor": "middle", "font-size": 11, fill: "#bef264", "pointer-events": "none" }).textContent = L("충전대", "dock");
      c.bots.forEach((p, b) => {
        const X = M + (p % N) * Z + Z / 2, Y = M + ((p / N) | 0) * Z + Z / 2, g = add("g", { "data-bot": b, style: "cursor:pointer" });
        g.addEventListener("click", () => { sel(b); open(); });
        add("circle", { cx: X, cy: Y, r: Z * 0.36, fill: BC[b], stroke: c.pick === b ? "#f8fafc" : "#0f172a", "stroke-width": c.pick === b ? 4 : 2 }, g);
        add("text", { x: X, y: Y + 7, "text-anchor": "middle", "font-size": 20, "pointer-events": "none" }, g).textContent = "🤖";
      });
      return sv;
    }
    const doneMsg = z => z.end ? L(`빨간 로봇이 충전대에 딱 서자 불이 켜지고 아이들이 박수를 친다. 해설사: "다른 로봇을 벽 삼는 거, 아이들이 바로 따라 하네요." 별 ${z.end.stars}개, 봉사 2시간.`, `The red robot stops right on the dock, the light comes on, and the kids applaud. Guide: "Using other robots as walls, the kids picked that up fast." ${z.end.stars} stars, 2 volunteer hours.`) : L(`충전대에 섰다. 명령 ${z.moves}번(가장 짧은 길 ${z.opt}번). 다음 시연으로.`, `Docked in ${z.moves} commands (shortest: ${z.opt}). On to the next demo.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`시연 ${c.i + 1}/2. 로봇을 누르고 방향을 고르면 다른 로봇에 막힐 때까지 굴러가요. 막아 줄 로봇이 없으면 바닥 밖으로 떨어지니 못 가요(틀림). 빨간 로봇을 가운데 충전대에 세워요. 명령 ${c.moves}번(가장 짧은 길 ${P.opt}번, +2 안이면 별), 틀림 ${c.miss}번.`, `Demo ${c.i + 1}/2. Tap a robot, then a direction: it rolls until another robot stops it. With nothing to stop it, it would roll off the floor, so that's not allowed (a mistake). Park the red robot on the center dock. Commands: ${c.moves} (shortest: ${P.opt}, within +2 earns a star). Mistakes: ${c.miss}.`)));
        parts.push(board(c));
        const dr = el("div", "row");
        for (let k = 0; k < 4; k++) { const b = btn(ARW[k], () => { const z = move(k); if (z?.done) note = doneMsg(z); else if (z?.fall) note = L("그쪽엔 막아 줄 로봇이 없어서 바닥 밖으로 떨어질 뻔했다. 해설사가 얼른 붙잡는다.", "Nothing that way to stop it. It nearly rolled off the floor before the guide caught it."); open(); }); b.dataset.dir = k; dr.append(b); }
        parts.push(dr);
        const r2 = el("div", "row");
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = (z.done ? doneMsg(z) + " " : "") + L(`${nm(c.friend)}: 한 번은 내가 명령했어. "빨간 로봇만 굴리면 안 서. 먼저 다른 로봇을 충전대 옆에 세워서 벽을 만들어."`, `${nm(c.friend)}: I gave one command. "Rolling only the red one never stops it. Park another robot beside the dock first to make a wall."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 10~13시, 도룡동 과학관 로봇 체험장에서 시연을 도울 봉사자를 찾아요.", "Sundays 10:00-13:00, the Doryong science museum robot corner needs volunteers to run demos."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 시연은 끝났어요. 아이들이 직접 로봇을 굴려 보고 있다.", "This week's demos are done. Kids are rolling the robots themselves."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("로봇 체험은 10~13시예요.", "Robot hour runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("도룡 신성 과학관 쪽으로 가요.", "Head to the science museum in Doryong."))); return frame(parts); }
      parts.push(el("p", null, L("해설사: \"이 로봇들은 브레이크가 없어서 뭔가에 부딪혀야 멈춰요. 빨간 로봇을 가운데 충전대에 세우는 시범 좀 보여 줄래요? 아이들이 보고 따라 할 거예요.\"", "Guide: \"These robots have no brakes. They only stop when they bump into something. Can you show the kids how to park the red one on the center dock?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🕹️ 조종기 받기", "🕹️ Take the controller"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🕹️", color: "#dc2626", t: L("로봇 시연 중", "Running robot demos"), m: L(`시연 ${S.cur.i + 1}/2`, `Demo ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🕹️", color: "#dc2626", t: L("과학관 로봇 체험 봉사", "Science museum robot volunteering"), m: L("일 10~13시, 도룡 과학관", "Sun 10:00-13:00, Doryong museum"), go: open, later: h() < 8 };
    });
    K.botDock = { open, start, sel, move, reset, hint, cur, slide, solve, make, get state() { return S; } };
  });
})();
