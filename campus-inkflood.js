/* campus-inkflood.js: 🎏 산업디자인학과동(N25) 마블링 체험 조교. 월요일 10~13시, 주마다 한 번, 건물 카드.
   - 물판 위 물감 칸들. 왼쪽 위 칸에 물감을 떨어뜨리면 그 덩어리가 새 색이 되고, 맞닿은 같은 색 칸들이 덩어리에 합쳐진다.
   - 판 전체가 한 색이 되면 끝. 판 둘(6x6 네 색, 7x7 다섯 색). 가장 적은 붓질(IDA*)보다 한 번 안이면 판마다 별 하나.
   - 매번 가장 많이 번지는 색 고르기는 가장 적은 수보다 둘 이상 많은 판만 낸다.
   - 한 번 무르기, 처음부터. 친구(우정 1단계)와 오면 판마다 한 번 붓질을 대신 해 준다(why inkFlood, 우정 +2, 별 둘 +3).
   이벤트 inkFlood {stars, friend, first, pay}
   API: KRPG.inkFlood = {open(), start(friend), drop(c), undo(), reset(), hint(), cur(), paint, solve, greedy, make, state}
   저장 "kaist.inkflood.v1"  끄기 ?inkflood=0, 시험 ?inkfloodany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]inkflood=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.inkflood.v1", ANY = /[?&]inkfloodany=1\b/.test(location.search), CODE = "N25";
  const COLS = [["#ef4444", "●", "빨강", "red"], ["#facc15", "▲", "노랑", "yellow"], ["#3b82f6", "■", "파랑", "blue"], ["#22c55e", "◆", "초록", "green"], ["#a855f7", "★", "보라", "purple"]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  const nb = (i, n) => { const x = i % n, y = (i / n) | 0, o = []; if (x > 0) o.push(i - 1); if (x < n - 1) o.push(i + 1); if (y > 0) o.push(i - n); if (y < n - 1) o.push(i + n); return o; };
  function region(g, n) {
    const seen = new Uint8Array(n * n), st = [0], col = g[0]; seen[0] = 1;
    while (st.length) { const i = st.pop(); for (const j of nb(i, n)) if (!seen[j] && g[j] === col) { seen[j] = 1; st.push(j); } }
    return seen;
  }
  function paint(g, n, c) { const r = region(g, n), o = g.slice(); for (let i = 0; i < o.length; i++) if (r[i]) o[i] = c; return o; }
  const left = (g, n) => { const r = region(g, n), s = new Set(); for (let i = 0; i < g.length; i++) if (!r[i]) s.add(g[i]); return s.size; };
  // 가장 적은 붓질(남은 색 수가 아래 한계인 IDA*)
  function solve(g, n, lim = 24) {
    let best = null; const path = [], seen = new Map();
    const dfs = (g, dep, bound) => {
      const hh = left(g, n); if (!hh) { best = path.slice(); return true; } if (dep + hh > bound) return false;
      const k = g.join(""), sv = seen.get(k); if (sv !== undefined && sv <= dep) return false; seen.set(k, dep);
      const r = region(g, n), adj = new Set();
      for (let i = 0; i < g.length; i++) if (r[i]) for (const j of nb(i, n)) if (!r[j]) adj.add(g[j]);
      for (const c of adj) { path.push(c); if (dfs(paint(g, n, c), dep + 1, bound)) return true; path.pop(); }
      return false;
    };
    for (let b = left(g, n); b <= lim; b++) { seen.clear(); if (dfs(g, 0, b)) return best; }
    return null;
  }
  function greedy(g, n, C) {
    let m = 0;
    while (left(g, n)) { let bc = -1, bs = -1; for (let c = 0; c < C; c++) { if (c === g[0]) continue; const s = region(paint(g, n, c), n).reduce((a, b) => a + b, 0); if (s > bs) { bs = s; bc = c; } } g = paint(g, n, bc); m++; }
    return m;
  }
  function make(seed) {
    let v = mix("ik" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (const [n, C] of [[6, 4], [7, 5]]) {
      for (let t = 0; t < 200; t++) {
        const g = [...Array(n * n)].map(() => R(C)), p = solve(g, n);
        if (!p || p.length < 6 || greedy(g, n, C) < p.length + 2) continue;
        out.push({ n, C, g, best: p.length }); break;
      }
    }
    return out.length === 2 ? out : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const cn = c => L(COLS[c][2], COLS[c][3]);
    const fresh = c => { c.g = c.ps[c.i].g.slice(); c.moves = 0; c.hist = []; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function drop(col) {
      const c = S.cur; col = +col; if (!c) return null; const P = c.ps[c.i];
      if (!(col >= 0 && col < P.C) || col === c.g[0]) return null;
      c.hist.push(c.g.slice()); c.g = paint(c.g, P.n, col); c.moves++;
      if (left(c.g, P.n)) { save(); return { moves: c.moves }; }
      const st = c.moves <= P.best + 1 ? 1 : 0, res = { done: true, moves: c.moves, best: P.best, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("마블링 체험 조교", "Marbling workshop TA"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "inkFlood");
      K.rpg?.addXP?.(20 + stars * 12, L("마블링 체험 조교", "Marbling workshop TA"));
      K.emit("inkFlood", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function undo() { const c = S.cur; if (!c || !c.hist.length) return false; c.g = c.hist.pop(); c.moves = Math.max(0, c.moves - 1); save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const p = solve(c.g, c.ps[c.i].n); if (!p || !p.length) return null;
      c.hinted = c.i; return { col: p[0], z: drop(p[0]) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "inkflood"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎏 마블링 체험 조교", "🎏 Marbling workshop TA")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`판이 한 색이 됐어요. ${z.moves}번(가장 적게 ${z.best}). 종이를 덮어 떠내자 체험 온 학생들이 박수를 친다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `One color all over. ${z.moves} drops (fewest ${z.best}). Paper goes down, the visitors clap. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`판이 한 색이 됐어요. ${z.moves}번(가장 적게 ${z.best}). 다음 물판.`, `One color all over. ${z.moves} drops (fewest ${z.best}). Next tray.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], r = region(c.g, P.n);
        parts.push(el("p", "letter", L(`물판 ${c.i + 1}/2. 왼쪽 위 덩어리(테두리)에 떨어뜨릴 색을 골라요. 맞닿은 같은 색이 합쳐져요. 붓질 ${c.moves}번.`, `Tray ${c.i + 1}/2. Pick a color to drop on the top-left blob (outlined). Touching cells of that color join it. Drops: ${c.moves}.`)));
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${P.n},1fr);gap:2px;max-width:300px;margin:6px auto;padding:4px;background:#0f172a;border-radius:8px`;
        c.g.forEach((x, i) => { const s = el("div", null, COLS[x][1]); s.style.cssText = `aspect-ratio:1;background:${COLS[x][0]};border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:11px;color:rgba(0,0,0,.45);${r[i] ? "box-shadow:inset 0 0 0 2px #fff" : ""}`; box.append(s); });
        parts.push(box);
        const pal = el("div", "row");
        for (let k = 0; k < P.C; k++) { const b = btn(`${COLS[k][1]} ${cn(k)}`, () => { const z = drop(k); if (z?.done) note = doneMsg(z); open(); }); b.dataset.col = k; b.style.cssText += `;background:${COLS[k][0]};color:#111;font-weight:700`; if (k === c.g[0]) { b.disabled = true; b.style.opacity = "0.4"; } pal.append(b); }
        parts.push(pal);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 한 번 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.z?.done ? doneMsg(z.z) : L(`${jo(nm(c.friend), "이", "가")} ${jo(cn(z.col), "을", "를")} 떨어뜨렸어요. "지금 많이 번지는 것보다, 다음에 길이 열리는 쪽이 중요해."`, `${nm(c.friend)} drops ${cn(z.col)}. "It's not how much spreads now. It's which way opens up next."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 10~13시, 산업디자인학과동(N25) 마블링 체험에서 조교를 찾아요.", "Mondays 10:00-13:00, the marbling workshop at N25 needs a TA."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 체험은 끝났어요. 떠낸 종이들이 줄에 걸려 마르고 있다.", "This week's workshop is done. The prints hang drying on a line."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("마블링 체험은 10~13시예요.", "The marbling workshop runs 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("디자인과 선배: \"시범 판은 한 색으로 덮어야 다음 무늬를 얹을 수 있어. 왼쪽 위에서만 물감을 떨어뜨리고 번지게 해. 물감이 비싸니까 가장 적게 떨어뜨려 봐.\"", "Design senior: \"The demo tray has to be one solid color before the next pattern. Only drop at the top-left and let it spread. Paint's expensive, so use as few drops as you can.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🎏 물판 받기", "🎏 Take a tray"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#inkflood-card")?.remove();
      const box = el("div", "fact"); box.id = "inkflood-card";
      const b = btn(L("🎏 마블링 체험 조교", "🎏 Marbling workshop TA"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🎏", color: "#fda4af", t: L("마블링 물판 덮는 중", "Flooding the marbling tray"), m: L(`물판 ${S.cur.i + 1}/2`, `Tray ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🎏", color: "#fda4af", t: L("마블링 체험 조교", "Marbling workshop TA"), m: L("월 10~13시, 산업디자인학과동(N25)", "Mon 10:00-13:00, N25"), go: open, later: h() < 8 };
    });
    K.inkFlood = { open, start, drop, undo, reset, hint, cur, paint, solve, greedy, make, get state() { return S; } };
  });
})();
