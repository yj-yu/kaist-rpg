/* campus-fifteengram.js: 🍭 열다섯 그램. 관저동에 사는 열한 살 찬솔(모두 지어낸 인물)은 석 달 전 1형 당뇨 진단을 받았다. 팔에 붙인 연속 혈당 측정기를 긴소매로 가리고, 손가락 채혈은 화장실에 숨어서 한다. 찬솔 엄마, 보건 선생님, 주인공과 함께 2박 3일 수련회에 가기까지의 시내 이야기 다섯 장.
   - 버스로 도안 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 놀이터의 식은땀, 2장 팔에 붙은 작은 원, 3장 친구 생일 케이크, 4장 수련회 계획표, 5장 석 달 뒤 가족 모임. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 juicepouch(찬솔의 비상 주스, 버프).
   이벤트 fifteenGram {step, good, done, warm}
   API: KRPG.fifteenGram = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.fifteengram.v1"  끄기 ?fifteengram=0, 시험 ?fifteengramany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]fifteengram=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.fifteengram.v1", ANY = /[?&]fifteengramany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관저동 아파트 놀이터, 늦은 오후. 축구공을 차던 찬솔이 벤치에 털썩 앉는다. 얼굴이 하얗고 이마에 식은땀이 맺혀 있다. 손이 떨린다. 찬솔이 긴소매 위로 팔을 누른다. \"괜찮아요. 그냥... 배고파서.\" 소매 밑에서 휴대폰 알림음 같은 게 삐삐 운다.", "A Gwanjeo-dong apartment playground, late afternoon. Chansol, who was kicking a soccer ball, drops onto a bench. Pale face, cold sweat on the forehead, shaking hands. Chansol presses an arm through a long sleeve. \"I'm fine. Just... hungry.\" Something under the sleeve beeps like a phone alert."],
      [[["\"저혈당이야? 단 거 있어?\" 하고 묻고, 주머니 속 주스를 꺼내게 해 15분 뒤 다시 재자고 한다", "Ask, \"Low blood sugar? Got anything sweet?\" Help Chansol get out the juice in their pocket, then recheck in fifteen minutes"], 1, ["찬솔이 놀란 눈으로 본다. 주머니에서 작은 주스 팩을 꺼내 빨대를 꽂는다. 다 마신다. 둘이 벤치에 앉아 기다린다. 15분. 찬솔이 소매를 걷고 휴대폰을 팔에 갖다 댄다. 숫자가 뜬다. 82. \"올라갔다.\" 찬솔이 처음으로 웃는다. \"다들 이거 모르던데.\"", "Chansol looks at you, surprised, then pulls a small juice pouch from a pocket and pokes in the straw. Drinks it all. You sit on the bench and wait. Fifteen minutes. Chansol rolls up the sleeve and holds the phone to the arm. A number: 82. \"It went up.\" Chansol smiles for the first time. \"Nobody else knew about this.\""]],
       [["찬솔에게 엄마 번호를 묻고, 엄마에게 전화하면서 옆을 지킨다", "Ask for Chansol's mom's number and stay close while you call"], 1, ["엄마가 바로 받는다. \"주스 먹으라고 해 주세요! 오른쪽 주머니에 있어요.\" 찬솔이 주스를 마신다. 십 분 뒤 엄마가 뛰어온다. 찬솔 팔의 숫자를 확인하고 숨을 내쉰다. \"고마워요. 석 달 전에 1형 당뇨 진단을 받았어요. 아직 둘 다 서툴러요.\"", "Mom picks up at once. \"Tell Chansol to drink the juice! Right pocket.\" Chansol drinks it. Ten minutes later Mom comes running, checks the number on Chansol's arm, and breathes out. \"Thank you. Type 1 diabetes, diagnosed three months ago. We're both still learning.\""]],
       [["어지러우면 집에 가서 쉬자며 찬솔을 부축해 걷기 시작한다", "Say if you're dizzy let's get you home to rest, and start walking Chansol there"], 0, ["몇 걸음 만에 찬솔이 주저앉는다. 손이 더 떨린다. 지나가던 주민이 소리친다. \"주머니에 뭐 있니? 단 거!\" 주스를 마시고 나서야 찬솔 얼굴에 핏기가 돈다. 걸으면 혈당이 더 떨어진다는 걸 그때 안다.", "A few steps in, Chansol sinks to the ground, hands shaking harder. A passing neighbor calls out, \"Anything in your pocket? Something sweet!\" Only after the juice does color come back to Chansol's face. That's when you learn that walking drops blood sugar further."]]]],
    [["여름, 찬솔 반 체육 시간. 다들 반소매인데 찬솔만 긴소매다. 팔에 붙인 동전만 한 연속 혈당 측정기를 가리려고. 같은 반 아이가 소매를 잡아당긴다. \"너 팔에 그거 뭐야? 다쳤어?\" 찬솔이 팔을 확 빼고 화장실로 간다. 찬솔 엄마가 한숨을 쉰다. \"손가락 채혈도 화장실에 숨어서 해요.\"", "Summer, Chansol's PE class. Everyone's in short sleeves except Chansol, to hide the coin-sized continuous glucose monitor on one arm. A classmate tugs the sleeve. \"What's that on your arm? You hurt?\" Chansol yanks the arm away and heads for the bathroom. Chansol's mom sighs. \"The finger pricks happen hiding in the bathroom too.\""],
      [[["찬솔이 원하면, '내 팔의 작은 원' 그림 설명서를 같이 만들어 반에서 보여 주자고 한다", "Suggest, if Chansol wants, making an illustrated explainer, \"The Little Circle on My Arm,\" to show the class"], 1, ["찬솔이 한참 고민하다 연필을 든다. '이건 혈당을 재는 기계예요. 아프지 않아요. 떼면 안 돼요. 내가 주스를 먹으면 장난치는 게 아니라 약 먹는 거예요.' 마지막 장에 축구공을 그린다. '나는 축구를 좋아해요.' 다음 주 발표 뒤, 아까 그 아이가 묻는다. \"그럼 나도 너 주스 들고 다녀 줄까?\"", "After a long think, Chansol picks up a pencil. \"This machine measures blood sugar. It doesn't hurt. Don't pull it off. When I drink juice I'm not goofing off, it's medicine.\" On the last page, a soccer ball: \"I like soccer.\" After the presentation the next week, the same classmate asks, \"Want me to carry a juice for you too?\""]],
       [["측정기 위에 붙이는 무늬 패치를 찬솔이 직접 고르러 같이 가자고 한다", "Offer to go with Chansol to pick out a patterned cover patch for the monitor"], 1, ["찬솔이 축구공 무늬를 고른다. 측정기 위에 붙이니 작은 공 하나가 팔에 붙은 것 같다. 다음 날 찬솔이 반소매를 입는다. 아이들이 \"그거 어디서 샀어?\" 하고 묻는다. 찬솔이 처음으로 팔을 내민다. \"이거 기계야. 만지지만 마.\"", "Chansol picks a soccer-ball pattern. Stuck over the monitor, it looks like a little ball on the arm. The next day Chansol wears short sleeves. Kids ask, \"Where'd you get that?\" For the first time Chansol holds the arm out. \"It's a machine. Just don't touch it.\""]],
       [["놀림받기 싫으면 당분간 긴소매를 입는 게 낫겠다고 한다", "Say long sleeves are better for now if Chansol doesn't want teasing"], 0, ["찬솔이 고개를 끄덕인다. 삼십 도가 넘는 날에도 긴소매다. 땀에 측정기가 들뜬다. 결국 떨어진다. 새 측정기를 붙이려면 엄마가 학교에 와야 한다. 반 아이들이 그 모습을 본다.", "Chansol nods. Long sleeves even on days over thirty degrees. Sweat loosens the monitor until it falls off. To attach a new one Mom has to come to school, and the whole class watches."]]]],
    [["토요일, 같은 반 친구 생일 잔치. 큰 초코 케이크가 나온다. 찬솔이 접시를 받다 멈춘다. 찬솔 엄마는 아직 일하는 중이다. 찬솔이 작게 말한다. \"케이크 먹으면 인슐린 맞아야 하는데, 몇 그램인지 모르겠어요.\"", "Saturday, a classmate's birthday party. A big chocolate cake comes out. Chansol stops, plate in hand. Mom is still at work. Chansol says quietly, \"If I eat cake I need insulin, but I don't know how many grams it is.\""],
      [[["케이크 상자의 영양 표시를 같이 보고 한 조각 탄수화물을 계산해 엄마에게 문자로 확인받자고 한다", "Read the nutrition label on the cake box together, work out one slice's carbs, and text Mom to confirm"], 1, ["'한 판 360그램, 여덟 조각.' 찬솔이 휴대폰 계산기를 두드린다. \"한 조각 45.\" 엄마에게 문자. 답장. '맞아. 잘했어. 인슐린 넣고 맛있게 먹어.' 찬솔이 펜형 주사를 꺼낸다. 이번엔 화장실에 가지 않는다. 식탁 옆에서 1초. 그리고 케이크를 먹는다.", "\"Whole cake 360 grams, eight slices.\" Chansol taps the phone calculator. \"Forty-five a slice.\" A text to Mom. Reply: \"Right. Well done. Do your insulin and enjoy it.\" Chansol takes out the insulin pen. This time not in the bathroom: one second, right by the table. Then cake."]],
       ["friend", 1, ["친구가 케이크를 자르며 조각마다 쪽지를 꽂는다. '이 조각 탄수화물 45그램.' 아이들이 신기해서 너도나도 자기 조각 그램 수를 외친다. 계산이 놀이가 된다. 찬솔이 가장 빨리 맞힌다. 생일 주인공이 말한다. \"내년엔 찬솔이가 케이크 잘라.\"", "Your friend cuts the cake and tucks a note into each slice: \"This slice: 45 g carbs.\" The kids are fascinated and start calling out grams for their own slices. Counting becomes a game, and Chansol is fastest. The birthday kid says, \"Next year Chansol cuts the cake.\""]],
       [["찬솔은 단 걸 못 먹으니 과일을 따로 챙겨 주자고 한다", "Say Chansol can't have sweets, so set aside some fruit instead"], 0, ["찬솔 앞에만 사과 접시가 놓인다. 아이들이 케이크를 먹는 동안 찬솔은 사과를 씹는다. 사과도 탄수화물이다. 집에 와서 엄마에게 말한다. \"나만 달랐어.\" 1형 당뇨는 계산하면 케이크를 먹을 수 있다는 걸, 그날 밤 엄마에게 듣는다.", "A plate of apple slices goes in front of Chansol alone. While the others eat cake, Chansol chews apple, which has carbs too. At home Chansol tells Mom, \"I was the only different one.\" That night you hear from Mom that with counting, a kid with type 1 can eat cake."]]]],
    [["가을, 2박 3일 수련회 안내문. 찬솔이 가고 싶어 한다. 엄마는 잠을 못 잔다. \"밤에 혈당이 떨어지면 누가 깨워요? 알람을 누가 들어요?\" 보건 선생님이 학교 상담실에서 둘을 기다린다. 탁자에 빈 종이 한 장.", "Autumn: a notice for a three-day school camp. Chansol wants to go. Mom isn't sleeping. \"If blood sugar drops at night, who wakes up? Who hears the alarm?\" The school nurse waits for both of them in the counseling room, a blank sheet on the table."],
      [[["시간대별 계획표를 같이 짜자고 한다. 밤 알람은 누가 받는지, 주스는 어디 두는지, 엄마에게 언제 문자하는지", "Suggest building an hour-by-hour plan together: who gets the night alarm, where the juice goes, when to text Mom"], 1, ["종이가 칸으로 찬다. '밤 알람: 담임 휴대폰과 엄마 휴대폰 둘 다.' '주스: 베개 밑, 가방 앞주머니, 선생님 가방.' '아침 7시: 엄마에게 숫자 문자.' 엄마가 종이를 접어 지갑에 넣는다. 찬솔이 묻는다. \"그럼 나 가도 돼?\" 엄마가 고개를 끄덕인다.", "The sheet fills with boxes. \"Night alarm: homeroom teacher's phone and Mom's phone both.\" \"Juice: under the pillow, bag front pocket, teacher's bag.\" \"7 a.m.: text Mom the number.\" Mom folds the sheet into a wallet. Chansol asks, \"So can I go?\" Mom nods."]],
       [["수련회 전에 찬솔이 집 밖에서 하룻밤 혼자 해 보는 연습을 하자고 한다. 할머니 집에서", "Suggest a practice night away before camp, at Grandma's place, with Chansol handling it alone"], 1, ["할머니 집의 밤. 찬솔이 스스로 저녁 탄수화물을 계산하고 인슐린을 넣는다. 새벽 세 시, 알람. 찬솔이 일어나 주스를 마신다. 다시 잔다. 아침에 엄마에게 문자. '새벽에 68. 주스 먹음. 지금 110.' 엄마가 그 문자를 캡처해 보건 선생님에게 보낸다. '해냈어요.'", "A night at Grandma's. Chansol counts the dinner carbs and does the insulin alone. 3 a.m.: alarm. Chansol gets up, drinks a juice, goes back to sleep. Morning text to Mom: \"68 at dawn. Had juice. 110 now.\" Mom screenshots it and sends it to the school nurse: \"Chansol did it.\""]],
       [["이번엔 위험하니 수련회는 다음에 가자고 한다", "Say it's too risky this time; go to camp another year"], 0, ["찬솔은 집에 남는다. 반 단톡방에 수련회 사진이 올라온다. 캠프파이어, 장기 자랑, 밤새 떠든 방. 찬솔이 휴대폰을 엎어 놓는다. 그 주 내내 측정기 소매를 내리고 다닌다.", "Chansol stays home. Camp photos fill the class group chat: campfire, talent show, a room up all night talking. Chansol turns the phone face down, and all week keeps the sleeve pulled over the monitor."]]]],
    [["석 달 뒤. 찬솔이 수련회 캠프파이어 사진을 보여 준다. 반소매 팔에 축구공 패치. 보건 선생님이 말한다. \"관저에 올해 1형 당뇨 진단받은 아이가 둘 더 있어요. 한 아이는 일곱 살. 엄마가 매일 울어요.\"", "Three months later Chansol shows you a campfire photo from camp: short sleeves, soccer-ball patch on the arm. The school nurse says, \"Two more kids in Gwanjeo were diagnosed with type 1 this year. One is seven. The mom cries every day.\""],
      [[["관저 도서관 세미나실에서 '1형 가족 모임'을 열고, 찬솔이 손가락 채혈을 직접 보여 주자고 한다", "Suggest a \"type 1 family circle\" in the Gwanjeo library seminar room, with Chansol demonstrating a finger prick"], 1, ["일곱 살 아이가 엄마 뒤에 숨어 있다. 찬솔이 자기 손가락을 내민다. 딸깍. \"봐, 개미가 문 것만큼. 이건 내 숫자야. 너도 해 봐.\" 아이가 손을 내민다. 딸깍. 울지 않는다. 그 엄마가 찬솔 엄마 손을 잡는다. 계획표 종이가 복사기로 스무 장 복사된다.", "The seven-year-old hides behind their mom. Chansol holds out a finger. Click. \"See, like an ant bite. That's my number. Your turn.\" The kid holds out a hand. Click. No tears. That mom grabs Chansol's mom's hand. The plan sheet goes through the copier, twenty copies."]],
       [["찬솔의 그림 설명서와 비상 주스 주머니를 관저 초등학교 보건실마다 두자고 한다", "Suggest putting Chansol's illustrated explainer and an emergency juice pouch in every Gwanjeo elementary school nurse's office"], 1, ["보건 선생님이 학교 셋에 연락한다. 비상 주머니마다 찬솔 글씨 쪽지가 들어간다. '떨리면 이거 마시고 15분 기다려. 너 잘못 아니야.' 한 달 뒤 다른 학교 보건 선생님의 문자. '오늘 주머니를 처음 썼어요. 아이가 쪽지를 읽고 웃었대요.'", "The school nurse calls three schools. Every emergency pouch gets a note in Chansol's handwriting: \"If you're shaking, drink this and wait fifteen minutes. It's not your fault.\" A month later, a text from another school's nurse: \"We used a pouch for the first time today. The kid read the note and smiled.\""]],
       [["찬솔 이야기를 지역 방송에 제보해 널리 알리자고 한다", "Suggest pitching Chansol's story to the local news to spread the word"], 0, ["방송이 나간다. '어린 당뇨 환자의 눈물겨운 하루.' 찬솔은 화면 속에서 울고 있는 아이가 된다. 다음 날 반 아이들이 찬솔을 조심스럽게 대한다. 찬솔이 엄마에게 말한다. \"나 안 불쌍한데.\"", "It airs: \"A Child Patient's Heartbreaking Day.\" On screen Chansol becomes a crying kid. The next day classmates tiptoe around Chansol. Chansol tells Mom, \"I'm not pitiful.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.juicepouch) K.bag.ITEMS.juicepouch = { ic: "🍭", n: ["찬솔의 비상 주스", "Chansol's emergency juice"], price: 0, buff: 10, d: ["찬솔 글씨 쪽지가 붙은 작은 주스 팩. '떨리면 이거 마시고 15분 기다려.' 들고 있으면 10분 동안 XP +10%.", "A small juice pouch with a note in Chansol's handwriting: \"If you're shaking, drink this and wait fifteen minutes.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("fif:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("fifteengram:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍭 관저동 놀이터, 축구공을 차던 찬솔이 벤치에 주저앉는다. 긴소매 밑에서 삐삐 소리가 난다.", "🍭 At a Gwanjeo-dong playground, Chansol drops onto a bench mid-game. Something under the long sleeve beeps."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "fifteengram"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("juicepouch", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("열다섯 그램", "Fifteen Grams"));
      if (good) K.life?.add?.("social", 8);
      K.emit("fifteenGram", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍭", color: "#f9a8d4", t: L("열다섯 그램", "Fifteen Grams"), m: L(`${S.step + 1}/${N}장, 관저동 놀이터와 초등학교 보건실`, `Chapter ${S.step + 1}/${N}, A Gwanjeo-dong playground and an elementary school nurse's office`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "fifteengram"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍭 열다섯 그램", "🍭 Fifteen Grams"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관저 도서관 세미나실, 달마다 '1형 가족 모임'. 탁자 위에 주스 팩과 계획표 복사본이 쌓여 있다.", "Every month in the Gwanjeo library seminar room, the \"type 1 family circle.\" Juice pouches and copies of the plan sheet are stacked on the table."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orfi:" + S.step + a) - mix("orfi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "fifteengram-done";
            p.append(el("p", null, res.gift ? L("찬솔이 주스 팩 하나를 내민다. \"당신도 하나 들고 다녀요. 누가 떨면 주면 돼요.\"", "Chansol holds out a juice pouch. \"You carry one too. If someone's shaking, give it to them.\"") : L("찬솔 엄마가 말한다. \"대신 다 해 주지 말고, 찬솔이 계산하는 걸 기다려 주면 돼요.\"", "Chansol's mom says, \"Don't do it all for Chansol. Just wait while Chansol does the math.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.fifteenGram = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
