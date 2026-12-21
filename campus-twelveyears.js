/* campus-twelveyears.js: 🔁 열두 해의 빈칸. 은행동에 사는 마흔넷 명주(지어낸 인물)는 편집 디자이너였다. 첫아이를 낳고 일을 쉰 지 열두 해. 두 아이가 중학생이 되자 다시 일하고 싶다. 그런데 이력서 2013년과 2025년 사이가 하얗게 비어 있다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 대흥, 은행, 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 빈칸, 2장 바뀐 프로그램, 3장 포트폴리오, 4장 면접, 5장 첫 작업. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 gappage(빈칸 한 장, 버프).
   이벤트 twelveYears {step, good, done, warm}
   API: KRPG.twelveYears = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.twelveyears.v1"  끄기 ?twelveyears=0, 시험 ?twelveyearsany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]twelveyears=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.twelveyears.v1", ANY = /[?&]twelveyearsany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["은행동 골목 카페. 명주가 노트북 이력서를 보여 준다. '2008~2013 출판사 편집 디자인.' 그 아래는 바로 '2025~'. 사이가 비어 있다. 명주가 말한다. \"여기 '프리랜서'라고 써 넣을까 봐요. 다들 그렇게 한대요.\" 커서가 깜빡인다.", "A café in an Eunhaeng-dong alley. Myeongju shows you a résumé on a laptop: \"2008-2013: Editorial design, publishing house.\" Right below it, \"2025-.\" A blank in between. Myeongju says, \"Maybe I'll just write 'freelancer' there. People say everyone does.\" The cursor blinks."],
      [[["빈칸 열두 해 동안 손으로 만든 것을 하나씩 떠올려 목록으로 적어 보자고 한다", "Suggest recalling, one by one, things Myeongju made by hand during those twelve years, and listing them"], 1, ["명주가 처음엔 \"없어요\" 한다. 그러다 하나. 학교 학부모회 소식지, 3년 동안 매달. 아파트 바자회 포스터. 아이 반 졸업 앨범 표지. 동네 도서관 그림책 행사 안내판. 목록이 열한 줄이 된다. 명주가 화면을 본다. \"이거 다 무료로 한 거네요. 그래도 다 디자인이네.\"", "At first Myeongju says, \"There's nothing.\" Then one thing: the school parents' newsletter, every month for three years. An apartment bazaar poster. The cover of a kid's class yearbook. A sign for the neighborhood library's picture-book event. The list grows to eleven lines. Myeongju looks at the screen. \"I did all of these for free. But they're all design.\""]],
       [["빈칸을 한 줄로 솔직하게 써 보자고 한다. '2013~2025 육아, 그동안 한 일:'", "Suggest filling the gap honestly in one line: \"2013-2025: Childcare. Meanwhile:\""], 1, ["명주가 그대로 친다. '2013~2025 육아. 그동안 한 일:' 콜론 뒤가 비어 있어서 명주가 웃는다. \"콜론 뒤에 뭘 써야 할지 알 것 같아요.\" 거짓말 하나를 덜 하게 되니 명주 어깨가 조금 내려간다.", "Myeongju types it exactly: \"2013-2025: Childcare. Meanwhile:\" The space after the colon is empty, and Myeongju laughs. \"I think I know what goes after the colon.\" One less lie to keep up, and Myeongju's shoulders drop a little."]],
       [["다들 그렇게 한다니 '프리랜서'로 채우고, 물어보면 적당히 넘기자고 한다", "Since everyone does it, fill it with \"freelancer\" and gloss over it if asked"], 0, ["명주가 '프리랜서'라고 친다. 그리고 그 아래 프로젝트 칸이 빈다. 무슨 회사? 무슨 작업? 명주가 한 시간 동안 칸 하나를 못 채운다. 노트북을 닫는다. \"면접에서 물어보면 어떡하죠.\" 그 주 지원서는 한 장도 나가지 않는다.", "Myeongju types \"freelancer.\" Then the project section below it sits empty. Which clients? What work? Myeongju spends an hour unable to fill a single box, then shuts the laptop. \"What if they ask in the interview?\" Not one application goes out that week."]]]],
    [["명주가 은행동 작은 디자인 스튜디오 채용 공고를 본다. 요구 사항에 명주가 처음 듣는 프로그램 이름이 셋. 명주가 말한다. \"제가 쓰던 건 이제 아무도 안 쓴대요. 다 배우고 나서 지원할래요. 일 년쯤?\"", "Myeongju reads a job posting from a small design studio in Eunhaeng-dong. The requirements list three programs Myeongju has never heard of. \"Nobody uses what I used anymore. I'll apply once I've learned it all. In a year or so?\""],
      [[["다 배우고 나서가 아니라, 정부 직업 훈련 단기 과정 하나를 들으면서 지금 지원하자고 한다", "Suggest applying now while taking one short government job-training course, instead of waiting to learn it all"], 1, ["국민내일배움카드로 들을 수 있는 육 주 과정이 있다. 저녁 반. 명주가 신청한다. 첫 수업에서 명주는 단축키 세 개를 바로 알아본다. \"이거 예전이랑 똑같네.\" 바뀐 건 메뉴 위치였다. 손이 기억하는 게 더 많았다.", "There's a six-week evening course covered by the national job-training card. Myeongju signs up. In the first class, Myeongju recognizes three shortcuts right away. \"These are the same as before.\" What changed was where the menus were. The hands remembered more than expected."]],
       [["예전 출판사 동료에게 연락해서 요즘 현장에서 정말 쓰는 게 뭔지 물어보자고 한다", "Suggest contacting an old colleague from the publishing house to ask what's actually used on the job these days"], 1, ["열두 해 만의 문자. 답이 십 분 만에 온다. '명주 씨! 공고에 쓰인 거 셋 중에 진짜 쓰는 건 하나야. 나머진 그냥 써 놓은 거.' 동료가 그 하나의 무료 강의 목록을 보내 준다. 끝에 덧붙인다. '우리 팀도 사람 구해. 일단 포트폴리오 보내 봐.'", "The first text in twelve years. A reply comes in ten minutes: \"Myeongju! Of the three in that posting, only one is actually used. The rest are just padding.\" The colleague sends a list of free tutorials for that one, then adds, \"My team's hiring too. Send me a portfolio.\""]],
       [["맞다고, 완벽하게 준비해야 붙는다고 일 년 공부 계획표를 같이 짠다", "Agree that only perfect preparation gets you hired, and build a one-year study plan together"], 0, ["계획표는 빽빽하다. 첫 달, 명주는 매일 밤 영상 강의를 본다. 둘째 달, 아이 시험 기간이 겹친다. 셋째 달, 계획표 칸이 반쯤 비고 명주가 말한다. \"역시 저는 늦었나 봐요.\" 그 공고는 이미 마감됐다.", "The plan is packed. Month one, Myeongju watches video lectures every night. Month two clashes with the kids' exams. By month three, half the boxes are empty, and Myeongju says, \"I guess I'm just too late.\" The posting has long since closed."]]]],
    [["포트폴리오를 만들 차례. 명주 집 서랍에서 학부모회 소식지 서른여섯 장, 바자회 포스터, 졸업 앨범 표지가 나온다. 종이는 누렇고 구겨졌다. 명주가 말한다. \"이걸 회사에 보여 줘도 돼요? 학부모회 소식지인데.\"", "Time to build a portfolio. From a drawer at Myeongju's home come thirty-six parents' newsletters, the bazaar poster and the yearbook cover. The paper is yellowed and creased. \"Can I really show a company this? It's a parents' newsletter.\""],
      [[["누가 만들었냐가 아니라 무엇을 풀었냐로, 한 장마다 문제와 해결을 두 줄씩 붙이자고 한다", "Frame it by what was solved rather than who it was for: two lines per piece, the problem and the fix"], 1, ["소식지 1호 옆: '문제: 학부모 절반이 안 읽음. 해결: 일정표를 맨 위로, 글자 수 반으로.' 12호 옆: '결과: 행사 참석 두 배.' 명주가 두 줄을 쓰다 멈춘다. \"이거 그냥 편집 디자인이잖아요. 제가 쉬는 동안에도 계속 한 거네.\"", "Beside newsletter issue 1: \"Problem: half the parents didn't read it. Fix: schedule moved to the top, word count halved.\" Beside issue 12: \"Result: event turnout doubled.\" Myeongju stops writing. \"This is just editorial design. I kept doing it the whole time I was off.\""]],
       ["friend", 1, ["친구가 스마트폰 조명을 들고 온다. 셋이 명주 거실 바닥에 소식지를 한 장씩 펴고 찍는다. 구겨진 데는 책 밑에 하룻밤. 친구가 소식지 하나를 오래 본다. \"이 달력 칸 나누기, 우리 동아리 홍보물에 베껴도 돼요?\" 명주가 웃는다. \"첫 고객이네.\"", "Your friend brings a phone light. The three of you lay the newsletters out one by one on Myeongju's living-room floor and photograph them; creased ones spend a night under books. Your friend studies one issue for a long time. \"Can I copy this calendar layout for our club flyer?\" Myeongju laughs. \"My first client.\""]],
       [["소식지는 빼고, 강의에서 만든 연습 작품만으로 깔끔하게 채우자고 한다", "Suggest leaving the newsletters out and filling the portfolio neatly with just the course practice pieces"], 0, ["포트폴리오가 깔끔하다. 그리고 얇다. 연습 작품 넷. 다 같은 수업 과제라 같은 반 수강생 스무 명과 똑같다. 명주가 넘겨 보다 말한다. \"이건 제가 아니네요.\" 소식지 서른여섯 장은 다시 서랍으로 들어간다.", "The portfolio is neat, and thin: four practice pieces, all from the same course assignment, identical to those of twenty classmates. Paging through, Myeongju says, \"This isn't me.\" The thirty-six newsletters go back in the drawer."]]]],
    [["은행동 디자인 스튜디오 면접. 옥 대표가 소식지 장을 넘기다 멈춘다. 그리고 묻는다. \"애들 아프면 어떻게 해요? 솔직히 그게 걱정이라.\" 명주 손이 무릎 위에서 꽉 쥐어진다.", "The interview at the Eunhaeng-dong design studio. CEO Ok pauses over the newsletter pages, then asks, \"What happens when the kids get sick? Honestly, that's my worry.\" Myeongju's hands clench on their lap."],
      [[["명주가 미리 준비한 돌봄 계획을 차분히 말하고, 이야기를 다시 작업 쪽으로 돌리게 한다", "Have Myeongju calmly lay out the care plan prepared in advance, then steer the talk back to the work"], 1, ["\"둘 다 중학생이고, 아플 땐 짝꿍과 번갈아 쉬기로 정해 뒀어요. 학교에서 한 시간 거리 안에 할머니도 계시고요.\" 명주가 숨을 고른다. \"그보다 12호 소식지 이야기를 해도 될까요. 참석이 두 배가 된 이유요.\" 옥 대표가 펜을 든다. 질문이 작업 쪽으로 바뀐다.", "\"Both are in middle school. When one's sick, my partner and I take turns, and their grandma lives within an hour of the school.\" Myeongju takes a breath. \"But could I tell you about newsletter issue 12 instead? Why turnout doubled.\" CEO Ok picks up a pen. The questions turn to the work."]],
       [["면접 전날, 비슷한 질문이 나오면 할 말을 같이 연습해 둔다. 짧게, 사과하지 않고", "The night before, practice together what to say if that question comes: short, without apologizing"], 1, ["연습 때 명주는 \"죄송하지만\"으로 시작했다. 세 번째엔 빠졌다. 면접장에서 명주가 말한다. \"계획이 있습니다. 둘째 장에 적어 왔어요.\" 옥 대표가 둘째 장을 본다. \"이렇게까지 준비한 사람 처음이네요.\" 대표가 웃는다. \"나도 애 둘이라 물어본 거예요.\"", "In practice, Myeongju began with \"I'm sorry, but.\" By the third run, that was gone. In the interview, Myeongju says, \"I have a plan. It's on page two.\" CEO Ok reads page two. \"Never had someone this prepared.\" The CEO smiles. \"I've got two kids too. That's why I asked.\""]],
       [["불리할 수 있으니 무조건 절대 빠지는 일 없다고 약속하라고 한다", "Since it could count against Myeongju, say to promise flatly there'll never be a missed day"], 0, ["명주가 그렇게 말한다. \"절대 안 빠집니다.\" 옥 대표가 고개를 끄덕인다. 붙는다. 첫 달, 둘째가 장염에 걸린다. 명주는 출근한다. 점심시간에 화장실에서 학교 보건실과 통화한다. 밤마다 명주가 지쳐 간다.", "Myeongju says it: \"I'll never miss a day.\" CEO Ok nods. Myeongju gets the job. In the first month, the younger kid catches a stomach bug. Myeongju goes to work anyway, calling the school nurse from the restroom at lunch. Every night Myeongju is more worn out."]]]],
    [["석 달 수습의 첫 작업. 은행동 상인회의 가을 골목 축제 포스터. 마감은 금요일. 명주가 시안 세 개를 펼쳐 놓는다. 열두 해 만의 '진짜 일'이다. 명주가 말한다. \"하나만 골라 주세요. 손이 떨려서 못 고르겠어요.\"", "First project of a three-month probation: the Eunhaeng-dong merchants' association poster for the autumn alley festival. Deadline Friday. Myeongju lays out three drafts. The first \"real job\" in twelve years. \"Just pick one for me. My hands are shaking too much to choose.\""],
      [[["고르지 않고, 명주에게 소식지 쓸 때처럼 상인들한테 먼저 보여 주고 묻자고 한다", "Don't choose. Suggest Myeongju do what worked with the newsletters: show the merchants first and ask"], 1, ["떡집, 철물점, 수제화 가게. 상인 다섯이 시안을 본다. 떡집 사장님이 2번 날짜를 짚는다. \"이게 제일 잘 보이네. 우리 손님 다 어르신이야.\" 명주가 2번 글자를 한 단계 더 키운다. 금요일 오전, 은행동 골목에 포스터 백 장이 붙는다.", "The rice cake shop, the hardware store, the shoemaker. Five merchants look over the drafts. The rice cake shop owner taps the date on number 2. \"This one's easiest to see. Our customers are all elders.\" Myeongju bumps the type on number 2 up one more size. Friday morning, a hundred posters go up in the Eunhaeng-dong alleys."]],
       [["포스터가 붙은 날, 명주가 두 아이와 골목을 걸으며 첫 작업을 보여 주게 한다", "On poster day, have Myeongju walk the alley with both kids and show them the first job"], 1, ["첫째가 포스터 앞에 멈춘다. \"이거 엄마가 했어? 학교 소식지 그 글씨체다.\" 둘째가 사진을 찍어 반 단톡방에 올린다. 명주가 포스터 귀퉁이 작은 글씨를 가리킨다. '디자인 명주.' 열두 해 만의 이름이다.", "The older one stops in front of a poster. \"You made this? It's that newsletter font from school.\" The younger one snaps a photo and posts it to the class group chat. Myeongju points to the small print in the corner: \"Design: Myeongju.\" A name in print for the first time in twelve years."]],
       [["수습 기간이니 다른 사람 야근 작업까지 다 맡아서 실력을 보여 주라고 한다", "It's probation, so say Myeongju should take on everyone's late-night work to prove themselves"], 0, ["명주가 다른 디자이너 일까지 받는다. 사흘 연속 밤 열한 시 퇴근. 포스터 마감 전날 실수로 축제 날짜가 하루 틀린 채 넘어간다. 인쇄소에서 전화가 온다. 옥 대표가 말한다. \"혼자 다 하라고 한 적 없어요.\"", "Myeongju takes on other designers' work too. Three nights in a row leaving at 11 p.m. The day before the deadline, a typo slips through: the festival date is off by one. The print shop calls. CEO Ok says, \"Nobody asked you to do it all alone.\""]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.gappage) K.bag.ITEMS.gappage = { ic: "🔁", n: ["빈칸 한 장", "The filled-in gap"], price: 0, buff: 10, d: ["명주가 다시 쓴 이력서 한 줄. '2013~2025 육아. 그동안 한 일: 소식지 36호.' 들고 있으면 10분 동안 XP +10%.", "The line Myeongju rewrote: \"2013-2025: Childcare. Meanwhile: 36 newsletter issues.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("twe:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("twelveyears:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🔁 은행동 골목 카페, 명주가 이력서를 보여 준다. 2013년과 2025년 사이가 하얗게 비어 있다. \"여기 프리랜서라고 써 넣을까 봐요.\"", "🔁 In an Eunhaeng-dong alley café, Myeongju shows you a résumé with a blank between 2013 and 2025. \"Maybe I'll just write 'freelancer' there.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "twelveyears"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("gappage", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("열두 해의 빈칸", "The Twelve-Year Gap"));
      if (good) K.life?.add?.("social", 8);
      K.emit("twelveYears", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🔁", color: "#c7d2fe", t: L("열두 해의 빈칸", "The Twelve-Year Gap"), m: L(`${S.step + 1}/${N}장, 은행동 골목 카페와 디자인 스튜디오`, `Chapter ${S.step + 1}/${N}, An Eunhaeng-dong alley café and design studio`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "twelveyears"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🔁 열두 해의 빈칸", "🔁 The Twelve-Year Gap"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 골목 축제 포스터 귀퉁이에 작은 글씨. '디자인 명주.' 떡집 앞 포스터는 글자가 한 단계 더 크다.", "Small print in the corner of the Eunhaeng-dong alley festival poster: \"Design: Myeongju.\" The one outside the rice cake shop has type one size bigger."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대흥, 은행, 선화에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daeheung, Eunhaeng or Seonhwa and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("ortw:" + S.step + a) - mix("ortw:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "twelveyears-done";
            p.append(el("p", null, res.gift ? L("명주가 이력서 한 장을 건넨다. 빈칸이었던 줄에 열한 줄이 적혀 있다. \"이거 액자에 넣을까 봐요.\"", "Myeongju hands over a printed résumé. Eleven lines fill what used to be the gap. \"Thinking of framing this.\"") : L("명주가 소식지 12호를 보여 준다. \"숨기지 말자고 해 줘서 고마워요. 이게 제일 잘 팔렸어요.\"", "Myeongju shows you newsletter issue 12. \"Thanks for telling me not to hide it. This one sold me best.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.twelveYears = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
