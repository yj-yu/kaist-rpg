/* campus-cradle.js: 🥛 열아홉의 첫 돌. 은행동 반지하 원룸에서 여덟 달 된 은새를 혼자 키우는 열아홉 살 차온(모두 지어낸 인물). 어디를 가도 "보호자는요?" 소리를 듣는다. 은새 첫돌까지, 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 대흥, 은행, 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 소아과 접수대, 2장 골목 카페 면접, 3장 으능정이 거리의 동창들, 4장 새벽 세 시의 열, 5장 첫돌. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 milkcard(열 날 때 순서 카드, 버프).
   이벤트 cradleYear {step, good, done, warm}
   API: KRPG.cradleYear = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.cradle.v1"  끄기 ?cradle=0, 시험 ?cradleany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cradle=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.cradle.v1", ANY = /[?&]cradleany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["은행동 소아과 대기실. 옆자리에서 아기띠를 멘 앳된 얼굴이 접수대 앞에 서 있다. 아기는 열로 볼이 빨갛다. 간호사가 말한다. \"동생이에요? 보호자분은 안 오셨어요? 부모님이 같이 오셔야 해요.\" 차온이 입을 열었다 닫는다. 뒤에 선 사람들이 쳐다본다.", "A pediatric clinic in Eunhaeng-dong. A young face wearing a baby carrier stands at the front desk. The baby's cheeks are red with fever. The nurse says, \"Is this your little sibling? Didn't a guardian come? A parent needs to be here.\" Chaon opens their mouth, then closes it. The people in line are staring."],
      [[["기저귀 가방을 대신 들어 주며 한 걸음 옆에 서고, 차온이 직접 말할 때까지 기다린다", "Hold the diaper bag, stand a step to the side, and wait until Chaon speaks for themself"], 1, ["차온이 숨을 고른다. \"제가 엄마 아빠예요. 둘 다요. 은새 보호자 저예요.\" 휴대폰으로 아기 수첩을 연다. 간호사가 잠깐 멈췄다가 고개를 숙인다. \"죄송해요. 은새 체온 재 볼게요.\" 진료가 끝나고 차온이 말한다. \"맨날 이래요. 오늘은 제가 말했네요.\"", "Chaon takes a breath. \"I'm the parent. Both of them. I'm Eunsae's guardian.\" Chaon opens the baby's health record on their phone. The nurse pauses, then bows a little. \"I'm sorry. Let's take Eunsae's temperature.\" After the appointment Chaon says, \"It's like this every time. Today I said it myself.\""]],
       [["차온에게, 접수할 때 먼저 보여 줄 수 있게 아기 수첩과 신분증을 휴대폰 첫 화면에 모아 두자고 한다", "Suggest to Chaon putting the baby's health record and ID together on the phone's home screen, to show first at check-in"], 1, ["대기실 의자에서 같이 정리한다. 첫 화면에 '은새' 폴더 하나. 예방접종 기록, 모바일 신분증, 가족관계 증명서. 다음 사람 접수 때 차온이 휴대폰부터 내민다. 간호사가 보고 바로 체온계를 든다. 차온이 작게 말한다. \"설명 안 해도 되네.\"", "You sort it out together on the waiting-room chairs. One folder on the home screen: \"Eunsae.\" Vaccination records, mobile ID, family certificate. At the next check-in, Chaon holds out the phone first. The nurse looks and reaches straight for the thermometer. Chaon says quietly, \"I didn't have to explain.\""]],
       [["\"제가 보호자예요\" 하고 대신 나서서 접수를 끝낸다", "Step in, say \"I'm the guardian,\" and finish check-in yourself"], 0, ["접수는 빨리 끝난다. 그런데 진료실에서 의사가 당신에게만 설명한다. 해열제 용량, 다음 내원 날짜. 차온은 은새를 안고 옆에 서 있다. 병원을 나와 차온이 말한다. \"약 몇 미리라고 했어요? 저 못 들었어요.\"", "Check-in goes fast. But in the exam room, the doctor explains everything only to you. Fever medicine dosage, the next visit date. Chaon stands to the side holding Eunsae. Outside, Chaon asks, \"How many milliliters did they say? I didn't catch it.\""]]]],
    [["은행동 골목 카페. 차온이 알바 면접을 본다. 진숙 사장님이 이력서를 넘기다 묻는다. \"저녁 다섯 시부터 열 시까지 되죠? 다들 그 시간이 제일 바빠.\" 어린이집은 네 시 반에 끝난다. 차온 무릎 위, 은새 사진이 붙은 휴대폰이 엎어져 있다.", "A café in an Eunhaeng-dong alley. Chaon is interviewing for a part-time job. Owner Jinsuk flips through the résumé. \"You can do five to ten in the evening, right? That's our busiest stretch.\" Daycare ends at 4:30. On Chaon's knee, a phone with Eunsae's photo on the back lies face down."],
      [[["차온이 아기 이야기를 먼저 하고, 할 수 있는 시간표를 직접 내밀어 보게 한다", "Let Chaon bring up the baby first and lay out the hours they can actually do"], 1, ["차온이 휴대폰을 뒤집는다. \"아기가 있어요. 아침 아홉 시부터 세 시까지는 매일 돼요. 주말 오전도요.\" 진숙 사장님이 사진을 들여다본다. \"오전 사람 구하기가 더 힘들어. 내일부터 와.\" 나가는 차온 뒤에 대고 덧붙인다. \"아기 아프면 문자해. 그런 날은 내가 혼자 하지 뭐.\"", "Chaon flips the phone over. \"I have a baby. I can do nine to three every day. Weekend mornings too.\" Owner Jinsuk studies the photo. \"Morning people are harder to find. Start tomorrow.\" As Chaon leaves, Jinsuk adds, \"Text me if the baby's sick. I'll cover those days myself.\""]],
       [["구청 시간제 보육을 같이 찾아보고, 저녁 두 시간 맡길 길이 있는지 알아보자고 한다", "Look up the district's hourly childcare together, to see if there's a way to cover two evening hours"], 1, ["구청 누리집에 은행동 가까운 시간제 보육 어린이집이 두 곳 있다. 한 시간에 천 원대. 예약은 일주일 전. 차온이 수첩에 적는다. 면접 자리로 돌아가 말한다. \"화요일, 목요일 저녁은 돼요.\" 진숙 사장님이 달력에 동그라미 두 개를 친다.", "The district website lists two hourly childcare centers near Eunhaeng-dong. A thousand-some won an hour. Book a week ahead. Chaon writes it in a notebook, goes back to the interview and says, \"Tuesday and Thursday evenings work.\" Owner Jinsuk circles two days on the calendar."]],
       [["아기 이야기는 하지 말고 일단 \"다 돼요\"라고 하라고 한다", "Tell Chaon not to mention the baby and just say \"I can do all of it\" for now"], 0, ["차온이 \"네, 다 돼요\" 한다. 첫 주 수요일 다섯 시, 어린이집에서 전화가 온다. 데리러 오실 분이 안 오셨다고. 차온이 앞치마를 벗고 뛰어나간다. 다음 날 진숙 사장님이 말한다. \"말을 했으면 시간을 짜 줬을 텐데.\" 그 주가 마지막이다.", "Chaon says, \"Yes, I can do all of it.\" First week, Wednesday at five, the daycare calls: nobody came for pickup. Chaon tears off the apron and runs. The next day Owner Jinsuk says, \"If you'd told me, I'd have worked out a schedule.\" That week is the last."]]]],
    [["으능정이 거리, 토요일 오후. 유모차를 미는 차온 앞에 교복 입은 무리가 지나간다. 한 명이 멈춘다. \"차온이 아니야? 와, 진짜 애기 있네.\" 다른 애가 휴대폰을 든다. 차온이 유모차 손잡이를 꽉 쥔다.", "Eunhaengjeong-i Street, Saturday afternoon. A group in school uniforms passes in front of Chaon and the stroller. One of them stops. \"Isn't that Chaon? Whoa, there really is a baby.\" Another raises a phone. Chaon grips the stroller handle tight."],
      [[["사진은 찍지 말아 달라고만 짧게 말하고, 인사할지 말지는 차온이 정하게 둔다", "Just ask briefly that no one take photos, and leave it to Chaon whether to say hello"], 1, ["휴대폰이 내려간다. 차온이 잠깐 서 있다가 유모차 덮개를 연다. \"은새야, 인사해. 엄마 아빠 학교 친구들.\" 은새가 손을 흔든다. 무리 중 한 명이 쪼그려 앉는다. \"헐, 손 진짜 작다.\" 헤어질 때 그 애가 말한다. \"단톡방 아직 있어. 다시 들어올래?\"", "The phone goes down. Chaon stands still for a moment, then opens the stroller canopy. \"Eunsae, say hi. These are my school friends.\" Eunsae waves. One of the group crouches down. \"Wow, those hands are so tiny.\" As they part, that classmate says, \"The group chat's still there. Want to rejoin?\""]],
       ["friend", 1, ["친구가 앞으로 나서서 은새에게 까꿍을 한다. 은새가 웃음을 터뜨린다. 교복 무리가 하나둘 몰려든다. 사진 찍던 애가 휴대폰을 내리고 묻는다. \"몇 개월이야?\" 차온이 대답한다. \"여덟 달.\" 이야기가 길어진다. 친구가 귓속말한다. \"차온 씨 얼굴 풀렸다.\"", "Your friend steps forward and plays peekaboo with Eunsae. Eunsae bursts out laughing. The uniformed group drifts closer, one by one. The one with the phone lowers it and asks, \"How many months?\" Chaon answers, \"Eight.\" The conversation goes on. Your friend whispers, \"Chaon's face just relaxed.\""]],
       [["못 본 척하고 차온과 얼른 반대쪽 골목으로 간다", "Pretend you didn't see them and hurry Chaon down the opposite alley"], 0, ["골목 끝에서 차온이 멈춘다. \"왜 숨었지, 내가.\" 그날 밤 단톡방에 사진 한 장이 돈다. 뒷모습, 유모차. 아무도 뭐라 하지 않았는데 차온은 일주일 동안 으능정이 거리로 나오지 않는다.", "At the end of the alley Chaon stops. \"Why did I hide?\" That night a photo circulates in a group chat. A back view, a stroller. Nobody says anything about it, but for a week Chaon doesn't come out to Eunhaengjeong-i Street."]]]],
    [["새벽 세 시, 휴대폰이 울린다. 차온이다. \"은새가 39도예요. 해열제 먹였는데 안 떨어져요. 병원 다 닫았어요. 어떡해요.\" 수화기 너머로 은새 울음소리가 갈라진다.", "Three a.m., your phone rings. It's Chaon. \"Eunsae is at 39 degrees. I gave fever medicine but it's not going down. Every clinic is closed. What do I do?\" Behind the voice, Eunsae's crying is cracking."],
      [[["119에 전화해 의료 상담을 받고, 밤에 여는 어린이 병원을 같이 찾자고 한다", "Suggest calling 119 for medical advice, and finding a children's hospital open at night together"], 1, ["상담원이 차분하게 묻는다. 몇 시에 무슨 약을 얼마나. 열 경련은 없는지. 그리고 가까운 밤 진료 어린이 병원을 알려 준다. 택시로 십오 분. 새벽 네 시 반, 은새 열이 38도로 내려간다. 차온이 문자를 보낸다. '잠들었어요. 저도 이제 숨 쉬어요.'", "The operator asks calmly: what medicine, how much, at what time. Any febrile seizures? Then gives the nearest children's hospital with night hours. Fifteen minutes by taxi. At 4:30 a.m., Eunsae's fever drops to 38. Chaon texts: \"Asleep. I can breathe now too.\""]],
       [["다음에 또 이럴 때를 위해, 열 날 때 순서를 같이 적어 냉장고에 붙이자고 한다", "For next time, suggest writing down the steps for a fever together and sticking them on the fridge"], 1, ["그날 아침, 차온이 사진을 보낸다. 냉장고 문에 손 글씨 카드. '1. 체온, 시각 적기. 2. 해열제는 몸무게 보고, 네 시간 간격. 3. 39도 넘고 축 처지면 119. 4. 밤 진료 병원 번호.' 맨 아래 차온 글씨. '4. 나는 할 수 있다.' 번호가 두 번 4다. 차온이 말한다. \"그냥 둘래요.\"", "That morning Chaon sends a photo. A handwritten card on the fridge door: \"1. Write down temp and time. 2. Fever medicine by weight, four hours apart. 3. Over 39 and floppy, call 119. 4. Night clinic number.\" At the bottom, in Chaon's writing: \"4. I can do this.\" Two number fours. Chaon says, \"I'm leaving it.\""]],
       [["아침까지 기다려 보자고, 이불 덮어서 땀 내면 내린다고 한다", "Say to wait until morning, and that bundling up under a blanket to sweat it out will bring the fever down"], 0, ["차온이 은새를 이불로 싼다. 열이 오른다. 40도. 다섯 시에 결국 택시를 탄다. 응급실 의사가 말한다. \"열 날 땐 꽁꽁 싸면 안 돼요.\" 차온이 고개를 숙인다. 그 뒤로 차온은 당신에게 전화하지 않는다.", "Chaon wraps Eunsae in a blanket. The fever climbs. 40. At five, they take a taxi after all. The ER doctor says, \"Don't bundle them up when they have a fever.\" Chaon lowers their head. After that, Chaon doesn't call you again."]]]],
    [["은새 첫돌이 다음 주다. 차온이 카페 마감 뒤 의자를 닦으며 말한다. \"돌잔치는 못 해요. 홀 빌리면 한 달 월급이에요. 근데 사진 한 장은 남겨 주고 싶어요. 은새가 나중에 볼 거.\"", "Eunsae's first birthday is next week. Wiping down chairs after the café closes, Chaon says, \"I can't do a first-birthday party. Renting a hall is a month's wages. But I want to leave one photo. Something Eunsae can see later.\""],
      [[["진숙 사장님에게 마감 뒤 카페를 빌려, 은새를 아는 사람들만 불러 작은 돌상을 차리자고 한다", "Suggest asking Owner Jinsuk to borrow the café after closing, and set a small birthday table with only people who know Eunsae"], 1, ["진숙 사장님이 케이크를 굽는다. 소아과 간호사가 청진기 장난감을 들고 온다. 으능정이에서 만난 동창이 실타래를 놓는다. 돌잡이. 은새가 망설이다 청진기를 쥔다. 다들 웃는다. 차온이 사진을 찍다 말고 운다. 진숙 사장님이 휴대폰을 받아 셋이 나오게 찍어 준다.", "Owner Jinsuk bakes a cake. The clinic nurse brings a toy stethoscope. The classmate from Eunhaengjeong-i sets down a spool of thread. Time for the first-birthday pick. Eunsae hesitates, then grabs the stethoscope. Everyone laughs. Taking pictures, Chaon starts crying. Jinsuk takes the phone and gets a shot with all three of you in it."]],
       [["사진과 함께 은새가 커서 읽을 편지를 차온이 직접 쓰자고 한다", "Suggest that along with the photo, Chaon write a letter for Eunsae to read when grown"], 1, ["카페 구석 자리. 차온이 세 번 찢고 네 번째에 쓴다. '은새야. 엄마 아빠는 열아홉에 너를 만났어. 다들 보호자 어디 있냐고 물었는데, 그때마다 여기 있다고 했어. 앞으로도 그럴 거야.' 편지를 사진 뒤에 붙인다. 진숙 사장님이 그 사진을 카운터 옆에 건다.", "A corner table in the café. Chaon tears up three drafts and writes the fourth. \"Eunsae. I met you when I was nineteen. Everyone kept asking where your guardian was, and every time I said, right here. I always will.\" The letter goes on the back of the photo. Owner Jinsuk hangs it beside the counter."]],
       [["한 번뿐인데 돈을 빌려서라도 홀을 빌려 제대로 하자고 한다", "Say it only happens once, so borrow money if needed and rent a hall to do it properly"], 0, ["차온이 대출 앱을 연다. 한 달 월급만큼의 숫자. 홀은 크고, 오는 사람은 열 명이다. 빈 자리가 더 많다. 그 뒤 석 달, 차온은 카페 저녁 일까지 한다. 은새 어린이집 하원은 마지막 순서가 된다.", "Chaon opens a loan app. A month's wages. The hall is big, and ten people come. More empty seats than full. For the next three months, Chaon works evening shifts at the café too. Eunsae is always the last one picked up from daycare."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.milkcard) K.bag.ITEMS.milkcard = { ic: "🥛", n: ["열 날 때 순서 카드", "The fever steps card"], price: 0, buff: 10, d: ["차온 냉장고에 붙은 카드를 베낀 것. 맨 아래 '4. 나는 할 수 있다.' 들고 있으면 10분 동안 XP +10%.", "A copy of the card on Chaon's fridge. At the bottom: \"4. I can do this.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("cra:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("cradle:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🥛 은행동 소아과 접수대, 아기띠를 멘 앳된 얼굴에게 간호사가 묻는다. \"동생이에요? 보호자분은요?\"", "🥛 At an Eunhaeng-dong pediatric clinic, the nurse asks a young face wearing a baby carrier, \"Is this your sibling? Where's the guardian?\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "cradle"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("milkcard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("열아홉의 첫 돌", "A First Birthday at Nineteen"));
      if (good) K.life?.add?.("social", 8);
      K.emit("cradleYear", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🥛", color: "#fef3c7", t: L("열아홉의 첫 돌", "A First Birthday at Nineteen"), m: L(`${S.step + 1}/${N}장, 은행동 소아과와 골목 카페`, `Chapter ${S.step + 1}/${N}, An Eunhaeng-dong pediatric clinic and an alley café`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cradle"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥛 열아홉의 첫 돌", "🥛 A First Birthday at Nineteen"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 골목 카페 카운터 옆에 사진 한 장. 청진기를 쥔 아기와 차온, 그리고 뒤에 붙은 편지.", "A photo beside the counter of an Eunhaeng-dong alley café. A baby holding a stethoscope, Chaon, and a letter taped to the back."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 은행동에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Eunhaeng-dong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orcr:" + S.step + a) - mix("orcr:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "cradle-done";
            p.append(el("p", null, res.gift ? L("차온이 냉장고 카드를 한 장 더 베껴 준다. \"학생도 언젠가 필요할지 몰라요. 아니면 누구 주든가.\"", "Chaon copies the fridge card one more time for you. \"You might need it someday. Or give it to someone who does.\"") : L("차온이 말한다. \"대신 말해 주지 않아도 돼요. 제가 말할 때까지 옆에만 있어 줘요.\"", "Chaon says, \"You don't have to speak for me. Just stay beside me until I do.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.cradleYear = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
