/* campus-lectures.js: 강의 듣기. 관악 RPG lecture-fun.js의 '오늘의 수업' 카드를 KAIST 건물에 맞게 작게 다시 붙였다.
   - 자료 content/lectures.json(과목 26개, 과목마다 카드 8장, 처음 필요할 때 내려받음): 과목마다 KAIST 건물 번호 b.
   - 그 건물 카드가 열리면 "🎓 강의 듣기: 과목 n강" 단추. 개념 카드 → 🙋 질문하기(실생활 고리) → 확인 문제 하나.
     맞히면 25 XP, 틀리면 8 XP(하루 강의 4번까지 XP, 그 뒤는 복습). 과목 8강을 다 들으면 수료(60 XP).
   - 📒 수강 노트(내 생활): 과목별 진도, 배운 개념 제목. 노트에서 과목을 눌러 그 건물로 길 안내.
   저장 localStorage "kaist.lectures.v1" {done:{lessonId:1|2}, next:{course:i}, day, today, grads:[], qw, qs}
   - 📝 주간 쪽지시험: 배운 개념 셋, 맞힌 수 x 20 XP, 게임 7일에 한 번(수강 노트에서).
   API: KRPG.lectures = {load(), open(courseId), note(), coursesAt(code), answer(i), state}  끄기: ?lectures=0 */
(function () {
  "use strict";
  if (/[?&]lectures=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), EN = () => I18N.lang === "en";
  const KEY = "kaist.lectures.v1", DAILY = 4, XP_OK = 25, XP_NO = 8, XP_GRAD = 60;
  const F = (o, f) => (EN() && o.en && o.en[f] != null ? o.en[f] : o[f]);
  let S = { done: {}, next: {}, day: -1, today: 0, grads: [] };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.done) S = { ...S, ...s }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  let D = null, loading = null;
  function load() {
    if (D) return Promise.resolve(D);
    return loading || (loading = fetch("content/lectures.json").then(r => r.json()).then(j => (D = j.courses)).catch(e => { loading = null; throw e; }));
  }
  K.onBuilt(function () {
    const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
    const sync = () => { const d = day(); if (S.day !== d) { S.day = d; S.today = 0; save(); } };
    const byCode = new Map(); for (const B of K.buildings || []) if (B.b.d && !byCode.has(B.b.d)) byCode.set(B.b.d, B);
    const coursesAt = code => (D || []).filter(c => c.b.includes(code));
    const lessonOf = c => c.L[(S.next[c.id] || 0) % c.L.length];
    const doneN = c => c.L.filter(l => S.done[l.id]).length;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    // 건물 카드에 단추
    K.on("visit", ({ B } = {}) => {
      const code = B?.b?.d; if (!code) return;
      load().then(() => {
        const cs = coursesAt(code); if (!cs.length) return;
        const card = document.getElementById("card"), row = card?.querySelector(".row");
        if (!row || card.hidden) return;
        card.querySelector("#lec-card")?.remove();
        const box = el("div", "fact"); box.id = "lec-card";
        const hd = el("strong", null, L("🎓 이 건물 강의", "🎓 Lectures here")); hd.style.display = "block"; box.append(hd);
        for (const c of cs.slice(0, 3)) {
          const n = (S.next[c.id] || 0) % c.L.length + 1, b = btn(`${c.e} ${F(c, "n")} ${L(`${n}강`, `L${n}`)}`, () => { K.closeCard?.(); open(c.id); });
          b.dataset.course = c.id; b.style.margin = "4px 4px 0 0"; box.append(b);
        }
        row.before(box);
      }).catch(() => {});
    });
    // 강의 창
    let dialog = null, cur = null;
    const css = document.createElement("style");
    css.textContent = "#lectures .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#lectures .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#lectures .hook{background:#1d2a3e;border-left:3px solid #6fb3d1;border-radius:10px;padding:8px 12px;margin:8px 0;line-height:1.55;font-size:14px}"
      + "#lectures .opts{display:flex;flex-direction:column;gap:6px;margin-top:8px}#lectures .opts button{text-align:left}#lectures .ok{color:#7bd88f;font-weight:700}#lectures .no{color:#f08a7a;font-weight:700}"
      + "#lectures ul{list-style:none;padding:0;margin:6px 0}#lectures li{padding:7px 10px;margin:0 0 5px;border-radius:10px;background:#1d2a3e;font-size:14px}#lectures li .t{display:flex;justify-content:space-between;gap:8px;align-items:center}#lectures li small{color:#9fb3c8;display:block;margin-top:3px;line-height:1.45}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lectures"; dialog.setAttribute("aria-labelledby", "lec-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(id) {
      return load().then(() => {
        const c = D.find(x => x.id === id); if (!c) return;
        const l = lessonOf(c), n = c.L.indexOf(l) + 1; cur = { c, l, asked: false, res: null };
        render();
        return l.id;
      });
    }
    function render() {
      const { c, l, asked, res } = cur, n = c.L.indexOf(l) + 1;
      sync();
      const h = el("h2", null, `${c.e} ${F(c, "n")}`); h.id = "lec-title";
      const parts = [h, el("p", "sub", L(`${n}강 / ${c.L.length}강. 오늘 들은 강의 ${S.today}/${DAILY}${S.today >= DAILY ? " (이제 복습, XP 없음)" : ""}`, `Lecture ${n} of ${c.L.length}. Today ${S.today}/${DAILY}${S.today >= DAILY ? " (review, no XP)" : ""}`))];
      parts.push(el("h3", null, "📌 " + F(l, "t")), el("p", "say", F(l, "b")));
      if (asked || res) parts.push(el("p", "hook", "🙋 " + F(l, "h")));
      else { const o = el("div", "opts"); o.append(btn(L("🙋 질문하기: 이게 어디에 쓰여요?", "🙋 Ask: where is this used?"), () => { cur.asked = true; render(); })); parts.push(o); }
      parts.push(el("p", "sub", "✏️ " + F(l, "q")));
      if (!res) {
        const o = el("div", "opts"); F(l, "o").forEach((t, i) => o.append(btn(`${"ABC"[i]}. ${t}`, () => answer(i)))); parts.push(o);
      } else {
        parts.push(el("p", res.ok ? "ok" : "no", (res.ok ? "⭕ " + L("정답!", "Correct!") : "❌ " + L(`정답은 ${"ABC"[l.a]}. ${F(l, "o")[l.a]}`, `Answer: ${"ABC"[l.a]}. ${F(l, "o")[l.a]}`)) + (res.xp ? ` +${res.xp} XP` : "")));
        if (res.grad) parts.push(el("p", "ok", "🎓 " + L(`${F(c, "n")} 수료! +${XP_GRAD} XP`, `Completed ${F(c, "n")}! +${XP_GRAD} XP`)));
        parts.push(el("p", "sub", L("필기: ", "Notes: ") + F(l, "k").join(", ")));
        const o = el("div", "opts"); o.append(btn(L("📒 수강 노트", "📒 Course notes"), () => note())); parts.push(o);
      }
      frame(parts);
    }
    function answer(i) {
      if (!cur || cur.res) return null;
      const { c, l } = cur; sync();
      const ok = i === l.a, fresh = !S.done[l.id], counted = S.today < DAILY;
      let xp = 0;
      if (counted) { S.today++; xp = ok ? XP_OK : XP_NO; if (cur.asked) xp += 3; K.rpg?.addXP?.(xp, L("강의 듣기", "Attended a lecture")); }
      if (ok || !S.done[l.id]) S.done[l.id] = ok ? 2 : 1;
      S.next[c.id] = (c.L.indexOf(l) + 1) % c.L.length;
      let grad = false;
      if (doneN(c) === c.L.length && !S.grads.includes(c.id)) { S.grads.push(c.id); grad = true; K.rpg?.addXP?.(XP_GRAD, L("과목 수료", "Course completed")); }
      save(); cur.res = { ok, xp, grad, fresh };
      K.emit("lecture", { course: c.id, lesson: l.id, ok, fresh });
      render();
      return cur.res;
    }
    function note() {
      return load().then(() => {
        sync();
        const h = el("h2", null, "📒 " + L("수강 노트", "Course Notes")); h.id = "lec-title";
        const total = D.reduce((a, c) => a + c.L.length, 0), got = Object.keys(S.done).length;
        const parts = [h, el("p", "sub", L(`배운 개념 ${got}/${total}, 수료 ${S.grads.length}과목. 강의는 과목 건물 카드에서 들을 수 있어요. △는 틀린 개념이에요.`, `Concepts learned ${got}/${total}, ${S.grads.length} courses completed. Attend from a building's card. △ marks a missed question.`))];
        const ul = el("ul");
        const list = D.slice().sort((a, b) => doneN(b) - doneN(a));
        for (const c of list) {
          const n = doneN(c), li = el("li"), t = el("div", "t");
          t.append(el("span", null, `${c.e} ${F(c, "n")} ${S.grads.includes(c.id) ? "🎓" : ""}`));
          const B = c.b.map(x => byCode.get(x)).find(Boolean);
          const right = el("span"); right.append(document.createTextNode(`${n}/${c.L.length} `));
          if (B && K.gwanakUI?.guideToStop) { const g = btn("📍 " + B.b.d, () => { dialog.close(); K.gwanakUI.guideToStop({ x: B.c[0], z: B.c[1], name: B.b.n || B.b.d, en: B.b.en || B.b.d }); }); g.style.fontSize = "12px"; g.style.padding = "2px 8px"; right.append(g); }
          t.append(right); li.append(t);
          const learned = c.L.filter(l => S.done[l.id]).map(l => (S.done[l.id] === 2 ? "" : "△") + F(l, "t"));
          if (learned.length) li.append(el("small", null, learned.join(", ")));
          ul.append(li);
        }
        const wk = weekNo(), learned = Object.keys(S.done).length;
        const qb = el("div", "opts");
        qb.append(btn(S.qw === wk ? L(`📝 이번 주 쪽지시험 끝 (${S.qs}/3)`, `📝 This week's quiz done (${S.qs}/3)`) : learned >= 3 ? L("📝 이번 주 쪽지시험 보기 (배운 개념 3문제)", "📝 Take this week's quiz (3 learned concepts)") : L("📝 쪽지시험은 개념 3개를 배우면 열려요", "📝 Quiz opens after 3 concepts"), () => { if (S.qw !== wk && learned >= 3) quiz(); }));
        parts.push(qb, ul); frame(parts);
      });
    }
    // 주간 쪽지시험: 배운 개념 셋을 섞어서, 보기 순서도 섞는다. 맞힌 수 x 20 XP, 게임 7일에 한 번
    const weekNo = () => Math.floor(day() / 7);
    let qz = null;
    function quiz() {
      if (!D) return null;
      const pool = []; for (const c of D) for (const l of c.L) if (S.done[l.id]) pool.push({ c, l });
      if (pool.length < 3 || S.qw === weekNo()) return null;
      const picks = pool.sort(() => Math.random() - 0.5).slice(0, 3).map(x => ({ ...x, order: [0, 1, 2].sort(() => Math.random() - 0.5) }));
      qz = { picks, i: 0, right: 0 }; quizRender(); return qz.picks.map(x => x.l.id);
    }
    function quizRender(res) {
      const x = qz.picks[qz.i], h = el("h2", null, `📝 ${L("쪽지시험", "Quiz")} ${qz.i + 1}/3`); h.id = "lec-title";
      const parts = [h, el("p", "sub", `${x.c.e} ${F(x.c, "n")}, ${F(x.l, "t")}`), el("p", "say", F(x.l, "q"))];
      if (res) parts.push(res);
      const o = el("div", "opts"); x.order.forEach((oi, k) => o.append(btn(`${"ABC"[k]}. ${F(x.l, "o")[oi]}`, () => quizAnswer(oi)))); parts.push(o);
      frame(parts);
    }
    function quizAnswer(oi) {
      if (!qz) return null;
      const x = qz.picks[qz.i], ok = oi === x.l.a; if (ok) qz.right++;
      if (ok) S.done[x.l.id] = 2;
      qz.i++;
      const res = el("p", ok ? "ok" : "no", ok ? "⭕ " + L("정답", "Correct") : "❌ " + L(`정답: ${F(x.l, "o")[x.l.a]}`, `Answer: ${F(x.l, "o")[x.l.a]}`));
      if (qz.i < 3) { quizRender(res); return ok; }
      S.qw = weekNo(); S.qs = qz.right; save();
      const xp = qz.right * 20; if (xp) K.rpg?.addXP?.(xp, L("쪽지시험", "Weekly quiz"));
      K.emit("lectureQuiz", { right: qz.right });
      const h = el("h2", null, "📝 " + L("쪽지시험 결과", "Quiz results")); h.id = "lec-title";
      frame([h, res, el("p", "say", L(`${qz.right}/3 맞힘`, `${qz.right}/3 correct`) + (xp ? ` +${xp} XP` : "") + (qz.right === 3 ? L(" 만점!", " Perfect!") : "")), (() => { const o = el("div", "opts"); o.append(btn(L("📒 수강 노트", "📒 Course notes"), () => note())); return o; })()]);
      qz = null; return ok;
    }
    if (K.addButton) K.addButton("lectures", "📒", L("수강 노트", "Course notes"), () => note());
    try { K.dock?.assign?.("lectures", "me"); } catch (e) {}
    K.lectures = { load, open, note, quiz, quizAnswer, get quizNow() { return qz && { id: qz.picks[qz.i]?.l.id, a: qz.picks[qz.i]?.l.a }; }, coursesAt: code => coursesAt(code).map(c => c.id), answer, get current() { return cur && { course: cur.c.id, lesson: cur.l.id, a: cur.l.a }; }, get state() { return S; } };
  });
})();
