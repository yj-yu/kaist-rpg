/* campus-twobrush.js: 🪥 두 개의 칫솔. 갈마동에 사는 열 살 새온(모두 지어낸 인물)은 엄마 아빠가 헤어진 뒤 월요일부터 목요일까지는 갈마동 엄마 집, 금요일부터 일요일까지는 유성 아빠 집에서 지낸다. 큰 가방을 메고 버스로 오가다 리코더도 숙제도 늘 반대쪽 집에 두고 온다. 엄마, 아빠, 주인공과 함께 두 집이 둘 다 '내 집'이 되는 시내 이야기 다섯 장.
   - 버스로 월평 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 금요일 정류장의 큰 가방, 2장 손님 같은 방, 3장 운동회 자리, 4장 혼자 타는 버스, 5장 우리 가족 발표. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 bagcard(새온의 두 집 가방 목록, 버프).
   이벤트 twoBrush {step, good, done, warm}
   API: KRPG.twoBrush = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.twobrush.v1"  끄기 ?twobrush=0, 시험 ?twobrushany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]twobrush=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.twobrush.v1", ANY = /[?&]twobrushany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["금요일 오후, 갈마동 버스 정류장. 몸보다 큰 가방을 멘 아이가 가방을 뒤지다 주저앉는다. 새온이다. \"리코더... 월요일에 수행 평가인데, 아빠 집에 가면 없어.\" 새온이 운다. 아빠 집 가는 버스가 두 정거장 앞이라고 안내판에 뜬다.", "Friday afternoon at a Galma-dong bus stop. A kid with a backpack bigger than they are digs through it, then sinks to the ground: Saeon. \"My recorder... there's a test on Monday, and it won't be at Dad's.\" Saeon starts crying. The board says the bus to Dad's is two stops away."],
      [[["엄마에게 전화해 리코더를 정류장까지 가져다줄 수 있는지 새온이 직접 묻게 한다", "Have Saeon call Mom and ask if the recorder can be brought to the stop"], 1, ["새온이 훌쩍이며 전화한다. \"엄마, 리코더.\" 오 분 뒤 엄마가 슬리퍼 바람에 뛰어온다. 리코더를 건네고 새온 머리를 쓰다듬는다. \"아빠한테 잘 다녀와.\" 버스가 온다. 새온이 창밖으로 엄마에게 손을 흔든다. 엄마가 버스가 안 보일 때까지 서 있다.", "Sniffling, Saeon calls. \"Mom, my recorder.\" Five minutes later Mom comes running in slippers, hands over the recorder and strokes Saeon's hair. \"Have a good time at Dad's.\" The bus arrives. Saeon waves to Mom from the window. Mom stays until the bus is out of sight."]],
       [["버스를 기다리며 새온과 '금요일 가방 목록'을 휴대폰 메모로 같이 만든다", "While waiting, make a \"Friday bag list\" with Saeon on a phone memo"], 1, ["'리코더, 수학 익힘책, 안경 닦이, 곰 인형 몽실이.' 새온이 손가락으로 하나씩 짚는다. 몽실이에서 웃는다. \"몽실이는 맨날 까먹어.\" 목록을 엄마와 아빠에게 같이 보낸다. 다음 금요일, 엄마가 문 앞에 목록을 붙여 둔다. 아빠도 일요일 저녁에 똑같이 한다.", "\"Recorder, math workbook, glasses cloth, Mongsil the teddy bear.\" Saeon touches each one with a finger and laughs at Mongsil. \"I always forget Mongsil.\" You send the list to both Mom and Dad. The next Friday Mom tapes it by the door. Dad does the same on Sunday evening."]],
       [["엄마 아빠가 좀 챙겨 주지, 하고 혀를 찬다", "Click your tongue: Mom and Dad should be keeping track of this"], 0, ["새온이 울음을 뚝 멈춘다. 눈이 동그래진다. \"엄마 아빠 잘못 아니야. 내가 까먹은 거야.\" 새온이 가방을 메고 일어난다. 버스에 오르면서 당신을 돌아보지 않는다.", "Saeon stops crying at once, eyes wide. \"It's not Mom and Dad's fault. I forgot.\" Saeon shoulders the bag and stands. Boarding the bus, Saeon doesn't look back at you."]]]],
    [["한 달 뒤, 새온이 버스에서 당신을 보고 옆자리에 앉는다. \"아빠 집은 좋은데, 손님 같아. 내 물건이 하나도 없어. 칫솔도 아빠가 새로 사 준 거라 이상해.\" 새온이 가방 끈을 꼰다.", "A month later Saeon spots you on the bus and sits beside you. \"Dad's place is nice, but I feel like a guest. None of my stuff is there. Even the toothbrush Dad bought me feels weird.\" Saeon twists the bag strap."],
      [[["아빠 집 방 한쪽을 새온 물건으로 직접 꾸며 보자고 아빠에게 말해 보자고 한다", "Suggest asking Dad if Saeon can decorate a corner of the room at Dad's with their own things"], 1, ["아빠가 바로 답한다. '벽 하나 통째로 새온이 거.' 주말에 새온이 그림 다섯 장, 별 스티커, 엄마 집에서 쓰던 것과 같은 색 칫솔을 들고 간다. 일요일 밤 아빠가 사진을 보낸다. 벽 가득한 별. 그 밑에 칫솔 두 개가 나란히 꽂혀 있다. 아빠 거 하나, 새온 거 하나.", "Dad answers right away: \"A whole wall, all Saeon's.\" That weekend Saeon brings five drawings, star stickers and a toothbrush the same color as the one at Mom's. On Sunday night Dad sends a photo: a wall full of stars, and below it two toothbrushes side by side, one Dad's, one Saeon's."]],
       [["두 집에 같은 잠자리 그림책을 한 권씩 두고, 읽은 쪽을 사진으로 주고받자고 한다", "Suggest keeping a copy of the same bedtime picture book at both homes, and texting each other a photo of the page you stopped on"], 1, ["목요일 밤 엄마 집, 37쪽에서 멈춘다. 사진 찰칵. 금요일 밤 아빠가 38쪽부터 읽는다. 이야기가 두 집을 건너 이어진다. 새온이 말한다. \"책갈피가 버스를 타.\" 일요일 밤, 아빠가 마지막 쪽을 읽고 엄마에게 사진을 보낸다. '다 읽었어요.' 엄마 답장. '고마워요.'", "Thursday night at Mom's, the reading stops on page 37. Snap. Friday night Dad picks up at page 38. The story crosses between the two homes. Saeon says, \"The bookmark rides the bus.\" On Sunday night Dad reads the last page and sends Mom the photo: \"Finished.\" Mom replies, \"Thank you.\""]],
       [["둘 중 어느 집이 더 좋은지 솔직하게 말해 보라고 한다", "Ask Saeon to be honest about which home they like better"], 0, ["새온이 입을 꾹 다문다. 창밖만 본다. 한참 뒤 작게 말한다. \"그런 거 묻는 거 제일 싫어.\" 새온이 다음 정류장에서 내린다. 아빠 집은 두 정거장 더 가야 하는데.", "Saeon's lips press shut. Eyes on the window. After a long while, quietly: \"I hate it most when people ask that.\" Saeon gets off at the next stop, two stops short of Dad's."]]]],
    [["가을 운동회가 다가온다. 엄마도 아빠도 온다고 했다. 새온이 정류장 벤치에서 발을 흔든다. \"둘이 만나면 또 싸울까 봐. 아니면 둘 다 나만 쳐다볼까 봐. 아니면 한 명만 쳐다보면 다른 한 명이 서운할까 봐.\"", "The autumn sports day is coming. Mom and Dad both said they'd come. On the bus-stop bench Saeon swings their feet. \"What if they fight again? Or both just stare at me? Or if I look at one, the other gets sad?\""],
      [[["새온이 운동회 날 계획을 직접 짜게 한다. 누가 어디 앉고, 언제 같이 응원할지", "Let Saeon plan sports day: who sits where, and when they cheer together"], 1, ["새온이 공책에 그린다. '엄마 왼쪽 천막, 아빠 오른쪽 천막. 박 터뜨리기는 엄마 보기, 줄다리기는 아빠 보기. 이어달리기는 둘 다.' 엄마 아빠에게 사진으로 보낸다. 둘 다 '알겠어'. 운동회 날 이어달리기, 새온이 바통을 받는다. 왼쪽 천막에서 한 목소리, 오른쪽 천막에서 한 목소리. \"새온아!\" 새온이 1등으로 들어온다.", "Saeon draws it in a notebook: \"Mom, left tent. Dad, right tent. Watch Mom for the ball-burst game, Dad for tug-of-war. Both for the relay.\" Saeon sends a photo to Mom and Dad. Both reply \"OK.\" On sports day Saeon takes the baton in the relay. One voice from the left tent, one from the right: \"Saeon!\" Saeon crosses the line first."]],
       ["friend", 1, ["친구가 응원 현수막 천을 두 장 가져온다. \"한 장은 엄마가, 한 장은 아빠가 각자 쓰는 거야. 운동회 날 새온이 두 장을 같이 들면 돼.\" 엄마는 '달려라 새온', 아빠는 '넘어져도 괜찮아'. 운동회 날 새온이 두 장을 이어 붙여 흔든다. 엄마 아빠가 멀리서 각자 웃는다.", "Your friend brings two pieces of banner cloth. \"Mom writes on one, Dad on the other, separately. On sports day Saeon holds them up together.\" Mom writes \"Run, Saeon!\"; Dad writes \"It's OK to fall.\" On the day, Saeon tapes the two together and waves them. Mom and Dad, apart, each smile."]],
       [["엄마 아빠에게 운동회 날만이라도 사이좋게 있어 달라고 부탁하자고 한다", "Suggest asking Mom and Dad to please get along, at least for sports day"], 0, ["엄마 아빠가 둘 다 어색하게 '그래'라고 답한다. 운동회 날 둘이 억지로 한 천막에 앉는다. 말이 없다. 새온은 경기 내내 천막만 본다. 줄다리기에서 손을 놓친다.", "Mom and Dad both reply an awkward \"Sure.\" On sports day they force themselves into one tent and sit in silence. Saeon watches the tent the whole time instead of the games, and loses their grip in the tug-of-war."]]]],
    [["겨울. 새온이 선언한다. \"이제 혼자 버스 탈래. 갈마에서 유성까지. 한 번 갈아타.\" 엄마는 걱정하고, 아빠는 망설인다. 새온 손에 교통카드가 꽉 쥐어져 있다.", "Winter. Saeon announces, \"I'm going to ride the bus alone now. Galma to Yuseong. One transfer.\" Mom worries; Dad hesitates. Saeon's hand grips a transit card tight."],
      [[["토요일에 셋이 같은 노선을 미리 타 보고, 갈아타는 정류장에서 '도착 문자' 연습을 하자고 한다", "Suggest riding the route together on Saturday first and practicing an \"arrived\" text at the transfer stop"], 1, ["갈마 정류장 출발, 문자. '탔어.' 환승 정류장, 문자. '갈아탐.' 유성 정류장, 문자. '도착.' 엄마와 아빠 단톡방에 셋이 같이 들어가 있다. 한 주 뒤 새온이 혼자 탄다. 문자 세 개. 두 사람이 똑같이 엄지를 보낸다. 같은 단톡방에서.", "Departing Galma stop, text: \"On.\" At the transfer stop: \"Switched.\" At the Yuseong stop: \"Here.\" The three of them, Mom, Dad and Saeon, share one group chat. A week later Saeon rides alone. Three texts. Both parents send the same thumbs-up, in the same chat."]],
       [["환승 정류장 앞 분식집 사장님에게 새온이 인사해 두게 하고, 무슨 일 있으면 들어갈 '중간 쉼터'로 정한다", "Have Saeon introduce themselves to the snack shop owner by the transfer stop, a \"halfway shelter\" to duck into if anything happens"], 1, ["분식집 사장님이 새온 키를 가늠한다. \"금요일마다 지나가면 여기 들러서 손 한 번 흔들어.\" 새온이 금요일마다 손을 흔든다. 사장님이 엄마 아빠 둘 다에게 같은 말을 문자로 보낸다. '오늘도 씩씩하게 지나갔어요.' 어느 눈 오는 금요일, 버스가 늦자 새온이 분식집에 들어가 떡꼬치 하나를 먹으며 기다린다.", "The snack shop owner sizes Saeon up. \"Every Friday when you pass, stop in and wave.\" Saeon waves every Friday, and the owner texts both Mom and Dad the same message: \"Breezed past again today.\" One snowy Friday the bus runs late, and Saeon waits inside, eating a rice-cake skewer."]],
       [["아직 열 살이니 몇 년은 엄마 아빠가 차로 데려다주는 게 낫겠다고 한다", "Say ten is too young; Mom and Dad should drive Saeon for a few more years"], 0, ["엄마 아빠가 안심하고 고개를 끄덕인다. 새온은 교통카드를 서랍에 넣는다. 금요일마다 엄마 차에서 아빠 차로 옮겨 탄다. 주차장에서 엄마 아빠가 눈을 피한다. 새온은 그 일 분이 일주일 중 제일 싫다.", "Relieved, Mom and Dad nod. Saeon puts the transit card in a drawer. Every Friday, Saeon switches from Mom's car to Dad's in a parking lot where Mom and Dad avoid each other's eyes. That one minute is the worst of Saeon's week."]]]],
    [["봄, 학교 발표 숙제. '우리 가족을 소개해요.' 반 아이들은 집 한 채를 그린다. 새온은 종이를 두 장 꺼낸다. 담임 선생님이 새온 엄마에게 전화한다. \"새온이가 발표를 걱정해요. 빼 줄까요?\"", "Spring, a school presentation assignment: \"Introduce your family.\" The other kids draw one house. Saeon takes out two sheets of paper. The homeroom teacher calls Mom. \"Saeon's worried about the presentation. Should we skip their turn?\""],
      [[["빼 주는 대신, 새온이 하고 싶은 대로 발표하게 두자고 엄마에게 말한다", "Suggest to Mom that instead of skipping, Saeon present however they want"], 1, ["새온이 종이 두 장을 테이프로 이어 붙인다. 왼쪽 갈마 집, 오른쪽 유성 집. 가운데를 버스 노선이 잇는다. \"저는 집이 두 개예요. 칫솔도 두 개예요. 이 버스가 제 복도예요.\" 반이 조용하다. 뒷자리 아이가 손을 든다. \"나도 집 두 개야.\" 또 하나. \"나는 할머니 집이랑.\"", "Saeon tapes the two sheets together: the Galma home on the left, the Yuseong home on the right, a bus line joining them in the middle. \"I have two homes. Two toothbrushes too. This bus is my hallway.\" The class goes quiet. A kid in the back raises a hand. \"I have two homes too.\" Another: \"Mine's with my grandma.\""]],
       [["새온의 '두 집 가방 목록'을 학교 상담실에 두어, 다른 아이들도 쓸 수 있게 하자고 한다", "Suggest leaving Saeon's \"two-home bag list\" in the school counseling office for other kids to use"], 1, ["새온이 목록을 깨끗이 다시 쓴다. 맨 밑에 한 줄을 보탠다. '까먹어도 괜찮음. 엄마 아빠한테 전화하면 됨.' 상담 선생님이 스무 장 복사한다. 한 달 뒤, 복사본이 다섯 장밖에 안 남는다. 상담 선생님이 새온에게 말한다. \"네 목록이 제일 인기 많아.\"", "Saeon writes the list out neatly again and adds a line at the bottom: \"Forgetting is OK. Just call Mom or Dad.\" The counselor makes twenty copies. A month later only five are left. The counselor tells Saeon, \"Your list is the most popular thing here.\""]],
       [["선생님 말대로 이번엔 발표를 빼 주자고 한다", "Agree with the teacher: skip the presentation this time"], 0, ["새온 차례에 선생님이 다음 아이 이름을 부른다. 아이들이 새온을 쳐다본다. 새온이 종이 두 장을 가방에 넣는다. 그 종이는 엄마 집으로도 아빠 집으로도 가지 않는다. 가방 맨 밑에서 구겨진다.", "When Saeon's turn comes the teacher calls the next name. The kids all look at Saeon. Saeon puts the two sheets in the bag, and they never make it to either home. They crumple at the bottom of the bag."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.bagcard) K.bag.ITEMS.bagcard = { ic: "🪥", n: ["새온의 두 집 가방 목록", "Saeon's two-home bag list"], price: 0, buff: 10, d: ["'리코더, 익힘책, 안경 닦이, 곰 인형.' 맨 밑에 '까먹어도 괜찮음'. 들고 있으면 10분 동안 XP +10%.", "\"Recorder, workbook, glasses cloth, teddy bear.\" At the bottom: \"Forgetting is OK.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("two:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("twobrush:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪥 금요일 갈마동 정류장, 몸보다 큰 가방을 멘 새온이 주저앉는다. \"리코더 두고 왔어.\"", "🪥 Friday at a Galma-dong bus stop, Saeon, under a backpack bigger than they are, sinks to the ground. \"I forgot my recorder.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "twobrush"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("bagcard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("두 개의 칫솔", "Two Toothbrushes"));
      if (good) K.life?.add?.("social", 8);
      K.emit("twoBrush", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪥", color: "#a7f3d0", t: L("두 개의 칫솔", "Two Toothbrushes"), m: L(`${S.step + 1}/${N}장, 갈마동 정류장과 유성 가는 버스`, `Chapter ${S.step + 1}/${N}, A Galma-dong bus stop and the bus to Yuseong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "twobrush"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪥 두 개의 칫솔", "🪥 Two Toothbrushes"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마 초등학교 상담실엔 '두 집 가방 목록' 복사본이 늘 쌓여 있다. 금방 줄어든다.", "The Galma elementary counseling office always keeps a stack of \"two-home bag list\" copies. They go fast."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("ortw:" + S.step + a) - mix("ortw:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "twobrush-done";
            p.append(el("p", null, res.gift ? L("새온이 목록 한 장을 내민다. \"당신도 집이 두 개잖아. 기숙사랑 진짜 집.\"", "Saeon hands you a copy of the list. \"You have two homes too. The dorm and your real one.\"") : L("새온 엄마가 말한다. \"대신 정해 주지 말고, 새온이가 고르게 해 주면 돼요.\"", "Saeon's mom says, \"Don't decide for Saeon. Just let Saeon choose.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.twoBrush = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
