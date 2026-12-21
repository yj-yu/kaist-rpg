/* campus-nongma.js: 🥔 금별의 감자 국수. 보문산 아래 동네 국숫집 주방에서 일하는 스물셋 금별은 함경도에서 와 대전에 산 지 삼 년째다. 말투를 두고 "어디서 왔어?"를 하루에도 몇 번씩 듣는 금별, 국숫집 사장님, 피란 때 북에서 내려온 덕보 할아버지(모두 지어낸 인물)와 주인공이 경로당 잔치에 고향 감자 국수를 내는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 "어디서 왔어?", 2장 감자 반죽, 3장 잔치 안내판, 4장 덕보 할아버지의 한 그릇, 5장 토요일 한 솥. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 noodle_press(금별의 국수 누르개 손잡이, 버프).
   이벤트 nongma {step, good, done, warm}
   API: KRPG.nongma = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.nongma.v1"  끄기 ?nongma=0, 시험 ?nongmaany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]nongma=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.nongma.v1", ANY = /[?&]nongmaany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["보문산 아래 동네 국숫집, 점심 열두 시. 주방에서 금별이 그릇을 내며 \"맛있게 드시라요\" 한다. 손님 하나가 고개를 든다. \"말투가 특이하네. 어디서 왔어? 조선족이야?\" 금별이 웃는 얼굴로 굳는다. 오늘만 세 번째다. 사장님이 계산대에서 한숨을 쉰다.", "A noodle shop below Bomunsan, noon. From the kitchen, Geumbyeol sets down a bowl and says, \"Enjoy your meal\" in a northern lilt. A customer looks up. \"Funny accent. Where are you from? Ethnic Korean from China?\" Geumbyeol's smile freezes. Third time today. At the register, the owner sighs."],
      [[["손님에게 국수 이야기로 말을 돌려, 금별이 대답하지 않아도 되게 한다", "Steer the customer toward talking about the noodles, so Geumbyeol doesn't have to answer"], 1, ["\"여기 육수 진하죠? 금별 씨가 새벽에 뼈를 고았대요.\" 손님이 국물을 떠 본다. \"어, 진하네.\" 질문은 거기서 끝난다. 설거지하던 금별이 주인공을 보고 작게 고개를 숙인다.", "\"Rich broth, right? Geumbyeol simmered the bones at dawn.\" The customer tries a spoonful. \"Huh, it is rich.\" The question ends there. At the sink, Geumbyeol catches your eye and gives a small bow."]],
       [["손님이 간 뒤, 금별에게 그 질문을 받으면 어떻게 답하고 싶은지 묻는다", "After the customer leaves, ask Geumbyeol how they'd like to answer that question"], 1, ["금별이 행주를 접는다. \"함경도에서 왔다고 하면 다들 눈이 커져요. 그다음 질문이 백 개고요. 저는 그냥 '대전 사람이에요, 고향은 북쪽이고요' 하고 싶어요.\" 사장님이 끼어든다. \"그 말 좋다. 판에 써 붙여.\" 금별이 웃는다.", "Geumbyeol folds a dish towel. \"When I say I'm from Hamgyeong Province, everyone's eyes go wide. Then come a hundred more questions. I'd like to just say, 'I'm from Daejeon. My hometown's up north.'\" The owner cuts in. \"I like that. Put it on a sign.\" Geumbyeol laughs."]],
       [["손님 대할 땐 말투를 서울말로 바꾸는 연습을 해 보라고 권한다", "Suggest practicing a standard accent for customers"], 0, ["금별이 고개를 끄덕인다. 그날 오후부터 손님 앞에서 말이 적어진다. 그릇만 내려놓는다. 사장님이 묻는다. \"요새 왜 이렇게 조용해?\" 금별이 대답 대신 설거지를 한다.", "Geumbyeol nods. From that afternoon, Geumbyeol barely speaks to customers, just sets down bowls. The owner asks, \"Why so quiet lately?\" Geumbyeol answers by washing dishes."]]]],
    [["다음 주. 경로당 회장님이 국숫집에 와서 말한다. \"다음 달 잔치에 국수 좀 해 줄 수 있나?\" 사장님이 금별을 본다. 금별이 망설이다 말한다. \"고향 감자 국수, 해 봐도 돼요? 농마국수요. 감자 전분으로 뽑아요. 근데 반죽이 너무 어려워요. 여기 감자 전분은 고향 거랑 달라서 자꾸 끊어져요.\"", "The next week, the senior center head comes by. \"Could you make noodles for next month's party?\" The owner looks at Geumbyeol. Geumbyeol hesitates. \"Could I try hometown potato noodles? Nongma noodles, pressed from potato starch. But the dough is so hard. Starch here is different from back home, the noodles keep breaking.\""],
      [[["금별에게 반죽을 처음부터 가르쳐 달라고 하고, 끊어지는 이유를 같이 기록해 보자고 한다", "Ask Geumbyeol to teach you the dough from scratch, and suggest logging together why it breaks"], 1, ["끓는 물 비율, 반죽 온도, 누르는 힘. 일곱 번째 반죽에서 금별이 손뼉을 친다. \"뜨거운 물을 단번에 부어야 해요! 엄마가 그랬어요. 잊고 있었어요.\" 국수 누르개에서 가늘고 질긴 면이 내려온다. 끊어지지 않는다.", "Ratio of boiling water, dough temperature, pressing force. On the seventh batch Geumbyeol claps. \"You have to pour the hot water all at once! Mom always did. I'd forgotten.\" Thin, chewy noodles come out of the press. They don't break."]],
       [["시장 방앗간에 국산 감자 전분을 여러 가지 구해 비교해 보자고 한다", "Suggest getting several kinds of domestic potato starch from the market mill to compare"], 1, ["전분 네 봉지. 강원도 것, 충청도 것, 공장 것, 방앗간에서 막 빻은 것. 방앗간 것이 제일 질기다. 금별이 면을 한 가닥 들어 늘인다. 한 뼘. 안 끊어진다. \"이거예요. 이 질감.\" 방앗간 사장님이 한 봉지를 덤으로 준다.", "Four bags of starch: from Gangwon, from Chungcheong, a factory one, and one freshly milled at the market. The fresh-milled one is chewiest. Geumbyeol stretches a strand a full hand-span. It holds. \"This. This texture.\" The mill owner throws in an extra bag."]],
       [["요즘 냉면집에서 파는 평양냉면이랑 비슷하니 그걸로 대신하자고 한다", "Say it's close enough to the cold noodles sold at restaurants, so just use those"], 0, ["사 온 면은 메밀면이다. 금별이 한 젓가락 먹고 내려놓는다. \"맛있어요. 근데 우리 국수는 아니에요.\" 금별이 앞치마를 푼다. 잔치 국수는 사장님이 평소 메뉴로 하기로 한다.", "The store-bought noodles are buckwheat. Geumbyeol takes one bite and sets the chopsticks down. \"It's good. But it's not our noodles.\" Geumbyeol takes off the apron. The owner decides to make the usual menu for the party."]]]],
    [["잔치 사흘 전. 경로당 회장님이 현수막 문구를 묻는다. \"'탈북민 금별 씨의 북한 국수'라고 크게 쓰면 사람들이 많이 오겠지?\" 금별이 대답을 못 한다.", "Three days before the party, the senior center head asks about the banner. \"If we write big, 'North Korean noodles by defector Geumbyeol,' people will flock, right?\" Geumbyeol can't answer."],
      [[["금별에게 판에 뭐라고 쓰고 싶은지 직접 정하게 하자고 한다", "Suggest letting Geumbyeol decide what goes on the sign"], 1, ["금별이 종이에 쓴다. '감자 국수. 함경도 우리 엄마 손맛. 대전 사는 금별이 뽑았어요.' 회장님이 읽고 고개를 끄덕인다. \"이게 더 먹고 싶네.\" 금별이 '대전 사는'에 밑줄을 긋는다.", "Geumbyeol writes on paper: \"Potato noodles. My mom's Hamgyeong cooking. Pressed by Geumbyeol, who lives in Daejeon.\" The head reads it and nods. \"This makes me hungrier.\" Geumbyeol underlines \"who lives in Daejeon.\""]],
       ["friend", 1, ["친구가 잔치 안내판을 그린다. 감자 그림, 국수 누르개 그림, 그리고 금별이 불러 준 대로 쓴 한 줄. '고향 국수를 대전 감자로 처음 뽑았어요. 맛이 조금 달라도 그게 지금 제 맛이에요.' 금별이 그림을 오래 본다. \"제 말을 제 말 그대로 써 줬네요.\"", "Your friend draws the party sign: a potato, a noodle press, and one line written exactly as Geumbyeol dictated: \"My first hometown noodles made with Daejeon potatoes. If they taste a bit different, that's what I taste like now.\" Geumbyeol looks at it a long time. \"You wrote my words as my words.\""]],
       [["회장님 말대로 '탈북민'을 크게 넣는 게 사람을 모으기엔 좋겠다고 한다", "Agree with the head that putting \"defector\" in big letters will draw a crowd"], 0, ["현수막이 걸린다. 잔치 날 사람들이 국수보다 금별 얼굴을 본다. \"거기서 어떻게 왔어?\" 질문이 줄을 선다. 금별이 국수를 다 퍼 주고 일찍 주방으로 들어간다.", "The banner goes up. On the day, people look at Geumbyeol's face more than the noodles. \"How did you get out?\" The questions line up. Geumbyeol ladles out all the noodles and retreats early to the kitchen."]]]],
    [["잔치 날, 경로당 마당. 감자 국수 육십 그릇. 맨 끝 자리에 덕보 할아버지가 앉아 있다. 아흔. 한국전쟁 때 열 살에 흥남에서 배 타고 내려왔다. 한 젓가락. 할아버지가 젓가락을 내려놓고 금별을 올려다본다. \"이거... 우리 엄마 국수다.\"", "Party day in the senior center yard: sixty bowls of potato noodles. At the very end sits Grandpa Deokbo, ninety, who came south by ship from Heungnam at age ten during the Korean War. One bite. Grandpa Deokbo sets down the chopsticks and looks up at Geumbyeol. \"This is my mother's noodles.\""],
      [[["금별이 할아버지 옆에 앉아 고향 이야기를 나눌 수 있게, 국수 푸는 일을 주인공이 대신 맡는다", "Take over ladling so Geumbyeol can sit with Grandpa Deokbo and talk about home"], 1, ["금별이 앞치마를 맨 채 할아버지 옆에 앉는다. \"할아버지 고향은 어디예요?\" \"함흥.\" \"저는 청진 옆이에요.\" 둘이 바닷가 이름을 주고받는다. 칠십 년 차이 나는 기억이 한 바닷가에서 만난다. 주인공 국자가 바쁘다.", "Still in the apron, Geumbyeol sits beside Grandpa Deokbo. \"Where's home for you, Grandpa?\" \"Hamheung.\" \"I'm from near Cheongjin.\" They trade the names of beaches. Memories seventy years apart meet on one shoreline. Your ladle stays busy."]],
       [["할아버지께 어머니가 국수를 어떻게 뽑았는지 기억나시는 대로 말씀해 달라고 여쭙는다", "Ask Grandpa Deokbo to share whatever they remember of how their mother pressed the noodles"], 1, ["\"엄마는 꿩 육수를 썼어. 겨울에. 동치미 국물을 반 섞고.\" 금별이 눈을 크게 뜬다. \"우리 엄마도 동치미요!\" 금별이 휴대폰에 받아 적는다. '덕보 할아버지 어머니 방식: 꿩 육수, 동치미 반.' 할아버지가 웃는다. \"칠십 년 만에 누가 받아 적네.\"", "\"Mother used pheasant broth. In winter. Mixed half and half with dongchimi brine.\" Geumbyeol's eyes widen. \"My mom used dongchimi too!\" Geumbyeol types it into their phone: \"Grandpa Deokbo's mother's way: pheasant broth, half dongchimi.\" Grandpa laughs. \"After seventy years, somebody's writing it down.\""]],
       [["줄이 기니까 할아버지께 다 드셨으면 자리를 비켜 달라고 한다", "Say the line is long, so ask Grandpa Deokbo to make room once finished"], 0, ["할아버지가 남은 국물을 서둘러 마시고 일어선다. 지팡이를 짚고 경로당 문을 나간다. 금별은 국수를 푸느라 그 뒷모습을 보지 못한다. 그날 이후 할아버지는 잔치 이야기를 하지 않는다.", "Grandpa Deokbo hurriedly drinks the last of the broth and gets up, leaving through the gate on a cane. Busy ladling, Geumbyeol never sees them go. Grandpa never mentions the party again."]]]],
    [["두 달 뒤. 국숫집 사장님이 말한다. \"감자 국수 찾는 손님이 자꾸 와. 금별아, 토요일 하루 네 국수 해 볼래?\" 금별이 국수 누르개를 닦다 멈춘다. 가게 벽엔 아직 손님 질문이 붙을 자리가 비어 있다.", "Two months later the noodle shop owner says, \"Customers keep asking for the potato noodles. Geumbyeol, want to do your noodles one day a week, Saturdays?\" Geumbyeol stops mid-wipe on the noodle press. On the shop wall, a spot is still empty."],
      [[["토요일 메뉴판에 금별이 정한 그 한 줄을 넣자고 한다. '대전 사람이에요, 고향은 북쪽이고요.'", "Suggest putting Geumbyeol's line on the Saturday menu: \"I'm from Daejeon. My hometown's up north.\""], 1, ["토요일 메뉴판. '감자 국수(토요일만). 만든 사람: 금별. 대전 사람이에요, 고향은 북쪽이고요.' 손님 하나가 읽고 묻는다. \"북쪽 어디요?\" 금별이 웃으며 답한다. \"바닷가요. 국수 드셔 보시면 알아요.\" 질문이 거기서 맛 이야기로 넘어간다.", "The Saturday menu: \"Potato noodles (Saturdays only). Made by Geumbyeol. I'm from Daejeon. My hometown's up north.\" A customer reads it and asks, \"Where up north?\" Geumbyeol smiles. \"By the sea. Try the noodles and you'll know.\" The question turns into talk about flavor."]],
       [["토요일 첫 그릇은 덕보 할아버지께 꿩 육수 대신 닭 육수, 동치미 반으로 대접하자고 한다", "Suggest serving the first Saturday bowl to Grandpa Deokbo, with chicken broth in place of pheasant and half dongchimi"], 1, ["덕보 할아버지가 지팡이를 짚고 온다. 한 그릇. 국물을 마시고 한참 말이 없다. \"꿩은 아니어도 엄마 맛이야.\" 할아버지가 지갑에서 만 원을 꺼낸다. 금별이 손사래를 친다. 할아버지가 말한다. \"단골은 값을 내는 거야.\"", "Grandpa Deokbo arrives on a cane. One bowl. Drinks the broth and is quiet a long while. \"Not pheasant, but it's Mother's taste.\" Grandpa takes ten thousand won from a wallet. Geumbyeol waves it away. Grandpa says, \"Regulars pay.\""]],
       [["토요일 장사는 손님 반응이 걱정되니 조금 더 지켜보자고 한다", "Say worry about how customers will react, so wait and see a bit longer"], 0, ["한 달, 두 달. 토요일 메뉴는 생기지 않는다. 국수 누르개는 주방 선반 맨 위로 올라간다. 덕보 할아버지가 가끔 문 앞에서 묻는다. \"감자 국수는 언제 해?\" 금별이 고개를 숙인다.", "A month, two. No Saturday menu appears. The noodle press goes up to the top shelf. Now and then Grandpa Deokbo asks at the door, \"When are the potato noodles?\" Geumbyeol looks down."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.noodle_press) K.bag.ITEMS.noodle_press = { ic: "🥔", n: ["금별의 국수 누르개 손잡이", "Geumbyeol's noodle press handle"], price: 0, buff: 10, d: ["반질반질 닳은 나무 손잡이. 금별이 새 손잡이로 바꾸며 준 옛 것. 들고 있으면 10분 동안 XP +10%.", "A worn, glossy wooden handle; Geumbyeol gave you the old one after replacing it. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("non:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("nongma:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🥔 보문산 아래 국숫집, \"어디서 왔어?\" 오늘만 세 번째 질문에 금별이 웃는 얼굴로 굳는다.", "🥔 At a noodle shop below Bomunsan, Geumbyeol's smile freezes at the third \"Where are you from?\" of the day."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "nongma"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("noodle_press", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("금별의 감자 국수", "Geumbyeol's Potato Noodles"));
      if (good) K.life?.add?.("social", 8);
      K.emit("nongma", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🥔", color: "#fcd9a8", t: L("금별의 감자 국수", "Geumbyeol's Potato Noodles"), m: L(`${S.step + 1}/${N}장, 보문산 아래 동네 국숫집`, `Chapter ${S.step + 1}/${N}, A noodle shop below Bomunsan`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "nongma"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥔 금별의 감자 국수", "🥔 Geumbyeol's Potato Noodles"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("보문산 아래 국숫집 토요일 메뉴판. \"감자 국수(토요일만). 만든 사람: 금별. 대전 사람이에요, 고향은 북쪽이고요.\"", "The Saturday menu at the noodle shop below Bomunsan: \"Potato noodles (Saturdays only). Made by Geumbyeol. I'm from Daejeon. My hometown's up north.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to southern Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orno:" + S.step + a) - mix("orno:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "nongma-done";
            p.append(el("p", null, res.gift ? L("금별이 닳은 나무 손잡이 하나를 건넨다. \"누르개 손잡이를 새로 바꿨어요. 이 옛 거는 일곱 번째 반죽 때 같이 있었으니까요.\"", "Geumbyeol hands you a worn wooden handle. \"I replaced the press handle. This old one was there for the seventh batch.\"") : L("국숫집 사장님이 감자 전분 한 봉지를 싸 준다. \"방앗간 거야. 끊어지지 않는 거.\"", "The noodle shop owner wraps up a bag of potato starch. \"From the mill. The kind that doesn't break.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.nongma = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
