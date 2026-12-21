/* campus-halfmoon.js: 🌗 반달의 날. 관평동 아파트에 사는 열두 살 별하(지어낸 인물)의 동생 아토는 여덟 살, 발달장애가 있다. 엄마 아빠 하루는 아토에게 맞춰 돌아가고, 별하는 늘 "괜찮아"라고 말하는 쪽이다. 생일 파티는 아토가 소리를 지르면 끝나고, 과학 축제 발표는 아무도 보러 오지 못한다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 관평, 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 끝난 생일, 2장 별하만의 시간, 3장 반 친구들에게, 4장 식탁, 5장 과학 축제. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 moonbadge(반달 배지, 버프).
   이벤트 halfMoon {step, good, done, warm}
   API: KRPG.halfMoon = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.halfmoon.v1"  끄기 ?halfmoon=0, 시험 ?halfmoonany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]halfmoon=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.halfmoon.v1", ANY = /[?&]halfmoonany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관평동 아파트 놀이터. 열두 살 별하가 혼자 그네에 앉아 고깔모자를 손으로 접었다 편다. 집에서 생일 파티를 하다가 동생 아토가 풍선 터지는 소리에 놀라 귀를 막고 소리를 질렀다. 엄마 아빠가 아토를 안고 방으로 들어갔고, 친구들은 집에 갔다. 별하가 말한다. \"괜찮아요. 아토가 큰 소리 싫어하는 거 깜빡했어요. 제 잘못이에요.\"", "A playground in a Gwanpyeong-dong apartment complex. Twelve-year-old Byeolha sits alone on a swing, folding and unfolding a party hat. At the birthday party at home, a popping balloon startled Byeolha's younger sibling Ato, who covered their ears and screamed. Mom and Dad carried Ato to the bedroom, and the friends went home. Byeolha says, \"It's fine. I forgot Ato hates loud noises. My fault.\""],
      [[["\"네 잘못 아니야\" 하고, 오늘 생일인 사람이 별하라는 걸 다시 말해 준다. 그리고 그네를 밀어 준다", "Say, \"It's not your fault,\" remind Byeolha that today is Byeolha's birthday, then push the swing"], 1, ["별하가 그네에서 한참 흔들리다 말한다. \"제 생일인데 저 말고 다 아토 얘기만 했어요.\" 처음으로 '괜찮아요'가 아닌 말이다. 별하가 고깔모자를 다시 쓴다. \"케이크는 아직 안 먹었어요. 촛불도 안 껐고요.\"", "Byeolha swings a long time, then says, \"It was my birthday, but everybody only talked about Ato.\" The first thing Byeolha has said that isn't \"It's fine.\" Byeolha puts the party hat back on. \"I haven't had the cake yet. I didn't even blow out the candles.\""]],
       [["놀이터 벤치에서 편의점 컵케이크에 성냥 하나로 둘만의 생일을 다시 한다", "Redo the birthday, just the two of you, with a convenience-store cupcake and a single match on the playground bench"], 1, ["성냥불이 바람에 두 번 꺼지고 세 번째에 붙는다. 별하가 끄기 전에 묻는다. \"소원 크게 말해도 돼요? 아토 없을 때만 크게 말할 수 있어서.\" 별하가 외친다. \"과학 축제 발표 누가 꼭 봐 주면 좋겠다!\" 그리고 분다.", "The match goes out in the wind twice and lights on the third try. Before blowing, Byeolha asks, \"Can I say my wish out loud? I can only be loud when Ato isn't around.\" Byeolha shouts, \"I hope someone comes to see my science fair presentation!\" Then blows."]],
       [["동생이 힘든 거니 별하가 큰 쪽이니 이해해야 한다고 말한다", "Say Ato is the one struggling, so as the older one, Byeolha should understand"], 0, ["별하가 고개를 끄덕인다. \"알아요. 다들 그렇게 말해요.\" 그네에서 내려와 고깔모자를 쓰레기통에 넣는다. \"들어가 볼게요. 아토 진정시키는 거 제가 잘해요.\" 별하가 뛰어간다. 한 번도 뒤를 보지 않는다.", "Byeolha nods. \"I know. Everyone says that.\" Gets off the swing and drops the party hat in the trash. \"I'll head in. I'm good at calming Ato down.\" Byeolha runs off and never looks back."]]]],
    [["별하의 하루. 아침 일곱 시 아토 약 챙기기, 학교, 네 시 아토 치료실 같이 가기, 저녁엔 아토가 좋아하는 엘리베이터 오르내리기 열 번. 별하가 달력을 보여 준다. 별하 칸은 비어 있다. \"저는 시간이 남아서요.\"", "Byeolha's day: 7 a.m., help with Ato's medicine; school; 4 p.m., go along to Ato's therapy; in the evening, ride the elevator up and down ten times because Ato loves it. Byeolha shows you the calendar. Byeolha's own boxes are empty. \"I've got spare time, see.\""],
      [[["별하 칸에 일주일에 한 번, 별하만의 두 시간을 같이 정해 적는다. 하고 싶은 건 별하가 고르게", "Together, write two hours just for Byeolha into the calendar once a week, with Byeolha choosing what to do"], 1, ["별하가 한참 고민한다. 하고 싶은 게 바로 안 떠오른다. 그러다 쓴다. '목요일 4~6시: 관평 도서관 과학 코너.' 첫 목요일, 별하가 로켓 책을 열 권 쌓아 놓고 읽는다. 여섯 시에 일어서며 말한다. \"두 시간 엄청 길어요. 좋아요.\"", "Byeolha thinks for a long time; nothing comes to mind right away. Then writes: \"Thursdays 4-6: Gwanpyeong library science corner.\" On the first Thursday, Byeolha stacks ten rocket books and reads. Standing up at six, Byeolha says, \"Two hours is really long. I like it.\""]],
       [["관평동 장애인 가족 지원 센터에 '장애가 있는 동생을 둔 아이들 모임'이 있는지 같이 알아본다", "Look up with Byeolha whether the Gwanpyeong-dong family support center has a group for siblings of disabled kids"], 1, ["토요일 오전 모임이 있다. 열 살에서 열네 살까지 여섯 명. 첫날 별하는 말이 없다. 한 아이가 말한다. \"우리 동생은 마트에서 드러누워.\" 다른 아이. \"우리 동생은 문 다 닫고 다녀.\" 별하가 처음으로 웃는다. \"우리 아토는 엘리베이터 열 번.\" 다들 고개를 끄덕인다. 설명이 필요 없다.", "There's a Saturday morning group: six kids, ages ten to fourteen. Byeolha is silent the first day. One kid says, \"My little sibling lies down on the floor at the supermarket.\" Another: \"Mine shuts every door in the house.\" Byeolha laughs for the first time. \"My Ato does the elevator ten times.\" Everyone nods. No explanation needed."]],
       [["별하가 워낙 의젓하니 아토 돌보는 걸 하나 더 맡아도 되겠다고 칭찬한다", "Praise Byeolha for being so mature and suggest taking on one more part of Ato's care"], 0, ["별하가 웃으며 고개를 끄덕인다. 다음 주부터 저녁 목욕도 별하 몫이다. 별하의 달력은 더 빽빽해진다. 금요일, 별하가 학교 과학 축제 신청서를 접어서 서랍 맨 안쪽에 넣는다.", "Byeolha smiles and nods. Starting next week, evening baths are Byeolha's job too. The calendar gets more crowded. On Friday, Byeolha folds the school science fair sign-up form and shoves it to the back of a drawer."]]]],
    [["별하 반에서 누가 말했다. \"너네 동생 이상하더라. 엘리베이터에서 소리 지르던데.\" 다른 아이들이 웃었다. 별하는 같이 웃었다. 집에 와서 별하가 말한다. \"그냥 웃었어요. 설명하면 더 이상해 보일 것 같아서요.\"", "Someone in Byeolha's class said, \"Your sibling's weird. They were yelling in the elevator.\" The others laughed. Byeolha laughed along. At home Byeolha says, \"I just laughed. I thought explaining would make it weirder.\""],
      [[["반 아이들에게 할 말을 별하가 고르게 하고, 세 줄짜리 설명을 같이 써 본다", "Let Byeolha choose what to tell the class, and write a three-line explanation together"], 1, ["별하가 쓴다. '우리 동생 아토는 발달장애가 있어. 큰 소리가 아프게 들려서 소리를 질러. 엘리베이터를 좋아하는데 그건 너희가 놀이 기구 좋아하는 거랑 같아.' 다음 날 별하가 그 쪽지를 읽는다. 아까 웃던 아이가 묻는다. \"그럼 몇 층까지 좋아해?\" 별하가 대답한다. \"꼭대기. 십오 층.\"", "Byeolha writes: \"My sibling Ato has a developmental disability. Loud sounds hurt, so Ato screams. Ato loves elevators, the way you love amusement rides.\" The next day, Byeolha reads the note aloud. The kid who'd laughed asks, \"So which floor does Ato like?\" Byeolha answers, \"The top. Fifteen.\""]],
       ["friend", 1, ["친구가 말한다. \"엘리베이터 좋아하는 거, 그거 멋진 거 아니야? 연구단지에 엘리베이터 공학하는 데도 있어.\" 셋이 별하 과학 축제 주제를 정한다. '아토가 좋아하는 엘리베이터는 어떻게 멈출까.' 별하 눈이 커진다. \"아토 얘기로 발표해도 돼요? 창피한 거 아니고?\" 친구가 말한다. \"제일 잘 아는 걸 하는 거지.\"", "Your friend says, \"Loving elevators, isn't that cool? There's even a lab in the research complex that does elevator engineering.\" The three of you settle on Byeolha's science fair topic: \"How does the elevator Ato loves know where to stop?\" Byeolha's eyes go wide. \"I can present about Ato? It's not embarrassing?\" Your friend says, \"You're presenting what you know best.\""]],
       [["반 아이들 일은 선생님께 맡기고, 별하는 신경 쓰지 말라고 한다", "Say to leave it to the teacher and that Byeolha shouldn't worry about classmates"], 0, ["선생님이 반 전체에 '장애 이해 교육'을 한다. 영상 하나, 십오 분. 아이들이 별하를 힐끔 본다. 쉬는 시간에 누가 묻는다. \"그거 너네 동생 얘기지?\" 별하가 대답하지 않는다. 그날부터 별하는 반에서 아토 이름을 꺼내지 않는다.", "The teacher gives the whole class a disability awareness lesson: one video, fifteen minutes. The kids keep glancing at Byeolha. At recess someone asks, \"That was about your sibling, right?\" Byeolha doesn't answer, and stops mentioning Ato in class from that day on."]]]],
    [["저녁 식탁. 아토가 밥 한 숟갈마다 일어나 부엌을 한 바퀴 돈다. 엄마 아빠 눈이 아토를 따라간다. 별하가 숟가락을 내려놓고 말을 꺼냈다가 삼킨다. 과학 축제는 다음 주 토요일 오후 두 시. 아토 치료 시간과 겹친다.", "The dinner table. With every spoonful, Ato gets up and laps the kitchen. Mom's and Dad's eyes follow Ato. Byeolha puts the spoon down, starts to say something, and swallows it. The science fair is next Saturday at 2 p.m., the same time as Ato's therapy."],
      [[["식사 뒤 별하가 엄마 아빠에게 직접 말할 수 있게, 아토를 데리고 엘리베이터 열 번을 대신 타 준다", "After dinner, take Ato for the ten elevator rides yourself, so Byeolha can talk to Mom and Dad directly"], 1, ["엘리베이터 열 번. 아토가 층수 버튼 불빛을 하나하나 만진다. 돌아오니 식탁에 셋이 앉아 있다. 엄마 눈이 빨갛다. 아빠가 말한다. \"별하가 말해 줄 때까지 몰랐어. 아니, 알면서 미뤘다.\" 아빠가 달력에 쓴다. '토 2시 별하 발표. 아빠.'", "Ten elevator rides. Ato touches each glowing floor button. When you return, the three are sitting at the table. Mom's eyes are red. Dad says, \"We didn't know until Byeolha told us. No, we knew and kept putting it off.\" Dad writes on the calendar: \"Sat 2 p.m. Byeolha's presentation. Dad.\""]],
       [["엄마 아빠에게 별하 달력 이야기를 해도 되는지 별하에게 먼저 묻고, 별하가 정한 만큼만 같이 말한다", "Ask Byeolha first whether you can mention the calendar to Mom and Dad, then say only as much as Byeolha decides"], 1, ["별하가 말한다. \"달력은 보여 줘도 돼요. 토요일 모임 얘기는 제가 할게요.\" 엄마가 빈 칸뿐인 별하 달력을 한참 본다. 그리고 묻는다. \"토요일 두 시에 뭐 있니?\" 별하가 발표 이야기를 한다. 엄마가 아토 치료사에게 시간을 바꿀 수 있는지 문자를 보낸다.", "Byeolha says, \"You can show the calendar. I'll tell them about the sibling group.\" Mom stares at Byeolha's calendar, empty except for Ato. Then asks, \"What's happening Saturday at two?\" Byeolha tells Mom about the presentation. Mom texts Ato's therapist to ask about moving the session."]],
       [["별하 대신 엄마 아빠에게 별하가 얼마나 참고 있는지 길게 이야기한다", "Speak to Mom and Dad on Byeolha's behalf, at length, about how much Byeolha has been holding in"], 0, ["엄마 아빠가 미안하다고 한다. 별하에게 계속 미안하다고 한다. 별하가 손을 젓는다. \"아니에요, 진짜 괜찮아요.\" 다시 '괜찮아요'로 돌아갔다. 발표 이야기는 끝내 나오지 않는다.", "Mom and Dad apologize, and keep apologizing to Byeolha. Byeolha waves it off. \"No, really, it's fine.\" Back to \"It's fine.\" The presentation never comes up."]]]],
    [["관평동 과학 축제, 토요일 두 시. 별하 부스에는 종이 상자로 만든 엘리베이터 모형과 '아토가 좋아하는 엘리베이터는 어떻게 멈출까'라는 판. 아빠가 맨 앞에 서 있다. 별하가 떨리는 손으로 첫 장을 넘긴다.", "The Gwanpyeong-dong science fair, Saturday at two. At Byeolha's booth: a cardboard elevator model and a board reading \"How does the elevator Ato loves know where to stop?\" Dad stands in the front row. Byeolha turns the first page with a shaking hand."],
      [[["발표가 끝날 때까지 아토 이야기 대신 별하 이야기에 박수를 친다. 질문도 별하에게만", "Until it's over, applaud Byeolha's work rather than the Ato angle, and direct every question to Byeolha"], 1, ["\"층마다 센서가 있고, 무게도 재요.\" 당신이 묻는다. \"무게는 왜 재?\" 별하가 신나서 설명한다. 정원 초과 경보, 속도 조절. 아빠가 사진을 찍다 말고 듣는다. 끝나고 심사 선생님이 별하 이름을 따로 적는다. 별하가 말한다. \"제 이야기만 물어봐 줘서 좋았어요.\"", "\"Every floor has a sensor, and it measures weight too.\" You ask, \"Why weight?\" Byeolha lights up explaining: overload alarms, speed control. Dad stops taking photos just to listen. Afterward a judge writes Byeolha's name down separately. Byeolha says, \"I liked that you only asked about my stuff.\""]],
       [["축제가 끝날 무렵, 치료를 마친 엄마와 아토가 오면 아토 차례로 모형 엘리베이터 버튼을 누르게 한다", "Near the end, when Mom and Ato arrive after therapy, let Ato have a turn pressing the model elevator's button"], 1, ["아토가 귀마개를 하고 들어온다. 모형 버튼을 누른다. 종이 상자가 실에 끌려 올라간다. 아토가 손뼉을 친다. 열 번. 별하가 아토 옆에서 말한다. \"내가 만든 거야.\" 엄마가 그 순간 둘을 같이 찍는다. 별하가 그 사진을 반달 모양 배지로 만들어 가방에 단다. 반은 별하, 반은 아토.", "Ato comes in wearing earmuffs and presses the model's button. The cardboard box rises on its string. Ato claps. Ten times. Standing beside Ato, Byeolha says, \"I made this.\" Mom photographs the two of them right then. Byeolha turns that photo into a half-moon badge for the backpack. Half Byeolha, half Ato."]],
       [["발표 시간에 아토가 오면 시끄러울 수 있으니 엄마에게 오지 말라고 미리 전한다", "Since Ato might be noisy during the presentation, tell Mom ahead of time not to come"], 0, ["발표는 조용히 끝난다. 아빠가 박수를 친다. 별하가 휴대폰을 본다. 엄마 문자. '아토랑 밖에서 기다릴게. 잘했어.' 별하가 문밖을 본다. 유리 너머 아토가 엘리베이터 쪽만 바라보고 있다. 별하 표정이 어정쩡하다.", "The presentation ends quietly. Dad claps. Byeolha checks the phone. A text from Mom: \"Ato and I are waiting outside. Great job.\" Byeolha looks toward the door. Through the glass, Ato is gazing only at the elevators. Byeolha's face can't settle on an expression."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.moonbadge) K.bag.ITEMS.moonbadge = { ic: "🌗", n: ["반달 배지", "The half-moon badge"], price: 0, buff: 10, d: ["별하가 만든 반달 배지. 반은 별하, 반은 아토. 들고 있으면 10분 동안 XP +10%.", "A half-moon badge Byeolha made: half Byeolha, half Ato. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("hal:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("halfmoon:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌗 관평동 놀이터, 열두 살 별하가 혼자 그네에 앉아 고깔모자를 접었다 편다. \"괜찮아요. 제 잘못이에요.\"", "🌗 On a Gwanpyeong-dong playground, twelve-year-old Byeolha sits alone on a swing, folding and unfolding a party hat. \"It's fine. My fault.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "halfmoon"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("moonbadge", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("반달의 날", "Half-Moon Day"));
      if (good) K.life?.add?.("social", 8);
      K.emit("halfMoon", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌗", color: "#e9d5ff", t: L("반달의 날", "Half-Moon Day"), m: L(`${S.step + 1}/${N}장, 관평동 아파트 놀이터와 과학 축제`, `Chapter ${S.step + 1}/${N}, A Gwanpyeong-dong apartment playground and the science fair`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "halfmoon"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌗 반달의 날", "🌗 Half-Moon Day"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관평동 아파트 엘리베이터 안에 아이 글씨 안내문. '이 엘리베이터는 층마다 센서가 있고 무게를 잽니다. 조사: 별하, 도움: 아토.'", "A sign in a kid's handwriting inside a Gwanpyeong-dong apartment elevator: \"This elevator has a sensor on every floor and measures weight. Research: Byeolha. Assistant: Ato.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평, 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong or Jeonmin and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orha:" + S.step + a) - mix("orha:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "halfmoon-done";
            p.append(el("p", null, res.gift ? L("별하가 반달 배지 하나를 더 만들어 건넨다. \"반은 너. 반은 네가 챙기는 누군가.\"", "Byeolha makes one more half-moon badge and hands it over. \"Half is you. Half is whoever you look after.\"") : L("별하가 로켓 책 한 권을 빌려준다. \"목요일 두 시간, 아직 지켜요. 같이 정해 줘서 고마워요.\"", "Byeolha lends you a rocket book. \"I still keep my two Thursday hours. Thanks for setting them with me.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.halfMoon = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
