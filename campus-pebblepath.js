/* campus-pebblepath.js: ⚪ 아름관(N19) 안뜰 자갈 정원 꾸미기 알바(기숙사 자치회). 일요일 10~13시, 주마다 한 번, 건물 카드.
   - 칸마다 검은 자갈 또는 흰 자갈. 검은 자갈 칸끼리, 흰 자갈 칸끼리 각각 한 줄기 산책길로 이어지고, 같은 자갈이 2x2로 뭉치면 안 된다(Yin-Yang).
   - 판 둘(6x6에 정해진 칸 열둘, 7x7에 열여섯). 무작위 답에서 칸을 빼 답이 하나뿐이고, 2x2 규칙만 되풀이해서는 다 못 채우는 판만.
   - 칸을 누르면 검정, 흰색, 빈칸 차례. 정해진 칸은 못 바꾼다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 비었거나 틀린 칸 셋을 맞춰 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 pebblePath {stars, friend, first, pay}
   API: KRPG.pebblePath = {open(), start(friend), tap(p), check(), reset(), hint(), cur(), valid, boxOk, local, solve, make, state}
   저장 "kaist.pebblepath.v1"  끄기 ?pebblepath=0, 시험 ?pebblepathany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pebblepath=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.pebblepath.v1", ANY = /[?&]pebblepathany=1\b/.test(location.search), CODE = "N19";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 칸 값: 0 흰 타일, 1 검은 타일, -1 빈칸. 규칙: 같은 색 2x2 금지, 흰 칸끼리 검은 칸끼리 각각 한 덩어리
  function valid(n, g) {
    if (g.some(v => v < 0)) return false;
    for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const p = y * n + x, a = g[p]; if (a === g[p + 1] && a === g[p + n] && a === g[p + n + 1]) return false; }
    return [0, 1].every(col => { const at = g.indexOf(col); if (at < 0) return true; const seen = new Set([at]), st = [at]; while (st.length) { const p = st.pop(), x = p % n; for (const q of [p - n, p + n, x > 0 ? p - 1 : -1, x < n - 1 ? p + 1 : -1]) if (q >= 0 && q < n * n && g[q] === col && !seen.has(q)) { seen.add(q); st.push(q); } } return seen.size === g.filter(v => v === col).length; });
  }
  // 색 col 칸들이 빈칸을 거쳐 한 덩어리로 이어질 수 있는지
  function linkable(n, g, col) {
    const at = g.indexOf(col); if (at < 0) return true;
    const seen = new Uint8Array(n * n), st = [at]; seen[at] = 1; let hit = 1, tot = 0; for (const v of g) if (v === col) tot++;
    while (st.length) { const p = st.pop(), x = p % n; for (const q of [p - n, p + n, x > 0 ? p - 1 : -1, x < n - 1 ? p + 1 : -1]) if (q >= 0 && q < n * n && !seen[q] && g[q] !== 1 - col) { seen[q] = 1; if (g[q] === col) hit++; st.push(q); } }
    return hit === tot;
  }
  // p를 칠한 뒤 p를 오른쪽 아래 모서리로 하는 2x2 검사(같은 색, 엇갈린 바둑판 모양 둘 다 안 됨)
  function boxOk(n, g, p) {
    const x = p % n, y = (p / n) | 0;
    for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) {
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X > n - 2 || Y > n - 2) continue;
      const q = Y * n + X, a = g[q], b = g[q + 1], c = g[q + n], d = g[q + n + 1];
      if (a < 0 || b < 0 || c < 0 || d < 0) continue;
      if (a === b && b === c && c === d) return false;
      if (a === d && b === c && a !== b) return false;
    }
    return true;
  }
  // 답 세기(최대 lim개). rnd가 있으면 색 순서를 섞는다
  function solve(n, giv, lim, rnd) {
    const g = giv.slice(), sols = [];
    const rec = p => {
      if (sols.length >= lim) return;
      while (p < n * n && g[p] >= 0) p++;
      if (p === n * n) { if (valid(n, g)) sols.push(g.slice()); return; }
      const ord = rnd && rnd() < 0.5 ? [1, 0] : [0, 1];
      for (const v of ord) {
        g[p] = v;
        if (boxOk(n, g, p) && linkable(n, g, 0) && linkable(n, g, 1)) rec(p + 1);
        g[p] = -1; if (sols.length >= lim) return;
      }
    };
    // 주어진 칸 자체 검사
    for (let p = 0; p < n * n; p++) if (g[p] >= 0 && !boxOk(n, g, p)) return [];
    rec(0); return sols;
  }
  // 쉬운 길: 2x2 규칙(셋이 같으면 넷째는 반대, 엇갈림 피하기)만 되풀이. 다 채우면 쉬운 판
  function local(n, giv) {
    const g = giv.slice(); let ch = true;
    while (ch) {
      ch = false;
      for (let p = 0; p < n * n; p++) if (g[p] < 0) {
        const ok = [0, 1].filter(v => { g[p] = v; const r = boxOk(n, g, p); g[p] = -1; return r; });
        if (ok.length === 1) { g[p] = ok[0]; ch = true; }
      }
    }
    return g;
  }
  // 판 둘(6x6, 7x7). 무작위 답에서 주어진 칸을 빼 나가며 답이 하나뿐이고, 2x2 규칙만으론 다 못 채우는 판만
  function make(seed) {
    let x = mix("yinyang" + seed) || 1; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    const out = [];
    for (const n of [6, 7]) {
      let P = null;
      for (let t = 0; t < 30 && !P; t++) {
        // 무작위 답: 몇 칸을 무작위로 정해 두고 하나 찾기
        const g0 = new Array(n * n).fill(-1); for (let k = 0; k < n; k++) g0[(rnd() * n * n) | 0] = rnd() < 0.5 ? 0 : 1;
        const s = solve(n, g0, 1, rnd)[0]; if (!s) continue;
        const ones = s.filter(v => v === 1).length; if (ones < n * n * 0.35 || ones > n * n * 0.65) continue;
        let giv = s.slice();
        const ord = [...Array(n * n).keys()]; for (let i = ord.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [ord[i], ord[j]] = [ord[j], ord[i]]; }
        for (const p of ord) { const v = giv[p]; giv[p] = -1; if (solve(n, giv, 2).length !== 1) giv[p] = v; }
        // 너무 어렵지 않게 답 칸을 되돌려 준다(6x6 열둘, 7x7 열여섯까지), 2x2 규칙만으로 다 풀리면 멈춤
        for (const p of ord) { if (giv.filter(v => v >= 0).length >= (n === 6 ? 12 : 16)) break; if (giv[p] >= 0) continue; giv[p] = s[p]; if (local(n, giv).every(v => v >= 0)) { giv[p] = -1; } }
        if (local(n, giv).every(v => v >= 0)) continue;
        P = { n, giv, sol: s };
      }
      if (!P) return null; out.push(P);
    }
    return out;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => P.giv.slice();
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 누를 때마다 검정(1), 흰색(0), 빈칸(-1)
    function tap(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n) || P.giv[p] >= 0) return null; c.g[p] = c.g[p] === -1 ? 1 : c.g[p] === 1 ? 0 : -1; save(); return c.g[p]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (c.g.every((v, p) => v === P.giv[p])) return { blank: true };
      if (!valid(P.n, c.g)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("자갈 정원 알바", "Pebble garden shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "pebblePath");
      K.rpg?.addXP?.(20 + stars * 12, L("아름관 자갈 정원", "N19 pebble garden"));
      K.emit("pebblePath", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    // 친구: 비었거나 틀린 칸 셋을 답대로
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const ws = [...Array(P.n * P.n).keys()].filter(p => c.g[p] !== P.sol[p]).slice(0, 3); if (!ws.length) return null;
      ws.forEach(p => c.g[p] = P.sol[p]); c.hinted = c.i; save(); return { cells: ws };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pebblepath"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("⚪ 아름관 안뜰 자갈 정원", "⚪ N19 courtyard pebble garden")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 6 ? 50 : 44, M = 6, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#a8a29e;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      // 같은 자갈 2x2 뭉침은 빨간 테두리
      const bad = new Set();
      for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const p = y * n + x, a = c.g[p]; if (a >= 0 && a === c.g[p + 1] && a === c.g[p + n] && a === c.g[p + n + 1]) [p, p + 1, p + n, p + n + 1].forEach(q => bad.add(q)); }
      for (let p = 0; p < n * n; p++) {
        const X = M + (p % n) * Z, Y = M + ((p / n) | 0) * Z, v = c.g[p], fix = P.giv[p] >= 0;
        const g = add("g", { "data-sq": p, style: fix ? "" : "cursor:pointer" }); if (!fix) g.addEventListener("click", () => { tap(p); open(); });
        add("rect", { x: X + 1, y: Y + 1, width: Z - 2, height: Z - 2, rx: 4, fill: "#d6d3d1", stroke: bad.has(p) ? "#dc2626" : "#78716c", "stroke-width": bad.has(p) ? 3 : 1 }, g);
        if (v >= 0) add("circle", { cx: X + Z / 2, cy: Y + Z / 2, r: Z * (fix ? 0.36 : 0.32), fill: v ? "#1c1917" : "#fafaf9", stroke: fix ? "#b45309" : v ? "#57534e" : "#a8a29e", "stroke-width": fix ? 3 : 1.5 }, g);
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 자갈을 고르자 검은 길과 흰 길이 안뜰을 한 줄기씩 휘감는다. 자치회장: "어느 길로 걸어도 끊기지 않네요!" 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `With the last pebbles raked in, one black path and one white path wind through the courtyard. Council head: "Whichever path you take, it never breaks!" ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 구역은 통과. 다음 화단으로.", "This bed passes. On to the next.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`화단 ${c.i + 1}/2. 칸마다 검은 자갈이나 흰 자갈을 깔아요. 검은 칸끼리, 흰 칸끼리 가로세로로 각각 한 줄기 길로 이어져야 하고, 같은 자갈이 2x2로 뭉치면 안 돼요(빨간 테두리). 주황 테두리 자갈은 이미 깔린 거예요. 누르면 검정, 흰색, 빈칸 차례. 틀린 확인 ${c.miss}번.`, `Bed ${c.i + 1}/2. Lay black or white pebbles in every square. All black squares must link into one path, and all white squares into another (sideways or up and down), with no 2x2 block of one color (red outline). Orange-ringed pebbles are already set. Tap for black, white, then empty. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 길 걸어 보기", "✅ Walk the paths"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 자갈을 하나도 안 깔았어요.", "No pebbles laid yet."); else if (z) note = L("걸어 보니 빈칸이 있거나 길이 끊겼거나 자갈이 뭉쳐 있다. 자치회장: \"가장자리부터 봐요. 둘레에서 색은 딱 두 번만 바뀌어요.\"", "Walking it, a square is empty, a path breaks, or pebbles clump. Council head: \"Check the edge first. Around the border, the color only switches twice.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 세 칸은 내가 깔았어. "2x2에서 대각선끼리만 같은 색이면 두 길이 다 끊겨. 그 모양부터 피해."`, `${nm(c.friend)}: I laid three squares. "If a 2x2 matches only on its diagonals, both paths get cut. Avoid that shape first."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 10~13시, 아름관 자치회에서 안뜰 자갈 정원 꾸밀 사람을 구해요.", "Sundays 10:00-13:00, the N19 dorm council hires help laying the courtyard pebble garden."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 자갈 정원은 다 꾸몄어요. 슬리퍼 끄는 소리가 길을 따라 이어진다.", "This week's garden is done. Slippers shuffle along both paths."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("자갈 정원 일은 10~13시예요.", "Garden work runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("자치회장: \"안뜰에 산책길을 두 줄 내려고요. 검은 자갈 길, 흰 자갈 길. 둘 다 끊기면 안 되고, 한 색이 네모로 뭉치면 그냥 마당처럼 보여서 안 돼요. 몇 군데는 벌써 깔아 놨어요.\"", "Council head: \"We want two walking paths in the courtyard, one of black pebbles and one of white. Neither can break, and a square clump of one color just looks like a patio. A few spots are already laid.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("⚪ 자갈 포대 받기", "⚪ Take the pebble sacks"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#pebblepath-card")?.remove();
      const box = el("div", "fact"); box.id = "pebblepath-card";
      const b = btn(L("⚪ 자갈 정원 알바", "⚪ Pebble garden shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "⚪", color: "#57534e", t: L("자갈 정원 꾸미는 중", "Laying the pebble garden"), m: L(`화단 ${S.cur.i + 1}/2`, `Bed ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "⚪", color: "#57534e", t: L("자갈 정원 알바", "Pebble garden shift"), m: L("일 10~13시, 아름관(N19)", "Sun 10:00-13:00, N19"), go: open, later: h() < 8 };
    });
    K.pebblePath = { open, start, tap, check, reset, hint, cur, valid, boxOk, local, solve, make, get state() { return S; } };
  });
})();
