/* campus-shutterdots.js: 🔵 대전역 중앙시장 가게 셔터 점 그림 칠하기 봉사. 수요일 14~17시, 주마다 한 번, 대전역 시장 300m 안.
   - 숫자는 자기 칸과 둘레 여덟 칸, 아홉 칸 가운데 칠할 칸 수(필어픽스, Fill-a-Pix). 숫자 칸도 칠할 수 있다.
   - 판 둘(6x6, 7x7). 좌우 대칭 무늬를 만들고 답이 하나가 될 때까지 숫자를 더한 뒤 필요 없는 숫자는 다시 뺀다.
   - 칸을 누르면 칠함, 안 칠함 표시, 지움. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 숫자 하나의 3x3을 바로잡아 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 shutterDots {stars, friend, first}
   API: KRPG.shutterDots = {open(), start(friend), tap(p), check(), reset(), hint(), cur(), win, valid, solve, make, state}
   저장 "kaist.shutterdots.v1"  끄기 ?shutterdots=0, 시험 ?shutterdotsany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]shutterdots=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.shutterdots.v1", ANY = /[?&]shutterdotsany=1\b/.test(location.search), PLACE = "station-market";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 자기 칸을 포함한 3x3
  const win = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + 1; a++) if (a >= 0 && b >= 0 && a < n && b < n) o.push(b * n + a); return o; };
  // clue[p] = 숫자 또는 -1. g[p] = 1 칠함
  function valid(n, clue, g) { for (let p = 0; p < n * n; p++) if (clue[p] >= 0 && win(n, p).filter(q => g[q] === 1).length !== clue[p]) return false; return true; }
  function solve(n, clue, lim = 2) {
    const N = n * n, g = new Array(N).fill(-1); let cnt = 0, first = null, steps = 0;
    const W = Array.from({ length: N }, (_, p) => clue[p] >= 0 ? win(n, p) : null);
    const near = Array.from({ length: N }, (_, p) => win(n, p).filter(q => clue[q] >= 0));
    const ok = p => { let a = 0, u = 0; for (const q of W[p]) { if (g[q] === 1) a++; else if (g[q] < 0) u++; } return a <= clue[p] && a + u >= clue[p]; };
    const go = i => {
      if (cnt >= lim) return; if (++steps > 300000) { cnt = lim; return; }
      if (i === N) { cnt++; if (!first) first = g.slice(); return; }
      for (const v of [0, 1]) { g[i] = v; if (near[i].every(ok)) go(i + 1); }
      g[i] = -1;
    };
    go(0); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("fp1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const one = n => {
      const N = n * n;
      for (let t = 0; t < 200; t++) {
        // 좌우 대칭 무늬(셔터 그림처럼)
        const g = new Array(N).fill(0); for (let y = 0; y < n; y++) for (let x = 0; x < Math.ceil(n / 2); x++) { const k = R(100) < 45 ? 1 : 0; g[y * n + x] = k; g[y * n + n - 1 - x] = k; }
        const s = g.reduce((a, b) => a + b, 0); if (s < N * 0.3 || s > N * 0.6) continue;
        const clue = new Array(N).fill(-1); let r = { cnt: 2 };
        for (const p of sh([...Array(N).keys()])) { if (r.cnt === 1) break; clue[p] = win(n, p).filter(q => g[q]).length; r = solve(n, clue); }
        if (r.cnt !== 1) continue;
        for (const p of sh([...Array(N).keys()])) { if (clue[p] < 0) continue; const k = clue[p]; clue[p] = -1; if (solve(n, clue).cnt !== 1) clue[p] = k; }
        return { n, clue, sol: g };
      }
      return null;
    };
    const p = one(6), q = one(7);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    // 칸 값: 0 모름, 1 칠함, 2 안 칠함 표시
    const fresh = P => new Array(P.n * P.n).fill(0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n)) return null; c.g[p] = (c.g[p] + 1) % 3; save(); return c.g[p]; }
    const asG = g => g.map(v => v === 1 ? 1 : 0);
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.g.some(v => v === 1)) return { blank: true };
      if (!valid(P.n, P.clue, asG(c.g))) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "shutterDots");
      K.rpg?.addXP?.(25 + stars * 12, L("시장 셔터 그림 봉사", "Market shutter art volunteering"));
      K.emit("shutterDots", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    // 친구는 가장 많이 틀린 숫자 하나의 3x3을 바로잡아 준다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let best = -1, bo = -1;
      for (let p = 0; p < P.n * P.n; p++) { if (P.clue[p] < 0) continue; let o = 0; for (const q of win(P.n, p)) if ((c.g[q] === 1) !== !!P.sol[q]) o++; if (o > bo) { bo = o; best = p; } }
      if (best < 0) return null;
      for (const q of win(P.n, best)) c.g[q] = P.sol[q] ? 1 : 2;
      c.hinted = c.i; save(); return { cell: best };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "shutterdots"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔵 중앙시장 셔터 점 그림", "🔵 Central market shutter dot art")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 6 ? 50 : 44, M = 6, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#94a3b8;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const G = asG(c.g);
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, v = c.g[p], X = M + x * Z, Y = M + y * Z;
        const g = add("g", { "data-sq": p, style: "cursor:pointer" }); g.addEventListener("click", () => { tap(p); open(); });
        add("rect", { x: X + 1, y: Y + 1, width: Z - 2, height: Z - 2, rx: 2, fill: v === 1 ? "#1d4ed8" : "#f1f5f9" }, g);
        if (v === 2) add("circle", { cx: X + 8, cy: Y + 8, r: 2.5, fill: "#94a3b8" }, g);
        if (P.clue[p] >= 0) { const k = win(n, p).filter(q => G[q]).length; add("text", { x: X + Z / 2, y: Y + Z / 2 + 7, "text-anchor": "middle", "font-size": 19, "font-weight": 700, fill: k === P.clue[p] ? (v === 1 ? "#bbf7d0" : "#15803d") : k > P.clue[p] ? (v === 1 ? "#fecaca" : "#b91c1c") : (v === 1 ? "#ffffff" : "#334155") }, g).textContent = P.clue[p]; }
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 점을 칠하고 셔터를 내리자 파란 점들이 모여 가게 그림이 된다. 사장님: "내일 아침 셔터 올리기가 아깝네." 별 ${z.end.stars}개, 봉사 2시간.`, `With the last dot painted and the shutter rolled down, the blue dots come together into a picture of the shop. Owner: "Almost a shame to open up tomorrow." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 셔터는 통과. 옆 가게 셔터로.", "This shutter passes. On to the shop next door.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`셔터 ${c.i + 1}/2. 숫자는 그 칸과 둘레 여덟 칸, 모두 아홉 칸 가운데 파랗게 칠할 칸 수예요(숫자 칸 자신도 칠할 수 있어요). 한 번 누르면 칠함, 두 번 누르면 안 칠함 표시, 세 번이면 지워요. 틀린 확인 ${c.miss}번.`, `Shutter ${c.i + 1}/2. Each number counts the blue squares among itself and its eight neighbors, nine in all (number squares can be painted too). Tap once to paint, twice to mark blank, three times to clear. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 셔터 내려 보기", "✅ Roll down the shutter"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 하나도 안 칠했어요.", "Nothing painted yet."); else if (z) note = L("셔터를 내려 보니 어딘가 숫자와 점 수가 안 맞는다. 사장님: \"숫자 둘레 아홉 칸을 다시 세 봐요.\"", "Rolling the shutter down, some number doesn't match its dots. Owner: \"Recount the nine squares around each number.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 숫자 하나 둘레는 내가 칠했어. "0이랑 9부터, 그다음 모서리 4, 변 6처럼 꽉 찬 숫자를 봐."`, `${nm(c.friend)}: I painted around one number. "Start with 0s and 9s, then full ones like a 4 in a corner or a 6 on an edge."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 14~17시, 대전역 중앙시장 상인회에서 가게 셔터에 점 그림 칠할 봉사자를 찾아요.", "Wednesdays 14:00-17:00, the Daejeon station central market association needs volunteers to paint dot art on shop shutters."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 셔터는 다 칠했어요. 저녁 장 보러 온 손님들이 셔터 앞에서 사진을 찍는다.", "This week's shutters are done. Evening shoppers stop to take photos."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("셔터 그림은 14~17시예요.", "Shutter painting runs 14:00-17:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대전역 중앙시장 쪽으로 가요.", "Head to the central market by Daejeon station."))); return frame(parts); }
      parts.push(el("p", null, L("상인회 총무님: \"셔터마다 디자인 학생이 숫자 도안만 남기고 갔어요. 숫자 칸과 둘레 아홉 칸 중에 몇 칸을 칠하는지예요. 다 칠하면 가게마다 그림이 나온대요.\"", "Market association secretary: \"A design student left only number sketches on each shutter. Each tells how many of its nine squares get paint. Fill them all and a picture appears.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🔵 붓 받기", "🔵 Take a brush"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔵", color: "#1d4ed8", t: L("셔터 점 그림 칠하는 중", "Painting shutter dots"), m: L(`셔터 ${S.cur.i + 1}/2`, `Shutter ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🔵", color: "#1d4ed8", t: L("시장 셔터 그림 봉사", "Market shutter art volunteering"), m: L("수 14~17시, 대전역 중앙시장", "Wed 14:00-17:00, Daejeon station market"), go: open, later: h() < 12 };
    });
    K.shutterDots = { open, start, tap, check, reset, hint, cur, win, valid, solve, make, get state() { return S; } };
  });
})();
