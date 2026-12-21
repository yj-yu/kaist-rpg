/* campus-songhello.js: 💈 노래로 하는 인사. 보문산 아래 대사동에서 쉰 해 동안 이용원을 한 일흔네 살 춘길 할아버지(모두 지어낸 인물)는 뇌졸중 뒤 실어증이 왔다. 말은 다 알아듣는데 낱말이 엉뚱하게 나온다. 빗을 달라면서 "가위"라고 한다. 그런데 옛 노래는 가사 하나 안 틀리고 부른다. 언어 치료 선생님, 단골들, 주인공과 함께 다시 가게 문을 여는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 엉뚱하게 나오는 낱말, 2장 노래에 실은 문장, 3장 다시 연 이용원, 4장 아이의 첫 이발, 5장 월요일 노래 교실. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 combcard(춘길 할아버지의 노래 문장 카드, 버프).
   이벤트 songHello {step, good, done, warm}
   API: KRPG.songHello = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.songhello.v1"  끄기 ?songhello=0, 시험 ?songhelloany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]songhello=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.songhello.v1", ANY = /[?&]songhelloany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["대사동 골목, 빨강 파랑 줄무늬 등이 멈춰 있는 이용원. 문에 '쉽니다'. 안에서 춘길 할아버지가 이발 의자에 앉아 거울만 본다. 당신이 들어서자 할아버지가 반갑게 일어난다. \"어서... 어서... 가위. 가위!\" 할아버지 얼굴이 일그러진다. 손으로 의자를 가리킨다. 앉으라는 거다.", "A Daesa-dong alley barbershop, its red-and-blue striped pole standing still. \"Closed\" on the door. Inside, Grandpa Chungil sits in the barber chair, staring at the mirror. When you step in Grandpa gets up, delighted. \"Wel... wel... scissors. Scissors!\" Grandpa's face crumples. A hand points at the chair: sit down."],
      [[["앉으며 천천히 기다리고, 예 아니요로 답할 수 있게 묻는다", "Sit down, wait patiently, and ask questions that can be answered yes or no"], 1, ["\"앉으라는 거죠?\" 끄덕. \"가게 다시 열고 싶으세요?\" 할아버지가 멈춘다. 크게 끄덕인다. 두 번. 눈가가 젖는다. 거울 옆 서랍에서 진단서를 꺼내 보여 준다. '뇌졸중 후 실어증. 이해는 비교적 좋음.' 할아버지가 그 줄을 손가락으로 두드린다. 다 알아듣는다는 뜻이다.", "\"You want me to sit?\" A nod. \"Do you want to reopen the shop?\" Grandpa freezes, then nods hard. Twice. Eyes wet. From a drawer by the mirror Grandpa takes out a diagnosis: \"Post-stroke aphasia. Comprehension relatively good.\" Grandpa taps that line: I understand everything."]],
       [["벽의 옛 사진들을 가리키며, 할아버지가 손으로 이야기할 수 있게 한다", "Point at the old photos on the wall and let Grandpa tell the story with gestures"], 1, ["할아버지가 사진마다 손가락을 댄다. 젊은 할아버지, 가위를 든 손. 사진 속 아이를 가리키고, 키를 손으로 재며 점점 올린다. 아이가 자랐다는 거다. 그리고 자기 머리를 가리킨다. 지금은 그 아이가 할아버지 머리를 깎아 준다는 거다. 말 한마디 없이 쉰 해가 지나간다.", "Grandpa touches each photo: young Grandpa, a hand holding scissors. Pointing at a child in a photo, Grandpa measures height with a hand, raising it higher and higher: that kid grew up. Then points at their own head: now that kid cuts Grandpa's hair. Fifty years go by without a word."]],
       [["할아버지가 말을 꺼내기 전에 하려는 말을 짐작해서 얼른 대신 말해 준다", "Guess what Grandpa means before they finish, and quickly say it for them"], 0, ["\"아, 머리요? 면도요? 커피요?\" 할아버지가 손을 내젓는다. 셋 다 아니다. 할아버지가 입을 다문다. 의자에 다시 앉아 거울만 본다. 당신이 나갈 때 할아버지가 손을 들어 인사한다. 말은 하지 않는다.", "\"Oh, a haircut? A shave? Coffee?\" Grandpa waves a hand. None of those. Grandpa's mouth closes. Back in the chair, staring at the mirror. When you leave Grandpa raises a hand goodbye, but says nothing."]]]],
    [["중구 복지관 언어 치료실. 치료 선생님이 할아버지에게 옛 노래 반주를 틀어 준다. 할아버지가 처음부터 끝까지 부른다. 가사 하나 안 틀린다. 선생님이 웃는다. \"말하는 길이 막혀도 노래하는 길은 남아 있을 때가 많아요. 문장을 노래에 실어 볼 거예요.\"", "The speech therapy room at the Jung-gu welfare center. The therapist plays the backing track of an old song. Grandpa sings it start to finish without missing a word. The therapist smiles. \"Often the road for speaking is blocked but the road for singing is still open. We'll put sentences on a melody.\""],
      [[["가게에서 쓸 말을 노래 문장 카드로 같이 만든다. \"어서 오세요\", \"앉으세요\", \"짧게요?\"", "Make melody-sentence cards together with the shop's everyday phrases: \"Welcome,\" \"Have a seat,\" \"Short?\""], 1, ["카드마다 음표 두세 개. 할아버지가 왼손으로 무릎을 톡톡 치며 노래한다. \"어서 오~세요.\" 나온다. 다시. \"앉으~세요.\" 나온다. 선생님이 박자를 조금씩 줄인다. 일주일 뒤, 할아버지가 노래 반 말 반으로 한다. \"어서 오세요.\" 할아버지가 놀라서 자기 입을 만진다.", "Two or three notes on each card. Tapping their knee with the left hand, Grandpa sings, \"Wel-come in.\" It comes out. Again. \"Have a seat.\" It comes out. The therapist slowly shortens the melody. A week later Grandpa says it half sung, half spoken: \"Welcome in.\" Startled, Grandpa touches their own mouth."]],
       [["이발 도구 이름을 노래에 넣어 부르며, 도구를 하나씩 집게 한다", "Put the names of barber tools into a song and have Grandpa pick up each one as it's sung"], 1, ["\"가위는 싹~둑, 빗은 슥~슥.\" 할아버지가 노래하며 가위를 집는다. 맞다. 빗을 집는다. 맞다. 면도칼, 분무기, 수건. 노래가 끝날 때 도구가 탁자에 순서대로 놓인다. 할아버지가 빗을 들고 말한다. 노래 없이. \"빗.\" 선생님이 손뼉을 친다.", "\"Scissors go snip, comb goes swish.\" Singing, Grandpa picks up the scissors. Right. The comb. Right. Razor, spray bottle, towel. When the song ends the tools lie on the table in order. Holding the comb, Grandpa says, without singing: \"Comb.\" The therapist claps."]],
       [["노래는 놀이니까, 낱말 그림 카드를 백 장 넘겨 가며 반복 연습하자고 한다", "Say singing is just play, and suggest drilling a hundred picture word cards instead"], 0, ["열 장째. \"사과\"를 보고 \"가위\". 스무 장째. 할아버지가 카드를 밀어낸다. 서른 장째, 카드를 바닥에 쏟는다. 선생님이 조용히 줍는다. \"오늘은 여기까지 해요.\" 할아버지가 다음 치료를 빠진다.", "Card ten: an apple, and Grandpa says \"scissors.\" Card twenty: Grandpa pushes the cards away. Card thirty: the cards spill on the floor. The therapist quietly picks them up. \"That's enough for today.\" Grandpa skips the next session."]]]],
    [["봄, 이용원 줄무늬 등이 다시 돈다. 첫 손님은 오십 년 단골 할아버지들이다. 첫 손님이 의자에 앉으며 말한다. \"늘 하던 대로.\" 할아버지가 고개를 끄덕인다. 그런데 둘째 손님이 급하다. \"춘길이, 나 옆머리만 좀, 아니 뒤도, 아니다 그냥 면도만. 빨리 좀.\" 할아버지 손이 멈춘다.", "Spring, and the barber pole is spinning again. The first customers are fifty-year regulars. The first one sits down and says, \"The usual.\" Grandpa nods. But the second is in a hurry. \"Chungil, just the sides, no, the back too, no, just a shave. Quick.\" Grandpa's hands stop."],
      [[["거울 옆에 그림 메뉴판을 붙이자고 한다. 손님이 손가락으로 고르게", "Suggest a picture menu by the mirror so customers can point to what they want"], 1, ["가위, 면도칼, 염색 붓, 머리 감는 그림. 단골이 손가락으로 짚는다. 면도칼. 할아버지가 노래 반 말 반으로 확인한다. \"면도~요?\" \"그래, 그래.\" 면도가 끝나고 단골이 말한다. \"이게 더 편하네. 나도 말 많아서 탈이었어.\" 그날 손님 여섯.", "Scissors, a razor, a dye brush, a hair-washing picture. The regular points: the razor. Half singing, Grandpa checks, \"A sha~ve?\" \"Yes, yes.\" After the shave the regular says, \"This is easier. Talking too much was always my problem.\" Six customers that day."]],
       ["friend", 1, ["친구가 노래 문장 카드를 크게 써서 가게 벽에 붙이고, 기다리는 단골들과 같이 불러 본다. \"짧~게요? 길~게요?\" 할아버지들이 쑥스러워하다 따라 부른다. 가게가 노래방이 된다. 할아버지가 가위를 들고 웃는다. 그날 처음으로 손님에게 먼저 묻는다. \"짧게요?\"", "Your friend writes the melody cards big on the shop wall and gets the waiting regulars singing along. \"Shor~t? Lon~g?\" The old-timers sing, shy at first. The shop turns into a karaoke room. Grandpa laughs, scissors in hand, and for the first time that day asks a customer first: \"Short?\""]],
       [["손님이 급하니 당신이 옆에서 대신 손님 말을 받아 할아버지에게 전한다", "The customer's in a hurry, so stand by and relay what the customer says to Grandpa"], 0, ["손님은 당신을 보고 말한다. 할아버지는 당신을 보고 가위질을 한다. 할아버지 가게인데 할아버지가 없다. 손님이 나간 뒤 할아버지가 가위를 내려놓는다. 다음 날 줄무늬 등이 다시 멈춘다.", "The customer talks to you. Grandpa cuts while looking at you. It's Grandpa's shop, but Grandpa isn't in it. After the customer leaves Grandpa sets the scissors down. The next day the barber pole stops again."]]]],
    [["토요일, 단골 손주의 첫 이발. 네 살 아이가 의자에 앉자마자 운다. 가위 소리에 더 운다. 아이 엄마가 쩔쩔맨다. 할아버지가 가위를 내려놓는다. 입을 연다. 말이 안 나온다.", "Saturday: a regular's grandkid's first haircut. The four-year-old starts crying the moment they're in the chair, and cries harder at the snip of scissors. The kid's mom is at a loss. Grandpa sets down the scissors. Opens their mouth. No words come."],
      [[["할아버지에게 가위 노래를 불러 보자고 눈짓한다", "Signal to Grandpa: sing the scissors song"], 1, ["\"가위는 싹~둑, 빗은 슥~슥.\" 아이가 울음을 멈춘다. 할아버지가 다시 부른다. 가위가 싹둑할 때마다. 아이가 따라 부른다. \"싹~둑.\" 첫 이발이 노래 한 곡 만에 끝난다. 아이 엄마가 머리카락 한 줌을 봉투에 담는다. 할아버지가 봉투에 쓴다. 천천히, 맞는 글자로. '첫 이발.'", "\"Scissors go snip, comb goes swish.\" The kid stops crying. Grandpa sings it again with every snip. The kid sings along: \"Snip.\" The first haircut is over in one song. The kid's mom puts a lock of hair in an envelope, and slowly, with the right letters, Grandpa writes on it: \"First haircut.\""]],
       [["아이에게 빗을 쥐여 주고, 할아버지가 도구 이름을 하나씩 알려 주게 한다", "Hand the kid a comb and let Grandpa name the tools one by one"], 1, ["할아버지가 빗을 가리킨다. \"빗.\" 아이가 따라 한다. \"빗!\" 분무기. 할아버지가 잠깐 멈춘다. \"...분무기.\" 아이가 분무기를 눌러 본다. 칙. 깔깔. 둘이 서로 도구 이름을 가르친다. 아이가 할아버지 선생님이 됐다가, 할아버지가 아이 선생님이 됐다가. 그사이 머리가 다 잘린다.", "Grandpa points at the comb. \"Comb.\" The kid repeats it: \"Comb!\" The spray bottle. Grandpa pauses. \"...Spray bottle.\" The kid gives it a squeeze. Psst. Giggles. The two teach each other the tool names, the kid teaching Grandpa, then Grandpa teaching the kid. Meanwhile the haircut gets done."]],
       [["아이를 꽉 붙잡고 빨리 끝내자고 한다", "Hold the kid tight and suggest just getting it over with"], 0, ["아이가 버둥댄다. 할아버지 손이 떨린다. 가위가 귀 옆을 스친다. 할아버지가 가위를 내려놓고 고개를 젓는다. 아이 엄마가 아이를 안고 나간다. 첫 이발은 다른 미용실에서 한다.", "The kid thrashes. Grandpa's hands tremble, and the scissors graze past an ear. Grandpa puts them down and shakes their head. The kid's mom carries the kid out. The first haircut happens at another salon."]]]],
    [["여름. 언어 치료 선생님이 할아버지 가게에 들른다. \"중구에 실어증 있는 분이 꽤 돼요. 다들 집에만 계세요. 말이 엉뚱하게 나오는 게 창피해서.\" 할아버지가 노래 문장 카드 묶음을 만지작거린다.", "Summer. The speech therapist drops by Grandpa's shop. \"There are quite a few people with aphasia in Jung-gu. They all stay home, embarrassed that the words come out wrong.\" Grandpa fiddles with the stack of melody cards."],
      [[["가게 쉬는 월요일마다 이용원에서 '노래로 말하기 교실'을 열자고 한다", "Suggest a \"speaking through song\" class at the barbershop every Monday, when the shop is closed"], 1, ["첫 월요일. 이발 의자 세 개에 셋이 앉는다. 다들 말이 없다. 할아버지가 먼저 노래한다. \"어서 오~세요.\" 한 사람이 따라 부른다. 또 한 사람. 오후 내내 노래가 문장이 되고, 문장이 이야기가 된다. 돌아가는 길에 한 사람이 할아버지 손을 잡고 말한다. 노래 없이. \"또, 와요.\"", "The first Monday, three people sit in the three barber chairs. No one speaks. Grandpa sings first: \"Wel-come in.\" One person sings it back. Then another. All afternoon songs become sentences, and sentences become stories. Leaving, one of them takes Grandpa's hand and says, without singing, \"I'll, come back.\""]],
       [["단골들이 보도록 '실어증 손님과 이야기하는 법' 카드를 거울 옆에 붙이자고 한다", "Suggest a \"how to talk with someone with aphasia\" card by the mirror for the regulars"], 1, ["'천천히. 대신 말하지 않기. 예, 아니요로 묻기. 그림 쓰기. 기다리기.' 할아버지가 맨 밑에 한 줄을 더 쓴다. 한 글자씩. '노래해도 됨.' 한 달 뒤, 경로당에서 그 카드를 복사해 간다. 시장 떡집 벽에도 붙는다.", "\"Slowly. Don't finish their sentences. Ask yes-or-no questions. Use pictures. Wait.\" At the bottom Grandpa adds a line, one letter at a time: \"Singing is fine.\" A month later the seniors' center makes copies, and one goes up on the market rice-cake shop's wall too."]],
       [["노래하는 이발사 영상을 찍어 인터넷에 올리면 손님이 늘 거라고 한다", "Say a video of the singing barber online would bring in customers"], 0, ["영상이 퍼진다. 댓글 절반은 웃음 이모티콘이다. 손님이 늘어나는데, 다들 휴대폰을 들고 할아버지가 낱말을 틀리기를 기다린다. 할아버지가 노래를 멈춘다. 가게엔 가위 소리만 남는다.", "The video spreads. Half the comments are laughing emojis. Customers multiply, but they all hold up phones, waiting for Grandpa to get a word wrong. Grandpa stops singing. Only the snip of scissors is left in the shop."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.combcard) K.bag.ITEMS.combcard = { ic: "💈", n: ["춘길 할아버지의 노래 문장 카드", "Grandpa Chungil's melody card"], price: 0, buff: 10, d: ["음표 세 개 아래 '어서 오~세요'. 뒷면엔 '노래해도 됨'. 들고 있으면 10분 동안 XP +10%.", "\"Wel-come in\" under three notes. On the back: \"Singing is fine.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("son:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("songhello:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("💈 대사동 골목 이용원, 멈춘 줄무늬 등 아래 춘길 할아버지가 반갑게 일어난다. \"어서... 가위!\"", "💈 At a Daesa-dong alley barbershop, under a stopped barber pole, Grandpa Chungil stands up, delighted. \"Wel... scissors!\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "songhello"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("combcard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("노래로 하는 인사", "Hello in a Song"));
      if (good) K.life?.add?.("social", 8);
      K.emit("songHello", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "💈", color: "#93c5fd", t: L("노래로 하는 인사", "Hello in a Song"), m: L(`${S.step + 1}/${N}장, 대사동 골목 이용원과 중구 복지관 언어 치료실`, `Chapter ${S.step + 1}/${N}, A Daesa-dong alley barbershop and the Jung-gu welfare center speech therapy room`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "songhello"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("💈 노래로 하는 인사", "💈 Hello in a Song"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대사동 이용원은 월요일마다 '노래로 말하기 교실'. 이발 의자 세 개가 늘 찬다.", "Every Monday the Daesa-dong barbershop hosts \"speaking through song.\" All three barber chairs are always full."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to south Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orso:" + S.step + a) - mix("orso:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "songhello-done";
            p.append(el("p", null, res.gift ? L("할아버지가 카드 한 장을 내민다. 노래 없이, 천천히. \"가져, 가.\"", "Grandpa holds out a card and says slowly, without singing, \"Take, it.\"") : L("치료 선생님이 말한다. \"대신 말해 주지 말고, 노래가 나올 때까지 기다려 주면 돼요.\"", "The therapist says, \"Don't say it for Grandpa. Just wait until the song comes.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.songHello = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
