/* campus-mirrorhouse.js: 🧛 나눔관(W7) 기숙사 축제 거울방 인형 놓기 알바. 목요일 19~22시, 주마다 한 번, 건물 카드.
   - 빈칸마다 유령, 흡혈귀, 좀비 인형 하나. 유령은 거울에 비친 뒤에만, 흡혈귀는 거울에 비치기 전에만, 좀비는 언제나 보인다(Undead).
   - 가장자리 구멍 숫자는 그 구멍에서 들여다본 시선(거울에서 꺾임)에 보이는 인형 수, 같은 칸을 두 번 지나면 두 번 센다. 종류별 개수도 주어진다.
   - 판 둘(5x5, 6x6). 거울을 무작위로 놓고 인형을 채운 뒤 답이 하나뿐인 판만.
   - 인형을 고르고 빈칸을 누르면 놓고, 같은 걸 다시 누르면 뺀다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 많이 틀린 구멍 시선의 인형을 다 맞춰 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 mirrorHouse {stars, friend, first, pay}
   API: KRPG.mirrorHouse = {open(), start(friend), pick(t), tap(p), check(), reset(), hint(), cur(), sight, clues, valid, solve, make, state}
   저장 "kaist.mirrorhouse.v1"  끄기 ?mirrorhouse=0, 시험 ?mirrorhouseany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]mirrorhouse=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.mirrorhouse.v1", ANY = /[?&]mirrorhouseany=1\b/.test(location.search), CODE = "W7";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 거울방(Undead): 칸은 거울(1 '/', 2 '\') 또는 인형(1 유령, 2 흡혈귀, 3 좀비). 가장자리 구멍마다 그 시선에 보이는 인형 수.
  // 유령은 거울에 비친 뒤에만, 흡혈귀는 거울에 비치기 전에만, 좀비는 언제나 보인다. 같은 칸을 두 번 지나면 두 번 센다.
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], SL = [1, 0, 3, 2], BS = [3, 2, 1, 0];
  // 구멍 순서: 위(왼→오), 오른쪽(위→아래), 아래(오→왼), 왼쪽(아래→위). 반환: [[칸, 비친 뒤?], ...]
  function sight(n, mir, k) {
    let x, y, d;
    if (k < n) { x = k; y = 0; d = 2; } else if (k < 2 * n) { x = n - 1; y = k - n; d = 3; } else if (k < 3 * n) { x = 3 * n - 1 - k; y = n - 1; d = 0; } else { x = 0; y = 4 * n - 1 - k; d = 1; }
    const o = []; let r = false;
    for (let g = 0; g < 4 * n * n && x >= 0 && y >= 0 && x < n && y < n; g++) {
      const p = y * n + x, m = mir[p];
      if (m === 1) { d = SL[d]; r = true; } else if (m === 2) { d = BS[d]; r = true; } else o.push([p, r]);
      x += DX[d]; y += DY[d];
    }
    return o;
  }
  const seen = (t, r) => t === 3 ? 1 : t === 2 ? (r ? 0 : 1) : t === 1 ? (r ? 1 : 0) : 0;
  function clues(n, mir, g) { const c = []; for (let k = 0; k < 4 * n; k++) c.push(sight(n, mir, k).reduce((a, [p, r]) => a + seen(g[p], r), 0)); return c; }
  function valid(P, g) {
    const n = P.n, cnt = [0, 0, 0, 0];
    for (let p = 0; p < n * n; p++) { if (P.mir[p]) continue; if (!(g[p] >= 1 && g[p] <= 3)) return false; cnt[g[p]]++; }
    if (cnt[1] !== P.tot[0] || cnt[2] !== P.tot[1] || cnt[3] !== P.tot[2]) return false;
    return clues(n, P.mir, g).every((v, k) => v === P.clue[k]);
  }
  function solve(P, lim = 2) {
    const n = P.n, N = n * n, S = [], cellPaths = Array.from({ length: N }, () => []);
    for (let k = 0; k < 4 * n; k++) { const s = sight(n, P.mir, k); S.push(s); s.forEach(([p, r]) => cellPaths[p].push([k, r])); }
    const cells = []; for (let p = 0; p < N; p++) if (!P.mir[p]) cells.push(p);
    // 지나는 길이 많은 칸부터
    cells.sort((a, b) => cellPaths[b].length - cellPaths[a].length);
    const sum = new Array(4 * n).fill(0), left = S.map(s => s.length), g = new Array(N).fill(0), have = [0, 0, 0, 0], want = [0, ...P.tot];
    let cnt = 0, first = null, steps = 0;
    const go = i => {
      if (cnt >= lim) return; if (++steps > 800000) { cnt = lim; return; }
      if (i === cells.length) { cnt++; if (!first) first = g.slice(); return; }
      const p = cells[i];
      for (let t = 1; t <= 3; t++) {
        if (have[t] >= want[t]) continue;
        let ok = true;
        for (const [k, r] of cellPaths[p]) { sum[k] += seen(t, r); left[k]--; }
        for (const [k] of cellPaths[p]) if (sum[k] > P.clue[k] || sum[k] + left[k] < P.clue[k]) { ok = false; break; }
        if (ok) { g[p] = t; have[t]++; go(i + 1); have[t]--; g[p] = 0; }
        for (const [k, r] of cellPaths[p]) { sum[k] -= seen(t, r); left[k]++; }
        if (cnt >= lim) return;
      }
    };
    go(0); return { cnt, first, steps };
  }
  function make(seed) {
    let s0 = mix("mh1" + seed); const R = q => { s0 = Math.imul(s0 ^ (s0 >>> 15), 2246822507) >>> 0; s0 = (s0 ^ (s0 >>> 13)) >>> 0; return s0 % q; };
    const one = (n, lo, hi) => {
      const N = n * n;
      for (let t = 0; t < 3000; t++) {
        const mir = [], g = new Array(N).fill(0);
        for (let p = 0; p < N; p++) mir.push(R(100) < 38 ? 1 + R(2) : 0);
        const free = mir.filter(m => !m).length; if (free < lo || free > hi) continue;
        for (let p = 0; p < N; p++) if (!mir[p]) g[p] = 1 + R(3);
        const tot = [1, 2, 3].map(k => g.filter(v => v === k).length); if (tot.some(v => !v)) continue;
        const P = { n, mir, tot, clue: clues(n, mir, g) };
        // 거울을 한 번도 안 거치는 칸만 있으면 유령과 흡혈귀가 안 갈림: 답이 하나인지 본다
        if (solve(P).cnt !== 1) continue;
        return { ...P, sol: g };
      }
      return null;
    };
    const p = one(5, 14, 17), q = one(6, 21, 25);
    return p && q ? [p, q] : null;
  }

  const IC = ["", "👻", "🧛", "🧟"], NMK = ["", "유령", "흡혈귀", "좀비"], NME = ["", "ghost", "vampire", "zombie"];
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => new Array(P.n * P.n).fill(0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0]), pick: 1, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(t) { const c = S.cur; t = +t; if (!c || !(t >= 1 && t <= 3)) return null; c.pick = t; save(); return t; }
    function tap(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n) || P.mir[p]) return null; c.g[p] = c.g[p] === c.pick ? 0 : c.pick; save(); return c.g[p]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.g.some(Boolean)) return { blank: true };
      if (!valid(P, c.g)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); c.pick = 1; save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("거울방 알바", "Mirror room shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "mirrorHouse");
      K.rpg?.addXP?.(20 + stars * 12, L("축제 거울방", "Festival mirror room"));
      K.emit("mirrorHouse", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    // 친구는 틀린 칸이 가장 많은 구멍 시선 하나의 인형을 다 맞춰 준다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let best = -1, bo = 0;
      for (let k = 0; k < 4 * P.n; k++) { const ps = new Set(sight(P.n, P.mir, k).map(([p]) => p)); let o = 0; ps.forEach(p => { if (c.g[p] !== P.sol[p]) o++; }); if (o > bo) { bo = o; best = k; } }
      if (best < 0) return null;
      sight(P.n, P.mir, best).forEach(([p]) => { c.g[p] = P.sol[p]; });
      c.hinted = c.i; save(); return { hole: best };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "mirrorhouse"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧛 나눔관 축제 거울방", "🧛 Nanum hall festival mirror room")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 5 ? 52 : 46, M = 26, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#1e1b4b;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      for (let p = 0; p < n * n; p++) {
        const X = M + (p % n) * Z, Y = M + ((p / n) | 0) * Z, m = P.mir[p], v = c.g[p];
        const g = add("g", { "data-sq": p, style: m ? "" : "cursor:pointer" }); if (!m) g.addEventListener("click", () => { tap(p); open(); });
        add("rect", { x: X + 1, y: Y + 1, width: Z - 2, height: Z - 2, rx: 3, fill: m ? "#312e81" : "#ede9fe" }, g);
        if (m === 1) add("line", { x1: X + 6, y1: Y + Z - 6, x2: X + Z - 6, y2: Y + 6, stroke: "#c7d2fe", "stroke-width": 4, "stroke-linecap": "round" }, g);
        else if (m === 2) add("line", { x1: X + 6, y1: Y + 6, x2: X + Z - 6, y2: Y + Z - 6, stroke: "#c7d2fe", "stroke-width": 4, "stroke-linecap": "round" }, g);
        else if (v) add("text", { x: X + Z / 2, y: Y + Z / 2 + 9, "text-anchor": "middle", "font-size": Z * 0.5 }, g).textContent = IC[v];
      }
      // 구멍 숫자: 다 채운 시선이면 맞으면 초록, 넘치면 빨강
      const now = clues(n, P.mir, c.g);
      for (let k = 0; k < 4 * n; k++) {
        const s = sight(n, P.mir, k), full = s.every(([p]) => c.g[p]);
        let x, y; if (k < n) { x = M + k * Z + Z / 2; y = M / 2 + 6; } else if (k < 2 * n) { x = W - M / 2; y = M + (k - n) * Z + Z / 2 + 6; } else if (k < 3 * n) { x = M + (3 * n - 1 - k) * Z + Z / 2; y = W - M / 2 + 6; } else { x = M / 2; y = M + (4 * n - 1 - k) * Z + Z / 2 + 6; }
        const v = P.clue[k], col = now[k] > v ? "#f87171" : full && now[k] === v ? "#4ade80" : "#e0e7ff";
        add("text", { x, y, "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: col, "pointer-events": "none" }).textContent = v;
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`불을 끄고 구멍마다 들여다보니 숫자대로 딱딱 보인다. 축제 준비위원: "거울에만 나오는 유령, 거울엔 안 나오는 흡혈귀, 완벽해요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `Lights off, every peephole shows exactly its number. Festival committee: "Ghosts only in mirrors, vampires never in them. Perfect." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 방은 통과. 다음 거울방으로.", "This room passes. On to the next.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`거울방 ${c.i + 1}/2. 빈칸마다 인형 하나. 👻 유령은 거울에 비친 뒤에만, 🧛 흡혈귀는 거울에 비치기 전에만, 🧟 좀비는 언제나 보여요. 가장자리 숫자는 그 구멍에서 시선이 거울에 꺾이며 지나는 동안 보이는 인형 수예요(같은 칸을 두 번 지나면 두 번). 인형 수: 👻 ${P.tot[0]}, 🧛 ${P.tot[1]}, 🧟 ${P.tot[2]}. 틀린 확인 ${c.miss}번.`, `Mirror room ${c.i + 1}/2. One prop per empty square. 👻 Ghosts show only after a mirror, 🧛 vampires only before one, 🧟 zombies always. Each edge number counts props seen along that peephole's line as it bounces off mirrors (a square passed twice counts twice). Props: 👻 ${P.tot[0]}, 🧛 ${P.tot[1]}, 🧟 ${P.tot[2]}. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const pr = el("div", "row");
        for (let t = 1; t <= 3; t++) { const b = btn((c.pick === t ? "✅" : "") + IC[t] + " " + L(NMK[t], NME[t]), () => { pick(t); open(); }); b.dataset.pick = t; pr.append(b); }
        parts.push(pr);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 불 끄고 들여다보기", "✅ Lights off, peek in"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 인형을 하나도 안 놓았어요.", "No props placed yet."); else if (z) note = L("구멍으로 들여다보니 어딘가 보이는 인형 수가 숫자와 다르다. 준비위원: \"시선이 거울에 처음 꺾이는 곳 앞뒤로 나눠서 세 봐요.\"", "Through the peepholes, some count is off. Committee: \"Split each line at its first mirror and count before and after.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 구멍 하나로 보이는 칸은 내가 다 놨어. "0인 구멍부터 봐. 거울 앞 칸은 흡혈귀가 못 오고, 거울 뒤 칸은 유령이 못 와."`, `${nm(c.friend)}: I filled every square one peephole sees. "Start with the 0s. No vampire before a mirror there, no ghost after one."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 19~22시, 나눔관 기숙사 축제 준비위원회에서 거울방 인형 놓을 사람을 구해요.", "Thursdays 19:00-22:00, the Nanum hall dorm festival committee hires help setting props in the mirror room."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 거울방은 다 꾸몄어요. 복도 끝에서 비명 반, 웃음 반이 들린다.", "This week's mirror rooms are set. Half screams, half laughter down the hall."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("거울방 준비는 19~22시예요.", "Mirror room prep runs 19:00-22:00."))); return frame(parts); }
      parts.push(el("p", null, L("준비위원: \"구멍마다 몇 개가 보여야 하는지는 정해 놨는데 인형 자리를 못 정했어요. 유령 인형은 야광이라 거울 조명에서만 보이고, 흡혈귀는 원래 거울에 안 비치잖아요.\"", "Committee member: \"We set how many props each peephole should show but not where they go. The ghost props glow only under the mirror lights, and vampires, well, don't show in mirrors.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🧛 인형 상자 받기", "🧛 Take the prop box"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#mirrorhouse-card")?.remove();
      const box = el("div", "fact"); box.id = "mirrorhouse-card";
      const b = btn(L("🧛 거울방 알바", "🧛 Mirror room shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧛", color: "#4338ca", t: L("거울방 인형 놓는 중", "Setting mirror room props"), m: L(`거울방 ${S.cur.i + 1}/2`, `Room ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 22) return null;
      return { ic: "🧛", color: "#4338ca", t: L("거울방 알바", "Mirror room shift"), m: L("목 19~22시, 나눔관(W7)", "Thu 19:00-22:00, W7"), go: open, later: h() < 17 };
    });
    K.mirrorHouse = { open, start, pick, tap, check, reset, hint, cur, sight, clues, valid, solve, make, get state() { return S; } };
  });
})();
