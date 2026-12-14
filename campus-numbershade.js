/* campus-numbershade.js: ⬛ 기초과학동(E6-6) 수학 주간 퍼즐 엽서 검수 알바. 금요일 14~17시, 주마다 한 번, 건물 카드.
   - 숫자판에서 칸 몇 개를 칠한다(히토리). 안 칠한 칸에는 가로, 세로 줄마다 같은 숫자가 남지 않아야 하고,
     칠한 칸끼리는 위아래 양옆으로 맞닿지 않고, 안 칠한 칸은 모두 한 덩어리로 이어져야 한다. 같은 숫자가 겹친 칸만 칠할 수 있다.
   - 답이 하나뿐인 판만 낸다(라틴 방진에서 칠할 칸을 골라 겹치는 숫자를 넣고, 풀이기로 답이 하나인지 셈).
   - 판 둘(5x5, 6x6). 칸을 누르면 칠하기, 동그라미(안 칠함 표시), 비움 차례. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 잘못 칠한 칸 하나를 지우거나 칠할 칸 하나를 칠해 준다. 수고비 12000 + 별마다 3000.
   이벤트 numberShade {stars, friend, first, pay}
   API: KRPG.numberShade = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), solve, verdict, make, state}
   저장 "kaist.numbershade.v1"  끄기 ?numbershade=0, 시험 ?numbershadeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]numbershade=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.numbershade.v1", ANY = /[?&]numbershadeany=1\b/.test(location.search), CODE = "E6-6";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  const linked = (n, sh) => { const st = sh.findIndex(x => !x); if (st < 0) return false; const seen = new Set([st]), q = [st]; while (q.length) { const v = q.pop(), x = v % n, y = (v / n) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, w = Y * n + X; if (X >= 0 && Y >= 0 && X < n && Y < n && !sh[w] && !seen.has(w)) { seen.add(w); q.push(w); } } } return seen.size === sh.filter(x => !x).length; };
  // 겹친 칸(줄이나 칸에 같은 숫자가 또 있는 칸)
  const dupCells = (n, a) => a.map((v, i) => { const x = i % n, y = (i / n) | 0; for (let k = 0; k < n; k++) { if (k !== x && a[y * n + k] === v) return true; if (k !== y && a[k * n + x] === v) return true; } return false; });
  // 풀이 수(최대 cap): a 숫자판
  function solve(n, a, cap = 2) {
    const can = dupCells(n, a), sh = Array(n * n).fill(0); let found = 0, sol = null;
    const go = i => {
      if (found >= cap) return;
      if (i === n * n) { if (linked(n, sh)) { found++; if (!sol) sol = sh.slice(); } return; }
      const x = i % n, y = (i / n) | 0;
      // 안 칠함: 같은 줄 앞쪽, 같은 칸 위쪽 안 칠한 칸에 같은 숫자 없어야
      let ok = true; for (let k = 0; k < x && ok; k++) if (!sh[y * n + k] && a[y * n + k] === a[i]) ok = false; for (let k = 0; k < y && ok; k++) if (!sh[k * n + x] && a[k * n + x] === a[i]) ok = false;
      if (ok) { sh[i] = 0; go(i + 1); }
      if (can[i] && !(x > 0 && sh[i - 1]) && !(y > 0 && sh[i - n])) {
        // 칠함: 이미 위 칸이 갇히지 않게(위 칸이 안 칠해졌고 그 위 칸 주변이 다 막히는 경우는 끝에서 연결로 거름)
        sh[i] = 1; go(i + 1); sh[i] = 0;
      }
    };
    go(0); return { n: found, sol };
  }
  function verdict(n, a, g) {
    const sh = g.map(v => v === 1 ? 1 : 0);
    for (let i = 0; i < n * n; i++) { if (!sh[i]) continue; const x = i % n, y = (i / n) | 0; if ((x < n - 1 && sh[i + 1]) || (y < n - 1 && sh[i + n])) return { ok: false, touch: true }; }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; if (sh[i]) continue; for (let k = x + 1; k < n; k++) if (!sh[y * n + k] && a[y * n + k] === a[i]) return { ok: false, row: y, v: a[i] }; for (let k = y + 1; k < n; k++) if (!sh[k * n + x] && a[k * n + x] === a[i]) return { ok: false, col: x, v: a[i] }; }
    if (!linked(n, sh)) return { ok: false, cut: true };
    return { ok: true };
  }
  function make(seed) {
    let v = mix("ns" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const one = n => {
      for (let t = 0; t < 400; t++) {
        const rp = shuf([...Array(n).keys()]), cp = shuf([...Array(n).keys()]), vp = shuf([...Array(n).keys()].map(x => x + 1));
        const a = Array.from({ length: n * n }, (_, i) => vp[(rp[(i / n) | 0] + cp[i % n]) % n]);
        const sh = Array(n * n).fill(0), want = Math.round(n * n * 0.28);
        for (const i of shuf([...Array(n * n).keys()])) {
          if (sh.filter(Boolean).length >= want) break;
          const x = i % n, y = (i / n) | 0;
          if ((x > 0 && sh[i - 1]) || (x < n - 1 && sh[i + 1]) || (y > 0 && sh[i - n]) || (y < n - 1 && sh[i + n])) continue;
          sh[i] = 1; if (!linked(n, sh)) sh[i] = 0;
        }
        // 칠한 칸 숫자를 같은 줄이나 칸의 안 칠한 숫자로 바꿈
        for (let i = 0; i < n * n; i++) {
          if (!sh[i]) continue; const x = i % n, y = (i / n) | 0, pool = [];
          for (let k = 0; k < n; k++) { if (!sh[y * n + k]) pool.push(a[y * n + k]); if (!sh[k * n + x]) pool.push(a[k * n + x]); }
          a[i] = pool[R(pool.length)];
        }
        if (!verdict(n, a, sh.map(x => x ? 1 : 0)).ok) continue;
        const r = solve(n, a); if (r.n !== 1) continue;
        return { n, a, sol: r.sol };
      }
      return null;
    };
    const p = one(5), q = one(6);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.g = Array(c.ps[c.i].n ** 2).fill(0); };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 0 비움, 1 칠함, 2 동그라미
    function tap(x) { const c = S.cur; x = +x; if (!c || !(x >= 0 && x < c.g.length)) return null; c.g[x] = (c.g[x] + 1) % 3; save(); return c.g[x]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], v = verdict(P.n, P.a, c.g);
      if (!v.ok) { c.miss++; save(); return { ...v, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("수학 주간 퍼즐 검수 알바", "Math week puzzle checking shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "numberShade");
      K.rpg?.addXP?.(20 + stars * 12, L("숫자판 칠하기 검수", "Number shading check"));
      K.emit("numberShade", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let x = c.g.findIndex((v, k) => v === 1 && !P.sol[k]); const fix = x >= 0;
      if (fix) c.g[x] = 2; else { x = P.sol.findIndex((v, k) => v && c.g[k] !== 1); if (x < 0) return null; c.g[x] = 1; }
      c.hinted = c.i; save(); return { x, fix };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "numbershade"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("⬛ 숫자판 칠하기", "⬛ Number shading")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`엽서 두 장 검수 끝. 학과 조교가 "답이 하나뿐인 거 확인됐으니 인쇄 넘길게" 한다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `Both postcards checked. The department TA says, "Unique answers confirmed, sending them to print." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 엽서는 맞아요. 다음 엽서.", "This postcard checks out. Next one.");
    const why = z => z.touch ? L("칠한 칸끼리 맞닿아 있어요.", "Two shaded cells touch.") : z.row != null ? L(`가로 ${z.row + 1}번째 줄에 ${z.v}${"013678".includes(String(z.v)) ? "이" : "가"} 둘 남았어요.`, `Row ${z.row + 1} still has two ${z.v}s.`) : z.col != null ? L(`세로 ${z.col + 1}번째 줄에 ${z.v}${"013678".includes(String(z.v)) ? "이" : "가"} 둘 남았어요.`, `Column ${z.col + 1} still has two ${z.v}s.`) : L("안 칠한 칸이 둘로 끊겼어요.", "The unshaded cells are split apart.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.n;
        parts.push(el("p", "letter", L(`엽서 ${c.i + 1}/2. 칸을 칠해서 가로, 세로 줄마다 같은 숫자가 하나만 남게 해요. 칠한 칸끼리는 맞닿으면 안 되고, 안 칠한 칸은 모두 이어져야 해요. 칸을 누르면 칠하기, 동그라미, 비움 차례. 틀린 점검 ${c.miss}번.`, `Postcard ${c.i + 1}/2. Shade cells so no number repeats in any row or column. Shaded cells can't touch, and unshaded cells must stay connected. Tap: shade, circle, clear. Wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${n},1fr);gap:3px;max-width:${n * 48}px;margin:6px auto`;
        for (let x = 0; x < n * n; x++) {
          const s = c.g[x], k = el("button", null, String(P.a[x])); k.type = "button"; k.dataset.cell = x;
          k.style.cssText = `aspect-ratio:1;padding:0;font-size:18px;font-weight:800;border-radius:${s === 2 ? "50%" : "6px"};border:${s === 2 ? "3px solid #38bdf8" : "1px solid #475569"};color:${s === 1 ? "#475569" : "#0f172a"};background:${s === 1 ? "#0f172a" : "#f1f5f9"}`;
          k.onclick = () => { tap(x); open(); };
          g.append(k);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 지우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 칸 하나를 ${z.fix ? "지웠어요" : "칠했어요"}. "칠한 칸 옆은 다 동그라미야. 그것만 따라가도 반은 풀려."`, `${nm(c.friend)} ${z.fix ? "unshades" : "shades"} one cell. "Every neighbor of a shaded cell gets a circle. Follow that and half of it solves itself."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 14~17시, 기초과학동에서 수학 주간 퍼즐 엽서를 미리 풀어 볼 검수 알바를 찾아요.", "Fridays 14:00-17:00, the Basic Science building needs someone to test-solve math week puzzle postcards."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 엽서는 다 검수했어요. 인쇄소로 넘어갔다.", "This week's postcards are checked. They're off to the printer."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("퍼즐 검수는 14~17시예요.", "Puzzle checking runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("학과 조교: \"수학 주간에 나눠 줄 엽서 퍼즐이야. 겹친 숫자를 칠해서 줄마다 한 번씩만 남기면 돼. 칠한 칸끼리 붙으면 안 되고 나머지는 다 이어져야 해. 직접 풀어서 답이 맞는지 봐 줘.\"", "Department TA: \"Postcard puzzles for math week. Shade repeated numbers so each appears once per line. Shaded cells can't touch, and the rest must stay connected. Solve them yourself to check.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("⬛ 엽서 받기", "⬛ Take the postcards"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#numbershade-card")?.remove();
      const box = el("div", "fact"); box.id = "numbershade-card";
      const b = btn(L("⬛ 수학 주간 퍼즐 검수 알바", "⬛ Math week puzzle checking"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "⬛", color: "#94a3b8", t: L("숫자판 칠하는 중", "Shading numbers"), m: L(`엽서 ${S.cur.i + 1}/2`, `Postcard ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "⬛", color: "#94a3b8", t: L("수학 주간 퍼즐 검수 알바", "Math week puzzle checking"), m: L("금 14~17시, 기초과학동(E6-6)", "Fri 14:00-17:00, E6-6"), go: open, later: h() < 12 };
    });
    K.numberShade = { open, start, tap, check, reset, hint, cur, solve, verdict, make, get state() { return S; } };
  });
})();
