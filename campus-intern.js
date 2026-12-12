/* campus-intern.js: 🤖 관평 로봇 스타트업 인턴. 평일 10~17시 관평, 전민 동네(gwanpyeong-jeonmin, 300m). 지어낸 회사 "작은별 로보틱스".
   - 지원: 내세울 강점 하나(지력, 체력, 매력, 감성)를 고른다. 다음 날부터 면접 질문 셋. 구체적이고 솔직한 답이 좋다. 고른 강점의 능력치가 2 이상이면 1점 더.
     2점 이상이면 합격, 아니면 일주일 뒤 다시 지원.
   - 출근 네 번(하루 한 번): 급한 버그 고르기, 센서 고르기, 팀 점심 고르기(조건 맞추기), 회의 중재. 일당 50,000원, 잘하면 20,000원 더, 팀 신뢰 +1.
   - 출근을 다 하면 데모데이: 발표 순서 정하기. 순서가 맞고 신뢰 2 이상이면 "다음 여름에도 와" 제안, 사원증 목걸이.
   이벤트 intern {stage: apply|interview|shift|demo, ok, n}
   API: KRPG.intern = {open(), apply(k), interview(answers), shift(i), demo(i), state}  저장 "kaist.intern.v1"  끄기 ?intern=0, 시험 ?internany=1(자리, 시간 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]intern=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.intern.v1", ANY = /[?&]internany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin", PAY = 50000, BONUS = 20000;
  let S = { stage: 0, strength: null, applied: -1, retry: -1, last: -1, shifts: 0, trust: 0, earned: 0, demo: 0, offer: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const STR = { int: ["🧠", ["코딩과 문제 풀이", "Coding and problem solving"]], str: ["💪", ["현장에서 오래 버티기", "Long days on the floor"]], cha: ["💬", ["사람들과 말 맞추기", "Getting people on the same page"]], art: ["🎨", ["보기 좋게 다듬기", "Making things look and feel right"]] };
  // 면접: [질문, 좋은 답(0), 부풀린 답, 흐린 답]
  const QS = [
    [["로봇을 만들어 본 적 있어요?", "Have you built a robot before?"], ["수업 과제로 바퀴 로봇을 만들었는데 모터가 자꾸 타서 전류부터 다시 쟀어요", "For a class I built a wheeled robot. The motors kept burning out, so I measured the current from scratch"], ["자율주행차 하나 혼자 다 만들 수 있어요", "I could build a whole self-driving car by myself"], ["음, 관심은 많아요", "Um, I'm very interested"]],
    [["모르는 걸 맡으면 어떻게 해요?", "What do you do when you get something you don't know?"], ["먼저 30분 찾아보고, 막히면 어디까지 해 봤는지 정리해서 물어봐요", "I dig for 30 minutes, and if I'm stuck I ask with a summary of what I tried"], ["모르는 게 별로 없어서요", "There isn't much I don't know"], ["그때그때 다르죠", "Depends on the day"]],
    [["팀에서 의견이 갈리면요?", "What if the team disagrees?"], ["둘 다 작게 시험해 보고 숫자로 정하자고 해요", "I suggest we test both small and let the numbers decide"], ["제 의견이 보통 맞아서 그걸로 가요", "My view is usually right, so we go with mine"], ["그냥 다수결이요", "Just vote, I guess"]]
  ];
  // 출근 일감 네 가지. 곳마다 묶음 여럿, 날마다 하나. [설명, 정답, 오답, 오답, 맞혔을 때 한마디]
  const TASKS = [
    { id: "bug", ic: "🐞", n: ["급한 버그 고르기", "Pick the urgent bug"], sets: [
      [["오늘 고칠 버그 하나. 뭐부터?", "One bug to fix today. Which first?"], ["배송 로봇이 계단 앞에서 안 멈춤", "Delivery robot doesn't stop before stairs"], ["앱 버튼 색이 디자인과 조금 다름", "App button color slightly off spec"], ["로그 메시지에 오타", "Typo in a log message"], ["선배: \"맞아, 계단이 제일 무섭지.\"", "Senior: \"Right, stairs are the scary one.\""]],
      [["고객 문의 셋. 뭐부터?", "Three customer reports. Which first?"], ["충전 중 배터리가 뜨거워진다는 신고", "Battery gets hot while charging"], ["로봇 이름 글꼴이 마음에 안 든다는 의견", "Doesn't like the font of the robot's name"], ["설명서 그림이 흐리다는 의견", "Manual pictures look blurry"], ["팀장: \"배터리는 무조건 먼저. 잘 봤어.\"", "Lead: \"Batteries always first. Good call.\""]]] },
    { id: "sensor", ic: "📡", n: ["센서 고르기", "Pick a sensor"], sets: [
      [["유리문 앞에서 로봇이 자꾸 부딪힌다. 무엇을 더할까?", "The robot keeps bumping into glass doors. What do we add?"], ["초음파 센서", "Ultrasonic sensor"], ["카메라 하나 더", "One more camera"], ["더 밝은 LED", "Brighter LEDs"], ["선배: \"레이저랑 카메라는 유리를 잘 못 봐. 소리는 튕겨 오지.\"", "Senior: \"Lasers and cameras miss glass. Sound bounces back.\""]],
      [["로봇이 기울어진 걸 알고 싶다. 무엇이 필요할까?", "We need to know when the robot tips. What do we need?"], ["관성 측정 장치(IMU)", "An IMU"], ["온도 센서", "A temperature sensor"], ["마이크", "A microphone"], ["선배: \"자이로랑 가속도계, 딱 그거.\"", "Senior: \"Gyro and accelerometer, exactly.\""]]] },
    { id: "lunch", ic: "🍱", n: ["팀 점심 고르기", "Pick the team lunch"], sets: [
      [["팀원 넷: 한 명은 고기를 안 먹고, 한 명은 매운 걸 못 먹고, 시간은 40분.", "Team of four: one doesn't eat meat, one can't do spicy, 40 minutes."], ["비빔밥집(고추장 따로)", "Bibimbap place (chili paste on the side)"], ["매운 갈비찜집", "Spicy braised ribs"], ["한 시간 줄 서는 파스타집", "Pasta place with an hour-long line"], ["모두: \"오, 다 먹을 수 있네.\"", "Everyone: \"Oh, we can all eat here.\""]],
      [["팀원 넷: 한 명은 해산물 알레르기, 한 명은 다이어트 중, 비 온다.", "Team of four: one has a seafood allergy, one is dieting, it's raining."], ["건물 1층 샐러드와 덮밥집", "Salad and rice-bowl place on the ground floor"], ["걸어서 15분 횟집", "Raw-fish place a 15-minute walk away"], ["해물 칼국수집", "Seafood noodle place"], ["팀장: \"우산 안 써도 되고 좋네.\"", "Lead: \"No umbrellas needed, nice.\""]]] },
    { id: "meeting", ic: "🗣️", n: ["회의 중재", "Mediate a meeting"], sets: [
      [["하드웨어 팀은 바퀴를 키우자, 소프트웨어 팀은 경로를 고치자. 데모까지 열흘.", "Hardware wants bigger wheels, software wants to fix pathing. Ten days to the demo."], ["사흘씩 둘 다 시험하고 결과 보고 정하자고 한다", "Propose three days testing each, then decide on results"], ["목소리 큰 쪽 편을 든다", "Side with whoever's louder"], ["회의를 다음 주로 미룬다", "Push the meeting to next week"], ["둘 다: \"…그래, 그게 공평하네.\"", "Both: \"...Fine, that's fair.\""]],
      [["디자이너와 개발자가 로봇 얼굴 화면 문제로 다툰다. 데모 화면이 아직 없다.", "The designer and a developer argue over the robot's face screen. No demo screen yet."], ["둘이 30분 같이 앉아 시안 하나를 함께 고치자고 한다", "Suggest they sit together for 30 minutes and fix one draft"], ["팀장에게 바로 이른다", "Report it straight to the lead"], ["내가 아무거나 그려서 낸다", "Draw something myself and submit it"], ["디자이너: \"같이 하니까 빨리 되네.\"", "Designer: \"Faster when we do it together.\""]]] }
  ];
  // 데모데이 발표 순서. 맞는 것은 문제, 시연, 부탁
  const PITCH = [["🧩 문제: 택배가 아파트 계단 앞에서 멈춘다", "🧩 Problem: parcels stall at apartment stairs"], ["🤖 시연: 로봇이 계단 앞에서 멈추고 엘리베이터를 부른다", "🤖 Demo: the robot stops and calls the elevator"], ["🙏 부탁: 시범 단지 세 곳을 찾고 있다", "🙏 Ask: we're looking for three pilot complexes"]];
  const ORDERS = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };
  const shuffled = (arr, seed) => arr.map((v, i) => ({ v, i })).sort((a, b) => mix(seed + ":" + a.i) - mix(seed + ":" + b.i));

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0, h = () => K.clock?.hour ?? 12, wd = () => K.clock?.calendar?.weekday ?? 3;
    const openNow = () => ANY || (wd() >= 1 && wd() <= 5 && h() >= 10 && h() < 17);
    const place = () => (K.transit?.places?.() || []).find(p => p.id === PLACE);
    const pname = () => K.transit?.nameOf?.(PLACE) || PLACE;
    const near = () => { if (ANY) return true; const q = place(), p = K.player?.pos; return !!(q && p && Math.hypot(q.x - p.x, q.z - p.z) < 300); };
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.intern_lanyard) K.bag.ITEMS.intern_lanyard = { ic: "🪪", n: ["작은별 사원증 목걸이", "Small Star lanyard"], price: 0, buff: 10, d: ["관평 로봇 회사 인턴을 마치고 받은 목걸이. 보면 10분 동안 XP +10%", "From finishing the Gwanpyeong robotics internship. +10% XP for 10 min"] }; };
    setTimeout(reg, 0);
    const ready = () => near() && openNow();
    function apply(k) {
      if (S.stage !== 0 || !STR[k] || !ready() || d() < S.retry) return null;
      S.stage = 1; S.strength = k; S.applied = d(); save();
      K.emit("intern", { stage: "apply", ok: true, n: 0 });
      return S;
    }
    // answers: 질문마다 고른 보기의 원래 번호(0이 좋은 답)
    function interview(answers) {
      if (S.stage !== 1 || !ready() || (!ANY && d() <= S.applied)) return null;
      let score = answers.filter(a => a === 0).length;
      const bonus = (K.skills?.statLv?.(S.strength) || 0) >= 2; if (bonus) score++;
      const ok = score >= 2;
      if (ok) { S.stage = 2; S.last = d(); } else { S.stage = 0; S.retry = d() + 7; }
      save(); K.rpg?.addXP?.(ok ? 80 : 20, L("인턴 면접", "Internship interview")); K.clock?.advance?.(45);
      K.emit("intern", { stage: "interview", ok, n: score });
      return { ok, score, bonus };
    }
    const today = () => { const t = TASKS[S.shifts % TASKS.length]; const set = t.sets[mix("intern" + d() + t.id) % t.sets.length]; return { t, set, opts: shuffled([1, 2, 3], "io" + d() + t.id).map(o => o.v) }; };
    function shift(pick) {
      if (S.stage !== 2 || S.shifts >= 4 || !ready() || (!ANY && S.last === d())) return null;
      const { t, set } = today(), ok = pick === 1;
      S.shifts++; S.last = d(); if (ok) S.trust++;
      const pay = PAY + (ok ? BONUS : 0); S.earned += pay; if (S.shifts >= 4) S.stage = 3; save();
      K.wallet?.earn?.(pay, L("인턴 일당", "Intern day pay"));
      K.rpg?.addXP?.(ok ? 50 : 30, L("인턴 출근", "Intern shift")); K.clock?.advance?.(240); K.life?.add?.("energy", -15);
      K.emit("intern", { stage: "shift", ok, n: S.shifts });
      return { ok, pay, t, set, n: S.shifts };
    }
    function demo(i) {
      if (S.stage !== 3 || !ready() || (!ANY && S.last === d()) || !ORDERS[i]) return null;
      const right = i === 0, ok = right && S.trust >= 2;
      S.stage = 4; S.demo = 1; if (ok) S.offer = 1; save(); reg();
      if (ok) K.bag?.add?.("intern_lanyard", 1);
      K.rpg?.addXP?.(ok ? 200 : 80, L("데모데이", "Demo day")); K.clock?.advance?.(120);
      K.emit("intern", { stage: "demo", ok, n: S.trust });
      return { ok, right };
    }
    let dialog = null, answers = [];
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "intern"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const title = () => el("h2", null, L("🤖 작은별 로보틱스 인턴", "🤖 Small Star Robotics internship"));
    const col = () => { const b = el("div"); b.style.cssText = "display:flex;flex-direction:column;gap:6px"; return b; };
    const say = (x, id) => { const p = el("p", "say", x); if (id) p.id = id; return p; };
    function applyView() {
      const parts = [title(), el("p", null, L("관평 지식산업센터 4층, 배송 로봇을 만드는 열두 명짜리 회사. 문에 '여름 인턴 구함, 강점 하나만 말해 주세요'.", "Fourth floor of a Gwanpyeong business center, a twelve-person company building delivery robots. A sign: 'Summer interns wanted. Tell us one strength.'"))];
      const box = col();
      for (const k of Object.keys(STR)) { const lv = K.skills?.statLv?.(k) || 0; const b = btn(`${STR[k][0]} ${P(STR[k][1])} (Lv ${lv})`, () => { if (apply(k)) frame([title(), say(L("팀장: \"좋아요. 내일 이후 아무 평일, 면접 봅시다.\"", "Lead: \"Great. Interview any weekday from tomorrow.\""), "intern-applied")]); }); b.dataset.str = k; box.append(b); }
      parts.push(box); frame(parts);
    }
    function interviewView() {
      const i = answers.length;
      if (i >= QS.length) { const r = interview(answers); answers = []; if (!r) return open(); return frame([title(), r.ok ? say(L(`팀장: "다음 평일부터 출근해요. 일당은 ${(PAY / 10000)}만 원."`, `Lead: "Start next weekday. Pay is ${PAY.toLocaleString()} won a day."`), "intern-pass") : say(L("팀장: \"이번엔 아쉽네요. 일주일 뒤에 다시 와 봐요.\"", "Lead: \"Not this time. Try again in a week.\""), "intern-fail"), el("p", "sub", L(`좋은 답 ${r.score}${r.bonus ? " (강점 능력치 덕에 +1)" : ""}`, `Good answers ${r.score}${r.bonus ? " (+1 from your strength stat)" : ""}`))]); }
      const q = QS[i], parts = [title(), el("p", "sub", L(`면접 ${i + 1}/3`, `Interview ${i + 1}/3`)), el("p", null, `👔 "${P(q[0])}"`)], box = col();
      for (const o of shuffled([0, 1, 2], "iq" + d() + i)) { const b = btn(P(q[o.v + 1]), () => { answers.push(o.v); interviewView(); }); b.dataset.a = o.v; b.style.textAlign = "left"; box.append(b); }
      parts.push(box); frame(parts);
    }
    function shiftView() {
      const { t, set, opts } = today();
      const parts = [title(), el("p", "sub", L(`출근 ${S.shifts + 1}/4, 팀 신뢰 ${S.trust}`, `Shift ${S.shifts + 1}/4, team trust ${S.trust}`)), el("h3", null, `${t.ic} ${P(t.n)}`), el("p", null, P(set[0]))], box = col();
      for (const o of opts) { const b = btn(P(set[o]), () => { const r = shift(o); if (!r) return; frame([title(), r.ok ? say(P(set[4]), "intern-shift") : say(L("팀장: \"음, 다음엔 조금 다르게 봐요.\" 그래도 오늘 일은 끝.", "Lead: \"Hm, look at it differently next time.\" The day's done anyway."), "intern-shift"), el("p", "sub", L(`일당 ${r.pay.toLocaleString()}원${r.n >= 4 ? ". 다음 평일은 데모데이!" : ""}`, `Pay ${r.pay.toLocaleString()} won${r.n >= 4 ? ". Next weekday is demo day!" : ""}`))]); }); b.dataset.o = o; b.style.textAlign = "left"; box.append(b); }
      parts.push(box); frame(parts);
    }
    function demoView() {
      const parts = [title(), el("h3", null, L("🎤 데모데이", "🎤 Demo day")), el("p", null, L("투자자 여섯 명, 아파트 관리소장 둘. 발표 순서를 정하세요.", "Six investors, two apartment managers. Pick your pitch order."))], box = col();
      for (const o of shuffled([0, 1, 2], "dm" + d())) { const b = btn(ORDERS[o.v].map(k => P(PITCH[k]).split(":")[0]).join(" → "), () => { const r = demo(o.v); if (!r) return; frame([title(), r.ok ? say(L("팀장: \"다음 여름에도 와요. 자리 비워 둘게요.\" 목에 사원증을 걸어 준다.", "Lead: \"Come back next summer. We'll keep a seat.\" A lanyard goes around your neck."), "intern-demo") : say(r.right ? L("발표는 매끄러웠다. 팀장: \"팀이랑 조금 더 친해졌으면 좋았을 텐데.\"", "The pitch went smoothly. Lead: \"Wish you'd gotten a bit closer with the team.\"") : L("시연부터 하니 다들 뭘 푸는 건지 몰라 했다. 그래도 박수는 나왔다.", "Opening with the demo left people unsure what it solved. Still got applause."), "intern-demo")]); }); b.dataset.order = o.v; b.style.textAlign = "left"; box.append(b); }
      parts.push(box); frame(parts);
    }
    function open() {
      const parts = [title()];
      if (S.stage === 4) { parts.push(el("p", null, S.offer ? L(`인턴 끝. 번 돈 ${S.earned.toLocaleString()}원, 다음 여름 자리 예약.`, `Internship done. Earned ${S.earned.toLocaleString()} won, seat saved for next summer.`) : L(`인턴 끝. 번 돈 ${S.earned.toLocaleString()}원.`, `Internship done. Earned ${S.earned.toLocaleString()} won.`))); return frame(parts); }
      if (!near()) { parts.push(el("p", null, L(`${pname()} 동네 지식산업센터에 있어요. 버스로 가요.`, `It's in a business center in ${pname()}. Take a bus.`))); return frame(parts); }
      if (!openNow()) { parts.push(el("p", null, L("평일 10시부터 17시까지 문을 열어요.", "Open weekdays, 10:00 to 17:00."))); return frame(parts); }
      if (S.stage === 0) { if (d() < S.retry) { parts.push(el("p", null, L(`다시 지원은 ${S.retry - d()}일 뒤에.`, `You can reapply in ${S.retry - d()} days.`))); return frame(parts); } return applyView(); }
      if (S.stage === 1) { if (!ANY && d() <= S.applied) { parts.push(el("p", null, L("면접은 내일 이후 평일에요.", "The interview is any weekday from tomorrow."))); return frame(parts); } answers = []; return interviewView(); }
      if (!ANY && S.last === d()) { parts.push(el("p", null, L("오늘 일은 끝났어요. 다음 평일에 봐요.", "Today's work is done. See you next weekday."))); return frame(parts); }
      return S.stage === 2 ? shiftView() : demoView();
    }
    (K.goalHooks = K.goalHooks || []).push(() => S.stage >= 1 && S.stage <= 3 ? { ic: "🤖", color: "#2e86c1", t: L("로봇 회사 인턴", "Robotics internship"), m: S.stage === 1 ? L("면접", "Interview") : S.stage === 2 ? L(`출근 ${S.shifts}/4`, `Shifts ${S.shifts}/4`) : L("데모데이", "Demo day"), go: () => open() } : null);
    K.intern = { open, apply, interview, shift, demo, get state() { return S; } };
  });
})();
