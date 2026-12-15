/* campus-raillight.js: 🎑 산업디자인학과동(N25) 졸업 전시 조명 레일 알바. 화요일 15~18시, 주마다 한 번, 건물 카드.
   - 전시장 바닥은 칸, 작품이 놓인 칸이 있다. 천장 조명 레일 하나는 가로 한 줄 또는 세로 한 줄 전체를 비춘다.
   - 모든 작품을 비추는 가장 적은 레일 수(줄 덮개, 쾨니그 정리). 판 둘(5x6, 6x7).
   - "아직 어두운 작품이 가장 많은 줄부터"(greedy)는 하나 더 쓰는 판만 낸다.
   - 왼쪽(가로)과 위(세로) 레일 단추로 켜고 끈다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 가까운 최소 답 쪽으로 레일 하나를 바꿔 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 railLight {stars, friend, first, pay}
   API: KRPG.railLight = {open(), start(friend), tap(k), check(), reset(), hint(), cur(), dark, best, greedy, make, state}
   저장 "kaist.raillight.v1"  끄기 ?raillight=0, 시험 ?raillightany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]raillight=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.raillight.v1", ANY = /[?&]raillightany=1\b/.test(location.search), CODE = "N25";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const bits = x => { let c = 0; while (x) { c += x & 1; x >>>= 1; } return c; };

  // P: {r 줄, c 칸, art[] 작품 칸 번호}. sel 비트: 0..r-1 가로 레일, r..r+c-1 세로 레일
  const lit = (P, sel, i) => { const y = (i / P.c) | 0, x = i % P.c; return !!(sel >> y & 1 || sel >> (P.r + x) & 1); };
  const dark = (P, sel) => P.art.filter(i => !lit(P, sel, i)).length;
  function best(P) {
    // 가로 레일을 정하면 남은 작품의 세로 레일은 정해진다
    let bk = P.r + P.c + 1, sols = [];
    for (let rs = 0; rs < 1 << P.r; rs++) {
      let s = rs; for (const i of P.art) if (!(rs >> ((i / P.c) | 0) & 1)) s |= 1 << (P.r + i % P.c);
      const k = bits(s); if (k > bk) continue; if (k < bk) { bk = k; sols = []; } sols.push(s);
    }
    return { k: bk, sols };
  }
  function greedy(P) {
    let sel = 0, k = 0;
    while (dark(P, sel)) {
      let bj = -1, bv = 0; for (let j = 0; j < P.r + P.c; j++) { if (sel >> j & 1) continue; const v = dark(P, sel) - dark(P, sel | 1 << j); if (v > bv) { bv = v; bj = j; } }
      sel |= 1 << bj; k++;
    }
    return k;
  }
  function make(seed) {
    let v = mix("rl" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (r, c, na) => {
      for (let t = 0; t < 6000; t++) {
        const s = new Set(); while (s.size < na) s.add(R(r * c));
        const P = { r, c, art: [...s].sort((a, b) => a - b) }, B = best(P);
        if (B.k < 3 || greedy(P) <= B.k) continue;
        return { ...P, opt: B.k, sol: B.sols[0] };
      }
      return null;
    };
    const p = one(5, 6, 9), q = one(6, 7, 12);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, sel: 0, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(k) { const c = S.cur; k = +k; if (!c) return null; const P = c.ps[c.i]; if (!(k >= 0 && k < P.r + P.c)) return null; c.sel ^= 1 << k; save(); return !!(c.sel >> k & 1); }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = dark(P, c.sel), k = bits(c.sel);
      if (left || k > P.opt) { c.miss++; save(); return { left, more: k, opt: P.opt, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.sel = 0;
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("졸업 전시 조명 알바", "Grad show lighting shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "railLight");
      K.rpg?.addXP?.(20 + stars * 12, L("전시 조명 레일", "Exhibit light rails"));
      K.emit("railLight", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.sel = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let t = P.sol, bd = 99; for (const s of best(P).sols) { const dd = bits(s ^ c.sel); if (dd < bd) { bd = dd; t = s; } }
      const diff = t ^ c.sel; if (!diff) return null;
      const pick = (c.sel & diff) || diff, k = 31 - Math.clz32(pick & -pick);
      c.sel ^= 1 << k; c.hinted = c.i; save(); return { k, on: !!(c.sel >> k & 1), row: k < P.r, n: k < P.r ? k + 1 : k - P.r + 1 };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "raillight"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎑 졸업 전시 조명 레일", "🎑 Grad show light rails")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`레일 불이 켜지자 작품마다 그림자가 또렷해진다. 전시 담당 조교가 "전기세 아꼈다"며 웃는다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The rails light up and every piece casts a crisp shadow. The exhibit TA laughs, "We saved on power." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 전시실은 맞아요. 다음 전시실.", "This room is right. Next room.");
    const why = z => z.left ? L(`아직 어두운 작품이 ${z.left}점 있어요.`, `${z.left} pieces are still dark.`) : L(`다 밝지만 레일이 ${z.more}개예요. ${z.opt}개로도 돼요.`, `All lit, but with ${z.more} rails. ${z.opt} is enough.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], art = new Set(P.art);
        parts.push(el("p", "letter", L(`전시실 ${c.i + 1}/2. 왼쪽 단추는 가로 레일, 위 단추는 세로 레일. 레일 하나가 그 줄 전체를 비춰요. 모든 작품(🗿)을 비추되 레일은 가장 적게. 켠 레일 ${bits(c.sel)}개, 틀린 점검 ${c.miss}번.`, `Room ${c.i + 1}/2. Left buttons are row rails, top buttons are column rails. Each rail lights its whole line. Light every piece (🗿) with the fewest rails. ${bits(c.sel)} rails on, wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:34px repeat(${P.c},1fr);gap:2px;max-width:${P.c * 44 + 40}px;margin:6px auto`;
        g.append(el("div"));
        const rail = (k, txt) => { const on = !!(c.sel >> k & 1), b = el("button", null, txt); b.type = "button"; b.dataset.rail = k; b.style.cssText = `padding:4px 0;font-size:13px;font-weight:900;border-radius:5px;color:${on ? "#0f172a" : "#e2e8f0"};background:${on ? "#fde047" : "#334155"};border:1px solid #64748b`; b.onclick = () => { tap(k); open(); }; return b; };
        for (let x = 0; x < P.c; x++) g.append(rail(P.r + x, "↓"));
        for (let y = 0; y < P.r; y++) {
          g.append(rail(y, "→"));
          for (let x = 0; x < P.c; x++) {
            const i = y * P.c + x, l = lit(P, c.sel, i), a = art.has(i), q = el("div", null, a ? "🗿" : ""); q.dataset.cell = i;
            q.style.cssText = `aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:18px;border-radius:4px;background:${l ? "#fef9c3" : a ? "#7f1d1d" : "#1e293b"};border:1px solid #475569`;
            g.append(q);
          }
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 끄기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${z.row ? "가로" : "세로"} ${z.n}번 레일을 ${z.on ? "켰어요" : "껐어요"}. "작품 많은 줄부터 켜면 외톨이 작품 몇 개가 레일을 하나씩 잡아먹어. 외톨이를 누가 맡을지부터 정해."`, `${nm(c.friend)} turns ${z.on ? "on" : "off"} ${z.row ? "row" : "column"} rail ${z.n}. "Light the busiest line first and the loners each eat a rail. Decide who covers the loners first."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 15~18시, 산업디자인학과 졸업 전시 조명을 맞출 학생을 찾아요.", "Tuesdays 15:00-18:00, the Industrial Design grad show needs a student to set up the lighting."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 전시 조명은 다 맞췄어요. 작품마다 그림자가 또렷하다.", "This week's lighting is done. Every piece casts a crisp shadow."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("전시 조명 알바는 15~18시예요.", "The lighting shift runs 15:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("전시 담당 조교: \"천장 레일 하나가 한 줄을 통째로 비춰. 작품이 다 보이게, 레일은 가장 적게 켜 줘. 작품 많은 줄부터 켜면 꼭 하나가 더 들더라.\"", "Exhibit TA: \"Each ceiling rail lights a whole line. Light every piece with the fewest rails. Starting from the busiest line always takes one extra.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🎑 전시장 도면 받기", "🎑 Take the floor plans"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#raillight-card")?.remove();
      const box = el("div", "fact"); box.id = "raillight-card";
      const b = btn(L("🎑 졸업 전시 조명 알바", "🎑 Grad show lighting shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🎑", color: "#fde047", t: L("전시 조명 맞추는 중", "Setting exhibit lights"), m: L(`전시실 ${S.cur.i + 1}/2`, `Room ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🎑", color: "#fde047", t: L("졸업 전시 조명 알바", "Grad show lighting shift"), m: L("화 15~18시, 산업디자인학과동(N25)", "Tue 15:00-18:00, N25"), go: open, later: h() < 13 };
    });
    K.railLight = { open, start, tap, check, reset, hint, cur, dark, best, greedy, make, get state() { return S; } };
  });
})();
