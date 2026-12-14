/* campus-dueboard.js: 📥 동문창업관(N22) 선배 스타트업 외주 접수 알바. 금요일 9~12시, 주마다 한 번, 건물 카드.
   - 이번 주 들어온 외주 의뢰들: 걸리는 날(1, 2일), 마감 요일, 보수. 하루엔 한 일만, 받은 일은 마감 순서대로 처리한다.
   - 받을 일을 고르면 일정표가 바로 그려지고, 마감을 넘기는 일이 있으면 빨갛게 보인다. 넘기는 일 없이 보수 합이 가장 크면 별.
   - 판 둘(의뢰 일곱 닷새, 의뢰 아홉 이레). 보수 큰 것부터, 마감 급한 것부터, 하루당 보수 큰 것부터 받기가 셋 다 손해인 판만 낸다.
   - 친구(우정 1단계)와 오면 판마다 한 번 잘못 고른 의뢰 하나를 바로잡는다(why dueBoard, 우정 +2, 별 둘 +3).
   이벤트 dueBoard {stars, friend, first, pay}
   API: KRPG.dueBoard = {open(), start(friend), toggle(k), submit(), reset(), hint(), cur(), feas, best, greedy, make, state}
   저장 "kaist.dueboard.v1"  끄기 ?dueboard=0, 시험 ?dueboardany=1 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dueboard=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.dueboard.v1", ANY = /[?&]dueboardany=1\b/.test(location.search), CODE = "N22";
  const KINDS = [["🎨", "로고 시안", "logo draft"], ["🌐", "홈페이지 손보기", "site fixes"], ["📱", "앱 화면 시안", "app mockups"], ["🧪", "시제품 시험", "prototype test"], ["📊", "시장 조사표", "market sheet"], ["🎬", "홍보 영상 자막", "promo subtitles"], ["🧾", "정산 정리", "bookkeeping"], ["🔌", "회로 점검", "circuit check"], ["📝", "지원서 첨삭", "grant edit"]];
  const DAYS = [["월", "Mon"], ["화", "Tue"], ["수", "Wed"], ["목", "Thu"], ["금", "Fri"], ["토", "Sat"], ["일", "Sun"]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  // 일정: 고른 일을 마감 순서로 붙여 놓기. 넘긴 일 목록
  function lay(J, set) { const s = J.map((j, i) => ({ ...j, i })).filter(j => set >> j.i & 1).sort((a, b) => a.due - b.due || a.i - b.i); let t = 0; return s.map(j => { const o = { i: j.i, from: t, to: t + j.len, late: t + j.len > j.due }; t += j.len; return o; }); }
  const feas = (J, set) => lay(J, set).every(x => !x.late);
  const payOf = (J, set) => J.reduce((a, j, i) => a + (set >> i & 1 ? j.pay : 0), 0);
  function best(J) { let b = 0, bs = 0; for (let s = 0; s < 1 << J.length; s++) if (feas(J, s)) { const p = payOf(J, s); if (p > b) { b = p; bs = s; } } return { pay: b, set: bs }; }
  function greedy(J, key) { const idx = J.map((_, i) => i).sort(key); let s = 0; for (const i of idx) if (feas(J, s | 1 << i)) s |= 1 << i; return payOf(J, s); }
  const naive = J => [greedy(J, (a, c) => J[c].pay - J[a].pay), greedy(J, (a, c) => J[a].due - J[c].due || J[c].pay - J[a].pay), greedy(J, (a, c) => J[c].pay / J[c].len - J[a].pay / J[a].len)];
  function make(seed) {
    let v = mix("db" + seed); const R = m => { v = Math.imul(v ^ (v >>> 15), 2246822507) >>> 0; v = (v ^ (v >>> 13)) >>> 0; return v % m; };
    const out = [];
    for (const [n, D] of [[7, 5], [9, 7]]) {
      for (let t = 0; t < 400; t++) {
        const kinds = KINDS.map((_, i) => i); for (let i = kinds.length - 1; i > 0; i--) { const j = R(i + 1); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
        const J = [...Array(n)].map((_, k) => { const len = R(3) === 0 ? 2 : 1; return { kind: kinds[k], len, due: len + R(D - len + 1), pay: (len === 2 ? 5 : 3) + R(len === 2 ? 6 : 5) }; });
        const b = best(J); if (naive(J).some(x => x >= b.pay)) continue;
        out.push({ D, J, best: b.pay, sol: b.set }); break;
      }
    }
    return out.length === 2 ? out : null;
  }

  let S = { week: null, n: 0, stars: 0, earned: 0, cur: null, last: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(() => {
    const cal = () => K.clock?.calendar || {}, h = () => K.clock?.hour ?? 10, d = () => K.clock?.day ?? 0;
    const nm = id => K.specials?.info?.(id)?.name || id;
    const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && !(c % 28) ? b : a); };
    const isDay = () => ANY || cal().weekday === 5;
    const isTime = () => ANY || (isDay() && h() >= 9 && h() < 12);
    const friends = () => (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1).map(s => s.id);
    const wk = () => ANY ? "any" + d() + ":" + S.n : "w" + Math.floor(d() / 7);
    const kn = k => L(KINDS[k][1], KINDS[k][2]), dn = i => L(DAYS[i][0], DAYS[i][1]);
    function start(friend) {
      if (S.cur || S.week === wk() || !isTime()) return null;
      if (friend && !friends().includes(friend)) friend = null;
      const ps = make(wk()); if (!ps) return null;
      S.cur = { ps, i: 0, stars: 0, friend, hinted: -1, set: 0 };
      S.week = wk(); save(); return S.cur;
    }
    const cur = () => S.cur;
    function toggle(k) { const c = S.cur; k = +k; if (!c || !(k >= 0 && k < c.ps[c.i].J.length)) return null; c.set ^= 1 << k; save(); return c.set; }
    function submit() {
      const c = S.cur; if (!c) return null; const P = c.ps[c.i];
      if (!feas(P.J, c.set)) return { late: true };
      const pay = payOf(P.J, c.set), st = pay >= P.best ? 1 : 0, res = { done: true, got: pay, best: P.best, star: st };
      c.stars += st; c.i++; c.set = 0;
      if (c.i < 2) { save(); return res; }
      const stars = c.stars, wage = 12000 + 3000 * stars;
      S.cur = null; S.n++; S.stars += stars; S.earned += wage; S.last = { day: d(), stars, friend: c.friend, pay: wage }; save();
      K.wallet?.earn?.(wage, L("동문창업관 외주 접수 알바", "Startup village intake shift"));
      if (c.friend) K.bonds?.add?.(c.friend, stars === 2 ? 3 : 2, "dueBoard");
      K.rpg?.addXP?.(20 + stars * 12, L("외주 일정 짜기", "Job scheduling"));
      K.emit("dueBoard", { stars, friend: c.friend, first: S.n === 1, pay: wage });
      return { ...res, end: { stars, pay: wage } };
    }
    function reset() { const c = S.cur; if (!c) return false; c.set = 0; save(); return true; }
    function hint() {
      const c = S.cur; if (!c || !c.friend || c.hinted === c.i) return null; const P = c.ps[c.i];
      const diff = c.set ^ P.sol; if (!diff) return null; let k = 0; while (!(diff >> k & 1)) k++;
      c.hinted = c.i; c.set ^= 1 << k; save(); return { k, on: !!(c.set >> k & 1) };
    }

    let dialog = null, note = null, mate = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dueboard"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(el("h2", null, L("📥 동문창업관 외주 접수", "📥 Startup village job intake")), ...parts); if (!dialog.open) dialog.showModal();
    }
    const won = x => (x * 10000).toLocaleString();
    const doneMsg = z => z.end ? L(`접수 끝. 보수 ${won(z.got)}원(가장 많이 ${won(z.best)}원). 선배가 \"이번 주 굴러가겠다\" 하며 커피를 쏜다. 별 ${z.end.stars}개, 수고비 ${z.end.pay.toLocaleString()}원.`, `Intake done. ${won(z.got)} won of jobs (best ${won(z.best)}). The senior says "This week will run" and buys coffee. ${z.end.stars} stars, ${z.end.pay.toLocaleString()} won.`) : L(`접수 끝. 보수 ${won(z.got)}원(가장 많이 ${won(z.best)}원). 다음 회사.`, `Intake done. ${won(z.got)} won (best ${won(z.best)}). Next company.`);
    function open() {
      const parts = [], c = S.cur;
      if (note) { parts.push(el("p", "say", note)); note = null; }
      if (c) {
        const P = c.ps[c.i], plan = lay(P.J, c.set), late = plan.some(x => x.late);
        parts.push(el("p", "letter", L(`회사 ${c.i + 1}/2. ${dn(0)}~${dn(P.D - 1)} ${P.D}일. 하루엔 한 일만, 받은 일은 마감 급한 순서로 해요. 받을 의뢰를 눌러요. 지금 보수 ${won(payOf(P.J, c.set))}원${late ? ", 마감 넘김" : ""}.`, `Company ${c.i + 1}/2. ${P.D} days, ${dn(0)} to ${dn(P.D - 1)}. One job a day, done in deadline order. Tap jobs to accept. Pay so far: ${won(payOf(P.J, c.set))} won${late ? ", deadline missed" : ""}.`)));
        const list = el("div"); list.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:6px 0";
        P.J.forEach((j, k) => {
          const on = !!(c.set >> k & 1), x = plan.find(q => q.i === k);
          const b = btn(`${on ? "✅" : "⬜"} ${KINDS[j.kind][0]} ${kn(j.kind)}\n${L(`${j.len}일, ${dn(j.due - 1)}까지, ${won(j.pay)}원`, `${j.len}d, by ${dn(j.due - 1)}, ${won(j.pay)} won`)}`, () => { toggle(k); open(); });
          b.dataset.job = k; b.style.cssText += `;white-space:pre-line;text-align:left;font-size:13px;line-height:1.3;${x?.late ? "background:#7f1d1d" : on ? "background:#14532d" : ""}`; list.append(b);
        });
        parts.push(list);
        const bar = el("div"); bar.style.cssText = `display:grid;grid-template-columns:repeat(${P.D},1fr);gap:2px;margin:4px 0`;
        for (let t = 0; t < P.D; t++) { const x = plan.find(q => q.from <= t && t < q.to), cell = el("div", null, `${dn(t)} ${x ? KINDS[P.J[x.i].kind][0] : ""}`); cell.style.cssText = `font-size:11px;text-align:center;padding:4px 0;border-radius:4px;background:${x ? (x.late ? "#b91c1c" : "#166534") : "#334155"}`; bar.append(cell); }
        const ext = (plan.length ? plan[plan.length - 1].to : 0) - P.D; if (ext > 0) { const cell = el("div", null, `+${ext}`); cell.style.cssText = "font-size:11px;text-align:center;padding:4px 0;border-radius:4px;background:#b91c1c"; bar.style.gridTemplateColumns = `repeat(${P.D + 1},1fr)`; bar.append(cell); }
        parts.push(bar);
        const r2 = el("div", "row");
        const sb = btn(L("📨 이대로 접수", "📨 Submit"), () => { const z = submit(); if (z?.late) note = L("마감을 넘기는 일이 있어요. 빨간 의뢰를 빼거나 바꿔요.", "A job misses its deadline. Drop or swap the red one."); else if (z?.done) note = doneMsg(z); open(); }); sb.dataset.go = "submit"; r2.append(sb);
        const rs = btn(L("🔄 다 빼기", "🔄 Clear"), () => { reset(); open(); }); rs.dataset.go = "reset"; r2.append(rs);
        if (c.friend && c.hinted !== c.i) { const hb = btn(L(`🙋 ${nm(c.friend)}에게 부탁`, `🙋 Ask ${nm(c.friend)}`), () => { const z = hint(); if (z) note = L(`${jo(nm(c.friend), "이", "가")} ${KINDS[P.J[z.k].kind][0]} ${jo(kn(P.J[z.k].kind), "을", "를")} ${z.on ? "넣었어요" : "뺐어요"}. "비싼 것만 보지 말고, 마감 여유 있는 날을 어디에 쓸지 봐."`, `${nm(c.friend)} ${z.on ? "adds" : "drops"} the ${kn(P.J[z.k].kind)}. "Don't just chase pay. See where the slack days go."`); open(); }); hb.dataset.go = "hint"; r2.append(hb); }
        parts.push(r2);
        return frame(parts);
      }
      parts.push(el("p", "sub", L(`${S.n}주, 별 ${S.stars}개, 번 돈 ${S.earned.toLocaleString()}원`, `${S.n} weeks, ${S.stars} stars, earned ${S.earned.toLocaleString()} won`)));
      if (!isDay()) { parts.push(el("p", null, L("금요일 9~12시, 동문창업관(N22) 선배 회사들이 다음 주 외주 접수를 도울 학생을 찾아요.", "Fridays 09:00-12:00, alumni startups at N22 need help sorting next week's job requests."))); return frame(parts); }
      if (S.week === wk()) { parts.push(el("p", null, L("이번 주 접수는 끝났어요. 화이트보드에 일정이 빼곡하다.", "This week's intake is done. The whiteboard is packed."))); return frame(parts); }
      if (!isTime()) { parts.push(el("p", null, L("외주 접수는 9~12시예요.", "Job intake runs 09:00-12:00."))); return frame(parts); }
      parts.push(el("p", null, L("창업한 선배: \"우리 셋이서 하루에 한 건밖에 못 해. 다 받으면 마감 못 지키고, 비싼 것만 고르면 짧은 일 여럿을 놓쳐. 마감 안 넘기고 이번 주 보수가 제일 많게 골라 줘.\"", "Founder senior: \"The three of us can only do one job a day. Take everything and we miss deadlines; take only the pricey ones and we lose a bunch of quick jobs. Pick the set that pays most without missing a deadline.\"")));
      const fs = friends();
      if (fs.length) { const r = el("div", "row"); fs.slice(0, 6).forEach(id => { const b = btn((mate === id ? "✅ " : "") + nm(id), () => { mate = mate === id ? null : id; open(); }); b.dataset.mate = id; r.append(b); }); parts.push(r); }
      const g0 = btn(L("📥 의뢰함 열기", "📥 Open the inbox"), () => { if (start(mate)) mate = null; open(); }); g0.dataset.go = "start"; parts.push(g0);
      frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      if (B?.b?.d !== CODE || !isDay()) return;
      const card = document.getElementById("card"), rw = card?.querySelector(".row"); if (!rw || card.hidden) return;
      card.querySelector("#dueboard-card")?.remove();
      const box = el("div", "fact"); box.id = "dueboard-card";
      const b = btn(L("📥 외주 접수 알바", "📥 Job intake shift"), () => { K.closeCard?.(); open(); }); b.style.color = ""; box.append(b); rw.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur) return { ic: "📥", color: "#c4b5fd", t: L("외주 일정 짜는 중", "Scheduling jobs"), m: L(`회사 ${S.cur.i + 1}/2`, `Company ${S.cur.i + 1}/2`), go: open, urgent: true };
      if (ANY || !isDay() || S.week === wk() || h() >= 12) return null;
      return { ic: "📥", color: "#c4b5fd", t: L("동문창업관 외주 접수 알바", "Startup village intake"), m: L("금 9~12시, 동문창업관(N22)", "Fri 09:00-12:00, N22"), go: open, later: h() < 7 };
    });
    K.dueBoard = { open, start, toggle, submit, reset, hint, cur, lay, feas, best, greedy, naive, make, get state() { return S; } };
  });
})();
