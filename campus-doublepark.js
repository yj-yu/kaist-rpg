/* campus-doublepark.js: 🅿️ 교직원회관(E5) 주차장 이중 주차 빼기 알바. 수요일 8~11시, 주마다 한 번, 건물 카드.
   - 6x6 주차장. 차는 앞뒤로만 움직인다. 빨간 차(교수님 차)를 오른쪽 출구로 빼면 판 끝.
   - 판 둘(쉬운 판 9~12수, 어려운 판 13수 넘게). 판은 미리 계산해 둔 목록(차 하나를 몇 칸 밀어도 한 수, 출구 쪽에서 가장 먼 배치)에서 고른다.
   - 가장 적은 수(너비 우선)보다 2수 안이면 판마다 별 하나. 한 번 무르기, 처음부터.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 좋은 한 수를 대신 둔다(why doublePark, 우정 +2, 별 둘 +3).
   이벤트 doublePark {stars, friend, first, pay}
   API: KRPG.doublePark = {open(), start(friend), pick(k), push(dir), undo(), reset(), hint(), cur(), decode, solve, make, state}
   저장 "kaist.doublepark.v1"  끄기 ?doublepark=0, 시험 ?doubleparkany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]doublepark=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.doublepark.v1", ANY = /[?&]doubleparkany=1\b/.test(location.search), CODE = "E5";
  // 차마다 네 글자: 줄, 칸, 길이, h(가로)/v(세로). 첫 차가 빼야 할 차. 끝 숫자는 가장 적은 수
  const EASY = ["212h342h442h053v542h232v122h522h413h:9","212h233v252v412v523h103v402v243v002h052v:9","212h232v022v032v432h052v253v322v142v542h:9","212h503h003v322v333h022h012v042h142v302v452v:9","222h432h122h402v242v533h103v253v042v002h512h:9","212h003v332v013h323v142h253v313v242v442v132v:9","202h002v502h142h012h242v033h252v522h452v122h:9","212h452v132v332v252v013h243v522h142h:9","202h313h032h142v112h422v252v002v012h132v343v:9","202h423h523h132v352v123v303v142h002v:9","232h123v332v022h412h132h442h252v052v:9","202h422h222v452v033h112h252v532h133h002v:9","202h113h302h402v513h242v432h042v232v412h:9","202h542h432v112h412h132h232v252v243v222v:9","222h403h112h002v202v243v542h212v333v252v:9","202h352v123h012v222v513h022h242v442v042h152v:9","212h432v242v442v452v022v133h033h312h252v232v:9","202h142v253v002v012h342v542h522h032h:9","212h043v152v523h332v132v452v342h412v013h:9","202h012h412h142v122h222v102h032h342h053v442h:9","222h143v212v423h532h252v412v012h112h:9","202h432v253v302v313h132v142v502h542h:9","212h542h322h422h053v112h442h202v313v342h:10","222h212v433h322v542h412v112h153v032h522h003h:10","212h512h312v242v153v533h442h422h123h102h302v:10","222h523h112v052v442h332v412v143v322v252v:10","212h342h033h113h303h452v232v412h432h012h:10","212h323h043v312v512h432v013h542h112h252v:10","212h242v502h133v142h032h022v522h442v:10","202h322v432v542h122v053v312v142v102h022h333h:10","212h442h002h052v232v122h043v022h432v:11","202h022h302h442h012v142v522h422h122h412v222v:11","212h532h342h012h432h202v313h033v412v452v042h:11","222h402h153v122h102h302h422v323h033h533h442h:11","232h112v042h032v452v023v252v332h302v102v312h:11","232h323h032v422h212v023v352v152v042h:11","202h133v413h442v522h252v142h502h302v242v:11","212h542h312h333h142v442h053v022v032h412h:11","202h522h252v112h133v242v142h002v442v313v:11","202h422h232v303v042h412v132h022h342v012v222v:11","212h032h142h133v012v022v352v202v342v422h313v:12","212h502h403h032h432h352v103v122h012v242v142h:12","202h333h012h303v103h413h053v533h032h142v442h:12","222h412v252v312h122h442h102h143v523h332v:12","212h233v053v322v442v142v342h122h012v203v:12"];
  const HARD = ["202h312v422h142h252v122h222v032h512h342v012v:13","212h032v352v432h242v232v022v142h042h412h:13","212h433h142v012v302h232v003v122h322v:14","202h052v142v023h522h122v132v502h252v332h322v:14","222h252v502h432v313h243v003v132h302v022h542h:14","202h332v012h002v402v302h442v032v342h522h123v:15","202h302h142h523h253v402h423h032h222v022v242v:16","212h152v012v042v203v002v432v232v022h542h243v:16","212h002h522h022v502h302h132h322v102v432h242v:17","202h442h042v322v332v013h122v052v252v:17","222h212v043v012h442h532h332v303v512h032v102v:18","202h222v532h413h303v243v512h042h012v022h352v:18","202h432h322v312v232v102h023h142v122v053v:20","212h152v003v352v243v132h502h303h422v032h542h:21","202h253v103h132v422h302v032h003h342v052v222v:23"];
  const COLORS = ["#dc2626", "#2563eb", "#16a34a", "#f59e0b", "#7c3aed", "#0891b2", "#db2777", "#65a30d", "#ea580c", "#475569", "#0d9488", "#9333ea"];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  function decode(s) { const [enc, d] = s.split(":"), cs = []; for (let i = 0; i < enc.length; i += 4) cs.push({ r: +enc[i], c: +enc[i + 1], len: +enc[i + 2], h: enc[i + 3] === "h" }); return { cs, best: +d }; }
  const key = cs => cs.map(c => c.h ? c.c : c.r).join(",");
  function grid(cs) { const g = new Int8Array(36).fill(-1); cs.forEach((c, k) => { for (let i = 0; i < c.len; i++) g[(c.r + (c.h ? 0 : i)) * 6 + c.c + (c.h ? i : 0)] = k; }); return g; }
  function slides(cs) {
    const g = grid(cs), out = [];
    cs.forEach((c, k) => { for (const dir of [-1, 1]) for (let d = 1; d < 6; d++) {
      const er = c.h ? c.r : (dir > 0 ? c.r + c.len - 1 + d : c.r - d), ec = c.h ? (dir > 0 ? c.c + c.len - 1 + d : c.c - d) : c.c;
      if (er < 0 || ec < 0 || er > 5 || ec > 5 || g[er * 6 + ec] !== -1) break;
      const ns = cs.map(x => ({ ...x })); if (c.h) ns[k].c += dir * d; else ns[k].r += dir * d; out.push([k, dir * d, ns]);
    } });
    return out;
  }
  const solved = cs => cs[0].c + cs[0].len === 6;
  // 가장 적은 수의 길([차, 칸 수] 목록)
  function solve(cs) {
    const prev = new Map([[key(cs), null]]), q = [cs];
    for (let i = 0; i < q.length && q.length < 20000; i++) {
      if (solved(q[i])) { const p = []; let k = key(q[i]); while (prev.get(k)) { const [pk, mv] = prev.get(k); p.unshift(mv); k = pk; } return p; }
      const k0 = key(q[i]);
      for (const [k, d, ns] of slides(q[i])) { const kk = key(ns); if (prev.has(kk)) continue; prev.set(kk, [k0, [k, d]]); q.push(ns); }
    }
    return null;
  }
  function make(seed) {
    let v = mix("dp" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    return [EASY[R(EASY.length)], HARD[R(HARD.length)]].map(decode);
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 9, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 8 && h() < 11);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.cs = c.ps[c.i].cs.map(x => ({ ...x })); c.moves = 0; c.last = -1; c.sel = 0; c.hist = []; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk());
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(k) { const c = S.cur; k = +k; if (!c || !c.cs[k]) return null; c.sel = k; save(); return k; }
    // 고른 차를 한 칸. 같은 차를 이어 밀면 한 수로 센다
    function push(dir) {
      const c = S.cur; dir = dir > 0 ? 1 : -1; if (!c) return null; const car = c.cs[c.sel], g = grid(c.cs);
      const er = car.h ? car.r : (dir > 0 ? car.r + car.len : car.r - 1), ec = car.h ? (dir > 0 ? car.c + car.len : car.c - 1) : car.c;
      if (er < 0 || ec < 0 || er > 5 || ec > 5 || g[er * 6 + ec] !== -1) return { blocked: true };
      c.hist.push([c.cs.map(x => ({ ...x })), c.moves, c.last]);
      if (car.h) car.c += dir; else car.r += dir;
      if (c.last !== c.sel) { c.moves++; c.last = c.sel; }
      if (!solved(c.cs)) { save(); return { moves: c.moves }; }
      return finish(c);
    }
    function finish(c) {
      const P = c.ps[c.i], st = c.moves <= P.best + 2 ? 1 : 0, res = { done: true, moves: c.moves, best: P.best, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 13000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("교직원회관 주차 알바", "Faculty club parking shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "doublePark");
      K.rpg?.addXP?.(20 + stars * 12, L("이중 주차 빼기", "Double-parking puzzle"));
      K.emit("doublePark", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function undo() { const c = S.cur; if (!c || !c.hist.length) return false; [c.cs, c.moves, c.last] = c.hist.pop(); save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const p = solve(c.cs); if (!p || !p.length) return null;
      const [k, dd] = p[0]; c.hinted = c.i; c.sel = k; let z = null;
      for (let s = 0; s < Math.abs(dd); s++) z = push(dd);
      return { k, d: dd, z };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "doublepark"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🅿️ 교직원회관 이중 주차 빼기", "🅿️ Faculty club double parking")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`빨간 차가 빠져나갔어요. ${z.moves}수(가장 적게 ${z.best}). 경비 아저씨가 커피 한 잔을 건넨다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `The red car is out. ${z.moves} moves (fewest ${z.best}). The guard hands you a coffee. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`빨간 차가 빠져나갔어요. ${z.moves}수(가장 적게 ${z.best}). 다음 주차장.`, `The red car is out. ${z.moves} moves (fewest ${z.best}). Next lot.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`주차장 ${c.i + 1}/2. 차를 눌러 고르고 화살표로 밀어요. 같은 차를 이어 밀면 한 수. 빨간 차를 오른쪽 출구로. 지금 ${c.moves}수.`, `Lot ${c.i + 1}/2. Tap a car, then push it with the arrows. Pushing the same car again counts as one move. Get the red car out the right exit. Moves: ${c.moves}.`)));
        const box = el("div"); box.style.cssText = "position:relative;display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(6,1fr);gap:3px;width:270px;height:270px;margin:6px auto;padding:4px;background:#374151;border-radius:8px;border-right:6px solid #374151;box-shadow:inset -2px 0 0 #374151";
        const exit = el("div", null, "➡️"); exit.style.cssText = "position:absolute;right:-26px;top:calc(4px + 2 * (100% - 8px) / 6);font-size:18px"; box.append(exit);
        c.cs.forEach((car, k) => {
          const b = btn(k === 0 ? "🚗" : "", () => { pick(k); open(); }); b.dataset.car = k;
          b.style.cssText += `;grid-row:${car.r + 1} / span ${car.h ? 1 : car.len};grid-column:${car.c + 1} / span ${car.h ? car.len : 1};background:${COLORS[k % COLORS.length]};border-radius:6px;padding:0;min-width:0;min-height:0;${c.sel === k ? "outline:3px solid #fff;outline-offset:-3px" : ""}`;
          box.append(b);
        });
        parts.push(box);
        const car = c.cs[c.sel], r1 = el("div", "row");
        const go = (dir, t) => { const b = btn(t, () => { const z = push(dir); if (z?.blocked) note = L("그쪽은 막혔어요.", "Blocked that way."); else if (z?.done) note = doneMsg(z); open(); }); b.dataset.dir = dir; r1.append(b); };
        if (car.h) { go(-1, "◀"); go(1, "▶"); } else { go(-1, "▲"); go(1, "▼"); }
        parts.push(r1);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 한 칸 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.z?.done ? doneMsg(z.z) : L(`${jo(nm(c.friend), "이", "가")} 차 하나를 ${Math.abs(z.d)}칸 밀었어요. "막은 차를 비키게 하려면 그 차를 막은 차부터 봐야 해."`, `${nm(c.friend)} pushes a car ${Math.abs(z.d)} space(s). "To clear the car in the way, look at what's blocking it first."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 8~11시, 교직원회관(E5) 주차장에서 이중 주차 정리 알바를 찾아요.", "Wednesdays 08:00-11:00, the faculty club (E5) lot needs help untangling double parking."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 주차장 일은 끝났어요. 차 열쇠 상자가 잠겨 있다.", "This week's lot shift is done. The key box is locked."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("주차 알바는 8~11시예요.", "The parking shift runs 08:00-11:00."))); return frame(parts); }
      parts.push(el("p", null, L("경비 아저씨: \"아침마다 이중 주차가 꽉 막혀. 열쇠는 다 맡아 놨으니 차를 앞뒤로만 밀어서 빨간 차를 빼 줘. 회의 늦으신다고 난리야. 적게 움직일수록 좋아.\"", "Guard: \"Every morning the lot jams with double parking. I've got all the keys. Slide cars only forward and back and get the red one out. Its owner is late for a meeting. Fewer moves is better.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🅿️ 열쇠 받기", "🅿️ Take the keys"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#doublepark-card")?.remove();
      const box = el("div", "fact"); box.id = "doublepark-card";
      const b = btn(L("🅿️ 이중 주차 빼기 알바", "🅿️ Double parking shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🅿️", color: "#93c5fd", t: L("이중 주차 빼는 중", "Untangling double parking"), m: L(`주차장 ${S.cur.i + 1}/2`, `Lot ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 11) return null;
      return { ic: "🅿️", color: "#93c5fd", t: L("교직원회관 주차 알바", "Faculty club parking shift"), m: L("수 8~11시, 교직원회관(E5)", "Wed 08:00-11:00, E5"), go: open, later: h() < 6 };
    });
    K.doublePark = { open, start, pick, push, undo, reset, hint, cur, decode, solve, make, get state() { return S; } };
  });
})();
