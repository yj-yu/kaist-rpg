/* campus-passplan.js: 🎫 노은역 청소년 교통 상담 봉사. 화요일 15~18시, 주마다 한 번, 노은 300m 안.
   - 동네 학생이 몇 주치 지하철 일정(날마다 타는 횟수)을 들고 온다. 표는 셋: 한 번 1300원, 하루권 4500원(그날 마음껏),
     7일권 16000원(산 날부터 7일 마음껏). 가장 싸게 다니는 조합을 짜 준다(날짜 DP).
   - "그날그날 싼 것"(7일권 안 씀)과 "앞으로 7일 값이 7일권보다 비싸면 바로 7일권"(greedy) 둘 다 손해인 판만 낸다.
   - 판 둘(3주, 4주). 날을 누르면 그날 산 표가 없음, 하루권, 7일권 차례로 바뀐다. 표가 없는 날은 한 번씩 낸다.
   - 점검에서 한 번까지 틀리면 판마다 별 하나. 친구(우정 1단계)와 오면 판마다 한 번 군더더기 표 하나를 빼거나 맞는 표 하나를 넣어 준다. 봉사 2시간.
   이벤트 passPlan {stars, friend, first}
   API: KRPG.passPlan = {open(), start(friend), tap(i), check(), reset(), hint(), cur(), cost, best, daily, rush, make, state}
   저장 "kaist.passplan.v1"  끄기 ?passplan=0, 시험 ?passplanany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]passplan=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.passplan.v1", ANY = /[?&]passplanany=1\b/.test(location.search), PLACE = "noeun";
  const ONE = 1300, DAY = 4500, WEEK = 16000;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // rides[d] 날마다 타는 횟수, pick[d] 0 없음 1 하루권 2 7일권: 총 값
  function cost(rides, pick) {
    const n = rides.length, cov = Array(n).fill(false); let s = 0;
    pick.forEach((p, d) => { if (p === 1) { s += DAY; cov[d] = true; } else if (p === 2) { s += WEEK; for (let k = d; k < Math.min(n, d + 7); k++) cov[k] = true; } });
    rides.forEach((r, d) => { if (!cov[d]) s += r * ONE; });
    return s;
  }
  // 가장 싼 값과 그 표 고르기
  function best(rides) {
    const n = rides.length, f = Array(n + 8).fill(0), ch = Array(n).fill(0);
    for (let d = n - 1; d >= 0; d--) {
      const a = rides[d] * ONE + f[d + 1], b = rides[d] ? DAY + f[d + 1] : Infinity, c = WEEK + f[Math.min(n, d + 7)];
      f[d] = Math.min(a, b, c); ch[d] = f[d] === a ? 0 : f[d] === b ? 1 : 2;
    }
    const pick = Array(n).fill(0); for (let d = 0; d < n;) { pick[d] = ch[d]; d += ch[d] === 2 ? 7 : 1; }
    return { k: f[0], pick };
  }
  const daily = rides => rides.reduce((s, r) => s + Math.min(r * ONE, r ? DAY : 0), 0);
  function rush(rides) {
    const n = rides.length, pick = Array(n).fill(0);
    for (let d = 0; d < n;) { const next = rides.slice(d, d + 7).reduce((s, r) => s + Math.min(r * ONE, r ? DAY : 0), 0); if (rides[d] && next > WEEK) { pick[d] = 2; d += 7; } else { if (rides[d] * ONE > DAY) pick[d] = 1; d++; } }
    return cost(rides, pick);
  }
  function make(seed) {
    let v = mix("pp" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const one = n => {
      for (let t = 0; t < 4000; t++) {
        const rides = Array.from({ length: n }, () => { const z = R(10); return z < 3 ? 0 : z < 6 ? 2 : z < 8 ? 3 : z < 9 ? 4 : 5; });
        const B = best(rides); if (daily(rides) - B.k < 2000 || rush(rides) - B.k < 1000) continue;
        if (!B.pick.includes(2) || !B.pick.includes(1)) continue;
        return { rides, best: B.k, sol: B.pick };
      }
      return null;
    };
    const p = one(21), q = one(28);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 16, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const near = () => { if (ANY) return true; const q = (K.transit?.places?.() || []).find(p => p.id === PLACE), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 15 && h() < 18);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fresh = c => { c.pick = Array(c.ps[c.i].rides.length).fill(0); };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime() || !near()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, miss: 0 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function tap(x) { const c = S.cur; x = +x; if (!c || !(x >= 0 && x < c.pick.length)) return null; c.pick[x] = (c.pick[x] + 1) % 3; save(); return c.pick[x]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], k = cost(P.rides, c.pick);
      if (k > P.best) { c.miss++; save(); return { k, best: P.best, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars;
      S.cur = null; S.n++; S.stars += stars; S.last = { day: d(), stars, friend: c.friend }; save();
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "passPlan");
      K.rpg?.addXP?.(25 + stars * 12, L("청소년 교통 상담 봉사", "Youth transit advice volunteering"));
      K.emit("passPlan", { stars, friend: c.friend, first: S.n === 1 });
      return { ...res, end: { stars } };
    }
    function reset() { const c = S.cur; if (!c) return false; fresh(c); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      let x = c.pick.findIndex((p, k) => p && p !== P.sol[k]); const off = x >= 0;
      if (off) c.pick[x] = 0; else { x = P.sol.findIndex((p, k) => p && c.pick[k] !== p); if (x < 0) return null; c.pick[x] = P.sol[x]; }
      c.hinted = c.i; save(); return { x, off, p: P.sol[x] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "passplan"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🎫 지하철 표 고르기", "🎫 Picking subway passes")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const won = x => x.toLocaleString() + L("원", " won");
    const doneMsg = z => z.end ? L(`학생이 "용돈이 이만큼 남네요!" 하며 꾸벅 인사한다. 역무원이 상담 일지에 도장을 찍어 준다. 별 ${z.end.stars}개, 봉사 2시간.`, `The student bows: "That much allowance left over!" The station staff stamps your volunteer log. ${z.end.stars} stars, 2 volunteer hours.`) : L("이 학생 일정은 다 짰어요. 다음 학생.", "This student's plan is done. Next student.");
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], n = P.rides.length, cov = Array(n).fill(0);
        c.pick.forEach((p, k) => { if (p === 1) cov[k] = 1; if (p === 2) for (let q = k; q < Math.min(n, k + 7); q++) cov[q] = 2; });
        parts.push(el("p", "letter", L(`학생 ${c.i + 1}/2. 한 번 ${won(ONE)}, 하루권 ${won(DAY)}, 7일권 ${won(WEEK)}(산 날부터 7일). 날을 누르면 그날 사는 표가 없음, 하루권, 7일권 차례. 지금 ${won(cost(P.rides, c.pick))}, 틀린 점검 ${c.miss}번.`, `Student ${c.i + 1}/2. Single ${won(ONE)}, day pass ${won(DAY)}, 7-day pass ${won(WEEK)} (7 days from purchase). Tap a day: none, day pass, 7-day pass. Now ${won(cost(P.rides, c.pick))}, wrong checks: ${c.miss}.`)));
        const g = el("div"); g.style.cssText = "display:grid;grid-template-columns:repeat(7,1fr);gap:3px;max-width:350px;margin:6px auto";
        ["월", "화", "수", "목", "금", "토", "일"].forEach((w, k) => { const s = el("div", "sub", L(w, ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"][k])); s.style.textAlign = "center"; g.append(s); });
        for (let x = 0; x < n; x++) {
          const p = c.pick[x], k = el("button"); k.type = "button"; k.dataset.day = x;
          k.innerHTML = `<b>${x + 1}</b><br>${P.rides[x] ? "🚇" + P.rides[x] : "-"}<br><small>${p === 1 ? L("하루", "Day") : p === 2 ? L("7일", "7-day") : ""}</small>`;
          k.style.cssText = `padding:3px 0;border-radius:6px;font-size:12px;line-height:1.25;color:#0f172a;border:${p ? "3px solid #f59e0b" : "1px solid #475569"};background:${cov[x] === 2 ? "#c4b5fd" : cov[x] === 1 ? "#fde68a" : P.rides[x] ? "#e2e8f0" : "#94a3b8"}`;
          k.onclick = () => { tap(x); open(); };
          g.append(k);
        }
        parts.push(g);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = L(`${won(z.k)}이 들어요. ${won(z.best)}까지 줄일 수 있어요.`, `That costs ${won(z.k)}. It can go down to ${won(z.best)}.`); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 지우기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${z.x + 1}일 표를 ${z.off ? "뺐어요" : "골라 넣었어요"}. "7일권은 바쁜 주가 시작하는 날 사야 해. 바쁜 날 하나 보고 덜컥 사면 뒤에 비는 날까지 돈 내는 거야."`, `${nm(c.friend)} ${z.off ? "removes" : "sets"} the pass on day ${z.x + 1}. "Buy the 7-day pass where the busy stretch starts. Grab it on one busy day and you pay for empty days after."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개`, `${S.n} weeks, ${S.stars} stars`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 15~18시, 노은역 청소년 교통 상담 창구에서 학생들 지하철 표를 같이 골라 줄 봉사자를 찾아요.", "Tuesdays 15:00-18:00, the Noeun Station youth transit desk needs volunteers to help students pick subway passes."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 상담은 끝났어요. 창구에 감사 쪽지가 붙어 있다.", "This week's advice sessions are done. A thank-you note is stuck on the desk."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("교통 상담은 15~18시예요.", "Transit advice is 15:00-18:00."))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L("노은 동네로 가요.", "Head to Noeun."))); return frame(parts); }
      parts.push(el("p", null, L("역무원: \"학생들이 한 달 일정표를 들고 와. 그날그날 싼 표만 사거나, 바쁜 날 보자마자 7일권을 사면 꼭 몇천 원이 새더라. 제일 싸게 짜 줘.\"", "Station staff: \"Students bring their monthly schedules. Buying the cheapest ticket day by day, or grabbing a 7-day pass the moment a busy day shows up, always leaks a few thousand won. Find the cheapest plan.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🎫 상담 시작", "🎫 Start advising"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🚉", color: "#c4b5fd", t: L("지하철 표 고르는 중", "Picking subway passes"), m: L(`학생 ${S.cur.i + 1}/2`, `Student ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 18) return null;
      return { ic: "🚉", color: "#c4b5fd", t: L("청소년 교통 상담 봉사", "Youth transit advice volunteering"), m: L("화 15~18시, 노은", "Tue 15:00-18:00, Noeun"), go: open, later: h() < 13 };
    });
    K.passPlan = { open, start, tap, check, reset, hint, cur, cost, best, daily, rush, make, get state() { return S; } };
  });
})();
