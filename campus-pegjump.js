/* campus-pegjump.js: 🔘 월평 갈마 경로당 바둑알 뛰어넘기 봉사. 수요일 10~13시, 주마다 한 번.
   - 경로당 할아버지가 매주 내는 판. 알 하나가 바로 옆(가로세로) 알을 뛰어넘어 그 너머 빈칸에 내려앉으면 넘은 알은 빠진다.
   - 알이 하나만 남으면 성공. 거꾸로 뛰기로 만든 판이라 늘 풀린다. "눈에 띄는 첫 수부터"(greedy)로는 막히는 판만 낸다.
   - 판 둘(5x5 알 일곱, 6x6 알 아홉). 알을 누르고 내려앉을 빈칸을 누른다. 한 수 되돌리기, 처음부터. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 풀리는 데까지 되돌리고 맞는 수 하나를 둬 준다(why pegJump, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 pegJump {stars, friend, first}
   API: KRPG.pegJump = {open(), start(friend), pick(c), jump(from, to), undo(), check(), reset(), hint(), cur(), moves, solve, greedy, make, state}
   저장 "kaist.pegjump.v1"  끄기 ?pegjump=0, 시험 ?pegjumpany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pegjump=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.pegjump.v1", ANY = /[?&]pegjumpany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // 판: n, b(0/1 배열). 가능한 수 [from, over, to]
  function moves(n, b) {
    const out = [];
    for (let c = 0; c < n * n; c++) {
      if (!b[c]) continue; const x = c % n, y = (c / n) | 0;
      for (const [dx, dy] of D4) { const X = x + 2 * dx, Y = y + 2 * dy; if (X < 0 || Y < 0 || X >= n || Y >= n) continue; const o = (y + dy) * n + x + dx, t = Y * n + X; if (b[o] && !b[t]) out.push([c, o, t]); }
    }
    return out;
  }
  const apply = (b, [f, o, t]) => { const nb = b.slice(); nb[f] = 0; nb[o] = 0; nb[t] = 1; return nb; };
  // 알 하나까지 가는 수 순서(없으면 null)
  function solve(n, b, dead = new Set()) {
    const k = b.join(""); if (dead.has(k)) return null;
    if (b.reduce((s, x) => s + x, 0) === 1) return [];
    for (const m of moves(n, b)) { const r = solve(n, apply(b, m), dead); if (r) return [m, ...r]; }
    dead.add(k); return null;
  }
  function greedy(n, b) { for (;;) { const ms = moves(n, b); if (!ms.length) return b.reduce((s, x) => s + x, 0); b = apply(b, ms[0]); } }
  function make(seed) {
    let v = mix("pj" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (n, cnt) => {
      for (let t = 0; t < 3000; t++) {
        let b = Array(n * n).fill(0); b[R(n * n)] = 1;
        for (let s = 0; s < 400 && b.reduce((a, x) => a + x, 0) < cnt; s++) {
          const ps = b.map((x, i) => x ? i : -1).filter(i => i >= 0), p = ps[R(ps.length)], [dx, dy] = D4[R(4)], x = p % n, y = (p / n) | 0, X = x - 2 * dx, Y = y - 2 * dy;
          if (X < 0 || Y < 0 || X >= n || Y >= n) continue; const o = (y - dy) * n + x - dx, f = Y * n + X;
          if (b[o] || b[f]) continue; b = b.slice(); b[p] = 0; b[o] = 1; b[f] = 1;
        }
        if (b.reduce((a, x) => a + x, 0) !== cnt || greedy(n, b) === 1 || !solve(n, b)) continue;
        return { n, b };
      }
      return null;
    };
    const p = one(5, 7), q = one(6, 9);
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
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.hist = [c.ps[c.i].b.slice()]; c.sel = -1; };
    const top = c => c.hist[c.hist.length - 1];
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function jump(f, t) {
      const c = S.cur; f = +f; t = +t; if (!c) return null; const n = c.ps[c.i].n, m = moves(n, top(c)).find(([a, , z]) => a === f && z === t);
      if (!m) return null; c.hist.push(apply(top(c), m)); c.sel = -1; save(); return m;
    }
    function pick(x) {
      const c = S.cur; x = +x; if (!c) return null; const b = top(c);
      if (b[x]) { c.sel = c.sel === x ? -1 : x; save(); return "sel"; }
      if (c.sel >= 0 && jump(c.sel, x)) return "jump";
      return null;
    }
    function undo() { const c = S.cur; if (!c || c.hist.length < 2) return false; c.hist.pop(); c.sel = -1; save(); return true; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], b = top(c), left = b.reduce((s, x) => s + x, 0);
      if (left > 1) { c.miss++; save(); return { left, stuck: !moves(P.n, b).length, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "pegJump");
      K.rpg?.addXP?.(25 + stars * 12, L("경로당 바둑알 놀이 봉사", "Seniors' peg game volunteering"));
      K.emit("pegJump", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const n = c.ps[c.i].n;
      while (c.hist.length > 1 && !solve(n, top(c))) c.hist.pop();
      const r = solve(n, top(c)); if (!r || !r.length) return null;
      c.hist.push(apply(top(c), r[0])); c.sel = -1; c.hinted = c.i; save(); return { m: r[0] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pegjump"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔘 바둑알 뛰어넘기", "🔘 Peg jumping")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`할아버지가 무릎을 치신다. "허허, 다음 주엔 더 어려운 거 내야겠네." 별 ${z.end.stars}개, 봉사 2시간.`, `Grandpa slaps his knee. "Ha, I'll need a harder one next week." ${z.end.stars} stars, 2 volunteer hours.`) : L("알 하나만 남았어요. 다음 판.", "One peg left. Next board.");
    const why = z => z.stuck ? L(`알이 ${z.left}개 남았는데 더 뛸 수가 없어요. 되돌려 봐요.`, `${z.left} pegs left and no jumps. Try undoing.`) : L(`아직 알이 ${z.left}개예요. 하나만 남겨야 해요.`, `Still ${z.left} pegs. Leave just one.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], b = top(c), left = b.reduce((s, x) => s + x, 0), tg = new Set(c.sel >= 0 ? moves(P.n, b).filter(([f]) => f === c.sel).map(m => m[2]) : []);
        parts.push(el("p", "letter", L(`판 ${c.i + 1}/2. 알을 누르고, 옆 알을 넘어 내려앉을 빈칸(노란 테두리)을 눌러요. 넘은 알은 빠져요. 알을 하나만 남기면 성공. 남은 알 ${left}개, 틀린 점검 ${c.miss}번.`, `Board ${c.i + 1}/2. Tap a peg, then the empty cell (yellow ring) it lands on after jumping a neighbor. The jumped peg is removed. Leave just one peg. Pegs left: ${left}, wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${P.n},1fr);gap:4px;max-width:${P.n * 50}px;margin:6px auto;background:#a16207;padding:8px;border-radius:10px`;
        for (let x = 0; x < P.n * P.n; x++) {
          const k = el("button", null, b[x] ? "⚫" : ""); k.type = "button"; k.dataset.cell = x;
          k.style.cssText = `aspect-ratio:1;padding:0;font-size:22px;border-radius:50%;border:3px solid ${c.sel === x ? "#38bdf8" : tg.has(x) ? "#fde047" : "#78350f"};background:${b[x] ? "#fef3c7" : "#92400e"}`;
          k.onclick = () => { pick(x); open(); };
          g.append(k);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const ub = btn(L("↩️ 한 수 되돌리기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 풀리는 데까지 되돌리고 한 수 뒀어요. "구석에 혼자 남는 알부터 걱정해야 해."`, `${nm(c.friend)} rewinds to a solvable spot and makes one move. "Worry first about pegs that could get stranded in a corner."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 10~13시, 월평 갈마 경로당에서 할아버지와 바둑알 뛰어넘기 놀이를 할 봉사자를 찾아요.", "Wednesdays 10:00-13:00, the Wolpyeong-Galma seniors' center needs a volunteer to play peg jumping with a grandpa."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 판은 다 풀었어요. 할아버지가 다음 판을 궁리하신다.", "This week's boards are solved. Grandpa is already plotting the next."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("바둑알 놀이는 10~13시예요.", "Peg game time is 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("월평 갈마 동네로 가요.", "Head to Wolpyeong-Galma."))); return frame(parts); }
      parts.push(el("p", null, L("경로당 할아버지: \"알이 옆 알을 훌쩍 넘어서 빈자리에 앉으면 넘은 알은 빼. 마지막에 딱 하나 남기면 자네 승이야. 보이는 대로 넘다간 꼭 하나둘 남지.\"", "Grandpa: \"A peg hops over its neighbor into an empty spot, and the hopped one comes off. Leave exactly one and you win. Jump whatever you see and you'll always strand one or two.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🔘 판 펼치기", "🔘 Set up the board"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔘", color: "#fef3c7", t: L("바둑알 뛰어넘는 중", "Jumping pegs"), m: L(`판 ${S.cur.i + 1}/2`, `Board ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🔘", color: "#fef3c7", t: L("경로당 바둑알 놀이 봉사", "Seniors' peg game volunteering"), m: L("수 10~13시, 월평 갈마", "Wed 10:00-13:00, Wolpyeong-Galma"), go: open, later: h() < 8 };
    });
    K.pegJump = { open, start, pick, jump, undo, check, reset, hint, cur, moves, solve, greedy, make, get state() { return S; } };
  });
})();
