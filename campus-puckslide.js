/* campus-puckslide.js: 🏒 관평 전민 동네 실내 빙상장 어린이 아이스하키 교실 봉사. 일요일 13~16시, 주마다 한 번, 관평 전민 300m 안.
   - 얼음판 칸 위에 퍽 하나, 고깔(🔶) 여러 개, 표시 자리(⭕) 하나. 스틱으로 한 방향을 치면 퍽은 고깔이나 펜스에 막힐 때까지 미끄러진다.
   - 퍽을 표시 자리에 멈춰 세워 아이들에게 시범을 보인다(얼음 미끄럼 퍼즐, 가장 짧은 수는 BFS).
   - 판 둘(7x7 가장 짧은 5~6번, 8x8 7~9번). 표시 쪽으로 곧장 치는 쉬운 길로는 못 닿는 판만 낸다.
   - 가장 짧은 수 + 2번까지만. 넘기면 틀린 한 번, 퍽을 처음 자리로. 무르기 있음. 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 칠 방향을 짚어 준다. 봉사 2시간, 우정 +2(별 둘 +3).
   이벤트 puckSlide {stars, friend, first}
   API: KRPG.puckSlide = {open(), start(friend), hit(dir), undo(), reset(), hint(), cur(), slide, dists, greedy, make, state}
   저장 "kaist.puckslide.v1"  끄기 ?puckslide=0, 시험 ?puckslideany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]puckslide=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.puckslide.v1", ANY = /[?&]puckslideany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // 위, 오른쪽, 아래, 왼쪽

  // 판 P = {n, cones: 칸 번호 배열}. 칸 p에서 d로 치면 멈추는 칸
  function slide(P, p, d) {
    const n = P.n, C = new Set(P.cones); let x = p % n, y = (p / n) | 0;
    for (;;) { const nx = x + DX[d], ny = y + DY[d]; if (nx < 0 || ny < 0 || nx >= n || ny >= n || C.has(ny * n + nx)) break; x = nx; y = ny; }
    return y * n + x;
  }
  // 목표에서 거꾸로가 아니라 시작에서 BFS: 칸마다 가장 짧은 수
  function dists(P, from) {
    const D = new Map([[from, 0]]); let q = [from];
    while (q.length) { const nq = []; for (const p of q) for (let d = 0; d < 4; d++) { const t = slide(P, p, d); if (!D.has(t)) { D.set(t, D.get(p) + 1); nq.push(t); } } q = nq; }
    return D;
  }
  // 남은 가장 짧은 수(목표까지). 없으면 Infinity
  function left(P, p) {
    const D = dists(P, p); return D.has(P.goal) ? D.get(P.goal) : Infinity;
  }
  function next(P, p) { const k = left(P, p); for (let d = 0; d < 4; d++) if (left(P, slide(P, p, d)) === k - 1) return d; return -1; }
  // 쉬운 길: 목표에 가장 가까워지는 쪽으로 치기(같은 칸 되밟으면 그만)
  function greedy(P, lim) {
    const n = P.n, man = p => Math.abs(p % n - P.goal % n) + Math.abs(((p / n) | 0) - ((P.goal / n) | 0)); let p = P.start; const seen = new Set([p]);
    for (let k = 0; k < lim; k++) {
      let best = -1, bd = Infinity; for (let d = 0; d < 4; d++) { const t = slide(P, p, d); if (t !== p && man(t) < bd) { bd = man(t); best = t; } }
      if (best < 0 || seen.has(best)) return false; p = best; seen.add(p); if (p === P.goal) return true;
    }
    return false;
  }
  function make(seed) {
    let v = mix("pk1" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (n, lo, hi) => {
      for (let t = 0; t < 800; t++) {
        const cones = new Set(), k = Math.round(n * n * (0.13 + R(5) / 100));
        while (cones.size < k) cones.add(R(n * n));
        const free = []; for (let i = 0; i < n * n; i++) if (!cones.has(i)) free.push(i);
        const start = free[R(free.length)], P = { n, cones: [...cones], start, goal: -1 }, D = dists(P, start);
        const ok = [...D].filter(([p, s]) => s >= lo && s <= hi);
        for (let j = ok.length - 1; j > 0; j--) { const r = R(j + 1); [ok[j], ok[r]] = [ok[r], ok[j]]; }
        for (const [g, s] of ok) { P.goal = g; if (!greedy(P, s + 2)) return { ...P, opt: s, lim: s + 2 }; }
      }
      return null;
    };
    const p = one(7, 5, 6), q = one(8, 7, 9);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 14, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 0;
    const isTime = () => ANY || (isDay() && h() >= 13 && h() < 16);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = P => ({ p: P.start, log: [] });
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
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
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "puckSlide");
      K.rpg?.addXP?.(25 + stars * 12, L("어린이 아이스하키 교실 봉사", "Kids' ice hockey volunteering"));
      K.emit("puckSlide", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function hit(dir) {
      const c = S.cur; dir = +dir; if (!c || !(dir >= 0 && dir < 4)) return null; const P = c.ps[c.i], b = c.b;
      const t = slide(P, b.p, dir); if (t === b.p) return { stuck: true };
      b.log.push(b.p); b.p = t;
      if (t === P.goal) return finish();
      if (b.log.length >= P.lim) { c.miss++; c.b = fresh(P); save(); return { tired: true, miss: c.miss }; }
      save(); return { n: b.log.length };
    }
    function undo() { const c = S.cur; if (!c || !c.b.log.length) return false; c.b.p = c.b.log.pop(); save(); return true; }
    function reset() { const c = S.cur; if (!c) return false; c.b = fresh(c.ps[c.i]); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i]; let back = false;
      if (c.b.log.length + left(P, c.b.p) > P.lim) { back = true; c.b = fresh(P); }
      c.hinted = c.i; save(); return { d: next(P, c.b.p), back };
    }

    let dialog = null, note = null, mate = null;
    const dn = k => [L("위", "up"), L("오른쪽", "right"), L("아래", "down"), L("왼쪽", "left")][k];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "puckslide"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🏒 관평 빙상장 하키 교실", "🏒 Gwanpyeong rink hockey class")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`아이들이 스틱으로 얼음을 탁탁 두드린다. 코치님: "오늘 시범 최고였어요. 애들이 퍽 멈추는 자리를 보더라고요." 별 ${z.end.stars}개, 봉사 2시간.`, `The kids tap their sticks on the ice. Coach: "Best demo today. They were actually watching where the puck stops." ${z.end.stars} stars, 2 volunteer hours.`) : L("퍽이 표시 자리에 딱 섰다. 아이들이 와 소리를 낸다. 다음 판.", "The puck stops right on the mark. The kids go \"Whoa.\" Next drill.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], b = c.b, C = new Set(P.cones);
        parts.push(el("p", "letter", L(`연습 ${c.i + 1}/2. 화살표로 치면 퍽(⚫)이 고깔(🔶)이나 펜스에 막힐 때까지 미끄러져요. 표시 자리(⭕)에 멈춰 세워요. 친 횟수 ${b.log.length}/${P.lim}, 틀린 횟수 ${c.miss}번.`, `Drill ${c.i + 1}/2. Use the arrows to hit the puck (⚫); it slides until a cone (🔶) or the boards stop it. Make it stop on the mark (⭕). Hits ${b.log.length}/${P.lim}, misses: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `display:grid;grid-template-columns:repeat(${P.n},38px);gap:2px;margin:8px auto;width:max-content;background:#bae6fd;padding:6px;border-radius:12px;border:4px solid #e2e8f0`;
        for (let i = 0; i < P.n * P.n; i++) {
          const t = el("div", null, i === b.p ? "⚫" : C.has(i) ? "🔶" : i === P.goal ? "⭕" : ""); t.dataset.sq = i;
          t.style.cssText = `width:38px;height:38px;display:flex;align-items:center;justify-content:center;font-size:20px;border-radius:6px;background:${i === P.goal ? "#fecaca" : "#e0f2fe"}`;
          box.append(t);
        }
        parts.push(box);
        const pad = el("div"); pad.style.cssText = "display:grid;grid-template-columns:repeat(3,52px);gap:4px;margin:4px auto;width:max-content";
        ["", 0, "", 3, "", 1, "", 2, ""].forEach(k => {
          if (k === "") { pad.append(el("span")); return; }
          const a = btn(["⬆️", "➡️", "⬇️", "⬅️"][k], () => { const z = hit(k); if (z?.tired) note = L("아이들이 지루해한다. 퍽을 처음 자리로 돌리고 다시.", "The kids are getting bored. Puck back to the start, try again."); else if (z?.stuck) note = L("그쪽은 바로 막혀 있어요.", "It's blocked that way."); else if (z?.done) note = doneMsg(z); open(); });
          a.dataset.hit = k; a.style.cssText += ";height:44px;font-size:22px;padding:0"; pad.append(a);
        });
        parts.push(pad);
        const r2 = el("div", "row");
        const ub = btn(L("↩️ 무르기", "↩️ Undo"), () => { undo(); open(); }); ub.dataset.go = "undo"; r2.append(ub);
        const rs = btn(L("🔄 처음 자리", "🔄 Restart"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${z.back ? "이대로는 횟수가 모자라. 처음부터. " : ""}${dn(z.d)}으로 쳐. "표시 자리 바로 옆에 막아 줄 고깔이 어디 있는지부터 봐. 거기서 거꾸로 와."`, `${nm(c.friend)}: ${z.back ? "Not enough hits left this way. Start over. " : ""}Hit it ${dn(z.d)}. "First find which cone can stop it on the mark, then work back from there."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("일요일 13~16시, 관평 동네 빙상장 어린이 아이스하키 교실에서 시범 도우미를 찾아요.", "Sundays 13:00-16:00, the kids' ice hockey class at the Gwanpyeong neighborhood rink needs a demo helper."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 하키 교실은 끝났어요. 얼음판에 스틱 자국만 남았다.", "This week's class is over. Only stick marks are left on the ice."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("하키 교실은 13~16시예요.", "Hockey class runs 13:00-16:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("관평 전민 쪽으로 가요.", "Head to Gwanpyeong and Jeonmin."))); return frame(parts); }
      parts.push(el("p", null, L("동네 코치님: \"애들이 퍽을 세게만 쳐요. 얼음에선 한 번 치면 막힐 때까지 가니까, 어디서 멈출지 보고 쳐야 하거든요. 표시 자리에 딱 세우는 시범 좀 보여 줄래요? 곧장 쳐서는 안 서는 자리로 골랐어요.\"", "Neighborhood coach: \"The kids just hit the puck hard. On ice it slides until something stops it, so you have to see where it'll stop. Can you demo stopping it right on the mark? I picked spots you can't reach by hitting straight at them.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🏒 스틱 받기", "🏒 Grab a stick"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🏒", color: "#0ea5e9", t: L("하키 시범 중", "Giving the hockey demo"), m: L(`연습 ${S.cur.i + 1}/2`, `Drill ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 16) return null;
      return { ic: "🏒", color: "#0ea5e9", t: L("어린이 아이스하키 교실 봉사", "Kids' ice hockey volunteering"), m: L("일 13~16시, 관평 전민", "Sun 13:00-16:00, Gwanpyeong"), go: open, later: h() < 11 };
    });
    K.puckSlide = { open, start, hit, undo, reset, hint, cur, slide, dists, left, next, greedy, make, get state() { return S; } };
  });
})();
