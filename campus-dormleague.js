/* campus-dormleague.js: 🥅 사랑관(N14) 층별 풋살 리그 일정 짜기 알바(기숙사 자치회). 화요일 19~22시, 주마다 한 번, 건물 카드.
   - 층끼리 잡힌 경기들이 있다. 한 층은 하룻밤에 한 경기만 뛸 수 있다. 모든 경기를 가장 적은 밤에 끝내게 밤을 정한다(변 색칠, edge coloring).
   - 판 둘(층 6에 경기 9, 층 7에 경기 12). 답은 가장 많이 뛰는 층의 경기 수이거나 하나 많다.
   - "목록 순서대로 비는 가장 이른 밤에 넣기"(greedy)는 하루 더 쓰는 판만 낸다.
   - 위 밤 단추로 밤을 고르고 경기를 누르면 그 밤에 넣는다(다시 누르면 뺌). 같은 밤에 겹치는 층이 있으면 빨갛게. 점검에서 한 번까지 틀리면 판마다 별 하나.
   - 친구(우정 1단계)와 오면 판마다 한 번 경기 하나를 맞는 밤으로 옮겨 준다.
   수고비 12000 + 별마다 3000, 우정 +2(별 둘 +3).
   이벤트 dormLeague {stars, friend, first, pay}
   API: KRPG.dormLeague = {open(), start(friend), night(k), tap(m), check(), reset(), hint(), cur(), clash, best, greedy, make, state}
   저장 "kaist.dormleague.v1"  끄기 ?dormleague=0, 시험 ?dormleagueany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dormleague=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.dormleague.v1", ANY = /[?&]dormleagueany=1\b/.test(location.search), CODE = "N14";
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const NIGHT = ["#3b82f6", "#22c55e", "#eab308", "#a855f7", "#f97316", "#ec4899"];

  // P: {f 층 수, m: [[a, b]] 경기}, at[]: 경기마다 밤(-1 없음)
  // 같은 밤에 같은 층이 두 번 나오는 경기들
  function clash(P, at) {
    const bad = new Set();
    for (let i = 0; i < P.m.length; i++) for (let j = i + 1; j < P.m.length; j++) {
      if (at[i] < 0 || at[i] !== at[j]) continue; const [a, b] = P.m[i], [c, d] = P.m[j];
      if (a === c || a === d || b === c || b === d) { bad.add(i); bad.add(j); }
    }
    return bad;
  }
  const deg = P => { const g = new Array(P.f).fill(0); P.m.forEach(([a, b]) => { g[a]++; g[b]++; }); return Math.max(...g); };
  function colorable(P, k) {
    const at = new Array(P.m.length).fill(-1), used = Array.from({ length: P.f }, () => 0);
    const go = i => {
      if (i === P.m.length) return true; const [a, b] = P.m[i];
      for (let c = 0; c < k; c++) { if (used[a] >> c & 1 || used[b] >> c & 1) continue; if (i === 0 && c > 0) break; at[i] = c; used[a] |= 1 << c; used[b] |= 1 << c; if (go(i + 1)) return true; used[a] &= ~(1 << c); used[b] &= ~(1 << c); }
      at[i] = -1; return false;
    };
    return go(0) ? at : null;
  }
  function best(P) { for (let k = deg(P); k <= deg(P) + 1; k++) { const at = colorable(P, k); if (at) return { k, at }; } return null; }
  function greedy(P) {
    const used = Array.from({ length: P.f }, () => 0); let mx = 0;
    for (const [a, b] of P.m) { let c = 0; while (used[a] >> c & 1 || used[b] >> c & 1) c++; used[a] |= 1 << c; used[b] |= 1 << c; mx = Math.max(mx, c + 1); }
    return mx;
  }
  function make(seed) {
    let v = mix("dl2" + seed); const R = q => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % q; };
    const one = (f, nm) => {
      for (let t = 0; t < 8000; t++) {
        const seen = new Set(), m = [];
        while (m.length < nm) { let a = R(f), b = R(f); if (a === b) continue; if (a > b) [a, b] = [b, a]; if (seen.has(a * f + b)) continue; seen.add(a * f + b); m.push([a, b]); }
        const P = { f, m }, B = best(P); if (!B || greedy(P) <= B.k) continue;
        return { ...P, opt: B.k, sol: B.at };
      }
      return null;
    };
    const p = one(6, 9), q = one(7, 12);
    return p && q ? [p, q] : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 20, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const isDay = () => ANY || cal().weekday === 2;
    const isTime = () => ANY || (isDay() && h() >= 19 && h() < 22);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const fl = a => L(`${a + 1}층`, `F${a + 1}`);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, at: new Array(ps[0].m.length).fill(-1), nt: 0, stars: 0, friend, hinted: -1, miss: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function night(k) { const c = S.cur; k = +k; if (!c || !(k >= 0 && k < NIGHT.length)) return false; c.nt = k; save(); return true; }
    function tap(m) { const c = S.cur; m = +m; if (!c || !(m >= 0 && m < c.at.length)) return null; c.at[m] = c.at[m] === c.nt ? -1 : c.nt; save(); return c.at[m]; }
    function check() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], left = c.at.filter(x => x < 0).length, bad = clash(P, c.at).size, k = new Set(c.at.filter(x => x >= 0)).size;
      if (left || bad || k > P.opt) { c.miss++; save(); return { left, bad, k, opt: P.opt, miss: c.miss }; }
      const st = c.miss <= 1 ? 1 : 0, res = { done: true, miss: c.miss, star: st };
      c.stars += st; c.i++; c.miss = 0; c.nt = 0;
      if (c.i < 2) { c.at = new Array(c.ps[c.i].m.length).fill(-1); save(); return res; }
      const stars = c.stars, pay = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("층별 리그 일정 알바", "Dorm league scheduling shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "dormLeague");
      K.rpg?.addXP?.(20 + stars * 12, L("리그 일정 짜기", "League scheduling"));
      K.emit("dormLeague", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.at.fill(-1); save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      // 지금 놓인 경기는 그대로 두고 나머지를 맞출 수 있으면 빈 경기 하나를, 아니면 해답 기준으로 하나를 고친다
      const sol = P.sol, m = c.at.findIndex((x, j) => x !== sol[j]); if (m < 0) return null;
      // 밤 번호는 바꿔 불러도 같으니, 지금 쓰는 번호를 해답 번호와 짝지어 본다
      const map = new Map(); c.at.forEach((x, j) => { if (x >= 0 && !map.has(sol[j])) map.set(sol[j], x); });
      const free = [...Array(P.opt).keys()].filter(x => ![...map.values()].includes(x));
      for (let s = 0; s < P.opt; s++) if (!map.has(s)) map.set(s, free.shift());
      const tgt = sol.map(s => map.get(s)), j = tgt.findIndex((x, q) => x !== c.at[q]); if (j < 0) return null;
      c.at[j] = tgt[j]; c.hinted = c.i; save(); return { m: j, nt: tgt[j] };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dormleague"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🥅 사랑관 층별 풋살 리그", "🥅 Dorm floor futsal league")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const doneMsg = z => z.end ? L(`자치회장이 일정표를 엘리베이터 옆에 붙인다. 층마다 단톡방에 "우리 화요일이다!"가 올라온다. 별 ${z.end.stars}개, ${z.end.pay.toLocaleString()}원.`, `The dorm council head pins the schedule by the elevator. Every floor's group chat lights up with "We play Tuesday!" ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L("이 리그는 됐어요. 다음 리그.", "This league is set. Next one.");
    const why = z => z.left ? L(`아직 밤이 안 정해진 경기가 ${z.left}개 있어요.`, `${z.left} matches have no night yet.`) : z.bad ? L(`같은 밤에 두 번 뛰는 층이 있어요(빨간 경기 ${z.bad}개).`, `Some floor plays twice in one night (${z.bad} red matches).`) : L(`겹침은 없지만 밤을 ${z.k}번 썼어요. ${z.opt}밤이면 돼요.`, `No clashes, but you used ${z.k} nights. ${z.opt} is enough.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], bad = clash(P, c.at), used = new Set(c.at.filter(x => x >= 0)).size;
        parts.push(el("p", "letter", L(`리그 ${c.i + 1}/2. 위에서 밤을 고르고 경기를 누르면 그 밤에 넣어요(다시 누르면 빼요). 한 층은 하룻밤에 한 경기만. 모든 경기를 가장 적은 밤에. 쓴 밤 ${used}개, 틀린 점검 ${c.miss}번.`, `League ${c.i + 1}/2. Pick a night above, then tap a match to put it on that night (tap again to remove). Each floor plays at most once per night. Fit every match into as few nights as possible. Nights used: ${used}, wrong checks: ${c.miss}.`)));
        const nr = el("div", "row");
        NIGHT.forEach((col, k) => { const b = btn(L(`${k + 1}일째`, `Night ${k + 1}`), () => { night(k); open(); }); b.dataset.night = k; b.style.cssText = `background:${col};color:#fff;font-weight:800;border:3px solid ${c.nt === k ? "#fff" : "transparent"};padding:3px 6px;border-radius:8px`; nr.append(b); });
        parts.push(nr);
        const ml = el("div"); ml.style.cssText = "display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;max-width:340px;margin:6px auto";
        P.m.forEach(([a, b], j) => {
          const t = c.at[j], x = el("button", null, `${fl(a)} vs ${fl(b)}${t >= 0 ? "\n" + L(`${t + 1}일째`, `Night ${t + 1}`) : ""}`); x.type = "button"; x.dataset.match = j;
          x.style.cssText = `white-space:pre-line;padding:5px 2px;font-size:12px;font-weight:700;border-radius:8px;color:#fff;background:${t >= 0 ? NIGHT[t] : "#1e293b"};border:2px solid ${bad.has(j) ? "#ef4444" : "#475569"}`;
          x.onclick = () => { tap(j); open(); }; ml.append(x);
        });
        parts.push(ml);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 점검", "✅ Check"), () => { const z = check(); if (z?.done) note = doneMsg(z); else if (z) note = why(z); open(); }); cb.dataset.go = "check"; r2.append(cb);
        const rs = btn(L("🔄 다 빼기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${nm(c.friend)}: ${fl(P.m[z.m][0])} vs ${fl(P.m[z.m][1])} 경기는 ${z.nt + 1}일째로. "목록 순서대로 이른 밤부터 채우면 경기 많은 층이 막혀. 경기 많은 층부터 밤을 하나씩 나눠 줘."`, `${nm(c.friend)}: ${fl(P.m[z.m][0])} vs ${fl(P.m[z.m][1])} goes on night ${z.nt + 1}. "Filling early nights in list order jams the busy floors. Hand out nights to the busiest floors first."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("화요일 19~22시, 사랑관 자치회가 층별 풋살 리그 일정을 짤 학생을 찾아요.", "Tuesdays 19:00-22:00, the N14 dorm council needs a student to schedule the floor futsal league."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 일정표는 붙었어요. 복도에서 공 튀기는 소리가 난다.", "This week's schedule is up. A ball bounces somewhere down the hall."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("자치회 알바는 19~22시예요.", "The council shift runs 19:00-22:00."))); return frame(parts); }
      parts.push(el("p", null, L("자치회장: \"층끼리 붙기로 한 경기가 이만큼이야. 한 층이 하룻밤에 두 번 뛰면 다들 쓰러져. 풋살장 빌리는 밤을 최대한 줄여 줘. 목록 순서대로 넣으면 꼭 하루가 더 들더라.\"", "Dorm council head: \"Here are the floor matchups. If a floor plays twice in one night, they'll collapse. Book the futsal court for as few nights as possible. Going down the list always costs an extra night.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🥅 대진표 받기", "🥅 Take the matchups"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#dormleague-card")?.remove();
      const box = el("div", "fact"); box.id = "dormleague-card";
      const b = btn(L("🥅 층별 리그 일정 알바", "🥅 Dorm league scheduling shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🥅", color: "#3b82f6", t: L("리그 일정 짜는 중", "Scheduling the league"), m: L(`리그 ${S.cur.i + 1}/2`, `League ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 22) return null;
      return { ic: "🥅", color: "#3b82f6", t: L("층별 리그 일정 알바", "Dorm league scheduling shift"), m: L("화 19~22시, 사랑관(N14)", "Tue 19:00-22:00, N14"), go: open, later: h() < 17 };
    });
    K.dormLeague = { open, start, night, tap, check, reset, hint, cur, clash, best, greedy, make, get state() { return S; } };
  });
})();
