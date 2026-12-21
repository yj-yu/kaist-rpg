/* campus-comingday.js: 🍯 오는 날. 노은동 아파트, 일곱 살 봄결(지어낸 인물)은 돌 무렵 지금 가족에게 입양되었다. 엄마 아빠는 언젠가 말하려고 했다. 그런데 유치원에서 숙제가 왔다. '엄마 배 속에 있을 때 사진(초음파)을 가져오세요.' 엄마가 숙제 알림을 들고 식탁에 앉아 있다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 숙제 알림, 2장 처음 하는 말, 3장 가족 나무, 4장 놀이터의 말, 5장 낳아 준 사람. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 honeyjar(꿀단지, 버프).
   이벤트 comingDay {step, good, done, warm}
   API: KRPG.comingDay = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.comingday.v1"  끄기 ?comingday=0, 시험 ?comingdayany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]comingday=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.comingday.v1", ANY = /[?&]comingdayany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은동 아파트 식탁. 엄마가 유치원 알림장을 펴 놓고 있다. '가족 나무 만들기. 엄마 배 속에 있을 때 사진(초음파)과 태어난 날 사진을 가져오세요.' 거실에서 봄결이 블록을 쌓으며 노래를 부른다. 엄마가 작게 말한다. \"일곱 살 되면 말하려고 했어요. 일곱 살이 됐네요.\"", "The kitchen table of a Noeun-dong apartment. Mom has the daycare notice open. 'Family tree project. Please bring an ultrasound photo from when your child was in Mom's tummy, and a photo from the day they were born.' In the living room Bomgyeol stacks blocks and sings. Mom says quietly, \"We meant to tell Bomgyeol at seven. Bomgyeol turned seven.\""],
      [[["입양 가족 이야기를 다룬 그림책을 먼저 같이 읽으며 시작해 보자고 한다. 봄결이 질문할 틈을 두고", "Suggest starting by reading a picture book about adoptive families together, leaving room for Bomgyeol to ask questions"], 1, ["그림책 속 아기 곰이 새 집에 온다. 봄결이 묻는다. \"곰돌이 엄마는 왜 둘이야?\" 엄마가 숨을 고른다. \"낳아 준 엄마랑, 키우는 엄마.\" 봄결이 다음 장을 넘긴다. \"둘 다 곰돌이 좋아해?\" \"응. 둘 다.\"", "In the picture book, a baby bear comes to a new home. Bomgyeol asks, \"Why does the bear have two moms?\" Mom takes a breath. \"The one who gave birth, and the one who raises the bear.\" Bomgyeol turns the page. \"Do both of them love the bear?\" \"Yes. Both.\""]],
       [["동네 공개 입양 가족 모임에 먼저 물어보자고 한다. 먼저 말해 본 가족들이 있다고", "Suggest asking the local open adoption family group first. There are families who've already had this talk"], 1, ["모임 단톡방에 답이 줄줄이 달린다. '저희는 다섯 살 때 했어요. 짧게, 사실대로, 여러 번.' '오는 날을 생일처럼 챙겨요.' 엄마가 메모한다. '짧게. 사실대로. 여러 번.' \"혼자 고민한 게 바보 같네요.\"", "Replies stack up in the group chat. 'We told ours at five. Short, true, and many times.' 'We celebrate the day they came home, like a birthday.' Mom writes it down: 'Short. True. Many times.' \"I feel silly for agonizing alone.\""]],
       [["그냥 다른 아기 초음파 사진을 인터넷에서 찾아 내자고 한다. 숙제 하나로 일을 키울 필요 없다고", "Say just find some baby's ultrasound photo online and turn it in. No need to make a big deal over homework"], 0, ["엄마가 사진을 출력한다. 봄결이 들여다본다. \"이게 나야?\" 엄마가 대답을 못 한다. 봄결이 사진을 유치원에 가져간다. 그날 밤 엄마가 잠을 못 잔다. 언젠가 이 사진 얘기를 해야 한다.", "Mom prints a photo. Bomgyeol peers at it. \"Is this me?\" Mom can't answer. Bomgyeol takes it to daycare. Mom doesn't sleep that night. Someday that photo will have to be explained."]]]],
    [["토요일 아침. 엄마 아빠가 봄결 양쪽에 앉는다. 봄결이 시리얼을 먹다 둘을 번갈아 본다. \"왜? 나 뭐 잘못했어?\" 아빠 손이 떨린다. 주인공이 옆에 있다.", "Saturday morning. Mom and Dad sit on either side of Bomgyeol. Mid-cereal, Bomgyeol looks from one to the other. \"What? Did I do something wrong?\" Dad's hand is shaking. The player is there too."],
      [[["짧고 사실대로 말하자고 한다. 다른 분 배 속에서 자랐고, 돌 무렵 우리 집에 왔고, 그날부터 쭉 우리 가족이라고", "Suggest saying it short and true: Bomgyeol grew in someone else's tummy, came to this home around their first birthday, and has been family ever since"], 1, ["아빠가 말한다. \"봄결이는 다른 분 배 속에서 자랐어. 그리고 돌 무렵 우리한테 왔어. 그날부터 쭉 우리 꿀단지야.\" 봄결이 숟가락을 든 채 생각한다. \"그럼 나 배 속 사진 없어?\" \"없어. 대신 처음 온 날 사진은 있어.\" \"보여 줘!\"", "Dad says, \"Bomgyeol grew in someone else's tummy. And came to us around your first birthday. Ever since, you've been our honey jar.\" Spoon in hand, Bomgyeol thinks. \"So I don't have a tummy picture?\" \"No. But we have a picture from the day you came.\" \"Show me!\""]],
       [["오늘을 '오는 날' 이야기의 시작으로 삼고, 처음 온 날 사진첩을 같이 보자고 한다. 질문은 언제든 해도 된다고", "Suggest making today the start of the 'coming day' story, looking at the album from the day Bomgyeol came. Questions are welcome anytime"], 1, ["사진첩 첫 장. 노란 내복을 입은 아기가 낯선 거실에서 울고 있다. 봄결이 웃는다. \"나 울보였네.\" 다음 장, 아빠가 아기를 안고 같이 운다. \"아빠도 울보네!\" 엄마가 말한다. \"궁금한 거 생기면 언제든 물어봐. 백 번 물어도 돼.\"", "First page. A baby in yellow pajamas crying in an unfamiliar living room. Bomgyeol laughs. \"I was a crybaby.\" Next page: Dad holding the baby, both crying. \"Dad's a crybaby too!\" Mom says, \"Whenever you wonder about something, ask. Even a hundred times.\""]],
       [["아직 어리니 더 크면 말하자고 한다. 오늘은 그냥 놀이공원 가자고", "Say Bomgyeol's still little, so tell them when they're older. Just go to the amusement park today"], 0, ["놀이공원. 봄결이 회전목마를 탄다. 엄마 아빠는 손을 흔들면서 서로 보지 않는다. 월요일, 유치원 가족 나무 발표가 다가온다. 엄마 휴대폰에 알림장 확인 표시가 빨갛게 떠 있다.", "The amusement park. Bomgyeol rides the carousel. Mom and Dad wave, but don't look at each other. Monday, the family tree presentation is coming. The daycare notice still glows red as unread on Mom's phone."]]]],
    [["유치원 상담. 모 선생님이 미안한 얼굴이다. \"숙제를 바꾸지 않은 제 실수예요. 반에 조부모님이 키우는 아이도 있고, 재혼 가족도 있는데.\" 봄결은 가족 나무 발표를 하고 싶어 한다. 다만 '배 속 사진' 칸이 비어 있다.", "A daycare meeting. Teacher Mo looks apologetic. \"It was my mistake not to change that assignment. There's a kid raised by grandparents in the class too, and a blended family.\" Bomgyeol wants to present the family tree. But the 'tummy photo' box is empty."],
      [[["숙제를 '내가 가족이 된 날' 사진으로 넓혀 달라고 부탁하자고 한다. 반 모든 아이에게", "Suggest asking that the assignment be broadened to a photo of 'the day I joined my family', for every kid in the class"], 1, ["모 선생님이 알림장을 다시 쓴다. '우리 가족이 된 날 사진을 가져오세요. 태어난 날, 집에 온 날, 같이 살게 된 날 다 좋아요.' 발표 날, 봄결이 노란 내복 사진을 든다. \"나는 돌 때 왔어요. 아빠가 울었어요.\" 반 아이들이 웃는다.", "Teacher Mo rewrites the notice: 'Bring a photo of the day you became part of your family. The day you were born, came home or started living together, all fine.' On presentation day Bomgyeol holds up the yellow-pajama photo. \"I came when I was one. Dad cried.\" The class laughs."]],
       ["friend", 1, ["친구가 말한다. \"내 사촌도 공개 입양이야. 가족 나무 대신 '가족 바구니' 만들었대. 뿌리 말고 담는 거.\" 셋이 바구니를 만든다. 엄마, 아빠, 할머니, 봄결, 그리고 빈 쪽지 하나. 봄결이 묻는다. \"이건 누구야?\" \"봄결이 낳아 준 분 자리.\" 봄결이 쪽지에 하트를 그린다.", "Your friend says, \"My cousin's adopted too, openly. Instead of a family tree, they made a 'family basket'. Not roots, just holding.\" The three of you make a basket. Mom, Dad, Grandma, Bomgyeol, and one blank slip. Bomgyeol asks, \"Who's this?\" \"A spot for the person who gave birth to you.\" Bomgyeol draws a heart on the slip."]],
       [["봄결만 숙제에서 빼 달라고 하자고 한다. 조용히 넘어가게", "Suggest asking that Bomgyeol alone be excused from the assignment, so it passes quietly"], 0, ["발표 날, 봄결 자리만 비어 있다. 봄결이 묻는다. \"왜 나만 안 해?\" 모 선생님이 대답을 못 한다. 그날 집에 와서 봄결이 말한다. \"나는 가족 나무 없어?\"", "Presentation day, only Bomgyeol's spot is empty. Bomgyeol asks, \"Why don't I get to do it?\" Teacher Mo can't answer. At home that day Bomgyeol says, \"Don't I have a family tree?\""]]]],
    [["노은동 놀이터. 봄결이 울면서 달려온다. \"지우가 그랬어. 너는 진짜 엄마 아니래. 가짜 엄마래.\" 엄마가 봄결을 안는다. 저쪽에서 지우 보호자가 당황한 얼굴로 서 있다.", "A playground in Noeun-dong. Bomgyeol runs over crying. \"Jiu said you're not my real mom. A fake mom.\" Mom hugs Bomgyeol. Across the way, Jiu's guardian stands there looking flustered."],
      [[["봄결에게 분명히 말해 주자고 한다. 엄마는 진짜 엄마고, 낳아 준 분도 진짜라고. 가짜는 없다고", "Suggest telling Bomgyeol clearly: Mom is a real mom, and the one who gave birth is real too. Nobody's fake"], 1, ["엄마가 봄결 눈을 본다. \"엄마는 진짜야. 매일 밥 주고 재워 주는 진짜. 낳아 준 분도 진짜야. 봄결이를 세상에 보내 준 진짜. 가짜는 아무도 없어.\" 봄결이 코를 훌쩍인다. \"그럼 나 진짜 엄마 둘이야?\" \"응.\" \"부자네.\"", "Mom looks into Bomgyeol's eyes. \"I'm real. The real one who feeds you and tucks you in every day. The one who gave birth is real too. The real one who brought you into the world. Nobody's fake.\" Bomgyeol sniffles. \"So I have two real moms?\" \"Yes.\" \"I'm rich.\""]],
       [["봄결이 다음에 또 그런 말 들으면 할 대답을 같이 연습하자고 한다. 봄결 말로", "Suggest practicing together what Bomgyeol can say if it happens again, in Bomgyeol's own words"], 1, ["봄결이 연습한다. \"우리 엄마 진짜거든. 나는 입양됐어. 그게 다야.\" 세 번 하니 목소리가 커진다. 다음 날, 놀이터에서 봄결이 지우에게 그대로 말한다. 지우가 묻는다. \"입양이 뭐야?\" 봄결이 설명한다. 그네 두 개에서.", "Bomgyeol practices. \"My mom is real. I was adopted. That's all.\" After three tries their voice gets louder. The next day at the playground, Bomgyeol says it to Jiu, word for word. Jiu asks, \"What's adopted?\" Bomgyeol explains. On two swings, side by side."]],
       [["지우 보호자에게 가서 아이 교육 똑바로 하라고 따지자고 한다", "Say march over to Jiu's guardian and demand they teach their kid properly"], 0, ["엄마 목소리가 커진다. 지우 보호자도 목소리가 커진다. 놀이터 아이들이 다 쳐다본다. 봄결이 엄마 바지를 당긴다. \"엄마, 그만해. 창피해.\" 다음 날부터 봄결은 놀이터에 가자고 하지 않는다.", "Mom's voice rises. So does the guardian's. All the kids on the playground stare. Bomgyeol tugs Mom's pants. \"Mom, stop. It's embarrassing.\" From the next day, Bomgyeol stops asking to go to the playground."]]]],
    [["오는 날 기념일 저녁. 꿀 케이크 위에 초 여섯 개, 집에 온 지 여섯 해. 봄결이 초를 끄고 묻는다. \"나 낳아 준 사람은 어디 있어? 나 보고 싶어 할까?\" 엄마 아빠가 서로 본다.", "Coming day anniversary dinner. Six candles on a honey cake, six years home. Bomgyeol blows them out and asks, \"Where's the person who gave birth to me? Do they miss me?\" Mom and Dad look at each other."],
      [[["아는 만큼만 정직하게 답하자고 한다. 모르는 건 모른다고, 크면 찾고 싶을 때 같이 알아봐 주겠다고", "Suggest answering honestly with only what's known. Say 'we don't know' about what isn't known, and promise to help look when Bomgyeol is older and wants to"], 1, ["아빠가 말한다. \"어디 계신지는 몰라. 봄결이 건강하게 크길 바란다고 적어 주셨대. 크면, 찾고 싶을 때 같이 알아보자.\" 봄결이 고개를 끄덕인다. \"지금은 케이크.\" 그리고 한 조각 더 달라고 한다.", "Dad says, \"We don't know where they are. They wrote that they hoped you'd grow up healthy. When you're older, if you want to look, we'll look together.\" Bomgyeol nods. \"Right now, cake.\" And asks for another slice."]],
       [["낳아 준 분에게 쓰는 편지 상자를 만들자고 한다. 보내지 않아도, 하고 싶은 말을 모아 두게", "Suggest making a letter box for the person who gave birth to Bomgyeol. Even if never sent, a place to keep what Bomgyeol wants to say"], 1, ["상자에 첫 편지가 들어간다. 삐뚤삐뚤한 글씨. '나는 봄결이에요. 일곱 살. 줄넘기 열 개 해요. 엄마 아빠랑 잘 살아요. 걱정 마세요.' 엄마가 상자 뚜껑에 꿀벌 스티커를 붙인다. 오는 날마다 한 장씩.", "The first letter goes into the box. Wobbly letters: 'I'm Bomgyeol. Seven. I can jump rope ten times. I live happily with Mom and Dad. Don't worry.' Mom puts a bee sticker on the lid. One letter every coming day."]],
       [["그런 건 몰라도 된다고, 지금 가족이 다라고 말하자고 한다. 생각하면 마음만 아프다고", "Say Bomgyeol doesn't need to know that. This family is everything. Thinking about it only hurts"], 0, ["봄결이 입을 다문다. 케이크를 남긴다. 그 뒤로 봄결은 다시 묻지 않는다. 몇 달 뒤, 엄마가 봄결 서랍에서 그림 한 장을 찾는다. 얼굴 없는 사람 옆에 물음표가 잔뜩 그려져 있다.", "Bomgyeol goes quiet and leaves the cake. After that, Bomgyeol never asks again. Months later, Mom finds a drawing in Bomgyeol's drawer: a faceless person surrounded by question marks."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.honeyjar) K.bag.ITEMS.honeyjar = { ic: "🍯", n: ["꿀단지", "The honey jar"], price: 0, buff: 10, d: ["봄결네가 오는 날마다 케이크에 쓰는 꿀을 담은 작은 단지. 뚜껑에 꿀벌 스티커. 들고 있으면 10분 동안 XP +10%.", "A little jar of the honey Bomgyeol's family uses on every coming day cake. A bee sticker on the lid. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("com:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("comingday:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍯 노은동 아파트 식탁, 봄결 엄마가 유치원 알림장을 펴 놓고 한참 앉아 있다. 거실에서 봄결이 블록을 쌓으며 노래한다.", "🍯 At a Noeun-dong kitchen table, Bomgyeol's mom has been sitting over a daycare notice for a long time. In the living room Bomgyeol stacks blocks and sings."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "comingday"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("honeyjar", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("오는 날", "Coming Day"));
      if (good) K.life?.add?.("social", 8);
      K.emit("comingDay", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍯", color: "#fde047", t: L("오는 날", "Coming Day"), m: L(`${S.step + 1}/${N}장, 노은동 아파트와 놀이터`, `Chapter ${S.step + 1}/${N}, A Noeun-dong apartment and playground`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "comingday"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍯 오는 날", "🍯 Coming Day"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은동 유치원 게시판에 바구니 그림이 가득하다. 제목은 '우리 가족이 된 날'. 노란 내복 사진도 한 장 있다.", "The Noeun-dong daycare board is full of basket drawings, titled \"The Day I Became Family\". There's a yellow-pajama photo among them."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orco:" + S.step + a) - mix("orco:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "comingday-done";
            p.append(el("p", null, res.gift ? L("봄결이 작은 꿀단지를 내민다. \"오는 날 케이크에 바르는 꿀이에요. 엄마가 당신 몫도 담았대요.\"", "Bomgyeol holds out a little honey jar. \"It's the honey for coming day cake. Mom put some aside for you.\"") : L("봄결이 손을 흔든다. \"나 진짜 엄마 둘이에요. 부자예요!\"", "Bomgyeol waves. \"I have two real moms. I'm rich!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.comingDay = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
