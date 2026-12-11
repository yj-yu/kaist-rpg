/* campus-role.js: 역할 고르기와 역할별 이야기 퀘스트. HANDOFF "다음 할 일 4", 관악 RPG의 rpg-story(역할별 연속 퀘스트)를 KRPG API로 다시 만든 것.
   - 역할 넷: 학부생, 대학원생, 교직원, 방문객. 내 생활 판의 "내 역할"에서 고르고 언제든 바꿀 수 있다(역할마다 진행은 따로 남는다).
   - 역할마다 다섯 걸음짜리 장이 둘(1장, 2장). 걸음마다 정해진 건물에 가서 E로 살펴보면(visit 이벤트) 다음 걸음. 걸음 XP, 끝나면 큰 XP와 칭호.
   - 인물은 모두 지어낸 사람이고 교수 실명은 쓰지 않는다.
   저장 localStorage "kaist.role.v1" {role, step:{역할:n}, done:{역할:1}, asked}
   API: KRPG.role = { get id(), set(id), open(), step(), stories }  끄기: ?role=0 */
(function () {
  "use strict";
  if (/[?&]role=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.role.v1", STEP_XP = 30, END_XP = 150;
  const ROLES = [
    { id: "ug", ch2: { t: ["두 번째 학기, 전공 고르기", "Second semester: choosing a major"], title: ["전공 선택 완료", "Major Declared"], steps: [
        ["E2", ["산업경영학동 전공 설명회. 선배들이 저마다 자기 학과가 제일 자유롭다고 한다. 모두가 진심이다.", "Major info session at the Business building. Every senior says their department is the most flexible. They all mean it."]],
        ["N7", ["기계공학동 실험 수업 체험. 직접 만든 부품이 한 번에 맞물렸다. 다들 박수를 쳤다.", "Hands-on lab at Mechanical Engineering. Your part fit on the first try. Everyone clapped."]],
        ["E3", ["정보전자공학동에서 첫 코딩 과제 밤샘. 세미콜론 하나 찾는 데 두 시간.", "First all-nighter coding at the EE building. Two hours to find one semicolon."]],
        ["W1", ["응용공학동 팀 프로젝트 회의. 역할은 금방 나눴는데 회의 시간 잡는 데 일주일 걸렸다.", "Team project meeting at Applied Engineering. Splitting roles took minutes; finding a meeting time took a week."]],
        ["E14", ["본관에 전공 신청서 제출. 서명하고 나니 갑자기 어른이 된 기분이다.", "Turn in your major declaration at the Main Building. After signing, you suddenly feel grown up."]]
      ] }, ic: "🎒", n: ["학부생", "Undergrad"], t: ["새내기의 첫 학기", "A freshman's first semester"], title: ["첫 학기 생존자", "First Semester Survivor"],
      steps: [
        ["E11", ["창의학습관에서 새내기 상담. 선배가 시간표를 보더니 '아침 9시 수업이 세 개? 용감하네'라고 한다.", "Freshman advising at the Creative Learning Building. A senior sees your timetable: 'Three 9 a.m. classes? Brave.'"]],
        ["N11", ["학생식당에서 첫 점심. 식판을 들고 앉을 자리를 찾는 일이 수업보다 어렵다.", "First lunch at the cafeteria. Finding a seat with a full tray is harder than class."]],
        ["E9", ["학술문화관에서 첫 과제. 자리는 찾았는데 와이파이 이름이 너무 많다.", "First assignment at the library. Found a seat, but there are so many Wi-Fi networks."]],
        ["N13-1", ["장영신 학생회관에서 동아리 가입. 세 곳에 이름을 적었다. 시간은 어디서 나지?", "Joined clubs at the Student Center. Signed up for three. Where will the time come from?"]],
        ["E15", ["대강당 학기말 공연. 한 학기를 버텼다는 게 실감 난다. 박수는 나 자신에게도.", "End-of-term show at the Auditorium. You made it through. Some of that applause is for you."]]
      ] },
    { id: "grad", ch2: { t: ["졸업 심사 준비", "Getting ready for the thesis defense"], title: ["심사 통과", "Defense Passed"], steps: [
        ["N1", ["IT융합 빌딩에서 실험 코드 정리. 1년 전의 내가 쓴 주석이 '나중에 고침'뿐이다.", "Cleaning up experiment code at the IT Convergence Building. Your comments from last year all say 'fix later.'"]],
        ["E9", ["학술문화관에서 학위 논문 서식 맞추기. 여백 2mm 때문에 한나절이 갔다.", "Formatting the thesis at the library. Half a day lost to a 2 mm margin."]],
        ["E3", ["정보전자공학동 예비 심사. 심사위원이 '흥미롭네요'라고 했다. 좋은 뜻인지 고민 중이다.", "Pre-defense at the EE building. A committee member said 'interesting.' You're still decoding it."]],
        ["N13", ["태울관에서 친구들 앞 발표 연습. 질문이 심사보다 날카로웠다. 고맙다, 친구들.", "Practice talk for friends at Taeul Hall. Their questions were sharper than the committee's. Thanks, friends."]],
        ["E14", ["본관에 최종 논문 제출. 파일 이름이 '최종_진짜최종_제출용'이다. 그래도 끝났다.", "Submit the final thesis at the Main Building. The file is named 'final_REAL_final_submit'. Still, it's done."]]
      ] }, ic: "🧪", n: ["대학원생", "Grad student"], t: ["논문 한 편의 여정", "The journey of one paper"], title: ["교신 저자 지망생", "Aspiring Corresponding Author"],
      steps: [
        ["N5", ["기초실험연구동에서 첫 실험. 결과가 나왔다. 무엇의 결과인지는 아직 모른다.", "First experiment at the Basic Research Lab. You got a result. Of what, you're not sure yet."]],
        ["W8-1", ["중앙분석센터에 시료를 맡긴다. 대기 순번 14번. 기다리는 것도 연구다.", "Drop samples at the Central Analysis Center. You're number 14. Waiting is research too."]],
        ["E9", ["학술문화관에서 선행 연구 찾기. 내 아이디어를 10년 전에 누가 했다. 하지만 조금 다르다. 다행이다.", "Literature search at the library. Someone did your idea ten years ago. But a bit differently. Phew."]],
        ["E3", ["정보전자공학동 세미나실에서 연구실 회의. 지도교수님이 '좋은데, 하나만 더'라고 하신다. 하나가 아니었다.", "Lab meeting at the EE building. Your advisor says 'Good, just one more thing.' It was not one thing."]],
        ["E15", ["대강당에서 학회 발표 리허설. 질문을 받고 대답했다. 아마 맞는 대답이었다.", "Conference rehearsal at the Auditorium. You took a question and answered. Probably correctly."]]
      ] },
    { id: "staff", ch2: { t: ["입학 시즌", "Admissions season"], title: ["입학식 지휘자", "Entrance Ceremony Conductor"], steps: [
        ["E14", ["본관에서 입학식 준비 회의. 의자 수를 세 번 셌는데 세 번 다 달랐다.", "Entrance ceremony meeting at the Main Building. You counted the chairs three times and got three numbers."]],
        ["W8", ["교육지원동에서 새내기 안내 책자 받기. 상자가 생각보다 무겁다.", "Pick up freshman guidebooks at the Education Support Building. The boxes are heavier than expected."]],
        ["N12-1", ["생활지원관에서 기숙사 배정표 확인. 이름 하나하나가 이번 학기의 이야기가 될 것이다.", "Check dorm assignments at the Student Living Support Center. Every name will become a story this term."]],
        ["E15", ["대강당 리허설. 마이크가 한 번에 켜졌다. 올해는 운이 좋다.", "Auditorium rehearsal. The mic worked on the first try. Lucky year."]],
        ["E1", ["정문 안내 부스 세우기. 첫 새내기가 길을 묻는다. 모든 게 시작된다.", "Set up the info booth at the main gate. The first freshman asks for directions. It all begins."]]
      ] }, ic: "🗂️", n: ["교직원", "Staff"], t: ["행정실의 하루", "A day in the admin office"], title: ["결재의 달인", "Master of Approvals"],
      steps: [
        ["E14", ["본관에서 아침 결재. 서류 더미가 어제보다 조금 낮아 보인다. 착각이다.", "Morning approvals at the Main Building. The paper stack looks lower than yesterday. It isn't."]],
        ["N2", ["행정분관에 공문 전달. 복도에서 '이거 어디로 보내요?'라는 질문을 다섯 번 받았다.", "Deliver memos to the Admin Annex. Five people ask 'Where does this go?' in the hallway."]],
        ["E5", ["교직원회관에서 점심. 동료들과 학기 일정 이야기를 하다 보니 밥이 식었다.", "Lunch at the Faculty Club. Talking semester schedules with colleagues, the food went cold."]],
        ["W2-1", ["인터내셔널센터에서 유학생 서류 확인. 다섯 나라 말로 '감사합니다'를 들었다.", "Checking international student papers. You heard 'thank you' in five languages."]],
        ["E14", ["본관으로 돌아와 하루 보고. 내일 서류가 벌써 와 있다. 그래도 오늘은 끝.", "Back at the Main Building to wrap up. Tomorrow's papers already arrived. Still, today is done."]]
      ] },
    { id: "visitor", ch2: { t: ["북쪽 캠퍼스 산책", "A walk around the north campus"], title: ["캠퍼스 산책 고수", "Campus Walk Master"], steps: [
        ["N13", ["태울관 앞 광장. 학생들이 게시판 포스터를 보며 웃고 있다.", "The plaza outside Taeul Hall. Students laugh at the posters on the board."]],
        ["N14", ["사랑관 둘레 기숙사촌. 창문마다 빨래와 화분이 걸려 있다.", "The dorm cluster around Sarang Hall. Laundry and plants in every window."]],
        ["N25", ["산업디자인학과동. 유리창 너머로 이상하고 멋진 시제품들이 보인다.", "The Industrial Design building. Strange, wonderful prototypes behind the glass."]],
        ["N22", ["동문창업관. 졸업생 회사들의 간판이 작지만 반짝인다.", "The Startup Village. Alumni company signs, small but shining."]],
        ["N0", ["동문으로 나가며 마지막 사진 한 장. 다음엔 친구를 데려와야겠다.", "One last photo on the way out the east gate. Next time, bring friends."]]
      ] }, ic: "📷", n: ["방문객", "Visitor"], t: ["대덕 캠퍼스 한 바퀴", "A lap of the Daedeok campus"], title: ["명예 KAIST 투어 가이드", "Honorary KAIST Tour Guide"],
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
  // 장(chapter): 1장은 t/title/steps, 2장은 ch2. 진행 번호는 장을 이어서 센다(0~9).
  for (const r of ROLES) { r.chapters = [{ t: r.t, title: r.title, steps: r.steps }, r.ch2].filter(Boolean); r.all = r.chapters.flatMap(c => c.steps); }
  const chapterAt = (r, k) => { let n = 0; for (let i = 0; i < r.chapters.length; i++) { n += r.chapters[i].steps.length; if (k < n) return i; } return r.chapters.length - 1; };
  const chapterStart = (r, i) => r.chapters.slice(0, i).reduce((a, c) => a + c.steps.length, 0);
  if (!ROLES.some(r => r.id === S.role)) S.role = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };

  K.onBuilt(function () {
    const byCode = new Map();
    for (const B of K.buildings) if (B.b.in && B.b.d && !byCode.has(B.b.d)) byCode.set(B.b.d, B);
    const bname = c => { const B = byCode.get(c); return B ? (I18N.lang === "en" && B.b.en) || B.b.n : c; };
    const role = () => ROLES.find(r => r.id === S.role) || null;
    const stepOf = r => Math.min(S.step[r.id] | 0, r.all.length);
    // 1장만 있던 때 끝낸 저장은 2장으로 이어 간다
    for (const r of ROLES) if (S.done[r.id] && stepOf(r) < r.all.length) delete S.done[r.id];
    let rolePin = null;
    const ownsPin = () => rolePin !== null && K.wayfinding?.manual === rolePin;
    function releasePin() {
      if (ownsPin()) K.wayfinding.clear();
      rolePin = null;
    }
    function guide(r) {
      const code = r.all[stepOf(r)]?.[0], B = byCode.get(code), nav = K.wayfinding;
      if (!B || !nav || S.done[r.id]) return;
      const pin = nav.destination(B, B.c, code + " " + bname(code) + " / " + P(r.n));
      if (!pin) return;
      nav.pin(pin, { resumeStory: false });
      rolePin = pin;
    }
    function choose(id, fromPicker) {
      const r = ROLES.find(role => role.id === id);
      if (!r) return;
      if (r.id !== S.role || fromPicker) releasePin();
      S.role = r.id;
      S.asked = true;
      save();
      if (fromPicker) {
        K.emit("roleChange", { role: r.id });
        if (!K.wayfinding?.manual) guide(r);
      }
      render();
    }

    K.on("visit", e => {
      const r = role(); if (!r || S.done[r.id] || !e?.B) return;
      const k = stepOf(r), st = r.all[k]; if (!st || e.B.b.d !== st[0]) return;
      const ci = chapterAt(r, k), ch = r.chapters[ci], chEnd = k + 1 === chapterStart(r, ci) + ch.steps.length;
      S.step[r.id] = k + 1; save();
      K.rpg.addXP(STEP_XP, P(ch.t));
      if (chEnd) { K.rpg.addXP(END_XP, P(ch.t)); K.emit("roleChapterDone", { role: r.id, chapter: ci + 1 }); }
      if (k + 1 >= r.all.length) {
        S.done[r.id] = 1; save();
        K.toast?.(r.ic + " " + P(st[1]) + "\n🏅 " + L("칭호: ", "Title: ") + P(ch.title), true);
        releasePin();
        K.emit("roleStoryDone", { role: r.id });
      } else {
        const nx = r.all[k + 1][0];
        K.toast?.(r.ic + " " + P(st[1]) + (chEnd ? "\n🏅 " + L("칭호: ", "Title: ") + P(ch.title) + "\n📖 " + L("새 장: ", "New chapter: ") + P(r.chapters[ci + 1].t) : "") + "\n➡️ " + L("다음: ", "Next: ") + bname(nx), true);
        if (ownsPin()) guide(r);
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
      const sub = el("p", "sub", L("역할마다 다섯 걸음짜리 이야기가 두 장 있어요. 언제든 바꿀 수 있고 진행은 남아요.", "Each role has two five-step chapters. Switch anytime; progress is kept."));
      const grid = el("div", "roles");
      for (const r of ROLES) {
        const b = btn("", () => choose(r.id, true));
        if (r.id === S.role) b.className = "on";
        b.append(el("strong", null, r.ic + " " + P(r.n)), el("small", null, P(r.t) + "  " + (S.done[r.id] ? "✅" : stepOf(r) + "/" + r.all.length)));
        grid.append(b);
      }
      dialog.append(h, sub, grid);
      const r = role();
      if (r) {
        const k = stepOf(r), ci = S.done[r.id] ? r.chapters.length - 1 : chapterAt(r, k), ch = r.chapters[ci], base = chapterStart(r, ci), ol = el("ol");
        const got = r.chapters.filter((c, i) => k >= chapterStart(r, i) + c.steps.length);
        ch.steps.forEach((st, j) => { const i = base + j;
          const li = el("li", i < k ? "done" : i === k ? "now" : null);
          li.textContent = i < k ? P(st[1]) : i === k ? L(`${bname(st[0])}에 가서 E로 살펴보기`, `Go to ${bname(st[0])} and press E`) : "❔ " + bname(st[0]);
          ol.append(li);
        });
        dialog.append(el("h3", null, r.ic + " " + L(`${ci + 1}장 `, `Ch. ${ci + 1}: `) + P(ch.t)), ol);
        if (got.length) dialog.append(el("p", "sub", "🏅 " + L("칭호: ", "Titles: ") + got.map(c => P(c.title)).join(", ")));
      }
      const row = el("div", "row");
      if (r && !S.done[r.id]) row.append(btn("🧭 " + L("다음 장소 안내", "Guide to next"), () => { guide(r); dialog.close(); }));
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
    // 처음 알림은 첫걸음(campus-firststeps.js)이 맡는다. 시작할 때 알림이 겹치지 않게.
    K.role = { target: () => { const r = role(); if (!r || S.done[r.id]) return null; const B = byCode.get(r.all[stepOf(r)]?.[0]); return B && { x: B.c[0], z: B.c[1], ic: r.ic }; }, get id() { return S.role; }, set: id => choose(id, false), open, step: () => { const r = role(); return r ? stepOf(r) : null; }, stories: ROLES.map(r => ({ id: r.id, sites: r.all.map(s => s[0]) })), get state() { return S; } };
  });
})();
