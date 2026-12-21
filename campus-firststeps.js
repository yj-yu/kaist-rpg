/* campus-firststeps.js: 첫걸음 안내. 관악 RPG의 tutorial(짧은 단계형 퀘스트 체인)을 줄여, 이번에 더한 퀘스트, NPC 기능을 차례로 맛보게 한다.
   - 다섯 걸음: 역할 고르기, 지나가는 사람과 이야기, 특수 인물 만나기, 오늘의 챌린지 열어 보기, 보물찾기 첫 쪽지.
   - 두 번째 걸음(첫걸음을 마친 뒤): 강의, 버스킹, 스탬프 랠리, 시트콤, 초성 퀴즈.
   - 세 번째 걸음 "대학 생활"(두 번째 뒤): 문자 답장, 동아리 가입, 시내버스, 기숙사에서 자기, 모의고사.
   - 네 번째 걸음 "캠퍼스의 낮과 밤"(세 번째 뒤): 기숙사 요리, 창가 화분 물 주기, 러닝 코스, 야간 순찰, 친구 고민 상담.
   - 다섯 번째 걸음 "대전 나들이"(네 번째 뒤): 노래방, 빵집, 보문산, 필름 이야기, 버스 기사님.
   - 여섯 번째 걸음 "대전 사람들"(다섯 번째 뒤): 족욕장 오목, 김장 품앗이, 붓글씨, 헌책방, 가방 선물.
   - 걸음은 순서 없이 실제 행동(이벤트)으로 체크한다. 걸음마다 20 XP, 다 하면 100 XP.
   - 내 생활 판의 "첫걸음". 다 끝내거나 "그만 보기"를 누르면 단추를 숨긴다.
   저장 localStorage "kaist.firststeps.v1" {done:{id:1}, finished, hidden, done2, finished2, done3, finished3, done4, finished4, done5, finished5, done6, finished6, done7, finished7}
   API: KRPG.firststeps = { open(), state }  끄기: ?firststeps=0 */
(function () {
  "use strict";
  if (/[?&]firststeps=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.firststeps.v1", XP = 20, END = 100;
  const STEPS = [
    { id: "role", ev: "roleChange", t: ["🎭 내 역할 고르기", "🎭 Pick your role"], how: ["내 생활 판의 '내 역할'에서 고르기", "Open 'My role' in the My life menu"], go: () => K.role?.open() },
    { id: "chat", ev: "pedTalk", t: ["💬 지나가는 사람과 이야기하기", "💬 Chat with a passerby"], how: ["보행자 옆에서 E", "Press E next to a pedestrian"] },
    { id: "special", ev: "specialTalk", t: ["⭐ 특수 인물 만나기", "⭐ Meet a special person"], how: ["미니맵의 ❔ 자리로 가서 E. 수첩에 힌트가 있어요", "Go to a ❔ on the minimap and press E. Hints are in the notebook"], go: () => K.specials?.book() },
    { id: "daily", ev: "firstStepsDaily", t: ["📅 오늘의 챌린지 보기", "📅 Check today's challenges"], how: ["내 생활 판의 '오늘의 챌린지'", "'Daily challenges' in the My life menu"], go: () => K.daily?.open() },
    { id: "hunt", ev: "firstStepsHunt", t: ["🗺️ 보물찾기 첫 쪽지 찾기", "🗺️ Find the first treasure note"], how: ["수수께끼가 가리키는 건물에서 E", "Press E at the building the riddle points to"], go: () => K.cluehunt?.open() }
  ];
  // 세 번째 걸음: 대학 생활(사람, 바깥, 생활)
  const STEPS3 = [
    { id: "text", ev: "textReply", t: ["💌 문자에 답장하기", "💌 Reply to a text"], how: ["만난 인물이 문자를 보내면 휴대폰(I)의 💌 문자", "When someone texts you, open 💌 Texts on your phone (I)"], go: () => K.texts?.open?.() },
    { id: "club", ev: "clubJoin", t: ["🎪 동아리 가입하기", "🎪 Join a club"], how: ["휴대폰(I)의 🎪 동아리", "🎪 Clubs on your phone (I)"], go: () => K.clubs?.open?.() },
    { id: "bus", ev: "busRide", t: ["🚌 시내버스로 대전 동네 가기", "🚌 Ride a city bus into Daejeon"], how: ["정류장에서 E, 또는 휴대폰의 🚌", "Press E at a stop, or 🚌 on your phone"], go: () => K.transit?.open?.() },
    { id: "sleep", ev: "sleep", t: ["🛏️ 기숙사에서 하룻밤 자기", "🛏️ Sleep a night at the dorm"], how: ["기숙사 건물 옆에서 E(룸메이트가 말을 걸어요)", "Press E by a dorm (your roommate will chat)"] },
    { id: "exam", ev: "exam", t: ["📝 모의고사 한 번 보기", "📝 Take a practice test"], how: ["강의 건물 카드의 📝 단추", "The 📝 button on a lecture building card"] }
  ];
  const STEPS4 = [
    { id: "cook", ev: "cook", t: ["🍳 기숙사 주방에서 요리하기", "🍳 Cook in the dorm kitchen"], how: ["기숙사 건물 카드의 🍳 공용 주방", "🍳 Dorm kitchen on a dorm building card"], go: () => K.cooking?.open?.() },
    { id: "pot", ev: "plantWater", t: ["🌱 창가 화분에 물 주기", "🌱 Water a windowsill pot"], how: ["기숙사 건물 카드의 🌱 창가 화분", "🌱 Windowsill pot on a dorm building card"], go: () => K.pot?.open?.() },
    { id: "run", ev: "runDone", t: ["🏃 러닝 코스 한 바퀴", "🏃 Finish a running route"], how: ["스포츠 컴플렉스(N3) 카드의 🏃 러닝 코스", "🏃 Running routes on the sports complex (N3) card"], go: () => K.running?.open?.() },
    { id: "patrol", ev: "patrol", t: ["🔦 야간 순찰 한 번", "🔦 Do a night patrol"], how: ["밤 10시~새벽 1시 정문 경비실(E1) 카드", "The main gate (E1) card, 10 p.m. to 1 a.m."], go: () => K.patrol?.open?.() },
    { id: "advice", ev: "advice", t: ["💭 친구 고민 들어 주기", "💭 Hear out a friend's worry"], how: ["친한 친구(우정 2단계)가 고민을 털어놓으면 목표판에서", "When a close friend (level 2) opens up, from the goals panel"], go: () => K.advice?.open?.() }
  ];
  // 다섯 번째 걸음: 대전 나들이(버스 타고 시내로)
  const STEPS5 = [
    { id: "karaoke", ev: "karaoke", t: ["🎤 유성 코인 노래방 한 곡", "🎤 Sing at Yuseong coin karaoke"], how: ["유성 동네 18시부터, 우정 1단계 친구와", "Yuseong, from 6 p.m., with a level 1 friend"], go: () => K.karaoke?.open?.() },
    { id: "bakery", ev: "bakery", t: ["🥐 은행동 빵집 줄 서기", "🥐 Line up at the Eunhaeng-dong bakery"], how: ["은행동 동네 8~20시 달빛제과", "Dalbit Bakery in Eunhaeng-dong, 8 a.m. to 8 p.m."], go: () => K.bakery?.open?.() },
    { id: "hike", ev: "hike", t: ["⛰️ 보문산 오르기", "⛰️ Climb Bomunsan"], how: ["중구 남쪽 동네에서 7~15시 출발", "Start from south Jung-gu, 7 a.m. to 3 p.m."], go: () => K.hike?.open?.() },
    { id: "film", ev: "filmStep", t: ["🎞️ 옛 필름 이야기 시작하기", "🎞️ Start the old film story"], how: ["레벨 2부터 도룡 동네 낮에 벤치의 할머니", "From level 2, the grandma on a bench in Doryong by day"], go: () => K.film?.open?.() },
    { id: "driver", ev: "busDriver", t: ["🚌 단골 기사님과 이야기 한 장", "🚌 One chapter with the bus driver"], how: ["시내버스를 두 번 타면", "Ride city buses twice"], go: () => K.transit?.open?.() }
  ];
  // 여섯 번째 걸음: 대전 사람들(동네 어른들, 친구에게 주기)
  const STEPS6 = [
    { id: "omok", ev: "omok", t: ["⚫ 족욕장 할아버지와 오목 한 판", "⚫ Play omok at the foot bath"], how: ["유성 동네 족욕장, 하루 세 판", "The Yuseong foot bath, three games a day"], go: () => K.omok?.open?.() },
    { id: "kimjang", ev: "kimjang", t: ["🥬 노은 김장 품앗이 돕기", "🥬 Help with kimchi in Noeun"], how: ["주말 9~16시 노은 시장", "Noeun market, weekends 9 a.m. to 4 p.m."], go: () => K.kimjang?.open?.() },
    { id: "brush", ev: "brush", t: ["🖌️ 송촌 붓글씨 한 장", "🖌️ Write one sheet of calligraphy"], how: ["주말 10~16시 송촌 서예 교실", "Songchon class, weekends 10 a.m. to 4 p.m."], go: () => K.brush?.open?.() },
    { id: "bookshop", ev: "bookshopStep", t: ["📚 은행동 헌책방 돕기", "📚 Help the Eunhaeng-dong bookshop"], how: ["시민 잔치 이야기 중 하나, 은행동 동네", "One of the citizen stories, in Eunhaeng-dong"], go: () => K.bookshop?.open?.() },
    { id: "gift", ev: "bagGift", t: ["🎁 가방 물건 친구에게 주기", "🎁 Give a bag item to a friend"], how: ["가방(B)에서 물건 옆 🎁", "Tap 🎁 beside an item in your bag (B)"], go: () => K.bag?.open?.() }
  ];
  // 일곱 번째 걸음: 대전 취미
  const STEPS7 = [
    { id: "taste", ev: "taste", t: ["🍲 대전의 맛 도장 하나", "🍲 Get one Daejeon taste stamp"], how: ["칼국수는 중앙시장, 두루치기는 은행동 등 그 동네 11~21시", "Kalguksu at Jungang market, duruchigi in Eunhaeng-dong and more, 11:00-21:00"], go: () => K.tastes?.open?.() },
    { id: "barefoot", ev: "barefoot", t: ["🦶 계족산 황톳길 맨발 걷기", "🦶 Walk the clay trail barefoot"], how: ["송촌 동네 9~17시, 비 오면 쉼", "Songchon, 9:00-17:00, not in rain"], go: () => K.barefoot?.open?.() },
    { id: "movie", ev: "movie", t: ["🎬 영화 한 편 보기", "🎬 See a movie"], how: ["둔산이나 유성 영화관 10~24시", "Dunsan or Yuseong cinema, 10:00-24:00"], go: () => K.movie?.open?.() },
    { id: "observatory", ev: "observatory", t: ["🔭 천문대에서 망원경 보기", "🔭 Look through the observatory telescope"], how: ["신성동 시민천문대, 화~일 19~22시 맑은 밤", "Sinseong citizen observatory, Tue-Sun 19:00-22:00, clear nights"], go: () => K.observatory?.open?.() },
    { id: "pottery", ev: "pottery", t: ["🏺 도자기 공방에서 하나 빚기", "🏺 Throw a piece at the pottery studio"], how: ["가양동 공방 10~19시", "Gayang studio, 10:00-19:00"], go: () => K.pottery?.open?.() }
  ];
  // 두 번째 걸음: 첫걸음을 마친 뒤 새 놀거리 다섯
  const STEPS2 = [
    { id: "lecture", ev: "lecture", t: ["🎓 강의 하나 듣기", "🎓 Attend a lecture"], how: ["과목 건물(E6-1, E3, N4 등) 카드의 🎓 단추", "The 🎓 button on a course building's card (E6-1, E3, N4...)"], go: () => K.lectures?.note() },
    { id: "busk", ev: "busk", t: ["🎸 버스킹 한 번", "🎸 Busk once"], how: ["놀거리의 버스킹, 명당에서 곡 고르기", "Busking in Play, then pick a song at a spot"], go: () => K.busker?.open() },
    { id: "rally", ev: "rallyStamp", t: ["🏁 스탬프 랠리 도장 하나", "🏁 Get a stamp rally stamp"], how: ["놀거리의 스탬프 랠리에서 코스 출발", "Start a course in Play > Stamp rally"], go: () => K.rally?.open() },
    { id: "sitcom", ev: "sitcomEnd", t: ["🎬 시트콤 한 편 보기", "🎬 Watch a sitcom scene"], how: ["밖을 걷다 '시끌시끌하다'가 뜨면 E", "Press E when 'something's going on' appears while walking"], go: () => K.sitcom?.open() },
    { id: "chosung", ev: "chosung", t: ["🔤 초성 퀴즈 한 판", "🔤 Play a name quiz"], how: ["놀거리의 초성 퀴즈", "Name quiz in Play"], go: () => K.chosung?.open() }
  ];
  const rec = v => v !== null && typeof v === "object" && !Array.isArray(v);
  let S = { done: {}, finished: false, hidden: false, done2: {}, finished2: false, done3: {}, finished3: false, done4: {}, finished4: false, done5: {}, finished5: false, done6: {}, finished6: false, done7: {}, finished7: false };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (rec(s)) S = { ...S, ...s, done: rec(s.done) ? s.done : {}, done2: rec(s.done2) ? s.done2 : {}, done3: rec(s.done3) ? s.done3 : {}, done4: rec(s.done4) ? s.done4 : {}, done5: rec(s.done5) ? s.done5 : {}, done6: rec(s.done6) ? s.done6 : {}, done7: rec(s.done7) ? s.done7 : {} }; } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };

  K.onBuilt(function () {
    let dialog = null;
    function mark(id) {
      if (S.done[id] || S.finished) return;
      S.done[id] = 1; save();
      const st = STEPS.find(s => s.id === id);
      K.rpg.addXP(XP, L("첫걸음", "First steps"));
      const n = STEPS.filter(s => S.done[s.id]).length;
      if (n >= STEPS.length) {
        S.finished = true; save(); K.rpg.addXP(END, L("첫걸음 완료", "First steps complete"));
        K.toast?.("🎓 " + L("첫걸음을 다 마쳤어요! 내 생활의 👣에서 두 번째 걸음이 열렸어요.", "First steps done! Second steps are open under 👣 in My life."), true);
      } else K.toast?.("✅ " + P(st.t) + L(`  (첫걸음 ${n}/${STEPS.length})`, `  (first steps ${n}/${STEPS.length})`));
      render();
    }
    for (const s of STEPS) K.on(s.ev, () => mark(s.id));
    function mark2(id) {
      if (!S.finished || S.done2[id] || S.finished2) return;
      S.done2[id] = 1; save();
      const st = STEPS2.find(s => s.id === id);
      K.rpg.addXP(XP, L("두 번째 걸음", "Second steps"));
      const n = STEPS2.filter(s => S.done2[s.id]).length;
      if (n >= STEPS2.length) {
        S.finished2 = true; save(); K.rpg.addXP(END, L("두 번째 걸음 완료", "Second steps complete"));
        K.toast?.("🎓 " + L("두 번째 걸음까지 다 마쳤어요! 👣에서 세 번째 걸음 '대학 생활'이 열렸어요.", "Second steps done! Third steps, 'Campus life', are open under 👣."), true);
      } else K.toast?.("✅ " + P(st.t) + L(`  (두 번째 걸음 ${n}/${STEPS2.length})`, `  (second steps ${n}/${STEPS2.length})`));
      render();
    }
    for (const s of STEPS2) K.on(s.ev, () => mark2(s.id));
    function mark3(id) {
      if (!S.finished2 || S.done3[id] || S.finished3) return;
      S.done3[id] = 1; save();
      const st = STEPS3.find(s => s.id === id);
      K.rpg.addXP(XP, L("대학 생활", "Campus life"));
      const n = STEPS3.filter(s => S.done3[s.id]).length;
      if (n >= STEPS3.length) {
        S.finished3 = true; save(); K.rpg.addXP(END, L("세 번째 걸음 완료", "Third steps complete"));
        K.toast?.("🎓 " + L("세 번째 걸음까지 다 마쳤어요! 이제 진짜 카이스트 사람. 👣에서 네 번째 걸음이 열렸어요.", "Third steps done! You're a real KAIST local now. Fourth steps are open under 👣."), true);
      } else K.toast?.("✅ " + P(st.t) + L(`  (대학 생활 ${n}/${STEPS3.length})`, `  (campus life ${n}/${STEPS3.length})`));
      render();
    }
    for (const s of STEPS3) K.on(s.ev, () => mark3(s.id));
    function mark4(id) {
      if (!S.finished3 || S.done4[id] || S.finished4) return;
      S.done4[id] = 1; save();
      const st = STEPS4.find(s => s.id === id);
      K.rpg.addXP(XP, L("캠퍼스의 낮과 밤", "Campus days and nights"));
      const n = STEPS4.filter(s => S.done4[s.id]).length;
      if (n >= STEPS4.length) {
        S.finished4 = true; save(); K.rpg.addXP(END, L("네 번째 걸음 완료", "Fourth steps complete"));
        K.toast?.("🌙 " + L("네 번째 걸음까지 다 마쳤어요! 캠퍼스의 낮과 밤을 다 아는 사람. 👣에서 다섯 번째 걸음(대전 나들이)이 열렸어요.", "Fourth steps done! You know campus by day and by night. Fifth steps (Daejeon outings) are open under 👣."), true);
      } else K.toast?.("✅ " + P(st.t) + L(`  (낮과 밤 ${n}/${STEPS4.length})`, `  (days and nights ${n}/${STEPS4.length})`));
      render();
    }
    for (const s of STEPS4) K.on(s.ev, () => mark4(s.id));
    function mark5(id) {
      if (!S.finished4 || S.done5[id] || S.finished5) return;
      S.done5[id] = 1; save();
      const st = STEPS5.find(s => s.id === id);
      K.rpg.addXP(XP, L("대전 나들이", "Daejeon outings"));
      const n = STEPS5.filter(s => S.done5[s.id]).length;
      if (n >= STEPS5.length) {
        S.finished5 = true; save(); K.rpg.addXP(END, L("다섯 번째 걸음 완료", "Fifth steps complete"));
        K.toast?.("🚌 " + L("다섯 번째 걸음까지 다 마쳤어요! 이제 대전 어디든 버스로 가는 사람. 👣에서 마지막 걸음(대전 사람들)이 열렸어요.", "Fifth steps done! You can bus anywhere in Daejeon now. The last steps (Daejeon people) are open under 👣."), true);
      } else K.toast?.("✅ " + P(st.t) + L(`  (대전 나들이 ${n}/${STEPS5.length})`, `  (Daejeon outings ${n}/${STEPS5.length})`));
      render();
    }
    for (const s of STEPS5) K.on(s.ev, () => mark5(s.id));
    function mark6(id) {
      if (!S.finished5 || S.done6[id] || S.finished6) return;
      S.done6[id] = 1; save();
      const st = STEPS6.find(s => s.id === id);
      K.rpg.addXP(XP, L("대전 사람들", "Daejeon people"));
      const n = STEPS6.filter(s => S.done6[s.id]).length;
      if (n >= STEPS6.length) {
        S.finished6 = true; save(); K.rpg.addXP(END, L("여섯 번째 걸음 완료", "Sixth steps complete"));
        K.toast?.("🏡 " + L("여섯 번째 걸음까지 다 마쳤어요! 이제 대전 동네 어른들도 알아보는 사람. 👣에서 마지막 걸음(대전 취미)이 열렸어요.", "Sixth steps done! Even the neighborhood elders know your face now. The last steps (Daejeon hobbies) are open under 👣."), true);
      } else K.toast?.("✅ " + P(st.t) + L(`  (대전 사람들 ${n}/${STEPS6.length})`, `  (Daejeon people ${n}/${STEPS6.length})`));
      render();
    }
    for (const s of STEPS6) K.on(s.ev, () => mark6(s.id));
    function mark7(id) {
      if (!S.finished6 || S.done7[id] || S.finished7) return;
      S.done7[id] = 1; save();
      const st = STEPS7.find(s => s.id === id);
      K.rpg.addXP(XP, L("대전 취미", "Daejeon hobbies"));
      const n = STEPS7.filter(s => S.done7[s.id]).length;
      if (n >= STEPS7.length) {
        S.finished7 = true; save(); K.rpg.addXP(END, L("일곱 번째 걸음 완료", "Seventh steps complete"));
        K.toast?.("🎨 " + L("마지막 걸음까지 다 마쳤어요! 주말이 기다려지는 대전 사람이 됐어요.", "All steps done! You're a Daejeon local who looks forward to weekends."), true);
        hideButton();
      } else K.toast?.("✅ " + P(st.t) + L(`  (대전 취미 ${n}/${STEPS7.length})`, `  (Daejeon hobbies ${n}/${STEPS7.length})`));
      render();
    }
    for (const s of STEPS7) K.on(s.ev, () => mark7(s.id));
    // 오늘의 챌린지 창, 보물찾기 첫 쪽지는 이벤트가 없어 여기서 감싼다
    setTimeout(() => {
      if (K.daily?.open) { const o = K.daily.open; K.daily.open = (...a) => { K.emit("firstStepsDaily"); return o(...a); }; }
    }, 0);
    K.on("visit", () => { if (K.cluehunt && (K.cluehunt.state.step > 0 || K.cluehunt.state.solved || K.cluehunt.state.done)) K.emit("firstStepsHunt"); });
    // 이미 한 것은 저장에서 바로 채운다(이벤트 없이 조용히)
    if (K.role?.id) S.done.role = S.done.role || 1;
    if (K.specials && Object.keys(K.specials.state.met || {}).length) S.done.special = S.done.special || 1;
    if (K.chatter && K.chatter.state.total) S.done.chat = S.done.chat || 1;
    if (K.cluehunt && (K.cluehunt.state.weeks || K.cluehunt.state.step)) S.done.hunt = S.done.hunt || 1;
    save();

    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#firststeps ul{list-style:none;padding:0;margin:8px 0}#firststeps li{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;margin:0 0 6px;border-radius:10px;background:#1d2a3e}" +
      "#firststeps li.ok{background:#1f3b2c}#firststeps li small{display:block;color:#9fb3c8;font-size:12px}#firststeps .sub{color:#9fb3c8;font-size:13px;margin:4px 0}";
    document.head.append(css);
    function render() {
      if (!dialog || !dialog.open) return;
      dialog.replaceChildren();
      const tier = S.finished6 ? 7 : S.finished5 ? 6 : S.finished4 ? 5 : S.finished3 ? 4 : S.finished2 ? 3 : S.finished ? 2 : 1, list = [STEPS, STEPS2, STEPS3, STEPS4, STEPS5, STEPS6, STEPS7][tier - 1], done = [S.done, S.done2, S.done3, S.done4, S.done5, S.done6, S.done7][tier - 1];
      const n = list.filter(s => done[s.id]).length;
      const h = el("h2", null, "👣 " + [L("첫걸음", "First steps"), L("두 번째 걸음", "Second steps"), L("세 번째 걸음: 대학 생활", "Third steps: Campus life"), L("네 번째 걸음: 캠퍼스의 낮과 밤", "Fourth steps: Campus days and nights"), L("다섯 번째 걸음: 대전 나들이", "Fifth steps: Daejeon outings"), L("여섯 번째 걸음: 대전 사람들", "Sixth steps: Daejeon people"), L("일곱 번째 걸음: 대전 취미", "Seventh steps: Daejeon hobbies")][tier - 1]); h.id = "firststeps-title";
      const sub = el("p", "sub", L(`${n}/${list.length} 완료. 순서는 상관없어요. 걸음마다 ${XP} XP, 다 하면 ${END} XP.`, `${n}/${list.length} done, any order. ${XP} XP each, ${END} XP for all.`));
      const ul = el("ul");
      for (const s of list) {
        const li = el("li", done[s.id] ? "ok" : null), a = el("div");
        a.append(el("strong", null, (done[s.id] ? "✅ " : "") + P(s.t)), el("small", null, P(s.how)));
        li.append(a);
        if (!done[s.id] && s.go) li.append(btn(L("열기", "Open"), () => { dialog.close(); s.go(); }));
        ul.append(li);
      }
      const row = el("div", "row");
      if (!S.finished7) row.append(btn(L("그만 보기", "Hide"), () => { S.hidden = true; save(); hideButton(); dialog.close(); }));
      row.append(btn(L("닫기", "Close"), () => dialog.close()));
      dialog.append(h, sub, ul, row);
    }
    function open() {
      if (!dialog) {
        dialog = el("dialog", "album"); dialog.id = "firststeps"; dialog.setAttribute("aria-labelledby", "firststeps-title");
        dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
        document.body.append(dialog);
      }
      if (!dialog.open) dialog.showModal();
      render();
    }
    function hideButton() { const b = document.getElementById("hx-firststeps"); if (b) b.hidden = true; }
    if (K.addButton && !S.finished7 && !S.hidden) { K.addButton("firststeps", "👣", L("첫걸음", "First steps"), open); K.dock?.assign?.("firststeps", "me"); }
    if (!S.finished && !S.hidden) setTimeout(() => { if (STEPS.some(s => !S.done[s.id])) K.toast?.("👣 " + L("내 생활 메뉴의 첫걸음에서 새 기능을 하나씩 해 보세요", "Try new features one by one in My life > First steps")); }, 20000);
    K.firststeps = { open, get state() { return S; } };
  });
})();
