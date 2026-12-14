/* campus-courseplan.js: 📑 행정분관(N2) 학사 상담실 수강 계획 도우미. 금요일 13~16시, 건물 카드에서 주마다 한 번.
   - 새내기 둘의 수강 계획을 짜 준다. 과목마다 먼저 들어야 하는 과목(선수 과목)이 있고, 한 학기에 들을 수 있는 과목 수가 정해져 있다.
   - 과목을 눌러 이번 학기에 넣고, 학기 마치기를 누르면 다음 학기. 선수 과목을 지난 학기까지 다 들은 과목만 넣을 수 있다.
   - 다 듣는 데 걸린 학기 수가 가장 적으면(부분 집합 너비 우선) 학생마다 별 하나(최대 둘).
   - 판은 "들을 수 있는 과목을 번호 순으로 채우기"가 한 학기 이상 더 걸리는 것만 낸다(뒤에 줄줄이 달린 과목을 먼저 들어야 한다).
   - 친구(우정 1단계)와 오면 학생마다 한 번 이번 학기에 꼭 넣을 과목 하나를 넣어 준다(why coursePlan, 우정 +2, 별 둘 +3). 수고비 13000 + 별마다 2500.
   이벤트 coursePlan {stars, friend, first, pay}
   API: KRPG.coursePlan = {open(), start(friend), toggle(k), endTerm(), hint(), cur(), best, naive, make, state}
   저장 "kaist.courseplan.v1"  끄기 ?courseplan=0, 시험 ?courseplanany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]courseplan=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.courseplan.v1", ANY = /[?&]courseplanany=1\b/.test(location.search), CODE = "N2";
  const NAMES = [["미적분", "Calculus"], ["일반물리", "Physics I"], ["프로그래밍 기초", "Intro Programming"], ["선형대수", "Linear Algebra"], ["이산수학", "Discrete Math"], ["확률통계", "Probability"], ["자료구조", "Data Structures"], ["회로이론", "Circuits"], ["알고리즘", "Algorithms"], ["신호처리", "Signals"], ["운영체제", "Operating Systems"], ["기계학습", "Machine Learning"], ["컴파일러", "Compilers"], ["졸업연구", "Senior Project"]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // P = {n, cap, pre:[비트]}. done 비트에서 들을 수 있는 과목 비트
  const avail = (P, done) => { let m = 0; for (let k = 0; k < P.n; k++) if (!(done >> k & 1) && (P.pre[k] & done) === P.pre[k]) m |= 1 << k; return m; };
  const pop = m => { let c = 0; for (; m; m &= m - 1) c++; return c; };
  // 가장 적은 학기 수와 다음 학기에 넣을 묶음(done에서 시작)
  function best(P, done = 0) {
    const ALL = (1 << P.n) - 1, dist = new Map([[done, 0]]), first = new Map([[done, 0]]), q = [done];
    for (let h = 0; h < q.length; h++) {
      const s = q[h]; if (s === ALL) return { terms: dist.get(s), next: first.get(s) };
      const av = avail(P, s);
      // av의 부분 집합 가운데 크기 cap 이하(가능하면 꽉 채운 것만 보면 충분하지 않을 수 있어 모두)
      for (let sub = av; sub; sub = (sub - 1) & av) {
        if (pop(sub) > P.cap) continue; if (pop(sub) < Math.min(P.cap, pop(av))) continue;
        const t = s | sub; if (dist.has(t)) continue; dist.set(t, dist.get(s) + 1); first.set(t, s === done ? sub : first.get(s)); q.push(t);
      }
    }
    return null;
  }
  function naive(P) { let done = 0, t = 0; const ALL = (1 << P.n) - 1; while (done !== ALL) { const av = avail(P, done); let pick = 0, c = 0; for (let k = 0; k < P.n && c < P.cap; k++) if (av >> k & 1) { pick |= 1 << k; c++; } if (!pick) return Infinity; done |= pick; t++; } return t; }
  function make(seed) {
    let v = mix("cp" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (let s = 0; s < 2; s++) {
      for (let t = 0; t < 400; t++) {
        const n = 8 + s, cap = 2 + s;
        const idx = []; const pool = NAMES.map((_, i) => i); while (idx.length < n) { const j = R(pool.length); idx.push(pool.splice(j, 1)[0]); } idx.sort((a, b) => a - b);
        // 과목 번호가 화면 순서. 뒤 과목은 앞 과목만 선수로(사이클 없음). 화면에선 섞어 보여 준다
        const pre = idx.map((_, k) => { let m = 0; for (let j = 0; j < k; j++) if (R(100) < 22) m |= 1 << j; return m; });
        // 화면 순서를 섞어 번호 순 욕심이 길이를 못 보게
        const perm = idx.map((_, k) => k); for (let i = n - 1; i > 0; i--) { const j = R(i + 1); [perm[i], perm[j]] = [perm[j], perm[i]]; }
        const inv = []; perm.forEach((o, k) => { inv[o] = k; });
        const P = { n, cap, names: perm.map(o => idx[o]), pre: perm.map(o => { let m = 0; for (let j = 0; j < n; j++) if (pre[o] >> j & 1) m |= 1 << inv[j]; return m; }) };
        if (P.pre.filter(x => x).length < n / 2) continue;
        const b = best(P); if (!b) continue;
        if (naive(P) <= b.terms) continue;
        out.push({ ...P, best: b.terms }); break;
      }
    }
    return out.length === 2 ? out : null;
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
    const fresh = c => { c.done = 0; c.now = 0; c.terms = 0; c.log = []; };
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1 }; fresh(S.cur);
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function toggle(k) {
      const c = S.cur; k = +k; if (!c) return null; const P = c.ps[c.i]; if (!(k >= 0 && k < P.n)) return null;
      if (c.now >> k & 1) { c.now &= ~(1 << k); save(); return { off: k }; }
      if (!(avail(P, c.done) >> k & 1)) return { locked: true };
      if (pop(c.now) >= P.cap) return { full: true };
      c.now |= 1 << k; save(); return { on: k };
    }
    function endTerm() {
      const c = S.cur; if (!c || !c.now) return null; const P = c.ps[c.i];
      c.done |= c.now; c.log.push(c.now); c.now = 0; c.terms++; save();
      if (c.done !== (1 << P.n) - 1) return { terms: c.terms };
      const st = c.terms <= P.best ? 1 : 0, res = { done: true, terms: c.terms, best: P.best, star: st };
      c.stars += st; c.i++;
      if (c.i < 2) { fresh(c); save(); return res; }
      const stars = c.stars, pay = 13000 + 2500 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += pay; S.last = { day: d(), stars, friend: c.friend, pay }; save();
      K.wallet?.earn?.(pay, L("학사 상담 도우미", "Course planning helper"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "coursePlan");
      K.rpg?.addXP?.(20 + stars * 12, L("수강 계획 상담", "Course planning"));
      K.emit("coursePlan", { stars, friend: c.friend, first: S.n === 1, pay });
      return { ...res, end: { stars, pay } };
    }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null;
      const P = c.ps[c.i], b = best(P, c.done); if (!b || !b.next) return null;
      let k = -1; for (let j = 0; j < P.n; j++) if ((b.next >> j & 1) && !(c.now >> j & 1)) { k = j; break; } if (k < 0) return null;
      c.hinted = c.i;
      // 꼭 넣을 과목이 자리가 없으면 다른 과목 하나를 뺀다
      if (pop(c.now) >= P.cap) { for (let j = 0; j < P.n; j++) if ((c.now >> j & 1) && !(b.next >> j & 1)) { c.now &= ~(1 << j); break; } }
      c.now |= 1 << k; save(); return { k };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "courseplan"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📑 수강 계획 상담", "📑 Course planning desk")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const cn = (P, k) => L(NAMES[P.names[k]][0], NAMES[P.names[k]][1]);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], av = avail(P, c.done);
        parts.push(el("p", "letter", L(`새내기 ${c.i + 1}/2. 한 학기에 ${P.cap}과목까지. 선수 과목을 다 들은 과목만 넣을 수 있어요. 지금 ${c.terms + 1}학기, 들은 과목 ${pop(c.done)}/${P.n}.`, `Student ${c.i + 1}/2. Up to ${P.cap} courses a term. Only courses whose prerequisites are done. Term ${c.terms + 1}, ${pop(c.done)}/${P.n} done.`)));
        const list = el("div"); list.style.cssText = "display:flex;flex-direction:column;gap:4px;margin:6px 0";
        for (let k = 0; k < P.n; k++) {
          const isDone = c.done >> k & 1, on = c.now >> k & 1, ok = av >> k & 1;
          const pre = []; for (let j = 0; j < P.n; j++) if (P.pre[k] >> j & 1) pre.push(cn(P, j));
          const b = btn(`${isDone ? "✅" : on ? "📝" : ok ? "⬜" : "🔒"} ${cn(P, k)}${pre.length ? L(`  (먼저: ${pre.join(", ")})`, `  (needs: ${pre.join(", ")})`) : ""}`, () => { const z = toggle(k); if (z?.locked) note = L("선수 과목을 먼저 들어야 해요.", "Prerequisites first."); else if (z?.full) note = L(`한 학기엔 ${P.cap}과목까지예요.`, `Only ${P.cap} courses a term.`); open(); });
          b.dataset.course = k; if (isDone) b.disabled = true;
          b.style.cssText += `;text-align:left;font-size:13px;background:${isDone ? "#14532d" : on ? "#7c3aed" : ok ? "#334155" : "#1e293b"};opacity:${isDone ? 0.7 : 1}`;
          list.append(b);
        }
        parts.push(list);
        const r2 = el("div", "row");
        const eb = btn(L("🎓 학기 마치기", "🎓 End term"), () => { const z = endTerm(); if (z?.done) note = z.end ? L(`${z.terms}학기 만에 다 들었어요(가장 짧게 ${z.best}). 상담 선생님이 계획표에 도장을 찍는다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `All done in ${z.terms} terms (fewest ${z.best}). The advisor stamps the plan. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`${z.terms}학기 만에 다 들었어요(가장 짧게 ${z.best}). 다음 새내기.`, `All done in ${z.terms} terms (fewest ${z.best}). Next student.`); open(); });
        eb.dataset.go = "end"; if (!c.now) eb.disabled = true; r2.append(eb);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${cn(P, z.k)}에 동그라미를 쳤어요. "뒤에 줄줄이 달린 과목부터 들어야 안 밀려."`, `${nm(c.friend)} circles ${cn(P, z.k)}. "Take the ones with long chains behind them first."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 13~16시, 행정분관 학사 상담실에서 새내기 수강 계획을 도울 선배를 찾아요.", "Fridays 13:00-16:00, the N2 advising office needs seniors to help freshmen plan courses."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 상담은 끝났어요. 새내기들이 계획표를 들고 웃으며 나간다.", "This week's advising is done. The freshmen leave smiling, plans in hand."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("상담실은 13~16시예요.", "The office is open 13:00-16:00."))); return frame(parts); }
      parts.push(el("p", null, L("상담 선생님: \"새내기들은 듣기 쉬운 과목부터 채우다가 졸업이 한 학기씩 밀려. 뒤에 줄줄이 달린 과목을 먼저 넣어야 해. 학기 수를 가장 적게 짜 줘.\"", "Advisor: \"Freshmen fill up on whatever's open and graduation slips a term. The courses with long chains behind them go first. Plan the fewest terms.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("📑 상담 시작", "📑 Start advising"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#courseplan-card")?.remove();
      const box = el("div", "fact"); box.id = "courseplan-card";
      const b = btn(L("📑 학사 상담실 도우미", "📑 Advising helper"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "📑", color: "#c4b5fd", t: L("수강 계획 짜는 중", "Planning courses"), m: L(`새내기 ${S.cur.i + 1}/2`, `Student ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 16) return null;
      return { ic: "📑", color: "#c4b5fd", t: L("학사 상담 도우미", "Course planning helper"), m: L("금 13~16시, 행정분관(N2)", "Fri 13:00-16:00, N2"), go: open, later: h() < 11 };
    });
    K.coursePlan = { open, start, toggle, endTerm, hint, cur, best, naive, make, get state() { return S; } };
  });
})();
