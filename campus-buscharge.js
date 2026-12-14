/* campus-buscharge.js: 🚎 둔산 탄방 전기 마을버스 배차실 충전 계획 알바. 목요일 6~9시, 주마다 한 번.
   - 노선 위 충전소마다 칸당 전기값이 다르다. 배터리는 8칸, 한 칸에 한 구간 거리. 출발할 땐 한두 칸만 남아 있다.
   - 충전소에서 몇 칸 채울지 정하고 다음 충전소로 출발한다. 모자라면 못 간다. 종점까지 전기값 합이 가장 적으면(동적 계획) 별.
   - 판 둘(충전소 다섯, 일곱). 다음까지만 채우기, 매번 가득 채우기, 평균보다 싸면 가득 채우기 셋 다 손해인 판만 낸다.
   - 한 번 무르기, 처음부터. 친구(우정 1단계)와 오면 판마다 한 번 지금 충전소에서 알맞게 채워 출발해 준다(why busCharge, 우정 +2, 별 둘 +3).
   이벤트 busCharge {stars, friend, first, pay}
   API: KRPG.busCharge = {open(), start(friend), plus(), minus(), go(), undo(), reset(), hint(), cur(), opt, sim, make, state}
   저장 "kaist.buscharge.v1"  끄기 ?buscharge=0, 시험 ?buschargeany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]buscharge=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.buscharge.v1", ANY = /[?&]buschargeany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // P = {C, s0, pos:[충전소 자리..., 종점], price:[충전소마다 칸당 값]}. from 충전소 i에 f칸으로 도착했을 때 남은 가장 적은 값, 그리고 i에서 채울 칸
  function plan(P, from = 0, f0 = P.s0) {
    const n = P.price.length, INF = 1e9;
    let after = Array(P.C + 1).fill(0); // 종점에서는 남은 값 0
    const choice = [];
    for (let i = n - 1; i >= from; i--) {
      const gap = P.pos[i + 1] - P.pos[i], here = Array(P.C + 1).fill(INF), pick = Array(P.C + 1).fill(-1);
      for (let f = 0; f <= P.C; f++) for (let b = 0; f + b <= P.C; b++) { if (f + b < gap) continue; const c = b * P.price[i] + after[f + b - gap]; if (c < here[f]) { here[f] = c; pick[f] = b; } }
      after = here; choice[i] = pick;
    }
    return { cost: after[f0], buy: choice[from]?.[f0] ?? -1 };
  }
  const opt = P => plan(P).cost;
  function sim(P, rule) { let f = P.s0, cost = 0; for (let i = 0; i < P.price.length; i++) { const gap = P.pos[i + 1] - P.pos[i], b = Math.min(P.C - f, rule(P, i, f, gap)); f += b; cost += b * P.price[i]; if (f < gap) return Infinity; f -= gap; } return cost; }
  const RULES = [(P, i, f, g) => Math.max(0, g - f), (P, i, f) => P.C - f, (P, i, f, g) => { const avg = P.price.reduce((a, b) => a + b, 0) / P.price.length; return P.price[i] <= avg ? P.C - f : Math.max(0, g - f); }];
  function make(seed) {
    let v = mix("bc" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (const n of [5, 7]) for (let t = 0; t < 300; t++) {
      const C = 8, pos = [0]; for (let i = 0; i < n; i++) pos.push(pos[i] + 2 + R(C - 1));
      const P = { C, s0: 1 + R(2), pos, price: [...Array(n)].map(() => 3 + R(7)) }, o = opt(P);
      if (RULES.some(r => sim(P, r) <= o)) continue;
      out.push({ ...P, best: o }); break;
    }
    return out.length === 2 ? out : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 7, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 6 && h() < 9);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { const P = c.ps[c.i]; c.st = 0; c.f = P.s0; c.add = 0; c.cost = 0; c.hist = []; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function plus() { const c = S.cur; if (!c) return null; const P = c.ps[c.i]; if (c.f + c.add >= P.C) return null; c.add++; save(); return c.add; }
    function minus() { const c = S.cur; if (!c || c.add <= 0) return null; c.add--; save(); return c.add; }
    function go() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], gap = P.pos[c.st + 1] - P.pos[c.st];
      if (c.f + c.add < gap) return { short: gap - c.f - c.add };
      c.hist.push([c.st, c.f, c.cost]); c.cost += c.add * P.price[c.st]; c.f = c.f + c.add - gap; c.add = 0; c.st++;
      if (c.st < P.price.length) { save(); return { st: c.st, cost: c.cost }; }
      const st = c.cost <= P.best ? 1 : 0, res = { done: true, cost: c.cost, best: P.best, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("마을버스 충전 계획 알바", "Shuttle charging planner"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "busCharge");
      K.rpg?.addXP?.(20 + stars * 12, L("전기 마을버스 충전 계획", "E-shuttle charging plan"));
      K.emit("busCharge", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function undo() { const c = S.cur; if (!c || !c.hist.length) return false; [c.st, c.f, c.cost] = c.hist.pop(); c.add = 0; save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const p = plan(P, c.st, c.f); if (p.buy < 0) return null;
      c.hinted = c.i; c.add = p.buy; const b = p.buy; return { b, z: go() };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "buscharge"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🚎 전기 마을버스 충전 계획", "🚎 E-shuttle charging plan")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const won = x => (x * 100).toLocaleString();
    const doneMsg = z => z.end ? L(`종점 도착. 전기값 ${won(z.cost)}원(가장 적게 ${won(z.best)}원). 배차실장님이 첫차 기사님들 몫 김밥을 하나 떼어 준다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `Reached the terminal. Power cost ${won(z.cost)} won (lowest ${won(z.best)}). The dispatch chief hands you a gimbap roll from the drivers' stack. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`종점 도착. 전기값 ${won(z.cost)}원(가장 적게 ${won(z.best)}원). 다음 노선.`, `Reached the terminal. ${won(z.cost)} won (lowest ${won(z.best)}). Next route.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.price.length, gap = P.pos[c.st + 1] - P.pos[c.st];
        parts.push(el("p", "letter", L(`노선 ${c.i + 1}/2. 배터리 ${P.C}칸, 한 칸에 한 구간. 지금 충전소 ${c.st + 1}/${n}, 남은 ${c.f}칸. 다음까지 ${gap}구간. 전기값 ${won(c.cost)}원.`, `Route ${c.i + 1}/2. Battery ${P.C} units, one per segment. Charger ${c.st + 1}/${n}, ${c.f} left. Next stop is ${gap} away. Cost so far ${won(c.cost)} won.`)));
        const road = el("div"); road.style.cssText = "display:flex;align-items:center;gap:2px;flex-wrap:wrap;margin:6px 0;font-size:12px";
        for (let i = 0; i <= n; i++) {
          const s = el("span", null, i < n ? `${i === c.st ? "🚎" : "⚡"}${won(P.price[i])}` : "🏁");
          s.style.cssText = `padding:3px 5px;border-radius:6px;background:${i === c.st ? "#854d0e" : i < c.st ? "#334155" : "#1e3a8a"};${i < c.st ? "opacity:.5" : ""}`;
          road.append(s);
          if (i < n) { const g = el("span", null, "─".repeat(Math.min(4, P.pos[i + 1] - P.pos[i])) + (P.pos[i + 1] - P.pos[i])); g.style.cssText = "color:#94a3b8"; road.append(g); }
        }
        parts.push(road);
        const bat = el("div"); bat.style.cssText = "display:flex;gap:2px;margin:6px 0";
        for (let k = 0; k < P.C; k++) { const cell = el("div"); cell.style.cssText = `flex:1;height:18px;border-radius:3px;background:${k < c.f ? "#22c55e" : k < c.f + c.add ? "#facc15" : "#334155"}`; bat.append(cell); }
        parts.push(bat);
        parts.push(el("p", "sub", L(`여기서 ${c.add}칸 채우기(칸당 ${won(P.price[c.st])}원, ${won(c.add * P.price[c.st])}원)`, `Charge ${c.add} here (${won(P.price[c.st])} won each, ${won(c.add * P.price[c.st])} won)`)));
        const r1 = el("div", "row");
        const mb = btn("➖", () => { minus(); open(); }); mb.dataset.go = "minus"; r1.append(mb);
        const pb = btn("➕", () => { plus(); open(); }); pb.dataset.go = "plus"; r1.append(pb);
        const gb = btn(L("▶ 출발", "▶ Depart"), () => { const z = go(); if (z?.short) note = L(`${z.short}칸 모자라요. 이대로면 길에서 멈춰요.`, `${z.short} short. The shuttle would stall.`); else if (z?.done) note = doneMsg(z); open(); }); gb.dataset.go = "go"; r1.append(gb);
        parts.push(r1);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 한 번 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.z?.done ? doneMsg(z.z) : L(`${jo(nm(c.friend), "이", "가")} ${z.b}칸 채우고 출발했어요. "싼 데서는 다음 싼 데까지 갈 만큼 넉넉히."`, `${nm(c.friend)} charges ${z.b} and departs. "At a cheap charger, take enough to reach the next cheap one."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 6~9시, 둔산 탄방 전기 마을버스 배차실에서 충전 계획을 짤 알바를 찾아요.", "Thursdays 06:00-09:00, the Dunsan-Tanbang e-shuttle depot needs someone to plan charging."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 충전 계획은 끝났어요. 첫차가 조용히 미끄러져 나간다.", "This week's plans are done. The first shuttle glides out quietly."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("배차실 알바는 6~9시예요.", "The depot shift runs 06:00-09:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("둔산 탄방 동네로 가요.", "Head to Dunsan-Tanbang."))); return frame(parts); }
      parts.push(el("p", null, L("배차실장님: \"충전소마다 전기값이 시간대 따라 달라. 매번 가득 채우면 비싼 데서도 많이 사고, 딱 다음까지만 채우면 싼 데를 그냥 지나쳐. 종점까지 전기값이 제일 적게 짜 줘.\"", "Dispatch chief: \"Every charger has its own rate. Fill up every time and you buy a lot at the pricey ones; charge only to the next stop and you skip the cheap ones. Plan the lowest total to the terminal.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🚎 노선표 받기", "🚎 Take the route sheets"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚎", color: "#fde047", t: L("마을버스 충전 계획 중", "Planning shuttle charging"), m: L(`노선 ${S.cur.i + 1}/2`, `Route ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 9) return null;
      return { ic: "🚎", color: "#fde047", t: L("전기 마을버스 충전 계획 알바", "E-shuttle charging planner"), m: L("목 6~9시, 둔산 탄방", "Thu 06:00-09:00, Dunsan-Tanbang"), go: open, later: h() < 4 };
    });
    K.busCharge = { open, start, plus, minus, go, undo, reset, hint, cur, plan, opt, sim, make, get state() { return S; } };
  });
})();
