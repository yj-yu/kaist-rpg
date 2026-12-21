/* campus-talkboard.js: 🗨️ 내 말은 내가. 대전역 대합실에서 만난 스물여섯 라율(지어낸 인물)은 뇌병변 장애로 휠체어를 타고, 말은 태블릿의 보완대체의사소통 앱으로 한다. 한 글자씩 누르면 앱이 소리 내 읽는다. 라율의 꿈은 다음 달 부산 공연에 혼자 기차 타고 가기. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 대전역, 중앙시장(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 대신 대답하는 사람들, 2장 기차표, 3장 여행 낱말판, 4장 엄마의 걱정, 5장 부산행. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 wordtile(낱말판 한 칸, 버프).
   이벤트 talkBoard {step, good, done, warm}
   API: KRPG.talkBoard = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.talkboard.v1"  끄기 ?talkboard=0, 시험 ?talkboardany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]talkboard=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.talkboard.v1", ANY = /[?&]talkboardany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["대전역 대합실 안내 창구. 휠체어에 앉은 라율이 태블릿을 누른다. 한 글자, 한 글자. 창구 직원은 라율 대신 옆에 선 활동지원사 이담 선생님에게 묻는다. \"어디 가시는데요?\" 이담 선생님이 말한다. \"저한테 말고 라율 씨한테 물어보세요.\" 직원이 머쓱해한다. 뒤에 줄이 길어진다. 라율 손가락이 빨라지다 틀린다.", "The information desk in the Daejeon Station concourse. Rayul, in a wheelchair, taps a tablet one letter at a time. The clerk asks not Rayul but the support worker standing beside, Teacher Idam: \"Where are they headed?\" Teacher Idam says, \"Don't ask me. Ask Rayul.\" The clerk looks awkward. The line grows. Rayul's finger speeds up and hits the wrong key."],
      [[["줄 선 사람들에게 \"조금만 기다려 주세요\" 하고, 라율이 다 쓸 때까지 아무도 대신 말하지 않게 같이 기다린다", "Tell the people in line, \"Just a moment, please,\" and wait with everyone so nobody speaks for Rayul until Rayul finishes"], 1, ["사십 초. 태블릿이 소리 낸다. \"다음 달 열네 번째 토요일 아니 둘째 토요일 부산. 혼자.\" 라율이 '아니'를 지우지 않고 그대로 보냈다. 창구 직원이 라율을 보고 웃는다. \"둘째 토요일이요. 혼자 가시는 거면 승하차 도움 신청부터 해 드릴게요.\" 라율이 태블릿을 누른다. \"네.\" 한 글자라 빠르다.", "Forty seconds. The tablet speaks: \"Next month fourteenth Saturday no second Saturday Busan. Alone.\" Rayul sent the \"no\" without deleting it. The clerk looks at Rayul and smiles. \"Second Saturday. If you're going alone, let me sign you up for boarding assistance first.\" Rayul taps: \"Yes.\" Short word, quick."]],
       [["라율에게 미리 자주 쓰는 말을 앱 첫 화면에 모아 두면 어떨지 물어본다", "Ask Rayul whether it might help to gather frequently used phrases on the app's first screen"], 1, ["라율이 고개를 끄덕이고 앱 설정을 연다. 같이 고른다. '부산.' '혼자 가요.' '제가 말할게요.' 마지막 것은 라율이 직접 넣었다. 그날 오후 창구 앞에서 라율이 그 버튼부터 누른다. \"제가 말할게요.\" 직원이 이담 선생님 대신 라율 쪽으로 몸을 돌린다.", "Rayul nods and opens the app settings. You choose together: \"Busan.\" \"I'm going alone.\" \"I'll do the talking.\" Rayul added that last one personally. That afternoon at the desk, Rayul presses that button first. \"I'll do the talking.\" The clerk turns away from Teacher Idam toward Rayul."]],
       [["뒤에 줄이 기니 라율 태블릿 화면을 보고 당신이 대신 읽어 준다", "Since the line is long, read Rayul's tablet screen and say it aloud for them"], 0, ["\"다음 달 부산이요.\" 빠르다. 직원이 이제 당신에게 묻는다. 몇 시요? 휠체어석이요? 당신은 모른다. 라율에게 묻고, 라율이 쓰고, 당신이 읽는다. 라율이 태블릿을 무릎에 내려놓는다. 이담 선생님이 조용히 말한다. \"라율 씨가 제일 싫어하는 게 이거예요.\"", "\"Busan, next month.\" Fast. Now the clerk asks you. What time? Wheelchair seat? You don't know. You ask Rayul, Rayul types, you read it out. Rayul sets the tablet down on their lap. Teacher Idam says quietly, \"This is what Rayul hates most.\""]]]],
    [["라율 집 근처 카페. 기차 예매 화면. 휠체어석은 칸마다 두 자리. 승하차 도움은 출발 하루 전까지 따로 신청. 부산역에서 공연장까지는 저상버스 한 번 환승. 라율이 태블릿을 누른다. \"너무 많아. 머리 아파.\"", "A café near Rayul's home. The train booking screen. Two wheelchair spaces per car. Boarding assistance must be requested separately, at least a day ahead. From Busan Station to the venue, one transfer by low-floor bus. Rayul taps: \"Too much. Head hurts.\""],
      [[["할 일을 다섯 칸짜리 체크리스트로 나누고, 라율이 한 칸씩 직접 하고 체크하게 한다", "Break it into a five-box checklist, and let Rayul do each box personally and check it off"], 1, ["1. 표 예매. 2. 승하차 도움 신청. 3. 부산 저상버스 번호. 4. 공연장 휠체어석 확인. 5. 엄마한테 말하기. 라율이 1번을 한다. 이십 분. 2번은 전화라서 태블릿 소리로 한다. 상담원이 천천히 기다려 준다. 두 칸에 체크. 라율이 5번을 보고 멈춘다. 그리고 웃는다. 5번은 다음 주로.", "1. Book the ticket. 2. Request boarding help. 3. Busan low-floor bus number. 4. Confirm the venue's wheelchair seating. 5. Tell Mom. Rayul does number 1. Twenty minutes. Number 2 is a phone call, so Rayul uses the tablet's voice; the agent waits patiently. Two boxes checked. Rayul looks at number 5 and pauses, then laughs. Number 5 can wait till next week."]],
       [["부산 가기 전에 대전역에서 서대전역까지 한 정거장만 연습 삼아 타 보자고 한다", "Before Busan, suggest a practice ride: just one stop, Daejeon Station to Seodaejeon"], 1, ["연습 날. 승강장 도우미가 경사판을 놓는다. 라율이 휠체어석에 바퀴를 잠근다. 십오 분. 서대전역에서 내릴 때 다른 도우미가 이미 경사판을 들고 서 있다. 라율이 태블릿을 누른다. \"진짜 있네.\" 돌아오는 기차에서 라율이 또 누른다. \"부산도 이거 열 번 하면 돼.\"", "Practice day. A platform helper sets down the ramp. Rayul locks the wheels in the wheelchair space. Fifteen minutes. At Seodaejeon, another helper is already standing there with a ramp. Rayul taps: \"They're really there.\" On the train back, Rayul taps again: \"Busan is just this ten times over.\""]],
       [["복잡하니까 당신이 다 예매하고 신청해 두겠다고 한다", "Say it's complicated, so you'll book and request everything yourself"], 0, ["다 끝났다. 십 분. 라율에게 예매 화면을 보여 준다. 라율이 한참 보다 쓴다. \"고마워.\" 그리고 또 쓴다. \"근데 이번에도 내가 안 했네.\" 라율이 태블릿을 끈다.", "Done in ten minutes. You show Rayul the booking screen. Rayul stares for a while, then types, \"Thanks.\" Then: \"But once again, I didn't do it.\" Rayul turns the tablet off."]]]],
    [["라율의 앱 낱말판에는 '물', '화장실', '아파요', '도와주세요'가 맨 앞에 있다. 라율이 쓴다. \"이건 병원용이야. 공연 가는 사람 낱말판이 아니야.\"", "On Rayul's app, the first words on the board are \"water,\" \"bathroom,\" \"it hurts\" and \"help me.\" Rayul types, \"This is a hospital board. It's not the board of someone going to a concert.\""],
      [[["여행용 낱말판을 새로 만들자고 하고, 들어갈 말은 라율이 고르게 한다", "Suggest making a new travel word board, with Rayul choosing what goes on it"], 1, ["라율이 고른다. '이 노래 최고.' '앙코르!' '사진 찍어 주세요.' '저 혼자 왔어요.' '부산 사투리 한 마디 해 주세요.' 마지막 것에서 둘이 같이 웃는다. '도와주세요'는 맨 뒤로 갔다. 지우지는 않았다. 라율이 쓴다. \"필요하면 쓰는 거지. 맨 앞일 필요는 없잖아.\"", "Rayul chooses: \"Best song ever.\" \"Encore!\" \"Could you take my photo?\" \"I came alone.\" \"Say something in Busan dialect for me.\" You both laugh at the last one. \"Help me\" moves to the back. Not deleted. Rayul types, \"I'll use it if I need it. It doesn't have to be first.\""]],
       ["friend", 1, ["친구가 공연하는 팀 노래를 같이 듣다가 말한다. \"떼창 부분은 어떡해요?\" 라율이 멈춘다. 셋이 같이 후렴 가사를 낱말판 한 칸에 넣는다. 누르면 앱이 후렴을 다 읽는다. 친구가 말한다. \"앱 목소리가 박자를 못 맞추네.\" 라율이 쓴다. \"그게 내 목소리야. 엇박이 내 스타일.\"", "Listening to the band's songs together, your friend asks, \"What about the singalong parts?\" Rayul pauses. The three of you put the chorus lyrics into one tile. Press it, and the app reads the whole chorus. Your friend says, \"The app voice can't keep the beat.\" Rayul types, \"That's my voice. Offbeat is my style.\""]],
       [["여행에선 위급할 때가 제일 중요하니 '도와주세요'와 '119'를 크게 맨 앞에 두자고 한다", "Say emergencies matter most on a trip, so put \"help me\" and \"119\" big at the front"], 0, ["라율이 그대로 둔다. 화면 맨 앞에 빨간 '도와주세요'. 라율이 화면을 한참 본다. \"나는 공연 가는 게 아니라 응급실 가는 사람 같아.\" 그날 라율은 공연 영상을 더 보지 않는다.", "Rayul leaves it that way. A big red \"Help me\" at the front of the screen. Rayul looks at it for a long time. \"I look like someone headed to the ER, not a concert.\" Rayul doesn't watch any more concert videos that day."]]]],
    [["라율 집. 엄마가 체크리스트 5번을 본다. '엄마한테 말하기.' 엄마 얼굴이 하얘진다. \"혼자? 부산을? 기차에서 무슨 일 나면? 화장실은? 넌 말도...\" 엄마가 말을 멈춘다. 라율이 태블릿을 누른다. 소리가 거실에 울린다. \"말도 뭐?\"", "Rayul's home. Mom sees number 5 on the checklist: \"Tell Mom.\" Mom goes pale. \"Alone? To Busan? What if something happens on the train? The bathroom? You can't even...\" Mom stops. Rayul taps the tablet. The voice rings through the living room. \"Can't even what?\""],
      [[["라율이 준비한 다섯 칸 체크리스트와 연습 날 사진을 엄마에게 보여 주게 하고, 당신은 옆에서 기다린다", "Let Rayul show Mom the five-box checklist and the practice-ride photos, while you wait nearby"], 1, ["엄마가 체크리스트를 넘긴다. 승하차 도움 접수 번호. 서대전역 연습 사진. 저상버스 번호. 공연장 휠체어석 확인 문자. 엄마가 오래 말이 없다. 그러다 묻는다. \"도착하면 문자 줄 거지?\" 라율이 누른다. \"역마다 줄게.\" 엄마가 웃는다. \"역마다는 너무 많다.\"", "Mom pages through the checklist. The boarding assistance confirmation number. Photos from the Seodaejeon practice ride. The bus number. A text confirming wheelchair seating at the venue. Mom is quiet for a long time, then asks, \"You'll text me when you get there?\" Rayul taps, \"Every station.\" Mom laughs. \"Every station is too much.\""]],
       [["엄마와 라율이 '연락 약속'을 같이 정하게 한다. 몇 번, 언제, 답이 없으면 누구에게", "Have Mom and Rayul agree on a contact plan together: how often, when, and who to call if there's no reply"], 1, ["라율이 제안하고 엄마가 고친다. 출발, 부산역 도착, 공연장 도착, 공연 끝, 기차 탑승. 다섯 번. 답이 삼십 분 없으면 이담 선생님에게 먼저. 엄마가 그걸 종이에 써서 냉장고에 붙인다. 엄마가 말한다. \"말도 못 한다고 하려던 거, 미안해. 너 말 엄청 많잖아.\"", "Rayul proposes; Mom edits. Departure, arrival at Busan Station, arrival at the venue, end of the show, boarding the train home. Five times. If there's no reply for thirty minutes, call Teacher Idam first. Mom writes it down and sticks it on the fridge. Mom says, \"What I almost said, that you can't even talk. I'm sorry. You talk a lot.\""]],
       [["엄마를 안심시키려고, 몰래 당신이 같은 기차를 타고 따라가겠다고 한다", "To reassure Mom, offer to secretly ride the same train and follow along"], 0, ["엄마가 안도한다. 라율이 그걸 듣는다. 태블릿을 누른다. \"그럼 혼자가 아니잖아.\" 라율이 방으로 들어간다. 문 너머로 태블릿 소리가 한 번 더 들린다. \"혼자라고 했잖아.\"", "Mom is relieved. Rayul hears it and taps: \"Then it's not alone.\" Rayul goes into their room. Through the door, the tablet speaks once more: \"I said alone.\""]]]],
    [["둘째 토요일 아침, 대전역 승강장. 도우미가 경사판을 놓는다. 라율이 휠체어석에 바퀴를 잠근다. 창밖으로 당신을 본다. 태블릿을 누른다. 소리는 안 들리지만 화면이 보인다. '다녀올게.'", "The second Saturday morning, a Daejeon Station platform. A helper sets down the ramp. Rayul locks the wheels in the wheelchair space and looks out the window at you. Taps the tablet. You can't hear it, but you can see the screen: \"See you later.\""],
      [[["손만 흔들고 돌아선다. 다음 연락은 라율이 정한 다섯 번뿐이다", "Just wave and turn away. The only contact will be the five check-ins Rayul set"], 1, ["부산역 도착. 공연장 도착. 그리고 오후 아홉 시, 영상 하나. 객석 휠체어석에서 찍은 무대. 후렴에서 태블릿 소리가 엇박으로 섞인다. 옆자리 사람이 라율 화면을 보고 같이 따라 부른다. 마지막 문자. '기차 탐. 앙코르 세 번 눌렀어.'", "Arrived at Busan Station. Arrived at the venue. Then, at 9 p.m., a video: the stage, filmed from the wheelchair section. At the chorus, the tablet's voice joins in, offbeat. The person in the next seat sees Rayul's screen and sings along. Last text: \"On the train. Pressed encore three times.\""]],
       [["라율이 돌아오는 날 대전역 대합실 안내 창구에 같이 가서, 다녀온 이야기를 그 직원에게 직접 하게 한다", "On the day Rayul gets back, go with Rayul to the same information desk so Rayul can tell that clerk about the trip directly"], 1, ["같은 창구, 같은 직원. 직원이 라율을 알아본다. 이번엔 처음부터 라율을 본다. 라율이 누른다. '부산 다녀왔어요. 혼자. 앙코르 세 번.' 직원이 박수를 친다. 뒤에 줄 선 사람들도 따라 친다. 라율이 낱말판 맨 앞 칸을 누른다. \"이 노래 최고.\" 아무 노래도 안 나오는데 다들 웃는다.", "Same desk, same clerk, who recognizes Rayul and looks at Rayul from the start this time. Rayul taps: \"Back from Busan. Alone. Encore three times.\" The clerk claps. The people in line clap too. Rayul presses the first tile on the board: \"Best song ever.\" No song is playing, but everyone laughs."]],
       [["불안하니 삼십 분마다 잘 가고 있는지 문자해 보겠다고 한다", "Say you're nervous, so you'll text every thirty minutes to check on Rayul"], 0, ["문자 열한 개. 답은 세 개. 마지막 답: '공연 중이야. 폰 끌게.' 라율은 다섯 번 연락 약속을 지켰다. 당신 문자는 약속에 없었다. 다음 주 라율이 말한다. \"엄마보다 네가 더 걱정하더라.\"", "Eleven texts. Three replies. The last: \"At the show. Turning my phone off.\" Rayul kept all five agreed check-ins; your texts weren't part of the deal. The next week Rayul says, \"You worried more than Mom did.\""]]]],
  ];
  const N = STEPS.length;
  let S = { step: 0, warm: 0, day: -1, ready: false, done: 0, friend: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const mix = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; b.style.color = "#eef2ff"; return b; };

  K.onBuilt(() => {
    const d = () => K.clock?.day ?? 0;
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.wordtile) K.bag.ITEMS.wordtile = { ic: "🗨️", n: ["낱말판 한 칸", "A word-board tile"], price: 0, buff: 10, d: ["라율이 인쇄해 준 낱말판 한 칸. '이 노래 최고.' 들고 있으면 10분 동안 XP +10%.", "A tile Rayul printed from the word board: \"Best song ever.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("tal:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("talkboard:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🗨️ 대전역 안내 창구, 휠체어에 앉은 라율이 태블릿을 한 글자씩 누른다. 직원은 라율 대신 옆 사람에게 묻는다. \"어디 가시는데요?\"", "🗨️ At the Daejeon Station information desk, Rayul taps a tablet one letter at a time from a wheelchair. The clerk asks the person beside Rayul instead. \"Where are they headed?\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "talkboard"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("wordtile", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("내 말은 내가", "I'll Do the Talking"));
      if (good) K.life?.add?.("social", 8);
      K.emit("talkBoard", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🗨️", color: "#bbf7d0", t: L("내 말은 내가", "I'll Do the Talking"), m: L(`${S.step + 1}/${N}장, 대전역 대합실과 승강장`, `Chapter ${S.step + 1}/${N}, The Daejeon Station concourse and platforms`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "talkboard"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🗨️ 내 말은 내가", "🗨️ I'll Do the Talking"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대전역 안내 창구 옆에 작은 안내문. '보완대체의사소통 앱을 쓰는 손님은 기다려 주세요. 대답은 본인이 합니다.'", "A small sign beside the Daejeon Station information desk: \"If a passenger is using a communication app, please wait. They'll answer for themselves.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orta:" + S.step + a) - mix("orta:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "talkboard-done";
            p.append(el("p", null, res.gift ? L("라율이 낱말판 한 칸을 인쇄해 건넨다. 태블릿이 말한다. \"네 칸이야. 아무 데서나 눌러.\"", "Rayul prints out one word-board tile and hands it over. The tablet says, \"Your tile. Press it anywhere.\"") : L("라율 태블릿이 말한다. \"대신 말해 주지 않아서 고마워. 기다려 준 게 제일 컸어.\"", "Rayul's tablet says, \"Thanks for not talking for me. Waiting was the biggest thing.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.talkBoard = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
