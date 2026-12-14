/* campus-boxpush.js: 🗄️ 둔산 탄방 동네 이삿짐 창고 상자 밀기. 수요일 15~19시, 주마다 한 번.
   - 좁은 창고에서 상자 둘을 표시된 자리(점)로 민다. 상자는 밀기만 되고 당길 수 없다. 한 칸에 상자 하나만, 상자 둘을 한꺼번에 밀 수 없다.
   - 창고 둘. 걸음 수가 가장 적은 길(BFS)보다 4걸음 안이면 창고마다 별 하나(최대 둘). 한 걸음 무르기와 처음부터 있음(걸음은 무른 것도 셈하지 않음).
   - 판은 무작위 벽 배치 가운데 가장 짧은 길이 12~30걸음, 밀기 5번 이상이고, 구석에 밀어 넣어 막히는 길이 있는 것만 낸다.
   - 친구(우정 1단계)와 오면 창고마다 한 번 다음 한 걸음을 대신 간다(why boxPush, 우정 +2, 별 둘 +3). 수고비 15000 + 별마다 2500.
   이벤트 boxPush {stars, friend, first, pay}
   API: KRPG.boxPush = {open(), start(friend), step(dir), undo(), reset(), hint(), cur(), move, solve, make, state}  dir은 U, D, L, R
   저장 "kaist.boxpush.v1"  끄기 ?boxpush=0, 시험 ?boxpushany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]boxpush=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.boxpush.v1", ANY = /[?&]boxpushany=1\b/.test(location.search), PLACE = "dunsan-tanbang", W = 7;
  const DIRS = { U: -W, D: W, L: -1, R: 1 }, DL = ["U", "D", "L", "R"];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 판 P = {wall: Set 아닌 0/1 배열, goals:[a,b]}, 상태 s = {p, boxes:[a,b](정렬)}
  const key = s => s.p + ":" + s.boxes[0] + ":" + s.boxes[1];
  const won = (P, s) => s.boxes.every(b => P.goals.includes(b));
  function move(P, s, dir) {
    const dd = DIRS[dir]; if (!dd) return null;
    const n = s.p + dd; if (P.wall[n]) return null;
    const bi = s.boxes.indexOf(n);
    if (bi < 0) return { p: n, boxes: s.boxes, pushed: false };
    const m = n + dd; if (P.wall[m] || s.boxes.includes(m)) return null;
    const boxes = s.boxes.slice(); boxes[bi] = m; boxes.sort((a, b) => a - b);
    return { p: n, boxes, pushed: true };
  }
  // 가장 적은 걸음 길(방향 목록). 못 풀면 null. 덤으로 닿는 상태 수와 구석 막힘 상태가 있는지
  function solve(P, s0, info) {
    const prev = new Map([[key(s0), null]]), q = [s0]; let dead = false;
    const corner = c => !P.goals.includes(c) && ((P.wall[c - W] || P.wall[c + W]) && (P.wall[c - 1] || P.wall[c + 1]));
    for (let h = 0; h < q.length; h++) {
      const s = q[h];
      if (won(P, s)) {
        const path = []; let k = key(s); while (prev.get(k)) { const [pk, d] = prev.get(k); path.unshift(d); k = pk; }
        if (info) { info.dead = dead; info.pushes = 0; let t = s0; for (const d of path) { t = move(P, t, d); if (t.pushed) info.pushes++; } }
        return path;
      }
      for (const d of DL) {
        const t = move(P, s, d); if (!t) continue;
        if (t.pushed && t.boxes.some(corner)) { dead = true; continue; }
        const kt = key(t); if (prev.has(kt)) continue; prev.set(kt, [key(s), d]); q.push(t);
      }
    }
    return null;
  }
  function make(seed) {
    let v = mix("bp" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let k = 0; k < 2; k++) {
      for (let t = 0; t < 400; t++) {
        const wall = Array.from({ length: W * W }, (_, i) => { const x = i % W, y = (i / W) | 0; return x === 0 || y === 0 || x === W - 1 || y === W - 1 ? 1 : 0; });
        const nw = 2 + R(4); for (let j = 0; j < nw; j++) wall[(1 + R(5)) * W + 1 + R(5)] = 1;
        const free = wall.map((w, i) => w ? -1 : i).filter(i => i >= 0); if (free.length < 12) continue;
        const pick = () => free.splice(R(free.length), 1)[0];
        const goals = [pick(), pick()].sort((a, b) => a - b), boxes = [pick(), pick()].sort((a, b) => a - b), p = pick();
        const P = { wall, goals }, s0 = { p, boxes };
        const corner = c => (wall[c - W] || wall[c + W]) && (wall[c - 1] || wall[c + 1]);
        if (boxes.some(corner)) continue;
        const info = {}, path = solve(P, s0, info);
        if (!path || path.length < 12 + 4 * k || path.length > 30 || info.pushes < 5 || !info.dead) continue;
        out.push({ wall, goals, start: s0, best: path.length }); break;
      }
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 19);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { const P = c.ps[c.i]; c.s = { p: P.start.p, boxes: P.start.boxes.slice() }; c.steps = 0; c.hist = []; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function step(dir) {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], t = move(P, c.s, dir); if (!t) return null;
      c.hist.push(c.s); if (c.hist.length > 60) c.hist.shift();
      c.s = { p: t.p, boxes: t.boxes }; c.steps++; save();
      if (!won(P, c.s)) return { pushed: t.pushed };
      const st = c.steps <= P.best + 4 ? 1 : 0, res = { done: true, steps: c.steps, best: P.best, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 15000 + 2500 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("이삿짐 창고 정리", "Moving warehouse"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "boxPush");
      K.rpg?.addXP?.(25 + stars * 12, L("창고 상자 밀기", "Warehouse boxes"));
      K.emit("boxPush", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function undo() { const c = S.cur; if (!c || !c.hist.length) return false; c.s = c.hist.pop(); c.steps = Math.max(0, c.steps - 1); save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const p = solve(c.ps[c.i], c.s); if (!p || !p.length) return null;
      c.hinted = c.i; return { d: p[0], z: step(p[0]) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "boxpush"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🗄️ 이삿짐 창고 상자 밀기", "🗄️ Moving warehouse boxes")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`${z.steps}걸음 만에 다 넣었어요(가장 적게 ${z.best}). 반장님이 엄지를 든다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `Done in ${z.steps} steps (fewest ${z.best}). The crew chief gives a thumbs up. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`${z.steps}걸음 만에 다 넣었어요(가장 적게 ${z.best}). 다음 창고.`, `Done in ${z.steps} steps (fewest ${z.best}). Next room.`);
    const DN = { U: L("위로", "up"), D: L("아래로", "down"), L: L("왼쪽으로", "left"), R: L("오른쪽으로", "right") };
    function go(dir) { const z = step(dir); if (z?.done) note = doneMsg(z); open(); }
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`창고 ${c.i + 1}/2. 상자 📦를 점 자리로 미세요. 당길 수는 없어요. 걸음 ${c.steps}.`, `Room ${c.i + 1}/2. Push the boxes 📦 onto the dots. You can't pull. Steps: ${c.steps}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${W},40px);gap:2px;justify-content:center;margin:6px 0`;
        for (let i = 0; i < W * W; i++) {
          const cell = el("div"); cell.dataset.cell = i;
          const box = c.s.boxes.includes(i), goal = P.goals.includes(i);
          cell.textContent = P.wall[i] ? "" : box ? "📦" : i === c.s.p ? "🧍" : goal ? "•" : "";
          cell.style.cssText = `width:40px;height:40px;display:flex;align-items:center;justify-content:center;font-size:${goal && !box && i !== c.s.p ? 28 : 22}px;border-radius:4px;color:#f59e0b;background:${P.wall[i] ? "#57534e" : box && goal ? "#166534" : goal ? "#3f3f46" : "#27272a"}`;
          g.append(cell);
        }
        parts.push(g);
        const pad = el("div"); pad.style.cssText = "display:grid;grid-template-columns:repeat(3,56px);gap:4px;justify-content:center;margin:6px 0";
        [["", null], ["⬆️", "U"], ["", null], ["⬅️", "L"], ["⬇️", "D"], ["➡️", "R"]].forEach(([t, dr]) => {
          if (!dr) { pad.append(el("span")); return; }
          const b = btn(t, () => go(dr)); b.dataset.dir = dr; b.style.cssText += ";height:46px;font-size:22px"; pad.append(b);
        });
        parts.push(pad);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 한 걸음 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.z?.done ? doneMsg(z.z) : L(`${jo(nm(c.friend), "이", "가")} ${DN[z.d]} 한 걸음 옮겼어요. "구석에 박으면 끝이야, 조심."`, `${nm(c.friend)} takes one step ${DN[z.d]}. "Jam one in a corner and it's over. Careful."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 15~19시, 둔산동 이삿짐 센터 창고에서 상자 정리를 도울 사람을 찾아요.", "Wednesdays 15:00-19:00, the moving company warehouse in Dunsan needs help arranging boxes."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 창고 정리는 끝났어요. 지게차가 한숨 돌린다.", "This week's warehouse work is done. The forklift gets a break."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("창고 일은 15~19시예요.", "Warehouse hours are 15:00-19:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("둔산 탄방 동네로 가야 해요. 버스나 지하철을 타 보세요.", "Head to Dunsan-Tanbang. Try the bus or subway."))); return frame(parts); }
      parts.push(el("p", null, L("반장님: \"상자는 무거워서 밀기만 돼. 구석에 한 번 박히면 못 빼니까, 밀기 전에 어디로 갈지 먼저 봐.\"", "Crew chief: \"The boxes are heavy, you can only push them. Once one is jammed in a corner it's stuck, so look where it's going before you push.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🗄️ 창고 들어가기", "🗄️ Enter the warehouse"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🗄️", color: "#d6d3d1", t: L("창고 상자 미는 중", "Pushing warehouse boxes"), m: L(`창고 ${S.cur.i + 1}/2`, `Room ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 19) return null;
      return { ic: "🗄️", color: "#d6d3d1", t: L("이삿짐 창고 정리", "Moving warehouse"), m: L("수 15~19시, 둔산 탄방", "Wed 15:00-19:00, Dunsan-Tanbang"), go: open, later: h() < 13 };
    });
    K.boxPush = { open, start, step, undo, reset, hint, cur, move, solve, make, get state() { return S; } };
  });
})();
