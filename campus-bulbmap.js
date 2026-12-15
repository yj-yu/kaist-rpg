/* campus-bulbmap.js: 🧅 세종관(E8) 앞 화단 튤립 구근 지도 알바. 금요일 14~17시, 주마다 한 번, 건물 카드.
   - 작년에 묻은 구근 자리를 찾는다. 흰 팻말 숫자는 둘레 여덟 칸의 구근 수, 구근 전체 개수도 알려 준다(지뢰 찾기 추리판).
   - 판 둘(6x6 구근 8개, 7x7 구근 11개). 답이 하나가 될 때까지 팻말을 더하고 필요 없는 팻말은 다시 뺀다. 팻말이 너무 적은 판은 버린다.
   - 칸을 누르면 구근, 빈 흙, 지움. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 팻말 하나 둘레를 바로잡아 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 bulbMap {stars, friend, first, pay}
   API: KRPG.bulbMap = {open(), start(friend), tap(p), check(), reset(), hint(), cur(), ring, valid, solve, make, state}
   저장 "kaist.bulbmap.v1"  끄기 ?bulbmap=0, 시험 ?bulbmapany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bulbmap=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.bulbmap.v1", ANY = /[?&]bulbmapany=1\b/.test(location.search), CODE = "E8";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 둘레 여덟 칸
  const ring = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + 1; a++) if ((a !== x || b !== y) && a >= 0 && b >= 0 && a < n && b < n) o.push(b * n + a); return o; };
  // P = {n, clue(숫자 또는 -1), total}. g[p] = 1 구근
  function valid(P, g) {
    const n = P.n; let t = 0;
    for (let p = 0; p < n * n; p++) { if (g[p] === 1) { if (P.clue[p] >= 0) return false; t++; } else if (P.clue[p] >= 0 && ring(n, p).filter(q => g[q] === 1).length !== P.clue[p]) return false; }
    return t === P.total;
  }
  function solve(P, lim = 2) {
    const n = P.n, N = n * n, g = new Array(N).fill(-1); let cnt = 0, first = null, steps = 0, t = 0;
    for (let p = 0; p < N; p++) if (P.clue[p] >= 0) g[p] = 0;
    const free = []; for (let p = 0; p < N; p++) if (g[p] < 0) free.push(p);
    const R = Array.from({ length: N }, (_, p) => P.clue[p] >= 0 ? ring(n, p) : null);
    const ok = p => { let a = 0, u = 0; for (const q of R[p]) { if (g[q] === 1) a++; else if (g[q] < 0) u++; } return a <= P.clue[p] && a + u >= P.clue[p]; };
    const near = Array.from({ length: N }, (_, p) => ring(n, p).filter(q => P.clue[q] >= 0));
    const go = i => {
      if (cnt >= lim) return; if (++steps > 300000) { cnt = lim; return; }
      if (t > P.total || t + (free.length - i) < P.total) return;
      if (i === free.length) { if (t === P.total) { cnt++; if (!first) first = g.map(v => v === 1 ? 1 : 0); } return; }
      const p = free[i];
      for (const v of [0, 1]) { g[p] = v; t += v; if (near[p].every(ok)) go(i + 1); t -= v; }
      g[p] = -1;
    };
    go(0); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("bm1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const one = (n, k) => {
      const N = n * n;
      for (let t = 0; t < 200; t++) {
        const g = new Array(N).fill(0); sh([...Array(N).keys()]).slice(0, k).forEach(p => g[p] = 1);
        const P = { n, clue: new Array(N).fill(-1), total: k };
        const emp = sh([...Array(N).keys()].filter(p => !g[p]));
        let r = solve(P);
        for (const p of emp) { if (r.cnt === 1) break; P.clue[p] = ring(n, p).filter(q => g[q]).length; r = solve(P); }
        if (r.cnt !== 1) continue;
        for (const p of sh(emp.slice())) { if (P.clue[p] < 0) continue; const c = P.clue[p]; P.clue[p] = -1; if (solve(P).cnt !== 1) P.clue[p] = c; }
        // 숫자가 너무 적거나 구근이 숫자 없이 홀로 떨어진 판은 버림(추리할 거리가 있어야)
        if (P.clue.filter(c => c >= 0).length < n + 2) continue;
        return { ...P, sol: g };
      }
      return null;
    };
    const p = one(6, 8), q = one(7, 11);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    // 칸 값: 0 모름, 1 구근 표시, 2 빈 흙 표시
    const fresh = P => new Array(P.n * P.n).fill(0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, g: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n * P.n) || P.clue[p] >= 0) return null; c.g[p] = (c.g[p] + 1) % 3; save(); return c.g[p]; }
    const asG = g => g.map(v => v === 1 ? 1 : 0);
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!c.g.some(v => v === 1)) return { blank: true };
      if (!valid(P, asG(c.g))) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("구근 지도 알바", "Bulb map shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "bulbMap");
      K.rpg?.addXP?.(20 + stars * 12, L("튤립 구근 찾기", "Tulip bulb search"));
      K.emit("bulbMap", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    // 친구는 가장 많이 틀린 팻말 하나 둘레를 바로잡아 준다
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let best = -1, bo = -1;
      for (let p = 0; p < P.n * P.n; p++) { if (P.clue[p] < 0) continue; let o = 0; for (const q of ring(P.n, p)) if (P.clue[q] < 0 && (c.g[q] === 1) !== !!P.sol[q]) o++; if (o > bo) { bo = o; best = p; } }
      if (best < 0) return null;
      for (const q of ring(P.n, best)) if (P.clue[q] < 0) c.g[q] = P.sol[q] ? 1 : 2;
      c.hinted = c.i; save(); return { cell: best };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bulbmap"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧅 세종관 화단 구근 지도", "🧅 Sejong hall bulb map")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 6 ? 50 : 44, M = 6, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#3f2a1d;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      const G = asG(c.g);
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, v = c.g[p], X = M + x * Z, Y = M + y * Z;
        if (P.clue[p] >= 0) {
          add("rect", { x: X + 2, y: Y + 2, width: Z - 4, height: Z - 4, rx: 4, fill: "#e7e5e4" });
          const k = ring(n, p).filter(q => G[q]).length;
          add("text", { x: X + Z / 2, y: Y + Z / 2 + 7, "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: k === P.clue[p] ? "#15803d" : k > P.clue[p] ? "#b91c1c" : "#44403c" }).textContent = P.clue[p];
          continue;
        }
        const g = add("g", { "data-sq": p, style: "cursor:pointer" }); g.addEventListener("click", () => { tap(p); open(); });
        add("rect", { x: X + 2, y: Y + 2, width: Z - 4, height: Z - 4, rx: 4, fill: v === 2 ? "#57534e" : "#78543a" }, g);
        if (v === 1) { add("circle", { cx: X + Z / 2, cy: Y + Z / 2 + 3, r: Z * 0.22, fill: "#fbbf24", stroke: "#92400e", "stroke-width": 2 }, g); add("path", { d: `M${X + Z / 2} ${Y + Z / 2 - Z * 0.19}l0 ${-Z * 0.14}`, stroke: "#4d7c0f", "stroke-width": 3, "stroke-linecap": "round" }, g); }
        else if (v === 2) add("circle", { cx: X + Z / 2, cy: Y + Z / 2, r: 3, fill: "#d6d3d1" }, g);
      }
      return sv;
    }
    const doneMsg = z => z.end ? L(`표시한 자리를 피해 새 구근을 심자 정원사가 지도와 맞춰 본다. "하나도 안 다쳤네요. 봄에 여기 줄지어 필 거예요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `Planting the new bulbs around your marks, the gardener checks against the map. "Not one damaged. They'll bloom in rows here come spring." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 화단은 통과. 더 넓은 화단으로.", "This bed passes. On to the wider one.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], k = c.g.filter(v => v === 1).length;
        parts.push(el("p", "letter", L(`화단 ${c.i + 1}/2. 작년에 묻은 튤립 구근 ${P.total}개가 어디 있는지 찾아요. 흰 팻말 숫자는 팻말 둘레 여덟 칸에 묻힌 구근 수예요. 팻말 자리엔 구근이 없어요. 한 번 누르면 구근, 두 번 누르면 빈 흙, 세 번이면 지워요. 표시한 구근 ${k}개, 틀린 확인 ${c.miss}번.`, `Bed ${c.i + 1}/2. Find where last year's ${P.total} tulip bulbs are buried. Each white marker counts the bulbs in its eight surrounding squares. No bulbs under markers. Tap once for a bulb, twice for bare soil, three times to clear. Bulbs marked: ${k}. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 지도 넘기기", "✅ Hand in the map"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 구근을 하나도 표시 안 했어요.", "No bulbs marked yet."); else if (z) note = L("정원사가 살짝 파 보니 어딘가 구근 자리가 다르다. \"팻말 둘레를 다시 세 봐요. 전체 개수도요.\"", "The gardener digs a little and finds a bulb out of place. \"Count around the markers again, and the total too.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 팻말 하나 둘레는 내가 확인해 놨어. "0 둘레는 다 빈 흙이고, 숫자와 남은 칸 수가 같으면 다 구근이야."`, `${nm(c.friend)}: I checked around one marker. "Everything around a 0 is bare soil, and if a number equals its unknown squares, they're all bulbs."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 14~17시, 세종관 앞 화단에서 묻힌 튤립 구근 지도를 그릴 알바를 구해요.", "Fridays 14:00-17:00, the Sejong hall flower bed hires help mapping buried tulip bulbs."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 화단 지도는 다 그렸어요. 새 구근이 가지런히 묻혔다.", "This week's bed maps are done. New bulbs are tucked in neat rows."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("화단 작업은 14~17시예요.", "Bed work runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("정원사: \"작년에 묻은 구근이 어디 있는지 기록을 잃어버렸어요. 그래도 팻말마다 둘레에 몇 개 묻었는지는 적어 뒀거든요. 새 구근 심다 옛 구근을 찍으면 안 되니 자리를 찾아 주세요.\"", "Gardener: \"We lost the record of where last year's bulbs went. Each marker still notes how many are buried around it, though. Find them so we don't spear the old ones planting new ones.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🧅 화단 기록 받기", "🧅 Take the bed notes"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#bulbmap-card")?.remove();
      const box = el("div", "fact"); box.id = "bulbmap-card";
      const b = btn(L("🧅 구근 지도 알바", "🧅 Bulb map shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧅", color: "#78543a", t: L("구근 자리 찾는 중", "Mapping bulbs"), m: L(`화단 ${S.cur.i + 1}/2`, `Bed ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🧅", color: "#78543a", t: L("구근 지도 알바", "Bulb map shift"), m: L("금 14~17시, 세종관(E8)", "Fri 14:00-17:00, E8"), go: open, later: h() < 12 };
    });
    K.bulbMap = { open, start, tap, check, reset, hint, cur, ring, valid, solve, make, get state() { return S; } };
  });
})();
