/* campus-major.js: 🎓 전공 고르기와 전공 과제. 2주째(게임 7일)나 레벨 3부터 학과 일곱 중 하나를 고른다.
   - 전공 능력치는 얻는 경험이 20% 더 붙는다(campus-skills.js가 K.statBonus(k)를 읽음). 학기마다 한 번 전과할 수 있다(과제 진행은 처음부터).
   - 학과 건물 카드에 "전공 과제" 단추: 하루 한 걸음, 다섯 걸음. 걸음마다 상황 하나와 고르기 셋(전공 능력치 단계가 높을수록 좋은 결과).
   - 다섯 걸음을 마치면 학과 캡스톤 발표(XP 300, 칭호). 학과와 인물은 실제 이름의 학과 건물만 쓰고, 교수는 지어낸 "지도 교수님"으로만 부른다.
   이벤트 majorPick {id}, majorStep {id, n}, majorDone {id}
   API: KRPG.major = {open(), pick(id), step(i), MAJORS, state}  저장 "kaist.major.v1"  끄기 ?major=0 */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]major=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.major.v1", STEPS = 5;
  let S = { id: null, sem: -1, n: 0, day: -1, done: {}, switched: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? 0, sem = () => Math.floor(day() / 28);
  // id: [건물, 아이콘, 이름, 능력치, 한 줄, 과제 다섯[상황, 고르기 셋]]
  const MAJORS = {
    cs: ["N1", "💻", ["전산학부", "School of Computing"], "int", ["밤샘 코딩과 디버깅의 세계", "All-night coding and debugging"],
      [["과제 서버가 마감 10분 전에 멈췄다.", "The assignment server froze ten minutes before the deadline."], ["오류 메시지를 처음부터 읽는다", "Read the error log from the top"], ["조교님께 정중히 메일을 쓴다", "Email the TA politely"], ["다시 켜질 때까지 기도한다", "Pray it comes back"]]],
    me: ["N7", "⚙️", ["기계공학과", "Mechanical Engineering"], "str", ["손으로 만들고 부수며 배우는 곳", "Learn by building and breaking"],
      [["로봇 팔이 컵 대신 조교님 커피를 집었다.", "The robot arm grabbed the TA's coffee instead of the cup."], ["관절 각도를 다시 잰다", "Re-measure the joint angles"], ["그립 힘을 낮추고 천천히 시험한다", "Lower grip force and test slowly"], ["커피를 사 드리고 시치미 뗀다", "Buy the TA a new coffee and play dumb"]]],
    phys: ["E6-2", "🔭", ["물리학과", "Physics"], "int", ["우주와 입자, 칠판 가득한 수식", "Universes, particles, chalkboards of equations"],
      [["실험값이 이론값보다 정확히 두 배 나왔다.", "Your measurement came out exactly double the theory."], ["단위를 하나씩 다시 본다", "Recheck every unit"], ["실험 장비 영점을 다시 맞춘다", "Re-zero the equipment"], ["새 물리 법칙을 발견했다고 믿는다", "Believe you found new physics"]]],
    chem: ["E6-4", "⚗️", ["화학과", "Chemistry"], "int", ["색이 바뀌는 순간의 짜릿함", "The thrill when the color changes"],
      [["용액 색이 파란색이어야 하는데 초록색이다.", "The solution should be blue. It's green."], ["시약 병 라벨을 다시 확인한다", "Double-check the reagent labels"], ["선배에게 노트를 보여 준다", "Show your notebook to a senior"], ["초록도 예쁘다고 적는다", "Note that green is also pretty"]]],
    bio: ["E6-3", "🧬", ["생명과학과", "Biological Sciences"], "cha", ["세포부터 생태까지, 살아 있는 것들", "From cells to ecosystems"],
      [["배양 접시 하나가 수상하게 보송보송하다.", "One culture dish is suspiciously fluffy."], ["오염 원인을 실험실 사람들과 함께 찾는다", "Trace the contamination with the lab team"], ["무균 작업 순서를 다시 연습한다", "Re-practice sterile technique"], ["곰팡이에게 이름을 지어 준다", "Name the mold"]]],
    id: ["N25", "🎨", ["산업디자인학과", "Industrial Design"], "art", ["사람을 위한 물건을 그리고 깎는다", "Sketch and carve things for people"],
      [["시제품 의자가 예쁜데 앉으면 삐걱거린다.", "The prototype chair is gorgeous but creaks when you sit."], ["사람들에게 앉아 보게 하고 의견을 듣는다", "Let people sit and listen to them"], ["다리 이음새 스케치를 다시 그린다", "Redraw the leg joints"], ["삐걱 소리를 기능이라고 우긴다", "Insist the creak is a feature"]]],
    ae: ["N7-2", "🛩️", ["항공우주공학과", "Aerospace Engineering"], "str", ["하늘과 그 너머를 설계한다", "Design for the sky and beyond"],
      [["풍동 시험에서 모형 날개가 떨리기 시작했다.", "The model wing starts fluttering in the wind tunnel."], ["바람 세기를 줄이고 하나씩 기록한다", "Lower the wind speed and log each step"], ["날개 뿌리를 보강한다", "Reinforce the wing root"], ["떨림도 날갯짓이라고 우긴다", "Call it flapping"]]]
  };
  const STORY = [["첫 전공 수업. 지도 교수님이 '모르는 게 당연하다'고 했다.", "First major class. Your advisor says it's normal not to know."],
    ["실험실 문을 처음 열었다. 다들 말없이 바쁘다.", "You open the lab door for the first time. Everyone's silently busy."],
    ["중간 점검. 선배가 '나도 그랬어' 하고 웃었다.", "Midway check-in. A senior laughs: 'Been there.'"],
    ["밤늦게 남아 있는데 지도 교수님이 간식을 놓고 갔다.", "You stay late. Your advisor leaves snacks on the way out."],
    ["캡스톤 발표 날. 슬라이드 마지막 장에 친구들 이름을 넣었다.", "Capstone day. You put your friends' names on the last slide."]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  // 전공 능력치 경험 +20%
  const prevBonus = K.statBonus;
  K.statBonus = k => (prevBonus ? prevBonus(k) || 0 : 0) + (S.id && MAJORS[S.id]?.[3] === k ? 0.2 : 0);

  K.onBuilt(() => {
    const lv = k => K.skills?.statLv?.(k) || 0;
    const ready = () => day() >= 7 || (K.rpg?.level?.() ?? 1) >= 3;
    const canSwitch = () => !S.id || S.sem !== sem();
    function pick(id) {
      if (!MAJORS[id] || !ready() || !canSwitch() || S.id === id) return false;
      if (S.id) S.switched++;
      S.id = id; S.sem = sem(); S.n = S.done[id] ? STEPS : 0; S.day = -1; save();
      K.rpg?.addXP?.(50, L("전공 선택", "Major declared"));
      K.emit("majorPick", { id }); return true;
    }
    function step(i) {
      const M = MAJORS[S.id]; if (!M || S.n >= STEPS || S.day === day()) return null;
      const base = [3, 2, 1][i]; if (base == null) return null;
      const good = base + lv(M[3]) >= 3;
      S.n++; S.day = day(); save();
      K.rpg?.addXP?.(good ? 60 : 30, P(M[2]));
      K.skills?.gain?.(M[3], good ? 6 : 3);
      K.emit("majorStep", { id: S.id, n: S.n });
      let done = false;
      if (S.n >= STEPS && !S.done[S.id]) { S.done[S.id] = 1; save(); done = true; K.rpg?.addXP?.(300, L("캡스톤 발표", "Capstone presentation")); K.emit("majorDone", { id: S.id }); }
      return { good, done };
    }

    let dialog = null;
    const css = el("style");
    css.textContent = "#major .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#major .say{white-space:pre-line;background:#1f1830;border:1px solid #7a5fb5;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#major .opts{display:flex;flex-direction:column;gap:6px}#major .opts button{text-align:left}#major button{color:#eef2ff!important}#major .big{font-size:40px;text-align:center}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "major"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const statName = k => P(K.skills?.STATS?.[k]?.[1] || [k, k]);
    function open() {
      const M = MAJORS[S.id], parts = [el("h2", null, L("🎓 내 전공", "🎓 My Major"))];
      if (!ready()) { parts.push(el("p", null, L("전공은 2주째(게임 7일)나 레벨 3부터 고를 수 있어요.", "You can declare a major from week 2 (game day 7) or level 3."))); return frame(parts); }
      if (M) {
        parts.push(el("p", null, `${M[1]} ${P(M[2])}: ${P(M[4])}`), el("p", "sub", L(`${statName(M[3])} 경험 +20%, 전공 과제 ${S.n}/${STEPS}${S.done[S.id] ? ", 캡스톤 완료" : ""}`, `+20% ${statName(M[3])} XP, major tasks ${S.n}/${STEPS}${S.done[S.id] ? ", capstone done" : ""}`)));
        parts.push(el("p", "sub", L(`과제는 학과 건물(${M[0]}) 카드에서 하루 한 걸음.`, `Do one task a day from the ${M[0]} building card.`)));
        const r = el("div", "row"); r.append(btn(L("🧭 학과 건물로", "🧭 To my department"), () => { dialog.close(); const B = (K.buildings || []).find(b => b?.b?.d === M[0]); if (B?.c) K.gwanakUI?.guideToStop?.({ x: B.c[0], z: B.c[1], name: P(M[2]), en: M[2][1] }); })); parts.push(r);
        if (!canSwitch()) { parts.push(el("p", "sub", L("전과는 다음 학기에 할 수 있어요.", "You can switch majors next term."))); return frame(parts); }
        parts.push(el("p", "sub", L("이번 학기엔 전과할 수 있어요(과제는 처음부터).", "You may switch this term (tasks restart).")));
      } else parts.push(el("p", null, L("어느 학과로 갈까요? 전공 능력치는 경험이 20% 더 붙어요.", "Which department? Your major's stat gains 20% more XP.")));
      const box = el("div", "opts");
      for (const [id, m] of Object.entries(MAJORS)) { if (id === S.id) continue; const b = btn(`${m[1]} ${P(m[2])} (${m[0]}, ${statName(m[3])}): ${P(m[4])}`, () => { if (pick(id)) { K.toast?.(`${m[1]} ` + L(`${P(m[2])} 학생이 됐어요! +50 XP`, `You're now in ${P(m[2])}! +50 XP`), true); open(); } }); b.dataset.major = id; box.append(b); }
      parts.push(box); frame(parts);
    }
    function task() {
      const M = MAJORS[S.id]; if (!M) return;
      const parts = [el("h2", null, `${M[1]} ${L("전공 과제", "Major task")} ${Math.min(S.n + 1, STEPS)}/${STEPS}`)];
      if (S.n >= STEPS) { parts.push(el("p", null, L("전공 과제를 모두 마쳤어요. 이제 후배들이 질문하러 와요.", "All major tasks done. Juniors come to you with questions now."))); return frame(parts); }
      if (S.day === day()) { parts.push(el("p", null, L("오늘 과제는 했어요. 내일 또 와요.", "Today's task is done. Come back tomorrow."))); return frame(parts); }
      parts.push(el("div", "say", P(STORY[S.n]) + "\n\n" + P(M[5][0])));
      const box = el("div", "opts");
      [1, 2, 3].forEach((k, i) => { const b = btn(P(M[5][k]), () => { const r = step(i); if (!r) return; frame([el("div", "big", r.done ? "🎓" : r.good ? "✨" : "😅"), el("h2", null, r.done ? L("캡스톤 발표 성공!", "Capstone presented!") : r.good ? L("잘 풀렸다!", "It worked!") : L("일단 넘어갔다", "Got through it, somehow")), el("p", "sub", L(`XP +${r.good ? 60 : 30}${r.done ? ", 캡스톤 +300" : ""}`, `+${r.good ? 60 : 30} XP${r.done ? ", capstone +300" : ""}`))]); }); b.dataset.opt = i; box.append(b); });
      parts.push(box); frame(parts);
    }
    K.on("visit", ({ B } = {}) => {
      const M = MAJORS[S.id]; if (!M || B?.b?.d !== M[0]) return;
      const card = document.getElementById("card"), row = card?.querySelector(".row"); if (!row || card.hidden) return;
      card.querySelector("#major-card")?.remove();
      const box = el("div", "fact"); box.id = "major-card";
      const b = btn(S.n >= STEPS ? L(`${M[1]} 우리 학과`, `${M[1]} My department`) : L(`${M[1]} 전공 과제 (${S.n}/${STEPS})`, `${M[1]} Major task (${S.n}/${STEPS})`), () => { K.closeCard?.(); task(); }); b.id = "major-open"; box.append(b); row.before(box);
    });
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (!ready()) return null;
      if (!S.id) return { later: true, ic: "🎓", color: "#7a5fb5", t: L("전공 고르기", "Declare a major"), m: L("학과 일곱 중 하나", "Pick one of seven departments"), go: () => open() };
      const M = MAJORS[S.id]; if (S.n >= STEPS || S.day === day()) return null;
      const B = (K.buildings || []).find(b => b?.b?.d === M[0]);
      return { ic: M[1], color: "#7a5fb5", t: L("전공 과제", "Major task"), m: `${P(M[2])} ${M[0]}, ${S.n}/${STEPS}`, ...(B?.c ? { x: B.c[0], z: B.c[1], place: M[0] } : { go: () => open() }) };
    });
    K.major = { open, pick, step, task, MAJORS, get state() { return S; } };
  });
})();
