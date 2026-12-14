/* campus-cartsplit.js: 🛞 유성 장터 어르신 장바구니 배달 봉사. 일요일 10~13시, 주마다 한 번, 유성 온천역 근처 300m 안.
   - 배달할 장바구니마다 다녀오는 시간(분)이 있다. 손수레 셋(나, 상인회 봉사자 둘)에 나눠 실어 마지막 손수레가 가장 빨리 돌아오게(최소 완료 시간, makespan).
   - "오래 걸리는 집부터 지금 가장 한가한 손수레에"(LPT) 나누면 최소보다 2분 이상 늦는 판만 낸다. 판 둘(장바구니 7개, 9개).
   - 손수레 단추로 고른 수레에 장바구니를 누르면 실림, 같은 수레에서 다시 누르면 내림. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 장바구니 하나를 최소 답 쪽 손수레로 옮겨 준다(why cartSplit, 우정 +2, 별 둘 +3). 봉사 2시간.
   이벤트 cartSplit {stars, friend, first}
   API: KRPG.cartSplit = {open(), start(friend), pick(c), tap(k), check(), reset(), hint(), cur(), span, best, lpt, make, state}
   저장 "kaist.cartsplit.v1"  끄기 ?cartsplit=0, 시험 ?cartsplitany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cartsplit=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.cartsplit.v1", ANY = /[?&]cartsplitany=1\b/.test(location.search), PLACE = "yuseong-center";
  const HOUSE = [["경로당", "Seniors' center"], ["꽃집 옆 빌라", "Villa by the florist"], ["약국 위층", "Above the pharmacy"], ["온천 여관 뒤", "Behind the spa inn"], ["세탁소 골목", "Laundry alley"], ["정류장 앞 아파트", "Apartment by the stop"], ["떡집 2층", "Above the rice cake shop"], ["공원 옆 주택", "House by the park"], ["우체국 뒤 빌라", "Villa behind the post office"], ["천변 아파트", "Streamside apartment"]];
  const CART = [["내 손수레", "My cart"], ["봉사자 1", "Volunteer 1"], ["봉사자 2", "Volunteer 2"]], COL = ["#fca5a5", "#93c5fd", "#86efac"], NC = 3;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // P: {w[] 분}, a[k] 손수레(0..2, -1 안 실음). 손수레별 합과 가장 큰 값
  const loads = (P, a) => { const s = Array(NC).fill(0); P.w.forEach((x, k) => { if (a[k] >= 0) s[a[k]] += x; }); return s; };
  const span = (P, a) => Math.max(...loads(P, a));
  function best(P) {
    const n = P.w.length, ord = [...Array(n).keys()].sort((x, y) => P.w[y] - P.w[x]), s = Array(NC).fill(0), a = Array(n).fill(-1);
    let bk = P.w.reduce((x, y) => x + y, 0) + 1, ba = null; const lb = Math.max(Math.ceil((bk - 1) / NC), ...P.w);
    const go = i => {
      if (bk === lb) return;
      if (i === n) { const m = Math.max(...s); if (m < bk) { bk = m; ba = a.slice(); } return; }
      const k = ord[i], seen = new Set();
      for (let c = 0; c < NC; c++) {
        if (seen.has(s[c]) || s[c] + P.w[k] >= bk) continue; seen.add(s[c]);
        s[c] += P.w[k]; a[k] = c; go(i + 1); s[c] -= P.w[k]; a[k] = -1;
      }
    };
    go(0); return { k: bk, a: ba };
  }
  function lpt(P) {
    const s = Array(NC).fill(0), ord = [...P.w.keys()].sort((x, y) => P.w[y] - P.w[x] || x - y);
    for (const k of ord) { let c = 0; for (let q = 1; q < NC; q++) if (s[q] < s[c]) c = q; s[c] += P.w[k]; }
    return Math.max(...s);
  }
  function make(seed) {
    let v = mix("cs" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = n => {
      for (let t = 0; t < 4000; t++) {
        const w = Array.from({ length: n }, () => 4 + R(14)), P = { w }, B = best(P);
        if (lpt(P) - B.k < 2) continue;
        const hs = [...HOUSE.keys()]; for (let i = hs.length - 1; i > 0; i--) { const j = R(i + 1); [hs[i], hs[j]] = [hs[j], hs[i]]; }
        return { w, h: hs.slice(0, n), best: B.k, sol: B.a };
      }
      return null;
    };
    const p = one(7), q = one(9);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.a = Array(c.ps[c.i].w.length).fill(-1); };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, c: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function pick(c) { if (!S.cur) return null; c = +c; if (!(c >= 0 && c < NC)) return null; S.cur.c = c; save(); return c; }
    function tap(k) { const c = S.cur; k = +k; if (!c || !(k >= 0 && k < c.a.length)) return null; c.a[k] = c.a[k] === c.c ? -1 : c.c; save(); return c.a[k]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = c.a.filter(x => x < 0).length, m = span(P, c.a);
      if (left || m > P.best) { c.miss++; save(); return { left, span: m, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "cartSplit");
      K.rpg?.addXP?.(25 + stars * 12, L("장터 장바구니 배달 봉사", "Market basket delivery volunteering"));
      K.emit("cartSplit", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      // 손수레 이름표를 바꿔 지금 것과 가장 많이 겹치게 맞춘 최소 답에서 다른 장바구니 하나를 옮김
      const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
      let bp = perms[0], bs = -1; for (const p of perms) { const s = P.sol.filter((x, k) => p[x] === c.a[k]).length; if (s > bs) { bs = s; bp = p; } }
      const k = P.sol.findIndex((x, q) => bp[x] !== c.a[q]); if (k < 0) return null;
      c.a[k] = bp[P.sol[k]]; c.hinted = c.i; save(); return { k, to: c.a[k] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cartsplit"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🛞 장터 장바구니 배달", "🛞 Market basket delivery")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const hn = (P, k) => L(HOUSE[P.h[k]][0], HOUSE[P.h[k]][1]), cn = c => L(CART[c][0], CART[c][1]);
    const doneMsg = z => z.end ? L(`마지막 손수레가 돌아오자 상인회 회장님이 식혜를 한 잔씩 따라 준다. 별 ${z.end.stars}개, 봉사 2시간.`, `When the last cart is back, the market association head pours everyone a cup of sikhye. ${z.end.stars} stars, 2 volunteer hours.`) : L("이번 장바구니는 다 돌았어요. 다음 묶음.", "This round is delivered. Next batch.");
    const why = z => z.left ? L(`아직 안 실은 장바구니가 ${z.left}개예요.`, `${z.left} baskets not loaded yet.`) : L(`마지막 손수레가 ${z.span}분에 돌아와요. ${z.best}분까지 당길 수 있어요.`, `The last cart is back at ${z.span} min. It can be ${z.best}.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], s = loads(P, c.a), m = Math.max(...s);
        parts.push(el("p", "letter", L(`묶음 ${c.i + 1}/2. 손수레를 고르고 장바구니를 누르면 실려요. 같은 수레로 다시 누르면 내려요. 손수레 셋이 한꺼번에 떠나니, 마지막 수레가 돌아오는 시간을 가장 짧게. 지금 ${m}분, 틀린 점검 ${c.miss}번.`, `Batch ${c.i + 1}/2. Pick a cart, then tap baskets to load them. Tap again with the same cart to unload. All three carts leave together, so make the last one back as early as possible. Now ${m} min, wrong checks: ${c.miss}.`)));
        const r1 = el("div", "row");
        for (let q = 0; q < NC; q++) { const b = btn(`${c.c === q ? "✅ " : ""}${cn(q)}: ${s[q]}${L("분", "m")}`, () => { pick(q); open(); }); b.dataset.cart = q; b.style.cssText = `color:#0f172a;background:${COL[q]};border:${c.c === q ? "3px solid #fde047" : "1px solid #475569"};font-weight:800`; r1.append(b); }
        parts.push(r1);
        const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:4px;max-width:360px;margin:6px auto";
        P.w.forEach((x, k) => {
          const b = el("button"); b.type = "button"; b.dataset.job = k;
          b.innerHTML = `<b style="font-size:16px">${x}${L("분", "m")}</b><br><small>${hn(P, k)}</small>`;
          b.style.cssText = `padding:6px 2px;border-radius:6px;color:#0f172a;border:1px solid #475569;background:${c.a[k] >= 0 ? COL[c.a[k]] : "#f1f5f9"}`;
          b.onclick = () => { tap(k); open(); }; g.append(b);
        });
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 내리기", "🔄 Unload all"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) { const hh = hn(c.ps[c.i], z.k); note = L(`${jo(nm(c.friend), "이", "가")} ${hh} 장바구니를 ${cn(z.to)}에 옮겨 실었어요. "먼 집부터 한가한 수레에 넣다 보면 끝에 자투리가 남아. 합이 딱 맞는 짝을 찾아봐."`, `${nm(c.friend)} moves the ${hh} basket to ${cn(z.to)}. "Long trips first to the idlest cart leaves scraps at the end. Look for groups that add up evenly."`); } open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 10~13시, 유성 장터 상인회가 어르신 장바구니를 집까지 날라 줄 봉사자를 찾아요.", "Sundays 10:00-13:00, the Yuseong market association needs volunteers to cart seniors' shopping home."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 배달은 끝났어요. 손수레가 가게 앞에 나란히 서 있다.", "This week's deliveries are done. The carts stand in a row by the shop."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("배달 봉사는 10~13시예요.", "Deliveries run 10:00-13:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("유성 온천역 근처 장터로 가요.", "Head to the market near Yuseong Spa Station."))); return frame(parts); }
      parts.push(el("p", null, L("상인회 회장님: \"손수레가 셋이야. 다 같이 출발해서 마지막 수레가 돌아와야 점심을 먹지. 먼 집부터 한가한 수레에 넣으면 꼭 몇 분씩 늦더라. 잘 나눠 봐.\"", "Market association head: \"We have three carts. They all leave together, and lunch waits for the last one back. Putting the far houses on the idlest cart always runs a few minutes late. Split them well.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🛞 배달 목록 받기", "🛞 Take the delivery list"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🛞", color: "#fca5a5", t: L("장바구니 나눠 싣는 중", "Loading baskets"), m: L(`묶음 ${S.cur.i + 1}/2`, `Batch ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🛞", color: "#fca5a5", t: L("장터 장바구니 배달 봉사", "Market basket delivery volunteering"), m: L("일 10~13시, 유성 온천", "Sun 10:00-13:00, Yuseong Spa"), go: open, later: h() < 8 };
    });
    K.cartSplit = { open, start, pick, tap, check, reset, hint, cur, span, best, lpt, make, get state() { return S; } };
  });
})();
