/* campus-lastbet.js: 🎰 마지막 판은 없다. 신성동 고등학교 2학년 다겸(지어낸 인물)은 친구가 보여 준 휴대폰 게임 같은 불법 베팅 사이트에 빠졌다. 처음엔 만 원이 삼만 원이 됐다. 지금은 반 친구들에게 빌린 돈이 칠십만 원이다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 도룡 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 편의점 앞의 오만 원, 2장 빚 목록, 3장 엄마에게 말하기, 4장 밤 열한 시의 손가락, 5장 백 일. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 hundredcard(백 일 달력, 버프).
   이벤트 lastBet {step, good, done, warm}
   API: KRPG.lastBet = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.lastbet.v1"  끄기 ?lastbet=0, 시험 ?lastbetany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lastbet=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.lastbet.v1", ANY = /[?&]lastbetany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["신성동 편의점 앞 파라솔. 교복 차림 다겸이 휴대폰을 보며 다리를 떤다. 화면에 숫자가 빠르게 바뀐다. 당신을 알아보고 휴대폰을 엎는다. \"저번에 과학관에서 봤죠? 저기, 오만 원만 빌려줄 수 있어요? 내일 무조건 갚아요. 진짜 거의 다 땄거든요.\"", "A parasol outside a Sinseong-dong convenience store. Dagyeom, in a school uniform, jiggles a leg, staring at a phone. Numbers flicker fast on the screen. Spotting you, Dagyeom flips the phone face down. \"I saw you at the science center, right? Could you lend me fifty thousand won? I'll pay you back tomorrow for sure. I'm really close to winning it back.\""],
      [[["돈은 빌려줄 수 없다고 말하고, 편의점 음료를 사 와서 무슨 일인지만 묻는다", "Say you can't lend money, buy two drinks from the store, and just ask what's going on"], 1, ["다겸이 한참 캔만 굴린다. 그러다 휴대폰을 뒤집는다. 베팅 화면. \"처음엔 만 원이 삼만 원 됐어요. 그 뒤로는 계속 잃었어요. 반 애들한테 빌린 게... 칠십만 원쯤.\" 다겸이 처음으로 숫자를 소리 내 말한다. 말하고 나서 운다. \"엄마는 몰라요.\"", "Dagyeom rolls the can for a long time. Then turns the phone over. A betting screen. \"At first ten thousand turned into thirty. After that I just kept losing. What I owe kids in my class is... about seven hundred thousand.\" It's the first time Dagyeom has said the number out loud. Then the tears come. \"Mom doesn't know.\""]],
       [["화면을 보고, 이건 게임이 아니라 불법 도박이라고 차분히 말한 뒤 도박 문제 상담 전화 1336 이야기를 꺼낸다", "Look at the screen, calmly say this isn't a game but illegal gambling, and mention the 1336 gambling help line"], 1, ["\"도박이요? 저 그런 거 아닌데. 그냥 스포츠 맞히기...\" 다겸 목소리가 작아진다. 1336을 검색한 화면을 같이 본다. 청소년 상담, 익명, 무료. 다겸이 번호를 저장한다. 이름은 '1336'이 아니라 '과학 숙제'로. \"엄마가 볼까 봐요.\" 그래도 저장했다.", "\"Gambling? I'm not like that. It's just guessing sports...\" Dagyeom's voice gets smaller. You look at the search results for 1336 together. Youth counseling, anonymous, free. Dagyeom saves the number, not as \"1336\" but as \"Science homework.\" \"In case Mom sees.\" Still, it's saved."]],
       [["딱 이번 한 번이라며 오만 원을 빌려준다", "Lend the fifty thousand won, just this once"], 0, ["다겸 얼굴이 환해진다. \"내일 십만 원으로 갚을게요.\" 이십 분 뒤 문자가 온다. '다 잃었어요. 죄송해요. 진짜 내일 갚을게요.' 다음 날 다겸은 편의점 앞에 없다. 빚 목록에 당신 이름이 하나 늘었다.", "Dagyeom's face lights up. \"I'll pay you back a hundred thousand tomorrow.\" Twenty minutes later, a text: \"Lost it all. Sorry. I'll pay you back tomorrow, really.\" The next day Dagyeom isn't outside the store. Your name is one more line on the debt list."]]]],
    [["신성동 작은 도서관 구석. 다겸이 노트를 펴 놓고 있다. 휴대폰엔 반 친구들 문자가 쌓였다. '언제 줌?' '금요일까지 안 주면 담임한테 말함.' 다겸이 말한다. \"한 번만 크게 따면 다 갚을 수 있는데. 그게 제일 빠르잖아요.\"", "A corner of the small library in Sinseong-dong. Dagyeom has a notebook open. Texts from classmates pile up on the phone: \"When are you paying?\" \"If you don't pay by Friday I'm telling the homeroom teacher.\" Dagyeom says, \"If I win big just once, I can pay everyone back. That's the fastest way.\""],
      [[["노트에 빌린 사람, 금액, 날짜를 하나씩 적어 빚 목록부터 만들자고 한다", "Suggest starting a debt list in the notebook: who, how much, what date, one line at a time"], 1, ["열한 줄. 칠십삼만 원. 다겸이 맨 아래에 합계를 쓰고 한참 본다. \"생각보다 사람이 많네요.\" 그다음 칸을 만든다. '갚을 방법.' 용돈 매달 오만 원, 방학 때 할 수 있는 일. 처음으로 '한 번만 크게'가 아닌 줄이 생긴다.", "Eleven lines. Seven hundred thirty thousand won. Dagyeom writes the total at the bottom and stares at it. \"More people than I thought.\" Then makes a new column: \"How to pay back.\" Fifty thousand a month from allowance, work during vacation. For the first time, there's a line that isn't \"win big just once.\""]],
       [["지금 1336에 같이 전화해 보자고 한다. 말은 다겸이 하고, 당신은 옆에 있기만 한다", "Suggest calling 1336 together right now. Dagyeom does the talking, you just stay beside"], 1, ["도서관 계단참. 다겸이 휴대폰을 귀에 댄다. 처음 십 초는 아무 말도 못 한다. 상담사가 기다린다. 이윽고 다겸이 말한다. \"저 고2인데요.\" 이십 분 통화. 끊고 나서 다겸이 말한다. \"제가 이상한 게 아니래요. 원래 그렇게 만들어진 거래요. 다음 주에 대전센터 가서 얼굴 보고 이야기하기로 했어요.\"", "The library stairwell. Dagyeom holds the phone to their ear. For the first ten seconds, nothing comes out. The counselor waits. Finally Dagyeom says, \"I'm a high school junior.\" Twenty minutes. After hanging up, Dagyeom says, \"They said it's not that I'm weird. Those sites are built to do this. I'm going to the Daejeon center next week to talk in person.\""]],
       [["따서 갚는 것도 방법이니, 이번엔 작게만 걸어 보라고 한다", "Say winning it back is one way, so just bet small this time"], 0, ["다겸이 고개를 끄덕인다. \"작게요. 만 원만.\" 만 원이 이만 원이 된다. 다겸 눈이 커진다. 그리고 오만 원을 건다. 그날 밤 빚 목록에 한 줄이 더 생긴다. 다겸은 이제 당신에게 문자를 보내지 않는다.", "Dagyeom nods. \"Small. Just ten thousand.\" Ten thousand becomes twenty. Dagyeom's eyes go wide. Then bets fifty. That night, one more line goes on the debt list. Dagyeom stops texting you."]]]],
    [["토요일 저녁, 다겸네 아파트 앞 놀이터. 다겸이 그네에 앉아 있다. \"오늘 엄마한테 말하려고요. 근데 엄마 혼자 식당 일하면서 저 학원 보내는데. 이 말 하면 엄마가 무너질 것 같아요.\" 위층 창문에 불이 켜진다. 엄마가 왔다.", "Saturday evening, the playground outside Dagyeom's apartment. Dagyeom sits on a swing. \"I'm going to tell Mom today. But Mom works at a restaurant alone and still pays for my cram school. If I say this, I think Mom will fall apart.\" A window upstairs lights up. Mom is home."],
      [[["빚 목록과 상담 예약 문자를 같이 보여 주면, 문제만이 아니라 다겸이 시작한 것도 보일 거라고 한다", "Suggest showing the debt list and the counseling appointment text together, so Mom sees what Dagyeom has started, not just the problem"], 1, ["한 시간 뒤 다겸에게서 문자. '엄마가 울었어요. 근데 노트를 끝까지 넘겨 봤어요. 상담 같이 가재요.' 십 분 뒤 또 문자. '엄마가 칠십삼만 원 중에 반은 엄마가 먼저 갚고, 나머지는 제가 용돈으로 갚기로 했어요. 대신 휴대폰 결제는 엄마 걸로 잠가요.'", "An hour later, a text from Dagyeom: \"Mom cried. But Mom read the notebook all the way through. Mom wants to go to counseling together.\" Ten minutes later, another: \"Mom will pay half of the seven hundred thirty thousand first, and I'll pay back the rest from my allowance. But phone payments get locked to Mom's account.\""]],
       ["friend", 1, ["친구가 다겸 옆 그네에 앉는다. \"나도 고등학교 때 엄마한테 큰 거 하나 숨긴 적 있어. 말하기 전날이 제일 무서웠고, 말한 날 밤에 처음 잘 잤어.\" 다겸이 그네를 멈춘다. 셋이 같이 계단을 오른다. 현관 앞에서 다겸이 말한다. \"여기서부턴 혼자 할게요.\" 문이 닫힌다. 밤 열두 시, '잘게요' 문자가 온다.", "Your friend sits on the swing next to Dagyeom. \"I hid something big from my mom in high school too. The day before I told was the scariest. The night I told, I slept well for the first time.\" Dagyeom stops swinging. The three of you climb the stairs. At the front door, Dagyeom says, \"I'll do the rest alone.\" The door closes. At midnight, a text: \"Going to sleep.\""]],
       [["엄마한테는 말하지 말고, 빚은 몰래 알바해서 갚자고 한다", "Say not to tell Mom, and pay the debt back secretly with a part-time job"], 0, ["다겸이 밤에 전단지 알바를 시작한다. 학원을 빠진다. 학원에서 엄마에게 전화가 간다. 엄마가 다겸 휴대폰을 연다. 베팅 사이트가 열려 있다. 그날 밤 집에서 큰 소리가 난다. 다겸은 노트 이야기를 할 틈이 없었다.", "Dagyeom starts handing out flyers at night and skips cram school. The cram school calls Mom. Mom opens Dagyeom's phone. The betting site is open. That night there's shouting at home. Dagyeom never got the chance to mention the notebook."]]]],
    [["삼 주째. 밤 열한 시, 다겸에게서 문자. '지금 손가락이 사이트 주소를 치고 있어요. 지웠다 썼다 해요. 경기 시작 이십 분 전이에요.'", "Week three. 11 p.m., a text from Dagyeom: \"My fingers are typing the site address right now. Typing, deleting, typing. Twenty minutes until the game starts.\""],
      [[["경기 끝날 때까지 이십 분만 같이 전화로 아무 이야기나 하자고 한다", "Suggest staying on the phone together, talking about anything, just until the game is over"], 1, ["편의점 컵라면 순위, 과학관 공룡 뼈, 다겸이 좋아하는 별자리. 이십 분이 사십 분이 된다. 경기가 끝났다. 다겸이 말한다. \"결과 안 봤어요. 처음이에요.\" 다음 날 상담사가 다겸에게 알려 준다. 그 시간을 '파도'라고 부른다고. 파도는 지나간다고.", "Ranking convenience-store cup noodles, the dinosaur bones at the science center, Dagyeom's favorite constellation. Twenty minutes turns into forty. The game is over. Dagyeom says, \"I didn't check the score. First time ever.\" The next day the counselor tells Dagyeom that moment is called a wave. Waves pass."]],
       [["도박 사이트 차단 앱을 같이 깔고, 비밀번호는 엄마에게 맡기자고 한다", "Suggest installing a gambling-site blocker together, with Mom holding the password"], 1, ["다겸이 앱을 깔고 휴대폰을 엄마에게 내민다. 엄마가 비밀번호를 눌러 넣는다. 다겸이 시험 삼아 주소를 친다. '접속할 수 없는 사이트입니다.' 다겸이 피식 웃는다. \"이거 생각보다 기분 좋네요.\" 그날 밤 다겸은 그냥 잔다.", "Dagyeom installs the app and holds the phone out to Mom. Mom types in a password. Dagyeom types the address as a test. \"This site cannot be accessed.\" Dagyeom snorts a laugh. \"That feels better than I expected.\" That night, Dagyeom just goes to sleep."]],
       [["오늘 하루쯤은 괜찮다고, 대신 만 원만 걸라고 한다", "Say one night is fine, just bet ten thousand won"], 0, ["다음 날 아침 문자. '만 원이 아니었어요. 미안해요.' 빚 목록에 줄이 다시 늘었다. 다겸이 상담 예약을 미룬다. \"다시 처음부터라서 가기 싫어요.\"", "The next morning, a text: \"It wasn't ten thousand. Sorry.\" The debt list grows again. Dagyeom postpones the counseling appointment. \"I don't want to go since I'm back to square one.\""]]]],
    [["백 일째. 빚 목록 열한 줄 중 아홉 줄에 줄이 그어졌다. 다겸이 말한다. \"상담 선생님이 학교에서 이야기해 볼 생각 있냐고 물어봤어요. 반에 그 사이트 하는 애들 아직 많거든요. 근데 다들 저 알아보잖아요.\"", "Day one hundred. Nine of the eleven lines on the debt list are crossed out. Dagyeom says, \"The counselor asked if I'd ever want to talk about it at school. Lots of kids in my class still use those sites. But everyone would know it's me.\""],
      [[["이름을 밝히든 말든 다겸이 정하면 되고, 하고 싶은 말을 먼저 같이 적어 보자고 한다", "Say Dagyeom gets to decide whether to use their name, and suggest writing down what they want to say first"], 1, ["다겸이 쓴다. '만 원이 삼만 원이 되던 날이 제일 위험한 날이었어요. 빚 목록 첫 줄을 쓰는 게 제일 무서웠고요. 1336은 숙제 이름으로 저장해도 돼요.' 다음 주 학교 방송. 이름 없이, 다겸 목소리로. 방송이 끝나고 반에서 두 명이 다겸에게 조용히 묻는다. \"그 번호, 뭐라고 저장했다고?\"", "Dagyeom writes: \"The day ten thousand became thirty was the most dangerous day. Writing the first line of the debt list was the scariest. You can save 1336 under a homework name.\" The next week, on the school PA, no name, in Dagyeom's voice. Afterward, two classmates quietly ask Dagyeom, \"What did you say to save that number as?\""]],
       [["백 일 달력을 만들어, 남은 두 줄을 갚는 날을 같이 표시하자고 한다", "Suggest making a hundred-day calendar and marking the days the last two lines get paid off"], 1, ["달력 백 칸에 다겸이 날마다 작은 별을 그려 왔다. 비어 있는 칸은 없다. 그 옆에 새 달력. 첫 칸에 '남은 두 줄: 방학 첫 주.' 엄마가 냉장고에 달력을 붙인다. 엄마가 별 하나를 직접 그린다. \"오늘 거는 엄마가 그려 줄게.\"", "Dagyeom has drawn a small star in each of the hundred squares. Not one is empty. Next to it, a new calendar. First square: \"Last two lines: first week of vacation.\" Mom sticks it on the fridge and draws one star personally. \"I'll draw today's.\""]],
       [["백 일 버텼으니 이제 가끔은 재미로 해도 된다고 한다", "Say a hundred days is long enough, so now and then for fun is fine"], 0, ["다겸이 당신을 본다. 오래. \"상담 선생님이 그 말이 제일 위험하다고 했어요.\" 다겸이 달력을 가방에 넣고 일어선다. 그날 이후 다겸은 당신에게 별 사진을 보내지 않는다.", "Dagyeom looks at you. For a long time. \"The counselor said that's the most dangerous thing anyone can say.\" Dagyeom puts the calendar in a bag and stands up. After that, Dagyeom stops sending you photos of the stars."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.hundredcard) K.bag.ITEMS.hundredcard = { ic: "🎰", n: ["백 일 달력", "The hundred-day calendar"], price: 0, buff: 10, d: ["다겸이 날마다 별을 그린 달력을 한 장 복사해 준 것. 빈칸이 하나도 없다. 들고 있으면 10분 동안 XP +10%.", "A copy of the calendar where Dagyeom drew a star every day. Not one square is empty. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("las:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("lastbet:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🎰 신성동 편의점 앞, 교복 차림 다겸이 휴대폰을 엎는다. \"오만 원만 빌려줄 수 있어요? 진짜 거의 다 땄거든요.\"", "🎰 Outside a Sinseong-dong convenience store, Dagyeom in a school uniform flips a phone face down. \"Could you lend me fifty thousand won? I'm really close to winning it back.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "lastbet"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("hundredcard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("마지막 판은 없다", "There Is No Last Bet"));
      if (good) K.life?.add?.("social", 8);
      K.emit("lastBet", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🎰", color: "#c4b5fd", t: L("마지막 판은 없다", "There Is No Last Bet"), m: L(`${S.step + 1}/${N}장, 신성동 편의점 앞과 작은 도서관`, `Chapter ${S.step + 1}/${N}, Outside a Sinseong-dong convenience store and the small library`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lastbet"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🎰 마지막 판은 없다", "🎰 There Is No Last Bet"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("신성동 작은 도서관 게시판에 쪽지 한 장. '1336은 숙제 이름으로 저장해도 돼요.'", "A note on the Sinseong-dong small library board: \"You can save 1336 under a homework name.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orla:" + S.step + a) - mix("orla:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "lastbet-done";
            p.append(el("p", null, res.gift ? L("다겸이 달력 한 장을 복사해 건넨다. \"학생도 뭐 끊고 싶은 거 있으면 별 그려요. 생각보다 재밌어요.\"", "Dagyeom hands you a copy of a calendar page. \"If there's anything you want to quit, draw stars. It's more fun than you'd think.\"") : L("다겸이 말한다. \"돈은 안 빌려줘도 돼요. 그날 안 빌려준 게 제일 고마웠어요.\"", "Dagyeom says, \"You don't have to lend me money. Not lending it that day was what helped most.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.lastBet = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
