/* campus-buzzvoice.js: 📯 세 켤레 오천 원. 은행동 으능정이 골목에서 사십 년 동안 "양말 세 켤레 오천 원!"을 외치던 양말 가게 동팔 할아버지(모두 지어낸 인물)가 후두암 수술로 후두를 떼어 내고, 전기 후두의 윙윙 울리는 목소리가 부끄러워 가게 셔터를 내렸다. 후두 환우 모임, 손주 지유, 주인공과 함께 다시 골목에서 외치게 되는 시내 이야기 다섯 장.
   - 버스로 원도심(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 셔터 내린 양말 가게, 2장 윙윙 울리는 목소리, 3장 다시 연 가게 앞 아이들, 4장 전화 주문, 5장 상인회 골목 축제. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 buzzsock(동팔 할아버지의 덤 양말, 버프).
   이벤트 buzzVoice {step, good, done, warm}
   API: KRPG.buzzVoice = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.buzzvoice.v1"  끄기 ?buzzvoice=0, 시험 ?buzzvoiceany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]buzzvoice=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.buzzvoice.v1", ANY = /[?&]buzzvoiceany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["은행동 으능정이 골목. 양말 가게 셔터에 손글씨 종이가 붙어 있다. '당분간 쉽니다.' 셔터가 반쯤 올라가 있고, 안에서 동팔 할아버지가 양말 상자를 정리한다. 목에 작은 숨구멍이 있다. 당신을 보고 할아버지가 작은 화이트보드에 쓴다. '오늘 장사 안 해. 미안.'", "An alley off Eunhaeng-dong's Euneungjeongi Street. A handwritten sign on the sock shop's shutter: \"Closed for now.\" The shutter is half up, and inside Grandpa Dongpal is sorting boxes of socks. There's a small breathing hole at the base of the throat. Seeing you, Grandpa writes on a little whiteboard: \"No business today. Sorry.\""],
      [[["말 대신 화이트보드를 받아 같은 식으로 써서 대답한다", "Take the whiteboard and answer the same way, in writing"], 1, ["'양말 사러 온 거 아니에요. 지나가다 셔터가 반만 열려서요.' 할아버지가 피식 웃는다. 보드가 오간다. '후두암. 목소리 상자를 떼어 냈어. 사십 년 외친 목인데.' 그리고 한 줄 더. '이제 세 켤레 오천 원을 못 해.'", "\"Not here for socks. Just passing, and the shutter was half open.\" Grandpa snorts a laugh. The board goes back and forth. \"Throat cancer. They took out the voice box. Forty years of shouting from this throat.\" Then one more line: \"Can't do 'three pairs for five' anymore.\""]],
       [["진열대 서랍에 반쯤 보이는 기계를 가리키며 이게 뭐냐고 묻는다", "Point at a device half visible in the counter drawer and ask what it is"], 1, ["할아버지가 머뭇거리다 꺼낸다. 손바닥만 한 원통. 목에 대고 단추를 누르자 윙 하는 소리와 함께 말이 나온다. \"전, 기, 후, 두.\" 기계음이다. 할아버지가 얼른 단추에서 손을 뗀다. 보드에 쓴다. '로봇 같지. 손주가 웃었어.'", "Grandpa hesitates, then takes it out: a cylinder the size of a palm. Pressed to the neck with a button held, it buzzes and words come out. \"E-lec-tro-lar-ynx.\" A machine sound. Grandpa lets go of the button fast and writes: \"Like a robot, right? The grandkid laughed.\""]],
       [["잘 들리게 아주 크고 천천히 말해 준다", "Speak to Grandpa very loudly and slowly so it's easy to hear"], 0, ["할아버지가 보드에 굵게 쓴다. '귀는 멀쩡해.' 당신 얼굴이 달아오른다. 할아버지가 셔터를 끝까지 내린다. 철컹.", "Grandpa writes in thick letters: \"My ears are fine.\" Your face burns. Grandpa pulls the shutter all the way down. Clang."]]]],
    [["대학 병원 강의실 한쪽, 후두 환우 모임 '새목소리회'. 열두 명이 둥글게 앉아 있다. 몇은 전기 후두를 쓰고, 몇은 식도로 공기를 삼켰다 내뱉는 식도 발성을 연습한다. 동팔 할아버지는 뒷자리에서 기계를 무릎에 올려 둔 채 가만히 있다.", "A corner classroom at the university hospital: a laryngectomy support group called New Voice. Twelve people sit in a circle. Some use electrolarynxes; some practice esophageal speech, swallowing air and pushing it back out. Grandpa Dongpal sits in the back row, the device resting on a knee, not moving."],
      [[["할아버지가 사십 년 외친 말부터 연습하자고 한다. \"세 켤레 오천 원\"", "Suggest practicing the line Grandpa shouted for forty years first: \"Three pairs for five\""], 1, ["윙. \"세, 켤, 레.\" 끊긴다. 모임 회장이 말한다. 역시 기계음이다. \"박자예요. 단추를 누른 채로 한 숨에.\" 할아버지가 다시 한다. 윙. \"세켤레오천원.\" 한 숨에 나온다. 열두 명이 박수를 친다. 할아버지가 눈을 끔뻑인다. 그리고 또 한다. 이번엔 조금 더 크게.", "Bzz. \"Three, pairs.\" It breaks. The group leader speaks up, also in a machine voice. \"It's rhythm. Hold the button and say it in one breath.\" Grandpa tries again. Bzz. \"Threepairsforfive.\" One breath. Twelve people clap. Grandpa blinks. Then says it again, a little louder this time."]],
       [["식도 발성을 하는 회원에게 할아버지와 짝이 되어 달라고 부탁한다", "Ask a member who uses esophageal speech to pair up with Grandpa"], 1, ["회원이 꺽꺽 소리를 내며 웃는다. 공기를 삼켰다 내뱉는 소리다. \"나도, 처음엔, 개구리, 같았어요.\" 둘이 나란히 앉아 서로 소리를 흉내 낸다. 기계음과 개구리 소리. 할아버지가 처음으로 소리 내어 웃는다. 그 웃음은 소리가 없다. 어깨만 들썩인다.", "The member laughs in gulps, swallowing air and pushing it out. \"I, sounded like, a frog, at first.\" The two sit side by side mimicking each other: buzz and croak. Grandpa laughs out loud for the first time, except the laugh makes no sound. Just shaking shoulders."]],
       [["기계음이 싫으면 앞으로도 화이트보드로 장사하면 되겠다고 한다", "Say if the machine voice bothers Grandpa, the shop can just run on the whiteboard"], 0, ["할아버지가 고개를 끄덕인다. 그런데 화이트보드로는 골목에서 손님을 부를 수 없다. 다음 주, 가게 셔터는 그대로다. 모임 출석표에 할아버지 이름이 비어 있다.", "Grandpa nods. But you can't call customers in from the alley with a whiteboard. The next week the shutter is still down. Grandpa's name is blank on the group attendance sheet."]]]],
    [["토요일, 가게 셔터가 올라간다. 할아버지가 전기 후두를 목에 댄다. 윙. \"양말 보고 가.\" 지나가던 초등학생 셋이 멈춘다. 하나가 키득거린다. \"로봇이다!\" 할아버지 손이 단추에서 떨어진다. 손주 지유가 할아버지 옆에서 얼굴이 빨개진다.", "Saturday: the shutter goes up. Grandpa presses the electrolarynx to the neck. Bzz. \"Take a look at the socks.\" Three elementary kids passing by stop. One giggles. \"It's a robot!\" Grandpa's hand drops from the button. Beside Grandpa, the grandkid Jiyu turns red."],
      [[["아이들에게 할아버지 목소리로 '양말 이름'을 하나씩 불러 달라고 해 보라고 한다", "Suggest the kids ask Grandpa's voice to name a sock for each of them"], 1, ["\"이거 이름 뭐예요?\" 윙. \"공룡, 발목, 양말.\" 아이들이 꺅 한다. \"이건요?\" 윙. \"줄무늬, 고양이.\" 아이들이 줄을 선다. 할아버지가 양말마다 이름을 붙여 준다. 지유가 이름을 받아 적어 상자에 붙인다. 그날 공룡 발목 양말이 다 팔린다.", "\"What's this one called?\" Bzz. \"Dinosaur, ankle, socks.\" The kids squeal. \"And this?\" Bzz. \"Striped, cat.\" They line up. Grandpa names every pair; Jiyu writes the names down and sticks them on the boxes. The dinosaur ankle socks sell out that day."]],
       ["friend", 1, ["친구가 할아버지 기계음 위에 입으로 북소리를 얹는다. 둥, 칙. 윙, \"세켤레.\" 둥, 칙. 윙, \"오천원.\" 아이들이 따라 한다. \"세켤레! 오천원!\" 골목 사람들이 고개를 돌린다. 지유가 휴대폰으로 박자를 녹음한다. 할아버지가 다음 박자를 기다리며 단추에 손을 올린다.", "Your friend lays a mouth-drum beat under Grandpa's machine voice. Boom, tss. Bzz, \"Three pairs.\" Boom, tss. Bzz, \"For five.\" The kids chant along. \"Three pairs! For five!\" People in the alley turn to look. Jiyu records the beat on a phone. Grandpa waits for the next beat, a thumb on the button."]],
       [["아이들에게 버릇없다고 한마디 하고 쫓아 보낸다", "Tell the kids off for being rude and send them away"], 0, ["아이들이 흩어진다. 골목이 조용해진다. 할아버지가 기계를 서랍에 넣는다. 보드에 쓴다. '애들은 잘못 없어. 내 목소리가 이상한 거지.' 지유가 아무 말도 못 한다.", "The kids scatter. The alley goes quiet. Grandpa puts the device in the drawer and writes: \"The kids did nothing wrong. My voice is the strange thing.\" Jiyu can't say a word."]]]],
    [["월요일 아침. 거래처에 양말을 주문해야 한다. 할아버지가 전화기를 들고 전기 후두를 댄다. 윙. \"여기, 은행동, 양말.\" 저쪽에서 \"여보세요? 여보세요? 장난 전화면 끊습니다.\" 뚝. 할아버지가 수화기를 내려놓는다.", "Monday morning: socks need ordering from the supplier. Grandpa picks up the phone and presses the electrolarynx to the neck. Bzz. \"This is, Eunhaeng-dong, socks.\" From the other end: \"Hello? Hello? If this is a prank I'm hanging up.\" Click. Grandpa sets down the receiver."],
      [[["거래처에 문자로 주문하는 법을 할아버지와 같이 만든다. 자주 쓰는 주문을 저장해 두고", "Set up text-message ordering with Grandpa, saving the usual orders as templates"], 1, ["'흰 양말 열 묶음, 검정 다섯 묶음. 은행동 동팔.' 저장. 할아버지가 손가락으로 천천히 누른다. 전송. 십 분 뒤 답장. '사장님! 걱정했어요. 목은 괜찮으세요? 내일 넣어 드릴게요.' 할아버지가 그 문자를 한참 본다.", "\"Ten bundles white, five black. Dongpal, Eunhaeng-dong.\" Saved. Grandpa taps slowly with one finger. Send. Ten minutes later a reply: \"Boss! We were worried. How's your throat? We'll deliver tomorrow.\" Grandpa looks at that text for a long time."]],
       [["다시 같이 걸되, 첫마디는 당신이 '목 수술하신 사장님 전화예요'라고 알려 준다", "Call again together; you open with \"This is the shop owner, who had throat surgery\""], 1, ["\"아, 동팔 사장님! 몰랐어요.\" 저쪽 목소리가 달라진다. 할아버지가 전화기를 받아 든다. 윙. \"흰, 거, 열, 묶음.\" \"네, 네. 천천히 하셔도 돼요.\" 통화가 끝나고 할아버지가 보드에 쓴다. '다음엔 혼자 걸게.'", "\"Oh, Boss Dongpal! I had no idea.\" The voice on the other end changes. Grandpa takes the phone. Bzz. \"White, ones, ten, bundles.\" \"Yes, yes. Take your time.\" After the call Grandpa writes on the board: \"Next time I'll call alone.\""]],
       [["앞으로 전화는 다 당신이 대신 걸어 주겠다고 한다", "Offer to make all the phone calls for Grandpa from now on"], 0, ["몇 주는 편하다. 그런데 당신이 시험 기간이라 못 오는 주, 양말이 떨어진다. 할아버지는 전화기를 들었다가 내려놓는다. 진열대 반이 빈다.", "A few weeks go smoothly. Then comes a week you can't make it, in exam season, and the socks run out. Grandpa picks up the phone and puts it down again. Half the shelves go empty."]]]],
    [["가을, 은행동 상인회 골목 축제. 가게마다 확성기를 하나씩 받았다. 상인회장이 할아버지에게 확성기를 내밀며 머뭇거린다. \"사장님은... 괜찮으시겠어요?\" 지유가 할아버지 소매를 잡는다.", "Autumn: the Eunhaeng-dong merchants' alley festival. Every shop gets a megaphone. Holding one out to Grandpa, the association head hesitates. \"Boss, are you... sure you're up for it?\" Jiyu grabs Grandpa's sleeve."],
      [[["전기 후두를 확성기에 바로 대 보자고 한다. 사십 년 외친 그 자리에서", "Suggest holding the electrolarynx right up to the megaphone, at the spot Grandpa shouted from for forty years"], 1, ["윙, 확성기가 울린다. \"양말! 세 켤레! 오천 원!\" 기계음이 골목 끝까지 간다. 골목이 잠깐 멈춘다. 그리고 건너편 떡집 사장님이 외친다. \"동팔이 돌아왔다!\" 박수. 할아버지가 한 번 더 한다. 사십 년 박자 그대로.", "Bzz, the megaphone booms. \"Socks! Three pairs! For five!\" The machine voice carries to the end of the alley. The alley stops for a moment. Then the rice-cake shop owner across the way shouts, \"Dongpal's back!\" Applause. Grandpa does it once more, the same forty-year rhythm."]],
       [["새목소리회 회원들을 불러, 가게 앞에서 '목소리 잃은 사람들의 골목 외침' 시간을 만들자고 한다", "Suggest inviting the New Voice members for an \"alley calls from people who lost their voices\" slot in front of the shop"], 1, ["열두 명이 차례로 확성기를 든다. 윙, 꺽꺽, 윙. \"붕어빵!\" \"호떡!\" \"목 검진 받으세요!\" 사람들이 웃다가 듣는다. 보건소 천막에 줄이 생긴다. 할아버지가 마지막으로 든다. \"세켤레오천원.\" 지유가 따라 외친다.", "Twelve people take the megaphone in turn. Bzz, croak, bzz. \"Fish bread!\" \"Hotteok!\" \"Get your throat checked!\" People laugh, then listen. A line forms at the health center tent. Grandpa goes last. \"Threepairsforfive.\" Jiyu shouts it back."]],
       [["확성기는 지유에게 맡기고, 할아버지는 계산만 하시라고 한다", "Suggest Jiyu take the megaphone while Grandpa just handles the money"], 0, ["지유가 외친다. 장사는 된다. 할아버지는 계산대에서 웃는다. 그런데 축제가 끝나고 전기 후두는 다시 서랍으로 들어간다. 다음 장날, 가게 앞은 조용하다.", "Jiyu shouts and business is fine. Grandpa smiles at the register. But after the festival, the electrolarynx goes back in the drawer. The next market day, it's quiet in front of the shop."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.buzzsock) K.bag.ITEMS.buzzsock = { ic: "📯", n: ["동팔 할아버지의 덤 양말", "Grandpa Dongpal's bonus socks"], price: 0, buff: 10, d: ["상자에 '세켤레오천원'이라고 적힌 양말 한 켤레. 덤으로 받았다. 들고 있으면 10분 동안 XP +10%.", "A pair of socks from a box labeled \"threepairsforfive,\" thrown in as a bonus. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("buz:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("buzzvoice:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📯 은행동 으능정이 골목, 양말 가게 셔터에 '당분간 쉽니다'. 동팔 할아버지가 화이트보드를 든다.", "📯 In an Eunhaeng-dong alley, the sock shop shutter reads \"Closed for now.\" Grandpa Dongpal holds up a whiteboard."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "buzzvoice"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("buzzsock", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("세 켤레 오천 원", "Three Pairs for Five"));
      if (good) K.life?.add?.("social", 8);
      K.emit("buzzVoice", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📯", color: "#fdba74", t: L("세 켤레 오천 원", "Three Pairs for Five"), m: L(`${S.step + 1}/${N}장, 은행동 으능정이 골목 양말 가게와 후두 환우 모임`, `Chapter ${S.step + 1}/${N}, An Eunhaeng-dong alley sock shop and a laryngectomy support group`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "buzzvoice"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📯 세 켤레 오천 원", "📯 Three Pairs for Five"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 양말 가게 앞, 장날마다 윙 하는 소리. \"세켤레오천원!\" 아이들이 따라 외친다.", "Every market day in front of the Eunhaeng-dong sock shop: a buzz, then \"Threepairsforfive!\" The kids shout it back."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 원도심에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus downtown and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orbu:" + S.step + a) - mix("orbu:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "buzzvoice-done";
            p.append(el("p", null, res.gift ? L("할아버지가 양말 한 켤레를 봉지에 더 넣는다. 윙. \"덤.\"", "Grandpa slips one more pair into the bag. Bzz. \"Bonus.\"") : L("지유가 말한다. \"할아버지 대신 말하지 말고, 할아버지 박자를 기다려 주면 돼요.\"", "Jiyu says, \"Don't talk for Grandpa. Just wait for Grandpa's rhythm.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.buzzVoice = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
