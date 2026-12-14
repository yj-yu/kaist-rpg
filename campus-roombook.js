/* campus-roombook.js: 🛎️ 디지털인문사회과학부동(N4) 세미나실 예약 조교. 수요일 10~13시, 건물 카드에서 주마다 한 번.
   - 세미나실 하나에 하루치 예약 신청 아홉(시작, 끝, 인원)이 들어온다. 시간이 겹치지 않게 골라 그날 쓰는 사람 수 합을 가장 크게.
   - 날 둘. 가장 큰 합(끝나는 시각 순 동적 계획)과 같으면 날마다 별 하나(최대 둘).
   - 판은 "인원 많은 신청부터"와 "일찍 끝나는 신청부터" 두 욕심이 모두 가장 큰 합보다 작은 것만 낸다.
   - 신청을 누르면 넣고 빼기. 겹치면 넣을 수 없다. 확정을 누르면 다음 날.
   - 친구(우정 1단계)와 오면 날마다 한 번 꼭 들어가야 할 신청 하나를 넣어 준다(why roomBook, 우정 +2, 별 둘 +3). 수고비 13000 + 별마다 2500.
   이벤트 roomBook {stars, friend, first, pay}
   API: KRPG.roomBook = {open(), start(friend), toggle(k), confirm(), hint(), cur(), best, greedyBig, greedyEnd, make, state}
   저장 "kaist.roombook.v1"  끄기 ?roombook=0, 시험 ?roombookany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]roombook=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.roombook.v1", ANY = /[?&]roombookany=1\b/.test(location.search), CODE = "N4", T0 = 9, T1 = 21;
  const WHO = [["독서 모임", "Book club"], ["스터디", "Study group"], ["세미나", "Seminar"], ["면접 연습", "Interview prep"], ["학회 리허설", "Conference rehearsal"], ["동아리 회의", "Club meeting"], ["튜터링", "Tutoring"], ["논문 발표", "Paper talk"], ["언어 교환", "Language exchange"], ["설명회", "Info session"], ["토론회", "Debate"], ["팀 프로젝트", "Team project"]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const clash = (a, b) => a.s < b.e && b.s < a.e;
  // 가장 큰 인원 합과 그 묶음(신청 번호)
  function best(R) {
    const ord = R.map((r, i) => ({ ...r, i })).sort((a, b) => a.e - b.e), n = ord.length, dp = Array(n + 1).fill(0), take = Array(n + 1).fill(false), p = [];
    for (let j = 0; j < n; j++) { let k = j - 1; while (k >= 0 && ord[k].e > ord[j].s) k--; p.push(k); }
    for (let j = 1; j <= n; j++) { const w = ord[j - 1].w + dp[p[j - 1] + 1]; if (w > dp[j - 1]) { dp[j] = w; take[j] = true; } else dp[j] = dp[j - 1]; }
    const set = []; for (let j = n; j > 0;) { if (take[j]) { set.push(ord[j - 1].i); j = p[j - 1] + 1; } else j--; }
    return { sum: dp[n], set: set.sort((a, b) => a - b) };
  }
  const greedyBy = (R, cmp) => { const pick = []; R.map((r, i) => ({ ...r, i })).sort(cmp).forEach(r => { if (!pick.some(q => clash(q, r))) pick.push(r); }); return pick.reduce((t, r) => t + r.w, 0); };
  const greedyBig = R => greedyBy(R, (a, b) => b.w - a.w || a.e - b.e);
  const greedyEnd = R => greedyBy(R, (a, b) => a.e - b.e || b.w - a.w);
  function make(seed) {
    let v = mix("rb" + seed); const RN = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let k = 0; k < 2; k++) {
      for (let t = 0; t < 400; t++) {
        const R = [];
        for (let j = 0; j < 9; j++) { const len = 1 + RN(4), s = T0 + RN(T1 - T0 - len + 1); R.push({ s, e: s + len, w: 4 + RN(27), who: RN(WHO.length) }); }
        const b = best(R).sum; if (greedyBig(R) >= b || greedyEnd(R) >= b) continue;
        R.sort((a, c) => a.s - c.s || a.e - c.e);
        out.push({ R, best: b }); break;
      }
    }
    return out.length === 2 ? out : null;
  }
  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 11, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 3;
    const isTime = () => ANY || (isDay() && h() >= 10 && h() < 13);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, pick: [], stars: 0, friend, hinted: -1 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    const sumOf = c => c.pick.reduce((t, k) => t + c.ps[c.i].R[k].w, 0);
    function toggle(k) {
      const c = S.cur; k = +k; if (!c) return null; const R = c.ps[c.i].R; if (!R[k]) return null;
      if (c.pick.includes(k)) { c.pick = c.pick.filter(x => x !== k); save(); return { off: k }; }
      if (c.pick.some(x => clash(R[x], R[k]))) return { clash: true };
      c.pick.push(k); save(); return { on: k };
    }
    function confirm() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i], sum = sumOf(c), st = sum >= P.best ? 1 : 0, res = { sum, best: P.best, star: st, day: c.i };
      c.stars += st; c.i++; c.pick = [];
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, pay = 13000 + 2500 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("세미나실 예약 조교", "Seminar room booking"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "roomBook");
      K.rpg?.addXP?.(20 + stars * 12, L("세미나실 예약표", "Room schedule"));
      K.emit("roomBook", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const R = c.ps[c.i].R, b = best(R), k = b.set.find(x => !c.pick.includes(x)); if (k == null) return null;
      c.hinted = c.i; c.pick = c.pick.filter(x => !clash(R[x], R[k])); c.pick.push(k); save(); return { k };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "roombook"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("🛎️ 세미나실 예약표", "🛎️ Seminar room schedule")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const whoL = r => L(WHO[r.who][0], WHO[r.who][1]);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const R = c.ps[c.i].R;
        parts.push(el("p", "letter", L(`${c.i + 1}일째 신청 아홉. 시간이 겹치지 않게 골라 쓰는 사람 수를 가장 많게. 지금 ${sumOf(c)}명.`, `Day ${c.i + 1}: nine requests. Pick ones that don't overlap to fit the most people. Now: ${sumOf(c)}.`)));
        const tl = el("div"); tl.style.cssText = "position:relative;margin:6px 0 4px;height:16px;font-size:10px;color:#94a3b8";
        for (let t = T0; t <= T1; t += 3) { const s = el("span", null, L(`${t}시`, `${t}:00`)); s.style.cssText = `position:absolute;left:${((t - T0) / (T1 - T0)) * 100}%;transform:translateX(-50%)`; tl.append(s); }
        parts.push(tl);
        const list = el("div"); list.style.cssText = "display:flex;flex-direction:column;gap:3px;margin-bottom:6px";
        R.forEach((r, k) => {
          const on = c.pick.includes(k), blocked = !on && c.pick.some(x => clash(R[x], r));
          const b = el("button"); b.type = "button"; b.dataset.req = k;
          b.style.cssText = `position:relative;height:30px;border:none;border-radius:6px;background:#1e293b;padding:0`;
          const bar = el("div"); bar.style.cssText = `position:absolute;top:2px;bottom:2px;left:${((r.s - T0) / (T1 - T0)) * 100}%;width:${((r.e - r.s) / (T1 - T0)) * 100}%;border-radius:5px;background:${on ? "#22c55e" : blocked ? "#475569" : "#3b82f6"};opacity:${blocked ? 0.5 : 1}`;
          const lb = el("span", null, `${whoL(r)} ${r.w}${L("명", "")} ${r.s}~${r.e}`); lb.style.cssText = "position:absolute;left:6px;top:7px;font-size:12px;color:#f8fafc;white-space:nowrap;text-shadow:0 0 3px #000";
          b.append(bar, lb);
          b.onclick = () => { const z = toggle(k); if (z?.clash) note = L("그 시간엔 이미 다른 예약이 있어요.", "That slot already has a booking."); open(); };
          list.append(b);
        });
        parts.push(list);
        const r2 = el("div", "row");
        const cb = btn(L("✅ 이날 확정", "✅ Confirm day"), () => { const z = confirm(); if (z) note = z.end ? L(`${z.sum}명(가장 많게 ${z.best}). 행정실 선생님이 예약표를 붙인다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `${z.sum} people (most ${z.best}). The office posts the schedule. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`${z.sum}명(가장 많게 ${z.best}). 다음 날.`, `${z.sum} people (most ${z.best}). Next day.`); open(); });
        cb.dataset.go = "confirm"; r2.append(cb);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${whoL(R[z.k])} 신청에 동그라미를 쳤어요. "이건 꼭 넣어. 인원 수만 보지 말고."`, `${nm(c.friend)} circles the ${whoL(R[z.k])} request. "This one's a must. Don't just look at headcount."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("수요일 10~13시, 디지털인문사회과학부동 행정실에서 세미나실 예약표를 짤 조교를 찾아요.", "Wednesdays 10:00-13:00, the N4 office needs an assistant to build the seminar room schedule."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 예약표는 끝났어요. 문 앞에 붙어 있다.", "This week's schedule is done. It's taped to the door."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("행정실 일은 10~13시예요.", "Office hours are 10:00-13:00."))); return frame(parts); }
      parts.push(el("p", null, L("행정실 선생님: \"방은 하나인데 신청은 아홉이야. 많이 오는 데부터 넣으면 짧은 것 여럿을 놓치고, 일찍 끝나는 것만 넣으면 큰 모임을 놓쳐. 하루에 이 방을 쓰는 사람이 가장 많게 짜 줘.\"", "Office staff: \"One room, nine requests. Take the biggest first and you lose several short ones. Take whatever ends earliest and you lose the big groups. Fit the most people into the day.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("🛎️ 신청서 받기", "🛎️ Take the requests"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#roombook-card")?.remove();
      const box = el("div", "fact"); box.id = "roombook-card";
      const b = btn(L("🛎️ 세미나실 예약표 짜기", "🛎️ Room schedule"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "🛎️", color: "#93c5fd", t: L("세미나실 예약표 짜는 중", "Building the room schedule"), m: L(`${S.cur.i + 1}일째`, `Day ${S.cur.i + 1}`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 13) return null;
      return { ic: "🛎️", color: "#93c5fd", t: L("세미나실 예약 조교", "Seminar room booking"), m: L("수 10~13시, N4", "Wed 10:00-13:00, N4"), go: open, later: h() < 8 };
    });
    K.roomBook = { open, start, toggle, confirm, hint, cur, best, greedyBig, greedyEnd, make, get state() { return S; } };
  });
})();
