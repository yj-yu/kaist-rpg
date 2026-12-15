/* campus-horsepath.js: 🐴 중구 남쪽 경로당 장기 교실 마 길 번호표 만들기 봉사. 수요일 10~13시, 주마다 한 번, 중구 남쪽 동네 300m 안.
   - 판의 모든 칸에 1부터 번호. 다음 번호는 마 걸음(두 칸 가고 한 칸 옆, 막힘 없음) 자리(마 길 히다토).
   - 판 둘(5x5, 6x6). 갈 곳 적은 칸 먼저 가는 마 길을 만들고, 다른 답이 갈라지는 곳에 번호를 더한 뒤 필요 없는 번호는 뺀다.
   - 칸을 누르면 아직 안 놓은 가장 작은 번호를 놓고, 놓은 번호를 누르면 뗀다. 앞 번호에서 마 걸음 자리는 옅게 비춘다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 처음 어긋난 번호부터 넷을 놓아 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 horsePath {stars, friend, first}
   API: KRPG.horsePath = {open(), start(friend), tap(p), check(), reset(), hint(), cur(), jumps, valid, solve, make, state}
   저장 "kaist.horsepath.v1"  끄기 ?horsepath=0, 시험 ?horsepathany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]horsepath=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.horsepath.v1", ANY = /[?&]horsepathany=1\b/.test(location.search), PLACE = "junggu-south";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 마(말) 길: 칸마다 1~N 번호, k와 k+1은 마 걸음(두 칸 가고 한 칸 옆)으로 이어짐. 몇 칸 번호가 주어짐.
  const MV = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  function jumps(n, p) { const x = p % n, y = (p / n) | 0, o = []; for (const [a, b] of MV) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < n && Y < n) o.push(Y * n + X); } return o; }
  const hop = (n, p, q) => jumps(n, p).includes(q);
  // g[p] = 번호(0 빈칸). 1~N이 하나씩, 이웃 번호는 마 걸음, 주어진 번호 그대로
  function valid(P, g) {
    const n = P.n, N = n * n, at = new Array(N + 1).fill(-1);
    for (let p = 0; p < N; p++) { const v = g[p]; if (!(v >= 1 && v <= N) || at[v] >= 0) return false; if (P.giv[p] && P.giv[p] !== v) return false; at[v] = p; }
    for (let k = 1; k < N; k++) if (!hop(n, at[k], at[k + 1])) return false;
    return true;
  }
  // 마 걸음 거리표
  function dist(n) { const N = n * n, D = []; for (let s = 0; s < N; s++) { const d = new Array(N).fill(99); d[s] = 0; const q = [s]; for (let i = 0; i < q.length; i++) for (const t of jumps(n, q[i])) if (d[t] === 99) { d[t] = d[q[i]] + 1; q.push(t); } D.push(d); } return D; }
  function solve(P, lim = 2) {
    const n = P.n, N = n * n, D = dist(n), at = new Array(N + 1).fill(-1), used = new Array(N).fill(false), J = Array.from({ length: N }, (_, p) => jumps(n, p)), ord = [];
    P.giv.forEach((v, p) => { if (v) at[v] = p; });
    const nextG = new Array(N + 2).fill(N + 1); for (let k = N; k >= 1; k--) nextG[k] = at[k] >= 0 ? k : nextG[k + 1];
    let cnt = 0, first = null, steps = 0;
    const go = (p, k) => {
      if (cnt >= lim) return; if (++steps > 600000) { cnt = lim; return; }
      used[p] = true; ord.push(p);
      if (k === N) { cnt++; if (!first) first = ord.slice(); }
      else {
        const g = nextG[k + 1];
        for (const q of J[p]) {
          if (used[q]) continue;
          if (at[k + 1] >= 0 && q !== at[k + 1]) continue;
          if (P.giv[q] && P.giv[q] !== k + 1) continue;
          // 다음 주어진 번호까지 마 걸음 거리가 닿아야
          if (g <= N && D[q][at[g]] > g - (k + 1)) continue;
          // 갈 곳이 하나도 없는 빈칸이 생기면 안 됨(끝 번호 칸 빼고): 이웃 확인은 비싸서 남은 칸이 적을 때만
          go(q, k + 1); if (cnt >= lim) break;
        }
      }
      used[p] = false; ord.pop();
    };
    if (at[1] >= 0) go(at[1], 1); else for (let s = 0; s < N && cnt < lim; s++) if (!P.giv[s]) go(s, 1);
    return { cnt, first, steps };
  }
  function make(seed) {
    let s0 = mix("hp1" + seed); const R = q => { s0 = Math.imul(s0 ^ (s0 >>> 15), 2246822507) >>> 0; s0 = (s0 ^ (s0 >>> 13)) >>> 0; return s0 % q; };
    const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const one = n => {
      const N = n * n;
      for (let t = 0; t < 300; t++) {
        // 바른스도르프(갈 곳 적은 칸 먼저) + 무작위로 마 길 하나
        const used = new Array(N).fill(false), ord = []; let p = R(N);
        const free = q => jumps(n, q).filter(r => !used[r]).length;
        for (;;) { used[p] = true; ord.push(p); if (ord.length === N) break; const c = sh(jumps(n, p).filter(q => !used[q])); if (!c.length) break; c.sort((a, b) => free(a) - free(b)); p = c[0]; }
        if (ord.length !== N) continue;
        const giv = new Array(N).fill(0); giv[ord[0]] = 1; giv[ord[N - 1]] = N;
        const P = { n, giv, ord };
        let guard = 0, bad = false;
        for (;;) {
          const r = solve(P, 2); if (r.cnt === 1) break; if (r.cnt === 0 || guard++ > N) { bad = true; break; }
          const alt = r.first && r.first.join() !== ord.join() ? r.first : null;
          let k = alt ? alt.findIndex((q, i) => q !== ord[i]) : 1 + R(N - 2); if (k < 1 || k > N - 2) k = 1 + R(N - 2); else k = Math.min(N - 2, k + R(3));
          giv[ord[k]] = k + 1;
        }
        if (bad) continue;
        for (const k of sh([...Array(N - 2).keys()].map(i => i + 1))) { const q = ord[k]; if (!giv[q]) continue; giv[q] = 0; if (solve(P).cnt !== 1) giv[q] = k + 1; }
        if (giv.filter(Boolean).length > Math.floor(N * 0.45)) continue;
        return P;
      }
      return null;
    };
    const p = one(5), q = one(6);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => P.giv.slice();
    // 아직 판에 없는 가장 작은 번호
    const nextNum = (P, g) => { const has = new Set(g); for (let k = 1; k <= P.n * P.n; k++) if (!has.has(k)) return k; return 0; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(p) {
      const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n) || P.giv[p]) return null;
      if (c.g[p]) c.g[p] = 0; else { const k = nextNum(P, c.g); if (!k) return null; c.g[p] = k; }
      save(); return c.g[p];
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.g.some((v, p) => v && !P.giv[p])) return { blank: true };
      if (!valid(P, c.g)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "horsePath");
      K.rpg?.addXP?.(25 + stars * 12, L("장기 교실 마 길 봉사", "Janggi class horse path volunteering"));
      K.emit("horsePath", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    // 친구는 처음 어긋난 번호부터 넷을 제자리에 놓아 준다(그 번호가 다른 칸에 있으면 떼고)
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], o = P.ord;
      const k0 = o.findIndex((p, k) => c.g[p] !== k + 1); if (k0 < 0) return null;
      for (let k = k0; k < Math.min(o.length, k0 + 4); k++) { c.g.forEach((v, p) => { if (v === k + 1 && p !== o[k] && !P.giv[p]) c.g[p] = 0; }); if (!P.giv[o[k]]) c.g[o[k]] = k + 1; }
      c.hinted = c.i; save(); return { from: k0 + 1 };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "horsepath"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🐴 경로당 장기 교실 마 길", "🐴 Senior center janggi horse path")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 5 ? 60 : 52, M = 6, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#d6a85c;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const k = nextNum(P, c.g), prev = c.g.indexOf(k - 1), reach = new Set(prev >= 0 ? jumps(n, prev) : []);
      for (let p = 0; p < n * n; p++) {
        const X = M + (p % n) * Z, Y = M + ((p / n) | 0) * Z, v = c.g[p];
        const g = add("g", { "data-sq": p, style: "cursor:pointer" }); g.addEventListener("click", () => { tap(p); open(); });
        add("rect", { x: X + 1, y: Y + 1, width: Z - 2, height: Z - 2, rx: 4, fill: P.giv[p] ? "#92400e" : v ? "#fde68a" : reach.has(p) ? "#fef3c7" : "#f5deb3", stroke: p === prev ? "#b91c1c" : "#a16207", "stroke-width": p === prev ? 3 : 1 }, g);
        if (v) add("text", { x: X + Z / 2, y: Y + Z / 2 + 7, "text-anchor": "middle", "font-size": 20, "font-weight": P.giv[p] ? 800 : 600, fill: P.giv[p] ? "#fef3c7" : "#78350f" }, g).textContent = v;
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 번호까지 붙이자 어르신이 마를 집어 번호 따라 한 칸도 안 빼고 판을 다 돈다. 어르신: "이거면 손주들도 마 길은 금방 외우겠네." 별 ${z.end.stars}개, 봉사 2시간.`, `With the last number on, an elder picks up the horse and tours every square in order. Elder: "The grandkids will learn the horse's moves in no time." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 판은 통과. 다음 판으로.", "This board passes. On to the next.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], N = P.n * P.n, k = nextNum(P, c.g);
        parts.push(el("p", "letter", L(`판 ${c.i + 1}/2. 모든 칸에 1부터 ${N}까지 번호를 붙여요. 다음 번호는 꼭 마 걸음(두 칸 가고 한 칸 옆) 자리예요. 칸을 누르면 다음 번호(${k || "없음"})를 놓고, 놓은 번호를 다시 누르면 떼요. 진한 칸은 처음부터 있던 번호예요. 틀린 확인 ${c.miss}번.`, `Board ${c.i + 1}/2. Number every square from 1 to ${N}. Each next number must be one horse move away (two squares then one sideways). Tap to place the next number, ${k || "none"}; tap a placed number to remove it. Dark squares are fixed. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 마 놓고 돌아보기", "✅ Walk the horse"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 번호를 하나도 안 놓았어요.", "No numbers placed yet."); else if (z) note = L("마를 따라 돌려 보니 어딘가 번호가 비었거나 마 걸음이 아닌 데가 있다. 어르신: \"마는 두 칸 가고 한 칸 옆이야.\"", "Walking the horse, a number is missing or a step isn't a horse move. Elder: \"Two forward, one to the side.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.from}번부터 넷은 내가 놨어. "구석 칸은 마가 들어올 길이 둘뿐이야. 구석부터 앞뒤 번호를 정해."`, `${nm(c.friend)}: I placed four from ${z.from}. "A corner only has two ways in. Settle the corners first."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 10~13시, 중구 남쪽 경로당 장기 교실에서 마 길 번호표 만들 봉사자를 찾아요.", "Wednesdays 10:00-13:00, the senior center janggi class in south Jung-gu needs volunteers to make horse path number sheets."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 번호표는 다 만들었어요. 경로당에서 장기 두는 소리가 들린다.", "This week's sheets are done. You can hear janggi pieces clacking inside."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("장기 교실 준비는 10~13시예요.", "Class prep runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("중구 남쪽 경로당 쪽으로 가요.", "Head to the senior center in south Jung-gu."))); return frame(parts); }
      parts.push(el("p", null, L("어르신: \"손주들한테 마 다니는 길 가르치려고. 마 한 마리가 판의 모든 칸을 한 번씩 밟는 번호표를 만들어 주게. 번호 몇 개는 내가 적어 놨어.\"", "Elder: \"I want to teach the grandkids how the horse moves. Make me a sheet where one horse steps on every square once, in order. I've written a few numbers in already.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🐴 장기판 받기", "🐴 Take the board"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🐴", color: "#92400e", t: L("마 길 번호표 만드는 중", "Making horse path sheets"), m: L(`판 ${S.cur.i + 1}/2`, `Board ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🐴", color: "#92400e", t: L("장기 교실 마 길 봉사", "Janggi class horse path volunteering"), m: L("수 10~13시, 중구 남쪽 경로당", "Wed 10:00-13:00, south Jung-gu senior center"), go: open, later: h() < 8 };
    });
    K.horsePath = { open, start, tap, check, reset, hint, cur, jumps, valid, solve, make, get state() { return S; } };
  });
})();
