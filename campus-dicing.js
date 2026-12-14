/* campus-dicing.js: 💠 LG세미콘홀(N24) 웨이퍼 시편 다이싱 알바. 목요일 14~17시, 주마다 한 번, 건물 카드.
   - 직사각형 실리콘 시편을 정사각형 칩으로만 자른다. 톱은 조각 하나를 끝에서 끝까지 곧게 지나간다(조각을 둘로).
   - 칩 크기는 아무거나. 칩마다 라벨과 검사가 붙으니 조각 수가 가장 적어야 한다(구간 DP).
   - "제일 큰 정사각형부터 떼기"(greedy)로는 최소에 못 닿는 크기만 낸다.
   - 판 둘(작은 시편, 큰 시편). 조각을 누르면 고르고, 고른 조각 위 눈금선을 누르면 자른다. 한 번 되돌리기, 처음부터.
   - 점검에서 한 번까지 틀리면 시편마다 별 하나. 친구(우정 1단계)와 오면 시편마다 한 번 최소로 갈 수 있는 데까지 되돌리고 맞는 컷 하나(why dicing, 우정 +2, 별 둘 +3).
   이벤트 dicing {stars, friend, first, pay}
   API: KRPG.dicing = {open(), start(friend), sel(i), cut(dir, at), undo(), check(), reset(), hint(), cur(), best, greedy, make, state}
   저장 "kaist.dicing.v1"  끄기 ?dicing=0, 시험 ?dicingany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dicing=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.dicing.v1", ANY = /[?&]dicingany=1\b/.test(location.search), CODE = "N24";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const sv = (tg, a) => { const n = document.createElementNS("http://www.w3.org/2000/svg", tg); for (const k in a) n.setAttribute(k, a[k]); return n; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const SMALL = [[5, 6], [6, 7], [5, 11], [6, 11], [7, 8]], BIG = [[6, 13], [7, 13], [8, 9], [9, 10], [10, 11], [10, 12], [11, 12], [12, 13]];

  const memo = new Map();
  function best(w, h) {
    if (w === h) return 1; if (w > h) return best(h, w);
    const k = w * 100 + h; if (memo.has(k)) return memo.get(k);
    let b = Infinity;
    for (let i = 1; i < w; i++) b = Math.min(b, best(i, h) + best(w - i, h));
    for (let j = 1; j < h; j++) b = Math.min(b, best(w, j) + best(w, h - j));
    memo.set(k, b); return b;
  }
  function greedy(w, h) { let n = 0; while (w && h) { if (w < h) [w, h] = [h, w]; n += Math.floor(w / h); w %= h; } return n; }
  function make(seed) {
    let v = mix("dc" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    return [SMALL[R(SMALL.length)], BIG[R(BIG.length)]].map(([a, b]) => { const flip = R(2); const w = flip ? a : b, h = flip ? b : a; return { w, h, best: best(w, h) }; });
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { const P = c.ps[c.i]; c.hist = [[{ x: 0, y: 0, w: P.w, h: P.h }]]; c.sel = 0; };
    const top = c => c.hist[c.hist.length - 1];
    const need = ps => ps.reduce((s, p) => s + best(p.w, p.h), 0);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      S.cur = { ps: make(wk()), i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function sel(i) { const c = S.cur; i = +i; if (!c || !(i >= 0 && i < top(c).length)) return null; c.sel = i; save(); return i; }
    // dir 0: 세로 선(x = at), 1: 가로 선(y = at). at은 조각 안쪽 상대 위치
    function cut(dir, at) {
      const c = S.cur; dir = +dir; at = +at; if (!c) return null; const ps = top(c), p = ps[c.sel]; if (!p) return null;
      const lim = dir ? p.h : p.w; if (!(at >= 1 && at < lim)) return null;
      const a = dir ? { x: p.x, y: p.y, w: p.w, h: at } : { x: p.x, y: p.y, w: at, h: p.h }, b = dir ? { x: p.x, y: p.y + at, w: p.w, h: p.h - at } : { x: p.x + at, y: p.y, w: p.w - at, h: p.h };
      const nx = ps.slice(); nx.splice(c.sel, 1, a, b); c.hist.push(nx);
      c.sel = a.w !== a.h ? c.sel : b.w !== b.h ? c.sel + 1 : nx.findIndex(q => q.w !== q.h); if (c.sel < 0) c.sel = 0;
      save(); return nx.length;
    }
    function undo() { const c = S.cur; if (!c || c.hist.length < 2) return false; c.hist.pop(); c.sel = Math.max(0, top(c).findIndex(q => q.w !== q.h)); save(); return true; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], ps = top(c), rect = ps.filter(p => p.w !== p.h).length;
      if (rect || ps.length > P.best) { c.miss++; save(); return { rect, n: ps.length, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("웨이퍼 다이싱 알바", "Wafer dicing shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "dicing");
      K.rpg?.addXP?.(20 + stars * 12, L("웨이퍼 다이싱", "Wafer dicing"));
      K.emit("dicing", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      while (c.hist.length > 1 && need(top(c)) > P.best) c.hist.pop();
      const ps = top(c), i = ps.findIndex(q => q.w !== q.h); if (i < 0) return null; const p = ps[i], b = best(p.w, p.h);
      c.sel = i;
      for (let a = 1; a < p.w; a++) if (best(a, p.h) + best(p.w - a, p.h) === b) { cut(0, a); c.hinted = c.i; save(); return { dir: 0, at: a }; }
      for (let a = 1; a < p.h; a++) if (best(p.w, a) + best(p.w, p.h - a) === b) { cut(1, a); c.hinted = c.i; save(); return { dir: 1, at: a }; }
      return null;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dicing"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("💠 웨이퍼 시편 다이싱", "💠 Wafer coupon dicing")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`칩이 라벨을 달고 검사대로 갔어요. 연구원이 "라벨 값 아꼈다" 한다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The chips go to inspection with labels on. The researcher says, "Saved on labels." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 시편은 다 잘랐어요. 다음 시편.", "This coupon is diced. Next one.");
    const why = z => z.rect ? L(`아직 정사각형이 아닌 조각이 ${z.rect}개 있어요.`, `${z.rect} pieces aren't square yet.`) : L(`다 정사각형인데 ${z.n}조각이에요. ${z.best}조각이면 돼요.`, `All square, but ${z.n} pieces. ${z.best} is enough.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], ps = top(c), U = Math.min(300 / P.w, 300 / P.h), W = U * P.w, H = U * P.h;
        parts.push(el("p", "letter", L(`시편 ${c.i + 1}/2 (${P.w}x${P.h}). 조각을 누르면 골라지고, 고른 조각 위 점선을 누르면 그 줄로 잘라요. 모두 정사각형으로, 조각 수는 최소 ${P.best}개. 지금 ${ps.length}조각. 틀린 점검 ${c.miss}번.`, `Coupon ${c.i + 1}/2 (${P.w}x${P.h}). Tap a piece to select it, then tap a dotted line on it to cut. Everything must be square, with as few as ${P.best} pieces. Now ${ps.length}. Wrong checks: ${c.miss}.`)));
        const svg = sv("svg", { viewBox: `-2 -2 ${W + 4} ${H + 4}`, width: "100%" }); svg.style.cssText = `max-width:${Math.round(W + 20)}px;display:block;margin:6px auto`;
        ps.forEach((p, i) => {
          const g = sv("g", { "data-piece": i, style: "cursor:pointer" }), sq = p.w === p.h;
          g.append(sv("rect", { x: p.x * U, y: p.y * U, width: p.w * U, height: p.h * U, fill: sq ? "#0f766e" : i === c.sel ? "#475569" : "#334155", stroke: i === c.sel ? "#facc15" : "#0f172a", "stroke-width": i === c.sel ? 3 : 1.5 }));
          const t = sv("text", { x: (p.x + p.w / 2) * U, y: (p.y + p.h / 2) * U + 5, fill: "#e2e8f0", "font-size": 13, "text-anchor": "middle" }); t.textContent = `${p.w}x${p.h}`; g.append(t);
          g.addEventListener("click", () => { sel(i); open(); });
          svg.append(g);
        });
        const p = ps[c.sel];
        if (p && p.w !== p.h) {
          for (let a = 1; a < p.w; a++) { const g = sv("g", { "data-cut": `0:${a}`, style: "cursor:pointer" }), x = (p.x + a) * U; g.append(sv("line", { x1: x, y1: p.y * U, x2: x, y2: (p.y + p.h) * U, stroke: "transparent", "stroke-width": 12 })); g.append(sv("line", { x1: x, y1: p.y * U, x2: x, y2: (p.y + p.h) * U, stroke: "#fde68a", "stroke-width": 1.2, "stroke-dasharray": "3 4" })); g.addEventListener("click", e => { e.stopPropagation(); cut(0, a); open(); }); svg.append(g); }
          for (let a = 1; a < p.h; a++) { const g = sv("g", { "data-cut": `1:${a}`, style: "cursor:pointer" }), y = (p.y + a) * U; g.append(sv("line", { x1: p.x * U, y1: y, x2: (p.x + p.w) * U, y2: y, stroke: "transparent", "stroke-width": 12 })); g.append(sv("line", { x1: p.x * U, y1: y, x2: (p.x + p.w) * U, y2: y, stroke: "#fde68a", "stroke-width": 1.2, "stroke-dasharray": "3 4" })); g.addEventListener("click", e => { e.stopPropagation(); cut(1, a); open(); }); svg.append(g); }
        }
        parts.push(svg);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const ub = btn(L("↩️ 한 번 되돌리기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 맞는 데까지 되돌리고 한 번 잘랐어요. "제일 큰 정사각형부터 떼면 꼭 자투리가 남더라."`, `${nm(c.friend)} rewinds to a good point and makes one cut. "Taking the biggest square first always leaves scraps."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 14~17시, LG세미콘홀 클린룸 앞에서 웨이퍼 시편 다이싱 계획을 짤 학생을 찾아요.", "Thursdays 14:00-17:00, LG Semicon Hall needs students to plan wafer coupon dicing."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 시편은 다 잘랐어요. 다이싱 톱에 물이 흐른다.", "This week's coupons are diced. Water runs over the dicing saw."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("다이싱 계획은 14~17시예요.", "Dicing planning runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("연구원: \"톱은 조각 하나를 끝까지 곧게 가르기만 해. 칩은 정사각형이면 크기는 상관없는데, 칩마다 라벨이랑 검사가 붙으니까 조각 수를 최대한 줄여 줘.\"", "Researcher: \"The saw only cuts straight across one piece. Any square size works, but every chip gets its own label and test, so keep the piece count down.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("💠 시편 받기", "💠 Take the coupons"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#dicing-card")?.remove();
      const box = el("div", "fact"); box.id = "dicing-card";
      const b = btn(L("💠 웨이퍼 다이싱 알바", "💠 Wafer dicing shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "💠", color: "#5eead4", t: L("웨이퍼 다이싱 중", "Dicing wafers"), m: L(`시편 ${S.cur.i + 1}/2`, `Coupon ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "💠", color: "#5eead4", t: L("웨이퍼 다이싱 알바", "Wafer dicing shift"), m: L("목 14~17시, LG세미콘홀(N24)", "Thu 14:00-17:00, N24"), go: open, later: h() < 12 };
    });
    K.dicing = { open, start, sel, cut, undo, check, reset, hint, cur, best, greedy, make, get state() { return S; } };
  });
})();
