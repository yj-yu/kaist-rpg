/* campus-kmapcover.js: 🟪 미래융합소자동(E3-3) 논리 회로 실습 조교 알바. 수요일 9~12시, 주마다 한 번, 건물 카드.
   - 입력 A, B, C, D 네 개짜리 논리 함수의 카르노 맵(4x4, 회색 부호 순서, 끝끼리 이어짐). 1은 꼭 덮고, X(상관없음)는 덮어도 되고 안 덮어도 된다.
   - 아래 주항(prime implicant) 단추에서 골라 1을 다 덮되, 고른 항 수가 가장 적게(게이트를 가장 적게). 판 둘(X 없음, X 둘~셋).
   - "지금 덮이지 않은 1을 가장 많이 덮는 항부터"(greedy) 고르면 최소보다 하나 더 쓰는 판만 낸다.
   - 점검에서 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 가장 가까운 최소 답 쪽으로 항 하나를 바꿔 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 kmapCover {stars, friend, first, pay}
   API: KRPG.kmapCover = {open(), start(friend), tap(k), check(), reset(), hint(), cur(), primes, term, best, greedy, verdict, make, state}
   저장 "kaist.kmapcover.v1"  끄기 ?kmapcover=0, 시험 ?kmapcoverany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]kmapcover=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.kmapcover.v1", ANY = /[?&]kmapcoverany=1\b/.test(location.search), CODE = "E3-3";
  const GRAY = [0, 1, 3, 2], VARS = "ABCD", COL = ["#f472b6", "#60a5fa", "#34d399", "#fbbf24", "#a78bfa", "#fb923c", "#22d3ee", "#f87171"];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const bits = x => { let c = 0; while (x) { c += x & 1; x >>>= 1; } return c; };

  // 항(cube) = {care 비트, val 비트}. 민텀 m(ABCD, A가 높은 자리)이 항에 드는지
  const has = (q, m) => (m & q.care) === q.val;
  const mins = q => { const o = []; for (let m = 0; m < 16; m++) if (has(q, m)) o.push(m); return o; };
  const term = q => { let s = ""; for (let b = 3; b >= 0; b--) if (q.care >> b & 1) s += VARS[3 - b] + (q.val >> b & 1 ? "" : "'"); return s || "1"; };
  // P: {on 민텀 비트(16), dc 비트}
  function primes(P) {
    const ok = P.on | P.dc, all = [];
    for (let care = 0; care < 16; care++) for (let val = 0; val < 16; val++) {
      if ((val & ~care) !== 0) continue; const q = { care, val }, ms = mins(q);
      if (!ms.every(m => ok >> m & 1) || !ms.some(m => P.on >> m & 1)) continue; all.push(q);
    }
    // 더 큰 항에 들어가는 항은 뺌
    const sub = (a, b) => a !== b && (b.care & ~a.care) === 0 && (a.val & b.care) === b.val;
    return all.filter(a => !all.some(b => sub(a, b))).sort((a, b) => bits(a.care) - bits(b.care) || a.care - b.care || a.val - b.val);
  }
  const cover = (P, ps, sel) => { let c = 0; ps.forEach((q, k) => { if (sel >> k & 1) mins(q).forEach(m => c |= 1 << m); }); return c & P.on; };
  function best(P) {
    const ps = primes(P), n = ps.length; let bk = n + 1, sols = [];
    for (let s = 0; s < 1 << n; s++) { const k = bits(s); if (k > bk || cover(P, ps, s) !== P.on) continue; if (k < bk) { bk = k; sols = []; } sols.push(s); }
    return { k: bk, sols, ps };
  }
  // 아직 안 덮인 1을 가장 많이 덮는 항부터(같으면 앞 항)
  function greedy(P) {
    const ps = primes(P); let sel = 0, cov = 0, k = 0;
    while (cov !== P.on) {
      let bj = -1, bv = 0; ps.forEach((q, j) => { if (sel >> j & 1) return; const v = bits(mins(q).reduce((c, m) => c | 1 << m, 0) & P.on & ~cov); if (v > bv) { bv = v; bj = j; } });
      if (bj < 0) return Infinity; sel |= 1 << bj; cov = cover(P, ps, sel); k++;
    }
    return k;
  }
  function verdict(P, sel) {
    const ps = primes(P), left = bits(P.on & ~cover(P, ps, sel)); if (left) return { ok: false, left };
    const k = bits(sel), o = best(P).k; if (k > o) return { ok: false, more: k, opt: o };
    return { ok: true };
  }
  function make(seed) {
    let v = mix("km" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = nd => {
      for (let t = 0; t < 6000; t++) {
        let on = 0, dc = 0; for (let m = 0; m < 16; m++) { const r = R(16); if (r < 7) on |= 1 << m; }
        const zs = [...Array(16).keys()].filter(m => !(on >> m & 1)); for (let q = 0; q < nd && zs.length; q++) dc |= 1 << zs.splice(R(zs.length), 1)[0];
        const P = { on, dc }; if (bits(on) < 6 || bits(on) > 10) continue;
        const ps = primes(P); if (ps.length < 5 || ps.length > 11) continue;
        const B = best(P); if (B.k < 3 || greedy(P) <= B.k) continue;
        return { ...P, opt: B.k, sol: B.sols[0] };
      }
      return null;
    };
    const p = one(0), q = one(2 + R(2));
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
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
    function tap(k) { const c = S.cur; k = +k; if (!c || !(k >= 0 && k < primes(c.ps[c.i]).length)) return null; c.sel ^= 1 << k; save(); return !!(c.sel >> k & 1); }
    function check() {
      const c = S.cur; if (!c) return null; const v = verdict(c.ps[c.i], c.sel);
      if (!v.ok) { c.miss++; save(); return { ...v, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.sel = 0;
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("논리 회로 실습 조교 알바", "Logic circuits lab TA shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "kmapCover");
      K.rpg?.addXP?.(20 + stars * 12, L("논리 회로 실습", "Logic circuits lab"));
      K.emit("kmapCover", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.sel = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i], B = best(P);
      let t = P.sol, bd = 99; for (const s of B.sols) { const dd = bits(s ^ c.sel); if (dd < bd) { bd = dd; t = s; } }
      const diff = t ^ c.sel; if (!diff) return null;
      const pick = (c.sel & diff) || diff, k = 31 - Math.clz32(pick & -pick);
      c.sel ^= 1 << k; c.hinted = c.i; save(); return { k, on: !!(c.sel >> k & 1), t: term(B.ps[k]) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "kmapcover"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🟪 논리 회로 실습: 카르노 맵", "🟪 Logic lab: Karnaugh map")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`정답 회로가 브레드보드에서 한 번에 돌아간다. 담당 교수가 "게이트 하나 아꼈네" 한다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The answer circuit works on the breadboard first try. The instructor says, "You saved a gate." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 함수는 맞아요. 다음 함수.", "This function is right. Next one.");
    const why = z => z.left ? L(`아직 안 덮인 1이 ${z.left}개예요.`, `${z.left} ones are not covered.`) : L(`다 덮었지만 항이 ${z.more}개예요. ${z.opt}개로도 돼요.`, `All covered, but with ${z.more} terms. ${z.opt} is enough.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], ps = primes(P), cov = cover(P, ps, c.sel);
        parts.push(el("p", "letter", L(`함수 ${c.i + 1}/2. 아래 항을 눌러 고르면 맵에 그 항이 덮는 칸이 칠해져요. 1은 모두 덮고, X는 상관없어요. 항(게이트)은 가장 적게. 고른 항 ${bits(c.sel)}개, 틀린 점검 ${c.miss}번.`, `Function ${c.i + 1}/2. Tap terms below; the map shades the cells each covers. Cover every 1; X doesn't matter. Use the fewest terms (gates). ${bits(c.sel)} picked, wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:36px repeat(4,1fr);gap:3px;max-width:300px;margin:6px auto;align-items:center;font-size:12px";
        const hd = t => { const x = el("div", null, t); x.style.cssText = "text-align:center;color:#cbd5e1;font-family:monospace"; return x; };
        g.append(hd("AB\\CD")); GRAY.forEach(cd => g.append(hd(cd.toString(2).padStart(2, "0"))));
        GRAY.forEach(ab => {
          g.append(hd(ab.toString(2).padStart(2, "0")));
          GRAY.forEach(cd => {
            const m = ab << 2 | cd, on = P.on >> m & 1, dc = P.dc >> m & 1, ks = ps.map((q, k) => (c.sel >> k & 1) && has(q, m) ? k : -1).filter(k => k >= 0);
            const x = el("div", null, on ? "1" : dc ? "X" : "0"); x.dataset.m = m;
            const bg = ks.length ? `linear-gradient(135deg,${ks.map((k, j) => `${COL[k % COL.length]} ${(j * 100) / ks.length}% ${((j + 1) * 100) / ks.length}%`).join(",")})` : on ? "#fecaca" : "#e2e8f0";
            x.style.cssText = `aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:6px;font-size:20px;font-weight:900;color:${on ? "#0f172a" : "#64748b"};background:${bg};border:${on && !(cov >> m & 1) ? "2px solid #ef4444" : "1px solid #475569"}`;
            g.append(x);
          });
        });
        parts.push(g);
        const r1 = el("div", "row");
        ps.forEach((q, k) => { const on = !!(c.sel >> k & 1), b = btn(term(q), () => { tap(k); open(); }); b.dataset.imp = k; b.style.cssText = `font-family:monospace;font-weight:800;color:#0f172a;background:${on ? COL[k % COL.length] : "#cbd5e1"};border:${on ? "2px solid #0f172a" : "1px solid #475569"}`; r1.append(b); });
        parts.push(r1);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 끄기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${z.t} 항을 ${z.on ? "넣었어요" : "뺐어요"}. "하나밖에 못 덮는 1부터 봐. 그 1을 덮는 항은 꼭 들어가야 해. 가운데 큰 네모는 의외로 필요 없을 때가 많아."`, `${nm(c.friend)} ${z.on ? "adds" : "drops"} ${z.t}. "Start with the 1s only one term can cover. Those terms are a must. The big square in the middle is often not needed."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 9~12시, 미래융합소자동 논리 회로 실습에서 정답 회로를 만들 조교를 찾아요.", "Wednesdays 9:00-12:00, the logic circuits lab in the Device Innovation Facility needs a TA to make answer circuits."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 정답 회로는 다 만들었어요. 브레드보드에 LED가 깜빡인다.", "This week's answer circuits are done. LEDs blink on the breadboards."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("논리 회로 실습 조교는 9~12시예요.", "The logic lab runs 9:00-12:00."))); return frame(parts); }
      parts.push(el("p", null, L("담당 교수: \"카르노 맵에서 1을 다 덮는 가장 적은 항을 골라 줘. 게이트 하나가 칩 하나야. 학생들은 제일 큰 묶음부터 집는데, 그러면 꼭 하나가 남더라.\"", "Instructor: \"Pick the fewest terms that cover every 1 on the Karnaugh map. One gate is one chip. Students grab the biggest group first and always end up with one extra.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🟪 실습 문제 받기", "🟪 Take the problems"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#kmapcover-card")?.remove();
      const box = el("div", "fact"); box.id = "kmapcover-card";
      const b = btn(L("🟪 논리 회로 실습 조교 알바", "🟪 Logic circuits lab TA shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🟪", color: "#d8b4fe", t: L("카르노 맵 묶는 중", "Grouping a Karnaugh map"), m: L(`함수 ${S.cur.i + 1}/2`, `Function ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🟪", color: "#d8b4fe", t: L("논리 회로 실습 조교 알바", "Logic circuits lab TA shift"), m: L("수 9~12시, 미래융합소자동(E3-3)", "Wed 9:00-12:00, E3-3"), go: open, later: h() < 7 };
    });
    K.kmapCover = { open, start, tap, check, reset, hint, cur, primes, term, best, greedy, verdict, make, get state() { return S; } };
  });
})();
