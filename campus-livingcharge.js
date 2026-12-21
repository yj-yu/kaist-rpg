/* campus-livingcharge.js: 🪄 거실 충전기. 유성 봉명동 아파트, 열네 살 이현(지어낸 인물)의 하루 화면 시간은 아홉 시간이다. 어젯밤 부모 아윤이 휴대폰을 빼앗았고, 이현은 방문을 잠갔다. 오늘 아침 둘은 한 마디도 안 했다. 아윤이 놀이터 벤치에서 주인공에게 털어놓는다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 유성(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 잠긴 방문, 2장 가족 규칙, 3장 화면 속 그림, 4장 밤 열한 시, 5장 첫 화. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 stylus(터치펜, 버프).
   이벤트 livingCharge {step, good, done, warm}
   API: KRPG.livingCharge = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.livingcharge.v1"  끄기 ?livingcharge=0, 시험 ?livingchargeany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]livingcharge=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.livingcharge.v1", ANY = /[?&]livingchargeany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["봉명동 아파트 놀이터 벤치. 아윤이 이현 휴대폰을 주머니에 넣은 채 앉아 있다. \"아홉 시간이에요. 하루에. 공부는 안 하고. 빼앗았더니 방문을 잠갔어요. 아침에 인사도 안 하고 학교 갔어요. 근데 솔직히, 애가 그 안에서 뭘 하는지도 몰라요.\"", "A playground bench at a Bongmyeong-dong apartment. Ayun sits with Ihyeon's phone in a pocket. \"Nine hours. A day. No studying. I took it away and Ihyeon locked the bedroom door. Went to school this morning without a word. But honestly, I don't even know what Ihyeon does on that thing.\""],
      [[["이현이 오면 휴대폰으로 뭘 하는지부터 물어보자고 한다. 혼내지 말고, 진짜 궁금해서", "Suggest asking Ihyeon, when they get home, what they actually do on the phone. Not scolding, genuinely curious"], 1, ["이현이 경계하며 말한다. \"단톡방이요. 반 애들 다 거기 있어요. 그리고... 그림이요.\" 이현이 그림 앱을 연다. 캐릭터 그림 이백 장. 아윤이 화면을 넘긴다. 한참. \"이거 다 네가 그린 거야?\"", "Ihyeon answers warily. \"The group chat. Everyone in class is on it. And... drawing.\" Ihyeon opens a drawing app. Two hundred character drawings. Ayun scrolls through. For a long time. \"You drew all of these?\""]],
       [["오늘은 휴대폰을 돌려주고, 아윤이 먼저 어제 일을 사과하자고 한다. 규칙 얘기는 화가 식은 뒤에", "Suggest giving the phone back today, with Ayun apologizing first for last night. Talk rules once tempers cool"], 1, ["아윤이 방문 앞에 휴대폰을 놓고 말한다. \"어제 소리 질러서 미안해. 주말에 같이 얘기하자.\" 십 분 뒤 문이 열린다. 이현이 휴대폰을 들고 나온다. \"나도 문 잠근 거 미안.\" 둘 다 어색하게 냉장고를 연다.", "Ayun leaves the phone outside the bedroom door. \"Sorry I yelled last night. Let's talk this weekend.\" Ten minutes later the door opens. Ihyeon comes out, phone in hand. \"Sorry I locked the door.\" They both awkwardly open the fridge."]],
       [["밤에는 공유기를 꺼 버리자고 한다. 그럼 싸울 일도 없다고", "Suggest just switching off the router at night. Then there's nothing to fight about"], 0, ["공유기가 꺼진다. 이현은 데이터로 한다. 데이터가 끊기자 편의점 앞 와이파이에 간다. 밤 열한 시. 아윤이 놀이터까지 찾으러 나간다. 둘 다 소리를 지른다.", "The router goes off. Ihyeon switches to mobile data. When that runs out, Ihyeon goes to the convenience store Wi-Fi. Eleven p.m. Ayun goes all the way to the playground to find them. Both of them yell."]]]],
    [["토요일 저녁, 식탁. 아윤이 '휴대폰 규칙'이라고 적은 종이를 내민다. 이현이 팔짱을 낀다. \"왜 나만 규칙 있어요? 엄마도 밥 먹으면서 쇼핑 앱 보잖아요.\" 아윤이 입을 연다. 다시 다문다.", "Saturday evening at the table. Ayun pushes over a sheet titled 'Phone Rules'. Ihyeon crosses their arms. \"Why am I the only one with rules? Mom, you look at shopping apps while we eat.\" Ayun opens their mouth. Closes it again."],
      [[["가족 모두의 규칙으로 바꾸자고 한다. 이현이 아윤 규칙도 하나 정하게", "Suggest making them rules for the whole family. Let Ihyeon set one rule for Ayun too"], 1, ["종이 제목이 바뀐다. '우리 집 휴대폰 규칙.' 1. 밥 먹을 땐 다 같이 엎어 놓기. 2. 밤 열한 시엔 거실에서 충전. 3. 엄마는 쇼핑 앱 하루 한 번. 아윤이 3번을 보고 웃는다. \"이건 좀 아픈데.\" 이현도 웃는다.", "The title changes: 'Our Family Phone Rules.' 1. Everyone's phone face down during meals. 2. Charge in the living room at eleven p.m. 3. Mom: shopping app once a day. Ayun looks at number 3 and laughs. \"That one stings.\" Ihyeon laughs too."]],
       [["둘 다 화면 시간 기록을 열어 같이 보자고 한다. 누가 무엇에 몇 시간 쓰는지", "Suggest both of them open their screen time stats and look together: who spends how many hours on what"], 1, ["이현: 아홉 시간. 단톡 세 시간, 그림 네 시간, 영상 두 시간. 아윤: 여섯 시간. 쇼핑 두 시간, 영상 세 시간, 업무 한 시간. 아윤이 조용해진다. \"나도 여섯이네.\" 이현이 말한다. \"근데 나 그림 네 시간은 줄이기 싫어요.\" \"그건 나도 안 줄였으면 좋겠다.\"", "Ihyeon: nine hours. Group chat three, drawing four, videos two. Ayun: six hours. Shopping two, videos three, work one. Ayun goes quiet. \"I'm at six too.\" Ihyeon says, \"But I don't want to cut the four hours of drawing.\" \"I don't want you to cut those either.\""]],
       [["이현 몰래 자녀 관리 앱을 깔아서 시간을 막자고 한다", "Suggest secretly installing a parental control app on Ihyeon's phone to block time"], 0, ["사흘 뒤 이현이 앱을 찾아낸다. 지운다. 아윤 휴대폰 비밀번호를 바꿔 버린다. \"엄마도 몰래 했잖아요.\" 일주일 동안 집에서 휴대폰 얘기가 금지어가 된다.", "Three days later Ihyeon finds the app and deletes it. Then changes the passcode on Ayun's phone. \"You did it behind my back too.\" For a week, the word 'phone' is off limits at home."]]]],
    [["이현의 그림 이백 장. 아윤이 매일 밤 몰래 한 장씩 본다. 그런데 이현은 그림을 아무에게도 안 보여 준다. 단톡방에도. \"잘 그리는 애들 너무 많아요. 올리면 비웃을 거예요.\"", "Ihyeon's two hundred drawings. Every night Ayun secretly looks at one. But Ihyeon shows the drawings to no one. Not even in the group chat. \"So many kids draw way better. If I post, they'll laugh.\""],
      [[["유성 도서관 청소년 만화 교실을 같이 찾아보자고 한다. 화면 밖에서 그림 그리는 사람들 만나게", "Suggest looking up the youth comics class at the Yuseong library together, to meet people who draw off-screen"], 1, ["토요일 오후, 도서관 만화 교실. 열두 명. 다들 휴대폰 대신 펜을 들고 있다. 강사가 이현 그림을 본다. \"캐릭터 눈이 살아 있네. 이 애 이야기가 궁금해.\" 이현이 처음으로 그림 이야기를 길게 한다.", "Saturday afternoon, the library comics class. Twelve kids, all holding pens instead of phones. The instructor looks at Ihyeon's drawing. \"This character's eyes are alive. I want to know this kid's story.\" For the first time, Ihyeon talks at length about the drawings."]],
       ["friend", 1, ["친구가 말한다. \"우리 학교 만화 동아리 전시회가 다음 주야. 중학생 칸도 있대. 한 장 내 볼래?\" 이현이 고개를 젓는다. 셋이 이백 장 중에서 고른다. 이현이 마지막에 한 장을 가리킨다. \"이거요. 이건 내가 좋아하는 거.\" 전시 날, 그 그림 앞에 사람들이 멈춘다.", "Your friend says, \"My school's comics club has an exhibit next week. There's a section for middle schoolers. Want to submit one?\" Ihyeon shakes their head. The three of you pick through the two hundred. At the end Ihyeon points to one. \"This one. This is the one I like.\" On exhibit day, people stop in front of it."]],
       [["그림은 공부에 방해되니 대학 가서 하라고 한다. 지금은 성적이 먼저라고", "Say drawing gets in the way of studying, so save it for college. Grades come first now"], 0, ["이현이 그림 앱을 지운다. 대신 화면 시간은 줄지 않는다. 영상만 늘어난다. 밤 한 시, 방 안에서 휴대폰 불빛. 아윤이 묻는다. \"요즘 그림은?\" \"안 해요. 하지 말라며.\"", "Ihyeon deletes the drawing app. Screen time doesn't drop. Videos just go up. One a.m., phone light in the bedroom. Ayun asks, \"How's the drawing these days?\" \"Don't do it. You said not to.\""]]]],
    [["밤 열한 시. 거실 충전 규칙 첫 주. 이현이 휴대폰을 들고 망설인다. \"단톡방에서 밤에 얘기 많이 해요. 나만 빠지면 다음 날 무슨 얘긴지 몰라요.\" 아윤 휴대폰도 아직 손에 있다.", "Eleven p.m. First week of the living room charging rule. Ihyeon hesitates, phone in hand. \"The group chat talks a lot at night. If I'm the only one out, I won't know what everyone's talking about tomorrow.\" Ayun's phone is still in hand too."],
      [[["아윤이 먼저 거실 충전기에 꽂자고 한다. 그리고 이현이 단톡방에 '나 열한 시 이후엔 내일 봐'라고 직접 남기게", "Suggest Ayun plug in at the living room charger first. Then Ihyeon posts in the chat directly: 'after eleven, see you tomorrow'"], 1, ["딸깍, 아윤 휴대폰이 먼저 꽂힌다. 이현이 단톡방에 쓴다. '나 열한 시 이후엔 폰 거실 감. 내일 봐.' 답이 온다. '헐 나도 그거 하고 싶음.' '우리 집도 그거 함ㅋㅋ' 이현이 휴대폰을 옆에 꽂는다. 충전기 두 개가 나란히 빛난다.", "Click: Ayun's phone goes in first. Ihyeon writes in the chat: 'my phone goes to the living room after eleven. see you tmrw.' Replies: 'omg i want to do that too.' 'my family does that lol.' Ihyeon plugs in next to it. Two chargers glow side by side."]],
       [["단톡방 때문이면 열한 시 반까지만 늦추고, 대신 다음 날 아침 십 분 먼저 일어나 읽게 하자고 한다", "Suggest that if it's about the chat, push it to eleven thirty, and Ihyeon gets up ten minutes earlier to catch up in the morning"], 1, ["열한 시 반. 이현이 휴대폰을 꽂는다. 아침 여섯 시 오십 분, 거실에서 단톡방을 읽는다. 아윤이 커피를 내리며 묻는다. \"재밌는 거 있어?\" \"반장이 고양이 주웠대.\" 아침에 처음으로 둘이 웃는다.", "Eleven thirty. Ihyeon plugs in. At six fifty in the morning, reads the chat in the living room. Ayun asks while making coffee, \"Anything fun?\" \"The class president found a cat.\" The first morning laugh they've shared in a while."]],
       [["규칙은 규칙이라고, 열한 시 넘으면 아윤이 방에 들어가 직접 걷어 오자고 한다", "Say rules are rules: after eleven, Ayun goes into the room and takes the phone"], 0, ["열한 시 일 분, 아윤이 방문을 연다. 이현이 휴대폰을 이불 속에 숨긴다. 실랑이. 다음 날 이현 방문에 쪽지가 붙는다. '노크 필수.' 아윤 휴대폰은 여전히 아윤 침대 옆에서 충전 중이다.", "Eleven oh one, Ayun opens the door. Ihyeon hides the phone under the blanket. A struggle. The next day a note appears on Ihyeon's door: 'Knock first.' Ayun's phone is still charging by Ayun's own bed."]]]],
    [["한 달 뒤. 이현의 화면 시간 여섯 시간, 아윤 네 시간. 이현이 저녁 식탁에 태블릿을 놓는다. \"엄마, 이거 봐요. 처음으로 이야기 있는 만화 그렸어요. 첫 화예요.\" 아윤이 주인공을 본다. 뭐라고 말해야 할지.", "A month later. Ihyeon's screen time: six hours. Ayun's: four. Ihyeon puts a tablet on the dinner table. \"Mom, look. I drew a comic with an actual story for the first time. Episode one.\" Ayun looks at the player, unsure what to say."],
      [[["끝까지 다 읽고, 제일 좋았던 장면 하나를 콕 집어 말해 주자고 한다", "Suggest reading it all the way through, then pointing out the one scene Ayun liked most"], 1, ["열두 컷. 아윤이 끝까지 읽는다. 일곱 번째 컷을 가리킨다. \"여기, 주인공이 휴대폰을 거실에 두고 나가는 거. 우리 집이지?\" 이현이 얼굴이 빨개진다. \"티 나요?\" \"엄청.\" 둘이 웃는다.", "Twelve panels. Ayun reads to the end and points at panel seven. \"Here, where the main character leaves their phone in the living room and walks out. That's our house, isn't it?\" Ihyeon turns red. \"Is it that obvious?\" \"Very.\" They both laugh."]],
       [["이현에게 이 만화를 어디에 보여 주고 싶은지 묻고, 원하면 만화 교실 친구들에게 먼저 보여 주자고 한다", "Suggest asking Ihyeon where they'd like to show this comic, and if they want, sharing it first with friends from the comics class"], 1, ["이현이 생각한다. \"만화 교실 애들한테 먼저요. 단톡방은 그다음.\" 토요일, 만화 교실. 첫 화를 돌려 본다. 한 아이가 말한다. \"2화 언제 나와?\" 이현이 휴대폰 메모장에 적는다. '2화: 거실 충전기의 비밀.'", "Ihyeon thinks. \"The comics class kids first. The group chat after.\" Saturday, comics class. They pass episode one around. One kid asks, \"When's episode two?\" Ihyeon types into a phone memo: 'Ep. 2: The Secret of the Living Room Charger.'"]],
       [["잘했다고 하면서, 이제 이런 건 방학 때 하고 성적표부터 보자고 한다", "Say good job, but this kind of thing is for vacation now, so let's see the report card first"], 0, ["이현이 태블릿을 거둔다. \"네.\" 성적표가 식탁에 올라온다. 아윤이 숫자를 읽는다. 이현은 대답만 한다. 그날 밤 이현 휴대폰이 거실 충전기에 꽂히지 않는다.", "Ihyeon pulls the tablet back. \"Okay.\" The report card lands on the table. Ayun reads the numbers. Ihyeon only answers in short words. That night, Ihyeon's phone doesn't make it to the living room charger."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.stylus) K.bag.ITEMS.stylus = { ic: "🪄", n: ["터치펜", "The stylus"], price: 0, buff: 10, d: ["이현이 첫 화를 그린 낡은 터치펜. 끝이 조금 닳았다. 들고 있으면 10분 동안 XP +10%.", "The worn stylus Ihyeon drew episode one with. The tip is a little worn down. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("liv:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("livingcharge:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪄 유성 봉명동 아파트 놀이터 벤치, 아윤이 아이 휴대폰을 주머니에 넣은 채 한숨을 쉬고 있다.", "🪄 On a Bongmyeong-dong apartment playground bench in Yuseong, Ayun sighs with their kid's phone in a pocket."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "livingcharge"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("stylus", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("거실 충전기", "The Living Room Charger"));
      if (good) K.life?.add?.("social", 8);
      K.emit("livingCharge", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪄", color: "#a5f3fc", t: L("거실 충전기", "The Living Room Charger"), m: L(`${S.step + 1}/${N}장, 유성 봉명동 아파트`, `Chapter ${S.step + 1}/${N}, An apartment in Bongmyeong-dong, Yuseong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "livingcharge"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪄 거실 충전기", "🪄 The Living Room Charger"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("유성 도서관 청소년 만화 교실 게시판에 열두 컷 만화 한 편. 제목은 '거실 충전기의 비밀'. 밑에 '2화 곧'.", "A twelve-panel comic on the Yuseong library youth comics board, titled \"The Secret of the Living Room Charger\". Below: \"Episode 2 coming soon.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orli:" + S.step + a) - mix("orli:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "livingcharge-done";
            p.append(el("p", null, res.gift ? L("이현이 낡은 터치펜을 내민다. \"새 거 샀어요. 이걸로 첫 화 그렸어요. 2화엔 당신도 나와요.\"", "Ihyeon holds out a worn stylus. \"Got a new one. I drew episode one with this. You're in episode two.\"") : L("이현이 휴대폰을 거실 충전기에 꽂으며 손을 흔든다. \"열한 시예요. 내일 봐요.\"", "Ihyeon plugs the phone into the living room charger and waves. \"It's eleven. See you tomorrow.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.livingCharge = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
