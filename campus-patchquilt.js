/* campus-patchquilt.js: 🔶 대덕 송촌 복지관 조각보 교실 천 고르기 봉사. 화요일 10~13시, 주마다 한 번, 대덕 송촌 동네 300m 안.
   - 조각보 밑그림의 조각마다 천 하나. 맞닿은 조각은 다른 천, 천 색은 꼭 필요한 수만큼만 있다(지도 색칠, 최소 색 수).
   - 판 둘(6x6 조각 열둘에 천 셋, 7x7 조각 열여섯에 천 넷). 씨앗에서 고르게 번진 조각들 가운데, 조각 번호 순서로 되는 대로 칠하면 천이 모자라는 판만.
   - 천을 고르고 조각을 누르면 칠하고, 같은 천을 다시 누르면 지운다. 같은 천이 맞닿으면 경계가 빨갛게 보인다. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 지금 칠한 것과 가장 잘 맞는 답에 맞춰 조각 셋을 칠해 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 patchQuilt {stars, friend, first}
   API: KRPG.patchQuilt = {open(), start(friend), pick(v), tap(p), check(), reset(), hint(), cur(), adjOf, chroma, greedy, valid, make, state}
   저장 "kaist.patchquilt.v1"  끄기 ?patchquilt=0, 시험 ?patchquiltany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]patchquilt=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.patchquilt.v1", ANY = /[?&]patchquiltany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 조각보: 구역마다 천 하나, 맞닿은 구역은 다른 천. 천 색은 꼭 필요한 만큼만(최소 색 수).
  // 구역 만들기: 씨앗 k개에서 고르게 번짐(모두 이어진 구역)
  function regions(n, k, R) {
    const N = n * n, reg = new Array(N).fill(-1), seeds = [];
    while (seeds.length < k) { const p = R(N); if (!seeds.includes(p)) seeds.push(p); }
    seeds.forEach((p, i) => reg[p] = i);
    const size = new Array(k).fill(1);
    for (let g = 0; g < N * 4 && reg.includes(-1); g++) {
      // 가장 작은 구역부터 한 칸씩 넓힌다
      const order = [...Array(k).keys()].sort((a, b) => size[a] - size[b] || R(3) - 1);
      for (const r of order) {
        const fr = []; for (let p = 0; p < N; p++) if (reg[p] === r) for (const q of nb(n, p)) if (reg[q] < 0) fr.push(q);
        if (fr.length) { const q = fr[R(fr.length)]; reg[q] = r; size[r]++; break; }
      }
    }
    if (reg.includes(-1)) return null;
    // 번호를 읽는 순서(첫 칸 위치)로 다시 매김
    const map = new Map(); reg.forEach(r => { if (!map.has(r)) map.set(r, map.size); });
    return reg.map(r => map.get(r));
  }
  const nb = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  function adjOf(n, reg) { const k = Math.max(...reg) + 1, A = Array.from({ length: k }, () => new Set()); for (let p = 0; p < n * n; p++) for (const q of nb(n, p)) if (reg[p] !== reg[q]) A[reg[p]].add(reg[q]); return A.map(s => [...s].sort((a, b) => a - b)); }
  // c색으로 칠할 수 있으면 칠한 배열, 아니면 null
  function colorWith(A, c) {
    const k = A.length, col = new Array(k).fill(-1), order = [...Array(k).keys()].sort((a, b) => A[b].length - A[a].length);
    const go = i => { if (i === k) return true; const r = order[i]; let maxUsed = Math.max(-1, ...col); for (let v = 0; v < c && v <= maxUsed + 1; v++) { if (A[r].some(q => col[q] === v)) continue; col[r] = v; if (go(i + 1)) return true; col[r] = -1; } return false; };
    return go(0) ? col : null;
  }
  function chroma(A) { for (let c = 1; c <= 6; c++) { const s = colorWith(A, c); if (s) return { c, sol: s }; } return null; }
  // 쉬운 길: 구역 번호 순서대로 쓸 수 있는 가장 앞 색
  function greedy(A) { const col = []; A.forEach((nbs, r) => { let v = 0; while (nbs.some(q => q < r && col[q] === v)) v++; col[r] = v; }); return Math.max(...col) + 1; }
  function valid(P, col) { const A = adjOf(P.n, P.reg); return A.every((nbs, r) => col[r] >= 0 && col[r] < P.c && nbs.every(q => col[q] !== col[r])); }
  function make(seed) {
    let s0 = mix("pq1" + seed); const R = q => { s0 = Math.imul(s0 ^ (s0 >>> 15), 2246822507) >>> 0; s0 = (s0 ^ (s0 >>> 13)) >>> 0; return s0 % q; };
    const one = (n, k, want) => {
      for (let t = 0; t < 3000; t++) {
        const reg = regions(n, k, R); if (!reg) continue;
        const A = adjOf(n, reg), ch = chroma(A); if (!ch || ch.c !== want) continue;
        if (greedy(A) <= ch.c) continue;
        return { n, reg, k, c: ch.c, sol: ch.sol };
      }
      return null;
    };
    const p = one(6, 12, 3), q = one(7, 16, 4);
    return p && q ? [p, q] : null;
  }

  // 전통 물들임 색: 쪽빛, 연지, 치자, 쑥
  const FAB = ["#1d4ed8", "#db2777", "#eab308", "#65a30d"], FNK = ["쪽빛", "연지", "치자", "쑥색"], FNE = ["indigo", "safflower", "gardenia", "mugwort"];
  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => new Array(P.k).fill(-1);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, col: fresh(ps[0]), pick: 0, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(v) { const c = S.cur; v = +v; if (!c || !(v >= 0 && v < c.ps[c.i].c)) return null; c.pick = v; save(); return v; }
    // 칸을 누르면 그 칸의 조각을 칠함
    function tap(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n)) return null; const r = P.reg[p]; c.col[r] = c.col[r] === c.pick ? -1 : c.pick; save(); return c.col[r]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.col.some(v => v >= 0)) return { blank: true };
      if (!valid(P, c.col)) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.col = fresh(c.ps[c.i]); c.pick = 0; save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "patchQuilt");
      K.rpg?.addXP?.(25 + stars * 12, L("조각보 교실 봉사", "Patchwork class volunteering"));
      K.emit("patchQuilt", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.col = fresh(c.ps[c.i]); save(); return true; }
    // 친구: 답의 색을 지금 칠한 것과 가장 많이 겹치게 바꿔 끼운 뒤, 다른 조각 셋을 칠해 준다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const perms = []; const pm = (a, rest) => { if (!rest.length) { perms.push(a); return; } rest.forEach((x, i) => pm([...a, x], rest.filter((_, j) => j !== i))); }; pm([], [...Array(P.c).keys()]);
      let best = perms[0], bs = -1; for (const pr of perms) { const s = P.sol.filter((v, r) => c.col[r] === pr[v]).length; if (s > bs) { bs = s; best = pr; } }
      const ws = [...Array(P.k).keys()].filter(r => c.col[r] !== best[P.sol[r]]).slice(0, 3); if (!ws.length) return null;
      ws.forEach(r => c.col[r] = best[P.sol[r]]);
      c.hinted = c.i; save(); return { regs: ws };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "patchquilt"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔶 송촌 복지관 조각보", "🔶 Songchon patchwork class")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 6 ? 50 : 44, M = 6, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#fdf6e3;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      for (let p = 0; p < n * n; p++) {
        const X = M + (p % n) * Z, Y = M + ((p / n) | 0) * Z, v = c.col[P.reg[p]];
        const g = add("g", { "data-sq": p, style: "cursor:pointer" }); g.addEventListener("click", () => { tap(p); open(); });
        add("rect", { x: X, y: Y, width: Z, height: Z, fill: v >= 0 ? FAB[v] : "#fffbeb", opacity: v >= 0 ? 0.85 : 1 }, g);
      }
      // 조각 경계(바느질 선): 같은 천이 맞닿으면 빨강
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, X = M + x * Z, Y = M + y * Z;
        const line = (q, x1, y1, x2, y2) => { if (P.reg[q] === P.reg[p]) return; const a = c.col[P.reg[p]], b = c.col[P.reg[q]], bad = a >= 0 && a === b; add("line", { x1, y1, x2, y2, stroke: bad ? "#dc2626" : "#57534e", "stroke-width": bad ? 4 : 2.5, "stroke-dasharray": bad ? "" : "5 3", "pointer-events": "none" }); };
        if (x < n - 1) line(p + 1, X + Z, Y, X + Z, Y + Z);
        if (y < n - 1) line(p + n, X, Y + Z, X + Z, Y + Z);
      }
      add("rect", { x: M, y: M, width: Z * n, height: Z * n, fill: "none", stroke: "#57534e", "stroke-width": 3, "pointer-events": "none" });
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 조각까지 천을 고르자 맞닿은 조각마다 색이 달라 바느질 선이 또렷하다. 어르신: "천 몇 가지로도 이렇게 고와지네." 별 ${z.end.stars}개, 봉사 2시간.`, `With the last patch chosen, no two touching patches share a color and every seam stands out. Elder: "So pretty with just a few fabrics." ${z.end.stars} stars, 2 volunteer hours.`) : L("이 조각보는 통과. 다음 밑그림으로.", "This quilt passes. On to the next pattern.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`조각보 ${c.i + 1}/2. 점선으로 나뉜 조각마다 천 하나를 골라요. 맞닿은 조각은 다른 천이어야 하고, 천은 ${P.c}가지뿐이에요. 같은 천이 맞닿으면 경계가 빨갛게 보여요. 천을 고르고 조각을 누르면 칠하고, 같은 천으로 다시 누르면 지워요. 틀린 확인 ${c.miss}번.`, `Quilt ${c.i + 1}/2. Pick one fabric for each patch inside the dashed seams. Touching patches need different fabrics, and there are only ${P.c}. Seams turn red where the same fabric touches. Pick a fabric and tap a patch to fill it; tap again with the same fabric to clear. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const pr = el("div", "row");
        for (let v = 0; v < P.c; v++) { const b = btn((c.pick === v ? "✅" : "") + L(FNK[v], FNE[v]), () => { pick(v); open(); }); b.dataset.pick = v; b.style.background = FAB[v]; pr.append(b); }
        parts.push(pr);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 펼쳐 보기", "✅ Lay it out"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 천을 하나도 안 골랐어요.", "No fabric chosen yet."); else if (z) note = L("펼쳐 보니 빈 조각이 있거나 같은 천이 맞닿아 있다. 어르신: \"이웃이 많은 조각부터 정해 봐요.\"", "Laid out, a patch is empty or two touching patches match. Elder: \"Settle the patches with the most neighbors first.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 조각 셋은 내가 골랐어. "위에서부터 아무 천이나 대면 끝에서 꼭 한 가지가 모자라. 서로 다 맞닿은 조각 묶음부터 정해."`, `${nm(c.friend)}: I picked three patches. "Filling from the top with whatever fits always runs one fabric short. Start with groups that all touch each other."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 10~13시, 대덕 송촌 복지관 조각보 교실에서 천 고르기를 도울 봉사자를 찾아요.", "Tuesdays 10:00-13:00, the Songchon welfare center patchwork class needs volunteers to help choose fabrics."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 조각보는 다 골랐어요. 교실에서 바느질 소리가 이어진다.", "This week's quilts are planned. Needles keep clicking in the classroom."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("조각보 교실은 10~13시예요.", "Class runs 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대덕 송촌 복지관 쪽으로 가요.", "Head to the Songchon welfare center."))); return frame(parts); }
      parts.push(el("p", null, L("어르신: \"맞닿은 조각이 같은 색이면 바느질 선이 묻혀서 안 예뻐. 그런데 물들인 천이 몇 가지 없네. 이걸로 다 되게 골라 줄래요?\"", "Elder: \"If touching patches match, the seams disappear and it loses its charm. But we only have a few dyed fabrics. Can you make them stretch?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🔶 밑그림 받기", "🔶 Take the pattern"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔶", color: "#b45309", t: L("조각보 천 고르는 중", "Choosing quilt fabrics"), m: L(`조각보 ${S.cur.i + 1}/2`, `Quilt ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🔶", color: "#b45309", t: L("조각보 교실 봉사", "Patchwork class volunteering"), m: L("화 10~13시, 송촌 복지관", "Tue 10:00-13:00, Songchon center"), go: open, later: h() < 8 };
    });
    K.patchQuilt = { open, start, pick, tap, check, reset, hint, cur, adjOf, chroma, greedy, valid, make, get state() { return S; } };
  });
})();
