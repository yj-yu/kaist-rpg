/* campus-feedcart.js: 🐁 대전질환모델동물센터(E18) 사료 수레 보급 알바. 토요일 9~12시, 주마다 한 번, 건물 카드.
   - 층 평면 칸 위에 벽, 색 출입문(빨강, 초록, 파랑), 같은 색 출입 카드, 사료 수레, 사육실이 있다. 출입문은 같은 색 카드를 주워야 지나간다.
   - 칸을 누르면 지금 가진 카드로 갈 수 있는 가장 짧은 길로 수레를 민다(지나가며 카드를 줍는다). 사육실까지 걸음 수를 아낀다(열쇠와 문 최단 경로, 상태 BFS).
   - 판 둘(6x6 카드 둘, 7x7 카드 셋). 가까운 카드부터 줍는 쉬운 길은 가장 짧은 걸음 + 2를 넘기는 판만 낸다.
   - 가장 짧은 걸음 + 2까지만. 넘기면 틀린 한 번, 처음 자리로. 무르기 있음. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 다음에 갈 곳을 짚어 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 feedCart {stars, friend, first, pay}
   API: KRPG.feedCart = {open(), start(friend), go(cell), undo(), reset(), hint(), cur(), opt, path, greedy, make, state}
   저장 "kaist.feedcart.v1"  끄기 ?feedcart=0, 시험 ?feedcartany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]feedcart=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.feedcart.v1", ANY = /[?&]feedcartany=1\b/.test(location.search), CODE = "E18";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const COL = ["#dc2626", "#16a34a", "#2563eb"];

  // 판 P = {n, wall: [칸], door: {칸: 색}, key: {칸: 색}, start, goal}. m은 가진 카드 비트
  const nb = (P, p) => { const n = P.n, x = p % n, y = (p / n) | 0, o = []; if (x > 0) o.push(p - 1); if (x < n - 1) o.push(p + 1); if (y > 0) o.push(p - n); if (y < n - 1) o.push(p + n); return o; };
  const pass = (P, p, m) => !P.wall.includes(p) && (P.door[p] == null || !!(m >> P.door[p] & 1));
  const pick = (P, p, m) => P.key[p] != null ? m | 1 << P.key[p] : m;
  // (칸, 카드) 상태 BFS로 p, m에서 사육실까지 가장 짧은 걸음과 첫 걸음
  function opt(P, p = P.start, m = pick(P, P.start, 0)) {
    const D = new Map([[p + ":" + m, [0, -1]]]); let q = [[p, m]];
    if (p === P.goal) return { d: 0, first: -1 };
    while (q.length) {
      const nq = [];
      for (const [u, um] of q) {
        const [du, f] = D.get(u + ":" + um);
        for (const t of nb(P, u)) if (pass(P, t, um)) {
          const mm = pick(P, t, um), k = t + ":" + mm; if (D.has(k)) continue;
          const ff = f < 0 ? t : f; D.set(k, [du + 1, ff]); if (t === P.goal) return { d: du + 1, first: ff }; nq.push([t, mm]);
        }
      }
      q = nq;
    }
    return { d: Infinity, first: -1 };
  }
  // 지금 카드 m으로 p에서 to까지 가장 짧은 길(칸 목록, p 빼고). 못 가면 null
  function path(P, p, m, to) {
    if (p === to) return []; const prev = new Map([[p, -1]]); let q = [p];
    while (q.length) { const nq = []; for (const u of q) for (const t of nb(P, u)) if (!prev.has(t) && pass(P, t, m)) { prev.set(t, u); nq.push(t); } q = nq; }
    if (!prev.has(to)) return null; const o = []; for (let u = to; u !== p; u = prev.get(u)) o.push(u); return o.reverse();
  }
  // 쉬운 길: 사육실로 갈 수 있으면 가고, 아니면 가장 가까운 안 주운 카드로
  function greedy(P) {
    let p = P.start, m = pick(P, p, 0), steps = 0;
    for (let it = 0; it < 10; it++) {
      const g = path(P, p, m, P.goal); if (g) return steps + g.length;
      let best = null; for (const c in P.key) { if (m >> P.key[c] & 1) continue; const r = path(P, p, m, +c); if (r && (!best || r.length < best.length)) best = r; }
      if (!best) return Infinity; for (const t of best) { m = pick(P, t, m); steps++; } p = best[best.length - 1];
    }
    return Infinity;
  }
  function make(seed) {
    let v = mix("fc1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (n, nk) => {
      for (let t = 0; t < 5000; t++) {
        const cells = [...Array(n * n).keys()]; for (let i = cells.length - 1; i > 0; i--) { const j = R(i + 1); [cells[i], cells[j]] = [cells[j], cells[i]]; }
        const nw = Math.round(n * n * 0.28), rest = cells.slice(nw);
        const P = { n, wall: cells.slice(0, nw), door: {}, key: {}, start: rest[0], goal: rest[1] };
        for (let k = 0; k < nk; k++) { P.door[rest[2 + k]] = k; P.key[rest[2 + nk + k]] = k; }
        const o = opt(P).d; if (!isFinite(o) || o < n + 2 || opt({ ...P, door: {} }).d === o || greedy(P) <= o + 2) continue;
        return { ...P, opt: o, lim: o + 2 };
      }
      return null;
    };
    const p = one(6, 2), q = one(7, 3);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 6;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => ({ p: P.start, m: pick(P, P.start, 0), steps: 0, log: [], trail: [P.start] });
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
      K.wallet?.earn?.(pay, L("동물센터 사료 보급 알바", "Animal center feed shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "feedCart");
      K.rpg?.addXP?.(20 + stars * 12, L("사료 수레 보급", "Feed cart run"));
      K.emit("feedCart", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function go(to) {
      const c = S.cur; to = +to; if (!c) return null; const P = c.ps[c.i], b = c.b;
      if (!(to >= 0 && to < P.n * P.n) || to === b.p) return null;
      const r = path(P, b.p, b.m, to); if (!r) return { blocked: true };
      b.log.push({ p: b.p, m: b.m, steps: b.steps, tl: b.trail.length });
      for (const t of r) { b.m = pick(P, t, b.m); b.trail.push(t); } b.p = to; b.steps += r.length;
      if (b.steps > P.lim) { c.miss++; c.b = fresh(P); save(); return { tired: true, miss: c.miss }; }
      if (to === P.goal) return finish();
      save(); return { steps: b.steps };
    }
    function undo() { const c = S.cur; if (!c || !c.b.log.length) return false; const b = c.b, o = b.log.pop(); b.p = o.p; b.m = o.m; b.steps = o.steps; b.trail.length = o.tl; save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; c.b = fresh(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i]; let back = false;
      let o = opt(P, c.b.p, c.b.m); if (c.b.steps + o.d > P.lim) { back = true; c.b = fresh(P); o = opt(P); }
      // 첫 걸음부터 곧장 이어지는 칸 중, 다음 카드나 사육실까지 짚어 준다
      let m = c.b.m, to = o.first;
      for (let k = 0; k < 60; k++) { const nm2 = pick(P, to, m); if (to === P.goal || nm2 !== m) break; const nx = opt(P, to, nm2).first; if (nx < 0) break; m = nm2; to = nx; }
      c.hinted = c.i; save(); return { to, back };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "feedcart"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🐁 동물센터 사료 수레", "🐁 Animal center feed cart")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const cn = k => [L("빨강", "red"), L("초록", "green"), L("파랑", "blue")][k];
    const doneMsg = z => z.end ? L(`사육실 앞에 사료를 내려놓자 관리 선생님이 시계를 본다. "오, 빨리 왔네. 문 열어 둔 시간이 짧아서 좋아요." 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `You set the feed down at the animal room and the caretaker checks the clock. "Quick. Less time with doors open is better." ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("사료를 내려놨다. 다음 층으로.", "Feed delivered. On to the next floor.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], b = c.b, W = new Set(P.wall), tr = new Set(b.trail);
        parts.push(el("p", "letter", L(`층 ${c.i + 1}/2. 칸을 누르면 지금 카드로 갈 수 있는 가장 짧은 길로 수레를 밀어요. 색 문(🚪)은 같은 색 카드(🪪)가 있어야 지나가요. 사육실(🐁)까지 걸음 ${b.steps}/${P.lim}, 틀린 횟수 ${c.miss}번.`, `Floor ${c.i + 1}/2. Tap a square to push the cart there by the shortest path your cards allow. Colored doors (🚪) need the same color card (🪪). Steps to the animal room (🐁): ${b.steps}/${P.lim}, misses: ${c.miss}.`)));
        const have = []; for (let k = 0; k < 3; k++) if (b.m >> k & 1) have.push(cn(k));
        parts.push(el("p", "sub", L(`가진 카드: ${have.length ? have.join(", ") : "없음"}`, `Cards: ${have.length ? have.join(", ") : "none"}`)));
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${P.n},42px);gap:2px;margin:8px auto;width:max-content;background:#0f172a;padding:4px;border-radius:10px`;
        for (let i = 0; i < P.n * P.n; i++) {
          const isK = P.key[i] != null, isD = P.door[i] != null, got = isK && (b.m >> P.key[i] & 1);
          const tx = i === b.p ? "🛒" : W.has(i) ? "" : i === P.goal ? "🐁" : isD ? "🚪" : isK && !got ? "🪪" : "";
          const t = el("button", null, tx); t.type = "button"; t.dataset.sq = i;
          const bg = W.has(i) ? "#334155" : isD ? COL[P.door[i]] : isK && !got ? COL[P.key[i]] + "66" : i === P.goal ? "#fde68a" : tr.has(i) ? "#bae6fd" : "#f1f5f9";
          t.style.cssText = `width:42px;height:42px;padding:0;font-size:20px;border-radius:5px;border:${isK && !got ? `3px solid ${COL[P.key[i]]}` : "0"};background:${bg}`;
          if (W.has(i)) t.disabled = true; else t.onclick = () => { const z = go(i); if (z?.blocked) note = L("지금 카드로는 거기 못 가요.", "You can't get there with your cards."); else if (z?.tired) note = L("사료가 식기 전에 다시. 수레를 처음 자리로.", "Again before the feed spoils. Cart back to the start."); else if (z?.done) note = doneMsg(z); open(); };
          box.append(t);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음 자리", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.back ? "이대로는 걸음이 모자라. 처음부터. " : ""}먼저 반짝이는 칸으로 가. "가까운 카드라고 다 필요한 건 아니야. 사육실 앞 문부터 거꾸로 따져 봐."`, `${nm(c.friend)}: ${z.back ? "Not enough steps left this way. Start over. " : ""}Go to the flashing square first. "Not every nearby card is one you need. Work back from the door in front of the animal room."`); c.flash = z?.to; open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        if (c.flash != null) { const f = box.querySelector(`[data-sq="${c.flash}"]`); if (f) f.style.outline = "3px solid #facc15"; c.flash = null; }
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("토요일 9~12시, 질환모델동물센터에서 주말 사료 보급을 도울 학생을 찾아요.", "Saturdays 9:00-12:00, the disease-model animal center needs a student to help with weekend feed runs."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 사료 보급은 끝. 사육실마다 조용하다.", "This week's feed runs are done. Every animal room is quiet."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("사료 보급은 9~12시예요.", "Feed runs are 9:00-12:00."))); return frame(parts); }
      parts.push(el("p", null, L("관리 선생님: \"구역마다 출입문 색이 달라서 같은 색 카드가 있어야 열려요. 카드는 층 여기저기 보관함에 있고요. 문을 오래 열어 두면 안 되니까 걸음을 아껴 줘요.\"", "Caretaker: \"Each zone's door is a different color and opens only with the matching card. The cards are in lockers around the floor. Doors shouldn't stay open long, so keep your steps short.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🐁 수레 받기", "🐁 Take the cart"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#feedcart-card")?.remove();
      const box = el("div", "fact"); box.id = "feedcart-card";
      const b = btn(L("🐁 사료 수레 보급 알바", "🐁 Feed cart shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🐁", color: "#64748b", t: L("사료 수레 미는 중", "Pushing the feed cart"), m: L(`층 ${S.cur.i + 1}/2`, `Floor ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "🐁", color: "#64748b", t: L("동물센터 사료 보급 알바", "Animal center feed shift"), m: L("토 9~12시, 질환모델동물센터(E18)", "Sat 9:00-12:00, E18"), go: open, later: h() < 7 };
    });
    K.feedCart = { open, start, go, undo, reset, hint, cur, opt, path, greedy, make, get state() { return S; } };
  });
})();
