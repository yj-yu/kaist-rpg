/* campus-acornword.js: 🌰 보늬의 도토리 병. 송촌동 꿈나무 공부방(지어낸 곳)에 다니는 아홉 살 보늬(모두 지어낸 인물)는 집에선 말이 많지만 공부방과 학교에선 일곱 달째 한마디도 하지 않는다. 선택적 함구증. 보늬 아빠, 공부방 선생님, 주인공이 말할 자리를 한 걸음씩 넓혀 가는 시내 이야기 다섯 장.
   - 버스로 대덕 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 공부방의 조용한 자리, 2장 문밖 복도의 의자, 3장 계족산 도토리 소풍, 4장 도토리묵 만드는 날, 5장 여섯 달 뒤 공부방. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 acornjar(보늬의 도토리 병, 버프).
   이벤트 acornWord {step, good, done, warm}
   API: KRPG.acornWord = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.acornword.v1"  끄기 ?acornword=0, 시험 ?acornwordany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]acornword=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.acornword.v1", ANY = /[?&]acornwordany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["송촌동 상가 2층 꿈나무 공부방, 봉사 첫날. 아이들이 받아쓰기 공책을 들고 떠든다. 창가 자리의 보늬만 조용하다. 연필을 꼭 쥐고, 누가 이름을 부르면 어깨가 굳는다. 공부방 선생님이 작게 말한다. \"일곱 달째 한마디도 안 해요. 집에선 수다쟁이래요. 선택적 함구증이요. 말하기 싫은 게 아니라, 여기선 목이 얼어붙는 거래요.\"", "The Kkumnamu study room, second floor of a Songchon strip mall, your first volunteer day. Kids chatter over dictation notebooks. Only Bonui, at the window seat, is quiet: pencil gripped tight, shoulders locking whenever someone says their name. The teacher says softly, \"Seven months without a single word. At home, apparently, a chatterbox. Selective mutism. It's not that Bonui won't talk. Here, the throat freezes.\""],
      [[["묻지 않고, 고개만 끄덕여도 되는 놀이로 옆에 앉는다", "Don't ask anything. Sit beside Bonui with a game that only needs nods"], 1, ["\"이건 도토리, 이건 밤. 맞으면 끄덕.\" 보늬가 그림 카드를 본다. 한참 뒤 끄덕. 다음 카드엔 고개를 젓는다. 틀린 걸 잡아낸 거다. 공책 귀퉁이에 보늬가 도토리를 그린다. 모자까지 꼼꼼하게. 선생님이 눈을 동그랗게 뜬다. \"그림 그려 준 건 처음이에요.\"", "\"This is an acorn, this is a chestnut. Nod if I'm right.\" Bonui looks at the picture card. A long pause, then a nod. At the next card, a head shake: you got it wrong, and Bonui caught it. In the corner of the notebook Bonui draws an acorn, cap and all, carefully. The teacher's eyes go round. \"That's the first drawing Bonui has given anyone.\""]],
       [["데리러 온 보늬 아빠에게 집에선 무슨 이야기를 하는지 묻는다", "Ask Bonui's dad, at pickup, what Bonui talks about at home"], 1, ["\"도토리요. 하루 종일 도토리.\" 아빠가 웃는다. \"계족산에서 주워 온 걸 병에 모아요. 모자 달린 거, 쌍둥이, 벌레 먹은 거. 이름도 다 붙였어요.\" 아빠 손을 잡은 보늬가 당신을 힐끔 본다. 입은 꼭 다문 채다. 그래도 고개를 한 번 끄덕인다.", "\"Acorns. All day, acorns.\" Dad laughs. \"Bonui collects them from Gyejoksan in a jar. Ones with caps, twins, ones with worm holes. Every one has a name.\" Holding Dad's hand, Bonui glances at you, lips pressed shut. Still, one nod."]],
       [["\"한마디만 해 볼까? 안녕, 해 봐\" 하고 웃으며 기다린다", "Smile and wait: \"Just one word? Try saying hi\""], 0, ["보늬가 얼어붙는다. 눈이 바닥으로 내려간다. 다들 조용해진다. 보늬가 책상 밑으로 들어가 나오지 않는다. 선생님이 당신 소매를 끈다. \"기다린다고 나오는 게 아니래요. 기다리는 눈이 더 무섭대요.\"", "Bonui freezes. Eyes drop to the floor. The room goes quiet. Bonui crawls under the desk and won't come out. The teacher tugs your sleeve. \"Waiting doesn't bring the words out. The waiting eyes are what's scary.\""]]]],
    [["언어 치료 선생님이 공부방에 '천천히 다가가기'를 권한다. 공부방이 빈 저녁, 보늬는 아빠에게만 도토리 도감을 소리 내어 읽는다. 문은 반쯤 열려 있다. 그 밖에서 누군가 조금씩 다가가는 연습이다. 첫날, 당신은 복도 끝 의자에 앉는다. 안에서 가느다란 목소리가 들린다. \"상수리나무 도토리는 동글동글하고...\"", "A speech therapist recommends \"sliding in\" for the study room. On evenings when it's empty, Bonui reads an acorn field guide aloud, only to Dad. The door is half open; outside it, someone practices coming a little closer. Day one, you sit on a chair at the far end of the hallway. A thin voice drifts out. \"Sawtooth oak acorns are round and round...\""],
      [[["하루에 한 걸음씩 의자를 문 쪽으로 옮기고, 옮길 때마다 문턱에 도토리를 한 알 놓는다", "Move the chair one step closer each day, leaving an acorn on the threshold each time"], 1, ["닷새째, 의자는 문 바로 옆이다. 문턱엔 도토리 다섯 알. 엿새째 저녁, 읽는 소리가 멈춘다. 당신 숨도 멈춘다. 조그만 손이 문틈으로 나와 도토리를 하나 가져간다. 그리고 다시 읽기 시작한다. \"...이건 졸참나무.\" 한 글자도 떨리지 않는다.", "By day five the chair is right beside the door, five acorns on the threshold. On the sixth evening the reading stops. So does your breath. A small hand reaches through the gap and takes one acorn. Then the reading starts again. \"...and this is a jolcham oak.\" Not one syllable shakes."]],
       [["아빠 휴대폰으로 녹음한 읽기를 당신이 들어도 되는지, 보늬에게 고르게 해 달라고 한다", "Ask Dad to let Bonui decide whether you may hear a recording of the reading on Dad's phone"], 1, ["다음 날 아빠가 휴대폰을 내민다. 화면에 보늬 글씨로 쪽지 사진. '들어도 돼. 웃지 마.' 당신이 이어폰을 꽂는다. 도토리 열두 종류. 쌍둥이 도토리 이름은 '콩이 팥이'. 당신은 웃지 않으려고 입술을 깨문다. 대신 쪽지를 써서 문틈에 끼운다. '팥이가 더 귀여움.'", "The next day Dad holds out the phone. On screen, a photo of a note in Bonui's handwriting: \"You can listen. Don't laugh.\" You put in earphones. Twelve kinds of acorn. The twin acorns are named Kongi and Pati. You bite your lip so you won't laugh. Instead you write a note and slip it through the door: \"Pati is cuter.\""]],
       [["목소리가 들리자 반가워서 문을 열고 들어간다", "Hearing the voice, you're so glad you open the door and walk in"], 0, ["목소리가 뚝 끊긴다. 보늬가 도감을 덮고 아빠 뒤로 숨는다. 아빠가 미안한 얼굴로 고개를 젓는다. 다음 저녁부터 문은 꼭 닫혀 있다. 복도 끝 의자부터 다시다.", "The voice cuts off. Bonui shuts the guide and hides behind Dad. Dad shakes their head, apologetic. From the next evening the door stays shut. Back to the chair at the far end."]]]],
    [["가을, 공부방 아이들과 계족산 도토리 소풍. 보늬 주머니가 불룩하다. 보늬가 아빠 귀에 속삭이면 아빠가 전한다. \"이건 모자가 두 개래.\" 그때 다른 아이가 큰 소리로 묻는다. \"보늬는 왜 말 안 해? 말 못 해?\" 모두 보늬를 본다.", "Autumn: an acorn outing up Gyejoksan with the study-room kids. Bonui's pockets bulge. Bonui whispers in Dad's ear and Dad passes it on: \"This one has two caps, apparently.\" Then another kid asks loudly, \"Why doesn't Bonui talk? Can't Bonui talk?\" Everyone looks at Bonui."],
      [[["\"보늬는 도토리로 대답해. 맞으면 한 알, 아니면 두 알\" 하고 놀이로 바꾼다", "Turn it into a game: \"Bonui answers in acorns. One for yes, two for no\""], 1, ["\"보늬야, 이 산에서 도토리 제일 많이 주운 사람 너지?\" 한 알. 아이들이 웃는다. \"내가 더 많이 주웠지?\" 다른 아이가 묻는다. 두 알. 아이들이 와 하고 몰려든다. 저마다 도토리로 묻는다. 그날 보늬는 서른 번쯤 대답한다. 한 번도 말하지 않고.", "\"Bonui, you picked up the most acorns on this mountain, right?\" One acorn. The kids laugh. \"I got more, didn't I?\" another asks. Two acorns. The kids crowd in, each asking acorn questions. That day Bonui answers about thirty times, without saying a word."]],
       ["friend", 1, ["친구가 아이들을 둥글게 앉히고 귓속말 전달 놀이를 시작한다. 모두 속삭이니까, 아무도 크게 말하지 않는다. 보늬 차례가 온다. 보늬가 망설이다 옆 아이 귀에 손을 모은다. 마지막 아이가 외친다. \"쌍둥이 도토리 이름은 콩이 팥이!\" 맞았다. 보늬가 처음으로 소리 내어 웃는다. 아주 작게.", "Your friend sits the kids in a circle and starts a whisper-down-the-line game. Since everyone whispers, no one talks out loud. Bonui's turn comes. A hesitation, then Bonui cups hands around the next kid's ear. The last kid shouts, \"The twin acorns are named Kongi and Pati!\" Right. For the first time Bonui laughs out loud. Very quietly."]],
       [["아이들에게 \"보늬는 말을 못 하는 병이야\" 하고 설명해 준다", "Explain to the kids, \"Bonui has an illness that means no talking\""], 0, ["아이들이 고개를 끄덕인다. 그날부터 아무도 보늬에게 묻지 않는다. 짝을 지을 때도 보늬는 빼고 센다. '말 못 하는 애'가 이름이 된다. 보늬가 주머니 속 도토리를 꽉 쥔다.", "The kids nod. From that day no one asks Bonui anything. When pairing up, they count Bonui out. \"The kid who can't talk\" becomes a name. Bonui squeezes the acorns in a pocket."]]]],
    [["겨울, 공부방 도토리묵 만드는 날. 보늬가 모은 도토리 가루로 묵을 쑨다. 아빠는 일이 늦어 오지 못했다. 큰 냄비 앞에 보늬와 당신 둘. 주걱을 같이 잡는다. 보늬가 입을 달싹인다. 당신은 냄비만 본다.", "Winter: acorn jelly day at the study room, cooked from flour of Bonui's acorns. Dad is stuck at work and can't come. At the big pot, just Bonui and you, both holding the paddle. Bonui's lips move. You keep your eyes on the pot."],
      [[["보늬 쪽을 보지 않고, 젓는 횟수를 혼잣말처럼 센다. \"하나, 둘...\"", "Without looking at Bonui, count the stirs under your breath: \"One, two...\""], 1, ["\"열, 열하나...\" 당신 목소리 아래로 다른 목소리가 겹친다. \"열둘.\" 당신은 고개를 돌리지 않는다. \"열셋.\" \"열넷.\" 둘이 백까지 센다. 묵이 걸쭉해진다. 보늬가 주걱을 놓고 말한다. 당신 쪽을 보며. \"다 됐다.\" 그날 밤 아빠의 문자. '보늬가 병에 도토리를 한 알 넣었어요. 당신 거래요.'", "\"Ten, eleven...\" Beneath your voice another voice joins in. \"Twelve.\" You don't turn your head. \"Thirteen.\" \"Fourteen.\" Together you count to a hundred. The jelly thickens. Bonui sets down the paddle and says, looking at you, \"It's done.\" That night a text from Dad: \"Bonui put one acorn in the jar. Says it's yours.\""]],
       [["일부러 틀리게 말한다. \"이거 밤묵이지?\"", "Get it wrong on purpose: \"This is chestnut jelly, right?\""], 1, ["보늬가 고개를 젓는다. 두 번. 당신이 또 묻는다. \"그럼 감자묵?\" 고개를 세게 젓는다. 그리고 참지 못하고, 아주 작게. \"...도토리.\" 당신은 놀란 척하지 않는다. \"아, 도토리구나.\" 주걱을 계속 젓는다. 보늬가 다시 말한다. 조금 더 크게. \"상수리.\"", "Bonui shakes their head. Twice. You ask again: \"Potato jelly, then?\" A harder shake. And then, unable to hold it in, very small: \"...Acorn.\" You don't act surprised. \"Oh, acorn.\" You keep stirring. Bonui speaks again, a bit louder. \"Sawtooth oak.\""]],
       [["보늬가 말하자 기뻐서 \"보늬가 말했다!\" 하고 모두를 부른다", "When Bonui speaks, you're thrilled and call everyone over: \"Bonui talked!\""], 0, ["아이들이 우르르 몰려와 박수를 친다. \"또 해 봐! 또!\" 보늬 얼굴이 하얘진다. 주걱이 냄비에 빠진다. 그날 보늬는 다시 한마디도 하지 않는다. 묵은 눌어붙는다.", "The kids rush over clapping. \"Say it again! Again!\" Bonui goes pale. The paddle drops into the pot. Bonui doesn't say another word that day. The jelly scorches."]]]],
    [["여섯 달 뒤. 보늬가 공부방 선생님에게 \"물 마셔도 돼요?\" 하고 묻는다. 선생님이 주방에 들어가 잠깐 운다. 그리고 말한다. \"송촌에 보늬 같은 애들이 또 있어요. 학교에선 말 못 하는 애들. 다들 '조용한 애'로 넘어가요.\"", "Six months later Bonui asks the teacher, \"Can I get some water?\" The teacher steps into the kitchen and cries for a moment, then says, \"There are other kids like Bonui in Songchon. Kids who can't speak at school. They all get filed away as 'the quiet one.'\""],
      [[["공부방에 '말 안 해도 되는 대답판'을 두자고 한다. 도토리 칸 셋: 예, 아니요, 나중에", "Suggest a \"no-words answer board\" for the study room, with three acorn slots: yes, no, later"], 1, ["나무판에 칸 셋. 보늬가 칸마다 도토리 그림을 그린다. '나중에' 칸엔 잠든 도토리. 첫 주, 새로 온 아이가 '나중에' 칸에 도토리를 놓는다. 선생님이 고개를 끄덕이고 다른 아이에게 넘어간다. 그 아이 어깨가 풀린다. 보늬가 그걸 보고 있다.", "A wooden board with three slots. Bonui draws an acorn in each; the \"later\" slot gets a sleeping acorn. In the first week a new kid puts an acorn in \"later.\" The teacher nods and moves on to someone else. That kid's shoulders loosen. Bonui is watching."]],
       [["보늬가 원하면, 보늬 목소리로 '도토리 도감'을 녹음해 새로 오는 아이들에게 들려주자고 한다", "Suggest that, if Bonui wants, Bonui records the acorn field guide for new kids to hear"], 1, ["보늬가 한참 생각한다. 그리고 말한다. \"아빠랑 둘이 있을 때 녹음할래.\" 일주일 뒤, 공부방 스피커에서 목소리가 흘러나온다. \"상수리나무 도토리는 동글동글하고...\" 새로 온 아이가 귀를 기울인다. 보늬가 옆에서 작게 따라 읽는다.", "Bonui thinks a long time, then says, \"I'll record it when it's just me and Dad.\" A week later a voice flows from the study-room speaker. \"Sawtooth oak acorns are round and round...\" A new kid leans in to listen. Beside them, Bonui quietly reads along."]],
       [["보늬가 말하는 영상을 찍어 동네 단톡방에 자랑하자고 한다", "Suggest filming Bonui talking and showing it off in the neighborhood group chat"], 0, ["영상은 하루 만에 백 번 넘게 퍼진다. 다음 날 학교에서 아이들이 보늬를 둘러싼다. \"너 말하는 거 봤어!\" 보늬는 그 주에 공부방에 오지 않는다. 아빠가 영상을 지워 달라고 부탁한다.", "The video spreads a hundred-plus times in a day. The next day at school kids surround Bonui. \"We saw you talking!\" Bonui doesn't come to the study room that week. Dad asks for the video to be taken down."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.acornjar) K.bag.ITEMS.acornjar = { ic: "🌰", n: ["보늬의 도토리 병", "Bonui's acorn jar"], price: 0, buff: 10, d: ["보늬가 말 한 마디마다 도토리를 한 알씩 넣은 병. 맨 위 한 알은 당신 몫이다. 들고 있으면 10분 동안 XP +10%.", "The jar where Bonui put one acorn for every word spoken. The top one is yours. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("aco:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("acornword:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌰 송촌 꿈나무 공부방, 창가 자리의 보늬가 연필을 꼭 쥔다. 일곱 달째 한마디도 하지 않았다.", "🌰 At the Songchon Kkumnamu study room, Bonui grips a pencil at the window seat. Seven months without a word."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "acornword"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("acornjar", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("보늬의 도토리 병", "Bonui's Acorn Jar"));
      if (good) K.life?.add?.("social", 8);
      K.emit("acornWord", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌰", color: "#fcd34d", t: L("보늬의 도토리 병", "Bonui's Acorn Jar"), m: L(`${S.step + 1}/${N}장, 송촌동 꿈나무 공부방과 계족산`, `Chapter ${S.step + 1}/${N}, The Songchon Kkumnamu study room and Gyejoksan`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "acornword"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌰 보늬의 도토리 병", "🌰 Bonui's Acorn Jar"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌 꿈나무 공부방 벽엔 도토리 칸 셋짜리 대답판. 예, 아니요, 나중에.", "The Kkumnamu study room wall in Songchon has a three-slot acorn answer board: yes, no, later."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대덕 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daedeok Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orac:" + S.step + a) - mix("orac:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "acornword-done";
            p.append(el("p", null, res.gift ? L("보늬가 도토리 한 알을 손바닥에 올려 준다. \"이건 당신 거. 이름은 아직 없어.\"", "Bonui sets an acorn on your palm. \"This one's yours. It doesn't have a name yet.\"") : L("보늬 아빠가 말한다. \"말하라고 하지 말고, 옆에 있어 주면 돼요.\"", "Bonui's dad says, \"Don't ask Bonui to talk. Just be there.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.acornWord = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
