/* campus-namecall.js: 🤝 부르는 이름. 노은동 아파트로 이사 온 열네 살 솔빈(지어낸 인물)의 엄마가 다시 가정을 꾸렸다. 엄마의 짝꿍 서원과, 서원의 여덟 살 아이 율하가 같이 산다. 모두가 솔빈이 빨리 '가족'이 되길 기다린다. 솔빈은 서원을 뭐라고 불러야 할지 모르겠고, 율하가 자기 방 문을 열 때마다 숨고 싶다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 부르는 이름, 2장 내 방, 3장 율하, 4장 아빠의 주말, 5장 첫 생일상. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 doorsign(문패 카드, 버프).
   이벤트 nameCall {step, good, done, warm}
   API: KRPG.nameCall = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.namecall.v1"  끄기 ?namecall=0, 시험 ?namecallany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]namecall=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.namecall.v1", ANY = /[?&]namecallany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은동 아파트 놀이터 벤치. 솔빈이 이어폰을 꽂고 앉아 있다. 이사 온 지 두 주. 집에서 저녁 먹을 때마다 서원이 말을 건다. 솔빈은 대답할 때 서원을 부르지 않으려고 문장을 돌려 말한다. 솔빈이 말한다. \"다들 제가 뭐라고 부르는지만 기다려요. 아빠라고 하면 우리 아빠한테 미안하고, 다른 건 다 이상하고.\"", "A bench on a Noeun-dong apartment playground. Solbin sits with earbuds in. Two weeks since the move. At every dinner, Seowon tries to make conversation, and Solbin twists sentences around to avoid calling Seowon anything. Solbin says, \"Everyone's just waiting to hear what I'll call them. If I say Dad, I feel bad for my actual dad. Anything else sounds weird.\""],
      [[["부르는 이름은 솔빈이 정해도 되고, 천천히 정해도 된다고 말해 준다", "Tell Solbin that what to call Seowon is Solbin's call, and there's no rush"], 1, ["솔빈이 이어폰을 뺀다. \"제가 정해도 돼요? 아무도 그렇게 말 안 했어요.\" 한참 생각한다. \"그냥 서원 씨, 하면 이상해요?\" \"서원 씨한테 물어봐.\" 그날 저녁 솔빈 문자. '물어봤어요. 서원 씨가 좋대요. 자기도 뭐라고 불릴지 떨렸대요.'", "Solbin pulls out the earbuds. \"I get to decide? Nobody's said that.\" A long think. \"Is it weird if I just say Seowon?\" \"Ask Seowon.\" That evening, a text from Solbin: \"I asked. Seowon likes it. Said they were nervous about what I'd call them too.\""]],
       [["지금 부르기 어려운 마음을 엄마에게 솔빈이 직접 말해 보게 돕는다", "Help Solbin tell Mom directly how hard it is to call Seowon anything right now"], 1, ["솔빈이 엄마에게 말한다. \"아빠라고 하기 싫은 거 아니고, 아직 못 하겠어.\" 엄마가 솔빈을 오래 본다. \"엄마가 너무 서둘렀네. 다들 너 쳐다본 거, 미안해.\" 그날 저녁 식탁에선 아무도 솔빈에게 이름을 재촉하지 않는다. 솔빈이 처음으로 반찬을 더 달라고 한다.", "Solbin tells Mom, \"It's not that I don't want to say Dad. I just can't yet.\" Mom looks at Solbin a long while. \"I rushed things. I'm sorry everyone kept watching you.\" At dinner that night, nobody presses Solbin about names. For the first time, Solbin asks for seconds."]],
       [["이제 한 가족이니 처음이 어렵지 '아빠'라고 한 번 불러 보면 금방 익숙해질 거라고 한다", "Say they're one family now, so just call Seowon 'Dad' once; it's hard at first but becomes natural fast"], 0, ["솔빈이 저녁에 해 본다. \"아... 빠, 물 좀.\" 엄마 눈이 반짝인다. 서원이 웃는다. 솔빈은 방에 들어가 아빠에게 문자를 쓰다 지운다. 다음 날부터 솔빈은 식탁에 늦게 나온다. 다들 다 먹고 난 뒤에.", "Solbin tries it at dinner. \"D... Dad, pass the water.\" Mom's eyes light up. Seowon smiles. Solbin goes to their room, starts a text to their actual dad, then deletes it. From the next day on, Solbin comes to the table late, after everyone's done."]]]],
    [["솔빈 방. 이사 오면서 솔빈 방은 예전의 반이 됐다. 율하 방이 옆이다. 율하는 노크 없이 들어와 솔빈 책상 위 피규어를 만진다. 솔빈이 소리를 지른다. 율하가 운다. 엄마와 서원이 달려온다. 다들 솔빈을 본다.", "Solbin's room, half the size of the old one. Yulha's room is next door. Yulha walks in without knocking and touches the figures on Solbin's desk. Solbin yells. Yulha cries. Mom and Seowon come running. Everyone looks at Solbin."],
      [[["집 안 규칙을 넷이 같이 만들자고 제안해 보라고 한다. 솔빈 규칙 하나, 율하 규칙 하나", "Suggest Solbin propose that all four make house rules together, one from Solbin and one from Yulha"], 1, ["거실 화이트보드. 솔빈 규칙: '방에 들어올 땐 노크 두 번.' 율하 규칙: '밤에 무서우면 아무 방이나 노크 한 번.' 서원 규칙: '설거지는 번갈아.' 엄마 규칙: '일요일 저녁은 같이.' 그날 밤 율하가 솔빈 방문을 두 번 두드린다. \"들어가도 돼?\" 솔빈이 대답한다. \"오 분만.\"", "A whiteboard in the living room. Solbin's rule: \"Knock twice before coming in.\" Yulha's rule: \"If you get scared at night, knock once on any door.\" Seowon's rule: \"Take turns with dishes.\" Mom's rule: \"Sunday dinner together.\" That night Yulha knocks twice on Solbin's door. \"Can I come in?\" Solbin answers, \"Five minutes.\""]],
       [["솔빈만의 시간과 자리가 집 밖에도 있도록 노은 도서관이나 동네 공간을 같이 찾는다", "Look with Solbin for a space of their own outside the home too, like the Noeun library or a neighborhood spot"], 1, ["노은 도서관 청소년 열람실, 창가 자리. 솔빈이 평일 다섯 시부터 일곱 시까지를 자기 시간으로 정한다. 엄마에게도 말한다. 그 두 시간 동안 아무도 솔빈을 찾지 않는다. 솔빈이 말한다. \"집에 돌아가면 율하한테 덜 짜증 나요. 이상하죠.\"", "The Noeun library teen reading room, a window seat. Solbin claims weekdays from five to seven as their own time and tells Mom. For those two hours, nobody comes looking for Solbin. \"When I get home I'm less irritated with Yulha. Weird, right?\""]],
       [["어린 율하가 뭘 알겠냐며, 큰 쪽이니 참아 주라고 한다", "Say Yulha is just little and doesn't know any better, so Solbin should be the bigger kid and put up with it"], 0, ["솔빈이 참는다. 피규어가 하나 부러진다. 또 참는다. 열흘째 밤, 솔빈이 율하에게 문을 쾅 닫는다. 율하가 운다. 엄마가 솔빈에게 말한다. \"동생한테 왜 그래.\" 솔빈이 말한다. \"동생 아니야.\" 집 안이 조용해진다.", "Solbin puts up with it. A figure breaks. Solbin puts up with that too. On the tenth night, Solbin slams the door on Yulha. Yulha cries. Mom says, \"Why are you like this to your little sibling?\" Solbin says, \"Not my sibling.\" The whole home goes quiet."]]]],
    [["토요일 오후, 노은 놀이터. 율하가 혼자 그네를 탄다. 솔빈이 벤치에서 본다. 동네 아이 둘이 율하에게 묻는다. \"너네 엄마 아니라며? 그럼 저 큰 애는 누구야?\" 율하가 그네에서 내려 머뭇거린다. 솔빈을 본다.", "Saturday afternoon, the Noeun playground. Yulha swings alone. Solbin watches from a bench. Two neighborhood kids ask Yulha, \"That's not your real mom, right? So who's that big kid?\" Yulha gets off the swing and hesitates, looking at Solbin."],
      [[["솔빈이 율하 옆으로 가서 율하가 대답하게 기다려 주자고 한다", "Suggest Solbin go stand next to Yulha and wait for Yulha to answer"], 1, ["솔빈이 율하 옆에 선다. 아무 말도 안 한다. 율하가 솔빈 소매를 잡고 말한다. \"우리 집 사람이야. 솔빈.\" 아이들이 \"아\" 하고 간다. 율하가 솔빈을 올려다본다. \"그렇게 말해도 돼?\" 솔빈이 잠깐 생각한다. \"응. 그거 좋다.\"", "Solbin goes and stands by Yulha without a word. Yulha grabs Solbin's sleeve and says, \"Someone from my home. Solbin.\" The kids say \"Oh\" and leave. Yulha looks up at Solbin. \"Is it okay to say that?\" Solbin thinks a moment. \"Yeah. I like that.\""]],
       ["friend", 1, ["친구가 놀이터에 공을 들고 온다. \"우리 셋이랑 율하랑 피구 하자.\" 아까 그 아이들도 낀다. 율하가 공을 피하다 솔빈 뒤에 숨는다. 솔빈이 율하 대신 공을 받는다. 율하가 소리친다. \"솔빈이 받았다!\" 친구가 웃는다. \"한 팀 맞네.\" 해가 질 때까지 아무도 '진짜 가족' 얘기를 하지 않는다.", "Your friend shows up at the playground with a ball. \"Dodgeball, the three of us plus Yulha.\" The kids from earlier join in. Dodging, Yulha hides behind Solbin, and Solbin catches the ball for Yulha. Yulha shouts, \"Solbin caught it!\" Your friend laughs. \"Definitely a team.\" Until sunset, nobody mentions \"real family.\""]],
       [["남의 집 일에 끼지 말자며 솔빈을 데리고 편의점에 간다", "Say it's not your business and take Solbin off to the convenience store"], 0, ["편의점에서 돌아오니 율하가 놀이터 구석에 혼자 앉아 있다. 그날 저녁 율하가 서원에게 묻는다. \"솔빈은 우리 가족 아니야?\" 서원이 대답을 못 한다. 솔빈이 그 말을 문 너머로 듣는다.", "Back from the convenience store, you find Yulha sitting alone in a corner of the playground. That evening Yulha asks Seowon, \"Isn't Solbin our family?\" Seowon can't answer. Solbin hears it through the door."]]]],
    [["둘째 주 토요일. 솔빈이 원래 아빠를 만나는 날. 대전역 쪽 식당. 솔빈이 가기 전에 망설인다. \"아빠가 서원 씨 얘기 물어보면 어떡해요. 좋다고 하면 아빠가 서운할 거고, 싫다고 하면 거짓말이고.\"", "The second Saturday: Solbin's day with their actual dad, at a restaurant near Daejeon Station. Before going, Solbin hesitates. \"What if Dad asks about Seowon? If I say Seowon's nice, Dad'll be hurt. If I say not, that's a lie.\""],
      [[["솔빈이 아빠에게 솔직하게 말해도 되고, 두 사람을 둘 다 좋아해도 된다고 말해 준다", "Tell Solbin it's okay to be honest with Dad, and okay to like both people"], 1, ["솔빈이 식당에서 말한다. \"서원 씨 괜찮아. 근데 아빠는 아빠야.\" 아빠가 젓가락을 내려놓는다. 그리고 웃는다. \"괜찮은 사람이면 다행이다. 아빠는 그게 제일 걱정이었어.\" 돌아오는 버스에서 솔빈 문자. '둘 다 좋아해도 된대요.'", "At the restaurant Solbin says, \"Seowon's alright. But you're my dad.\" Dad sets down the chopsticks, then smiles. \"Glad it's someone decent. That was my biggest worry.\" On the bus back, a text from Solbin: \"Dad says I'm allowed to like both.\""]],
       [["엄마와 서원에게, 아빠 만나는 날은 다녀와서 묻지 말아 달라고 솔빈이 미리 부탁하게 한다", "Have Solbin ask Mom and Seowon ahead of time not to quiz Solbin after visits with Dad"], 1, ["엄마가 고개를 끄덕인다. 서원이 덧붙인다. \"솔빈이 먼저 말하고 싶으면 그때 들을게.\" 그날 밤 솔빈이 돌아와 아무 말 없이 방에 들어간다. 아무도 묻지 않는다. 한 시간 뒤 솔빈이 거실로 나와 말한다. \"아빠가 돈가스 샀어. 맛있었어.\" 그게 다다. 그걸로 충분하다.", "Mom nods. Seowon adds, \"If you ever want to tell us, we'll listen then.\" That night Solbin comes home and goes straight to their room. Nobody asks. An hour later, Solbin comes out to the living room. \"Dad bought pork cutlets. They were good.\" That's all. It's enough."]],
       [["아빠가 물으면 새 가족은 별로라고 말해서 아빠 마음을 편하게 해 드리라고 한다", "Say that if Dad asks, Solbin should say the new family is meh, to make Dad feel better"], 0, ["솔빈이 그렇게 말한다. 아빠가 표정이 굳는다. \"힘들면 아빠한테 와서 살래?\" 솔빈이 당황한다. 그런 뜻이 아니었다. 그 주 아빠가 엄마에게 전화를 건다. 두 어른 목소리가 커진다. 솔빈은 그 사이에 끼어 있다.", "Solbin says it. Dad's face hardens. \"If it's that hard, want to come live with me?\" Solbin panics; that's not what they meant. That week Dad calls Mom. Two adult voices rise, and Solbin is caught in the middle."]]]],
    [["솔빈 열다섯 번째 생일. 이 집에서 맞는 첫 생일. 엄마와 서원이 상을 차리고 율하가 풍선을 분다. 서원이 쭈뼛거리며 상자를 내민다. 솔빈이 좋아하는 게임 캐릭터 피규어. 지난번에 율하가 부러뜨린 그 캐릭터다.", "Solbin's fifteenth birthday, the first in this home. Mom and Seowon set the table, and Yulha blows up balloons. Seowon shyly holds out a box: a figure of Solbin's favorite game character. The same one Yulha broke last time."],
      [[["솔빈이 이 자리에서 서원에게 고맙다는 말을 직접, 솔빈이 정한 이름으로 하게 기다린다", "Wait for Solbin to thank Seowon directly, using the name Solbin chose"], 1, ["솔빈이 상자를 오래 본다. \"서원 씨. 고마워요.\" 짧다. 서원이 고개를 끄덕인다. 눈가가 젖었다. 율하가 끼어든다. \"나도 이름 정했어! 솔빈은 솔빈!\" 모두 웃는다. 솔빈이 피규어를 책상 위 율하 손이 닿는 칸에 둔다. \"만져도 돼. 노크 두 번 하고.\"", "Solbin studies the box a long while. \"Seowon. Thank you.\" Short. Seowon nods, eyes wet. Yulha cuts in, \"I picked a name too! Solbin is Solbin!\" Everyone laughs. Solbin sets the figure on the desk shelf within Yulha's reach. \"You can touch it. Knock twice first.\""]],
       [["솔빈이 아빠에게도 생일 사진을 보내고, 저녁 상 사진은 솔빈이 고르게 한다", "Have Solbin send Dad a birthday photo too, letting Solbin choose which dinner shot"], 1, ["솔빈이 고른 사진. 케이크 앞에 솔빈, 옆에 율하가 풍선을 들고 있고, 엄마와 서원은 반쯤 잘렸다. 아빠 답장. '생일 축하해. 옆에 꼬마 귀엽네. 다음 주 돈가스는 두 개 시키자.' 솔빈이 그 문자를 율하에게 보여 준다. 율하가 묻는다. \"나도 가도 돼?\"", "Solbin's pick: Solbin in front of the cake, Yulha beside them holding a balloon, Mom and Seowon half cut off. Dad's reply: \"Happy birthday. The little one next to you is cute. Let's order two pork cutlets next week.\" Solbin shows the text to Yulha. Yulha asks, \"Can I come too?\""]],
       [["좋은 날이니 이제 '우리 가족'이라고 한마디 해 주라고 솔빈을 부추긴다", "It's a happy day, so urge Solbin to say 'we're a family' out loud"], 0, ["모두가 솔빈을 본다. 또다. 솔빈이 입을 연다. 닫는다. \"...케이크 먹자.\" 엄마 표정이 조금 가라앉는다. 서원이 서둘러 초에 불을 붙인다. 솔빈은 그날 밤 일기에 쓴다. '또 다들 기다렸다.'", "Everyone looks at Solbin. Again. Solbin opens their mouth, closes it. \"...Let's eat cake.\" Mom's expression sinks a little. Seowon hurries to light the candles. That night Solbin writes in a diary: \"Everyone was waiting again.\""]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.doorsign) K.bag.ITEMS.doorsign = { ic: "🤝", n: ["문패 카드", "The door-sign card"], price: 0, buff: 10, d: ["솔빈 방문에 붙은 카드의 사본. '노크 두 번.' 들고 있으면 10분 동안 XP +10%.", "A copy of the card on Solbin's door: \"Knock twice.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("nam:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("namecall:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🤝 노은동 놀이터 벤치, 이어폰을 꽂은 솔빈. \"다들 제가 뭐라고 부르는지만 기다려요.\"", "🤝 On a Noeun-dong playground bench, Solbin sits with earbuds in. \"Everyone's just waiting to hear what I'll call them.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "namecall"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("doorsign", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("부르는 이름", "What I Call You"));
      if (good) K.life?.add?.("social", 8);
      K.emit("nameCall", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🤝", color: "#bbf7d0", t: L("부르는 이름", "What I Call You"), m: L(`${S.step + 1}/${N}장, 노은동 아파트와 놀이터`, `Chapter ${S.step + 1}/${N}, A Noeun-dong apartment and playground`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "namecall"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🤝 부르는 이름", "🤝 What I Call You"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은동 아파트 거실 화이트보드에 규칙 넷이 남아 있다. 맨 위는 솔빈 글씨. '방에 들어올 땐 노크 두 번.'", "Four rules remain on the whiteboard in a Noeun-dong living room. At the top, in Solbin's handwriting: \"Knock twice before coming in.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orna:" + S.step + a) - mix("orna:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "namecall-done";
            p.append(el("p", null, res.gift ? L("솔빈이 문패 카드를 하나 더 만들어 건넨다. '노크 두 번.' \"규칙 정하는 거 같이 해 줘서요.\"", "Solbin makes one more door-sign card and hands it over: \"Knock twice.\" \"For helping me make the rules.\"") : L("솔빈이 이어폰 한쪽을 건넨다. \"제가 정해도 된다고 말해 준 사람, 처음이었어요.\"", "Solbin offers you one earbud. \"You were the first person who said I got to decide.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.nameCall = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
