/* campus-exams.js: 📝 시험 기간 보스전. 학기(게임 28일)마다 중간고사(13, 14일째)와 기말고사(26, 27일째).
   - 강의가 있는 건물 카드에 "📝 시험 보기" 단추가 뜬다(시험 기간이 아니면 하루 한 번 모의고사).
   - 시험지(보스)에는 문제 체력이 있고 나에게는 집중력이 있다. 문제는 content/lectures.json에서, 들은 강의 문제가 먼저 나온다.
     맞히면 피해 18 + 지력 단계 x4(감성 단계만큼 크게 맞힐 확률), 틀리면 집중력 -(25 - 체력 단계 x2), 문제마다 집중력 -4.
     ☕ 커피(가방에 있으면 집중력 +30), 📒 친구 노트(우정 친한 사이 이상인 사람이 있으면 시험마다 한 번, 오답 하나 지우기), 🎲 찍기(맞으면 1.3배).
   - 스터디 모임(campus-studygroup.js)으로 쌓은 집중력은 중간, 기말 시작 때 더해진다(최대 130).
   - 다 풀면 남은 집중력으로 A+ A B C, 집중력이 바닥나면 D나 F. 학점별 XP, 학기 평점 기록.
   저장 localStorage "kaist.exams.v1" {taken:{"sem:kind":grade}, mock, grades:[{sem,kind,g}]}
   이벤트 exam {kind: mid|final|mock, grade}  API KRPG.exams = {period(), open(kind), answer(i), use(a), gpa(), state}  끄기 ?exams=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]exams=0/.test(location.search)) return;
  const L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]), en = () => L("ko", "en") === "en";
  const KEY = "kaist.exams.v1";
  let S = { taken: {}, mock: -1, grades: [] };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
  const G = { "A+": [4.3, 220], A: [4, 170], B: [3, 120], C: [2, 80], D: [1, 40], F: [0, 15] };
  const KIND = { mid: { n: ["중간고사", "Midterm"], hp: 100, ic: "📄" }, final: { n: ["기말고사", "Final exam"], hp: 140, ic: "📜" }, mock: { n: ["모의고사", "Practice test"], hp: 60, ic: "📝" } };

  K.onBuilt(() => {
    const day = () => K.clock?.day ?? 0;
    const sem = () => Math.floor(day() / 28) + 1;
    function period() { const d = day() % 28; return d === 12 || d === 13 ? "mid" : d === 25 || d === 26 ? "final" : null; }
    const lv = k => K.skills?.statLv?.(k) || 0;
    const hasFriend = () => (K.specials?.list?.() || []).some(n => n.met && (K.bonds?.level?.(n.id) || 0) >= 1);
    const canTake = kind => kind === "mock" ? S.mock !== day() : !!kind && kind === period() && !S.taken[sem() + ":" + kind];

    // 문제: 들은 강의 먼저
    async function pool() {
      const cs = await K.lectures?.load?.().catch(() => null); if (!cs) return [];
      const done = K.lectures?.state?.done || {}, all = [];
      for (const c of cs) for (const l of c.L || []) if (l.q && l.o) all.push({ l, seen: !!done[l.id], r: Math.random() });
      return all.sort((a, b) => (b.seen - a.seen) || (a.r - b.r)).map(o => o.l);
    }
    const qOf = l => en() && l.en?.q ? l.en.q : l.q, oOf = l => en() && l.en?.o ? l.en.o : l.o;

    let B = null, dlg = null;
    async function open(kind) {
      if (!kind) kind = period() || "mock";
      if (!canTake(kind)) { K.toast?.(kind === "mock" ? L("모의고사는 하루 한 번이에요.", "One practice test a day.") : L("지금은 이 시험을 볼 수 없어요.", "You can't take this exam now.")); return false; }
      const qs = await pool(); if (!qs.length) return false;
      const head = qs.filter((_, i) => i < 8), rest = qs.slice(8).sort(() => Math.random() - .5);
      B = { kind, hp: KIND[kind].hp, max: KIND[kind].hp, focus: 100 + (kind !== "mock" ? (K.studyGroup?.take?.(kind) || 0) + (K.examFocusHooks || []).reduce((a, f) => { try { return a + (+f(kind) || 0); } catch (e) { return a; } }, 0) : 0), qs: head.concat(rest), i: 0, note: hasFriend() ? 1 : 0, struck: -1, log: [], over: false, dealt: 0 };
      K.emit("examStart", { kind });
      render(); return true;
    }
    function hit(right, guess) {
      if (right) {
        let dmg = 18 + lv("int") * 4; const crit = Math.random() < .1 + lv("art") * .03; if (crit) dmg = Math.round(dmg * 1.5); if (guess) dmg = Math.round(dmg * 1.3);
        B.hp = Math.max(0, B.hp - dmg); B.dealt += dmg;
        B.log.unshift(crit ? L(`✨ 완벽한 풀이! 문제 체력 -${dmg}`, `✨ Flawless! -${dmg}`) : L(`✔️ 정답. 문제 체력 -${dmg}`, `✔️ Correct. -${dmg}`));
      } else {
        const loss = Math.max(10, 25 - lv("str") * 2); B.focus = Math.max(0, B.focus - loss);
        B.log.unshift(L(`❌ 틀렸다. 집중력 -${loss}`, `❌ Wrong. Focus -${loss}`));
      }
      B.focus = Math.max(0, B.focus - 4); B.i++; B.struck = -1;
      if (B.hp <= 0 || B.focus <= 0) finish();
      render();
    }
    function answer(i) { if (!B || B.over) return null; const l = B.qs[B.i % B.qs.length], ok = i === l.a; hit(ok, false); return ok; }
    function use(a) {
      if (!B || B.over) return false;
      if (a === "coffee") {
        if (!K.bag?.use?.("coffee")) { K.toast?.(L("가방에 커피가 없어요.", "No coffee in your bag.")); return false; }
        B.focus = Math.min(100, B.focus + 30); B.log.unshift(L("☕ 커피 한 모금. 집중력 +30", "☕ A sip of coffee. Focus +30"));
      } else if (a === "note") {
        if (!B.note) return false; B.note = 0;
        const l = B.qs[B.i % B.qs.length], wrong = oOf(l).map((_, j) => j).filter(j => j !== l.a);
        B.struck = wrong[Math.floor(Math.random() * wrong.length)];
        B.log.unshift(L("📒 친구 노트에 비슷한 문제가 있었다! 오답 하나 지움", "📒 Your friend's notes had this! One wrong answer crossed out"));
      } else if (a === "guess") {
        const l = B.qs[B.i % B.qs.length], opts = oOf(l).map((_, j) => j).filter(j => j !== B.struck);
        const pick = opts[Math.floor(Math.random() * opts.length)]; B.log.unshift(L("🎲 찍었다...", "🎲 Guessed...")); hit(pick === l.a, true); return true;
      } else return false;
      render(); return true;
    }
    function finish() {
      B.over = true;
      let g;
      if (B.hp <= 0) g = B.focus >= 70 ? "A+" : B.focus >= 50 ? "A" : B.focus >= 30 ? "B" : "C";
      else g = B.dealt >= B.max / 2 ? "D" : "F";
      B.grade = g;
      if (B.kind === "mock") { S.mock = day(); K.rpg?.addXP?.(Math.round(G[g][1] / 5), L("모의고사", "Practice test")); }
      else {
        S.taken[sem() + ":" + B.kind] = g; S.grades.push({ sem: sem(), kind: B.kind, g }); S.grades = S.grades.slice(-40);
        K.rpg?.addXP?.(G[g][1], P(KIND[B.kind].n) + " " + g);
      }
      save();
      K.toast?.(`${KIND[B.kind].ic} ` + L(`${P(KIND[B.kind].n)} 결과: ${g}`, `${P(KIND[B.kind].n)} result: ${g}`), true);
      K.emit("exam", { kind: B.kind, grade: g });
      K.refreshGoals?.();
    }
    function gpa() { const r = S.grades; if (!r.length) return null; return Math.round(r.reduce((s, x) => s + G[x.g][0], 0) / r.length * 100) / 100; }

    // 창
    const css = document.createElement("style");
    css.textContent = "#exam{width:min(520px,94vw);max-height:88vh;overflow:auto;border:0;border-radius:16px;padding:16px;background:#fbfaf6;color:#222}" +
      "#exam h3{margin:0 0 6px}#exam .bar{height:12px;border-radius:6px;background:#ddd;overflow:hidden;margin:3px 0 8px}#exam .bar i{display:block;height:100%}" +
      "#exam .q{font-size:16px;font-weight:600;margin:10px 0}#exam button{font:inherit;color:#222!important}" +
      "#exam .o{display:block;width:100%;text-align:left;margin:5px 0;padding:8px 10px;border-radius:10px;border:1px solid #ccc;background:#fff;cursor:pointer}" +
      "#exam .o:hover{background:#f0f4ff}#exam .o.s{text-decoration:line-through;opacity:.45}#exam .acts{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}" +
      "#exam .acts button{padding:6px 10px;border-radius:9px;border:1px solid #bbb;background:#f3efe3;cursor:pointer}#exam .log{font-size:13px;color:#555;min-height:36px}" +
      "#exam button:disabled{opacity:.45;cursor:default}#exam .gr{font-size:48px;font-weight:800;text-align:center;margin:10px 0}";
    document.head.append(css);
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    const bar = (v, m, c) => { const b = el("div", "bar"), i = el("i"); i.style.width = Math.min(100, Math.max(0, v / m * 100)) + "%"; i.style.background = c; b.append(i); return b; };
    function render() {
      if (!B) return;
      if (!dlg) { dlg = el("dialog"); dlg.id = "exam"; document.body.append(dlg); dlg.addEventListener("cancel", e => { if (B && !B.over) e.preventDefault(); }); }
      dlg.textContent = "";
      const k = KIND[B.kind];
      dlg.append(el("h3", null, `${k.ic} ${P(k.n)}` + (B.kind === "mock" ? "" : L(` (${sem()}학기)`, ` (term ${sem()})`))));
      dlg.append(el("div", null, L(`시험지 문제 체력 ${B.hp}/${B.max}`, `Exam HP ${B.hp}/${B.max}`)), bar(B.hp, B.max, "#c0504d"));
      dlg.append(el("div", null, L(`내 집중력 ${B.focus}/100`, `Your focus ${B.focus}/100`)), bar(B.focus, 100, "#4a90d9"));
      if (B.over) {
        dlg.append(el("div", "gr", B.grade));
        dlg.append(el("p", null, B.kind === "mock" ? L("실전에서도 이렇게만 하자.", "Do it like this on the real one.") : L(`이번 학기 평점 기록에 남았어요. 전체 평점 ${gpa()}`, `Recorded in your transcript. Overall GPA ${gpa()}`)));
        const c = el("button", "o", L("닫기", "Close")); c.onclick = () => { dlg.close(); B = null; }; dlg.append(c);
      } else {
        const l = B.qs[B.i % B.qs.length];
        dlg.append(el("div", "q", L(`${B.i + 1}번. `, `Q${B.i + 1}. `) + qOf(l)));
        oOf(l).forEach((o, j) => { const b = el("button", "o" + (j === B.struck ? " s" : ""), o); b.disabled = j === B.struck; b.onclick = () => answer(j); dlg.append(b); });
        const acts = el("div", "acts");
        const cof = K.bag?.state?.inv?.coffee || 0;
        const a1 = el("button", null, L(`☕ 커피 (${cof})`, `☕ Coffee (${cof})`)); a1.disabled = !cof; a1.onclick = () => use("coffee");
        const a2 = el("button", null, L("📒 친구 노트", "📒 Friend's notes")); a2.disabled = !B.note; a2.title = B.note ? "" : L("친한 사이 친구가 있어야 해요(시험마다 한 번)", "Needs a close friend (once per exam)"); a2.onclick = () => use("note");
        const a3 = el("button", null, L("🎲 찍기", "🎲 Guess")); a3.onclick = () => use("guess");
        acts.append(a1, a2, a3); dlg.append(acts);
      }
      const lg = el("div", "log"); B.log.slice(0, 3).forEach(t => lg.append(el("div", null, t))); dlg.append(lg);
      if (!dlg.open) dlg.showModal();
    }

    // 강의 건물 카드에 단추
    K.on("visit", ({ B: bd } = {}) => {
      const code = bd?.b?.d; if (!code || !K.lectures) return;
      K.lectures.load().then(() => {
        if (!K.lectures.coursesAt(code).length) return;
        const kind = canTake(period()) ? period() : canTake("mock") ? "mock" : null; if (!kind) return;
        const card = document.getElementById("card"), row = card?.querySelector(".row");
        if (!row || card.hidden) return;
        card.querySelector("#exam-card")?.remove();
        const box = el("div", "fact"); box.id = "exam-card";
        const b = el("button", null, `${KIND[kind].ic} ` + L(`${P(KIND[kind].n)} 보기`, `Take the ${P(KIND[kind].n).toLowerCase()}`));
        b.onclick = () => { K.closeCard?.(); open(kind); }; box.append(b); row.before(box);
      }).catch(() => {});
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      const p = period(); if (!p || !canTake(p)) return null;
      return { ic: KIND[p].ic, color: "#c0504d", t: L(`${P(KIND[p].n)} 기간!`, `${P(KIND[p].n)} week!`), m: L("강의 건물 카드에서 시험을 봐요. 커피와 친구 노트를 챙기자", "Take it from a lecture building card. Bring coffee and a friend's notes") };
    });
    K.exams = { period, open, answer, use, gpa, canTake, get battle() { return B; }, get state() { return S; } };
  });
})();
