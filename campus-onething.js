/* campus-onething.js: 1️⃣ 하나씩 말해 주세요. 가양동 동네 마트에 첫 직장을 얻은 스물두 살 나봄(모두 지어낸 인물)은 경계선 지능, '느린 학습자'다. 한꺼번에 들은 지시는 뒤죽박죽이 되고, 농담은 한 박자 늦게 알아듣는다. 마트 점장, 나봄 엄마, 주인공과 함께 첫 해를 버티는 시내 이야기 다섯 장.
   - 버스로 용전 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 다섯 개의 지시, 2장 통장 빌려 달라는 문자, 3장 볼링장의 농담, 4장 계산대 앞, 5장 쉬운 말 안내문. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 stepcard(나봄의 한 장 한 일 카드, 버프).
   이벤트 oneThing {step, good, done, warm}
   API: KRPG.oneThing = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.onething.v1"  끄기 ?onething=0, 시험 ?onethingany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]onething=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.onething.v1", ANY = /[?&]onethingany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["가양동 동네 마트, 아침 아홉 시. 점장이 빠르게 말한다. \"나봄 씨, 우유 유통기한 보고, 라면 앞으로 당기고, 3번 진열대 가격표 바꾸고, 창고에서 휴지 꺼내고, 끝나면 나 불러.\" 점장이 사라진다. 나봄이 우유 앞에 선다. 두 번째가 뭐였는지 모른다. 손에 쥔 가격표가 떨린다.", "A Gayang-dong neighborhood mart, 9 a.m. The manager rattles it off: \"Nabom, check the milk dates, pull the ramen forward, swap the shelf 3 price tags, get tissues from the stockroom, then call me.\" The manager vanishes. Nabom stands in front of the milk with no idea what the second thing was. The price tags in Nabom's hand tremble."],
      [[["나봄과 함께 점장에게 가서, 지시를 카드 한 장에 하나씩 적어 달라고 부탁해 보자고 한다", "Go with Nabom to ask the manager to write the instructions one per card"], 1, ["점장이 머리를 긁는다. \"아, 내가 너무 빨랐나.\" 메모지 다섯 장. 한 장에 한 일. 나봄이 한 장씩 끝낼 때마다 카드를 뒤집어 앞치마 주머니에 넣는다. 점심 전에 다섯 장이 다 뒤집힌다. 점장이 놀란다. \"다 했어? 꼼꼼하네. 라면 줄이 자로 잰 것 같아.\"", "The manager scratches their head. \"Ah, was I too fast?\" Five sticky notes, one task each. Each time Nabom finishes one, the card flips over into the apron pocket. All five are flipped before lunch. The manager is surprised. \"All done? You're thorough. The ramen rows look like you used a ruler.\""]],
       [["다 된 진열대 사진을 찍어 두고, 나봄이 사진과 똑같이 맞추게 하자고 한다", "Suggest photographing a finished shelf so Nabom can match it exactly"], 1, ["점장이 3번 진열대를 한 번 맞춰 보이고 사진을 찍는다. 나봄이 휴대폰 사진을 보며 4번, 5번 진열대를 똑같이 맞춘다. 가격표 위치까지. 점장이 사진첩을 만든다. '진열대 정답 사진.' 다음 주 새로 온 알바생도 그 사진첩을 본다.", "The manager arranges shelf 3 once as an example and takes a photo. Looking at the phone, Nabom matches shelves 4 and 5 exactly, right down to where the price tags go. The manager starts an album: \"Shelf answer photos.\" The next week a new part-timer uses it too."]],
       [["\"그냥 다시 물어보면 되잖아요\" 하고 나봄 등을 점장 쪽으로 민다", "Say \"Just ask again\" and nudge Nabom toward the manager"], 0, ["나봄이 점장 앞에서 입을 연다. \"아까... 그... 두 번째...\" 점장이 바쁘다는 듯 한숨을 쉰다. \"라면이요, 라면.\" 나봄이 고개를 숙인다. 그날 이후 나봄은 다시 묻지 않는다. 모르는 건 그냥 안 한다.", "In front of the manager Nabom starts, \"Earlier... um... the second...\" The manager sighs like someone with no time. \"Ramen. The ramen.\" Nabom looks down. After that day Nabom never asks again. Anything unclear just doesn't get done."]]]],
    [["첫 월급날. 나봄 휴대폰에 문자가 온다. '통장만 빌려주시면 한 달에 50만 원! 쉽고 안전한 부업.' 나봄이 눈을 반짝인다. \"이거 하면 엄마 선물 살 수 있어요.\" 답장을 쓰기 시작한다.", "First payday. A text pops up on Nabom's phone: \"Just lend us your bank account and earn 500,000 won a month! Easy, safe side job.\" Nabom's eyes light up. \"With this I could buy Mom a present.\" Nabom starts typing a reply."],
      [[["답장 보내기 전에 같이 은행 창구에 가서 물어보자고 한다", "Before replying, suggest going to the bank counter together to ask"], 1, ["은행 직원이 문자를 보고 얼굴이 굳는다. \"대포통장이에요. 빌려주면 범죄에 쓰이고, 나봄 씨가 처벌받을 수도 있어요.\" 나봄이 휴대폰을 꼭 쥔다. 직원이 종이에 크게 써 준다. '통장, 카드, 비밀번호는 아무한테도 안 줌. 엄마한테도 묻고 줌.' 나봄이 지갑에 넣는다. \"이거 내 규칙.\"", "The teller reads the text and stiffens. \"That's a burner-account scam. If you lend it, it'll be used for crimes, and you could be the one punished.\" Nabom clutches the phone. The teller writes in big letters: \"Never give anyone my account, card or PIN. Ask Mom first.\" Nabom tucks it into the wallet. \"This is my rule.\""]],
       [["구청 느린 학습자 청년 지원 센터의 '돈 지키기 교실'을 같이 찾아보자고 한다", "Suggest looking up the \"protecting your money\" class at the district's center for slow-learner young adults"], 1, ["화요일 저녁 교실. 청년 여덟 명. 강사가 진짜 사기 문자를 하나씩 보여 준다. \"이건 진짜? 가짜?\" 나봄이 손을 든다. \"가짜. 쉽고 안전하다는 말이 있어서.\" 강사가 엄지를 든다. 그날 나봄은 사기 문자 다섯 개를 다 맞힌다. 집에 가서 엄마 휴대폰 문자도 검사한다.", "Tuesday evening class, eight young adults. The instructor shows real scam texts one at a time. \"Real? Fake?\" Nabom raises a hand. \"Fake. It says 'easy and safe.'\" Thumbs-up from the instructor. Nabom gets all five scam texts right, then goes home and checks Mom's phone for scam texts too."]],
       [["나봄이 알아서 할 일이니 지켜만 본다", "It's Nabom's business; just watch"], 0, ["나봄이 계좌 번호를 보낸다. 사흘 뒤 통장이 정지된다. 경찰서에서 연락이 온다. 엄마가 울면서 경찰서에 같이 간다. 나봄은 그 뒤로 휴대폰 문자를 하나도 열지 않는다. 마트 근무표 문자도.", "Nabom sends the account number. Three days later the account is frozen and the police call. Mom goes to the station with Nabom, crying. After that Nabom doesn't open a single text. Not even the shift schedule from the mart."]]]],
    [["토요일, 가양동 청년 볼링 모임. 나봄이 처음 나왔다. 누가 농담을 한다. \"나봄 씨, 오늘 스트라이크 백 개 치면 저녁 쏘는 거죠?\" 다들 웃는다. 나봄이 진지하게 답한다. \"백 개는 못 쳐요. 한 게임에 열두 개가 최고예요.\" 웃음이 조금 이상하게 길어진다. 나봄 얼굴이 빨개진다.", "Saturday, a Gayang-dong young adults' bowling meetup, Nabom's first time. Someone jokes, \"Nabom, if you bowl a hundred strikes today, dinner's on you, right?\" Everyone laughs. Nabom answers earnestly, \"I can't bowl a hundred. Twelve in one game is the max.\" The laughter goes on a little too long, oddly. Nabom's face turns red."],
      [[["웃음을 끊고, \"맞아요, 열두 개가 퍼펙트 게임이에요\" 하고 나봄 말을 받아 준다", "Cut the laughter: \"Right, twelve is a perfect game,\" backing up what Nabom said"], 1, ["\"맞아요. 열두 개면 300점, 퍼펙트 게임이에요.\" 농담했던 사람이 머쓱해진다. \"아, 그렇지.\" 나봄이 당신을 본다. \"농담이었어요?\" \"응. 근데 나봄 씨 말이 맞았어.\" 나봄이 웃는다. 그날 나봄 점수가 모임에서 둘째로 높다. 볼링은 규칙이 분명해서 좋단다.", "\"Right. Twelve strikes is 300, a perfect game.\" The joker deflates. \"Oh, yeah.\" Nabom looks at you. \"Was that a joke?\" \"Yeah. But you were right.\" Nabom laughs. That day Nabom posts the second-highest score in the group, and says they like bowling because the rules are clear."]],
       ["friend", 1, ["친구가 다음 게임부터 '농담 표시' 놀이를 제안한다. 농담할 땐 손가락으로 브이를 하고 말하기. 다들 재미있어하며 한다. 브이와 함께 농담이 날아든다. 나봄이 브이를 보고 웃는다. 늦지 않게. 마지막 게임, 나봄이 브이를 하고 말한다. \"제가 스트라이크 치면 다들 박수 백 번.\" 진짜로 친다. 박수가 터진다.", "Your friend proposes a \"joke signal\" from the next game: flash a V sign when you're joking. Everyone gets into it, and the jokes fly with V signs. Nabom sees the V and laughs, right on time. In the last game Nabom flashes a V: \"If I bowl a strike, everyone claps a hundred times.\" And bowls one. The applause erupts."]],
       [["나봄에게 그냥 같이 웃으면 된다고 귓속말한다", "Whisper to Nabom to just laugh along"], 0, ["나봄이 따라 웃는다. 왜 웃는지 모르면서. 그날 저녁 내내 나봄은 남들이 웃을 때 같이 웃는다. 집에 가서 엄마에게 말한다. \"오늘 웃었는데, 재미없었어.\" 다음 주 모임엔 나가지 않는다.", "Nabom laughs along without knowing why, and does the same all evening, laughing whenever others laugh. At home Nabom tells Mom, \"I laughed today, but it wasn't fun.\" Nabom skips the next week's meetup."]]]],
    [["석 달째. 점장이 말한다. \"나봄 씨, 다음 달부터 계산대도 볼래요? 시급 오백 원 올라요.\" 나봄이 얼어붙는다. 계산대 앞엔 줄이 있다. 거스름돈, 봉투, 포인트, 할인 쿠폰. 동시에 다섯 개.", "Month three. The manager says, \"Nabom, want to work the register starting next month? It's 500 won more an hour.\" Nabom freezes. There are lines at the register. Change, bags, points, discount coupons. Five things at once."],
      [[["손님 없는 아침 시간에 연습 계산대를 열어, 하나씩 순서 카드를 따라 연습하자고 한다", "Suggest opening a practice register in the quiet morning hours, practicing step by step with an order card"], 1, ["순서 카드. '1. 인사. 2. 바코드. 3. 봉투 묻기. 4. 포인트 묻기. 5. 돈 받기. 6. 거스름돈 세서 주기.' 당신이 손님 역할. 첫날 열 번. 일주일 뒤 서른 번. 나봄이 카드를 안 보고 한다. 점장이 진짜 손님 셋을 보낸다. 셋 다 웃으며 나간다.", "An order card: \"1. Greet. 2. Barcode. 3. Ask about a bag. 4. Ask about points. 5. Take payment. 6. Count out the change.\" You play the customer. Ten rounds the first day, thirty a week later, and then Nabom does it without the card. The manager sends three real customers. All three leave smiling."]],
       [["계산대 순서를 나봄이 좋아하는 노래 박자에 붙여 외우자고 한다", "Suggest memorizing the register steps to the beat of a song Nabom likes"], 1, ["나봄이 좋아하는 아이돌 노래 후렴. '안녕하세요, 삑삑삑, 봉투 필요, 포인트 있어?' 나봄이 흥얼거리며 계산한다. 손님이 묻는다. \"무슨 노래예요?\" 나봄이 웃는다. \"계산 노래요.\" 한 달 뒤, 계산대에서 실수가 제일 적은 사람이 나봄이다.", "The chorus of Nabom's favorite pop song: \"Hello there, beep beep beep, need a bag, got points?\" Nabom hums while ringing people up. A customer asks, \"What's that song?\" Nabom smiles. \"The checkout song.\" A month later Nabom has the fewest register mistakes of anyone."]],
       [["계산대는 어려우니 진열만 계속하는 게 낫겠다고 한다", "Say the register's too hard; better to stick with stocking"], 0, ["나봄이 고개를 끄덕인다. 안도한 얼굴이다. 시급은 그대로. 반년 뒤 새로 온 알바생이 계산대에 서고 나봄보다 시급이 높아진다. 나봄이 엄마에게 묻는다. \"나는 왜 계속 진열만 해?\"", "Nabom nods, looking relieved. The wage stays the same. Six months later a new hire takes the register and ends up earning more than Nabom. Nabom asks Mom, \"Why do I only ever do stocking?\""]]]],
    [["일 년째. 나봄이 점장과 이야기한다. \"마트 안내문이 어려워요. '익일 배송', '적립 불가'. 할머니들도 저한테 물어봐요.\" 점장이 벽의 안내문을 본다. 정말 어렵다.", "One year in. Nabom talks to the manager. \"The store signs are hard. 'Next-day delivery,' 'Not eligible for points.' Grandmas ask me about them too.\" The manager looks at the signs on the wall. They really are hard."],
      [[["나봄이 마트 안내문을 '쉬운 말'로 다시 쓰는 일을 맡자고 한다", "Suggest putting Nabom in charge of rewriting the store signs in plain language"], 1, ["'익일 배송'은 '내일 집에 와요'. '적립 불가'는 '포인트 안 쌓여요'. '1+1'은 '하나 사면 하나 더 줘요'. 나봄이 한 장씩 쓰고 그림을 붙인다. 할머니 손님이 안내문 앞에서 웃는다. \"이제 알겠네.\" 점장이 나봄 이름을 안내문 구석에 넣는다. '쉬운 말: 나봄.'", "\"Next-day delivery\" becomes \"Arrives home tomorrow.\" \"Not eligible for points\" becomes \"No points for this.\" \"1+1\" becomes \"Buy one, get one more free.\" Nabom writes them one at a time and adds pictures. A grandma customer smiles at a sign. \"Now I get it.\" The manager adds Nabom's name in a corner: \"Plain words by Nabom.\""]],
       [["느린 학습자 지원 센터 청년들을 마트 첫 일 경험 자리로 받자고 점장에게 제안한다", "Suggest to the manager taking in young adults from the slow-learner center for first-job placements"], 1, ["점장이 센터에 전화한다. 첫 달, 청년 둘. 나봄이 둘에게 진열대 정답 사진첩과 한 장 한 일 카드를 넘긴다. \"한 장 끝나면 뒤집어. 모르면 다시 물어봐. 다시 물어봐도 돼.\" 점장이 옆에서 듣다가, 자기 수첩에 적는다. '한 번에 하나.'", "The manager calls the center. In the first month, two young adults. Nabom hands them the shelf photo album and the one-task cards. \"Flip a card when you finish it. If you don't know, ask again. It's OK to ask again.\" Listening nearby, the manager writes in their own notebook: \"One at a time.\""]],
       [["나봄이 경계선 지능이라는 걸 손님들에게 알리는 안내문을 붙이자고 한다", "Suggest a sign telling customers that Nabom has borderline intellectual functioning"], 0, ["안내문이 붙는다. 손님들이 나봄을 볼 때 말이 느려진다. 어떤 손님은 나봄 대신 점장을 부른다. 나봄이 안내문을 떼 달라고 한다. \"나는 그냥 나봄인데.\"", "The sign goes up. Customers start talking to Nabom slowly. Some call the manager instead. Nabom asks for the sign to come down. \"I'm just Nabom.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.stepcard) K.bag.ITEMS.stepcard = { ic: "1️⃣", n: ["나봄의 한 장 한 일 카드", "Nabom's one-task card"], price: 0, buff: 10, d: ["'한 장 끝나면 뒤집어. 모르면 다시 물어봐도 돼.' 들고 있으면 10분 동안 XP +10%.", "\"Flip it when you finish. It's OK to ask again.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("one:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("onething:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("1️⃣ 가양동 동네 마트, 점장이 지시 다섯 개를 쏟아붓고 사라진다. 나봄이 우유 앞에 멈춰 선다.", "1️⃣ At a Gayang-dong mart, the manager fires off five instructions and vanishes. Nabom freezes in front of the milk."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "onething"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("stepcard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("하나씩 말해 주세요", "One Thing at a Time"));
      if (good) K.life?.add?.("social", 8);
      K.emit("oneThing", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "1️⃣", color: "#bae6fd", t: L("하나씩 말해 주세요", "One Thing at a Time"), m: L(`${S.step + 1}/${N}장, 가양동 동네 마트와 청년 볼링 모임`, `Chapter ${S.step + 1}/${N}, A Gayang-dong neighborhood mart and a young adults' bowling meetup`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "onething"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("1️⃣ 하나씩 말해 주세요", "1️⃣ One Thing at a Time"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가양동 마트 안내문 구석엔 '쉬운 말: 나봄'. 할머니 손님들이 안내문 앞에서 고개를 끄덕인다.", "In the corner of the Gayang-dong mart signs: \"Plain words by Nabom.\" Grandma customers nod in front of them."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("oron:" + S.step + a) - mix("oron:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "onething-done";
            p.append(el("p", null, res.gift ? L("나봄이 메모지 한 장을 건넨다. \"한 장에 한 일. 당신도 써 봐요. 진짜 좋아요.\"", "Nabom hands you a sticky note. \"One task per card. Try it. It really works.\"") : L("나봄 엄마가 말한다. \"대신 해 주지 말고, 하나씩 말해 주면 돼요. 그럼 다 해요.\"", "Nabom's mom says, \"Don't do it for Nabom. Just say one thing at a time. Then it all gets done.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.oneThing = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
