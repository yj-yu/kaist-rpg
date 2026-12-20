/* campus-sharefridge.js: 🥚 송촌 나눔 냉장고. 송촌동 오래된 아파트 상가 앞에 동네 첫 나눔 냉장고가 놓이고, 반찬가게 사장 희수(마흔넷)와 중학생 시온(모두 지어낸 인물)이 이것을 굴려 보려 하는데, 주인공이 손을 보태는 시내 이야기 다섯 장.
   - 버스로 대덕, 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 텅 빈 냉장고, 2장 아침마다 비는 칸, 3장 날짜 없는 반찬, 4장 정전, 5장 쪽지 공책. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 fridge_note(나눔 냉장고 쪽지 공책, 버프).
   이벤트 shareFridge {step, good, done, warm}
   API: KRPG.shareFridge = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.sharefridge.v1"  끄기 ?sharefridge=0, 시험 ?sharefridgeany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sharefridge=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.sharefridge.v1", ANY = /[?&]sharefridgeany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["송촌동 아파트 상가 앞에 하얀 냉장고 한 대가 섰다. 문에 '나눔 냉장고: 남는 것은 넣고, 필요한 것은 가져가세요.' 반찬가게 사장 희수가 문을 연다. 텅 비었다. \"사흘째 이래요. 다들 넣기는 쑥스럽고 가져가기는 더 쑥스러운가 봐.\" 중학생 시온이 냉장고 옆 의자에 앉아 단어장을 넘긴다.", "A white fridge now stands in front of an old apartment shopping arcade in Songchon-dong. The door reads: \"Share Fridge: leave what you have extra, take what you need.\" Huisu, who runs the side-dish shop, opens it. Empty. \"Three days like this. I guess people are too shy to put things in, and even shyer to take them out.\" Sion, a middle schooler, sits on a chair beside it flipping through a vocab book."],
      [[["희수 가게 반찬을 첫 칸에 채우고, 상가 가게마다 하나씩 넣어 달라고 부탁하러 다닌다", "Fill the first shelf with Huisu's side dishes, then go shop to shop in the arcade asking each to add one thing"], 1, ["희수가 멸치볶음, 콩자반을 넣는다. 빵집은 어제 빵 한 봉지, 과일 가게는 무른 사과 다섯 알. 저녁이 되자 칸이 절반 찼다. 시온이 사진을 찍는다. \"처음으로 뭐가 들었다.\"", "Huisu puts in stir-fried anchovies and braised beans. The bakery adds a bag of yesterday's bread, the fruit stand five soft apples. By evening it's half full. Sion snaps a photo. \"First time there's anything in it.\""]],
       [["관리사무소 단지 방송으로 냉장고가 왜 생겼는지 알린다", "Use the complex's PA system to explain what the fridge is for"], 1, ["\"상가 앞 나눔 냉장고는 누구나 쓰셔도 됩니다. 넣는 것도, 가져가는 것도 고마운 일입니다.\" 방송이 끝나고 한 시간 뒤, 누가 달걀 한 판을 넣고 간다. 희수가 웃는다. \"한 판이 제일 어렵지.\"", "\"Anyone may use the share fridge in front of the arcade. Putting in and taking out are both kind things to do.\" An hour after the announcement, someone leaves a whole tray of eggs. Huisu laughs. \"The first tray is always the hardest.\""]],
       [["원래 이런 건 잘 안 된다고 한다", "Say these things never really work"], 0, ["희수가 냉장고 문을 천천히 닫는다. \"그래도 해 보려고 놓은 건데.\" 시온이 단어장으로 얼굴을 가린다.", "Huisu slowly closes the fridge door. \"We put it here to give it a try, though.\" Sion hides behind the vocab book."]]]],
    [["두 주째. 냉장고가 저녁마다 차는데, 아침 일곱 시면 텅 빈다. 시온이 속삭인다. \"한 분이 매일 장바구니 두 개로 다 가져가세요.\" 상가 사람들이 웅성거린다. \"그럼 다른 사람은 뭘 먹어?\"", "Week two. The fridge fills every evening and is empty by seven each morning. Sion whispers, \"One person takes it all every day with two shopping bags.\" The arcade grumbles. \"Then what's left for anyone else?\""],
      [[["다음 날 아침 냉장고 앞에서 그분께 인사를 건네고 사정을 듣는다", "Wait at the fridge the next morning, say hello to that person, and listen"], 1, ["장바구니를 든 말분 할머니가 멈칫한다. \"손주 셋이 우리 집에 있어. 애들 엄마가 아파서.\" 희수가 가게로 들어가더니 반찬 꾸러미 하나를 싼다. \"할머니 몫은 따로 챙겨 둘게요. 냉장고는 다른 분들 거로 두고요.\" 할머니가 고개를 숙인다.", "Malbun, a grandma with shopping bags, freezes. \"My three grandkids live with me. Their mom is sick.\" Huisu goes into the shop and packs a bundle of side dishes. \"I'll set aside a share for you. Leave the fridge for the others.\" The grandma bows their head."]],
       [["'하나씩'이라는 규칙 대신 '다음 사람도 생각해 주세요' 쪽지를 붙인다", "Instead of a one-each rule, tape up a note: \"Please think of the next person too.\""], 1, ["시온이 예쁜 글씨로 쓴다. 다음 날 아침, 냉장고에 반찬이 몇 개 남아 있다. 그 옆에 작은 쪽지. '고맙습니다. 손주 셋 할미가.'", "Sion writes it in neat letters. Next morning, a few side dishes are left in the fridge. Beside them, a small note: \"Thank you. From the grandma of three.\""]],
       [["몰래 사진을 찍어 냉장고에 붙이자고 한다", "Suggest secretly photographing the person and posting it on the fridge"], 0, ["희수가 고개를 젓는다. \"그럼 아무도 안 와요. 필요한 사람이 제일 먼저 안 와.\" 냉장고 앞이 조용해진다.", "Huisu shakes their head. \"Then nobody comes. The people who need it most stop coming first.\" It goes quiet in front of the fridge."]]]],
    [["한 달째, 이번엔 반대 걱정이다. 뚜껑 없는 국, 날짜를 모르는 김치, 집에서 싼 김밥이 들어온다. 희수가 김밥을 들고 냄새를 맡는다. \"이거 언제 싼 거지? 여름에 탈 나면 냉장고 문 닫아야 해요.\"", "One month in, the opposite worry. Lidless soup, kimchi of unknown age, homemade gimbap. Huisu sniffs the gimbap. \"When was this made? If anyone gets sick in summer, the fridge gets shut down.\""],
      [[["넣는 날짜와 이름 첫 글자를 적는 스티커를 두고, 저녁마다 점검하는 당번표를 짠다", "Put out stickers for the date and an initial, and set up an evening check rota"], 1, ["희수 가게 계산대에 스티커와 펜이 놓인다. 당번표엔 희수, 시온, 빵집, 과일 가게, 그리고 당신. 날짜가 사흘 지난 반찬은 저녁 당번이 꺼낸다. 첫 주, 버린 것은 김밥 한 줄뿐.", "Stickers and a pen go on Huisu's counter. The rota: Huisu, Sion, the bakery, the fruit stand, and you. Anything more than three days old comes out on the evening check. In the first week, only one roll of gimbap gets tossed."]],
       ["friend", 1, ["친구가 학교 식품 안전 동아리를 데려온다. 대학생들이 '넣어도 되는 것, 안 되는 것' 그림표를 만들어 냉장고 문에 붙인다. 날것과 뚜껑 없는 국은 빨간 엑스. 시온이 그림표를 사진으로 찍어 반 단톡방에 올린다.", "Your friend brings the campus food safety club. The students make an illustrated \"OK to share, not OK\" chart and tape it to the door. Raw meat and lidless soup get a red X. Sion photographs it for their class group chat."]],
       [["아무거나 받아 두면 알아서들 고른다고 한다", "Say just accept everything and let people pick"], 0, ["사흘 뒤 냉장고 안에서 시큼한 냄새가 난다. 관리사무소가 냉장고 문에 노란 경고장을 붙인다.", "Three days later a sour smell drifts from inside. The management office tapes a yellow warning to the door."]]]],
    [["칠월 밤, 상가에 정전이 난다. 차단기가 내려갔는데 관리사무소는 내일 아침에야 연다. 냉장고 안에 반찬 스무 통, 우유 여섯 개. 희수가 휴대폰 손전등을 비춘다. \"아침까지 두면 다 버려야 해.\"", "A July night, the arcade loses power. The breaker tripped, and the management office doesn't open till morning. Inside: twenty containers of side dishes and six cartons of milk. Huisu shines a phone flashlight. \"Leave it till morning and we toss it all.\""],
      [[["건너편 정육점에 부탁해 하룻밤 냉동고 한 칸을 빌려 옮긴다", "Ask the butcher across the street to lend a shelf of their freezer for the night"], 1, ["정육점 사장님이 셔터를 반쯤 올린다. \"우리 고기 옆이라도 괜찮으면.\" 시온과 당신이 반찬통을 품에 안고 길을 건너 세 번 오간다. 냉동고 한 칸이 반찬통으로 꽉 찬다.", "The butcher raises the shutter halfway. \"If you don't mind sitting next to the meat.\" You and Sion carry armfuls across the street, three trips. One freezer shelf fills with side-dish containers."]],
       [["관리사무소 야간 당직 번호를 찾아 전화하고, 냉장고 전기를 따로 빼 달라고 한다", "Find the night-duty number for the management office, call, and ask for a separate circuit for the fridge"], 1, ["당직 직원이 손전등을 들고 내려와 차단기를 올린다. \"냉장고는 다른 줄로 옮겨 드릴게요. 그래야 상가가 나가도 안 꺼지죠.\" 냉장고가 다시 웅웅 돈다. 희수가 숨을 내쉰다.", "The night-duty staffer comes down with a flashlight and resets the breaker. \"I'll move the fridge to its own line. That way it stays on even if the arcade trips.\" The fridge hums back to life. Huisu exhales."]],
       [["어쩔 수 없다며 그냥 집에 간다", "Say nothing can be done and head home"], 0, ["아침에 희수가 반찬통 스무 개를 음식물 수거함에 비운다. 냉장고 문에 '잠시 쉽니다' 쪽지가 붙는다.", "In the morning Huisu empties twenty containers into the food waste bin. A \"Closed for a while\" note goes up on the door."]]]],
    [["가을. 냉장고 옆 줄에 매달아 둔 공책이 쪽지로 두꺼워졌다. '달걀 잘 먹었어요.' '고3 수험생 엄마예요, 반찬 고맙습니다.' 맨 끝에 삐뚤삐뚤한 글씨. '이제 나도 김치 넣을게. 손주 셋 할미.' 희수가 공책을 덮는다. \"이거, 다음엔 어디 둘까요?\"", "Autumn. The notebook hanging on a string beside the fridge has grown thick with notes. \"Thanks for the eggs.\" \"Mom of a high school senior, thank you for the side dishes.\" At the very end, in wobbly handwriting: \"I'll put in kimchi now too. Grandma of three.\" Huisu closes the notebook. \"Where should this go next?\""],
      [[["공책을 상가 게시판에 걸고, 다음 장부터는 '넣은 사람 고마워요' 칸을 만든다", "Hang the notebook on the arcade board, and start a \"thank you for giving\" column from the next page"], 1, ["게시판 앞에 사람들이 멈춰 선다. 말분 할머니가 손주 손을 잡고 와서 자기 글씨를 짚는다. \"여기 할미 글씨.\" 새 장 첫 줄에 시온이 쓴다. '빵집 사장님, 매일 저녁 고마워요.'", "People stop at the board. Malbun comes holding a grandkid's hand and points to their own writing. \"Here's Grandma's handwriting.\" On the first line of a new page, Sion writes: \"Bakery owner, thank you every evening.\""]],
       [["시온 반 친구들에게 저녁 점검 당번을 넘기자고 한다", "Suggest handing the evening check rota to Sion's classmates"], 1, ["시온이 반에서 손을 든 다섯 명 이름을 당번표에 적는다. 희수가 스티커 펜 다섯 자루를 사 온다. \"이제 나 없어도 돌아가겠네.\" 냉장고 문을 여닫는 소리가 저녁마다 이어진다.", "Sion writes the names of five classmates who volunteered onto the rota. Huisu buys five sticker pens. \"Now it'll run even without me.\" The sound of the door opening and closing carries on every evening."]],
       [["이제 잘 돌아가니 손을 뗀다", "It's running fine now, so step away"], 0, ["몇 주 뒤 버스 창밖으로 냉장고를 본다. 문은 닫혀 있고, 공책 줄만 바람에 흔들린다. 안에 뭐가 들었는지는 모른다.", "A few weeks later you see the fridge from a bus window. The door is shut, and only the notebook string sways in the wind. You don't know what's inside."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.fridge_note) K.bag.ITEMS.fridge_note = { ic: "🥚", n: ["나눔 냉장고 쪽지 공책", "The share fridge notebook"], price: 0, buff: 10, d: ["송촌 나눔 냉장고 옆에 매달려 있던 쪽지 공책 첫 장 사본. 들고 있으면 10분 동안 XP +10%.", "A copy of the first page of the notebook that hung beside the Songchon share fridge. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sha:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("sharefridge:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🥚 송촌동 아파트 상가 앞에 하얀 냉장고 한 대가 놓였다.", "🥚 A white fridge appears in front of an apartment arcade in Songchon-dong."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "sharefridge"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("fridge_note", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("송촌 나눔 냉장고", "The Songchon share fridge"));
      if (good) K.life?.add?.("social", 8);
      K.emit("shareFridge", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🥚", color: "#fde68a", t: L("송촌 나눔 냉장고", "The Songchon share fridge"), m: L(`${S.step + 1}/${N}장, 송촌동 아파트 상가 앞`, `Chapter ${S.step + 1}/${N}, Songchon-dong apartment arcade`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sharefridge"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥚 송촌 나눔 냉장고", "🥚 The Songchon share fridge"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌동 상가 앞 나눔 냉장고 문에 날짜 스티커가 붙은 반찬통이 가지런하다.", "Side-dish containers with date stickers sit neatly in the Songchon share fridge."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대덕, 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daedeok or Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsh:" + S.step + a) - mix("orsh:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "sharefridge-done";
            p.append(el("p", null, res.gift ? L("시온이 공책 첫 장 사본을 건넨다. \"희수 사장님이 도우미님 것도 하나 뽑으래요.\"", "Sion hands you a copy of the notebook's first page. \"Huisu said to print one for you too.\"") : L("희수가 냉장고 문을 두드린다. \"저녁 당번 비면 또 불러요!\"", "Huisu knocks on the fridge door. \"I'll call you when the evening slot opens up!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.shareFridge = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
