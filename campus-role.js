/* campus-role.js: 역할 고르기와 역할별 이야기 퀘스트. HANDOFF "다음 할 일 4", 관악 RPG의 rpg-story(역할별 연속 퀘스트)를 KRPG API로 다시 만든 것.
   - 역할 넷: 학부생, 대학원생, 교직원, 방문객. 내 생활 판의 "내 역할"에서 고르고 언제든 바꿀 수 있다(역할마다 진행은 따로 남는다).
   - 역할마다 다섯 걸음 이야기. 걸음마다 정해진 건물에 가서 E로 살펴보면(visit 이벤트) 다음 걸음. 걸음 XP, 끝나면 큰 XP와 칭호.
   - 인물은 모두 지어낸 사람이고 교수 실명은 쓰지 않는다.
   저장 localStorage "kaist.role.v1" {role, step:{역할:n}, done:{역할:1}, asked}
   API: KRPG.role = { get id(), set(id), open(), step(), stories }  끄기: ?role=0 */
(function () {
  "use strict";
  if (/[?&]role=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.role.v1", STEP_XP = 30, END_XP = 150;
  const ROLES = [
    { id: "ug", ic: "🎒", n: ["학부생", "Undergrad"], t: ["새내기의 첫 학기", "A freshman's first semester"], title: ["첫 학기 생존자", "First Semester Survivor"],
      steps: [
        ["E11", ["창의학습관에서 새내기 상담. 선배가 시간표를 보더니 '아침 9시 수업이 세 개? 용감하네'라고 한다.", "Freshman advising at the Creative Learning Building. A senior sees your timetable: 'Three 9 a.m. classes? Brave.'"]],
        ["N11", ["학생식당에서 첫 점심. 식판을 들고 앉을 자리를 찾는 일이 수업보다 어렵다.", "First lunch at the cafeteria. Finding a seat with a full tray is harder than class."]],
        ["E9", ["학술문화관에서 첫 과제. 자리는 찾았는데 와이파이 이름이 너무 많다.", "First assignment at the library. Found a seat, but there are so many Wi-Fi networks."]],
        ["N13-1", ["장영신 학생회관에서 동아리 가입. 세 곳에 이름을 적었다. 시간은 어디서 나지?", "Joined clubs at the Student Center. Signed up for three. Where will the time come from?"]],
        ["E15", ["대강당 학기말 공연. 한 학기를 버텼다는 게 실감 난다. 박수는 나 자신에게도.", "End-of-term show at the Auditorium. You made it through. Some of that applause is for you."]]
      ] },
    { id: "grad", ic: "🧪", n: ["대학원생", "Grad student"], t: ["논문 한 편의 여정", "The journey of one paper"], title: ["교신 저자 지망생", "Aspiring Corresponding Author"],
      steps: [
        ["N5", ["기초실험연구동에서 첫 실험. 결과가 나왔다. 무엇의 결과인지는 아직 모른다.", "First experiment at the Basic Research Lab. You got a result. Of what, you're not sure yet."]],
        ["W8-1", ["중앙분석센터에 시료를 맡긴다. 대기 순번 14번. 기다리는 것도 연구다.", "Drop samples at the Central Analysis Center. You're number 14. Waiting is research too."]],
        ["E9", ["학술문화관에서 선행 연구 찾기. 내 아이디어를 10년 전에 누가 했다. 하지만 조금 다르다. 다행이다.", "Literature search at the library. Someone did your idea ten years ago. But a bit differently. Phew."]],
        ["E3", ["정보전자공학동 세미나실에서 연구실 회의. 지도교수님이 '좋은데, 하나만 더'라고 하신다. 하나가 아니었다.", "Lab meeting at the EE building. Your advisor says 'Good, just one more thing.' It was not one thing."]],
        ["E15", ["대강당에서 학회 발표 리허설. 질문을 받고 대답했다. 아마 맞는 대답이었다.", "Conference rehearsal at the Auditorium. You took a question and answered. Probably correctly."]]
      ] },
    { id: "staff", ic: "🗂️", n: ["교직원", "Staff"], t: ["행정실의 하루", "A day in the admin office"], title: ["결재의 달인", "Master of Approvals"],
      steps: [
        ["E14", ["본관에서 아침 결재. 서류 더미가 어제보다 조금 낮아 보인다. 착각이다.", "Morning approvals at the Main Building. The paper stack looks lower than yesterday. It isn't."]],
        ["N2", ["행정분관에 공문 전달. 복도에서 '이거 어디로 보내요?'라는 질문을 다섯 번 받았다.", "Deliver memos to the Admin Annex. Five people ask 'Where does this go?' in the hallway."]],
        ["E5", ["교직원회관에서 점심. 동료들과 학기 일정 이야기를 하다 보니 밥이 식었다.", "Lunch at the Faculty Club. Talking semester schedules with colleagues, the food went cold."]],
        ["W2-1", ["인터내셔널센터에서 유학생 서류 확인. 다섯 나라 말로 '감사합니다'를 들었다.", "Checking international student papers. You heard 'thank you' in five languages."]],
        ["E14", ["본관으로 돌아와 하루 보고. 내일 서류가 벌써 와 있다. 그래도 오늘은 끝.", "Back at the Main Building to wrap up. Tomorrow's papers already arrived. Still, today is done."]]
      ] },
    { id: "visitor", ic: "📷", n: ["방문객", "Visitor"], t: ["대덕 캠퍼스 한 바퀴", "A lap of the Daedeok campus"], title: ["명예 KAIST 투어 가이드", "Honorary KAIST Tour Guide"],
      steps: [
        ["E1", ["정문에서 출발. 캠퍼스 지도를 펼치니 건물 번호가 알파벳과 숫자 투성이다.", "Start at the main gate. The campus map is all letters and numbers."]],
        ["E14", ["본관 앞에서 기념사진. 1971년 서울에서 시작한 학교가 대전으로 옮겨 온 이야기를 읽는다.", "Photo outside the Main Building. Read how the school started in Seoul in 1971 and moved to Daejeon."]],
        ["E11", ["창의학습관 옆 오리연못. 거위가 길을 막는다. 사진은 찍되 길은 양보한다.", "The duck pond by the Creative Learning Building. A goose blocks the path. Take the photo, yield the way."]],
        ["E13", ["인공위성연구센터 앞. 우리나라 첫 인공위성이 여기서 만들어졌다는 안내를 본다.", "Outside the Satellite Technology Research Center, where Korea's first satellite was built."]],
        ["N3", ["스포츠 컴플렉스에서 쉬어 가기. 학생들이 운동하는 모습에 괜히 나도 스트레칭을 한다.", "Rest at the Sports Complex. Watching students work out, you stretch too."]]
      ] }
  ];
  const rec = v => v !== null && typeof v === "object" && !Array.isArray(v);
  let S = { role: null, step: {}, done: {}, asked: false };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (rec(s)) S = { ...S, ...s, step: rec(s.step) ? s.step : {}, done: rec(s.done) ? s.done : {} }; } catch (_) {}
  if (!ROLES.some(r => r.id === S.role)) S.role = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };

  K.onBuilt(function () {
    const byCode = new Map();
    for (const B of K.buildings) if (B.b.in && B.b.d && !byCode.has(B.b.d)) byCode.set(B.b.d, B);
    const bname = c => { const B = byCode.get(c); return B ? (I18N.lang === "en" && B.b.en) || B.b.n : c; };
    const role = () => ROLES.find(r => r.id === S.role) || null;
    const stepOf = r => Math.min(S.step[r.id] | 0, r.steps.length);
    const guide = code => { const B = byCode.get(code); if (B && K.gwanakUI?.guideToStop) K.gwanakUI.guideToStop({ x: B.c[0], z: B.c[1], name: B.b.n, en: B.b.en || B.b.n }); };

    K.on("visit", e => {
      const r = role(); if (!r || S.done[r.id] || !e?.B) return;
      const k = stepOf(r), st = r.steps[k]; if (!st || e.B.b.d !== st[0]) return;
      S.step[r.id] = k + 1; save();
      K.rpg.addXP(STEP_XP, P(r.t));
      if (k + 1 >= r.steps.length) {
        S.done[r.id] = 1; save();
        K.rpg.addXP(END_XP, P(r.t));
        K.toast?.(r.ic + " " + P(st[1]) + "\n🏅 " + L("칭호: ", "Title: ") + P(r.title), true);
        K.emit("roleStoryDone", { role: r.id });
      } else {
        K.toast?.(r.ic + " " + P(st[1]) + "\n➡️ " + L("다음: ", "Next: ") + bname(r.steps[k + 1][0]), true);
        guide(r.steps[k + 1][0]);
      }
      K.emit("roleStory", { role: r.id, step: k + 1 }); render();
    });

    let dialog = null;
    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#role-pick .roles{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}#role-pick .roles button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:10px}" +
      "#role-pick .roles button.on{outline:2px solid #f3c04f}#role-pick .roles small{color:#9fb3c8}#role-pick ol{padding-left:20px;margin:8px 0}#role-pick li{margin:0 0 6px;line-height:1.5}#role-pick li.done{color:#8fd19e}#role-pick li.now{color:#f3c04f;font-weight:600}#role-pick .sub{color:#9fb3c8;font-size:13px;margin:4px 0}";
    document.head.append(css);
    function render() {
      if (!dialog || !dialog.open) return;
      dialog.replaceChildren();
      const h = el("h2", null, "🎭 " + L("내 역할", "My role")); h.id = "role-title";
      const sub = el("p", "sub", L("역할마다 다섯 걸음짜리 이야기가 있어요. 언제든 바꿀 수 있고 진행은 남아요.", "Each role has a five-step story. Switch anytime; progress is kept."));
      const grid = el("div", "roles");
      for (const r of ROLES) {
        const b = btn("", () => { S.role = r.id; S.asked = true; save(); K.emit("roleChange", { role: r.id }); const k = stepOf(r); if (r.steps[k]) guide(r.steps[k][0]); render(); });
        if (r.id === S.role) b.className = "on";
        b.append(el("strong", null, r.ic + " " + P(r.n)), el("small", null, P(r.t) + "  " + (S.done[r.id] ? "✅" : stepOf(r) + "/5")));
        grid.append(b);
      }
      dialog.append(h, sub, grid);
      const r = role();
      if (r) {
        const k = stepOf(r), ol = el("ol");
        r.steps.forEach((st, i) => {
          const li = el("li", i < k ? "done" : i === k ? "now" : null);
          li.textContent = i < k ? P(st[1]) : i === k ? L(`${bname(st[0])}에 가서 E로 살펴보기`, `Go to ${bname(st[0])} and press E`) : "❔ " + bname(st[0]);
          ol.append(li);
        });
        dialog.append(el("h3", null, r.ic + " " + P(r.t)), ol);
        if (S.done[r.id]) dialog.append(el("p", "sub", "🏅 " + L("칭호: ", "Title: ") + P(r.title)));
      }
      const row = el("div", "row");
      if (r && !S.done[r.id]) row.append(btn("🧭 " + L("다음 장소 안내", "Guide to next"), () => { guide(r.steps[stepOf(r)][0]); dialog.close(); }));
      row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.append(row);
    }
    function open() {
      if (!dialog) {
        dialog = el("dialog", "album"); dialog.id = "role-pick"; dialog.setAttribute("aria-labelledby", "role-title");
        dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
        document.body.append(dialog);
      }
      if (!dialog.open) dialog.showModal();
      render();
    }
    if (K.addButton) K.addButton("role", "🎭", L("내 역할", "My role"), open);
    // 처음 하는 사람에게 한 번만 알려 준다(창을 억지로 열지 않음)
    if (!S.asked) setTimeout(() => { if (!S.role) K.toast?.("🎭 " + L("내 생활 메뉴에서 역할을 고르면 역할별 이야기가 시작돼요", "Pick a role in the My life menu to start a role story")); }, 15000);
    K.role = { target: () => { const r = role(); if (!r || S.done[r.id]) return null; const B = byCode.get(r.steps[stepOf(r)]?.[0]); return B && { x: B.c[0], z: B.c[1], ic: r.ic }; }, get id() { return S.role; }, set: id => { if (ROLES.some(r => r.id === id)) { S.role = id; S.asked = true; save(); render(); } }, open, step: () => { const r = role(); return r ? stepOf(r) : null; }, stories: ROLES.map(r => ({ id: r.id, sites: r.steps.map(s => s[0]) })), get state() { return S; } };
  });
})();
