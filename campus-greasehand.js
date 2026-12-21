/* campus-greasehand.js: 🛢️ 기름 묻은 손. 가양동 열일곱 찬휘(지어낸 인물)는 고1 여름에 학교를 그만뒀다. 낮엔 PC방, 밤엔 편의점 앞. 부모님은 "인생 망했다"고 한숨만 쉰다. 그런데 찬휘는 동네 카센터 앞을 지날 때마다 걸음이 느려진다. 리프트에 올라간 차 밑을 오래 본다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 용전, 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 카센터 앞, 2장 하루 견학, 3장 첫 공구, 4장 일하는 조건, 5장 부모님과 필기시험. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 sparkplug(점화 플러그, 버프).
   이벤트 greaseHand {step, good, done, warm}
   API: KRPG.greaseHand = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.greasehand.v1"  끄기 ?greasehand=0, 시험 ?greasehandany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]greasehand=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.greasehand.v1", ANY = /[?&]greasehandany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["가양동 골목 카센터 앞. 리프트 위에 낡은 승합차가 올라가 있다. 찬휘가 맞은편 편의점 앞에서 컵라면을 들고 그 차 밑을 본다. 오 분째 한 젓가락도 안 먹었다. 당신이 다가가자 찬휘가 말한다. \"뭐요. 학교 안 가냐고 물어보려고요?\"", "Outside a car repair shop in a Gayang-dong alley. An old van sits up on the lift. From the convenience store across the street, Chanhwi holds a cup of noodles, staring at the underside of the van. Five minutes, not one bite. As you approach, Chanhwi says, \"What. Gonna ask why I'm not in school?\""],
      [[["학교 얘기 대신, 저 차 밑에서 뭘 보고 있었는지 묻는다", "Instead of school, ask what Chanhwi was looking at under that van"], 1, ["찬휘가 눈을 깜빡인다. 그러다 젓가락으로 가리킨다. \"배기관 이음새가 삭았어요. 소리 들어 보면 알아요. 저 사장님 지금 머플러 갈 거예요.\" 십 분 뒤 정비사가 머플러를 들고 나온다. 찬휘가 컵라면을 먹기 시작한다. \"봐요.\"", "Chanhwi blinks, then points with the chopsticks. \"The exhaust joint is rusted through. You can hear it. The owner's about to replace the muffler.\" Ten minutes later, the mechanic comes out carrying a muffler. Chanhwi starts eating. \"Told you.\""]],
       [["옆에 앉아 같이 컵라면을 먹고, 찬휘가 먼저 말할 때까지 기다린다", "Sit beside Chanhwi, eat noodles together, and wait until Chanhwi talks first"], 1, ["한참 뒤 찬휘가 말한다. \"학교에선 제가 잘하는 게 없었어요. 근데 저 소리는 알아요. 할아버지 트럭 고치는 거 어릴 때 맨날 봤거든요.\" 찬휘가 빈 컵을 구긴다. \"그런 걸로 뭘 하겠어요.\" 처음으로 하고 싶은 게 있다는 말을 했다.", "After a long while, Chanhwi says, \"I wasn't good at anything in school. But I know that sound. I watched Grandpa fix their truck all the time as a kid.\" Chanhwi crumples the empty cup. \"Like that's worth anything.\" The first time Chanhwi has admitted wanting something."]],
       [["그래도 검정고시는 봐야 하지 않겠냐고, 학원 정보부터 찾아 주겠다고 한다", "Say Chanhwi should at least take the equivalency exam, and offer to look up cram schools first"], 0, ["찬휘가 웃는다. \"엄마랑 똑같은 소리 하시네.\" 찬휘가 일어선다. 컵라면은 반이 남았다. 다음 날 편의점 앞에 찬휘는 없다. PC방 창문 너머로 찬휘 뒤통수가 보인다.", "Chanhwi laughs. \"You sound just like my mom.\" Chanhwi stands up, noodles half-eaten. The next day Chanhwi isn't outside the convenience store. Through the PC café window, you can see the back of Chanhwi's head."]]]],
    [["카센터 봉 사장님은 예순이다. 찬휘가 문 앞에서 쭈뼛거린다. 사장님이 렌치를 든 채 묻는다. \"차 고치러 왔어, 구경하러 왔어?\" 찬휘가 대답을 못 한다.", "Owner Bong of the repair shop is sixty. Chanhwi hovers in the doorway. Wrench in hand, the owner asks, \"You here to get a car fixed, or to watch?\" Chanhwi can't answer."],
      [[["찬휘가 직접 하루만 옆에서 보고 배워도 되는지 묻게 한다. 당신은 문밖에서 기다린다", "Let Chanhwi ask directly whether they can watch and learn for one day. You wait outside"], 1, ["찬휘 목소리가 작다. \"하루만... 옆에서 봐도 돼요?\" 사장님이 찬휘를 위아래로 본다. \"장갑 끼고, 리프트 밑엔 내 말 없으면 안 들어가.\" 저녁 여섯 시, 찬휘가 나온다. 손톱 밑이 까맣다. \"오일 세 대 갈았어요. 사장님이 드레인 볼트 잠그는 거 시켜 줬어요.\"", "Chanhwi's voice is small. \"Could I... watch for just one day?\" The owner looks Chanhwi up and down. \"Gloves on, and nobody goes under the lift without my say-so.\" At 6 p.m., Chanhwi comes out with black under the nails. \"Changed oil on three cars. The owner let me tighten a drain bolt.\""]],
       [["가양동 학교 밖 청소년 지원 센터에 진로 체험 연계가 있는지 같이 찾아본다", "Look together at whether the Gayang-dong out-of-school youth support center has career-experience placements"], 1, ["센터 상담 선생님이 말한다. \"정비 쪽 체험 연결해 본 적 있어. 그리고 직업 훈련 기관 청소년 과정도 있고.\" 찬휘가 묻는다. \"학교 그만둔 애도 돼요?\" \"학교 그만둔 애들 오는 데야.\" 찬휘가 신청서에 '자동차'라고 쓴다. 지운다. 다시 쓴다.", "The center counselor says, \"We've set up auto-repair placements before. And there are youth courses at vocational training institutes.\" Chanhwi asks, \"Even for kids who quit school?\" \"This place is for kids who quit school.\" Chanhwi writes \"cars\" on the form. Erases it. Writes it again."]],
       [["당신이 사장님에게 찬휘를 잘 봐 달라고 대신 부탁하고, 찬휘는 뒤에 세워 둔다", "Ask the owner yourself to look after Chanhwi, with Chanhwi standing behind you"], 0, ["사장님이 당신에게 말한다. \"본인이 하고 싶다는 거야, 네가 시키는 거야?\" 찬휘가 대답 대신 고개를 숙인다. 사장님이 렌치를 다시 든다. \"하고 싶으면 본인이 와.\" 찬휘는 그 주에 오지 않는다.", "The owner asks you, \"Is this something they want, or something you're making them do?\" Instead of answering, Chanhwi looks down. The owner picks up the wrench again. \"If they want it, they come themselves.\" Chanhwi doesn't come that week."]]]],
    [["세 번째 견학 날. 사장님이 찬휘에게 타이어 교체를 맡긴다. 휠 너트 다섯 개. 찬휘가 렌치로 하나씩 돌리다 손이 미끄러진다. 너트가 굴러간다. 찬휘 얼굴이 빨개진다. \"역시 저는...\"", "The third visit. The owner hands Chanhwi a tire change: five lug nuts. Turning them one by one with the wrench, Chanhwi's hand slips. A nut rolls away. Chanhwi turns red. \"Figures. I'm just...\""],
      [[["굴러간 너트를 같이 주워 오고, 사장님에게 찬휘가 대각선 순서를 다시 물어보게 한다", "Help fetch the rolled-away nut, and have Chanhwi ask the owner about the crisscross order again"], 1, ["사장님이 별 모양으로 손가락을 그린다. \"하나, 셋, 다섯, 둘, 넷. 한 번에 꽉 말고 두 바퀴로.\" 찬휘가 다시 한다. 별 모양으로. 다 끝나자 사장님이 토크 렌치로 확인한다. 딸깍, 딸깍. 다섯 번. \"됐다.\" 찬휘가 장갑을 벗고 손바닥을 본다.", "The owner traces a star with a finger. \"One, three, five, two, four. Not all the way at once. Two rounds.\" Chanhwi tries again, in a star. When it's done, the owner checks with a torque wrench. Click, click. Five times. \"Good.\" Chanhwi pulls off the gloves and looks at their palms."]],
       ["friend", 1, ["친구가 자전거를 끌고 온다. 체인이 늘어졌다. \"찬휘 씨, 이거 볼 수 있어요?\" 찬휘가 당황한다. 그러다 쭈그려 앉는다. 뒷바퀴를 조금 빼고 체인을 당긴다. 오 분. 친구가 한 바퀴 돈다. \"완전 새것 같은데!\" 찬휘가 처음으로 크게 웃는다. \"제가 고친 첫 손님이에요.\"", "Your friend wheels over a bike with a slack chain. \"Chanhwi, could you take a look?\" Chanhwi panics, then crouches, eases the rear wheel back and tightens the chain. Five minutes. Your friend rides a lap. \"Feels brand new!\" Chanhwi laughs out loud for the first time. \"You're the first customer I ever fixed something for.\""]],
       [["힘든 일이니 굳이 손으로 하지 말고 오늘은 그냥 보고만 있으라고 한다", "Say it's hard work, so Chanhwi shouldn't bother doing it by hand and should just watch today"], 0, ["찬휘가 렌치를 내려놓는다. 남은 시간 내내 벽에 기대 서 있다. 사장님이 혼자 너트를 돌린다. 퇴근길 찬휘가 말한다. \"역시 손 대면 안 되는 거였어요.\" 다음 주 견학 날, 찬휘는 늦잠을 잔다.", "Chanhwi puts the wrench down and spends the rest of the day leaning against the wall while the owner does the nuts alone. On the way home Chanhwi says, \"Guess I shouldn't touch anything after all.\" On the next visit day, Chanhwi oversleeps."]]]],
    [["한 달째. 찬휘가 거의 매일 카센터에 나간다. 어느 날 찬휘가 말한다. \"사장님이 이제 정식으로 일하래요. 근데 아직 계약서 얘기는 없고, 돈은 '배우는 거니까' 한 달에 삼십만 원이래요.\"", "One month in. Chanhwi goes to the shop almost every day. One day Chanhwi says, \"The owner wants me to work officially now. But there's been no talk of a contract, and pay is 300,000 won a month 'since you're learning.'\""],
      [[["청소년도 근로 계약서와 최저 임금이 똑같이 적용된다는 걸 찬휘와 같이 확인하고, 사장님과 찬휘가 직접 이야기하게 한다", "Check with Chanhwi that teens get the same written contract and minimum wage, then let Chanhwi talk it through with the owner directly"], 1, ["찬휘가 떨리는 목소리로 말한다. \"사장님, 계약서 쓰고 싶어요. 최저 시급으로요. 배우는 건 맞는데, 일도 하잖아요.\" 사장님이 한참 본다. 그러다 웃는다. \"내가 열일곱일 때도 그 말을 못 했는데.\" 다음 날 계약서 두 장. 부모 동의서 칸도 있다.", "In a shaky voice, Chanhwi says, \"Owner Bong, I want a written contract. At minimum wage. I am learning, but I'm working too.\" The owner looks at Chanhwi a long time, then laughs. \"When I was seventeen I couldn't say that.\" The next day, two copies of a contract, with a line for parental consent."]],
       [["학교 밖 청소년 지원 센터에 근로 조건을 같이 상담하고, 공부 시간도 계약에 넣자고 한다", "Consult the out-of-school youth center about the working terms together, and suggest putting study time into the contract"], 1, ["상담 선생님이 계약서 초안을 같이 본다. 주 사 일, 하루 여섯 시간, 금요일은 직업 훈련 과정. 찬휘가 사장님에게 내민다. 사장님이 금요일 칸을 보고 끄덕인다. \"금요일엔 배우러 가. 와서 나한테 가르쳐 줘.\"", "The counselor reviews a draft with Chanhwi: four days a week, six hours a day, Fridays for the vocational course. Chanhwi hands it to the owner, who sees the Friday line and nods. \"Go learn on Fridays. Then come back and teach me.\""]],
       [["배우는 입장이니 돈 얘기는 꺼내지 말고 일단 감사히 다니라고 한다", "Say Chanhwi is there to learn, so don't bring up money and just be grateful for now"], 0, ["찬휘가 석 달을 다닌다. 하루 열 시간. 삼십만 원. 넷째 달 찬휘가 계산기를 두드린다. 시급 천 원이 안 된다. 찬휘가 사장님에게 말도 못 하고 그만둔다. 사장님은 이유를 모른다. 찬휘는 다시 PC방에 있다.", "Chanhwi sticks it out three months. Ten hours a day. 300,000 won. In the fourth month Chanhwi does the math: under a thousand won an hour. Without a word to the owner, Chanhwi quits. The owner never learns why. Chanhwi is back at the PC café."]]]],
    [["자동차 정비 기능사 필기시험 날. 찬휘 부모님이 아직 모른다. 찬휘가 말한다. \"떨어지면 또 망했다고 할 거예요. 붙으면... 그래도 정비공이냐고 할 거고.\"", "The day of the auto mechanic certification written exam. Chanhwi's parents still don't know. Chanhwi says, \"If I fail, they'll say I've ruined my life again. If I pass... they'll still say, 'A mechanic?'\""],
      [[["시험이 끝난 뒤 카센터로 부모님을 모셔 와서, 찬휘가 한 일을 직접 보여 주게 한다", "After the exam, bring Chanhwi's parents to the shop so Chanhwi can show them the work in person"], 1, ["엄마 아빠가 카센터 문 앞에 선다. 찬휘가 리프트를 올린다. \"이게 배기관이고, 여기가 브레이크 패드. 이건 제가 오늘 아침에 갈았어요.\" 아빠가 리프트 밑을 오래 본다. 할아버지가 트럭 밑에 있던 모습이 겹친다. 아빠가 말한다. \"네 할아버지도 늘 저렇게 누워 있었지.\"", "Mom and Dad stand at the shop door. Chanhwi raises the lift. \"This is the exhaust, these are the brake pads. I replaced these this morning.\" Dad stares at the underside a long time; it looks like Grandpa under the truck. Dad says, \"Your grandpa always lay under there just like that.\""]],
       [["합격이든 불합격이든 찬휘가 부모님께 보낼 문자를 같이 미리 써 둔다. 결과보다 지금 하는 일을 중심으로", "Help Chanhwi draft a text to the parents in advance, pass or fail, centered on the work rather than the result"], 1, ["찬휘가 쓴다. '엄마 아빠. 한 달 동안 가양동 카센터에서 일 배웠어. 계약서 썼고 최저 시급 받아. 오늘 정비 필기 봤어. 결과랑 상관없이 계속할 거야.' 사흘 뒤 합격 문자. 찬휘가 두 문자를 같이 보낸다. 엄마 답장. '카센터 어디야. 내일 김밥 가져갈게.'", "Chanhwi writes: \"Mom, Dad. I've been learning at a Gayang-dong repair shop for a month. I signed a contract and get minimum wage. Today I took the mechanic written exam. I'm keeping at it whatever the result.\" Three days later, a pass notice. Chanhwi sends both texts together. Mom replies: \"Which shop? I'll bring gimbap tomorrow.\""]],
       [["부모님이 실망하실 수 있으니 합격하면 그때 말하자고, 지금은 숨기자고 한다", "Say the parents might be disappointed, so hide it now and only tell them if Chanhwi passes"], 0, ["찬휘가 숨긴다. 필기는 떨어진다. 이 점 차이. 찬휘가 아무에게도 말하지 않는다. 그 주 엄마가 카센터 앞을 지나다 찬휘를 본다. \"여기서 뭐 해?\" 설명할 틈도 없이 엄마 목소리가 높아진다. 찬휘가 장갑을 벗는다.", "Chanhwi hides it. The written exam: failed, by two points. Chanhwi tells no one. That week Mom walks past the shop and sees Chanhwi. \"What are you doing here?\" Before Chanhwi can explain, Mom's voice rises. Chanhwi takes off the gloves."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.sparkplug) K.bag.ITEMS.sparkplug = { ic: "🛢️", n: ["점화 플러그", "The spark plug"], price: 0, buff: 10, d: ["찬휘가 처음 갈아 끼운 차에서 나온 낡은 점화 플러그. 들고 있으면 10분 동안 XP +10%.", "The old spark plug from the first car Chanhwi ever worked on. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("gre:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("greasehand:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🛢️ 가양동 골목 카센터 맞은편, 찬휘가 컵라면을 든 채 리프트 위 승합차 밑을 오 분째 보고 있다.", "🛢️ Across from a Gayang-dong repair shop, Chanhwi holds a cup of noodles and has been staring at the van on the lift for five minutes."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "greasehand"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("sparkplug", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("기름 묻은 손", "Grease on the Hands"));
      if (good) K.life?.add?.("social", 8);
      K.emit("greaseHand", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🛢️", color: "#fde68a", t: L("기름 묻은 손", "Grease on the Hands"), m: L(`${S.step + 1}/${N}장, 가양동 골목 카센터`, `Chapter ${S.step + 1}/${N}, A repair shop in a Gayang-dong alley`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "greasehand"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🛢️ 기름 묻은 손", "🛢️ Grease on the Hands"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가양동 카센터 벽에 계약서 사본 한 장과 손글씨. '금요일엔 배우러 감. 월요일에 사장님 가르침.'", "On the Gayang-dong repair shop wall: a copy of a contract and a handwritten note. \"Fridays: off to learn. Mondays: teaching the owner.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전, 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon or Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orgr:" + S.step + a) - mix("orgr:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "greasehand-done";
            p.append(el("p", null, res.gift ? L("찬휘가 낡은 점화 플러그를 건넨다. \"제가 처음 갈아 끼운 차에서 나온 거예요. 버리기 아까워서.\"", "Chanhwi hands over an old spark plug. \"From the first car I ever worked on. Couldn't throw it out.\"") : L("찬휘가 기름 묻은 장갑을 흔든다. \"학교 얘기 말고 차 얘기 물어봐 준 거, 그게 처음이었어요.\"", "Chanhwi waves an oily glove. \"You asked about the car instead of school. That was a first.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.greaseHand = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
