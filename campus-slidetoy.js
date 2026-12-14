/* campus-slidetoy.js: 🪀 월평 갈마 동네 장난감 수리점 나무 밀기 퍼즐 정리. 토요일 14~18시, 주마다 한 번.
   - 손님들이 만지고 간 3x3 나무 밀기 퍼즐(1~8, 빈칸 하나) 둘을 원래대로 맞춘다. 빈칸 옆 조각만 밀 수 있다.
   - 판마다 가장 적은 수(BFS)보다 2수 안으로 맞추면 별 하나(최대 둘). 처음부터 다시 하기 있음(수도 처음부터).
   - 판은 "제자리에서 먼 조각부터 당기는" 욕심 수가 가장 짧은 길보다 3수 이상 길거나 막히는 것만 낸다.
   - 친구(우정 1단계)와 오면 판마다 한 번 다음 한 수를 대신 밀어 준다(why slideToy, 우정 +2, 별 둘 +3). 수고비 12000 + 별마다 2000.
   이벤트 slideToy {stars, friend, first, pay}
   API: KRPG.slideToy = {open(), start(friend), slide(tile), reset(), hint(), cur(), moves, solve, greedy, make, state}
   저장 "kaist.slidetoy.v1"  끄기 ?slidetoy=0, 시험 ?slidetoyany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]slidetoy=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.slidetoy.v1", ANY = /[?&]slidetoyany=1\b/.test(location.search), PLACE = "wolpyeong-galma", GOAL = "123456780";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const NB = Array.from({ length: 9 }, (_, i) => { const x = i % 3, y = (i / 3) | 0, o = []; if (y > 0) o.push(i - 3); if (y < 2) o.push(i + 3); if (x > 0) o.push(i - 1); if (x < 2) o.push(i + 1); return o; });
  // 밀 수 있는 조각 번호들
  const moves = b => NB[b.indexOf("0")].map(j => +b[j]);
  function slideStr(b, t) {
    const z = b.indexOf("0"), p = b.indexOf(String(t)); if (t < 1 || t > 8 || !NB[z].includes(p)) return null;
    const a = b.split(""); a[z] = a[p]; a[p] = "0"; return a.join("");
  }
  // 목표에서 거꾸로 한 번 BFS 해 두고(18만 판) 거리가 줄어드는 쪽으로 따라간다
  let DIST = null;
  function dist() {
    if (DIST) return DIST;
    DIST = new Map([[GOAL, 0]]); const q = [GOAL];
    for (let h = 0; h < q.length; h++) { const b = q[h], dv = DIST.get(b); for (const t of moves(b)) { const w = slideStr(b, t); if (!DIST.has(w)) { DIST.set(w, dv + 1); q.push(w); } } }
    return DIST;
  }
  // 가장 짧은 길(민 조각 번호 목록). 풀 수 없는 판이면 null
  function solve(b0) {
    const D = dist(); if (!D.has(b0)) return null;
    const p = []; let b = b0;
    while (b !== GOAL) { const dv = D.get(b); const t = moves(b).find(x => D.get(slideStr(b, x)) === dv - 1); p.push(t); b = slideStr(b, t); }
    return p;
  }
  const man = b => { let s = 0; for (let i = 0; i < 9; i++) { const v = +b[i]; if (!v) continue; s += Math.abs(i % 3 - (v - 1) % 3) + Math.abs(((i / 3) | 0) - (((v - 1) / 3) | 0)); } return s; };
  // 욕심 수: 맨해튼 거리 합이 가장 줄어드는 조각, 같으면 번호 작은 것. 왔던 판으로 돌아가지 않음. 60수 넘으면 막힘(null)
  function greedy(b0) {
    let b = b0, n = 0; const seen = new Set([b]);
    while (b !== GOAL) {
      let best = null, bv = 1e9;
      for (const t of moves(b).sort((x, y) => x - y)) { const w = slideStr(b, t); if (seen.has(w)) continue; const v = man(w); if (v < bv) { bv = v; best = w; } }
      if (!best || ++n > 60) return null;
      b = best; seen.add(b);
    }
    return n;
  }
  function make(seed) {
    let v = mix("st" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [], lo = [8, 12], hi = [12, 16];
    for (let k = 0; k < 2; k++) {
      for (let t = 0; t < 300; t++) {
        let b = GOAL, last = 0; const steps = 14 + R(16);
        for (let j = 0; j < steps; j++) { const ms = moves(b).filter(x => x !== last); last = ms[R(ms.length)]; b = slideStr(b, last); }
        if (b === GOAL || out.some(o => o.b === b)) continue;
        const p = solve(b); if (!p || p.length < lo[k] || p.length > hi[k]) continue;
        const g = greedy(b); if (g != null && g < p.length + 3) continue;
        out.push({ b, best: p.length }); break;
      }
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, b: ps[0].b, moves: 0, stars: 0, friend, hinted: -1 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function slide(t) {
      const c = S.cur; if (!c) return null; const w = slideStr(c.b, +t); if (!w) return null;
      c.b = w; c.moves++; save();
      if (w !== GOAL) return { b: w };
      const best = c.ps[c.i].best, st = c.moves <= best + 2 ? 1 : 0, res = { done: true, moves: c.moves, best, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { c.b = c.ps[c.i].b; c.moves = 0; save(); return res; }
      const stars = c.stars, pay = 12000 + 2000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("장난감 수리점", "Toy repair shop"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "slideToy");
      K.rpg?.addXP?.(20 + stars * 12, L("밀기 퍼즐 정리", "Sliding puzzles"));
      K.emit("slideToy", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.b = c.ps[c.i].b; c.moves = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const p = solve(c.b); if (!p || !p.length) return null;
      c.hinted = c.i; return { t: p[0], z: slide(p[0]) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "slidetoy"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🪀 장난감 수리점 밀기 퍼즐", "🪀 Toy shop sliding puzzles")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`${z.moves}수 만에 맞췄어요(가장 적게 ${z.best}). 사장님이 퍼즐을 진열장에 다시 올린다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `Solved in ${z.moves} moves (fewest ${z.best}). The owner puts it back on the shelf. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`${z.moves}수 만에 맞췄어요(가장 적게 ${z.best}). 다음 퍼즐.`, `Solved in ${z.moves} moves (fewest ${z.best}). Next puzzle.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`퍼즐 ${c.i + 1}/2. 빈칸 옆 조각을 눌러 밀어요. 1부터 8까지 차례로, 빈칸은 오른쪽 아래. 민 수 ${c.moves}.`, `Puzzle ${c.i + 1}/2. Tap a piece next to the gap to slide it. 1 to 8 in order, gap at the bottom right. Moves: ${c.moves}.`)));
        const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:repeat(3,72px);gap:5px;justify-content:center;margin:8px auto;padding:6px;background:#78350f;border-radius:10px;width:max-content";
        const can = moves(c.b);
        for (let i = 0; i < 9; i++) {
          const v = +c.b[i], b = el("button"); b.type = "button";
          if (!v) { b.disabled = true; b.style.cssText = "width:72px;height:72px;border:none;background:#451a03;border-radius:8px"; g.append(b); continue; }
          const ok = can.includes(v), home = v === i + 1;
          b.dataset.tile = v; b.textContent = v;
          b.style.cssText = `width:72px;height:72px;border-radius:8px;font-size:28px;font-weight:700;color:#422006;border:2px solid ${ok ? "#fde68a" : "#92400e"};background:${home ? "#fcd34d" : "#f5d0a9"};opacity:${ok ? 1 : 0.85}`;
          b.onclick = () => { const z = slide(v); if (z?.done) note = doneMsg(z); open(); };
          g.append(b);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const rs = btn(L("↩️ 처음부터", "↩️ Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.z?.done ? doneMsg(z.z) : L(`${jo(nm(c.friend), "이", "가")} ${z.t}번 조각을 슥 밀었어요. "여기서 돌아가야 빨라."`, `${nm(c.friend)} slid piece ${z.t}. "You go around from here, it's faster."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 14~18시, 월평 갈마 동네 장난감 수리점에서 진열 퍼즐 정리를 도울 사람을 찾아요.", "Saturdays 14:00-18:00, the toy repair shop in Wolpyeong-Galma needs help resetting display puzzles."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 퍼즐은 다 맞췄어요. 진열장에 가지런히 놓여 있다.", "This week's puzzles are done. They sit neatly on the shelf."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("수리점 일은 14~18시예요.", "Shop hours are 14:00-18:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("월평 갈마 동네로 가야 해요. 버스나 지하철을 타 보세요.", "Head to Wolpyeong-Galma. Try the bus or subway."))); return frame(parts); }
      parts.push(el("p", null, L("수리점 사장님: \"아이들이 만지작거리다 다 섞어 놨어. 제자리에서 먼 조각부터 끌어오면 오히려 꼬여. 가끔은 맞은 조각도 비켜 줘야 길이 나지.\"", "Shop owner: \"The kids scrambled them all. Pulling the farthest piece home first only tangles things. Sometimes a piece that's already right has to step aside.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🪀 퍼즐 받기", "🪀 Take the puzzles"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🪀", color: "#fcd34d", t: L("밀기 퍼즐 맞추는 중", "Solving sliding puzzles"), m: L(`${S.cur.i + 1}/2`, `${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🪀", color: "#fcd34d", t: L("장난감 수리점 퍼즐 정리", "Toy shop puzzles"), m: L("토 14~18시, 월평 갈마", "Sat 14:00-18:00, Wolpyeong-Galma"), go: open, later: h() < 12 };
    });
    K.slideToy = { open, start, slide, reset, hint, cur, moves, solve, greedy, make, get state() { return S; } };
  });
})();
