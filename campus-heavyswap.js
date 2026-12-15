/* campus-heavyswap.js: 💪 신뢰관(N20) 방학 짐 보관실 상자 자리 맞추기 알바(기숙사 자치회). 금요일 14~17시, 주마다 한 번, 건물 카드.
   - 선반 칸마다 상자가 하나씩 있고, 칸 번호대로 가벼운 상자부터 무거운 상자 순으로 놓여야 한다. 상자는 두 개를 맞바꿔서만 옮긴다.
   - 맞바꿀 때 드는 힘 = 두 상자 무게의 합. 허리 힘은 가장 적게 드는 방법만큼만 있다(무게 있는 교환 정렬).
   - 판 둘(상자 6, 8). "자리마다 꼬인 상자끼리, 그 안에서 가장 가벼운 상자를 들고 돌기"(greedy)보다 "가장 가벼운 상자를 빌려 와 돌기"가 나은 고리가 있는 판만 낸다.
   - 상자 둘을 차례로 누르면 맞바꾼다. 되돌리기는 마음껏. 힘을 넘기면 틀린 한 번으로 세고 처음부터.
   - 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 다음 교환을 알려 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 heavySwap {stars, friend, first, pay}
   API: KRPG.heavySwap = {open(), start(friend), tap(slot), undo(), reset(), hint(), cur(), cost, plan, naive, make, state}
   저장 "kaist.heavyswap.v1"  끄기 ?heavyswap=0, 시험 ?heavyswapany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]heavyswap=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.heavyswap.v1", ANY = /[?&]heavyswapany=1\b/.test(location.search), CODE = "N20";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // a: 칸마다 상자 무게(서로 다름). 제자리 = 오름차순
  function cycles(a) {
    const s = a.slice().sort((x, y) => x - y), seen = new Array(a.length).fill(false), out = [];
    for (let i = 0; i < a.length; i++) { if (seen[i] || a[i] === s[i]) continue; const c = []; let j = i; while (!seen[j]) { seen[j] = true; c.push(a[j]); j = s.indexOf(a[j]); } out.push(c); }
    return out;
  }
  // 가장 적게 드는 힘. 고리마다 (고리 안 가장 가벼운 상자로 돌기) 와 (전체에서 가장 가벼운 상자를 빌려 오기) 중 작은 쪽
  function cost(a) {
    const g = Math.min(...a); let t = 0;
    for (const c of cycles(a)) { const s = c.reduce((x, y) => x + y, 0), m = Math.min(...c), k = c.length; t += Math.min(s + (k - 2) * m, s + m + (k + 1) * g); }
    return t;
  }
  function naive(a) { let t = 0; for (const c of cycles(a)) { const s = c.reduce((x, y) => x + y, 0), m = Math.min(...c); t += s + (c.length - 2) * m; } return t; }
  // 가장 적게 드는 교환 순서([칸, 칸] 목록)
  function plan(a0) {
    const a = a0.slice(), s = a.slice().sort((x, y) => x - y), g = s[0], out = [];
    const sw = (i, j) => { out.push([i, j]); [a[i], a[j]] = [a[j], a[i]]; };
    const run = h => { for (;;) { const p = a.indexOf(h), want = s[p]; if (want === h) return; sw(p, a.indexOf(want)); } };
    // 가장 가벼운 상자가 낀 고리를 먼저 풀어 제자리에 둬야 빌려 쓸 수 있다
    for (const c of cycles(a0).sort((x, y) => (y.includes(g) ? 1 : 0) - (x.includes(g) ? 1 : 0))) {
      const sm = c.reduce((x, y) => x + y, 0), m = Math.min(...c), k = c.length;
      if (sm + (k - 2) * m <= sm + m + (k + 1) * g) { run(m); continue; }
      sw(a.indexOf(g), a.indexOf(m)); run(g);
    }
    return out;
  }
  function make(seed) {
    let v = mix("hs1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = n => {
      for (let t = 0; t < 3000; t++) {
        const w = []; w.push(1 + R(2)); while (w.length < n) { const x = 6 + R(25); if (!w.includes(x)) w.push(x); }
        const a = w.slice(); for (let i = n - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
        const cs = cycles(a); if (cs.length < 2 || cs.some(c => c.length < 2) || cs.reduce((x, c) => x + c.length, 0) < n) continue;
        const o = cost(a); if (naive(a) - o < 4) continue;
        return { a, opt: o };
      }
      return null;
    };
    const p = one(6), q = one(8);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => ({ a: P.a.slice(), used: 0, log: [], sel: -1 });
    const sorted = a => a.every((x, i) => !i || a[i - 1] < x);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, b: fresh(ps[0]), stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function finish() {
      const c = S.cur, st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { c.b = fresh(c.ps[c.i]); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("짐 보관실 정리 알바", "Storage room shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "heavySwap");
      K.rpg?.addXP?.(20 + stars * 12, L("짐 보관실 정리", "Storage room sorting"));
      K.emit("heavySwap", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function tap(i) {
      const c = S.cur; i = +i; if (!c) return null; const P = c.ps[c.i], b = c.b; if (!(i >= 0 && i < b.a.length)) return null;
      if (b.sel < 0) { b.sel = i; save(); return { sel: i }; }
      const j = b.sel; b.sel = -1; if (j === i) { save(); return { cancel: true }; }
      b.log.push({ a: b.a.slice(), used: b.used }); b.used += b.a[i] + b.a[j]; [b.a[i], b.a[j]] = [b.a[j], b.a[i]];
      if (b.used > P.opt) { c.miss++; c.b = fresh(P); save(); return { tired: true, miss: c.miss }; }
      if (sorted(b.a)) return finish();
      save(); return { swapped: true, used: b.used };
    }
    function undo() { const c = S.cur; if (!c || !c.b.log.length) return false; const z = c.b.log.pop(); c.b.a = z.a; c.b.used = z.used; c.b.sel = -1; save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; c.b = fresh(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i]; let back = false;
      if (c.b.used + cost(c.b.a) > P.opt) { back = true; c.b = fresh(P); }
      const m = plan(c.b.a)[0]; if (!m) return null; c.b.sel = m[0]; c.hinted = c.i; save(); return { m, w: [c.b.a[m[0]], c.b.a[m[1]]], back };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "heavyswap"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("💪 신뢰관 짐 보관실 정리", "💪 N20 storage room sorting")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`자치회장이 선반을 훑어본다. "가벼운 것부터 딱딱. 찾으러 오는 애들 헤맬 일 없겠다." 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The council head scans the shelves. "Lightest to heaviest, perfect. Nobody will get lost finding their stuff." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 선반은 됐어요. 다음 선반.", "This shelf is done. Next shelf.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], b = c.b, s = b.a.slice().sort((x, y) => x - y), left = P.opt - b.used;
        parts.push(el("p", "letter", L(`선반 ${c.i + 1}/2. 칸 번호대로 가벼운 상자부터 놓아요. 상자 둘을 차례로 누르면 맞바꾸고, 드는 힘은 두 무게의 합. 남은 허리 힘 ${left}, 틀린 횟수 ${c.miss}번.`, `Shelf ${c.i + 1}/2. Arrange boxes lightest first by slot number. Tap two boxes to swap them; it costs the sum of their weights. Back strength left: ${left}, misses: ${c.miss}.`)));
        const bar = el("div"); bar.style.cssText = "height:10px;border-radius:5px;background:#334155;max-width:340px;margin:4px auto;overflow:hidden";
        const fill = el("div"); fill.style.cssText = `height:100%;width:${Math.max(0, left) / P.opt * 100}%;background:${left > P.opt / 3 ? "#22c55e" : "#f97316"}`; bar.append(fill); parts.push(bar);
        const g = el("div"); g.style.cssText = `display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-width:340px;margin:6px auto`;
        b.a.forEach((w, i) => {
          const ok = w === s[i], x = el("button", null, `${L(`${i + 1}번 칸`, `Slot ${i + 1}`)}\n📦 ${w}kg`); x.type = "button"; x.dataset.slot = i;
          x.style.cssText = `white-space:pre-line;padding:8px 2px;border-radius:8px;font-weight:800;color:#fff;background:${ok ? "#166534" : "#1e293b"};border:3px solid ${b.sel === i ? "#fde047" : ok ? "#22c55e" : "#475569"}`;
          x.onclick = () => { const z = tap(i); if (z?.tired) note = L("허리가 뻐근해요. 상자를 처음 자리로 돌려놓고 다시.", "Your back is aching. The boxes go back to where they were. Try again."); else if (z?.done) note = doneMsg(z); open(); };
          g.append(x);
        });
        parts.push(g);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 되돌리기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음부터", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.back ? "이대로는 힘이 모자라. 처음부터. " : ""}${z.w[0]}kg이랑 ${z.w[1]}kg을 바꿔. "무거운 것끼리 꼬여 있으면 제일 가벼운 상자를 빌려 와서 그걸로 돌려. 들 때마다 가벼운 게 끼니까 덜 힘들어."`, `${nm(c.friend)}: ${z.back ? "Not enough strength left this way. Start over. " : ""}Swap ${z.w[0]}kg and ${z.w[1]}kg. "When heavy boxes are tangled together, borrow the lightest box and cycle with it. Every lift includes something light."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 14~17시, 신뢰관 자치회가 짐 보관실 상자를 정리할 학생을 찾아요.", "Fridays 14:00-17:00, the N20 dorm council needs a student to sort the storage room."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 보관실은 정리 끝. 파스 냄새가 은은하다.", "The storage room is done this week. A faint smell of pain-relief patches lingers."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("보관실 알바는 14~17시예요.", "The storage shift runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("자치회장: \"방학 짐 상자가 칸이 다 엉켰어. 칸 번호대로 가벼운 것부터 놔야 찾기 쉬워. 선반이 좁아서 둘을 맞바꾸는 수밖에 없고, 무거운 것끼리 바꾸면 허리 나가. 힘은 딱 이만큼만 쓰자.\"", "Council head: \"The vacation storage boxes are all mixed up. They need to go lightest first by slot number. The shelves are tight, so you can only swap two at a time, and swapping heavy ones will wreck your back. Let's keep the effort to just this much.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("💪 보관실 열쇠 받기", "💪 Take the storage key"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#heavyswap-card")?.remove();
      const box = el("div", "fact"); box.id = "heavyswap-card";
      const b = btn(L("💪 짐 보관실 정리 알바", "💪 Storage room shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "💪", color: "#a16207", t: L("짐 보관실 정리 중", "Sorting the storage room"), m: L(`선반 ${S.cur.i + 1}/2`, `Shelf ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "💪", color: "#a16207", t: L("짐 보관실 정리 알바", "Storage room shift"), m: L("금 14~17시, 신뢰관(N20)", "Fri 14:00-17:00, N20"), go: open, later: h() < 12 };
    });
    K.heavySwap = { open, start, tap, undo, reset, hint, cur, cost, plan, naive, make, get state() { return S; } };
  });
})();
