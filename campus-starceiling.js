/* campus-starceiling.js: ⭐ 메타융합관2(N29) 로비 천장 별 조명 달기 알바. 화요일 10~13시, 주마다 한 번, 건물 카드.
   - 8x8 천장. 가로줄, 세로줄, 색 구역마다 별 조명 둘, 조명끼리 대각선으로도 안 닿음(스타 배틀 2별).
   - 판 둘(8x8 둘). 답 별을 먼저 놓고 가까운 별끼리 짝지어 꺾인 길로 잇고 남은 칸을 번지게 해 구역을 만든다. 답이 하나뿐인 판만.
   - 칸을 누르면 별, 빈 패널, 지움. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 구역 하나를 맞춰 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 starCeiling {stars, friend, first, pay}
   API: KRPG.starCeiling = {open(), start(friend), tap(p), check(), reset(), hint(), cur(), valid, solve, make, state}
   저장 "kaist.starceiling.v1"  끄기 ?starceiling=0, 시험 ?starceilingany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]starceiling=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.starceiling.v1", ANY = /[?&]starceilingany=1\b/.test(location.search), CODE = "N29";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nbr = (n, p) => { const x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  // 줄, 칸, 구역마다 별 둘, 별끼리 대각선으로도 안 닿음(스타 배틀 2별)
  function valid(P, g) {
    const n = P.n, r = new Array(n).fill(0), c = new Array(n).fill(0), z = new Array(n).fill(0);
    for (let p = 0; p < n * n; p++) if (g[p] === 1) { const x = p % n, y = (p / n) | 0; r[y]++; c[x]++; z[P.reg[p]]++; for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + 1; a++) if ((a !== x || b !== y) && a >= 0 && b >= 0 && a < n && b < n && g[b * n + a] === 1) return false; }
    return r.every(v => v === 2) && c.every(v => v === 2) && z.every(v => v === 2);
  }
  function solve(P, lim = 2) {
    const n = P.n, c = new Array(n).fill(0), z = new Array(n).fill(0), last = new Array(n).fill(0), rows = []; let cnt = 0, first = null, steps = 0;
    P.reg.forEach((k, p) => { last[k] = Math.max(last[k], (p / n) | 0); });
    const pairs = []; for (let a = 0; a < n; a++) for (let b = a + 2; b < n; b++) pairs.push([a, b]);
    const go = y => {
      if (cnt >= lim) return; if (++steps > 300000) { cnt = lim; return; }
      if (y === n) { if (c.every(v => v === 2) && z.every(v => v === 2)) { cnt++; if (!first) { first = new Array(n * n).fill(0); rows.forEach((pr, yy) => pr.forEach(x => first[yy * n + x] = 1)); } } return; }
      for (const pr of pairs) {
        const [a, b] = pr; if (c[a] >= 2 || c[b] >= 2) continue;
        const prev = rows[y - 1]; if (prev && prev.some(x => Math.abs(x - a) <= 1 || Math.abs(x - b) <= 1)) continue;
        const ra = P.reg[y * n + a], rb = P.reg[y * n + b]; if (z[ra] >= 2 || z[rb] >= 2 || (ra === rb && z[ra] >= 1)) continue;
        c[a]++; c[b]++; z[ra]++; z[rb]++; rows[y] = pr;
        let ok = true; for (let k = 0; k < n && ok; k++) if (last[k] === y && z[k] !== 2) ok = false; for (let x = 0; x < n && ok; x++) if (c[x] + 2 * (n - 1 - y) < 2) ok = false;
        if (ok) go(y + 1);
        c[a]--; c[b]--; z[ra]--; z[rb]--;
      }
      rows.length = y;
    };
    go(0); return { cnt, first, steps };
  }
  function make(seed) {
    let v = mix("sb1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const one = n => {
      const N = n * n;
      for (let t = 0; t < 3000; t++) {
        // 답 별 놓기
        const st = new Array(N).fill(0), col = new Array(n).fill(0); let prev = null, ok = true;
        for (let y = 0; y < n && ok; y++) { const ps = []; for (let a = 0; a < n; a++) for (let b = a + 2; b < n; b++) ps.push([a, b]); sh(ps); const pr = ps.find(([a, b]) => col[a] < 2 && col[b] < 2 && !(prev && prev.some(x => Math.abs(x - a) <= 1 || Math.abs(x - b) <= 1))); if (!pr) { ok = false; break; } pr.forEach(x => { st[y * n + x] = 1; col[x]++; }); prev = pr; }
        if (!ok || col.some(x => x !== 2)) continue;
        // 별을 둘씩 짝지어 구역 씨앗(가까운 별끼리), 두 별 사이를 이어 붙임
        const stars = sh(st.map((s, p) => s ? p : -1).filter(p => p >= 0)), reg = new Array(N).fill(-1); let k = 0, bad = false;
        const used = new Set();
        for (const s of stars) {
          if (used.has(s)) continue; used.add(s);
          let best = -1, bd = 99; for (const u of stars) if (!used.has(u)) { const dd = Math.abs(u % n - s % n) + Math.abs(((u / n) | 0) - ((s / n) | 0)) + R(3); if (dd < bd) { bd = dd; best = u; } }
          used.add(best);
          // 가로 먼저 또는 세로 먼저 꺾인 길
          let x = s % n, y = (s / n) | 0; const tx = best % n, ty = (best / n) | 0, hf = R(2), path = [s];
          while (x !== tx || y !== ty) { if ((hf && x !== tx) || y === ty) x += Math.sign(tx - x); else y += Math.sign(ty - y); path.push(y * n + x); }
          if (path.some(p => reg[p] >= 0 || (st[p] && p !== s && p !== best))) { bad = true; break; }
          path.forEach(p => reg[p] = k); k++;
        }
        if (bad) continue;
        // 남은 칸은 이웃 구역으로 번짐
        for (let guard = 0; guard < 4 * N && reg.some(r => r < 0); guard++) { const fr = sh([...Array(N).keys()].filter(p => reg[p] < 0 && nbr(n, p).some(q => reg[q] >= 0))); for (const p of fr) { if (reg[p] >= 0) continue; const ns = nbr(n, p).filter(q => reg[q] >= 0); reg[p] = reg[ns[R(ns.length)]]; } }
        const P = { n, reg };
        if (solve(P).cnt !== 1) continue;
        return { ...P, sol: st };
      }
      return null;
    };
    const p = one(8), q = one(8);
    return p && q ? [p, q] : null;
  }

  const RC = ["#fecaca", "#fed7aa", "#fef08a", "#bbf7d0", "#a5f3fc", "#bfdbfe", "#ddd6fe", "#fbcfe8"];
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    // 칸 값: 0 모름, 1 별 조명, 2 빈 패널 표시
    const fresh = P => new Array(P.n * P.n).fill(0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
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
      if (!valid(P, asG(c.g))) { c.miss++; save(); return { wrong: true, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.g = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("별 조명 알바", "Star light shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "starCeiling");
      K.rpg?.addXP?.(20 + stars * 12, L("천장 별 조명", "Ceiling star lights"));
      K.emit("starCeiling", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.g = fresh(c.ps[c.i]); save(); return true; }
    // 친구는 가장 많이 틀린 구역 하나를 맞춰 준다(별 둘, 나머지는 빈 패널)
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let best = -1, bo = 0; for (let k = 0; k < P.n; k++) { let o = 0; P.reg.forEach((r, p) => { if (r === k && (c.g[p] === 1) !== !!P.sol[p]) o++; }); if (o > bo) { bo = o; best = k; } }
      if (best < 0) return null;
      P.reg.forEach((r, p) => { if (r === best) c.g[p] = P.sol[p] ? 1 : 2; });
      c.hinted = c.i; save(); return { reg: best };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "starceiling"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("⭐ 메타융합관2 로비 천장", "⭐ Meta convergence hall 2 lobby ceiling")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = 40, M = 6, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#1e293b;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, v = c.g[p], X = M + x * Z, Y = M + y * Z;
        const g = add("g", { "data-sq": p, style: "cursor:pointer" }); g.addEventListener("click", () => { tap(p); open(); });
        add("rect", { x: X, y: Y, width: Z, height: Z, fill: RC[P.reg[p] % RC.length], stroke: "#64748b", "stroke-width": 0.5 }, g);
        if (v === 1) add("text", { x: X + Z / 2, y: Y + Z / 2 + 9, "text-anchor": "middle", "font-size": 24 }, g).textContent = "⭐";
        else if (v === 2) add("circle", { cx: X + Z / 2, cy: Y + Z / 2, r: 3, fill: "#475569" }, g);
      }
      for (let p = 0; p < n * n; p++) {
        const x = p % n, y = (p / n) | 0, X = M + x * Z, Y = M + y * Z, s = { stroke: "#0f172a", "stroke-width": 3, "stroke-linecap": "round", "pointer-events": "none" };
        if (x < n - 1 && P.reg[p + 1] !== P.reg[p]) add("line", { x1: X + Z, y1: Y, x2: X + Z, y2: Y + Z, ...s });
        if (y < n - 1 && P.reg[p + n] !== P.reg[p]) add("line", { x1: X, y1: Y + Z, x2: X + Z, y2: Y + Z, ...s });
      }
      add("rect", { x: M, y: M, width: Z * n, height: Z * n, fill: "none", stroke: "#0f172a", "stroke-width": 3, "pointer-events": "none" });
      return sv;
    }
    const doneMsg = z => z.end ? L(`스위치를 올리자 천장 패널마다 별 조명이 둘씩 고르게 켜진다. 시설팀장님: "열 몰리는 데도 없고 어디서 봐도 고르네요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `Flipping the switch, every ceiling panel lights two stars, evenly spread. Facilities lead: "No heat clusters, and even from every angle." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 천장은 통과. 옆 로비 천장으로.", "This ceiling passes. On to the next lobby.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`천장 ${c.i + 1}/2. 가로줄마다, 세로줄마다, 굵은 선 색 구역마다 별 조명을 딱 둘씩 달아요. 조명끼리는 옆은 물론 대각선으로도 붙으면 안 돼요(열이 몰려요). 한 번 누르면 별, 두 번 누르면 빈 패널, 세 번이면 지워요. 틀린 확인 ${c.miss}번.`, `Ceiling ${c.i + 1}/2. Put exactly two star lights in every row, every column and every thick-lined colored zone. Lights may not touch, not even diagonally (heat builds up). Tap once for a star, twice for an empty panel, three times to clear. Wrong checks: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const cb = btn(L("✅ 스위치 올리기", "✅ Flip the switch"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z?.blank) note = L("아직 별을 하나도 안 달았어요.", "No stars hung yet."); else if (z) note = L("스위치를 올려 보니 어딘가 별이 둘이 아니거나 붙어 있다. 팀장님: \"줄, 칸, 구역마다 둘씩 다시 세 봐요.\"", "Switching on, some line or zone doesn't have exactly two, or two stars touch. Lead: \"Count twos in every line and zone again.\""); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 구역 하나는 내가 달았어. "좁은 구역부터 봐. 한 줄에 몰린 구역 둘이 있으면 그 줄 별은 그 둘이 다 가져가."`, `${nm(c.friend)}: I did one zone. "Start with the narrow zones. If two zones sit inside the same two rows, they take all of those rows' stars."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 10~13시, 메타융합관2 로비 천장에 별 조명 달 알바를 구해요.", "Tuesdays 10:00-13:00, Meta convergence hall 2 hires help hanging star lights on the lobby ceiling."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 천장은 다 달았어요. 로비 바닥에 별빛이 고르게 내려앉았다.", "This week's ceilings are done. Starlight falls evenly across the lobby floor."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("조명 작업은 10~13시예요.", "Lighting work runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("시설팀장님: \"천장 패널이 색깔별로 구역이 나뉘어 있어요. 줄마다, 구역마다 별 조명이 둘씩이어야 밝기가 고르고, 붙여 달면 열이 몰려서 안 돼요.\"", "Facilities lead: \"The ceiling panels are split into colored zones. Two star lights per line and per zone keeps the light even, and putting them side by side traps the heat.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("⭐ 조명 받기", "⭐ Take the lights"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#starceiling-card")?.remove();
      const box = el("div", "fact"); box.id = "starceiling-card";
      const b = btn(L("⭐ 별 조명 알바", "⭐ Star light shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "⭐", color: "#1e293b", t: L("천장 별 조명 다는 중", "Hanging ceiling stars"), m: L(`천장 ${S.cur.i + 1}/2`, `Ceiling ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "⭐", color: "#1e293b", t: L("별 조명 알바", "Star light shift"), m: L("화 10~13시, 메타융합관2(N29)", "Tue 10:00-13:00, N29"), go: open, later: h() < 8 };
    });
    K.starCeiling = { open, start, tap, check, reset, hint, cur, valid, solve, make, get state() { return S; } };
  });
})();
