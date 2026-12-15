/* campus-deadlock.js: ⛓️ 정보전자공학동(E3) 운영체제 실습 서버 교착 풀기 조교 알바. 목요일 14~17시, 주마다 한 번, 건물 카드.
   - 실습 서버에서 프로세스들이 서로 자원을 붙잡고 기다리다 멈췄다(대기 그래프, 화살표 = "이걸 기다려요").
   - 기다림 고리가 하나도 안 남도록 가장 적은 프로세스만 강제 종료한다(최소 피드백 꼭짓점 집합). 판 둘(7개, 9개).
   - "화살표가 가장 많이 붙은 프로세스부터 끄기"(greedy)는 하나 더 끄는 판만 낸다.
   - 프로세스를 누르면 끄고 켠다. 고리에 걸린 화살표는 빨갛게. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 가장 가까운 최소 답 쪽으로 프로세스 하나를 바꿔 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 deadLock {stars, friend, first, pay}
   API: KRPG.deadLock = {open(), start(friend), tap(p), check(), reset(), hint(), cur(), stuck, cyc, best, greedy, make, state}
   저장 "kaist.deadlock.v1"  끄기 ?deadlock=0, 시험 ?deadlockany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]deadlock=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.deadlock.v1", ANY = /[?&]deadlockany=1\b/.test(location.search), CODE = "E3";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const bits = x => { let c = 0; while (x) { c += x & 1; x >>>= 1; } return c; };

  // P: {n, e: [[a, b]] a가 b를 기다림}. off 비트: 끈 프로세스
  // 고리에 걸린 프로세스 비트(살아 있는 것끼리, 바깥으로 못 빠지는 것만 남기기)
  function stuck(P, off) {
    let live = ((1 << P.n) - 1) & ~off, ch = true;
    while (ch) {
      ch = false;
      for (let a = 0; a < P.n; a++) {
        if (!(live >> a & 1)) continue;
        const out = P.e.some(([x, y]) => x === a && live >> y & 1), inn = P.e.some(([x, y]) => y === a && live >> x & 1);
        if (!out || !inn) { live &= ~(1 << a); ch = true; }
      }
    }
    return live;
  }
  // 고리 위 프로세스와 고리 화살표(b에서 a로 되돌아올 수 있으면)
  function cyc(P, off) {
    const n = P.n, live = ((1 << n) - 1) & ~off, reach = [];
    for (let a = 0; a < n; a++) {
      let m = 0; const q = [a];
      while (q.length) { const x = q.pop(); for (const [u, w] of P.e) if (u === x && live >> w & 1 && !(m >> w & 1)) { m |= 1 << w; q.push(w); } }
      reach.push(m);
    }
    const red = ([a, b]) => !!(live >> a & 1 && live >> b & 1 && reach[b] >> a & 1);
    let on = 0; for (const e of P.e) if (red(e)) on |= 1 << e[0] | 1 << e[1];
    return { on, red };
  }
  function best(P) {
    let bk = P.n, sols = [];
    for (let s = 0; s < 1 << P.n; s++) {
      const k = bits(s); if (k > bk || stuck(P, s)) continue;
      if (k < bk) { bk = k; sols = []; } sols.push(s);
    }
    return { k: bk, sols };
  }
  function greedy(P) {
    let off = 0, k = 0;
    for (let st = stuck(P, off); st; st = stuck(P, off)) {
      let bj = -1, bv = -1;
      for (let a = 0; a < P.n; a++) { if (!(st >> a & 1)) continue; const v = P.e.filter(([x, y]) => (x === a || y === a) && st >> x & 1 && st >> y & 1).length; if (v > bv) { bv = v; bj = a; } }
      off |= 1 << bj; k++;
    }
    return k;
  }
  function make(seed) {
    let v = mix("dl" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = (n, ne) => {
      for (let t = 0; t < 8000; t++) {
        const seen = new Set(), e = [];
        while (e.length < ne) {
          const a = R(n), b = R(n); if (a === b || seen.has(a * n + b)) continue;
          if (seen.has(b * n + a) && R(3)) continue;
          seen.add(a * n + b); e.push([a, b]);
        }
        const P = { n, e };
        let deg = new Array(n).fill(0); e.forEach(([a, b]) => { deg[a]++; deg[b]++; }); if (deg.some(x => x === 0)) continue;
        const B = best(P); if (B.k < 2 || greedy(P) <= B.k) continue;
        return { ...P, opt: B.k, sol: B.sols[0] };
      }
      return null;
    };
    const p = one(7, 11), q = one(9, 15);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 15, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 4;
    const isTime = () => ANY || (isDay() && h() >= 14 && h() < 17);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, off: 0, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(p) { const c = S.cur; p = +p; if (!c) return null; const P = c.ps[c.i]; if (!(p >= 0 && p < P.n)) return null; c.off ^= 1 << p; save(); return !!(c.off >> p & 1); }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = bits(cyc(P, c.off).on), k = bits(c.off);
      if (left || k > P.opt) { c.miss++; save(); return { left, more: k, opt: P.opt, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.off = 0;
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("운영체제 실습 조교 알바", "OS lab TA shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "deadLock");
      K.rpg?.addXP?.(20 + stars * 12, L("교착 상태 풀기", "Breaking deadlocks"));
      K.emit("deadLock", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.off = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let t = P.sol, bd = 99; for (const s of best(P).sols) { const dd = bits(s ^ c.off); if (dd < bd) { bd = dd; t = s; } }
      const diff = t ^ c.off; if (!diff) return null;
      const pick = (c.off & diff) || diff, p = 31 - Math.clz32(pick & -pick);
      c.off ^= 1 << p; c.hinted = c.i; save(); return { p, off: !!(c.off >> p & 1) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "deadlock"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("⛓️ 실습 서버 교착 풀기", "⛓️ Lab server deadlock")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`멈춰 있던 터미널 줄이 한꺼번에 흘러내린다. 실습실 여기저기서 "돌아간다!" 소리가 난다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `Frozen terminals start scrolling all at once. "It's running!" echoes around the lab. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 서버는 풀렸어요. 다음 서버.", "This server is unstuck. Next one.");
    const why = z => z.left ? L(`아직 서로 기다리는 고리에 프로세스 ${z.left}개가 걸려 있어요.`, `${z.left} processes are still caught in a wait cycle.`) : L(`고리는 다 풀렸지만 ${z.more}개를 껐어요. ${z.opt}개만 꺼도 돼요.`, `No cycles left, but you killed ${z.more}. Killing ${z.opt} is enough.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], cy0 = cyc(P, c.off), st = cy0.on, W = 300, R0 = 118, cx = W / 2, cy = W / 2;
        const xy = a => [cx + R0 * Math.sin(2 * Math.PI * a / P.n), cy - R0 * Math.cos(2 * Math.PI * a / P.n)];
        parts.push(el("p", "letter", L(`서버 ${c.i + 1}/2. 화살표는 "이 프로세스를 기다려요". 빨간 화살표는 서로 기다리는 고리예요. 프로세스를 눌러 강제 종료하고 다시 누르면 살려요. 고리가 하나도 안 남게, 끄는 건 가장 적게. 끈 것 ${bits(c.off)}개, 틀린 점검 ${c.miss}번.`, `Server ${c.i + 1}/2. An arrow means "waits for this process". Red arrows form wait cycles. Tap a process to kill it, tap again to revive it. Leave no cycle, killing as few as possible. ${bits(c.off)} killed, wrong checks: ${c.miss}.`)));
        const box = el("div"); box.style.cssText = `position:relative;width:${W}px;height:${W}px;margin:6px auto`;
        let svg = `<svg width="${W}" height="${W}" style="position:absolute;left:0;top:0"><defs><marker id="dlk-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#94a3b8"/></marker><marker id="dlk-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#ef4444"/></marker></defs>`;
        for (const [a, b] of P.e) {
          if (c.off >> a & 1 || c.off >> b & 1) continue;
          const [x1, y1] = xy(a), [x2, y2] = xy(b), dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
          const two = P.e.some(([x, y]) => x === b && y === a), sx = two ? -uy * 5 : 0, sy = two ? ux * 5 : 0, red = cy0.red([a, b]);
          svg += `<line x1="${x1 + ux * 17 + sx}" y1="${y1 + uy * 17 + sy}" x2="${x2 - ux * 19 + sx}" y2="${y2 - uy * 19 + sy}" stroke="${red ? "#ef4444" : "#94a3b8"}" stroke-width="${red ? 2.6 : 1.8}" marker-end="url(#dlk-${red ? "r" : "a"})"/>`;
        }
        box.innerHTML = svg + "</svg>";
        for (let a = 0; a < P.n; a++) {
          const [x, y] = xy(a), off = !!(c.off >> a & 1), b = el("button", null, "P" + (a + 1)); b.type = "button"; b.dataset.proc = a;
          b.style.cssText = `position:absolute;left:${x - 16}px;top:${y - 16}px;width:32px;height:32px;padding:0;border-radius:16px;font-size:12px;font-weight:800;text-decoration:${off ? "line-through" : "none"};color:${off ? "#94a3b8" : "#f8fafc"};background:${off ? "#334155" : st >> a & 1 ? "#b91c1c" : "#15803d"};border:2px solid ${off ? "#475569" : "#e2e8f0"}`;
          b.onclick = () => { tap(a); open(); }; box.append(b);
        }
        parts.push(box);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 살리기", "🔄 Revive all"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: P${z.p + 1} ${z.off ? "강제 종료" : "다시 살림"}. "화살표 많은 것부터 끄면 작은 고리들이 따로 남아. 고리 여러 개가 함께 지나는 데를 찾아."`, `${nm(c.friend)}: P${z.p + 1} ${z.off ? "killed" : "revived"}. "Killing the busiest one first leaves small cycles behind. Find where several cycles pass through together."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("목요일 14~17시, 운영체제 실습 서버가 멈출 때 풀어 줄 조교를 찾아요.", "Thursdays 14:00-17:00, the OS lab needs a TA to unfreeze its servers."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 실습 서버는 잘 돌아가요. 팬 소리만 조용하다.", "The lab servers are running fine this week. Only the fans hum."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("실습 조교 알바는 14~17시예요.", "The lab TA shift runs 14:00-17:00."))); return frame(parts); }
      parts.push(el("p", null, L("운영체제 실습 담당 조교: \"과제 서버가 또 교착이야. 프로세스끼리 서로 붙잡고 기다려. 몇 개만 강제 종료하면 되는데, 학생들 작업이니 가장 적게 꺼 줘. 화살표 많은 것부터 끄면 꼭 하나 더 죽이더라.\"", "OS lab head TA: \"The assignment server deadlocked again. Processes are holding each other up. Killing a few will fix it, but those are students' jobs, so kill as few as you can. Going after the busiest one always costs an extra kill.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("⛓️ 서버 접속하기", "⛓️ Log into the server"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#deadlock-card")?.remove();
      const box = el("div", "fact"); box.id = "deadlock-card";
      const b = btn(L("⛓️ 운영체제 실습 조교 알바", "⛓️ OS lab TA shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "⛓️", color: "#ef4444", t: L("서버 교착 푸는 중", "Breaking a deadlock"), m: L(`서버 ${S.cur.i + 1}/2`, `Server ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 17) return null;
      return { ic: "⛓️", color: "#ef4444", t: L("운영체제 실습 조교 알바", "OS lab TA shift"), m: L("목 14~17시, 정보전자공학동(E3)", "Thu 14:00-17:00, E3"), go: open, later: h() < 12 };
    });
    K.deadLock = { open, start, tap, check, reset, hint, cur, stuck, cyc, best, greedy, make, get state() { return S; } };
  });
})();
