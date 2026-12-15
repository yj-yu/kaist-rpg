/* campus-signshift.js: 🔠 여울관(W4-1) 기숙사 축제 글자판 맞추기 알바(자치회). 금요일 15~18시, 주마다 한 번, 건물 카드.
   - 입구 3x3 글자판이 뒤섞였다. 가로줄이나 세로줄을 통째로 한 칸씩 밀면(넘친 글자는 반대쪽 끝으로) 세 줄 문구를 되살린다(Sixteen, 3x3).
   - 판 둘(가장 짧은 길 4~5번, 6~7번). 제자리 아닌 칸이 가장 줄어드는 쪽만 미는 쉬운 길로는 가장 짧은 길 +2 안에 못 끝내는 판만.
   - 줄 끝 화살표를 누르면 민다. 다 맞으면 판 끝. 가장 짧은 길 +2 안이면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 짧은 길의 다음 한 번을 밀어 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 signShift {stars, friend, first, pay}
   API: KRPG.signShift = {open(), start(friend), push(m), reset(), hint(), cur(), shift, dist, next, greedy, make, state}
   저장 "kaist.signshift.v1"  끄기 ?signshift=0, 시험 ?signshiftany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]signshift=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.signshift.v1", ANY = /[?&]signshiftany=1\b/.test(location.search), CODE = "W4-1";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 3x3 글자판, 칸 값 0~8(제자리는 p번 칸에 p). 한 줄을 통째로 한 칸 민다(넘친 글자는 반대쪽 끝으로). 수 0~5: 가로줄 r을 오른쪽(2r)/왼쪽(2r+1), 6~11: 세로줄 c를 아래(6+2c)/위(7+2c)
  function shift(s, m) {
    const t = s.slice(), k = m % 6 >> 1, back = m & 1;
    const idx = m < 6 ? [k * 3, k * 3 + 1, k * 3 + 2] : [k, k + 3, k + 6];
    for (let i = 0; i < 3; i++) t[idx[(i + (back ? 2 : 1)) % 3]] = s[idx[i]];
    return t;
  }
  const FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];
  function rank(s) { let r = 0; for (let i = 0; i < 9; i++) { let c = 0; for (let j = i + 1; j < 9; j++) if (s[j] < s[i]) c++; r += c * FACT[8 - i]; } return r; }
  function unrank(r) { const left = [0, 1, 2, 3, 4, 5, 6, 7, 8], s = []; for (let i = 0; i < 9; i++) { const f = FACT[8 - i], k = (r / f) | 0; r %= f; s.push(left.splice(k, 1)[0]); } return s; }
  // 제자리까지 남은 가장 적은 밀기 수 표(수들이 서로 되돌리는 짝이라 제자리에서 퍼뜨리면 됨). 닿지 않는 판은 255
  let TAB = null;
  function table() {
    if (TAB) return TAB;
    const T = new Uint8Array(362880).fill(255), goal = [0, 1, 2, 3, 4, 5, 6, 7, 8]; T[rank(goal)] = 0;
    let q = [goal], d = 0;
    while (q.length) { const nq = []; d++; for (const s of q) for (let m = 0; m < 12; m++) { const t = shift(s, m), r = rank(t); if (T[r] === 255) { T[r] = d; nq.push(t); } } q = nq; }
    return (TAB = T);
  }
  const dist = s => table()[rank(s)];
  function next(s) { const d = dist(s); for (let m = 0; m < 12; m++) if (dist(shift(s, m)) === d - 1) return m; return -1; }
  // 쉬운 길: 제자리 아닌 칸이 가장 줄어드는 밀기(같으면 앞 수), 같은 판이 다시 나오면 포기
  function greedy(s, lim) {
    const seen = new Set([rank(s)]); let n = 0;
    while (s.some((v, p) => v !== p)) {
      if (++n > lim) return Infinity;
      let best = null, bm = 99;
      for (let m = 0; m < 12; m++) { const t = shift(s, m), c = t.filter((v, p) => v !== p).length; if (c < bm && !seen.has(rank(t))) { bm = c; best = t; } }
      if (!best) return Infinity; s = best; seen.add(rank(s));
    }
    return n;
  }
  // 판 둘(가장 짧은 길 4~5번, 6~7번). 쉬운 길로는 가장 짧은 길 +2 안에 못 끝내는 판만
  function make(seed) {
    let x = mix("signshift" + seed) || 1; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    const out = [];
    for (const [lo, hi] of [[4, 5], [6, 7]]) {
      let P = null;
      for (let t = 0; t < 4000 && !P; t++) {
        const s = unrank((rnd() * 362880) | 0), d = dist(s);
        if (d < lo || d > hi || greedy(s, 30) <= d + 2) continue;
        P = { s, opt: d, w: (rnd() * 5) | 0 };
      }
      if (!P) return null; out.push(P);
    }
    return out;
  }

  // 세 줄 문구(한국어 글자판, 영어 화면엔 뜻을 함께)
  const WORDS = [["새학기", "첫축제", "환영해", "New term, first festival, welcome"], ["여울관", "기숙사", "축제날", "Yeoul Hall dorm festival day"], ["대전역", "유성구", "갑천길", "Daejeon Station, Yuseong, Gapcheon path"], ["밤하늘", "별자리", "보러와", "Come see the night sky constellations"], ["떡볶이", "순댓국", "김밥집", "Tteokbokki, sundae soup, gimbap shop"]];
  const glyph = (P, v) => WORDS[P.w][(v / 3) | 0][v % 3];
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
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
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("축제 글자판 알바", "Festival sign shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "signShift");
      K.rpg?.addXP?.(20 + stars * 12, L("여울관 글자판", "W4-1 letter sign"));
      K.emit("signShift", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function push(m) {
      const c = S.cur; m = +m; if (!c || !(m >= 0 && m < 12)) return null;
      c.s = shift(c.s, m); c.moves++; save();
      if (c.s.every((v, p) => v === p)) return finish(c);
      return { moved: true, moves: c.moves };
    }
    function reset() { const c = S.cur; if (!c) return false; c.s = c.ps[c.i].s.slice(); c.moves = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const m = next(c.s); if (m < 0) return null;
      c.hinted = c.i; const z = push(m); return { mv: m, ...z };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "signshift"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔠 여울관 축제 글자판", "🔠 Yeoul Hall festival sign")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], Z = 66, M = 40, W = Z * 3 + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#164e63;border-radius:12px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      for (let p = 0; p < 9; p++) {
        const X = M + (p % 3) * Z, Y = M + ((p / 3) | 0) * Z, v = c.s[p], ok = v === p;
        add("rect", { x: X + 3, y: Y + 3, width: Z - 6, height: Z - 6, rx: 8, fill: ok ? "#fef08a" : "#f0f9ff", stroke: ok ? "#ca8a04" : "#0e7490", "stroke-width": 2 });
        add("text", { x: X + Z / 2, y: Y + Z / 2 + 11, "text-anchor": "middle", "font-size": 30, "font-weight": 700, fill: "#0c4a6e", "pointer-events": "none" }).textContent = glyph(P, v);
      }
      // 화살표: 가로줄 오른쪽 끝 ▶(2r), 왼쪽 끝 ◀(2r+1), 세로줄 아래 ▼(6+2c), 위 ▲(7+2c)
      const arrow = (m, x, y, s) => { const g = add("g", { "data-mv": m, style: "cursor:pointer" }); g.addEventListener("click", () => { const z = push(m); if (z?.done) note = doneMsg(z); open(); }); add("circle", { cx: x, cy: y, r: 16, fill: "#0891b2" }, g); add("text", { x, y: y + 6, "text-anchor": "middle", "font-size": 16, fill: "#f0f9ff", "pointer-events": "none" }, g).textContent = s; };
      for (let k = 0; k < 3; k++) {
        const mid = M + k * Z + Z / 2;
        arrow(2 * k, W - M / 2, mid, "▶"); arrow(2 * k + 1, M / 2, mid, "◀");
        arrow(6 + 2 * k, mid, W - M / 2, "▼"); arrow(7 + 2 * k, mid, M / 2, "▲");
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 줄을 밀자 입구 글자판이 반듯하게 읽힌다. 자치회장: "이제야 축제 같네요!" 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `With the last push, the entrance sign reads straight. Council head: "Now it feels like a festival!" ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`글자판 하나 완성. ${z.moves}번 밂(가장 짧은 길 ${z.opt}번). 다음 판으로.`, `One sign done in ${z.moves} pushes (shortest: ${z.opt}). On to the next.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], wd = WORDS[P.w];
        parts.push(el("p", "letter", L(`글자판 ${c.i + 1}/2. 줄 끝 화살표를 누르면 그 줄이 통째로 한 칸 밀리고, 끝에서 넘친 글자는 반대쪽으로 들어와요. 세 줄을 "${wd[0]} ${wd[1]} ${wd[2]}"로 맞춰요. 제자리 글자는 노랑. 밂 ${c.moves}번(가장 짧은 길 ${P.opt}번, +2 안이면 별).`, `Sign ${c.i + 1}/2. Tap an arrow at a row or column end to slide that whole line one step; the letter pushed off wraps to the other end. Restore the three rows to "${wd[0]} ${wd[1]} ${wd[2]}" (${wd[3]}). Letters in place turn yellow. Pushes: ${c.moves} (shortest: ${P.opt}, within +2 earns a star).`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = (z.done ? doneMsg(z) + " " : "") + L(`${nm(c.friend)}: 한 번은 내가 밀었어. "한 줄을 밀었다가 다른 줄 맞추고 다시 되돌리면, 글자 셋만 자리를 바꿀 수 있어."`, `${nm(c.friend)}: I made one push. "Push a line, fix another, then push the first one back, and only three letters trade places."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 15~18시, 여울관 자치회에서 축제 입구 글자판을 맞출 사람을 구해요.", "Fridays 15:00-18:00, the W4-1 dorm council hires help fixing the festival entrance sign."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 글자판은 다 맞췄어요. 지나가던 사람들이 사진을 찍는다.", "This week's signs are fixed. Passersby stop for photos."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("글자판 알바는 15~18시예요.", "The sign shift runs 15:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("자치회장: \"입구 글자판이 밤새 바람에 돌아갔어요. 칸이 하나씩 빠지질 않고 줄째로만 밀려요. 원래 문구로 맞춰 줄래요?\"", "Council head: \"The entrance sign spun around in the wind overnight. The tiles don't come out one by one, only whole lines slide. Can you get the words back?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🔠 사다리 받기", "🔠 Take the ladder"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#signshift-card")?.remove();
      const box = el("div", "fact"); box.id = "signshift-card";
      const b = btn(L("🔠 축제 글자판 알바", "🔠 Festival sign shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔠", color: "#0e7490", t: L("축제 글자판 맞추는 중", "Fixing the festival sign"), m: L(`글자판 ${S.cur.i + 1}/2`, `Sign ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🔠", color: "#0e7490", t: L("축제 글자판 알바", "Festival sign shift"), m: L("금 15~18시, 여울관(W4-1)", "Fri 15:00-18:00, W4-1"), go: open, later: h() < 13 };
    });
    K.signShift = { open, start, push, reset, hint, cur, shift, dist, next, greedy, make, get state() { return S; } };
  });
})();
