/* campus-dawntofu.js: 🧈 새벽 세 시의 두부. 갈마동 시장 골목 두부집의 두부는 삼 년째 낮에 방에서 나오지 않는 스물여섯 선재가 새벽 세 시에 만든다. 선재 엄마, 이가 다 빠져 순두부만 드시는 옥례 할머니(모두 지어낸 인물)와 주인공이 쪽지 한 장부터 선재의 첫 아침 한 시간까지 함께 가는 시내 이야기 다섯 장.
   - 버스로 월평 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 두부판 쪽지, 2장 할머니의 숟가락, 3장 주방 발 뒤, 4장 콩 사러 가는 길, 5장 아침 한 시간. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 tofu_note(선재의 쪽지, 버프).
   이벤트 dawnTofu {step, good, done, warm}
   API: KRPG.dawnTofu = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.dawntofu.v1"  끄기 ?dawntofu=0, 시험 ?dawntofuany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]dawntofu=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.dawntofu.v1", ANY = /[?&]dawntofuany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["갈마동 시장 골목 두부집, 아침 일곱 시. 판두부가 아직 따뜻하다. 한 모 사 들고 고소하다고 하자 선재 엄마가 웃다가 목소리를 낮춘다. \"이건 우리 애가 새벽 세 시에 만들어요. 스물여섯인데 삼 년째 낮엔 방에서 안 나와요. 손님들은 다 내가 만드는 줄 알아요.\"", "A tofu shop in a Galma-dong market alley, 7 a.m. The slab tofu is still warm. When you buy a block and say how nutty it tastes, Seonjae's mom smiles, then lowers their voice. \"My kid makes these at three in the morning. Twenty-six, and for three years they haven't come out of their room in daylight. Customers all think I make it.\""],
      [[["종이에 \"오늘 두부 정말 고소했어요\"라고 써서, 빈 두부판에 붙여 두어도 되는지 묻는다", "Write \"Today's tofu was really nutty\" on a slip and ask if you can stick it on the empty tofu tray"], 1, ["엄마가 쪽지를 두부판에 붙여 주방 안쪽에 넣는다. 다음 날 아침 판 위에 작은 쪽지가 하나 더. 연필 글씨다. '고맙습니다. 간수를 조금 줄였어요.' 엄마가 그 쪽지를 오래 본다. \"삼 년 만에 우리 애가 남한테 쓴 글이에요.\"", "Mom tucks the note on the tray into the back kitchen. The next morning, another small slip sits on the tray, in pencil: \"Thank you. I used a little less brine.\" Mom stares at it a long time. \"First thing my kid has written to anyone in three years.\""]],
       [["선재가 어떻게 말 거는 걸 편해하는지 엄마에게 먼저 묻는다", "First ask Mom how Seonjae is most comfortable being talked to"], 1, ["\"얼굴 보는 건 힘들어해요. 문자는 읽어요. 답은 잘 안 해도.\" 엄마 휴대폰으로 한 줄 보낸다. '오늘 두부 산 사람이에요. 고소했어요.' 한참 뒤 답이 온다. '네.' 엄마가 화면을 보여 주며 웃는다. \"네, 래요. 네.\"", "\"Faces are hard for them. They read texts, though they rarely answer.\" You send one line from Mom's phone: \"I bought your tofu today. It was nutty.\" A long while later: \"OK.\" Mom shows you the screen, smiling. \"OK, they said. OK.\""]],
       [["지금 방문 앞에 가서 직접 말해 보겠다고 한다", "Say you'll go to their door right now and talk to them directly"], 0, ["주방 안쪽 방문을 두드린다. 안에서 의자 끄는 소리, 그다음 아무 소리도 없다. 다음 날 아침 두부집 판이 비어 있다. 엄마가 말한다. \"새벽에 안 나왔어요.\"", "You knock on the room off the back kitchen. A chair scrapes inside, then nothing. The next morning the trays are empty. Mom says, \"They didn't come out last night.\""]]]],
    [["두부집 앞 평상. 옥례 할머니가 순두부 한 그릇을 숟가락으로 떠 드신다. \"틀니가 깨져서 이것만 먹어. 근데 요즘 이 집 순두부가 더 보드라워졌어.\" 할머니가 빈 그릇을 내민다. 주방 쪽 발이 살짝 흔들린다.", "The bench outside the tofu shop. Grandma Ongnye spoons up a bowl of soft tofu. \"My dentures broke, so this is all I eat. But this shop's soft tofu has gotten silkier lately.\" Grandma holds out the empty bowl. The kitchen curtain sways slightly."],
      [[["할머니 말씀을 그대로 쪽지에 받아 적어 두부판에 붙인다", "Write Grandma's words down exactly on a slip and stick it to the tofu tray"], 1, ["'이가 없어서 숟가락으로 떠먹는 게 좋아. 요새 더 보드라워.' 다음 날 쪽지. '할머니 거는 따로 덜 굳혀서 떠 놓을게요. 파란 통이에요.' 그날부터 냉장고 맨 아래 칸에 파란 통 하나가 생긴다.", "\"No teeth, so I like what I can spoon up. It's silkier lately.\" The next day's slip: \"I'll set Grandma's aside, less firm, in a blue tub.\" From that day, a blue tub sits on the bottom shelf of the fridge."]],
       [["할머니가 다 비운 그릇을 씻어서, 빈 그릇째 주방에 돌려보내자고 한다", "Suggest washing Grandma's emptied bowl and sending it back to the kitchen as it is"], 1, ["깨끗이 비운 그릇이 주방 발 안으로 들어간다. 저녁에 엄마가 문자를 보여 준다. 선재가 보낸 것이다. '그릇 다 비웠어요?' 엄마가 답한다. '한 숟갈도 안 남겼어.' 답이 온다. '내일도 할게요.'", "The scraped-clean bowl goes in past the curtain. That evening Mom shows you a text from Seonjae: \"Did Grandma finish it all?\" Mom replies, \"Not a spoonful left.\" The answer: \"I'll make it tomorrow too.\""]],
       [["할머니껜 공장 순두부를 사다 드리는 게 더 편하겠다고 한다", "Say it'd be easier to buy Grandma factory soft tofu"], 0, ["할머니가 공장 순두부 봉지를 받아 든다. \"고맙네.\" 다음 날부터 할머니는 평상에 오지 않는다. 주방 발 뒤에서 만들던 덜 굳힌 순두부는 그 주에 다시 판두부가 된다.", "Grandma takes the packet of factory tofu. \"Thank you.\" From the next day, Grandma stops coming to the bench. The less-firm batch made behind the curtain turns back into slab tofu that week."]]]],
    [["새 쪽지. 글씨가 떨린다. '할머니가 드시는 걸 한 번 보고 싶어요. 근데 사람 앞에는 못 서겠어요.' 엄마가 쪽지를 두 번 읽는다. \"보고 싶대요. 우리 애가.\"", "A new slip, the handwriting shaky: \"I'd like to see Grandma eat, just once. But I can't stand in front of people.\" Mom reads it twice. \"They want to see. My kid.\""],
      [[["가게 문 열기 전 새벽 여섯 시, 할머니가 안쪽 식탁에서 드시고 선재는 주방 발 뒤에서 보게 하자고 한다", "Suggest 6 a.m. before opening: Grandma eats at the inside table while Seonjae watches from behind the kitchen curtain"], 1, ["새벽 여섯 시, 불은 하나만 켠다. 할머니가 파란 통 순두부를 떠 드신다. 발 아래로 슬리퍼 한 켤레가 보인다. 할머니가 숟가락을 내려놓고 발 쪽에 대고 말한다. \"자네 순두부 덕에 내가 요새 밥심이 나.\" 발 뒤에서 아주 작게, \"네.\"", "Six a.m., just one light on. Grandma spoons tofu from the blue tub. Under the curtain, a pair of slippers. Grandma sets down the spoon and speaks toward the curtain. \"Your tofu's what keeps me going these days.\" From behind it, very softly: \"Thank you.\""]],
       ["friend", 1, ["친구가 쪽지를 한 장 쓴다. '나도 고3 끝나고 일 년 동안 집 밖에 거의 안 나갔어요. 그때 사람 대신 길고양이 밥 주는 일만 했어요. 그게 첫 계단이었어요.' 다음 날 답 쪽지. '저한텐 두부가 그거예요.' 친구가 쪽지를 지갑에 넣는다.", "Your friend writes a slip: \"After my last year of high school I barely left home for a year too. Instead of people, I just fed the street cats. That was my first step.\" The next day's reply: \"For me, it's the tofu.\" Your friend tucks the slip into their wallet."]],
       [["할머니가 드실 때 깜짝 놀래 주자며 주방 발을 걷자고 한다", "Suggest pulling back the curtain while Grandma eats, as a surprise"], 0, ["발을 걷는 순간 선재가 등을 돌린다. 방문이 닫힌다. 할머니가 숟가락을 든 채 굳는다. 그 주 쪽지는 오지 않는다. 두부판 위엔 엄마 글씨로 '오늘은 쉽니다'.", "The moment the curtain goes up, Seonjae turns away. A door shuts. Grandma freezes, spoon in hand. No slips come that week. On the tray, in Mom's hand: \"Closed today.\""]]]],
    [["콩을 대 주던 트럭이 끊겼다. 갑천 건너 농협 창고까지 가야 한다. 엄마는 허리가 아파 못 간다. 쪽지. '제가 갈게요. 근데 무서워요.' 삼 년 만에 낮에 나가는 길이다.", "The truck that delivered soybeans has stopped coming. Someone has to go to the co-op warehouse across the Gapcheon. Mom's back is too sore. A slip: \"I'll go. But I'm scared.\" It's the first daylight trip out in three years."],
      [[["힘들면 \"콩\" 한 글자만 보내면 아무것도 안 묻고 바로 같이 돌아오자고 약속한다", "Promise that if it gets hard, they just text one word, \"beans,\" and you'll turn back together with no questions"], 1, ["농협 창고 앞에서 휴대폰이 울린다. '콩.' 둘은 말없이 돌아선다. 다리 위에서 선재가 멈춘다. 숨을 고른다. 그리고 문자를 보낸다. '아니에요, 갈 수 있어요.' 다시 돌아선다. 콩 두 포대를 사서 나온다.", "Outside the co-op warehouse your phone buzzes: \"beans.\" You both turn back without a word. On the bridge, Seonjae stops and catches their breath. Then texts: \"Actually, I can go.\" You turn around again. You come out with two sacks of soybeans."]],
       [["사람 적은 아침 일곱 시에, 찻길 대신 갑천 둑길로 가자고 한다", "Suggest going at 7 a.m. when it's quiet, along the Gapcheon embankment instead of the road"], 1, ["둑길엔 왜가리 한 마리와 자전거 둘. 선재가 모자를 깊이 눌러쓰고 걷는다. 중간쯤 강물을 한참 본다. \"물 색이 이랬구나. 잊고 있었어요.\" 농협 직원이 콩 포대를 내주며 묻는다. \"두부 하시는구나?\" 선재가 고개를 끄덕인다.", "On the embankment path: one heron and two bikes. Seonjae walks with a cap pulled low, and halfway stops to look at the river a long while. \"So this is what the water looks like. I'd forgotten.\" The co-op worker hands over the sacks. \"You make tofu?\" Seonjae nods."]],
       [["빨리 익숙해져야 하니 사람 많은 토요일 한낮에 가자고 한다", "Say they need to get used to it fast, so go at busy Saturday noon"], 0, ["버스 정류장에서 사람들이 밀려든다. 선재가 벽에 등을 붙이고 숨을 몰아쉰다. 둘은 버스를 타지 못하고 돌아온다. 그날 밤 방에 불이 꺼진 채 새벽 세 시에도 켜지지 않는다.", "At the bus stop the crowd surges. Seonjae presses their back to a wall, breathing hard. You don't get on the bus. That night the light stays off, even at 3 a.m."]]]],
    [["반년 뒤 아침 일곱 시. 두부집 계산대에 앞치마를 맨 선재가 서 있다. 일곱 시부터 여덟 시까지, 하루 한 시간이다. 손이 조금 떨린다. 평상에 옥례 할머니가 먼저 와 앉아 있다.", "Six months later, 7 a.m. Seonjae stands at the counter in an apron, seven to eight, one hour a day. Their hands shake a little. On the bench, Grandma Ongnye is already sitting, first in line."],
      [[["선재가 할머니께 파란 통 순두부를 직접 떠 드리게 한다", "Let Seonjae spoon the blue-tub tofu for Grandma themselves"], 1, ["선재가 그릇에 순두부를 뜬다. 두 손으로 내민다. \"오늘 거는 더 보드랍게 했어요.\" 할머니가 선재 손을 덥석 잡는다. \"얼굴 보니 좋다. 목소리도 좋네.\" 선재가 웃는다. 엄마가 계산대 뒤에서 고개를 돌린다.", "Seonjae spoons tofu into a bowl and offers it with both hands. \"I made today's extra soft.\" Grandma grabs Seonjae's hand. \"Good to see your face. Good voice, too.\" Seonjae smiles. Behind the counter, Mom turns away."]],
       [["선재가 직접 쓴 작은 판을 두부판 옆에 세우자고 한다", "Suggest Seonjae write a small sign to stand beside the tofu tray"], 1, ["'새벽 세 시 두부. 만든 사람: 선재. 이 불편하신 분은 말씀하세요, 덜 굳혀 드려요.' 손님 하나가 판을 읽고 묻는다. \"선재 씨가 누구예요?\" 선재가 조그맣게 손을 든다. \"저요.\"", "\"3 a.m. tofu. Made by Seonjae. Trouble chewing? Just ask, I'll make it softer.\" A customer reads it and asks, \"Who's Seonjae?\" Seonjae raises a hand, just a little. \"Me.\""]],
       [["엄마가 동네 단체방에 \"방에만 있던 우리 애가 드디어 나왔어요\"라고 자랑하게 한다", "Have Mom announce in the neighborhood group chat, \"My kid who stayed in their room has finally come out!\""], 0, ["단체방에 축하 글이 쏟아진다. 다음 날 손님들이 선재를 구경하러 온다. \"그 애가 너야?\" 선재가 계산대 밑으로 몸을 숙인다. 다음 날 일곱 시 계산대엔 엄마만 서 있다.", "Congratulations flood the chat. The next day people come to look at Seonjae. \"So you're the one?\" Seonjae ducks behind the counter. The following day at seven, only Mom stands at the counter."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.tofu_note) K.bag.ITEMS.tofu_note = { ic: "🧈", n: ["선재의 쪽지", "Seonjae's note"], price: 0, buff: 10, d: ["연필로 쓴 작은 쪽지. \"고맙습니다. 간수를 조금 줄였어요.\" 들고 있으면 10분 동안 XP +10%.", "A small note in pencil: \"Thank you. I used a little less brine.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("daw:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("dawntofu:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🧈 갈마동 시장 골목 두부집, 아직 따뜻한 판두부. 만든 사람은 삼 년째 낮에 방 밖으로 나오지 않는다.", "🧈 A tofu shop in a Galma-dong market alley, the slab tofu still warm. Whoever made it hasn't come out of their room in daylight for three years."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "dawntofu"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("tofu_note", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("새벽 세 시의 두부", "Tofu at 3 A.M."));
      if (good) K.life?.add?.("social", 8);
      K.emit("dawnTofu", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🧈", color: "#fde68a", t: L("새벽 세 시의 두부", "Tofu at 3 A.M."), m: L(`${S.step + 1}/${N}장, 갈마동 시장 골목 두부집`, `Chapter ${S.step + 1}/${N}, A tofu shop in a Galma-dong market alley`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "dawntofu"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🧈 새벽 세 시의 두부", "🧈 Tofu at 3 A.M."))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 두부집 두부판 옆에 연필 글씨 판. \"새벽 세 시 두부. 만든 사람: 선재.\" 냉장고 맨 아래 칸엔 파란 통 하나.", "Beside the tofu tray at the Galma-dong shop, a sign in pencil: \"3 a.m. tofu. Made by Seonjae.\" On the bottom shelf of the fridge, one blue tub."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong-Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orda:" + S.step + a) - mix("orda:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "dawntofu-done";
            p.append(el("p", null, res.gift ? L("선재 엄마가 접은 쪽지 하나를 건넨다. \"우리 애가 드리래요. 처음 쓴 쪽지 사진 찍어 두고, 진짜는 당신 주래요.\"", "Seonjae's mom hands you a folded slip. \"My kid wants you to have it. They took a photo of the first note and said the real one should go to you.\"") : L("선재 엄마가 따뜻한 두부 한 모를 비닐에 싸 준다. \"새벽 거예요.\"", "Seonjae's mom wraps a warm block of tofu for you. \"This morning's batch.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.dawnTofu = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
