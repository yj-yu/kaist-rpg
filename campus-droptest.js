/* campus-droptest.js: 🔩 응용공학동(W1) 시편 낙하 시험 알바. 금요일 9~12시, 주마다 한 번, 건물 카드.
   - 높이 단계 1..n 가운데 시편이 안 깨지는 가장 높은 단(0..n)을 찾는다. 깨진 시편은 다시 못 쓴다.
   - 시편 수와 낙하 횟수 예산은 딱 최적(e개, r번으로 가릴 수 있는 단 수 = C(r,1)+...+C(r,e))만큼.
   - 결과는 심술 시험기가 정한다: 낙하마다 깨짐과 버팀 가운데 남은 일을 더 어렵게 만드는 쪽(예산으로 못 가리면 그쪽).
     그래서 반씩 가르기(이분 탐색)나 한 단씩 오르기로는 예산을 넘긴다.
   - 판 둘(시편 둘에 22~28단 낙하 일곱 번, 시편 셋에 33~41단 낙하 여섯 번). 단을 눌러 떨어뜨린다. 가려지면 판 끝.
   - 시편이 다 깨지거나 낙하 예산을 다 쓰면 틀림 한 번, 판 다시. 틀림 한 번까지면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 맞는 높이에서 대신 떨어뜨려 준다(이미 못 가리는 판이면 처음부터 다시 놓고). 수고비 12000 + 별마다 3000.
   이벤트 dropTest {stars, friend, first, pay}
   API: KRPG.dropTest = {open(), start(friend), drop(h), hint(), cur(), cover, need, judge, bisect, make, state}
   저장 "kaist.droptest.v1"  끄기 ?droptest=0, 시험 ?droptestany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]droptest=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.droptest.v1", ANY = /[?&]droptestany=1\b/.test(location.search), CODE = "W1";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 시편 e개, 낙하 r번으로 가릴 수 있는 모르는 단 수
  function cover(e, r) { let s = 0, c = 1; for (let i = 1; i <= e; i++) { c = c * (r - i + 1) / i; if (c <= 0) break; s += c; } return Math.round(s); }
  // 모르는 단 m개, 시편 e개로 꼭 가리는 데 드는 최소 낙하 수(e=0이고 m>0이면 Infinity)
  function need(e, m) { if (m <= 0) return 0; if (e <= 0) return Infinity; let r = 0; while (cover(e, r) < m) r++; return r; }
  // 심술 시험기: 낮은 쪽 lo(버틴 가장 높은 단), 높은 쪽 hi(깨진 가장 낮은 단), 남은 시편 e, 이 낙하 뒤 남는 낙하 r, 높이 h, 동전 tie
  function judge(lo, hi, e, r, h, tie) {
    const bm = h - lo - 1, sm = hi - h - 1;
    const bBad = bm > cover(e - 1, r), sBad = sm > cover(e, r);
    if (bBad !== sBad) return bBad;
    const bn = need(e - 1, bm), sn = need(e, sm);
    if (bn !== sn) return bn > sn;
    if (bm !== sm) return bm > sm;
    return !!tie;
  }
  // 반씩 가르기(시편 하나 남으면 한 단씩)로 심술 시험기 상대 낙하 수
  function bisect(e, n) {
    let lo = 0, hi = n + 1, k = 0;
    while (hi - lo > 1) { if (!e) return Infinity; const h = e > 1 ? (lo + hi) >> 1 : lo + 1; k++; const br = judge(lo, hi, e, 99, h, 0); if (br) { hi = h; e--; } else lo = h; }
    return k;
  }
  function make(seed) {
    let v = mix("dt" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (e, lo, hi) => { const n = lo + R(hi - lo + 1), r = need(e, n); return { e, n, r, seed: R(1 << 20) }; };
    const ps = [one(2, 22, 28), one(3, 33, 41)];
    return ps.every(p => bisect(p.e, p.n) > p.r && p.n > p.r) ? ps : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { const P = c.ps[c.i]; c.lo = 0; c.hi = P.n + 1; c.e = P.e; c.used = 0; c.log = []; c.tick = 0; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function finish(c) {
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, safe: c.lo, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("시편 낙하 시험 알바", "Specimen drop test shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "dropTest");
      K.rpg?.addXP?.(20 + stars * 12, L("시편 낙하 시험", "Specimen drop test"));
      K.emit("dropTest", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function drop(x) {
      const c = S.cur; x = +x; if (!c) return null; const P = c.ps[c.i];
      if (!(x > c.lo && x < c.hi) || c.e <= 0) return null;
      c.used++; const left = P.r - c.used, br = judge(c.lo, c.hi, c.e, left, x, (P.seed >> (c.tick++ % 20)) & 1);
      if (br) { c.hi = x; c.e--; } else c.lo = x;
      c.log.push([x, br ? 1 : 0]);
      if (c.hi - c.lo === 1) return { h: x, broke: br, ...finish(c) };
      if (c.e <= 0 || c.used >= P.r) { c.miss++; const why = c.e <= 0 ? "out" : "budget"; fresh(c); save(); return { h: x, broke: br, fail: why, miss: c.miss }; }
      save(); return { h: x, broke: br };
    }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let rew = false; if (c.hi - c.lo - 1 > cover(c.e, P.r - c.used)) { fresh(c); rew = true; }
      const x = Math.min(c.hi - 1, c.lo + cover(c.e - 1, P.r - c.used - 1) + 1);
      c.hinted = c.i; save(); const z = drop(x); return z ? { ...z, rew } : null;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "droptest"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🔩 시편 낙하 시험", "🔩 Specimen drop test")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const said = z => {
      if (!z) return null;
      const a = z.broke ? L(`${z.h}단에서 쨍, 깨졌어요.`, `Crack. It broke at step ${z.h}.`) : L(`${z.h}단에서 버텼어요.`, `It survived step ${z.h}.`);
      if (z.end) return a + " " + L(`시험 보고서 끝. 안전 높이는 ${z.safe}단. 교수님 조교가 "시편 아껴 줘서 고마워" 한다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `Report done. The safe height is step ${z.safe}. The TA says, "Thanks for saving specimens." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`);
      if (z.done) return a + " " + L(`안전 높이는 ${z.safe}단으로 가려졌어요. 다음 판.`, `Safe height pinned at step ${z.safe}. Next batch.`);
      if (z.fail === "out") return a + " " + L("시편이 다 깨졌는데 아직 못 가렸어요. 새 시편으로 처음부터.", "All specimens broke before it was pinned. Starting over with new ones.");
      if (z.fail === "budget") return a + " " + L("낙하 예산을 다 썼는데 아직 못 가렸어요. 처음부터.", "Drop budget used up before it was pinned. Starting over.");
      return a;
    };
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i];
        parts.push(el("p", "letter", L(`판 ${c.i + 1}/2. 단을 눌러 시편을 떨어뜨려요. 안 깨지는 가장 높은 단을 가리면 끝. 남은 시편 ${"🧪".repeat(c.e)} ${c.e}개, 낙하 ${c.used}/${P.r}번. 틀림 ${c.miss}번.`, `Batch ${c.i + 1}/2. Tap a step to drop a specimen. Pin the highest step where it survives. Specimens left: ${c.e}, drops ${c.used}/${P.r}. Fails: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:repeat(7,1fr);gap:3px;max-width:330px;margin:6px auto";
        for (let x = P.n; x >= 1; x--) {
          const k = el("button", null, String(x)); k.type = "button"; k.dataset.step = x;
          const safe = x <= c.lo, bad = x >= c.hi;
          k.style.cssText = `padding:6px 0;border-radius:6px;font-weight:700;border:1px solid #334155;color:${safe || bad ? "#0f172a" : "#e2e8f0"};background:${safe ? "#86efac" : bad ? "#fca5a5" : "#1e293b"}`;
          if (!safe && !bad) k.onclick = () => { note = said(drop(x)); open(); }; else k.disabled = true;
          g.append(k);
        }
        parts.push(g);
        if (c.log.length) parts.push(el("p", "sub", L("기록: ", "Log: ") + c.log.map(([x, b]) => `${x}${b ? "💥" : "✔"}`).join(" ")));
        const r2 = el("div", "row");
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${z.rew ? "시편을 새로 놓고 " : ""}${z.h}단에서 떨어뜨렸어요. "깨지면 남은 시편으로 아래를 다 훑을 수 있을 만큼만 올라가."`, `${nm(c.friend)} ${z.rew ? "resets the specimens and " : ""}drops from step ${z.h}. "Only climb as high as the leftover specimens can sweep below if it breaks."`) + " " + said(z); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 9~12시, 응용공학동 재료 시험실에서 시편 낙하 시험을 도울 학생을 찾아요.", "Fridays 09:00-12:00, the Applied Engineering materials lab needs a student for specimen drop tests."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 시험은 끝났어요. 깨진 시편 조각이 상자에 쌓여 있다.", "This week's tests are done. Broken specimen bits fill a box."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("낙하 시험은 9~12시예요.", "Drop tests run 09:00-12:00."))); return frame(parts); }
      parts.push(el("p", null, L("조교: \"이 시편이 몇 단까지 안 깨지는지 알아야 해. 시편은 몇 개 없고 장비 예약도 몇 번뿐이야. 반씩 가르다가 시편 다 깨 먹은 사람 많아.\"", "TA: \"We need the highest step this specimen survives. There are only a few specimens and a few machine slots. Plenty of people split it in half and smashed every specimen.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🔩 시편 받기", "🔩 Take the specimens"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#droptest-card")?.remove();
      const box = el("div", "fact"); box.id = "droptest-card";
      const b = btn(L("🔩 시편 낙하 시험 알바", "🔩 Specimen drop test shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🔩", color: "#94a3b8", t: L("시편 떨어뜨리는 중", "Dropping specimens"), m: L(`판 ${S.cur.i + 1}/2`, `Batch ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🔩", color: "#94a3b8", t: L("시편 낙하 시험 알바", "Specimen drop test shift"), m: L("금 9~12시, 응용공학동(W1)", "Fri 09:00-12:00, W1"), go: open, later: h() < 7 };
    });
    K.dropTest = { open, start, drop, hint, cur, cover, need, judge, bisect, make, get state() { return S; } };
  });
})();
