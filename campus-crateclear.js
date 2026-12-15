/* campus-crateclear.js: 🧋 계룡관(E20) 식당 창고 음료 상자 비우기 알바. 월요일 14~17시, 주마다 한 번, 건물 카드.
   - 창고에 음료 상자(귤, 우유, 포도)가 쌓여 있다. 같은 음료가 가로세로로 둘 이상 붙은 묶음을 손수레로 한꺼번에 빼면, 위 상자는 내려오고 빈 줄은 왼쪽으로 붙는다(Same Game).
   - 판 둘(5x5, 6x6). 다 비울 수 있고, 늘 가장 큰 묶음부터 빼는 쉬운 길로는 못 비우는 판만.
   - 묶음을 누르면 뺀다. 더 뺄 묶음이 없는데 상자가 남으면 틀림 하나, 판은 처음으로. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 다 비울 수 있는 다음 묶음을 빼 준다(막힌 판이면 처음으로 돌린 뒤).
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 crateClear {stars, friend, first, pay}
   API: KRPG.crateClear = {open(), start(friend), pick(c, r), reset(), hint(), cur(), group, groups, take, solve, greedy, make, state}
   저장 "kaist.crateclear.v1"  끄기 ?crateclear=0, 시험 ?crateclearany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]crateclear=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.crateclear.v1", ANY = /[?&]crateclearany=1\b/.test(location.search), CODE = "E20";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 창고: 열마다 아래부터 쌓인 상자 색(0~2). 같은 색이 가로세로로 둘 이상 붙은 묶음을 빼면 위 상자가 내려오고, 빈 열은 왼쪽으로 붙는다(Same Game)
  const keyOf = cols => cols.map(c => c.join("")).join("|");
  function group(cols, c, r) {
    const v = cols[c]?.[r]; if (v == null) return [];
    const seen = new Set([c + "," + r]), st = [[c, r]], out = [];
    while (st.length) { const [x, y] = st.pop(); out.push([x, y]); for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (cols[a]?.[b] === v && !seen.has(a + "," + b)) { seen.add(a + "," + b); st.push([a, b]); } }
    return out;
  }
  // 뺄 수 있는 묶음들(대표 칸, 크기)
  function groups(cols) {
    const seen = new Set(), out = [];
    cols.forEach((col, c) => col.forEach((_, r) => { if (seen.has(c + "," + r)) return; const g = group(cols, c, r); g.forEach(([x, y]) => seen.add(x + "," + y)); if (g.length >= 2) out.push({ c, r, n: g.length }); }));
    return out;
  }
  function take(cols, c, r) {
    const g = group(cols, c, r); if (g.length < 2) return null;
    const kill = new Set(g.map(([x, y]) => x + "," + y));
    return cols.map((col, x) => col.filter((_, y) => !kill.has(x + "," + y))).filter(col => col.length);
  }
  // 다 비울 수 있는 첫 수(없으면 null). 실패한 판은 기억, 너무 오래 걸리면 포기(undefined)
  function solve(cols, cap) {
    const bad = new Set(); let nodes = 0;
    const rec = cs => {
      if (!cs.length) return true; if (++nodes > cap) throw 0;
      const k = keyOf(cs); if (bad.has(k)) return false;
      for (const g of groups(cs)) if (rec(take(cs, g.c, g.r))) { return true; }
      bad.add(k); return false;
    };
    try {
      for (const g of groups(cols)) if (rec(take(cols, g.c, g.r))) return { c: g.c, r: g.r };
      return cols.length ? null : { done: true };
    } catch (e) { return undefined; }
  }
  // 쉬운 길: 늘 가장 큰 묶음부터 뺌. 다 비우면 true
  function greedy(cols) { let cs = cols; for (;;) { if (!cs.length) return true; const gs = groups(cs); if (!gs.length) return false; let b = gs[0]; for (const g of gs) if (g.n > b.n) b = g; cs = take(cs, b.c, b.r); } }
  // 판 둘(5x5, 6x6에 상자 세 가지). 다 비울 수 있고, 큰 묶음부터 빼는 쉬운 길로는 못 비우는 판만
  function make(seed) {
    let x = mix("crateclear" + seed) || 1; const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    const out = [];
    for (const n of [5, 6]) {
      let P = null;
      for (let t = 0; t < 300 && !P; t++) {
        const cols = Array.from({ length: n }, () => Array.from({ length: n }, () => (rnd() * 3) | 0));
        if (greedy(cols)) continue;
        const s = solve(cols, 20000); if (!s) continue;
        P = { n, cols };
      }
      if (!P) return null; out.push(P);
    }
    return out;
  }

  const BOX = ["#fb923c", "#e0f2fe", "#a78bfa"], PIC = ["🍊", "🥛", "🍇"];
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 1;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => P.cols.map(c => c.slice());
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, cols: fresh(ps[0]), moves: 0, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function finish(c) {
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.cols = fresh(c.ps[c.i]); c.moves = 0; save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("창고 정리 알바", "Storeroom shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "crateClear");
      K.rpg?.addXP?.(20 + stars * 12, L("계룡관 창고 정리", "E20 storeroom"));
      K.emit("crateClear", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    // 묶음 빼기. 다 비우면 판 끝, 막히면 틀림 하나에 처음으로
    function pick(cc, r) {
      const c = S.cur; if (!c) return null;
      const t = take(c.cols, +cc, +r); if (!t) return null;
      c.cols = t; c.moves++; save();
      if (!t.length) return finish(c);
      if (!groups(t).length) { c.miss++; const left = t.reduce((a, col) => a + col.length, 0); c.cols = fresh(c.ps[c.i]); c.moves = 0; save(); return { stuck: true, left, miss: c.miss }; }
      return { took: true };
    }
    function reset() { const c = S.cur; if (!c) return false; c.cols = fresh(c.ps[c.i]); c.moves = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      let s = solve(c.cols, 20000), back = false;
      if (!s) { c.cols = fresh(c.ps[c.i]); c.moves = 0; back = true; s = solve(c.cols, 20000); }
      if (!s) return null;
      c.hinted = c.i; const z = pick(s.c, s.r); return { back, ...z };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "crateclear"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🧋 계룡관 식당 창고", "🧋 E20 dining storeroom")), ...parts); if (!dialog.open) dialog.showModal();
    }
    function board(c) {
      const P = c.ps[c.i], n = P.n, Z = n === 5 ? 56 : 48, M = 8, W = Z * n + 2 * M, NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg");
      sv.setAttribute("viewBox", `0 0 ${W} ${W}`); sv.setAttribute("width", W); sv.setAttribute("height", W); sv.style.cssText = "display:block;margin:6px auto;background:#44403c;border-radius:10px";
      const add = (t, a, par) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (par || sv).append(e); return e; };
      add("rect", { x: M, y: M, width: Z * n, height: Z * n, fill: "#57534e" });
      c.cols.forEach((col, x) => col.forEach((v, y) => {
        const X = M + x * Z, Y = M + (n - 1 - y) * Z, lone = group(c.cols, x, y).length < 2;
        const g = add("g", { "data-cr": x + "," + y, style: lone ? "" : "cursor:pointer" });
        g.addEventListener("click", () => { const z = pick(x, y); if (z?.done) note = doneMsg(z); else if (z?.stuck) note = L(`더 뺄 묶음이 없는데 상자가 ${z.left}개 남았다. 처음부터 다시. 조리장: "큰 묶음부터 빼면 꼭 외톨이가 남아요. 같은 색을 모아 놓고 빼 봐요."`, `No groups left, but ${z.left} crates remain. Starting over. Head cook: "Taking the big groups first always strands a few. Bring same colors together before you pull them."`); open(); });
        add("rect", { x: X + 2, y: Y + 2, width: Z - 4, height: Z - 4, rx: 6, fill: BOX[v], stroke: "#292524", "stroke-width": 2, opacity: lone ? 0.75 : 1 }, g);
        add("text", { x: X + Z / 2, y: Y + Z / 2 + 8, "text-anchor": "middle", "font-size": Z * 0.45, "pointer-events": "none" }, g).textContent = PIC[v];
      }));
      return sv;
    }
    const doneMsg = z => z.end ? L(`마지막 상자를 손수레에 싣자 창고 바닥이 훤히 드러난다. 조리장: "이제 새 물건 받을 자리가 생겼네요." 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `With the last crate on the cart, the storeroom floor is bare. Head cook: "Now there's room for the new delivery." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 칸은 다 비웠다. 옆 창고 칸으로.", "This bay is empty. On to the next.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        parts.push(el("p", "letter", L(`창고 ${c.i + 1}/2. 같은 음료 상자가 가로세로로 둘 이상 붙은 묶음을 누르면 한꺼번에 빼요. 위 상자는 내려오고, 빈 줄은 왼쪽으로 붙어요. 외톨이 상자는 흐리게 보여요. 다 비우면 끝, 뺄 묶음 없이 남으면 처음부터(틀림). 뺀 묶음 ${c.moves}번, 틀림 ${c.miss}번.`, `Storeroom ${c.i + 1}/2. Tap a group of two or more matching crates touching side by side to pull them all. Crates above drop down and empty columns slide left. Lone crates look faded. Clear everything to finish; getting stuck restarts the bay (a mistake). Groups pulled: ${c.moves}. Mistakes: ${c.miss}.`)));
        parts.push(board(c));
        const r2 = el("div", "row");
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = (z.done ? doneMsg(z) + " " : "") + L(`${nm(c.friend)}: ${z.back ? "이건 막혀서 처음으로 돌리고, " : ""}한 묶음은 내가 뺐어. "작은 묶음을 먼저 빼서 큰 걸 이어 붙이는 거야."`, `${nm(c.friend)}: ${z.back ? "That was a dead end, so I reset it and " : "I "}pulled one group. "Pull small ones first so the big ones join up."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, ${S.earned.toLocaleString()} won earned`)));
      if (!isDay()) { parts.push(el("p", null, L("월요일 14~17시, 계룡관 식당에서 창고 음료 상자를 비울 사람을 구해요.", "Mondays 14:00-17:00, the E20 dining hall hires help clearing drink crates from the storeroom."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 창고는 다 비웠어요. 새 납품 트럭이 들어온다.", "This week's storeroom is clear. A delivery truck pulls in."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("창고 정리는 14~17시예요.", "Storeroom work runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("조리장: \"손수레가 같은 음료 상자 붙어 있는 것만 한 번에 실을 수 있어요. 하나씩 따로 떨어진 건 못 빼요. 창고를 싹 비워 줄래요?\"", "Head cook: \"The cart only takes matching crates that touch, all at once. A lone crate can't go. Can you clear the whole storeroom?\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🧋 손수레 받기", "🧋 Take the cart"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#crateclear-card")?.remove();
      const box = el("div", "fact"); box.id = "crateclear-card";
      const b = btn(L("🧋 창고 정리 알바", "🧋 Storeroom shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🧋", color: "#c2410c", t: L("창고 상자 비우는 중", "Clearing storeroom crates"), m: L(`창고 ${S.cur.i + 1}/2`, `Storeroom ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🧋", color: "#c2410c", t: L("창고 정리 알바", "Storeroom shift"), m: L("월 14~17시, 계룡관(E20)", "Mon 14:00-17:00, E20"), go: open, later: h() < 12 };
    });
    K.crateClear = { open, start, pick, reset, hint, cur, group, groups, take, solve, greedy, make, get state() { return S; } };
  });
})();
