/* campus-bindery.js: 📚 교양분관(N10) 잡지 합본 제본 알바. 금요일 13~16시, 주마다 한 번, 건물 카드.
   - 낱권 묶음이 호수 순서대로 서가에 있다. 옆에 붙은 두 묶음만 합칠 수 있고, 합칠 때마다 두 묶음 두께(장 수) 합만큼 제본비가 든다.
   - 마지막에 한 권이 될 때까지 합친다. 총 제본비 최소(구간 DP)에 닿아야 통과.
   - "지금 제일 싼 옆 쌍부터"(greedy)나 왼쪽부터 차례로 합치기로는 최소에 못 닿는 판만 낸다.
   - 판 둘(6묶음, 8묶음). 묶음 사이 실을 누르면 합치고, 한 번 되돌리기와 처음부터가 있다. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 최소로 갈 수 있는 데까지 되돌리고 맞는 합치기를 하나 해 준다(why bindery, 우정 +2, 별 둘 +3).
   이벤트 bindery {stars, friend, first, pay}
   API: KRPG.bindery = {open(), start(friend), merge(k), undo(), check(), reset(), hint(), cur(), best, greedy, leftRight, make, state}
   저장 "kaist.bindery.v1"  끄기 ?bindery=0, 시험 ?binderyany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bindery=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.bindery.v1", ANY = /[?&]binderyany=1\b/.test(location.search), CODE = "N10";
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  function best(a) {
    const n = a.length, P = [0]; a.forEach(x => P.push(P[P.length - 1] + x));
    const D = Array.from({ length: n }, () => Array(n).fill(0));
    for (let len = 2; len <= n; len++) for (let i = 0; i + len <= n; i++) { const j = i + len - 1; let m = Infinity; for (let k = i; k < j; k++) m = Math.min(m, D[i][k] + D[k + 1][j]); D[i][j] = m + P[j + 1] - P[i]; }
    return n ? D[0][n - 1] : 0;
  }
  function greedy(a) { a = a.slice(); let c = 0; while (a.length > 1) { let k = 0; for (let i = 1; i < a.length - 1; i++) if (a[i] + a[i + 1] < a[k] + a[k + 1]) k = i; const s = a[k] + a[k + 1]; c += s; a.splice(k, 2, s); } return c; }
  function leftRight(a) { let c = 0, s = a[0]; for (let i = 1; i < a.length; i++) { s += a[i]; c += s; } return c; }
  function make(seed) {
    let v = mix("bd" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = n => {
      for (let t = 0; t < 3000; t++) { const a = Array.from({ length: n }, () => 2 + R(18)), b = best(a); if (greedy(a) <= b || leftRight(a) <= b) continue; return { a, best: b }; }
      return null;
    };
    const p = one(6), q = one(8);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 16);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.hist = [{ a: c.ps[c.i].a.slice(), cost: 0 }]; };
    const top = c => c.hist[c.hist.length - 1];
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function merge(k) {
      const c = S.cur; k = +k; if (!c) return null; const t = top(c);
      if (!(k >= 0 && k < t.a.length - 1)) return null;
      const a = t.a.slice(), s = a[k] + a[k + 1]; a.splice(k, 2, s);
      c.hist.push({ a, cost: t.cost + s }); save(); return t.cost + s;
    }
    function undo() { const c = S.cur; if (!c || c.hist.length < 2) return false; c.hist.pop(); save(); return true; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], t = top(c);
      if (t.a.length > 1 || t.cost > P.best) { c.miss++; save(); return { left: t.a.length, cost: t.cost, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("잡지 합본 제본 알바", "Magazine binding shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "bindery");
      K.rpg?.addXP?.(20 + stars * 12, L("합본 제본", "Binding"));
      K.emit("bindery", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      while (c.hist.length > 1 && top(c).cost + best(top(c).a) > P.best) c.hist.pop();
      const t = top(c); if (t.a.length < 2) return null;
      const need = best(t.a);
      for (let k = 0; k < t.a.length - 1; k++) { const a = t.a.slice(), s = a[k] + a[k + 1]; a.splice(k, 2, s); if (s + best(a) === need) { c.hist.push({ a, cost: t.cost + s }); c.hinted = c.i; save(); return { k }; } }
      return null;
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bindery"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📚 잡지 합본 제본", "📚 Magazine binding")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`합본이 서가에 꽂혔어요. 사서 선생님이 "제본비가 예산 안에 들어왔네" 한다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The bound volumes go on the shelf. The librarian says, "The binding fees fit the budget." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 잡지는 한 권이 됐어요. 다음 잡지.", "This magazine is one volume now. Next one.");
    const why = z => z.left > 1 ? L(`아직 ${z.left}묶음이에요. 한 권이 될 때까지 합쳐요.`, `Still ${z.left} bundles. Keep merging into one.`) : L(`제본비 ${z.cost}장이에요. ${z.best}장까지 줄일 수 있어요.`, `Binding cost is ${z.cost}. It can go down to ${z.best}.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], t = top(c), mx = Math.max(...P.a) * 3;
        parts.push(el("p", "letter", L(`잡지 ${c.i + 1}/2. 묶음 사이 🧵를 누르면 옆 두 묶음을 합치고, 그 두께 합만큼 제본비가 들어요. 한 권이 될 때까지 합쳐요. 지금 제본비 ${t.cost}장, 최소 ${P.best}장. 틀린 점검 ${c.miss}번.`, `Magazine ${c.i + 1}/2. Tap 🧵 between bundles to merge the two, costing their combined thickness. Merge until one volume is left. Cost so far ${t.cost}, minimum ${P.best}. Wrong checks: ${c.miss}.`)));
        const row = el("div"); row.style.cssText = "display:flex;align-items:flex-end;justify-content:center;gap:2px;margin:8px auto;flex-wrap:wrap";
        t.a.forEach((x, k) => {
          const b = el("div", null, String(x)); b.style.cssText = `width:${Math.max(22, Math.min(60, 10 + x * 1.2))}px;height:${40 + Math.min(80, x * 80 / mx * 3)}px;background:linear-gradient(90deg,#b45309,#d97706);border-radius:3px;color:#fff;font-weight:700;font-size:13px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px;box-sizing:border-box`;
          row.append(b);
          if (k < t.a.length - 1) { const g = btn("🧵", () => { merge(k); open(); }); g.dataset.gap = k; g.style.cssText = "padding:4px 2px;min-width:0;font-size:14px"; row.append(g); }
        });
        parts.push(row);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const ub = btn(L("↩️ 한 번 되돌리기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Start over"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} 맞는 데까지 되돌리고 한 번 합쳤어요. "두꺼운 묶음은 맨 나중에 합쳐야 덜 들어."`, `${nm(c.friend)} rewinds to a good point and makes one merge. "Merge the thick bundles last and it costs less."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 13~16시, 교양분관에서 낱권 잡지를 합본으로 묶는 제본 계획을 짤 학생을 찾아요.", "Fridays 13:00-16:00, the undergraduate library needs students to plan binding loose magazine issues into volumes."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 합본은 다 묶었어요. 풀 냄새가 남아 있다.", "This week's binding is done. The smell of glue lingers."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("제본 계획은 13~16시예요.", "Binding planning runs 13:00-16:00."))); return frame(parts); }
      parts.push(el("p", null, L("사서 선생님: \"호수 순서는 그대로 둬야 해서 옆에 붙은 묶음끼리만 합칠 수 있어. 합칠 때마다 두 묶음을 통째로 다시 제본하니까 두께만큼 돈이 들어. 제일 싸게 한 권으로 만들어 줘.\"", "Librarian: \"Issues must stay in order, so only neighboring bundles can be merged. Every merge rebinds both bundles whole, so it costs their thickness. Make one volume as cheaply as you can.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("📚 낱권 받기", "📚 Take the issues"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#bindery-card")?.remove();
      const box = el("div", "fact"); box.id = "bindery-card";
      const b = btn(L("📚 잡지 합본 제본 알바", "📚 Magazine binding shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "📎", color: "#fbbf24", t: L("잡지 합본 제본 중", "Binding magazines"), m: L(`잡지 ${S.cur.i + 1}/2`, `Magazine ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 16) return null;
      return { ic: "📎", color: "#fbbf24", t: L("잡지 합본 제본 알바", "Magazine binding shift"), m: L("금 13~16시, 교양분관(N10)", "Fri 13:00-16:00, N10"), go: open, later: h() < 11 };
    });
    K.bindery = { open, start, merge, undo, check, reset, hint, cur, best, greedy, leftRight, make, get state() { return S; } };
  });
})();
