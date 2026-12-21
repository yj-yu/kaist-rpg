/* campus-hundreddays.js: 🚭 백일. 송촌 법동 아파트, 예순넷 택시 기사 병철 할아버지(지어낸 인물)는 마흔다섯 해째 담배를 피운다. 지난주 첫 손주 해솜이 태어났다. 사진 속 해솜을 안고 싶은데, 손에서 담배 냄새가 난다. 해솜 백일까지 석 달. 베란다 창틀엔 아래층이 붙인 쪽지가 또 있다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 베란다, 2장 사흘째, 3장 택시 대기줄, 4장 한 개비, 5장 백일. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 mintcase(박하사탕 통, 버프).
   이벤트 hundredDays {step, good, done, warm}
   API: KRPG.hundredDays = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.hundreddays.v1"  끄기 ?hundreddays=0, 시험 ?hundreddaysany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]hundreddays=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.hundreddays.v1", ANY = /[?&]hundreddaysany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["밤 열 시, 송촌 법동 아파트 베란다. 병철 할아버지가 담배에 불을 붙이려다 멈춘다. 휴대폰 화면에 해솜 사진. 창틀엔 아래층 쪽지. '담배 연기가 저희 집 아기 방으로 들어옵니다.' 할아버지가 웃는다. 쓸쓸하게. \"우리 집에도 아기가 생겼는데. 마흔다섯 해를 어떻게 끊나.\"", "Ten p.m., the balcony of a Beop-dong apartment in Songchon. Grandpa Byeongcheol is about to light a cigarette, then stops. On the phone screen: a photo of Haesom. On the window frame, a note from downstairs: 'Cigarette smoke is coming into our baby's room.' The grandpa smiles. Sadly. \"Now there's a baby in our family too. How do you quit after forty-five years?\""],
      [[["보건소 금연 클리닉을 같이 알아보자고 한다. 혼자 의지로만 하지 말고", "Suggest looking into the public health center's smoking cessation clinic together. Not willpower alone"], 1, ["보건소 상담사가 숫자를 잰다. 일산화탄소 수치가 빨갛다. \"마흔다섯 해면 몸이 기억해요. 그러니까 혼자 참지 말고 저희랑 같이 가요. 매주 오세요.\" 병철 할아버지가 수첩을 받는다. 첫 장에 적는다. '해솜 백일까지.'", "The health center counselor takes a reading. The carbon monoxide level is in the red. \"Forty-five years, your body remembers. So don't tough it out alone. Come with us. Every week.\" Grandpa Byeongcheol takes a notebook and writes on page one: 'Until Haesom's hundredth day.'"]],
       [["언제 담배가 당기는지 사흘 동안 적어 보자고 한다. 끊기 전에 먼저 알기", "Suggest writing down for three days when the cravings hit. Know them before quitting"], 1, ["수첩. '아침 커피 뒤. 손님 내리고. 신호 오래 걸릴 때. 밥 먹고. 밤 열 시 베란다.' 할아버지가 웃는다. \"하루가 다 담배네. 담배 사이에 일을 했구먼.\" 그래도 이제 어디서 싸워야 할지 안다.", "The notebook: 'After morning coffee. After a passenger gets out. Long red lights. After meals. Ten p.m. on the balcony.' The grandpa laughs. \"My whole day is cigarettes. I worked in between smokes.\" But now there's a map of where the fight is."]],
       [["내일부터 딱 끊는다고 가족 단톡방에 선언하자고 한다. 그래야 물러설 데가 없다고", "Suggest announcing in the family group chat that you're quitting cold tomorrow. No backing out after that"], 0, ["단톡방에 박수 이모티콘이 쏟아진다. 다음 날 오후, 택시 안. 손이 떨린다. 저녁에 편의점에 들른다. 단톡방엔 아무 말도 안 한다. 그 뒤로 단톡방 확인을 미룬다.", "Applause emojis flood the chat. Next afternoon in the taxi, hands shaking. In the evening, a stop at the convenience store. Nothing posted in the chat. After that, the grandpa keeps putting off checking it."]]]],
    [["금연 사흘째. 병철 할아버지가 아침부터 짜증이다. 할머니가 국을 내오자 \"짜!\" 하고 숟가락을 놓는다. 할머니가 주인공에게 눈짓한다. 할아버지가 머리를 감싼다. \"나 왜 이러냐. 입이 심심하고 손이 심심하고 다 화가 나.\"", "Day three without smoking. Grandpa Byeongcheol is irritable from the morning. When the grandma serves soup, the grandpa snaps \"Too salty!\" and drops the spoon. The grandma signals the player with a look. The grandpa clutches their head. \"What's wrong with me? Mouth's bored, hands are bored, everything makes me mad.\""],
      [[["담배 생각날 때 대신 할 일을 정하자고 한다. 찬물 한 잔, 박하사탕, 아파트 한 바퀴", "Suggest picking substitutes for when cravings hit: a glass of cold water, a mint candy, a lap around the complex"], 1, ["택시 컵홀더에 찬물, 조수석에 박하사탕 통. 신호 길 때 사탕 하나. 손님 내리면 물 한 모금. 밤 열 시, 베란다 대신 아파트 한 바퀴. 할아버지가 말한다. \"사탕을 하루에 스무 개 먹어. 이가 걱정이다.\"", "Cold water in the taxi's cup holder, a tin of mint candies on the passenger seat. Long light: one candy. Passenger out: a sip of water. Ten p.m.: a lap of the complex instead of the balcony. The grandpa says, \"I eat twenty candies a day now. Worried about my teeth.\""]],
       [["할머니에게 짜증이 금단 증상이라는 걸 미리 말하고, 할아버지가 직접 사과하자고 한다", "Suggest telling the grandma ahead of time that the irritability is withdrawal, and having the grandpa apologize directly"], 1, ["할아버지가 숟가락을 다시 든다. \"국 안 짜. 내가 짠 거야. 담배 때문에 그래. 미안해.\" 할머니가 웃는다. \"짜증 낼 때마다 오백 원씩 저금통에 넣어요. 해솜이 백일 선물로.\" 저금통이 무거워진다.", "The grandpa picks the spoon back up. \"Soup's not salty. I'm the salty one. It's the cigarettes. Sorry.\" The grandma laughs. \"Every time you snap, put 500 won in the piggy bank. For Haesom's hundredth day present.\" The piggy bank gets heavy."]],
       [["하루에 한 개비만 피우면서 천천히 줄이자고 한다. 갑자기 끊으면 몸 상한다고", "Suggest smoking just one a day and tapering slowly. Quitting suddenly is bad for the body"], 0, ["한 개비. 저녁에. 그 한 개비를 기다리느라 하루 종일 시계를 본다. 일주일 뒤 한 개비가 두 개비가 된다. 수첩에 적힌 '백일까지'가 흐려진다.", "One cigarette, in the evening. The grandpa watches the clock all day waiting for it. A week later, one becomes two. 'Until the hundredth day' fades in the notebook."]]]],
    [["대전역 택시 대기줄. 기사들이 차 밖에 모여 담배를 피운다. 삼십 년 동료 기사가 담뱃갑을 내민다. \"병철이, 하나 펴. 손주 봐도 우리 낙은 이거 하나야.\" 할아버지가 주머니 속 사탕 통을 쥔다.", "The taxi stand at Daejeon Station. Drivers gather outside their cars to smoke. A colleague of thirty years holds out a pack. \"Byeongcheol, have one. Grandkid or not, this is our one pleasure.\" The grandpa grips the candy tin in a pocket."],
      [[["대기 시간에 서 있는 자리를 바꾸자고 한다. 흡연 무리 대신 역 광장 벤치나 차 안에서 라디오", "Suggest changing where to wait: the station plaza bench or the radio in the car instead of the smoking circle"], 1, ["할아버지가 차 안으로 들어간다. 라디오를 켠다. 트로트. 따라 부른다. 대기 순번이 온다. 손님이 탄다. \"기사님 차에서 담배 냄새가 안 나네요.\" 할아버지가 백미러로 웃는다. \"열흘째요.\"", "The grandpa gets back in the car. Radio on. Trot music. Sings along. The queue moves; a passenger gets in. \"No cigarette smell in your taxi.\" The grandpa smiles in the rearview mirror. \"Ten days now.\""]],
       ["friend", 1, ["친구가 말한다. \"우리 학교 보건 동아리가 다음 주에 역 광장에서 기사님들 대상 금연 상담 부스 해. 일산화탄소 측정도.\" 다음 주, 부스 앞에 병철 할아버지가 동료 셋을 끌고 온다. 그 동료가 수치를 보고 휘파람을 분다. \"이거 빨간 게 나야?\" 그 동료가 수첩을 받아 간다.", "Your friend says, \"My school's health club is running a quit-smoking booth for taxi drivers at the station plaza next week. With carbon monoxide testing.\" The next week, Grandpa Byeongcheol drags three colleagues to the booth. The longtime colleague sees their reading and whistles. \"That red one is me?\" And walks off with a notebook too."]],
       [["딱 한 개비는 괜찮다고, 동료 체면도 있으니 받으라고 한다", "Say just one is fine, and take it to save face with colleagues"], 0, ["한 개비. 그 연기가 열흘을 지운다. 그날 밤, 할아버지가 베란다에 다시 선다. 해솜 사진을 끄고 라이터를 켠다. 아래층 쪽지가 하나 더 붙어 있다.", "One cigarette. That smoke erases ten days. That night the grandpa stands on the balcony again. Turns off Haesom's photo and flicks the lighter. Another note from downstairs is on the frame."]]]],
    [["금연 오십 일째 밤. 병철 할아버지가 주인공에게 전화한다. 목소리가 낮다. \"피웠어. 하나. 오늘 손님이랑 시비가 붙어서. 손이 먼저 갔어. 오십 일이 다 날아갔어. 이제 그만둘란다.\"", "Night of day fifty smoke-free. Grandpa Byeongcheol calls the player, voice low. \"I smoked. One. Got into it with a passenger today. My hand moved before I could think. Fifty days, gone. I'm giving up.\""],
      [[["한 개비는 실패가 아니라 미끄러진 거라고, 내일 아침 보건소에 바로 말하고 다시 시작하자고 한다", "Suggest that one cigarette is a slip, not a failure. Tell the health center first thing tomorrow and start again"], 1, ["보건소 상담사가 고개를 끄덕인다. \"오십 일 중에 하나예요. 마흔아홉 날을 해 낸 거예요. 다들 한 번은 미끄러져요.\" 수첩에 적는다. '50일째 한 개비. 51일째 다시.' 할아버지가 말한다. \"다시가 이렇게 쉬운 말이었나.\"", "The counselor nods. \"One out of fifty. You did forty-nine days. Almost everyone slips once.\" In the notebook: 'Day 50, one cigarette. Day 51, again.' The grandpa says, \"Was 'again' always such an easy word?\""]],
       [["무엇 때문에 손이 갔는지 수첩에 적고, 그 상황에 맞는 대신할 일을 하나 더 만들자고 한다", "Suggest noting in the notebook what made the hand move, and adding one more substitute for that situation"], 1, ["수첩. '화날 때. 손님 시비.' 그 밑에 새 줄. '화나면: 차 세우고 창문 열고 열까지 세기. 그리고 해솜 사진.' 일주일 뒤 또 시비가 붙는다. 할아버지가 차를 세운다. 열까지 센다. 사진을 본다. 사탕을 문다.", "In the notebook: 'When angry. Passenger argument.' A new line beneath: 'When angry: pull over, open the window, count to ten. Then Haesom's photo.' A week later, another argument. The grandpa pulls over. Counts to ten. Looks at the photo. Bites down on a candy."]],
       [["어차피 깼으니 이번 주는 그냥 피우고, 다음 달에 새로 시작하자고 한다", "Say it's already broken, so smoke this week and start fresh next month"], 0, ["이번 주가 다음 주가 된다. 다음 달이 온다. 할아버지는 새로 시작하지 않는다. 보건소 문자가 온다. '이번 주 상담 오시나요?' 할아버지가 문자를 지운다.", "This week becomes next week. Next month arrives. The grandpa doesn't start again. A text from the health center: 'Coming in for counseling this week?' The grandpa deletes it."]]]],
    [["해솜 백일. 법동 아파트 거실에 백설기와 수수팥떡. 병철 할아버지가 손을 세 번 씻었다. 할머니가 해솜을 안겨 준다. 할아버지가 얼어붙는다. 작다. 가볍다. 할아버지가 주인공을 본다.", "Haesom's hundredth day. Steamed rice cakes and sorghum cakes in the Beop-dong living room. Grandpa Byeongcheol has washed their hands three times. The grandma passes Haesom over. The grandpa freezes. So small. So light. The grandpa looks at the player."],
      [[["할아버지가 해솜에게 백 일 동안 무엇을 했는지 직접 말해 주게 하자고 한다. 수첩 첫 장부터", "Suggest the grandpa tell Haesom directly what they did for a hundred days, starting from page one of the notebook"], 1, ["할아버지가 속삭인다. \"해솜아, 할아버지가 백 일 동안 사탕 천구백 개 먹었다. 한 번 미끄러졌다. 그래도 너 안으려고 다시 했다.\" 해솜이 할아버지 손가락을 쥔다. 담배 냄새가 안 나는 손가락. 할아버지가 운다. 할머니도.", "The grandpa whispers, \"Haesom, Grandpa ate one thousand nine hundred candies in a hundred days. Slipped once. Started again anyway, so I could hold you.\" Haesom grips the grandpa's finger. A finger that doesn't smell of smoke. The grandpa cries. The grandma too."]],
       [["짜증 저금통을 깨서 해솜 백일 선물을 사고, 아래층에 백설기를 한 접시 가져다주자고 한다", "Suggest breaking open the irritability piggy bank for Haesom's gift, and taking a plate of rice cake downstairs"], 1, ["저금통에서 사만 삼천오백 원. 할머니가 웃는다. \"여든일곱 번 짜증 냈네.\" 아래층 문이 열린다. 아기를 안은 이웃이 백설기를 받는다. \"요즘 연기가 안 올라와서 이상했어요.\" \"이제 안 올라가요. 백 일째예요.\"", "43,500 won from the piggy bank. The grandma laughs. \"You snapped eighty-seven times.\" The downstairs door opens. A neighbor holding a baby takes the rice cake. \"Lately no smoke's been coming up. We wondered.\" \"It won't anymore. Day one hundred.\""]],
       [["백 일 버텼으니 오늘 하루는 축하로 한 대 피워도 된다고 한다", "Say a hundred days deserves a celebratory smoke, just for today"], 0, ["백일 잔치가 끝나고 할아버지가 베란다에 선다. 불을 붙인다. 맛이 이상하다. 쓰다. 그런데 손이 다음 날도 기억한다. 해솜 이백 일, 할아버지는 다시 수첩 첫 장을 편다.", "After the party the grandpa stands on the balcony and lights up. It tastes strange. Bitter. But the hand remembers the next day too. On Haesom's two hundredth day, the grandpa opens the notebook to page one again."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.mintcase) K.bag.ITEMS.mintcase = { ic: "🚭", n: ["박하사탕 통", "The mint tin"], price: 0, buff: 10, d: ["병철 할아버지 택시 조수석에 있던 박하사탕 통. 백 일 동안 천구백 개가 나왔다. 들고 있으면 10분 동안 XP +10%.", "The mint candy tin from the passenger seat of Grandpa Byeongcheol's taxi. Nineteen hundred came out of it in a hundred days. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("hun:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("hundreddays:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🚭 밤 열 시, 송촌 법동 아파트 베란다. 병철 할아버지가 담배를 든 채 휴대폰 속 손주 사진만 보고 있다.", "🚭 Ten p.m., a Beop-dong apartment balcony in Songchon. Grandpa Byeongcheol holds a cigarette, staring only at a grandchild's photo on the phone."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "hundreddays"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("mintcase", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("백일", "The Hundredth Day"));
      if (good) K.life?.add?.("social", 8);
      K.emit("hundredDays", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🚭", color: "#bbf7d0", t: L("백일", "The Hundredth Day"), m: L(`${S.step + 1}/${N}장, 송촌 법동 아파트 베란다`, `Chapter ${S.step + 1}/${N}, An apartment balcony in Beop-dong, Songchon`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "hundreddays"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🚭 백일", "🚭 The Hundredth Day"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌 법동 아파트 베란다 창틀에 아래층 쪽지 대신 새 쪽지. '백설기 잘 먹었습니다. 요즘 공기가 좋아요.'", "On the Beop-dong balcony window frame, a new note instead of the old ones from downstairs: \"Thank you for the rice cake. The air's been great lately.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orhu:" + S.step + a) - mix("orhu:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "hundreddays-done";
            p.append(el("p", null, res.gift ? L("병철 할아버지가 박하사탕 통을 건넨다. \"이제 하루 다섯 개면 돼. 남은 건 자네가 먹어.\"", "Grandpa Byeongcheol hands over the mint tin. \"Five a day is enough now. You finish the rest.\"") : L("병철 할아버지가 택시 창문을 내리고 손을 흔든다. \"차에서 냄새 안 나지? 해솜이 덕이고 자네 덕이다.\"", "Grandpa Byeongcheol rolls down the taxi window and waves. \"No smell in the car, right? Thanks to Haesom, and thanks to you.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.hundredDays = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
