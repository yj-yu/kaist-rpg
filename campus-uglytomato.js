/* campus-uglytomato.js: 🍅 못난이 토마토. 노은 농산물 시장 새벽 경매장 앞. 서울 회사를 그만두고 노은 외곽 비닐하우스 한 동에서 첫 해 토마토를 키운 스물아홉 새길(지어낸 인물)의 상자가 '상품 아님'으로 밀려났다. 장마 뒤 절반이 갈라졌다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 경매장 앞 상자, 2장 갈라진 까닭, 3장 못난이 꾸러미, 4장 부모님의 하루, 5장 이듬해 장마.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 tomatojam(토마토 잼, 버프).
   이벤트 uglyTomato {step, good, done, warm}
   API: KRPG.uglyTomato = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.uglytomato.v1"  끄기 ?uglytomato=0, 시험 ?uglytomatoany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]uglytomato=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.uglytomato.v1", ANY = /[?&]uglytomatoany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["새벽 다섯 시, 노은 농산물 시장 경매장 앞. 새길이 토마토 상자 스무 개 옆에 쪼그려 앉아 있다. 중도매인 맹 사장님이 상자 하나를 열더니 고개를 젓는다. \"갈라진 건 상품 안 돼. 상자 값도 안 나와.\" 새길이 말한다. \"장마 끝나고 하루 만에 절반이 이렇게 됐어요. 맛은 똑같은데.\"", "Five a.m., outside the auction hall at the Noeun produce market. Saegil crouches beside twenty boxes of tomatoes. A wholesale buyer, Boss Maeng, opens one box and shakes their head. \"Cracked ones aren't sellable grade. Won't even cover the cost of the box.\" Saegil says, \"Half of them split like this a day after the rainy season ended. They taste exactly the same.\""],
      [[["맹 사장님한테 상품 기준이 정확히 뭔지, 갈라진 건 어디로 가는지 물어보자고 한다", "Suggest asking Boss Maeng exactly what the grading standard is, and where cracked ones usually end up"], 1, ["맹 사장님이 의외로 길게 설명한다. \"금 간 데로 물러지니까 멀리 못 보내. 근데 동네에서 바로 먹을 사람한텐 괜찮지. 소스 가게, 반찬 가게.\" 명함 뒤에 가게 두 곳을 적어 준다. \"첫해면 다 그래. 내년에 다시 와.\"", "Boss Maeng explains at surprising length. \"They go soft along the cracks, so they can't ship far. But they're fine for people who'll eat them right away. Sauce shops, side-dish shops.\" Boss Maeng writes two shop names on the back of a business card. \"Everyone's first year looks like this. Come back next year.\""]],
       [["갈라진 건 따로 모아서 '못난이 토마토, 맛은 똑같아요'라고 솔직하게 써 붙이고 싸게 팔아 보자고 한다", "Suggest gathering the cracked ones separately, labeling them honestly, 'Ugly tomatoes, same taste,' and selling them cheap"], 1, ["시장 입구 좌판. 골판지에 매직으로 쓴다. '못난이 토마토. 장마 때문에 갈라졌어요. 맛은 똑같아요.' 아침 장 보던 어르신이 하나 맛본다. \"달다. 이거 다 줘요, 소스 끓이게.\" 열 시에 좌판이 빈다.", "A stall at the market entrance. Marker on cardboard: 'Ugly tomatoes. Split from the monsoon. Same taste.' A morning shopper tastes one. \"Sweet. Give me all of them, I'll make sauce.\" By ten the stall is empty."]],
       [["갈라진 걸 상자 밑에 깔고 위에만 멀쩡한 걸 올려서 다시 경매에 넣자고 한다", "Say put the cracked ones at the bottom of the boxes, the good ones on top, and send them back to auction"], 0, ["상자가 낙찰된다. 이틀 뒤 맹 사장님한테서 전화가 온다. \"밑에 다 물렀더라. 새길 씨 이름 이제 이 바닥에서 다들 알아.\" 다음 경매에서 새길 상자에 아무도 값을 부르지 않는다.", "The boxes sell. Two days later Boss Maeng calls. \"Everything at the bottom was mush. Everyone in this business knows your name now, Saegil.\" At the next auction, nobody bids on Saegil's boxes."]]]],
    [["노은 외곽, 새길의 비닐하우스. 바닥에 갈라진 토마토가 굴러다닌다. 새길이 말한다. \"유튜브 보고 다 했는데. 비 오기 전엔 물을 안 줬고, 비 온 뒤엔 많이 줬어요. 땅이 말라 보여서.\" 옆 하우스에서 엄 할아버지가 고개를 내민다. 이 동네에서 사십 년 토마토를 키웠다.", "Saegil's greenhouse on the outskirts of Noeun. Split tomatoes roll across the floor. Saegil says, \"I did everything the videos said. No water before the rain, lots after. The soil looked dry.\" From the next greenhouse, Grandpa Eom pokes out a head. Forty years of tomatoes in this neighborhood."],
      [[["엄 할아버지한테 하우스를 같이 한 바퀴 봐 달라고 부탁하자고 한다. 막걸리 한 병 들고", "Suggest asking Grandpa Eom to walk through the greenhouse with you, bringing a bottle of makgeolli"], 1, ["엄 할아버지가 흙을 한 줌 쥔다. \"토마토는 목마르다 갑자기 배 터지게 마시면 껍질이 못 버텨. 마르게 두지도 말고 들이붓지도 말고. 조금씩, 매일.\" 막걸리 잔을 비우고 덧붙인다. \"나도 첫해에 다 터졌어. 우리 땐 유튜브도 없었어.\"", "Grandpa Eom grabs a handful of soil. \"When a tomato goes thirsty and then suddenly drinks its fill, the skin can't hold. Don't let it dry out, don't flood it. A little, every day.\" Grandpa Eom empties the makgeolli cup and adds, \"Mine all split my first year too. And we didn't even have videos back then.\""]],
       [["물 준 날, 양, 비 온 날을 날마다 공책에 적어 보자고 한다. 내년에 비교할 수 있게", "Suggest writing down every day in a notebook when it watered, how much, and when it rained, to compare next year"], 1, ["새길이 공책 첫 장에 쓴다. '7월 21일, 비 40밀리, 물 안 줌.' 한 달이 쌓인다. 넘겨 보니 갈라진 날마다 앞에 '사흘 안 줌, 그다음 많이'가 있다. 새길이 웃는다. \"내 손이 범인이네.\"", "Saegil writes on the first page: 'July 21, 40 mm rain, no watering.' A month piles up. Flipping back, every day with splits is preceded by 'three days dry, then a lot.' Saegil laughs. \"My own hand was the culprit.\""]],
       [["이참에 대출 받아서 자동 관수 스마트 하우스로 싹 바꾸자고 한다. 기계가 알아서 해 주게", "Say take out a loan and switch to a smart greenhouse with automatic irrigation. Let the machines handle it"], 0, ["상담 받은 견적이 새길 일 년 매출의 세 배다. 새길이 서류에 도장을 찍는다. 설치는 가을에 끝난다. 그런데 새길은 여전히 왜 터졌는지 모른다. 그리고 이제 매달 갚을 돈이 있다.", "The quote comes to three times Saegil's yearly revenue. Saegil stamps the papers. Installation finishes in autumn. But Saegil still doesn't know why the tomatoes split. And now there's a monthly payment."]]]],
    [["팔월, 토마토가 또 쏟아진다. 갈라진 것도 섞여 있다. 새길이 말한다. \"시장 좌판은 아침 두 시간뿐이에요. 남는 건 결국 버려요. 노은 아파트에 사람이 이렇게 많은데, 거기까지 갈 길이 없어요.\"", "August, and the tomatoes pour in again, cracked ones mixed in. Saegil says, \"The market stall is only two hours in the morning. Whatever's left gets thrown out. There are so many people in the Noeun apartments, but no way to reach them.\""],
      [[["아파트 주민 단톡방에 '못난이 꾸러미'를 내 보자고 한다. 매주 한 상자, 모양은 섞여 있고 값은 반", "Suggest posting an 'ugly box' in the apartment residents' group chat: one box a week, mixed shapes, half price"], 1, ["첫 주 신청 열두 집. 둘째 주 서른 집. 새길이 목요일마다 경비실 앞에 상자를 쌓는다. 한 집이 쪽지를 붙여 돌려준다. '갈라진 걸로 아이가 처음 토마토를 먹었어요. 모양이 웃기다고.'", "Twelve households sign up the first week. Thirty the second. Every Thursday Saegil stacks boxes by the security office. One household returns a box with a note: 'Our kid ate a tomato for the first time because of the cracked ones. Said the shape was funny.'"]],
       ["friend", 1, ["친구가 말한다. \"연구실에 남는 흙 습도 센서랑 보드 있어. 흙이 마르면 휴대폰으로 알림 오게 해 줄게.\" 주말 하루, 친구가 하우스 기둥에 작은 상자를 단다. 저녁에 새길 휴대폰이 울린다. '3번 줄, 흙 마름.' 새길이 물뿌리개를 든다. \"엄 할아버지 손을 상자에 넣었네.\"", "Your friend says, \"There's a spare soil moisture sensor and a board in the lab. I'll set it up to ping your phone when the soil dries.\" One weekend, your friend mounts a small box on a greenhouse post. That evening Saegil's phone buzzes: 'Row 3, soil dry.' Saegil picks up the watering can. \"You put Grandpa Eom's hands in a box.\""]],
       [["시장 가격의 삼분의 일로 확 내려서 단골을 다 가져오자고 한다. 싸면 무조건 팔린다고", "Say slash the price to a third of the market rate and grab all the regulars. Cheap always sells"], 0, ["새길 좌판에 줄이 선다. 옆 좌판 할머니 토마토는 안 팔린다. 사흘째, 시장 상인회가 새길을 부른다. \"우리도 먹고살아야지.\" 좌판 자리가 끝 구석으로 밀린다. 그리고 그 값으로는 새길도 남는 게 없다.", "A line forms at Saegil's stall. The grandma at the next stall can't sell a single tomato. On the third day the market merchants' association calls Saegil in. \"We've all got to make a living.\" Saegil's stall gets pushed to the far corner. And at that price, Saegil isn't making anything either."]]]],
    [["추석 전, 부모님이 서울에서 내려왔다. 하우스 앞에서 아빠가 묻는다. \"그래서 이걸로 먹고는 사냐. 회사는 언제 다시 갈 거냐.\" 엄마는 갈라진 토마토를 말없이 집어 든다. 새길이 주인공을 본다.", "Before Chuseok, Saegil's parents come down from Seoul. In front of the greenhouse, Dad asks, \"So can you actually live on this? When are you going back to the company?\" Mom silently picks up a cracked tomato. Saegil looks at the player."],
      [[["공책과 장부를 그대로 보여 드리자고 한다. 수입이 회사 때 절반인 것도, 꾸러미 신청이 늘어나는 것도", "Suggest showing them the notebook and ledger as they are: that income is half the company salary, and that box sign-ups keep growing"], 1, ["아빠가 장부를 한 장씩 넘긴다. 한참. \"반이네.\" \"네.\" \"근데 칠월보다 팔월이 낫고, 팔월보다 구월이 낫네.\" 아빠가 공책을 덮는다. \"줄은 맞게 긋고 있구나.\" 엄마가 갈라진 토마토를 한 입 문다. \"달다.\"", "Dad turns the ledger page by page. A long while. \"Half.\" \"Yes.\" \"But August beats July, and September beats August.\" Dad closes the notebook. \"You're drawing the line in the right direction.\" Mom bites into the cracked tomato. \"Sweet.\""]],
       [["삼 년 계획을 같이 세워 보자고 한다. 언제까지 무엇이 되면 계속하고, 안 되면 어떻게 할지", "Suggest making a three-year plan together: what has to happen by when to keep going, and what happens if it doesn't"], 1, ["식탁 대신 하우스 평상에 넷이 앉는다. 종이에 쓴다. '삼 년 뒤 꾸러미 이백 집, 빚 없이.' '안 되면 그때 다시 얘기.' 아빠가 서명 칸에 이름을 쓴다. \"농담 아니다.\" 새길도 쓴다. \"저도요.\"", "Instead of a dinner table, the four of you sit on the greenhouse bench. On paper: 'In three years: two hundred box households, no debt.' 'If not, we talk again then.' Dad signs. \"I'm not joking.\" Saegil signs too. \"Neither am I.\""]],
       [["걱정하시니까 아주 잘되고 있다고 말씀드리자고 한다. 숫자는 나중에", "Say since they're worried, tell them it's going great. The numbers can wait"], 0, ["부모님이 안심하고 올라간다. 겨울에 엄마가 전화한다. \"잘된다니까 친척들한테 자랑했다. 설에 다들 토마토 사러 간대.\" 새길이 하우스 안의 빈 줄기를 본다. 겨울엔 토마토가 없다.", "The parents head back relieved. In winter, Mom calls. \"Since it's going so well, I bragged to the relatives. They're all coming to buy tomatoes over Lunar New Year.\" Saegil looks at the bare stems in the greenhouse. There are no tomatoes in winter."]]]],
    [["이듬해 칠월, 장마가 또 지나갔다. 하우스 안에 갈라진 토마토가 거의 없다. 열에 하나쯤. 경매장에서 맹 사장님이 새길 상자를 열고 고개를 끄덕인다. \"올해는 받지.\" 그런데 꾸러미 신청은 이백 집 가까이 됐다. 새길이 망설인다. \"경매가 값을 더 쳐줘요. 꾸러미를 줄일까요?\"", "July the following year, and the monsoon has passed again. Almost no cracked tomatoes in the greenhouse, maybe one in ten. At the auction hall, Boss Maeng opens Saegil's box and nods. \"This year I'll take them.\" But box sign-ups are close to two hundred households. Saegil hesitates. \"The auction pays more. Should I cut back the boxes?\""],
      [[["경매는 반, 꾸러미는 반. 못난이를 처음 사 준 집들은 그대로 지키자고 한다", "Suggest half to auction and half to boxes, keeping every household that bought the ugly ones first"], 1, ["새길이 단톡방에 쓴다. '올해는 덜 못생겼어요. 그래도 꾸러미는 그대로예요.' 답이 줄줄이 달린다. 목요일 경비실 앞, 상자 위에 쪽지가 하나. '못난이 때부터 먹던 집. 올해도 부탁해요.' 새길이 쪽지를 공책 맨 앞에 붙인다.", "Saegil posts in the group chat: 'They're less ugly this year. The boxes stay the same.' Replies stream in. Thursday by the security office, a note on a box: 'We've been eating these since the ugly days. Please keep them coming.' Saegil sticks the note to the front of the notebook."]],
       [["남은 갈라진 토마토는 동네 공유 부엌에서 이웃들이랑 잼으로 끓여 보자고 한다. 꾸러미에 한 병씩", "Suggest making jam from the remaining cracked tomatoes with neighbors at the community kitchen, one jar per box"], 1, ["토요일 노은 공유 부엌. 엄 할아버지, 맹 사장님, 꾸러미 집 아이들이 냄비를 젓는다. 병마다 새길이 이름표를 쓴다. '못난이 토마토 잼, 장마 때 갈라진 애들로.' 엄 할아버지가 한 숟갈 뜬다. \"사십 년 키웠는데 잼은 처음이네.\"", "Saturday at the Noeun community kitchen. Grandpa Eom, Boss Maeng and kids from the box households stir the pots. Saegil writes a label for every jar: 'Ugly tomato jam, from the ones the monsoon split.' Grandpa Eom tastes a spoonful. \"Forty years of tomatoes, and this is my first jam.\""]],
       [["이제 경매에 다 넘기자고 한다. 꾸러미는 손이 많이 가고 값도 덜 쳐준다고", "Say send it all to auction now. The boxes are a lot of work and pay less"], 0, ["꾸러미 공지를 내린다. 단톡방이 조용해진다. 경매 값은 좋다. 그런데 팔월, 도매 값이 폭락한다. 새길이 단톡방에 다시 글을 올린다. 답이 셋 달린다. 이백 집은 이미 다른 데서 산다.", "Saegil takes down the box notice. The group chat goes quiet. Auction prices are good. Then in August, wholesale prices crash. Saegil posts in the group chat again. Three replies. The two hundred households already buy elsewhere."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.tomatojam) K.bag.ITEMS.tomatojam = { ic: "🍅", n: ["못난이 토마토 잼", "Ugly tomato jam"], price: 0, buff: 10, d: ["장마에 갈라진 토마토로 노은 공유 부엌에서 끓인 잼 한 병. 이름표는 새길 글씨. 들고 있으면 10분 동안 XP +10%.", "A jar of jam made at the Noeun community kitchen from tomatoes the monsoon split. The label is in Saegil's handwriting. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("ugl:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("uglytomato:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍅 노은 농산물 시장 경매장 앞, 새벽 다섯 시. 새길이 갈라진 토마토 상자 옆에 쪼그려 앉아 있다.", "🍅 Outside the Noeun produce market auction hall at five a.m., Saegil crouches beside boxes of split tomatoes."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "uglytomato"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("tomatojam", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("못난이 토마토", "Ugly Tomatoes"));
      if (good) K.life?.add?.("social", 8);
      K.emit("uglyTomato", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍅", color: "#fca5a5", t: L("못난이 토마토", "Ugly Tomatoes"), m: L(`${S.step + 1}/${N}장, 노은 농산물 시장 경매장 앞`, `Chapter ${S.step + 1}/${N}, Outside the auction hall at the Noeun produce market`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "uglytomato"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍅 못난이 토마토", "🍅 Ugly Tomatoes"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은 농산물 시장 입구 좌판에 골판지 간판이 그대로 걸려 있다. '못난이 토마토. 맛은 똑같아요.' 그 아래 새 줄. '올해는 덜 못생겼어요.'", "The cardboard sign still hangs at the stall by the Noeun produce market entrance: \"Ugly tomatoes. Same taste.\" A new line below it: \"Less ugly this year.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orug:" + S.step + a) - mix("orug:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "uglytomato-done";
            p.append(el("p", null, res.gift ? L("새길이 잼 한 병을 건넨다. \"첫 병이에요. 맹 사장님 것보다 먼저 드리는 거니까 비밀이에요.\"", "Saegil hands over a jar of jam. \"The very first jar. You're getting it before Boss Maeng, so keep it quiet.\"") : L("새길이 공책 맨 앞 장을 보여 준다. 꾸러미 집이 붙여 준 쪽지. '못난이 때부터 먹던 집.' \"이게 제 상장이에요.\"", "Saegil shows you the front page of the notebook: the note from a box household. \"We've been eating these since the ugly days.\" \"This is my award certificate.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.uglyTomato = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
