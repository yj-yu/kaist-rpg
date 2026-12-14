/* campus-flyerroute.js: 🗞️ 대전역 중앙시장 상인회 전단지 돌리기. 화요일 15~19시, 대전역 시장 동네에서 주마다 한 번.
   - 골목 지도(5x5, 6x6)에 가게 칸과 막힌 칸(공사, 짐)이 있다. 상인회 사무실(출발)에서 시작해 옆 칸으로만 걸으며 모든 가게에 딱 한 번씩 들른다.
   - 지나온 칸은 다시 밟을 수 없다(전단지가 두 장 들어가면 항의가 온다). 막히면 한 칸 무르기나 처음부터.
   - 판은 출발에서 모든 가게를 한 번씩 도는 길이 있는 것만, 그리고 "막다른 칸"이 있어 아무렇게나 걸으면 막히는 것만 낸다(깊이 우선).
   - 무른 횟수(처음부터는 지나온 칸 수만큼)가 3번 이하면 판마다 별 하나(최대 둘).
   - 친구(우정 1단계)와 오면 판마다 한 번, 지금 자리에서 끝까지 갈 수 있으면 다음 칸을, 아니면 막혔다고 알려 준다(why flyerRoute, 우정 +2, 별 둘 +3). 수고비 12000 + 별마다 2500.
   이벤트 flyerRoute {stars, friend, first, pay}
   API: KRPG.flyerRoute = {open(), start(friend), step(i), undo(), reset(), hint(), cur(), finish, make, state}
   저장 "kaist.flyerroute.v1"  끄기 ?flyerroute=0, 시험 ?flyerrouteany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]flyerroute=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.flyerroute.v1", ANY = /[?&]flyerrouteany=1\b/.test(location.search), PLACE = "station-market";
  const SHOPS = ["🥬", "🐟", "🍞", "🧦", "🍗", "🥢", "🧂", "👟", "🍎", "🧺", "☕", "📿", "🌶️", "🍡"];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const nb = (W, i) => { const x = i % W, y = (i / W) | 0, o = []; if (y > 0) o.push(i - W); if (y < W - 1) o.push(i + W); if (x > 0) o.push(i - 1); if (x < W - 1) o.push(i + 1); return o; };
  // P = {W, block:[0/1], start}. path(칸 목록)에서 이어 모든 열린 칸을 한 번씩 도는 남은 길. 없으면 null
  function finish(P, path) {
    const open = P.block.reduce((t, b) => t + (b ? 0 : 1), 0), seen = new Set(path), p = path.slice();
    let steps = 0;
    const go = () => {
      if (p.length === open) return true;
      if (++steps > 200000) return false;
      const at = p[p.length - 1];
      // 갈 곳이 적은 칸부터(워른스도르프)
      const nx = nb(P.W, at).filter(j => !P.block[j] && !seen.has(j)).sort((a, b) => nb(P.W, a).filter(j => !P.block[j] && !seen.has(j)).length - nb(P.W, b).filter(j => !P.block[j] && !seen.has(j)).length);
      for (const j of nx) { seen.add(j); p.push(j); if (go()) return true; p.pop(); seen.delete(j); }
      return false;
    };
    return go() ? p.slice(path.length) : null;
  }
  // 아무렇게나(번호 작은 쪽 먼저) 걸으면 막히는지
  function naiveStuck(P) {
    const seen = new Set([P.start]); let at = P.start, n = 1; const open = P.block.reduce((t, b) => t + (b ? 0 : 1), 0);
    while (n < open) { const nx = nb(P.W, at).filter(j => !P.block[j] && !seen.has(j)); if (!nx.length) return true; at = nx[0]; seen.add(at); n++; }
    return false;
  }
  function make(seed) {
    let v = mix("fr" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let k = 0; k < 2; k++) {
      const W = 5 + k, N = W * W;
      for (let t = 0; t < 400; t++) {
        const block = Array(N).fill(0), nbk = 2 + R(3); for (let j = 0; j < nbk; j++) block[R(N)] = 1;
        const free = block.map((b, i) => b ? -1 : i).filter(i => i >= 0), start = free[R(free.length)];
        const P = { W, block, start };
        if (!naiveStuck(P) || !finish(P, [start])) continue;
        out.push({ ...P, shop: free.map(() => R(SHOPS.length)) }); break;
      }
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 19);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.path = [c.ps[c.i].start]; c.back = 0; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const openCount = P => P.block.reduce((t, b) => t + (b ? 0 : 1), 0);
    function step(i) {
      const c = S.cur; i = +i; if (!c) return null; const P = c.ps[c.i], at = c.path[c.path.length - 1];
      if (P.block[i] || c.path.includes(i) || !nb(P.W, at).includes(i)) return null;
      c.path.push(i); save();
      if (c.path.length < openCount(P)) { const stuck = !nb(P.W, i).some(j => !P.block[j] && !c.path.includes(j)); return { stuck }; }
      const st = c.back <= 3 ? 1 : 0, res = { done: true, back: c.back, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 2500 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("시장 전단지 돌리기", "Market flyers"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "flyerRoute");
      K.rpg?.addXP?.(20 + stars * 12, L("전단지 돌리기", "Flyer route"));
      K.emit("flyerRoute", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function undo() { const c = S.cur; if (!c || c.path.length < 2) return false; c.path.pop(); c.back++; save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; c.back += c.path.length - 1; fresh2(c); save(); return true; }
    const fresh2 = c => { c.path = [c.ps[c.i].start]; };
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const f = finish(c.ps[c.i], c.path); c.hinted = c.i; save();
      if (!f) return { stuck: true };
      return { i: f[0], z: step(f[0]) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "flyerroute"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🗞️ 중앙시장 전단지 돌리기", "🗞️ Market flyer route")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`가게마다 한 장씩, 빠짐없이 돌렸어요(무른 횟수 ${z.back}). 상인회장님이 식혜 한 병을 건넨다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `One flyer per shop, none missed (${z.back} steps undone). The association head hands you a bottle of sikhye. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`이 골목은 다 돌렸어요(무른 횟수 ${z.back}). 다음 골목.`, `This block is done (${z.back} steps undone). Next block.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], W = P.W, at = c.path[c.path.length - 1], free = P.block.map((b, i) => b ? -1 : i).filter(i => i >= 0);
        parts.push(el("p", "letter", L(`골목 ${c.i + 1}/2. 옆 칸으로만 걸어 모든 가게에 한 번씩. 지나온 칸은 다시 못 가요. ${c.path.length}/${free.length}곳, 무른 횟수 ${c.back}.`, `Block ${c.i + 1}/2. Step to neighboring cells only and visit every shop once. No revisits. ${c.path.length}/${free.length} shops, ${c.back} steps undone.`)));
        const sz = W === 5 ? 54 : 46, g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(${W},${sz}px);gap:3px;justify-content:center;margin:6px 0`;
        for (let i = 0; i < W * W; i++) {
          const b = el("button"); b.type = "button"; const k = c.path.indexOf(i), can = !P.block[i] && k < 0 && nb(W, at).includes(i);
          if (P.block[i]) { b.textContent = "🚧"; b.disabled = true; }
          else if (i === at) b.textContent = "🧍";
          else if (k >= 0) b.textContent = String(k + 1);
          else b.textContent = SHOPS[P.shop[free.indexOf(i)]];
          if (!P.block[i]) b.dataset.cell = i;
          b.style.cssText = `width:${sz}px;height:${sz}px;border-radius:6px;font-size:${k >= 0 && i !== at ? 15 : 22}px;font-weight:700;color:#1c1917;border:2px solid ${can ? "#fbbf24" : "#57534e"};background:${P.block[i] ? "#44403c" : i === P.start ? "#fde68a" : k >= 0 ? "#a3e635" : "#e7e5e4"}`;
          b.onclick = () => { const z = step(i); if (z?.done) note = doneMsg(z); else if (z?.stuck) note = L("여기서 더 갈 데가 없어요. 무르거나 처음부터 해 보세요.", "Nowhere left to go from here. Undo or start over."); open(); };
          g.append(b);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 한 칸 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = z.stuck ? L(`${jo(nm(c.friend), "이", "가")} 지도를 보더니 고개를 젓는다. "이 길로는 다 못 돌아. 몇 칸 되돌아가."`, `${nm(c.friend)} looks at the map and shakes their head. "You can't finish from here. Back up a few."`) : z.z?.done ? doneMsg(z.z) : L(`${jo(nm(c.friend), "이", "가")} 앞장서 한 칸 걸었어요. "막다른 가게는 먼저 들르거나 맨 끝에."`, `${nm(c.friend)} leads one step. "Dead-end shops go first or last."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 15~19시, 대전역 중앙시장 상인회에서 행사 전단지 돌릴 사람을 찾아요.", "Tuesdays 15:00-19:00, the Central Market merchants' association needs someone to hand out flyers."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 전단지는 다 돌렸어요. 가게마다 한 장씩 붙어 있다.", "This week's flyers are out. One on every shop."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("전단지 일은 15~19시예요.", "Flyer hours are 15:00-19:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("대전역 시장 동네로 가야 해요. 지하철 대전역에서 내려요.", "Head to the Daejeon Station market area. Take the subway to Daejeon Station."))); return frame(parts); }
      parts.push(el("p", null, L("상인회장님: \"가게마다 딱 한 장씩. 두 장 넣으면 종이 아깝다고 한 소리 듣고, 빠뜨리면 서운하다고 한 소리 들어. 골목이 좁아서 한 번 지나간 데는 다시 못 지나가. 구석 가게를 언제 들를지 먼저 생각해.\"", "Association head: \"One per shop. Two and they complain about the paper, none and they feel left out. The alleys are narrow, so no walking back through. Think about when to hit the corner shops.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🗞️ 전단지 받기", "🗞️ Take the flyers"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🗞️", color: "#fde68a", t: L("전단지 돌리는 중", "Handing out flyers"), m: L(`골목 ${S.cur.i + 1}/2`, `Block ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 19) return null;
      return { ic: "🗞️", color: "#fde68a", t: L("중앙시장 전단지", "Market flyers"), m: L("화 15~19시, 대전역 시장", "Tue 15:00-19:00, Station market"), go: open, later: h() < 13 };
    });
    K.flyerRoute = { open, start, step, undo, reset, hint, cur, finish, make, get state() { return S; } };
  });
})();
