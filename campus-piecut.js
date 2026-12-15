/* campus-piecut.js: 🥧 아름관(N19) 층 생일 파티 파이 나누기 알바(기숙사 자치회). 수요일 15~18시, 주마다 한 번, 건물 카드.
   - 파이 a판을 b명이 똑같이 나눈다. 한 사람 몫을 서로 다른 단위 조각(1/k판)의 합으로 맞춘다(이집트 분수). 조각 종류는 가장 적게.
   - 칼 눈금 때문에 1/D판보다 작게는 못 자른다(판 하나 D 60, 판 둘 D 120).
   - "남은 몫에 들어가는 가장 큰 조각부터"(greedy)는 조각이 하나 더 들거나 눈금보다 잘게 썰어야 하는 판만 낸다.
   - 분모를 적어 조각을 더하고, 조각을 누르면 뺀다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 맞는 조각 하나를 알려 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 pieCut {stars, friend, first, pay}
   API: KRPG.pieCut = {open(), start(friend), add(k), drop(k), check(), reset(), hint(), cur(), solve, greedy, make, state}
   저장 "kaist.piecut.v1"  끄기 ?piecut=0, 시험 ?piecutany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]piecut=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.piecut.v1", ANY = /[?&]piecutany=1\b/.test(location.search), CODE = "N19";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return Math.abs(a); };

  // 남은 몫 num/den에서 a/b 빼기(약분)
  const minus = (n, d, k) => { const x = n * k - d, y = d * k, g = gcd(x, y) || 1; return [x / g, y / g]; };
  // num/den을 k개 이하의 서로 다른 1/d(lo <= d <= D, used 밖)로. 조각 수가 가장 적은 답 하나
  function solve(num, den, D, k, used = []) {
    const go = (n, d, left, lo) => {
      if (n === 0) return []; if (left === 0) return null;
      const from = Math.max(lo, Math.ceil(d / n)), to = Math.min(D, Math.floor(left * d / n));
      for (let x = from; x <= to; x++) { if (used.includes(x)) continue; const [a, b] = minus(n, d, x); if (a < 0) continue; const r = go(a, b, left - 1, x + 1); if (r) return [x, ...r]; }
      return null;
    };
    for (let t = 1; t <= k; t++) { const r = go(num, den, t, 2); if (r) return r; }
    return null;
  }
  // 가장 큰 단위 조각부터(BigInt, 눈금 무시)
  function greedy(num, den) {
    let n = BigInt(num), d = BigInt(den); const out = [];
    while (n > 0n && out.length < 8) { const x = (d + n - 1n) / n; out.push(x); n = n * x - d; d = d * x; }
    return out;
  }
  function make(seed) {
    let v = mix("pc1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (D, kmin) => {
      for (let t = 0; t < 4000; t++) {
        const b = 7 + R(24), a = 3 + R(5); if (a >= b || gcd(a, b) !== 1) continue;
        const s = solve(a, b, D, 4); if (!s || s.length < kmin) continue;
        const g = greedy(a, b); if (g.length <= s.length && g.every(x => x <= BigInt(D))) continue;
        return { a, b, D, opt: s.length, sol: s };
      }
      return null;
    };
    const p = one(60, 3), q = one(120, 3);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  // 지금 조각들의 합과 목표의 차(num/den, 음수면 넘침)
  const rest = (P, ks) => { let n = P.a, d = P.b; for (const k of ks) [n, d] = minus(n, d, k); return [n, d]; };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, ks: [], stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 더하기: 0 됨, 1 이미 있음, 2 눈금 밖, 3 조각 너무 많음
    function add(k) {
      const c = S.cur; k = Math.round(+k); if (!c) return -1; const P = c.ps[c.i];
      if (c.ks.includes(k)) return 1; if (!(k >= 2 && k <= P.D)) return 2; if (c.ks.length >= 6) return 3;
      c.ks.push(k); c.ks.sort((x, y) => x - y); save(); return 0;
    }
    function drop(k) { const c = S.cur; if (!c) return false; const j = c.ks.indexOf(+k); if (j < 0) return false; c.ks.splice(j, 1); save(); return true; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], [n] = rest(P, c.ks);
      if (n !== 0 || c.ks.length > P.opt) { c.miss++; save(); return { over: n < 0, under: n > 0, many: n === 0 ? c.ks.length : 0, opt: P.opt, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.ks = [];
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("생일 파티 파이 나누기 알바", "Birthday pie cutting shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "pieCut");
      K.rpg?.addXP?.(20 + stars * 12, L("파이 나누기", "Pie cutting"));
      K.emit("pieCut", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.ks = []; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], [n, dd] = rest(P, c.ks);
      let s = n > 0 ? solve(n, dd, P.D, P.opt - c.ks.length, c.ks) : null, back = false;
      if (!s || !s.length || s.length + c.ks.length > P.opt) { back = true; c.ks = []; s = P.sol; }
      c.ks.push(s[0]); c.ks.sort((x, y) => x - y); c.hinted = c.i; save(); return { k: s[0], back };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "piecut"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🥧 아름관 생일 파티 파이 나누기", "🥧 N19 birthday pie cutting")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const frac = (n, d) => `${n}/${d}`;
    const doneMsg = z => z.end ? L(`초를 끄자마자 다들 접시를 내민다. 누구 몫이 더 크다는 말이 한 번도 안 나왔다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The candles go out and everyone holds out a plate. Not one "theirs is bigger" all night. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 상은 됐어요. 옆 층 상으로.", "This table is done. On to the next floor's table.");
    const why = z => z.over ? L("조각이 몫보다 커요.", "The slices add up to more than one share.") : z.under ? L("아직 몫이 덜 찼어요.", "The share isn't full yet.") : L(`몫은 맞는데 조각이 ${z.many}종류예요. ${z.opt}종류면 돼요.`, `The share is right, but you used ${z.many} slice sizes. ${z.opt} is enough.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], [n, dd] = rest(P, c.ks);
        parts.push(el("p", "letter", L(`상 ${c.i + 1}/2. 파이 ${P.a}판을 ${P.b}명이 똑같이 나눠요. 한 사람 몫 ${frac(P.a, P.b)}판을 서로 다른 1/k판 조각의 합으로, 조각 종류는 가장 적게. 칼 눈금은 1/${P.D}판까지. 틀린 점검 ${c.miss}번.`, `Table ${c.i + 1}/2. ${P.b} people share ${P.a} pies equally. Make one share, ${frac(P.a, P.b)} of a pie, from different 1/k slices, using as few slice sizes as possible. The knife guide only goes down to 1/${P.D}. Wrong checks: ${c.miss}.`)));
        parts.push(el("p", "sub", n > 0 ? L(`남은 몫: ${frac(n, dd)}판`, `Left to fill: ${frac(n, dd)} of a pie`) : n < 0 ? L(`넘침: ${frac(-n, dd)}판`, `Over by ${frac(-n, dd)} of a pie`) : L("몫이 딱 맞아요.", "The share is exact.")));
        const kr = el("div", "row");
        c.ks.forEach(k => { const b = btn(`1/${k} ✕`, () => { drop(k); open(); }); b.dataset.k = k; b.style.cssText = "background:#b45309;color:#fff;font-weight:800;border-radius:8px;padding:4px 8px"; kr.append(b); });
        if (c.ks.length) parts.push(kr);
        const ir = el("div", "row"), inp = el("input"); inp.type = "number"; inp.min = 2; inp.max = P.D; inp.id = "piecut-k"; inp.placeholder = L("분모 k", "denominator k"); inp.style.cssText = "width:110px;padding:6px;border-radius:8px;font-size:16px";
        const ab = btn(L("🔪 1/k 조각 더하기", "🔪 Add a 1/k slice"), () => { const z = add(inp.value); if (z === 1) note = L("그 크기 조각은 벌써 있어요.", "That slice size is already there."); else if (z === 2) note = L(`2부터 ${P.D}까지만 자를 수 있어요.`, `You can only cut from 2 to ${P.D}.`); else if (z === 3) note = L("조각이 너무 많아요. 몇 개 빼 봐요.", "Too many slices. Take a few out."); open(); }); ab.dataset.go = "add";
        ir.append(inp, ab); parts.push(ir);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 빼기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.back ? "이 조각들로는 안 돼. 처음부터. " : ""}1/${z.k}판을 써. "제일 큰 조각부터 욕심내면 끝에 부스러기만 남아. 남은 몫 분모를 쪼갤 수 있는 조각을 골라."`, `${nm(c.friend)}: ${z.back ? "These slices won't work. Start over. " : ""}Use 1/${z.k}. "Grabbing the biggest slice first leaves crumbs at the end. Pick slices whose denominators split the leftover nicely."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 15~18시, 아름관 자치회가 층 생일 파티 파이를 공평하게 나눌 학생을 찾아요.", "Wednesdays 15:00-18:00, the N19 dorm council needs someone to split birthday party pies fairly."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 파이는 다 나눴어요. 냉장고에 한 조각 남은 건 비밀이다.", "This week's pies are shared. The one slice left in the fridge is a secret."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("파티 준비는 15~18시예요.", "Party prep runs 15:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("자치회 총무: \"이번 달 생일자 파티야. 몫이 조금만 달라도 단톡방이 시끄러워져. 조각 크기는 1/2, 1/3처럼 1/k판으로만, 종류는 적을수록 칼질이 편해. 제일 큰 조각부터 욕심내면 끝에 부스러기만 남더라.\"", "Council treasurer: \"It's this month's birthday party. If a share is even slightly off, the group chat explodes. Only cut 1/k slices like 1/2 or 1/3, and fewer sizes means easier cutting. Going for the biggest slice first always leaves crumbs.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🥧 파이 받기", "🥧 Take the pies"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#piecut-card")?.remove();
      const box = el("div", "fact"); box.id = "piecut-card";
      const b = btn(L("🥧 생일 파티 파이 나누기 알바", "🥧 Birthday pie cutting shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🥧", color: "#d97706", t: L("파이 나누는 중", "Cutting pies"), m: L(`상 ${S.cur.i + 1}/2`, `Table ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🥧", color: "#d97706", t: L("생일 파티 파이 나누기 알바", "Birthday pie cutting shift"), m: L("수 15~18시, 아름관(N19)", "Wed 15:00-18:00, N19"), go: open, later: h() < 13 };
    });
    K.pieCut = { open, start, add, drop, check, reset, hint, cur, solve, greedy, make, get state() { return S; } };
  });
})();
