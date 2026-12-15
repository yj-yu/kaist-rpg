/* campus-ringlock.js: ➰ 다솜관(W4-3) 분실물 사물함 고리 자물쇠 풀기 알바(기숙사 자치회). 일요일 15~18시, 주마다 한 번, 건물 카드.
   - 사물함 걸쇠에 고리가 줄줄이 걸린 옛날 퍼즐 자물쇠(구연환)가 달려 있다. 고리를 모두 빼면 열린다.
   - 맨 앞(1번) 고리는 언제든 끼우거나 뺄 수 있다. k번 고리는 바로 앞(k-1번)이 걸려 있고 그보다 앞 고리가 모두 빠져 있을 때만 움직인다.
   - 가장 짧은 수(그레이 부호로 셈)보다 두 번 더까지만 손을 쓸 수 있다. 넘기면 틀린 한 번으로 세고 처음 모양으로.
   - 판 둘(고리 5, 6). 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 다음 고리를 짚어 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 ringLock {stars, friend, first, pay}
   API: KRPG.ringLock = {open(), start(friend), flip(k), undo(), reset(), hint(), cur(), dist, legal, next, make, state}
   저장 "kaist.ringlock.v1"  끄기 ?ringlock=0, 시험 ?ringlockany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]ringlock=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.ringlock.v1", ANY = /[?&]ringlockany=1\b/.test(location.search), CODE = "W4-3";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // r[0]이 1번(맨 앞) 고리. 1 걸림, 0 빠짐
  function legal(r, k) { if (k === 0) return true; if (!r[k - 1]) return false; for (let j = 0; j < k - 1; j++) if (r[j]) return false; return true; }
  // 다 빼는 가장 짧은 수 = 그레이 부호를 이진수로 푼 값
  function dist(r) { let b = 0, v = 0; for (let k = r.length - 1; k >= 0; k--) { b ^= r[k]; v = v * 2 + b; } return v; }
  // 가장 짧은 길의 다음 고리
  function next(r) { for (let k = 0; k < r.length; k++) { if (!legal(r, k)) continue; const s = r.slice(); s[k] ^= 1; if (dist(s) === dist(r) - 1) return k; } return -1; }
  function make(seed) {
    let v = mix("rl1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (n, lo, hi) => {
      for (let t = 0; t < 2000; t++) { const r = []; for (let k = 0; k < n; k++) r.push(R(2)); const o = dist(r); if (o >= lo && o <= hi) return { r, opt: o, lim: o + 2 }; }
      return null;
    };
    const p = one(5, 10, 18), q = one(6, 20, 30);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => ({ r: P.r.slice(), log: [] });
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
      K.wallet?.earn?.(pay, L("분실물 사물함 알바", "Lost-and-found locker shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "ringLock");
      K.rpg?.addXP?.(20 + stars * 12, L("고리 자물쇠 풀기", "Ring lock puzzle"));
      K.emit("ringLock", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function flip(k) {
      const c = S.cur; k = +k; if (!c) return null; const P = c.ps[c.i], b = c.b; if (!(k >= 0 && k < b.r.length) || !legal(b.r, k)) return null;
      b.log.push(b.r.slice()); b.r[k] ^= 1;
      if (b.r.every(x => !x)) return finish();
      if (b.log.length >= P.lim) { c.miss++; c.b = fresh(P); save(); return { tired: true, miss: c.miss }; }
      save(); return { n: b.log.length };
    }
    function undo() { const c = S.cur; if (!c || !c.b.log.length) return false; c.b.r = c.b.log.pop(); save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; c.b = fresh(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i]; let back = false;
      if (c.b.log.length + dist(c.b.r) > P.lim) { back = true; c.b = fresh(P); }
      const k = next(c.b.r); c.hinted = c.i; save(); return { k, back, on: !!c.b.r[k] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "ringlock"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("➰ 다솜관 분실물 고리 자물쇠", "➰ W4-3 lost-and-found ring lock")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`마지막 고리가 빠지자 걸쇠가 툭 열린다. 안에서 주인 잃은 우산과 학생증이 쏟아진다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The last ring slides off and the latch pops open. Lost umbrellas and student IDs tumble out. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 사물함은 열렸어요. 옆 칸 자물쇠가 더 길어요.", "This locker is open. The next one has a longer lock.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], b = c.b, n = b.r.length;
        parts.push(el("p", "letter", L(`자물쇠 ${c.i + 1}/2. 고리를 다 빼면 열려요. 1번 고리는 언제든, k번 고리는 바로 앞 고리만 걸려 있고 그 앞은 다 빠졌을 때만 움직여요. 노란 테가 지금 움직일 수 있는 고리. 손 쓴 횟수 ${b.log.length}/${P.lim}, 틀린 횟수 ${c.miss}번.`, `Lock ${c.i + 1}/2. Remove every ring to open it. Ring 1 moves any time; ring k moves only when the ring just before it is on and all rings before that are off. Yellow outlines show rings you can move now. Moves ${b.log.length}/${P.lim}, misses: ${c.miss}.`)));
        const row = el("div"); row.style.cssText = "display:flex;justify-content:center;gap:6px;margin:10px auto;flex-direction:row-reverse;max-width:340px";
        for (let k = 0; k < n; k++) {
          const on = !!b.r[k], ok = legal(b.r, k), x = el("button", null, `${on ? "➰" : "◯"}\n${k + 1}`); x.type = "button"; x.dataset.ring = k;
          x.style.cssText = `white-space:pre-line;width:46px;height:64px;padding:0;border-radius:23px;font-size:20px;font-weight:800;color:#fff;background:${on ? "#a16207" : "#1e293b"};border:3px solid ${ok ? "#fde047" : "#475569"};opacity:${on ? 1 : .7}`;
          x.onclick = () => { const z = flip(k); if (z?.tired) note = L("손이 꼬였어요. 고리를 처음 모양으로 되돌리고 다시.", "Your fingers are tangled. The rings go back to how they started. Try again."); else if (z?.done) note = doneMsg(z); open(); };
          row.append(x);
        }
        parts.push(row);
        const ends = el("div", "sub"); ends.style.cssText = "display:flex;justify-content:space-between;max-width:320px;margin:0 auto";
        ends.append(el("span", null, L("← 걸쇠 쪽", "← latch side")), el("span", null, L("앞쪽 →", "front →"))); parts.push(ends);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음 모양", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.back ? "이대로는 손이 모자라. 처음부터. " : ""}${z.k + 1}번 고리를 ${z.on ? "빼" : "끼워"}. "제일 뒤 고리를 빼려면 바로 앞 하나만 걸어 두고 나머지를 다 비워야 해. 앞 고리도 똑같이 하나씩 거꾸로 풀어."`, `${nm(c.friend)}: ${z.back ? "Not enough moves left this way. Start over. " : ""}${z.on ? "Take off" : "Put on"} ring ${z.k + 1}. "To free the last ring, keep only the one before it on and clear everything else. Do the same for each ring, working backward."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 15~18시, 다솜관 자치회가 분실물 사물함 자물쇠를 풀어 줄 학생을 찾아요.", "Sundays 15:00-18:00, the W4-3 dorm council needs someone to open the lost-and-found lockers."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 사물함은 다 열었어요. 주인 찾는 쪽지가 게시판에 붙었다.", "This week's lockers are open. Notes for the owners are pinned to the board."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("사물함 알바는 15~18시예요.", "The locker shift runs 15:00-18:00."))); return frame(parts); }
      parts.push(el("p", null, L("자치회장: \"분실물 사물함 열쇠를 잃어버려서, 예전 선배가 달아 둔 고리 자물쇠만 남았어. 고리를 다 빼야 열리는데 아무 고리나 막 빼면 안 빠지고, 손을 너무 많이 쓰면 고리가 엉켜.\"", "Council head: \"We lost the lost-and-found key, so only the old ring lock some senior put on is left. It opens when every ring is off, but you can't just pull any ring, and if you fumble too long the rings tangle.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("➰ 자물쇠 받기", "➰ Take the lock"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#ringlock-card")?.remove();
      const box = el("div", "fact"); box.id = "ringlock-card";
      const b = btn(L("➰ 분실물 사물함 알바", "➰ Lost-and-found locker shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "➰", color: "#ca8a04", t: L("고리 자물쇠 푸는 중", "Opening the ring lock"), m: L(`자물쇠 ${S.cur.i + 1}/2`, `Lock ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "➰", color: "#ca8a04", t: L("분실물 사물함 알바", "Lost-and-found locker shift"), m: L("일 15~18시, 다솜관(W4-3)", "Sun 15:00-18:00, W4-3"), go: open, later: h() < 13 };
    });
    K.ringLock = { open, start, flip, undo, reset, hint, cur, dist, legal, next, make, get state() { return S; } };
  });
})();
