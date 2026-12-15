/* campus-stallplan.js: 🍤 대전역 중앙시장 야시장 매대 구역 나누기 봉사(상인회). 수요일 18~21시, 주마다 한 번, 대전역 중앙시장 동네 300m 안.
   - 광장 바닥을 같은 크기(k칸)의 매대 구역으로 줄을 쳐 나눈다. 숫자 칸은 그 칸 네 변 중 줄(다른 구역과의 경계, 바깥 둘레 포함)이 몇 개인지(Palisade).
   - 판 둘(5x5를 다섯 칸 매대 다섯, 6x6을 네 칸 매대 아홉). 모양이 셋 이상 다르고 답이 하나뿐인 판만(숫자를 다 줘도 답이 둘이면 버림).
   - 칸 사이를 누르면 줄을 치고 다시 누르면 걷는다. 숫자는 줄 수가 맞으면 초록, 넘치면 빨강. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 많이 틀린 매대 하나의 둘레 줄을 맞춰 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 stallPlan {stars, friend, first}
   API: KRPG.stallPlan = {open(), start(friend), tapEdge(e), check(), reset(), hint(), cur(), regions, fences, valid, solve, make, state}
   저장 "kaist.stallplan.v1"  끄기 ?stallplan=0, 시험 ?stallplanany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]stallplan=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.stallplan.v1", ANY = /[?&]stallplanany=1\b/.test(location.search), PLACE = "station-market";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // n x n 바닥을 k칸짜리 매대 구역으로 나눈다. 숫자 칸은 그 칸 네 변 중 울타리(다른 구역과의 경계, 바깥 둘레 포함) 수
  const nb = (n, p) => { const x = p % n, r = []; if (p >= n) r.push(p - n); if (x < n - 1) r.push(p + 1); if (p < n * n - n) r.push(p + n); if (x > 0) r.push(p - 1); return r; };
  function fences(n, reg, p) { let f = 4 - nb(n, p).length; for (const q of nb(n, p)) if (reg[q] !== reg[p]) f++; return f; }
  // 맞는 나눔: 모든 구역이 k칸으로 이어져 있고 숫자가 맞음
  function valid(n, k, reg, clue) {
    if (reg.some(v => v < 0)) return false;
    const cnt = {}; reg.forEach(v => cnt[v] = (cnt[v] || 0) + 1);
    if (Object.values(cnt).some(c => c !== k)) return false;
    for (const v in cnt) { const at = reg.indexOf(+v), seen = new Set([at]), st = [at]; while (st.length) { const p = st.pop(); for (const q of nb(n, p)) if (reg[q] === +v && !seen.has(q)) { seen.add(q); st.push(q); } } if (seen.size !== k) return false; }
    return clue.every((c, p) => c < 0 || fences(n, reg, p) === c);
  }
  // 답 세기: 맨 앞 빈칸에서 시작해 뒤쪽 빈칸으로만 k칸 조각을 키운다(조각이 정해지면 그 칸들 울타리가 다 정해짐)
  function solve(n, k, clue, lim, rnd) {
    const reg = new Array(n * n).fill(-1), sols = [];
    const grow = (start, fn) => {
      const seen = new Set();
      const rec = (set, front) => {
        if (set.length === k) { const key = set.slice().sort((a, b) => a - b).join(); if (seen.has(key)) return; seen.add(key); fn(set); return; }
        const opts = [...new Set(front)].filter(q => reg[q] < 0 && q > start && !set.includes(q));
        if (rnd) for (let i = opts.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [opts[i], opts[j]] = [opts[j], opts[i]]; }
        for (let i = 0; i < opts.length; i++) { const q = opts[i]; set.push(q); rec(set, front.filter(z => z !== q && !opts.slice(0, i).includes(z)).concat(nb(n, q))); set.pop(); if (sols.length >= lim) return; }
      };
      rec([start], nb(n, start));
    };
    let id = 0;
    const go = () => {
      if (sols.length >= lim) return;
      const p = reg.indexOf(-1); if (p < 0) { sols.push(reg.slice()); return; }
      grow(p, set => {
        if (sols.length >= lim) return;
        const me = id++; set.forEach(q => reg[q] = me);
        // 조각 칸의 숫자 확인(조각 밖은 모두 울타리)
        let ok = true; for (const q of set) if (clue[q] >= 0) { let f = 4 - nb(n, q).length; for (const z of nb(n, q)) if (reg[z] !== me) f++; if (f !== clue[q]) { ok = false; break; } }
        // 남은 빈칸 덩어리가 k의 배수인지
        if (ok) { const seen = new Uint8Array(n * n); for (let s = 0; s < n * n && ok; s++) if (reg[s] < 0 && !seen[s]) { let c = 0; const st = [s]; seen[s] = 1; while (st.length) { const a = st.pop(); c++; for (const b of nb(n, a)) if (reg[b] < 0 && !seen[b]) { seen[b] = 1; st.push(b); } } if (c % k) ok = false; } }
        if (ok) go();
        set.forEach(q => reg[q] = -1); id--;
      });
    };
    go(); return sols;
  }
  // 조각 모양 이름(돌리기, 뒤집기 같은 건 하나로)
  function shapeKey(n, reg, v) {
    const cs = reg.map((r, p) => r === v ? [p % n, (p / n) | 0] : null).filter(Boolean); let best = null;
    for (let t = 0; t < 8; t++) { const m = cs.map(([x, y]) => { let a = t & 1 ? -x : x, b = y; if (t & 2) b = -b; if (t & 4) [a, b] = [b, a]; return [a, b]; }); const mx = Math.min(...m.map(c => c[0])), my = Math.min(...m.map(c => c[1])); const s = m.map(([a, b]) => (a - mx) + "," + (b - my)).sort().join(" "); if (best === null || s < best) best = s; }
    return best;
  }
  // 판 둘(5x5 다섯 칸 매대 다섯, 6x6 네 칸 매대 아홉). 모양이 셋 이상 다르고 답이 하나뿐인 판만(숫자를 다 줘도 답이 둘이면 버림)
  function make(seed) {
    let x = mix("stallplan" + seed) || 1; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    const out = [];
    for (const [n, k] of [[5, 5], [6, 4]]) {
      let P = null;
      for (let t = 0; t < 40 && !P; t++) {
        const none = new Array(n * n).fill(-1), sol = solve(n, k, none, 1, rnd)[0]; if (!sol) continue;
        if (new Set([...new Set(sol)].map(v => shapeKey(n, sol, v))).size < 3) continue;
        const clue = sol.map((_, p) => fences(n, sol, p)), full = clue.slice(); if (solve(n, k, clue, 2).length !== 1) continue;
        const ord = [...Array(n * n).keys()]; for (let i = ord.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [ord[i], ord[j]] = [ord[j], ord[i]]; }
        for (const p of ord) { const c = clue[p]; clue[p] = -1; if (solve(n, k, clue, 2).length !== 1) clue[p] = c; }
        // 너무 어렵지 않게 숫자를 조금 되돌려 준다(5x5 여덟, 6x6 열하나까지)
        for (const p of ord) { if (clue.filter(c => c >= 0).length >= (n === 5 ? 8 : 11)) break; if (clue[p] < 0) clue[p] = full[p]; }
        P = { n, k, clue, sol };
      }
      if (!P) return null; out.push(P);
    }
    return out;
  }
  // 줄 이름: "h"+p 는 p와 오른쪽 칸 사이, "v"+p 는 p와 아래 칸 사이
  const edgeOf = (n, p, q) => q === p + 1 ? "h" + p : q === p - 1 ? "h" + q : q === p + n ? "v" + p : "v" + q;
  // 친 줄로 나뉜 덩어리 번호. 덩어리 안에 남은 줄(양쪽이 같은 덩어리)이 있으면 stray
  function regions(n, E) {
    const reg = new Array(n * n).fill(-1); let id = 0;
    for (let s = 0; s < n * n; s++) if (reg[s] < 0) { const st = [s]; reg[s] = id; while (st.length) { const p = st.pop(); for (const q of nb(n, p)) if (reg[q] < 0 && !E.includes(edgeOf(n, p, q))) { reg[q] = id; st.push(q); } } id++; }
    const stray = E.filter(e => { const p = +e.slice(1), q = e[0] === "h" ? p + 1 : p + n; return reg[p] === reg[q]; });
    return { reg, stray };
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 19, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 18 && h() < 21);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, E: [], stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tapEdge(e) {
      const c = S.cur; if (!c || !/^[hv]\d+$/.test(String(e))) return null; const P = c.ps[c.i], n = P.n, p = +e.slice(1);
      if (!(p >= 0 && p < n * n) || (e[0] === "h" && p % n === n - 1) || (e[0] === "v" && p >= n * n - n)) return null;
      const i = c.E.indexOf(e); if (i >= 0) c.E.splice(i, 1); else c.E.push(e); save(); return i < 0;
    }
    // 칸 둘레 줄 수(바깥 둘레 포함)
    const drawn = (n, E, p) => { let f = 4 - nb(n, p).length; for (const q of nb(n, p)) if (E.includes(edgeOf(n, p, q))) f++; return f; };
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.E.length) return { blank: true };
      const { reg, stray } = regions(P.n, c.E);
      if (stray.length || !valid(P.n, P.k, reg, P.clue)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.E = [];
      if (c.i < 2) { save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "stallPlan");
      K.rpg?.addXP?.(25 + stars * 12, L("야시장 매대 나누기 봉사", "Night market stall volunteering"));
      K.emit("stallPlan", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.E = []; save(); return true; }
    // 친구: 둘레 줄이 가장 많이 틀린 매대 하나를 맞춰 준다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], n = P.n;
      const ids = [...new Set(P.sol)]; let best = -1, bw = 0;
      const edgesOf = v => { const out = []; for (let p = 0; p < n * n; p++) if (P.sol[p] === v) for (const q of nb(n, p)) out.push([edgeOf(n, p, q), P.sol[q] !== v]); return out; };
      for (const v of ids) { const w = edgesOf(v).filter(([e, f]) => c.E.includes(e) !== f).length; if (w > bw) { bw = w; best = v; } }
      if (best < 0) return null;
      for (const [e, f] of edgesOf(best)) { const i = c.E.indexOf(e); if (f && i < 0) c.E.push(e); else if (!f && i >= 0) c.E.splice(i, 1); }
      c.hinted = c.i; save(); return { stall: best };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "stallplan"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🍤 중앙시장 야시장 매대 나누기", "🍤 Central market night stalls")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 5 ? 56 : 48, M = 10, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#292524;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const { reg } = regions(n, c.E), size = {}; reg.forEach(v => size[v] = (size[v] || 0) + 1);
      for (let p = 0; p < n * n; p++) {
        const X = M + (p % n) * Z, Y = M + ((p / n) | 0) * Z, ok = size[reg[p]] === P.k;
        add("rect", { x: X, y: Y, width: Z, height: Z, fill: ok ? "#fde68a" : "#fef3c7", stroke: "#d6d3d1", "stroke-width": 0.8, "stroke-dasharray": "3 3" });
        if (P.clue[p] >= 0) { const got = drawn(n, c.E, p), want = P.clue[p]; add("text", { x: X + Z / 2, y: Y + Z / 2 + 8, "text-anchor": "middle", "font-size": 22, "font-weight": 700, fill: got === want ? "#15803d" : got > want ? "#b91c1c" : "#1c1917", "pointer-events": "none" }).textContent = want; }
      }
      // 친 줄(판 다 그린 뒤)
      for (const e of c.E) { const p = +e.slice(1), X = M + (p % n) * Z, Y = M + ((p / n) | 0) * Z; if (e[0] === "h") add("line", { x1: X + Z, y1: Y, x2: X + Z, y2: Y + Z, stroke: "#b91c1c", "stroke-width": 5, "stroke-linecap": "round", "pointer-events": "none" }); else add("line", { x1: X, y1: Y + Z, x2: X + Z, y2: Y + Z, stroke: "#b91c1c", "stroke-width": 5, "stroke-linecap": "round", "pointer-events": "none" }); }
      add("rect", { x: M, y: M, width: Z * n, height: Z * n, fill: "none", stroke: "#b91c1c", "stroke-width": 5, "pointer-events": "none" });
      // 누를 자리(위에)
      for (let p = 0; p < n * n; p++) for (const t of ["h", "v"]) {
        if ((t === "h" && p % n === n - 1) || (t === "v" && p >= n * n - n)) continue;
        const X = M + (p % n) * Z, Y = M + ((p / n) | 0) * Z, e = t + p, g = add("g", { "data-edge": e, style: "cursor:pointer" });
        g.addEventListener("click", () => { tapEdge(e); open(); });
        if (t === "h") add("rect", { x: X + Z - Z * 0.18, y: Y + Z * 0.15, width: Z * 0.36, height: Z * 0.7, fill: "transparent" }, g);
        else add("rect", { x: X + Z * 0.15, y: Y + Z - Z * 0.18, width: Z * 0.7, height: Z * 0.36, fill: "transparent" }, g);
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 줄을 치자 매대마다 크기가 똑같이 나뉘었다. 상인회 총무: "올해는 자리 넓다 좁다 싸울 일이 없겠네요." 곧 전구가 켜지고 기름 냄새가 퍼진다. 별 ${z.end.stars}개, 봉사 2시간.`, `With the last rope tied, every stall is the same size. Merchant council: "No fighting over who got the bigger spot this year." The bulbs come on and the smell of frying spreads. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 광장은 통과. 다음 골목으로.", "This square passes. On to the next alley.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`광장 ${c.i + 1}/2. 바닥을 ${P.k}칸짜리 매대로 줄을 쳐 나눠요(매대 ${P.n * P.n / P.k}개). 숫자는 그 칸 네 변 중 줄이 몇 개인지예요(바깥 둘레도 줄). 칸 사이를 누르면 줄을 치고, 다시 누르면 걷어요. ${P.k}칸으로 닫힌 매대는 진한 노랑. 틀린 확인 ${c.miss}번.`, `Square ${c.i + 1}/2. Rope the floor into stalls of ${P.k} squares each (${P.n * P.n / P.k} stalls). Each number tells how many of that square's four sides are roped (the outer edge counts). Tap between squares to rope, tap again to remove. Closed stalls of ${P.k} turn deep yellow. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 상인회에 보여 주기", "✅ Show the council"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 줄을 하나도 안 쳤어요.", "No ropes tied yet."); else if (z) note = L("총무가 줄자를 대 보더니 고개를 젓는다. \"크기가 다른 매대가 있거나, 숫자와 줄 수가 안 맞거나, 매대 안에 남은 줄이 있어요. 숫자 0이나 3부터 봐요.\"", "The council member measures and shakes their head. \"A stall is the wrong size, a number doesn't match, or a rope sits inside a stall. Start from the 0s and 3s.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 매대 하나는 내가 둘러 쳤어. "구석 칸은 바깥 둘레가 벌써 줄 둘이야. 숫자에서 그만큼 빼고 생각해."`, `${nm(c.friend)}: I roped off one stall. "A corner square already has two sides from the outer edge. Subtract those first."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 18~21시, 대전역 중앙시장 상인회에서 야시장 매대 자리를 나눌 봉사자를 찾아요.", "Wednesdays 18:00-21:00, the central market merchant council needs volunteers to lay out night market stalls."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 매대는 다 나눴어요. 골목마다 전구 줄이 반짝인다.", "This week's stalls are laid out. String lights glow down every alley."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("야시장 준비는 18~21시예요.", "Night market setup runs 18:00-21:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대전역 중앙시장 쪽으로 가요.", "Head to the central market by Daejeon Station."))); return frame(parts); }
      parts.push(el("p", null, L("상인회 총무: \"매대는 다 같은 크기여야 뒷말이 없어요. 바닥 몇 군데에 줄 몇 개 칠지 분필로 적어 놨는데, 나머지를 맞춰 줄래요?\"", "Merchant council member: \"Stalls have to be the same size or there's grumbling. I chalked how many ropes go around a few squares. Can you work out the rest?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🍤 줄 뭉치 받기", "🍤 Take the rope bundle"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🍤", color: "#b45309", t: L("야시장 매대 나누는 중", "Laying out night stalls"), m: L(`광장 ${S.cur.i + 1}/2`, `Square ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 21) return null;
      return { ic: "🍤", color: "#b45309", t: L("야시장 매대 나누기 봉사", "Night market stall volunteering"), m: L("수 18~21시, 대전역 중앙시장", "Wed 18:00-21:00, central market"), go: open, later: h() < 16 };
    });
    K.stallPlan = { open, start, tapEdge, check, reset, hint, cur, regions, fences, valid, solve, make, get state() { return S; } };
  });
})();
