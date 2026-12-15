/* campus-toyturn.js: 🎠 용전 가양 장난감 도서관 회전 퍼즐 고치기 봉사. 목요일 15~18시, 주마다 한 번, 용전 가양 동네 300m 안.
   - 반납된 3x3 회전 퍼즐 장난감을 처음 그림대로 맞춘다. 2x2 묶음 넷 가운데 하나를 골라 시계 방향으로만 돌린다(Twiddle).
   - 판 둘(가장 짧은 길 5~6번, 8~9번). 제자리 아닌 칸이 가장 줄어드는 쪽만 돌리는 쉬운 길로는 가장 짧은 길 +2 안에 못 끝내는 판만.
   - 손잡이를 누르면 돌아가고, 다 맞으면 판 끝. 가장 짧은 길 +2 안에 맞추면 판마다 별 하나. 처음부터 하면 돌린 수도 처음부터.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 짧은 길의 다음 한 번을 돌려 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 toyTurn {stars, friend, first}
   API: KRPG.toyTurn = {open(), start(friend), turn(b), reset(), hint(), cur(), rot, dist, next, greedy, make, state}
   저장 "kaist.toyturn.v1"  끄기 ?toyturn=0, 시험 ?toyturnany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]toyturn=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.toyturn.v1", ANY = /[?&]toyturnany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 3x3 판, 칸 값 0~8(제자리는 p번 칸에 p). 2x2 묶음 넷(왼위 칸 0, 1, 3, 4)을 시계 방향으로만 돌린다
  const BLK = [0, 1, 3, 4];
  function rot(s, b) { const t = s.slice(), a = BLK[b], q = [a, a + 1, a + 4, a + 3]; t[q[1]] = s[q[0]]; t[q[2]] = s[q[1]]; t[q[3]] = s[q[2]]; t[q[0]] = s[q[3]]; return t; }
  const FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];
  function rank(s) { let r = 0; for (let i = 0; i < 9; i++) { let c = 0; for (let j = i + 1; j < 9; j++) if (s[j] < s[i]) c++; r += c * FACT[8 - i]; } return r; }
  function unrank(r) { const left = [0, 1, 2, 3, 4, 5, 6, 7, 8], s = []; for (let i = 0; i < 9; i++) { const f = FACT[8 - i], k = (r / f) | 0; r %= f; s.push(left.splice(k, 1)[0]); } return s; }
  // 제자리까지 남은 가장 적은 돌림 수 표(제자리에서 반시계로 거꾸로 퍼뜨림), 한 번만 만든다
  let TAB = null;
  function table() {
    if (TAB) return TAB;
    const T = new Uint8Array(362880).fill(255), goal = [0, 1, 2, 3, 4, 5, 6, 7, 8]; T[rank(goal)] = 0;
    let q = [goal], d = 0;
    while (q.length) {
      const nq = []; d++;
      for (const s of q) for (let b = 0; b < 4; b++) { const t = rot(rot(rot(s, b), b), b), r = rank(t); if (T[r] === 255) { T[r] = d; nq.push(t); } }
      q = nq;
    }
    return (TAB = T);
  }
  const dist = s => table()[rank(s)];
  function next(s) { const d = dist(s); for (let b = 0; b < 4; b++) if (dist(rot(s, b)) === d - 1) return b; return -1; }
  // 쉬운 길: 제자리 아닌 칸 수가 가장 줄어드는 묶음을 돌림(같으면 앞 묶음), 같은 판이 다시 나오면 포기
  function greedy(s, lim) {
    const seen = new Set([rank(s)]); let n = 0;
    while (s.some((v, p) => v !== p)) {
      if (++n > lim) return Infinity;
      let best = null, bm = 99;
      for (let b = 0; b < 4; b++) { const t = rot(s, b), m = t.filter((v, p) => v !== p).length; if (m < bm && !seen.has(rank(t))) { bm = m; best = t; } }
      if (!best) return Infinity; s = best; seen.add(rank(s));
    }
    return n;
  }
  // 판 둘(가장 짧은 길 5~6번, 8~9번). 쉬운 길로는 가장 짧은 길 +2 안에 못 끝내는 판만
  function make(seed) {
    let x = mix("toyturn" + seed) || 1; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    const out = [];
    for (const [lo, hi] of [[5, 6], [8, 9]]) {
      let P = null;
      for (let t = 0; t < 3000 && !P; t++) {
        const s = unrank((rnd() * 362880) | 0), d = dist(s);
        if (d < lo || d > hi || greedy(s, 30) <= d + 2) continue;
        P = { s, opt: d };
      }
      if (!P) return null; out.push(P);
    }
    return out;
  }

  // 줄마다 색(빨강, 노랑, 파랑)과 동물 그림
  const ROWC = ["#fca5a5", "#fde68a", "#93c5fd"], PIC = ["🐶", "🐱", "🐰", "🐻", "🐼", "🐨", "🐸", "🐵", "🐧"];
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, s: ps[0].s.slice(), moves: 0, stars: 0, friend, hinted: -1 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function finish(c) {
      const P = c.ps[c.i], st = c.moves <= P.opt + 2 ? 1 : 0, res = { done: true, moves: c.moves, opt: P.opt, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { c.s = c.ps[c.i].s.slice(); c.moves = 0; save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "toyTurn");
      K.rpg?.addXP?.(25 + stars * 12, L("장난감 도서관 봉사", "Toy library volunteering"));
      K.emit("toyTurn", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function turn(b) {
      const c = S.cur; b = +b; if (!c || !(b >= 0 && b < 4)) return null;
      c.s = rot(c.s, b); c.moves++; save();
      if (c.s.every((v, p) => v === p)) return finish(c);
      return { moved: true, moves: c.moves };
    }
    function reset() { const c = S.cur; if (!c) return false; c.s = c.ps[c.i].s.slice(); c.moves = 0; save(); return true; }
    // 친구: 가장 짧은 길의 다음 한 번
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const b = next(c.s); if (b < 0) return null;
      c.hinted = c.i; const z = turn(b); return { blk: b, ...z };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "toyturn"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎠 용전 장난감 도서관", "🎠 Yongjeon toy library")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c, goal) {
      const Z = goal ? 26 : 78, M = goal ? 4 : 10, W = Z * 3 + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#7c3aed;border-radius:12px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const s = goal ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : c.s;
      for (let p = 0; p < 9; p++) {
        const X = M + (p % 3) * Z, Y = M + ((p / 3) | 0) * Z, v = s[p], ok = v === p;
        add("rect", { x: X + 2, y: Y + 2, width: Z - 4, height: Z - 4, rx: goal ? 3 : 8, fill: ROWC[(v / 3) | 0], stroke: !goal && ok ? "#15803d" : "#4c1d95", "stroke-width": !goal && ok ? 3 : 1.5 });
        add("text", { x: X + Z / 2, y: Y + Z / 2 + (goal ? 5 : 4), "text-anchor": "middle", "font-size": goal ? 14 : 30, "pointer-events": "none" }).textContent = PIC[v];
        if (!goal) add("text", { x: X + 12, y: Y + 20, "font-size": 14, "font-weight": 700, fill: "#1e1b4b", "pointer-events": "none" }).textContent = v + 1;
      }
      if (!goal) for (let b = 0; b < 4; b++) {
        const a = BLK[b], cx = M + (a % 3 + 1) * Z, cy = M + ((a / 3 | 0) + 1) * Z, g = add("g", { "data-blk": b, style: "cursor:pointer" });
        g.addEventListener("click", () => { const z = turn(b); if (z?.done) note = doneMsg(z); open(); });
        add("circle", { cx, cy, r: 19, fill: "#f5f3ff", stroke: "#4c1d95", "stroke-width": 3 }, g);
        add("text", { x: cx, y: cy + 7, "text-anchor": "middle", "font-size": 20, fill: "#4c1d95", "pointer-events": "none" }, g).textContent = "↻";
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 퍼즐까지 처음 그림으로 돌아왔다. 사서: "다음에 빌려 가는 아이는 새것처럼 받겠네요." 별 ${z.end.stars}개, 봉사 2시간.`, `The last puzzle is back to its original picture. Librarian: "The next kid will get it like new." ${z.end.stars} stars, 2 volunteer hours.`) : L(`다 맞췄다. ${z.moves}번 돌림(가장 짧은 길 ${z.opt}번). 다음 반납 상자로.`, `Solved in ${z.moves} turns (shortest: ${z.opt}). On to the next returned box.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`퍼즐 ${c.i + 1}/2. 손잡이를 누르면 둘레 네 칸이 시계 방향으로 한 칸씩 돌아요. 작은 그림처럼 1~9를 차례대로 맞춰요. 제자리 칸은 초록 테두리. 돌림 ${c.moves}번(가장 짧은 길 ${P.opt}번, +2 안이면 별).`, `Puzzle ${c.i + 1}/2. Tap a knob to turn its four squares one step clockwise. Match the small picture, 1 to 9 in order. Squares in place get a green border. Turns: ${c.moves} (shortest: ${P.opt}, within +2 earns a star).`)));
        parts.push(board(c, true), board(c, false));
        const r2 = el("div", "row");
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = (z.done ? doneMsg(z) + " " : "") + L(`${nm(c.friend)}: 한 번은 내가 돌렸어. "맞은 칸만 지키려 하면 오히려 멀어져. 잠깐 흐트러뜨려야 할 때도 있어."`, `${nm(c.friend)}: I took one turn. "Guarding the squares already in place can lead you further off. Sometimes you have to mess it up first."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 15~18시, 용전 가양 장난감 도서관에서 반납된 장난감을 정리할 봉사자를 찾아요.", "Thursdays 15:00-18:00, the Yongjeon toy library needs volunteers to sort returned toys."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 반납 상자는 다 정리했어요. 선반에 맞춰 둔 퍼즐이 나란히 놓여 있다.", "This week's returns are sorted. Solved puzzles sit neatly on the shelf."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("장난감 도서관 봉사는 15~18시예요.", "Toy library volunteering runs 15:00-18:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("용전 가양 장난감 도서관 쪽으로 가요.", "Head to the Yongjeon toy library."))); return frame(parts); }
      parts.push(el("p", null, L("사서: \"회전 퍼즐이 다 흐트러진 채로 돌아왔어요. 손잡이가 한쪽으로만 돌아가서 은근히 어려워요. 처음 그림대로 맞춰 줄래요?\"", "Librarian: \"The rotating puzzles all came back scrambled. The knobs only turn one way, so it's trickier than it looks. Can you put them back to the original picture?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🎠 반납 상자 받기", "🎠 Take the returns box"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🎠", color: "#7c3aed", t: L("회전 퍼즐 맞추는 중", "Fixing rotating puzzles"), m: L(`퍼즐 ${S.cur.i + 1}/2`, `Puzzle ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🎠", color: "#7c3aed", t: L("장난감 도서관 봉사", "Toy library volunteering"), m: L("목 15~18시, 용전 장난감 도서관", "Thu 15:00-18:00, Yongjeon toy library"), go: open, later: h() < 13 };
    });
    K.toyTurn = { open, start, turn, reset, hint, cur, rot, dist, next, greedy, make, get state() { return S; } };
  });
})();
