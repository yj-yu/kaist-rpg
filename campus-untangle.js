/* campus-untangle.js: 🕸️ 소망관(N16) 통신실 공유기 자리 옮기기 알바(기숙사 자치회). 화요일 14~17시, 주마다 한 번, 건물 카드.
   - 벽판 6x6 구멍에 공유기가 꽂혀 있고 공유기끼리 케이블로 이어져 있다. 케이블이 엇갈리면 잡음이 난다.
   - 공유기를 다른 구멍으로 옮겨 어떤 케이블도 엇갈리거나 남의 공유기를 지나가지 않게 한다(평면 그래프 풀기).
   - 판 둘(공유기 7, 9). 원래 엇갈림 없이 놓인 모양을 흩어 만들어 늘 풀린다.
   - 공유기를 누르고 빈 구멍을 누르면 옮긴다. 점검에서 엇갈림이 남으면 틀린 한 번. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 공유기 하나를 맞는 자리로 옮겨 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 untangle {stars, friend, first, pay}
   API: KRPG.untangle = {open(), start(friend), tap(k), check(), reset(), hint(), cur(), crossings, make, state}
   저장 "kaist.untangle.v1"  끄기 ?untangle=0, 시험 ?untangleany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]untangle=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.untangle.v1", ANY = /[?&]untangleany=1\b/.test(location.search), CODE = "N16", G = 6;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  const xy = s => [s % G, (s / G) | 0];
  const orient = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const onSeg = (a, b, p) => orient(a, b, p) === 0 && Math.min(a[0], b[0]) <= p[0] && p[0] <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= p[1] && p[1] <= Math.max(a[1], b[1]);
  // 엇갈린 케이블 번호들: 서로 엇갈리거나, 끝이 아닌 공유기를 지나가는 케이블
  function crossings(pos, E) {
    const bad = new Set(), P = pos.map(xy);
    E.forEach(([a, b], k) => {
      P.forEach((p, i) => { if (i !== a && i !== b && onSeg(P[a], P[b], p)) bad.add(k); });
      for (let j = k + 1; j < E.length; j++) {
        const [c, d] = E[j]; if (a === c || a === d || b === c || b === d) continue;
        const o1 = orient(P[a], P[b], P[c]), o2 = orient(P[a], P[b], P[d]), o3 = orient(P[c], P[d], P[a]), o4 = orient(P[c], P[d], P[b]);
        if ((o1 * o2 < 0 && o3 * o4 < 0) || onSeg(P[a], P[b], P[c]) || onSeg(P[a], P[b], P[d]) || onSeg(P[c], P[d], P[a]) || onSeg(P[c], P[d], P[b])) { bad.add(k); bad.add(j); }
      }
    });
    return bad;
  }
  function make(seed) {
    let v = mix("ut1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (n, extra, lo) => {
      for (let t = 0; t < 500; t++) {
        const home = []; while (home.length < n) { const s = R(G * G); if (!home.includes(s)) home.push(s); }
        // 짧은 것부터 엇갈림 없는 케이블만
        const pairs = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const [x1, y1] = xy(home[a]), [x2, y2] = xy(home[b]); pairs.push([a, b, Math.hypot(x1 - x2, y1 - y2) + R(100) / 400]); }
        pairs.sort((p, q) => p[2] - q[2]);
        const E = [], deg = new Array(n).fill(0);
        for (const [a, b] of pairs) { if (E.length >= n - 1 + extra) break; if (deg[a] >= 4 || deg[b] >= 4) continue; E.push([a, b]); if (crossings(home, E).size) E.pop(); else { deg[a]++; deg[b]++; } }
        if (E.length < n - 1 + extra || deg.some(x => !x)) continue;
        for (let k = 0; k < 40; k++) {
          const pos = []; while (pos.length < n) { const s = R(G * G); if (!pos.includes(s)) pos.push(s); }
          if (crossings(pos, E).size >= lo) return { n, E, home, pos };
        }
      }
      return null;
    };
    const p = one(7, 3, 4), q = one(9, 5, 6);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, pos: ps[0].pos.slice(), sel: -1, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    // 공유기를 누르면 고르고, 빈 구멍을 누르면 옮긴다(k는 구멍 번호)
    function tap(s) {
      const c = S.cur; s = +s; if (!c || !(s >= 0 && s < G * G)) return null; const j = c.pos.indexOf(s);
      if (j >= 0) { c.sel = c.sel === j ? -1 : j; save(); return { sel: c.sel }; }
      if (c.sel < 0) return null; c.pos[c.sel] = s; c.sel = -1; save(); return { moved: true };
    }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], bad = crossings(c.pos, P.E).size;
      if (bad) { c.miss++; save(); return { bad, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.sel = -1;
      if (c.i < 2) { c.pos = c.ps[c.i].pos.slice(); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("통신실 케이블 정리 알바", "Network room cable shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "untangle");
      K.rpg?.addXP?.(20 + stars * 12, L("케이블 정리", "Cable untangling"));
      K.emit("untangle", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.pos = c.ps[c.i].pos.slice(); c.sel = -1; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const j = P.home.findIndex((s, k) => c.pos[k] !== s); if (j < 0) return null;
      const o = c.pos.indexOf(P.home[j]); if (o >= 0) c.pos[o] = c.pos[j];
      c.pos[j] = P.home[j]; c.sel = -1; c.hinted = c.i; save(); return { j };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "untangle"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🕸️ 소망관 통신실 케이블 정리", "🕸️ N16 network room cables")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`잡음 표시등이 하나씩 꺼지고 초록불만 남는다. 복도 끝에서 "와이파이 빨라졌다!" 소리가 들린다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The noise lights go out one by one until only green is left. Down the hall someone yells, "The Wi-Fi got faster!" ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 벽판은 됐어요. 옆 층 벽판으로.", "This panel is done. On to the next floor's panel.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], bad = crossings(c.pos, P.E);
        parts.push(el("p", "letter", L(`벽판 ${c.i + 1}/2. 공유기를 누르고 빈 구멍을 누르면 옮겨요. 케이블이 서로 엇갈리거나 다른 공유기를 지나가지 않게. 빨간 케이블 ${bad.size}개, 틀린 점검 ${c.miss}번.`, `Panel ${c.i + 1}/2. Tap a router, then an empty hole to move it. No cable may cross another or pass over a router. Red cables: ${bad.size}, wrong checks: ${c.miss}.`)));
        const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
        const C = 54, s = mk("svg", { viewBox: `0 0 ${G * C} ${G * C}` }); s.style.cssText = "width:100%;max-width:330px;display:block;margin:6px auto;background:#0f172a;border-radius:10px";
        const at = k => { const [x, y] = xy(c.pos[k]); return [x * C + C / 2, y * C + C / 2]; };
        for (let q = 0; q < G * G; q++) {
          const [x, y] = xy(q), g = mk("g", { "data-hole": q }); g.style.cursor = "pointer";
          g.append(mk("rect", { x: x * C, y: y * C, width: C, height: C, fill: "transparent" }), mk("circle", { cx: x * C + C / 2, cy: y * C + C / 2, r: 3, fill: "#334155" }));
          g.addEventListener("click", () => { tap(q); open(); }); s.append(g);
        }
        P.E.forEach(([a, b], k) => { const [x1, y1] = at(a), [x2, y2] = at(b); const ln = mk("line", { x1, y1, x2, y2, stroke: bad.has(k) ? "#ef4444" : "#38bdf8", "stroke-width": 4, "stroke-linecap": "round" }); ln.style.pointerEvents = "none"; s.append(ln); });
        c.pos.forEach((q, k) => {
          const [x, y] = at(k), g = mk("g", { "data-hole": q }); g.style.cursor = "pointer";
          g.append(mk("circle", { cx: x, cy: y, r: 15, fill: c.sel === k ? "#ca8a04" : "#1e293b", stroke: c.sel === k ? "#fde047" : "#e2e8f0", "stroke-width": 3 }));
          const tx = mk("text", { x, y: y + 6, "text-anchor": "middle", "font-size": 16, fill: "#fff" }); tx.textContent = "📶"; g.append(tx);
          g.addEventListener("click", () => { tap(q); open(); }); s.append(g);
        });
        parts.push(s);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = L(`아직 엇갈린 케이블이 ${z.bad}개 있어요.`, `${z.bad} cables still cross.`); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 처음 자리", "🔄 Reset"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: 이거 하나는 제자리로 옮겼어. "케이블 많은 공유기를 가운데 두고, 하나만 이어진 건 바깥으로 빼."`, `${nm(c.friend)}: I moved this one where it belongs. "Put the routers with the most cables in the middle and push the single-cable ones outward."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 14~17시, 소망관 자치회가 통신실 케이블을 정리할 학생을 찾아요.", "Tuesdays 14:00-17:00, the N16 dorm council needs someone to sort out the network room cables."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 통신실은 정리 끝. 초록 불빛만 깜빡인다.", "The network room is sorted this week. Only green lights blink."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("통신실 알바는 14~17시예요.", "The network room shift runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("자치회 총무: \"케이블은 길이가 넉넉해서 그대로 두고, 공유기만 다른 구멍으로 옮기면 돼. 엇갈린 데마다 잡음이 나서 와이파이가 끊긴대. 처음엔 다 엇갈려 있는데 원래는 깔끔하게 놓을 수 있대.\"", "Council treasurer: \"The cables are long enough to stay put; just move the routers to other holes. Every crossing adds noise and drops the Wi-Fi. They're a tangle now, but supposedly they fit with no crossings.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🕸️ 통신실 열쇠 받기", "🕸️ Take the room key"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#untangle-card")?.remove();
      const box = el("div", "fact"); box.id = "untangle-card";
      const b = btn(L("🕸️ 통신실 케이블 정리 알바", "🕸️ Network room cable shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🕸️", color: "#0284c7", t: L("케이블 정리 중", "Untangling cables"), m: L(`벽판 ${S.cur.i + 1}/2`, `Panel ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "🕸️", color: "#0284c7", t: L("통신실 케이블 정리 알바", "Network room cable shift"), m: L("화 14~17시, 소망관(N16)", "Tue 14:00-17:00, N16"), go: open, later: h() < 12 };
    });
    K.untangle = { open, start, tap, check, reset, hint, cur, crossings, make, get state() { return S; } };
  });
})();
