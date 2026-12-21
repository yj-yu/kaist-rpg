/* campus-fivecard.js: ⏱️ 오 분의 카드. 가양동 버스 정류장에서 열일곱 온결(지어낸 인물)이 쓰러져 경련을 한다. 뇌전증이다. 누군가 숟가락을 입에 넣으려 하고 누군가는 팔다리를 붙잡는다. 온결은 동네 빵집 알바를 시작하고 싶지만, 쓰러질 때마다 사람들이 더 무서워해서 숨기고만 싶다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 용전, 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 정류장, 2장 깨어난 뒤, 3장 대처 카드, 4장 빵집 면접, 5장 첫 월급날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 aidcard(대처 카드, 버프).
   이벤트 fiveCard {step, good, done, warm}
   API: KRPG.fiveCard = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.fivecard.v1"  끄기 ?fivecard=0, 시험 ?fivecardany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]fivecard=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.fivecard.v1", ANY = /[?&]fivecardany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["가양동 버스 정류장. 교복 입은 온결이 의자에서 미끄러져 바닥에 쓰러진다. 팔다리가 굳었다 떨린다. 사람들이 몰려든다. 누군가 외친다. \"혀 깨물어! 숟가락, 숟가락!\" 다른 사람은 온결 팔을 꽉 붙잡는다. 온결 가방이 길가로 굴러간다.", "A bus stop in Gayang-dong. Ongyeol, in a school uniform, slides off the bench to the ground. Arms and legs stiffen, then jerk. People crowd in. Someone shouts, \"They'll bite their tongue! A spoon, a spoon!\" Someone else grips Ongyeol's arms hard. Ongyeol's bag rolls toward the road."],
      [[["입에 아무것도 넣지 말고 붙잡지도 말라고 말하고, 가방을 머리 밑에 받친 뒤 휴대폰으로 시간을 잰다", "Tell everyone not to put anything in the mouth or hold them down, slide the bag under Ongyeol's head and start timing on your phone"], 1, ["\"입에 넣으면 이가 부러져요. 붙잡지 마세요.\" 사람들이 손을 뗀다. 둘레의 의자를 밀어낸다. 휴대폰 초시계가 돈다. 일 분 사십 초. 떨림이 멎는다. 온결을 옆으로 돌려 눕힌다. 숨소리가 고르다. 사람들이 묻는다. \"119 불러요?\" \"오 분 넘거나 또 하면요. 지금은 이 분이 안 됐어요.\"", "\"Something in the mouth can break teeth. Don't hold them down.\" Hands let go. You push the bench aside. The phone stopwatch runs. One minute forty. The jerking stops. You roll Ongyeol onto their side. Breathing evens out. Someone asks, \"Call 119?\" \"If it goes past five minutes or happens again. It hasn't been two.\""]],
       [["온결 손목이나 가방에 뭔가 적힌 게 없는지 본다", "Check Ongyeol's wrist and bag for anything written down"], 1, ["가방 고리에 카드 하나. '뇌전증이 있어요. 입에 아무것도 넣지 마세요. 시간을 재 주세요. 5분 넘으면 119. 엄마 번호.' 카드대로 한다. 머리 밑에 겉옷, 초시계. 일 분 오십 초 만에 멎는다. 옆으로 눕힌다. 엄마에게 문자를 보낸다. '가양동 정류장, 끝났어요, 숨 고릅니다.'", "On the bag strap, a card: \"I have epilepsy. Don't put anything in my mouth. Please time it. Over 5 minutes, call 119. Mom's number.\" You follow the card: a jacket under the head, a stopwatch. It stops at one minute fifty. You roll Ongyeol onto their side and text Mom: \"Gayang-dong bus stop. It's over. Breathing normally.\""]],
       [["혀를 깨물면 큰일이니 손수건이라도 접어서 입에 넣어 준다", "Biting the tongue would be bad, so at least fold a handkerchief into their mouth"], 0, ["턱이 꽉 다물려 있다. 손수건을 밀어 넣다 손가락을 물린다. 손수건이 목 쪽으로 넘어간다. 경련이 멎은 뒤 온결이 콜록대며 손수건을 뱉는다. 입술이 터졌다. 온결이 묻는다. \"누가... 넣었어요?\"", "The jaw is clamped shut. Pushing the handkerchief in, you get bitten. The cloth slides back toward the throat. When the seizure stops, Ongyeol coughs and spits it out. A split lip. Ongyeol asks, \"Who... put that in?\""]]]],
    [["온결이 눈을 뜬다. 멍하다. 여기가 어딘지 모르는 얼굴. 둘레에 사람이 열 명. 누가 휴대폰을 들고 있다. 온결이 묻는다. \"저 또 했어요?\"", "Ongyeol opens their eyes, dazed, not sure where they are. Ten people around. Someone is holding up a phone. Ongyeol asks, \"Did I do it again?\""],
      [[["사람들에게 이제 괜찮다고 가 달라고 하고, 휴대폰 든 사람에겐 지워 달라고 한다", "Tell everyone it's fine now and ask them to go, and ask the person with the phone to delete it"], 1, ["사람들이 흩어진다. 휴대폰 든 사람이 머쓱하게 화면을 보여 주며 지운다. 정류장에 둘만 남는다. 온결이 다리를 끌어안는다. \"고마워요. 제일 싫은 게 깨어났을 때 다들 쳐다보는 거예요.\"", "The crowd breaks up. The person with the phone, embarrassed, shows you the screen and deletes the clip. Just the two of you left at the stop. Ongyeol hugs their knees. \"Thanks. The worst part is waking up with everyone staring.\""]],
       [["옆에 앉아 지금이 몇 시인지, 여기가 어디인지 천천히 알려 주고 기다린다", "Sit beside Ongyeol, slowly say what time it is and where they are, and wait"], 1, ["\"가양동 정류장이에요. 네 시 십 분. 이 분 안 걸렸어요.\" 온결이 고개를 끄덕인다. 오 분쯤 지나자 눈에 초점이 돌아온다. 온결이 말한다. \"시간 재 준 사람 처음이에요. 의사 선생님이 그거 제일 물어보거든요.\" 온결이 휴대폰 메모에 적는다. '4:10, 1분 40초.'", "\"Gayang-dong bus stop. Ten past four. Under two minutes.\" Ongyeol nods. After about five minutes, their eyes come back into focus. \"You're the first person who timed it. That's what my doctor always asks.\" Ongyeol types into a phone memo: \"4:10, 1 min 40 sec.\""]],
       [["무슨 병인지, 약은 먹는지, 왜 혼자 다니는지 자세히 물어본다", "Ask in detail what the condition is, whether they take medicine, and why they're out alone"], 0, ["온결이 대답하다 멈춘다. 머리가 아직 무겁다. 질문이 계속된다. 온결이 일어서다 비틀거린다. \"그냥 집에 갈게요.\" 다음 버스에 올라탄다. 창가에서 고개를 돌린다.", "Ongyeol starts answering, then stops; their head is still heavy. The questions keep coming. Ongyeol stands and wobbles. \"I'll just go home.\" Gets on the next bus and turns away at the window."]]]],
    [["며칠 뒤 가양동 분식집. 온결이 말한다. 동네 빵집 알바를 하고 싶다. 약은 잘 먹고 발작은 석 달에 한 번쯤. 그런데 사람들은 쓰러지면 숟가락부터 찾는다. \"내가 설명할 틈이 없잖아요. 쓰러져 있으니까.\"", "A few days later at a Gayang-dong snack bar, Ongyeol says they want a part-time job at the neighborhood bakery. The meds work; seizures come maybe once every three months. But when Ongyeol goes down, people reach for a spoon first. \"I never get a chance to explain. I'm on the ground.\""],
      [[["가방 카드를 다시 만들자고 한다. 해야 할 것 다섯 줄, 하면 안 되는 것 두 줄, 온결이 직접 쓰게", "Suggest remaking the bag card: five lines of what to do, two of what not to do, written by Ongyeol"], 1, ["온결이 쓴다. 1. 둘레 치우기. 2. 머리 밑에 뭔가. 3. 시간 재기. 4. 멎으면 옆으로 눕히기. 5. 5분 넘거나 또 하면 119. 안 돼요: 입에 넣기, 붙잡기. 맨 밑에 온결이 덧붙인다. '깨어나면 몇 시인지 알려 주세요.' 코팅해서 가방에 하나, 휴대폰 잠금 화면에 하나.", "Ongyeol writes: 1. Clear the area. 2. Something under my head. 3. Time it. 4. When it stops, roll me on my side. 5. Over 5 minutes or a second one, call 119. Don't: put anything in my mouth, hold me down. At the bottom Ongyeol adds, \"When I wake up, tell me what time it is.\" Laminated, one on the bag and one on the phone's lock screen."]],
       ["friend", 1, ["친구가 말한다. \"반 애들한테 오 분만 연습시키면 되잖아.\" 셋이 가양동 청소년 센터 강당에서 카드를 놓고 해 본다. 친구가 쓰러지는 역, 당신이 초시계, 온결이 선생님. 온결이 친구 머리 밑에 가방을 넣는 손을 고쳐 준다. \"그렇게 하면 목 꺾여.\" 친구가 웃는다. \"쌤이 제일 엄격하네.\"", "Your friend says, \"Just train the class for five minutes.\" The three of you try it with the card in the Gayang-dong youth center hall. Your friend plays the one who falls, you run the stopwatch, Ongyeol teaches. Ongyeol corrects how the friend's bag goes under the head. \"Like that, their neck bends.\" Your friend laughs. \"The teacher's the strictest one here.\""]],
       [["알바 면접에서는 일단 말하지 말고, 붙은 다음에 천천히 알리자고 한다", "Suggest not mentioning it at the interview, and telling them slowly after getting hired"], 0, ["온결이 고개를 끄덕인다. 그날 밤 문자가 온다. '근데 일하다 쓰러지면 아무도 모르잖아요. 숟가락 넣을 거예요.' 온결이 면접 날을 미룬다.", "Ongyeol nods. That night a text comes: \"But if I go down at work, nobody will know. They'll use a spoon.\" Ongyeol postpones the interview."]]]],
    [["가양동 빵집. 묵 사장님이 온결 이력서를 본다. 온결이 카드를 내민다. 사장님 얼굴이 굳는다. \"오븐이 이백 도야. 쓰러지면 어떡해. 나도 무섭다.\"", "The bakery in Gayang-dong. Owner Muk looks over Ongyeol's résumé. Ongyeol holds out the card. The owner's face tightens. \"The oven runs at two hundred degrees. What if you fall? I'm scared too.\""],
      [[["온결이 직접 설명하게 하고, 오븐 대신 계산대와 포장을 맡는 쪽을 같이 제안한다", "Let Ongyeol explain it personally, and together suggest the counter and packing instead of the oven"], 1, ["온결이 말한다. \"오븐은 저도 싫어요. 계산이랑 포장은 바닥에 쓰러져도 다칠 게 없어요.\" 사장님이 카드를 오래 본다. \"시간 재는 거, 이건 나도 하겠네.\" 다음 주 월요일부터 오후 네 시간. 계산대 옆에 카드가 붙는다.", "Ongyeol says, \"I don't want the oven either. If I go down at the counter or packing table, there's nothing to get hurt on.\" The owner studies the card a long time. \"Timing it. Even I can do that.\" Four hours every afternoon, starting next Monday. The card goes up beside the register."]],
       [["사장님이 무서운 게 당연하다고 말하고, 카드대로 오 분만 같이 연습해 보자고 한다", "Say it's natural for the owner to be scared, and offer to practice the card together for five minutes"], 1, ["밀가루 포대를 머리 밑에 받치는 시늉. 초시계. 옆으로 눕히기. 사장님이 두 번 하더니 말한다. \"생각보다 할 게 없네. 안 하는 게 더 많아.\" 온결이 말한다. \"그게 제일 어려워요. 다들 뭘 하려고 해서.\" 사장님이 앞치마를 하나 꺼낸다.", "Pretending a flour sack is a pillow. The stopwatch. Rolling onto the side. After two run-throughs the owner says, \"Less to do than I thought. It's mostly what not to do.\" Ongyeol says, \"That's the hardest part. Everyone wants to do something.\" The owner pulls out an apron."]],
       [["사장님이 무서우면 어쩔 수 없다고, 다른 가게를 찾아보자며 일어선다", "Say there's nothing to be done if the owner's scared, and stand up to look for another shop"], 0, ["온결이 카드를 도로 가방에 넣는다. 밖에 나와 말한다. \"다른 데 가도 똑같을 거예요.\" 그 주 온결은 이력서를 한 군데도 더 내지 않는다.", "Ongyeol puts the card back in the bag. Outside, Ongyeol says, \"It'll be the same anywhere.\" That week Ongyeol doesn't send out a single other résumé."]]]],
    [["첫 월급날. 온결이 문자를 보낸다. '어제 가게에서 했어요. 손님 많을 때.' 사진 한 장. 계산대 옆 카드에 사장님 글씨로 '1분 20초, 4:35'. 다음 문자. '깨어나니까 사장님이 몇 시인지 말해 줬어요. 손님 둘이 기다려 줬고요.'", "First payday. Ongyeol texts: \"It happened at the shop yesterday. During the rush.\" A photo: the card beside the register, with the owner's handwriting added, \"1 min 20 sec, 4:35.\" Next text: \"When I woke up, the owner told me the time. Two customers waited.\""],
      [[["가게로 가서 그 손님 둘에게 고맙다고 하는 온결 옆에 있어 준다", "Go to the shop and stand beside Ongyeol as Ongyeol thanks those two customers"], 1, ["단골 둘이 빵을 고르다 웃는다. \"카드가 크게 붙어 있어서 그냥 따라 했어.\" 온결이 첫 월급으로 산 단팥빵을 둘에게 하나씩 건넨다. 사장님이 계산대 밑에서 코팅한 카드 스무 장을 꺼낸다. \"단골들 나눠 주려고.\"", "The two regulars laugh while picking out bread. \"The card's posted big, so we just followed it.\" Ongyeol hands each of them a red-bean bun bought with the first paycheck. The owner pulls out twenty laminated cards from under the register. \"For the regulars.\""]],
       [["가양동 정류장 안내판 옆에 같은 카드를 붙여도 되는지 동 행정복지센터에 같이 물어본다", "Go with Ongyeol to the community center and ask whether the same card can go up beside the Gayang-dong bus stop sign"], 1, ["담당자가 정류장 쉼터 게시판 한 칸을 내준다. '쓰러진 사람을 보면: 입에 넣지 않기, 붙잡지 않기, 시간 재기, 옆으로.' 그 주 정류장에서 한 할머니가 카드를 사진 찍는다. \"손주가 이거 있어.\" 온결이 처음 그 정류장을 웃으며 지나간다.", "The clerk gives you one panel of the bus shelter notice board: \"If someone collapses: nothing in the mouth, don't hold them down, time it, roll onto the side.\" That week a grandma at the stop photographs the card. \"My grandkid has this.\" For the first time, Ongyeol walks past that stop smiling."]],
       [["가게에서 또 했으니 당분간 쉬는 게 좋겠다고 말한다", "Since it happened at the shop, say it might be better to take a break for a while"], 0, ["온결이 답을 늦게 한다. '사장님은 괜찮다고 했는데, 너는 아니라는 거죠?' 그날 저녁 온결이 사장님에게 이번 주는 쉬겠다고 문자를 보낸다. 사장님이 답한다. '왜? 카드 있잖아.'", "Ongyeol replies late: \"The owner said it was fine, but you're saying it isn't?\" That evening Ongyeol texts the owner about taking the week off. The owner replies, \"Why? We've got the card.\""]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.aidcard) K.bag.ITEMS.aidcard = { ic: "⏱️", n: ["대처 카드", "The seizure card"], price: 0, buff: 10, d: ["온결이 코팅해 준 대처 카드. '입에 넣지 않기, 시간 재기, 옆으로.' 들고 있으면 10분 동안 XP +10%.", "A laminated card from Ongyeol: \"Nothing in the mouth. Time it. Onto the side.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("fiv:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("fivecard:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("⏱️ 가양동 정류장, 교복 입은 온결이 쓰러져 경련을 한다. 누군가 외친다. \"숟가락, 숟가락!\"", "⏱️ At a Gayang-dong bus stop, Ongyeol, in a school uniform, collapses into a seizure. Someone shouts, \"A spoon, a spoon!\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "fivecard"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("aidcard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("오 분의 카드", "The Five-Minute Card"));
      if (good) K.life?.add?.("social", 8);
      K.emit("fiveCard", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "⏱️", color: "#bae6fd", t: L("오 분의 카드", "The Five-Minute Card"), m: L(`${S.step + 1}/${N}장, 가양동 버스 정류장과 동네 빵집`, `Chapter ${S.step + 1}/${N}, A Gayang-dong bus stop and the neighborhood bakery`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "fivecard"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("⏱️ 오 분의 카드", "⏱️ The Five-Minute Card"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가양동 정류장 쉼터 게시판 한 칸에 코팅한 카드. '쓰러진 사람을 보면: 입에 넣지 않기, 붙잡지 않기, 시간 재기, 옆으로.'", "A laminated card on one panel of the Gayang-dong bus shelter board: \"If someone collapses: nothing in the mouth, don't hold them down, time it, roll onto the side.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전, 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon or Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "fivecard-done";
            p.append(el("p", null, res.gift ? L("온결이 코팅한 카드 한 장을 건넨다. \"너도 하나. 언제 누가 쓰러질지 모르잖아.\"", "Ongyeol hands over a laminated card. \"One for you too. You never know who'll go down.\"") : L("온결이 단팥빵 하나를 건넨다. \"시간 재 준 거, 아직도 메모에 있어요. 1분 40초.\"", "Ongyeol hands over a red-bean bun. \"The time you clocked is still in my memo. 1 min 40 sec.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.fiveCard = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
