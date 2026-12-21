/* campus-halfssam.js: 🥗 반반 쌈. 은행동 고깃집 골목 한가운데, 스물아홉 푸름(지어낸 인물)이 채식 분식집을 열었다. 개업 첫 주 손님은 하루 셋. 양옆 고깃집에선 숯불 연기가 넘어온다. 골목 상인회장 곽 회장님은 삼십 년째 갈빗집을 한다. "고기 골목에 풀 가게라니." 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 대흥, 은행, 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 손님 셋, 2장 상인회, 3장 시식단, 4장 곽 회장님 손주, 5장 골목 잔치. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 ssamjang(채소 쌈장, 버프).
   이벤트 halfSsam {step, good, done, warm}
   API: KRPG.halfSsam = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.halfssam.v1"  끄기 ?halfssam=0, 시험 ?halfssamany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]halfssam=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.halfssam.v1", ANY = /[?&]halfssamany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["저녁 일곱 시, 은행동 고깃집 골목. 양옆 가게는 줄을 섰다. 가운데 푸름의 채식 분식집은 빈 의자 여덟. 메뉴판엔 '두부 스테이크', '병아리콩 커리'. 푸름이 앞치마를 만지작거린다. \"사람들이 메뉴판 보고 그냥 지나가요. 무슨 음식인지 모르겠대요.\"", "Seven p.m., the meat restaurant alley in Eunhaeng-dong. Lines outside the places on either side. In the middle, Pureum's vegetarian snack bar: eight empty chairs. The menu reads 'tofu steak', 'chickpea curry'. Pureum fiddles with an apron. \"People look at the menu and walk on. They say they don't know what any of it is.\""],
      [[["익숙한 이름부터 메뉴에 넣자고 한다. 채소 떡볶이, 버섯 김밥처럼 골목 사람들이 아는 음식으로", "Suggest starting with familiar names on the menu: vegetable tteokbokki, mushroom gimbap, food the alley's people already know"], 1, ["새 메뉴판. '버섯 김밥. 채소 떡볶이. 두부 스테이크(고기 안 들어간 떡갈비 같은 것).' 고깃집 줄에 서 있던 사람 하나가 들어온다. \"떡볶이 하나요. 기다리기 지루해서.\" 다 먹고 하나 더 시킨다.", "A new menu: 'Mushroom gimbap. Vegetable tteokbokki. Tofu steak (like tteokgalbi, minus the meat).' Someone waiting in the barbecue line wanders in. \"One tteokbokki. Got bored waiting.\" Finishes it and orders another."]],
       [["떡 한 접시 들고 양옆 고깃집과 곽 회장님께 개업 인사를 가자고 한다", "Suggest bringing a plate of rice cakes to the barbecue places on both sides and to Chair Gwak, to say hello as the new shop"], 1, ["곽 회장님이 떡을 받는다. 한참 본다. \"풀 가게가 인사를 다 오네.\" 그리고 말한다. \"우리 집 손님 기다릴 때 거기 가서 떡볶이 먹으라 할게. 줄 길면 손님들 짜증 내거든.\" 그날 밤, 푸름 가게에 손님 열하나.", "Chair Gwak takes the rice cakes and looks at them for a while. \"A veggie shop that actually comes to say hello.\" Then: \"I'll tell my customers to grab tteokbokki at your place while they wait. They get cranky when the line's long.\" That night, Pureum has eleven customers."]],
       [["가게 SNS에 '고기 연기 때문에 힘들다'고 올려서 채식하는 사람들 응원을 받자고 한다", "Suggest posting on the shop's social media that the barbecue smoke is hard to bear, to rally vegetarian supporters"], 0, ["글이 퍼진다. 댓글이 응원 반, 싸움 반. 다음 날 곽 회장님이 캡처를 들고 온다. \"우리 골목 욕했다며?\" 상인회 단톡방에서 푸름이 조용히 빠진다.", "The post spreads. Half the comments supportive, half fighting. The next day Chair Gwak shows up with a screenshot. \"Heard you trashed our alley?\" Pureum quietly leaves the merchants' group chat."]]]],
    [["상인회 회의, 갈빗집 2층. 안건은 가을 골목 잔치. 상인 열둘이 모였다. 곽 회장님이 말한다. \"올해 주제는 '숯불 골목'이야.\" 다들 고개를 끄덕인다. 푸름이 손을 들까 말까 한다.", "Merchants' meeting, upstairs at the galbi house. The agenda: the autumn alley festival. Twelve merchants. Chair Gwak says, \"This year's theme is 'Charcoal Alley'.\" Everyone nods. Pureum hesitates, hand half raised."],
      [[["고깃집 쌈에 곁들일 채소 쌈장과 쌈 채소를 푸름 가게가 맡겠다고 제안하자고 한다. 숯불 골목에 같이 끼는 방법으로", "Suggest Pureum offer to handle the vegetable ssamjang and wraps to go with the barbecue. A way to be part of Charcoal Alley"], 1, ["곽 회장님이 눈썹을 올린다. \"쌈장을 풀 가게가?\" 푸름이 통 하나를 내민다. 된장, 견과, 버섯. 회장님이 상추에 싸서 먹는다. 아무 말 없다. 한 번 더 먹는다. \"이거 우리 가게에도 갖다 놔.\"", "Chair Gwak raises an eyebrow. \"Ssamjang, from the veggie shop?\" Pureum holds out a tub: doenjang, nuts, mushrooms. The chair wraps some in lettuce and eats. Silence. Eats another. \"Bring some of this to my place too.\""]],
       [["잔치 다음 날 골목 청소를 푸름이 같이 맡겠다고 하자고 한다. 숯 재, 기름 자국까지", "Suggest Pureum volunteer for the alley cleanup the day after the festival, charcoal ash and grease stains included"], 1, ["청소 당번표에 푸름 이름이 첫 줄에 들어간다. 다른 상인 하나가 말한다. \"그럼 나는 둘째 줄.\" 곽 회장님이 웃는다. \"작년엔 청소하겠다는 사람이 없어서 내가 다 했어.\" 회의가 끝나고 회장님이 푸름에게 커피를 건넨다.", "Pureum's name goes in the first line of the cleanup roster. Another merchant says, \"Then I'll take the second line.\" Chair Gwak laughs. \"Last year nobody volunteered, so I did it all.\" After the meeting, the chair hands Pureum a coffee."]],
       [["채식 가게는 숯불 잔치랑 안 맞으니 올해는 빠지자고 한다", "Say a vegetarian shop doesn't fit a charcoal festival, so sit this year out"], 0, ["잔치 날, 골목에 사람이 넘친다. 푸름 가게만 셔터가 반쯤 내려가 있다. 지나가는 사람이 묻는다. \"여기 문 닫았어요?\" 다음 날 청소 당번표에 푸름 이름은 없다. 다음 회의 공지도 안 온다.", "Festival day, the alley overflows. Only Pureum's shutter is half down. A passerby asks, \"Is this place closed?\" Pureum's name isn't on the next day's cleanup roster. No notice for the next meeting arrives either."]]]],
    [["쌈장은 나가는데 본 메뉴는 아직 안 팔린다. 푸름이 메뉴판을 노려본다. \"고깃집 손님들은 쌈장만 맛있대요. 근데 우리 가게에 앉아서 먹는 사람은 없어요. 뭐가 문제인지 모르겠어요.\"", "The ssamjang sells, but the main menu still doesn't. Pureum glares at the menu board. \"The barbecue customers say only the ssamjang is good. Nobody actually sits down in my shop to eat. I don't know what's wrong.\""],
      [[["고깃집에 오는 손님에게 작은 시식 접시를 돌리고, 솔직한 한 줄 평을 받자고 한다", "Suggest handing out small tasting plates to barbecue customers and collecting one honest line of feedback each"], 1, ["시식 쪽지 서른 장. '두부 스테이크 짜요.' '커리는 맛있는데 이름이 어려워요.' '김밥 최고.' '양이 적어요.' 푸름이 쪽지를 벽에 붙인다. 소금 반으로. 이름은 '병아리콩 카레'로. 양은 한 숟가락 더.", "Thirty feedback slips. 'Tofu steak too salty.' 'Curry tastes great but the name's hard.' 'Gimbap is the best.' 'Portions are small.' Pureum tapes them to the wall. Half the salt. Renames it 'chickpea kare'. One more scoop per plate."]],
       ["friend", 1, ["친구가 말한다. \"우리 학교 요리 동아리 열 명, 고기 먹는 애 여덟, 채식하는 애 둘이야. 다 같이 시식단 해 줄게.\" 토요일, 열 명이 테이블 둘에 앉는다. 고기 먹는 애가 두부 스테이크를 먹고 말한다. \"이거 고기 없어도 배부르네?\" 채식하는 애가 말한다. \"떡볶이 소스에 멸치 안 들어갔죠? 드디어 먹을 데가 생겼다.\"", "Your friend says, \"My school's cooking club is ten people: eight meat eaters, two vegetarians. We'll all be your tasting panel.\" Saturday, ten people across two tables. A meat eater tries the tofu steak. \"This is actually filling without meat?\" A vegetarian says, \"No anchovy in the tteokbokki sauce, right? Finally, a place I can eat.\""]],
       [["채식은 원래 비싸니까 값을 더 올리고 고급 손님을 노리자고 한다", "Say vegetarian food is pricey anyway, so raise prices and go after upscale customers"], 0, ["두부 스테이크 만 사천 원. 골목 손님들이 메뉴판을 보고 웃는다. \"갈비보다 비싼 두부네.\" 고급 손님은 고깃집 골목까지 오지 않는다. 빈 의자 여덟이 그대로다.", "Tofu steak, 14,000 won. Alley passersby laugh at the menu. \"Tofu that costs more than galbi.\" Upscale diners never come to a barbecue alley. Eight empty chairs stay empty."]]]],
    [["어느 저녁, 곽 회장님이 푸름 가게 문을 연다. 손에 여섯 살 손주가 매달려 있다. 회장님 얼굴이 어둡다. \"얘가 우유, 달걀, 해산물 알레르기가 있어. 우리 골목에서 먹을 데가 하나도 없어. 갈비는 양념에 뭐가 들어가서. 혹시 여기는...\"", "One evening Chair Gwak opens Pureum's door, a six-year-old grandkid hanging on one hand. The chair looks worried. \"This one's allergic to milk, eggs and seafood. There's not a single place in our alley the kid can eat. The galbi marinade has stuff in it. Is there anything here...\""],
      [[["메뉴마다 재료표를 같이 보며 손주가 먹을 수 있는 걸 하나씩 확인하자고 한다. 조리 도구도", "Suggest going through the ingredient list for each dish together, checking one by one what the grandkid can eat, cooking tools included"], 1, ["푸름이 재료표를 꺼낸다. 김밥: 마요네즈 없음. 떡볶이: 멸치 없음. 그런데 두부 스테이크 빵가루엔 달걀이 있다. \"이건 빼고, 나머지는 돼요.\" 손주가 떡볶이를 먹는다. 국물까지. 회장님이 말한다. \"얘가 밖에서 밥 다 먹은 거 처음이야.\"", "Pureum brings out the ingredient sheets. Gimbap: no mayo. Tteokbokki: no anchovy. But the tofu steak breading has egg. \"Not that one. The rest are fine.\" The grandkid eats tteokbokki down to the sauce. The chair says, \"First time this kid has finished a meal eating out.\""]],
       [["메뉴판에 알레르기 표시를 붙이자고 한다. 골목 다른 가게들도 쓸 수 있게 같은 모양으로", "Suggest putting allergy labels on the menu, in a format the other alley shops can use too"], 1, ["메뉴판 옆에 작은 그림. 우유 없음, 달걀 없음, 해산물 없음. 다음 주, 곽 회장님 갈빗집 메뉴판에도 같은 그림이 붙는다. '소금구이: 우유 없음, 달걀 없음, 해산물 없음.' 회장님이 말한다. \"우리 가게도 이제 손주 데려와도 되네.\"", "Small icons next to the menu: no milk, no egg, no seafood. The next week, the same icons appear on Chair Gwak's galbi menu: 'Salt-grilled: no milk, no egg, no seafood.' The chair says, \"Now I can bring my grandkid to my own place too.\""]],
       [["채식이니 다 괜찮을 거라고, 그냥 아무거나 주자고 한다", "Say it's vegetarian, so it's all probably fine. Just serve whatever"], 0, ["푸름이 두부 스테이크를 낸다. 십 분 뒤 손주 입가가 빨개진다. 빵가루 속 달걀. 회장님이 손주를 안고 약국으로 뛴다. 크게 다치진 않았다. 그 뒤로 회장님은 푸름 가게 앞을 빠르게 지나간다.", "Pureum serves the tofu steak. Ten minutes later, red rash around the grandkid's mouth. Egg in the breading. The chair scoops up the kid and runs to the pharmacy. Nothing serious. But after that, the chair walks quickly past Pureum's shop."]]]],
    [["가을 골목 잔치. 현수막엔 '숯불 골목'. 곽 회장님이 푸름에게 묻는다. \"올해 현수막 하나 더 걸까 하는데, 뭐라고 쓰면 좋겠어?\" 푸름이 주인공을 본다.", "The autumn alley festival. The banner says 'Charcoal Alley'. Chair Gwak asks Pureum, \"I'm thinking of hanging one more banner this year. What should it say?\" Pureum looks at the player."],
      [[["'반반 쌈'으로 하자고 한다. 고기 쌈 반, 채소 쌈 반, 누구든 한 상에서", "Suggest 'Half and Half Wraps': half meat, half veggie, everyone at one table"], 1, ["골목 가운데 긴 상. 한쪽엔 곽 회장님 갈비, 다른 쪽엔 푸름 두부 스테이크와 쌈장. 사람들이 반씩 싸 먹는다. 회장님 손주가 채소 쪽에서 상추를 든다. 한 할아버지가 말한다. \"두부를 고기 옆에 싸니까 둘 다 맛있네.\"", "A long table down the middle of the alley. Chair Gwak's galbi on one side, Pureum's tofu steak and ssamjang on the other. People make wraps half and half. The chair's grandkid picks up lettuce from the veggie side. An old-timer says, \"Tofu next to the meat, and both taste better.\""]],
       [["알레르기 그림을 골목 모든 가게 메뉴판에 붙이는 걸 잔치에서 같이 발표하자고 한다", "Suggest announcing at the festival that every shop in the alley will put allergy icons on its menu"], 1, ["곽 회장님이 마이크를 든다. \"올해부터 우리 골목은 메뉴마다 그림 붙입니다. 아이도, 채식하는 사람도, 알레르기 있는 사람도 다 오세요.\" 박수. 회장님이 푸름을 가리킨다. \"저 풀 가게 사장이 시작했어요.\" 푸름이 고개를 숙인다. 웃으면서.", "Chair Gwak takes the mic. \"Starting this year, every menu in our alley gets icons. Kids, vegetarians, people with allergies, everyone's welcome.\" Applause. The chair points at Pureum. \"That veggie shop owner started it.\" Pureum bows. Smiling."]],
       [["채식 가게는 따로 '비건 존'을 만들어 골목 끝에 모으자고 한다. 서로 불편하지 않게", "Suggest a separate 'vegan zone' at the end of the alley for the veggie stalls. So nobody bothers anybody"], 0, ["비건 존은 골목 끝 주차장 옆. 사람들이 숯불 쪽에서 배부르게 먹고 돌아간다. 끝까지 오는 사람은 적다. 회장님 손주는 숯불 쪽에서 먹을 게 없어 일찍 집에 간다.", "The vegan zone ends up beside the parking lot at the alley's far end. People fill up at the charcoal side and head home. Few make it to the end. The chair's grandkid finds nothing to eat on the charcoal side and goes home early."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.ssamjang) K.bag.ITEMS.ssamjang = { ic: "🥗", n: ["채소 쌈장", "The veggie ssamjang"], price: 0, buff: 10, d: ["된장, 견과, 버섯을 넣은 푸름표 쌈장 한 통. 곽 회장님 갈빗집에도 놓인다. 들고 있으면 10분 동안 XP +10%.", "A tub of Pureum's ssamjang with doenjang, nuts and mushrooms. Even Chair Gwak's galbi house stocks it. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("hal:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("halfssam:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🥗 은행동 고깃집 골목 한가운데, 채식 분식집 의자 여덟이 비어 있다. 푸름이 메뉴판 앞에서 앞치마만 만지작거린다.", "🥗 In the middle of Eunhaeng-dong's barbecue alley, eight chairs sit empty at a vegetarian snack bar. Pureum fiddles with an apron by the menu board."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "halfssam"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("ssamjang", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("반반 쌈", "Half and Half Wraps"));
      if (good) K.life?.add?.("social", 8);
      K.emit("halfSsam", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🥗", color: "#d9f99d", t: L("반반 쌈", "Half and Half Wraps"), m: L(`${S.step + 1}/${N}장, 은행동 고깃집 골목 채식 분식집`, `Chapter ${S.step + 1}/${N}, A vegetarian snack bar in Eunhaeng-dong's barbecue alley`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "halfssam"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥗 반반 쌈", "🥗 Half and Half Wraps"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 고깃집 골목 가게마다 메뉴판에 작은 그림 셋. 우유 없음, 달걀 없음, 해산물 없음. 골목 입구엔 '반반 쌈' 현수막.", "Every menu in Eunhaeng-dong's barbecue alley now carries three small icons: no milk, no egg, no seafood. At the alley entrance, a \"Half and Half Wraps\" banner."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대흥, 은행, 선화에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daeheung, Eunhaeng or Seonhwa and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "halfssam-done";
            p.append(el("p", null, res.gift ? L("푸름이 쌈장 한 통을 싸 준다. \"곽 회장님 가게랑 똑같은 거예요. 회장님이 자네 몫도 챙기래요.\"", "Pureum packs you a tub of ssamjang. \"Same as at Chair Gwak's. The chair said to set some aside for you.\"") : L("푸름이 시식 쪽지가 붙은 벽을 가리킨다. \"첫 쪽지 서른 장, 아직 다 붙어 있어요.\"", "Pureum points at the wall of feedback slips. \"The first thirty slips, still all up there.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.halfSsam = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
