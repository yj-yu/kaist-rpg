/* campus-commacafe.js: ⛅ 쉼표 카페. 노은동 정신건강복지센터 1층에 작은 카페가 문을 열었다. 바리스타는 열아홉에 조현병 진단을 받고 십 년 넘게 치료해 온 서른두 살 재온(모두 지어낸 인물). 약을 꾸준히 먹고 동료 지원가 과정도 마쳤다. 그런데 아파트 단지엔 반대 쪽지가 돈다. 센터 사회복지사, 동대표 할아버지, 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 손님 없는 첫날, 2장 문에 붙은 쪽지, 3장 나쁜 한 주, 4장 동대표 할아버지의 커피, 5장 쉼표 저녁. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 commacup(재온의 쉼표 컵 홀더, 버프).
   이벤트 commaCafe {step, good, done, warm}
   API: KRPG.commaCafe = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.commacafe.v1"  끄기 ?commacafe=0, 시험 ?commacafeany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]commacafe=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.commacafe.v1", ANY = /[?&]commacafeany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은동 정신건강복지센터 1층, '쉼표 카페' 개업 날. 화분 하나, 손님 없음. 앞치마를 맨 재온이 행주로 같은 자리를 세 번째 닦는다. 컵을 집는 손이 조금 떨린다. 당신이 들어서자 재온이 허리를 편다. \"어서 오세요. 아, 첫 손님이에요.\"", "Opening day at the Comma Café, ground floor of the Noeun-dong mental health welfare center. One potted plant, no customers. In an apron, Jaeon wipes the same spot for the third time; the hand reaching for a cup shakes a little. When you walk in Jaeon straightens up. \"Welcome. Oh, you're our first customer.\""],
      [[["메뉴판을 보고 평소처럼 주문하고, 추천을 묻는다", "Read the menu, order like you would anywhere, and ask for a recommendation"], 1, ["\"유자 차요. 제가 담갔어요.\" 재온이 차를 내린다. 잔을 내려놓을 때 손이 떨려 받침에 조금 흘린다. \"약 때문에 손이 좀 떨려요. 신경 쓰이시면...\" \"맛있는데요.\" 재온이 웃는다. 그날 손님은 셋. 재온이 계산대 옆 공책에 바를 정 자를 그린다. 아직 한 획 모자란다.", "\"The yuzu tea. I made it myself.\" Jaeon pours. Setting down the cup, a shaky hand spills a little on the saucer. \"My meds make my hands shake a bit. If that bothers you...\" \"It's delicious.\" Jaeon smiles. Three customers that day. In a notebook by the register Jaeon draws tally marks, one short of five."]],
       [["벽에 붙은 '바리스타 소개' 글을 읽고, 쓴 사람에게 고맙다고 한다", "Read the \"meet the barista\" note on the wall and thank whoever wrote it"], 1, ["'저는 열아홉에 조현병 진단을 받았습니다. 십삼 년째 치료 중이고, 커피 내리는 일을 좋아합니다.' 재온이 귀까지 빨개진다. \"제가 썼어요. 숨기는 것보다 나을 것 같아서요. 근데 붙이고 나서 사흘을 못 잤어요.\" 당신이 커피를 주문한다. 재온이 원두를 가는 소리가 가게를 채운다.", "\"I was diagnosed with schizophrenia at nineteen. I've been in treatment for thirteen years, and I love making coffee.\" Jaeon flushes to the ears. \"I wrote it. Seemed better than hiding. But after I put it up I didn't sleep for three days.\" You order a coffee. The sound of Jaeon grinding beans fills the café."]],
       [["손이 떨리니 조심하라며, 약은 잘 챙겨 먹고 있냐고 묻는다", "Tell Jaeon to be careful with those shaky hands, and ask whether they're taking their meds"], 0, ["재온의 웃음이 굳는다. \"...네. 잘 먹어요.\" 처음 보는 손님에게 약 이야기를 듣는 건 처음이 아니다. 차는 정확하게 나온다. 한 방울도 흘리지 않으려고 아주 천천히. 당신이 나간 뒤 재온은 바리스타 소개 글을 떼어 서랍에 넣는다.", "Jaeon's smile stiffens. \"...Yes. I take them.\" It's not the first time a stranger has brought up the meds. The tea comes out perfectly, very slowly, so not a drop spills. After you leave, Jaeon takes the barista note down and puts it in a drawer."]]]],
    [["월요일 아침, 카페 유리문에 쪽지가 붙어 있다. '아이들 다니는 길에 이런 시설이 웬 말입니까. 주민 일동.' 재온이 쪽지 앞에 서 있다. 센터 사회복지사가 떼려다 멈춘다. \"재온 씨가 정해요. 뗄지, 둘지.\"", "Monday morning, a note on the café's glass door: \"A facility like this on the route children walk? Unacceptable. The residents.\" Jaeon stands in front of it. The center's social worker reaches to tear it off, then stops. \"You decide, Jaeon. Take it down or leave it.\""],
      [[["재온이 정하는 대로 하되, 쪽지 옆에 '와서 커피 한 잔 하고 이야기해요' 초대장을 붙여 보자고 한다", "Go with whatever Jaeon decides, and suggest posting an invitation beside it: \"Come have a coffee and let's talk\""], 1, ["재온이 쪽지를 그대로 둔다. 그 옆에 손글씨 초대장. '토요일 오후, 아메리카노는 제가 삽니다. 궁금한 건 다 물어보세요. 바리스타 재온.' 토요일, 다섯 명이 온다. 셋은 팔짱을 끼고 있다. 둘은 커피를 다 마시고 간다. \"생각보다 그냥 카페네.\"", "Jaeon leaves the note up, and beside it, a handwritten invitation: \"Saturday afternoon, Americanos on me. Ask me anything. Jaeon, barista.\" On Saturday five people come. Three keep their arms folded. Two finish their coffee before leaving. \"It's just a café, really.\""]],
       [["센터가 여는 '열린 날'에 카페를 시음장으로 쓰자고 사회복지사에게 제안한다", "Suggest to the social worker using the café as a tasting room for the center's open house"], 1, ["열린 날, 센터 안이 처음으로 주민에게 열린다. 상담실, 운동실, 그리고 카페. 재온이 작은 잔에 유자 차를 담아 나눈다. 한 할머니가 묻는다. \"여기 있는 사람들 위험하지 않아?\" 사회복지사가 답한다. \"통계로 보면 이분들이 범죄 피해를 당할 확률이 훨씬 높아요.\" 할머니가 잔을 한 번 더 내민다.", "On open-house day the center opens to residents for the first time: counseling rooms, an exercise room, and the café. Jaeon pours yuzu tea into little cups. A grandma asks, \"Aren't the people here dangerous?\" The social worker answers, \"Statistically, they're far more likely to be victims of crime.\" The grandma holds out the cup for a refill."]],
       [["쪽지를 찢고, 단지 단톡방에 따지는 글을 올리자고 한다", "Rip up the note and suggest posting an angry reply in the complex group chat"], 0, ["단톡방이 불붙는다. 글이 백 개를 넘는다. 재온 이름이 오르내린다. 재온은 그날 밤 휴대폰을 끈다. 다음 날 카페는 문을 늦게 연다. 쪽지가 두 장으로 늘어 있다.", "The group chat erupts, a hundred-plus messages, Jaeon's name tossed around. Jaeon switches off their phone that night. The next day the café opens late. The notes have multiplied to two."]]]],
    [["늦가을. 재온이 사흘째 출근하지 않는다. 사회복지사가 말한다. \"요즘 잠을 못 잤대요. 소리가 다시 커졌대요. 환청이요. 위기 계획표에 적어 둔 대로, 주치의랑 먼저 연락했어요.\" 카페 문에 '잠시 쉽니다'. 카페 단골이 된 사람들이 유리문 앞을 서성인다.", "Late autumn. Jaeon hasn't come in for three days. The social worker says, \"They haven't been sleeping. The voices got louder again, the hallucinations. As written in the crisis plan, we called the doctor first.\" A \"Closed for a while\" sign on the door. Regulars by now, a few people hover by the glass."],
      [[["재촉하지 않고 쉬게 두되, 카페 문 쪽지에 '기다릴게요' 칸을 만들어 단골들이 한 줄씩 쓰게 한다", "Don't rush Jaeon; let them rest. Add a \"We'll wait\" space to the door note for regulars to write a line"], 1, ["'유자 차 기다림.' '천천히 와요.' '내 쿠폰 도장 아직 세 개 남음.' 쪽지가 빼곡해진다. 열흘 뒤, 사회복지사가 사진을 찍어 재온에게 보낸다. 답장. '약 조절했어요. 다음 주 월요일에 갈게요.'", "\"Waiting on that yuzu tea.\" \"Take your time.\" \"Still three stamps left on my card.\" The note fills up. Ten days later the social worker photographs it and sends it to Jaeon. Reply: \"They adjusted my meds. I'll be back Monday.\""]],
       ["friend", 1, ["친구가 센터의 다른 동료 지원가와 둘이 카페를 맡겠다고 나선다. 메뉴는 유자 차 하나. 계산대 공책에 재온이 하던 대로 바를 정 자를 그린다. 그날 저녁 친구가 공책 사진을 재온에게 보낸다. '오늘 열네 잔. 네 자리 지켜 놨어.' 재온이 하트 하나를 보낸다. 사흘 뒤 하나 더.", "Your friend volunteers to run the café with another peer support worker from the center. One item on the menu: yuzu tea. In the register notebook they draw tally marks the way Jaeon did. That evening your friend sends Jaeon a photo of the notebook: \"Fourteen cups today. Keeping your spot warm.\" Jaeon sends one heart. Three days later, another."]],
       [["재온에게 문자로 정신력으로 버티고 출근해 보라고 한다", "Text Jaeon to tough it out and come in anyway"], 0, ["재온이 다음 날 나온다. 컵을 세 번 떨어뜨린다. 오후에 화장실에서 나오지 않는다. 사회복지사가 재온을 집에 데려다준다. 이번엔 쉬는 기간이 한 달이 된다.", "Jaeon shows up the next day. Drops three cups. In the afternoon won't come out of the restroom. The social worker drives Jaeon home. This time the break stretches to a month."]]]],
    [["겨울, 재온이 돌아왔다. 그날 오후, 반대 쪽지를 처음 붙였던 아파트 동대표 할아버지가 카페 문을 연다. 머뭇거리다 앉는다. \"커피 한 잔.\" 그러고는 작게 덧붙인다. \"우리 손주가... 요즘 방에서 안 나와. 병원 가자니까 자기를 환자 취급하냐고.\" 재온 손이 멈춘다.", "Winter, and Jaeon is back. That afternoon the building representative, the grandpa who posted the first note, opens the café door, hesitates, and sits. \"One coffee.\" Then, quietly: \"My grandkid... hasn't left their room lately. I said let's go to the hospital, and the kid said, 'So now I'm a patient?'\" Jaeon's hands stop."],
      [[["대답은 재온에게 맡기고, 당신은 커피만 기다린다", "Leave the answering to Jaeon. You just wait for your coffee"], 1, ["재온이 커피를 내려놓는다. 손이 덜 떨린다. \"저도 열아홉 때 방에서 안 나왔어요. 저희 엄마가 매일 문 앞에 밥을 놓고 갔어요. 병원 가자는 말 대신, '같이 산책할래' 했어요. 그 말에 나갔어요.\" 할아버지가 커피를 오래 쥐고 있다. \"산책이라.\" 다음 주, 할아버지가 손주를 데리고 온다. 산책하다 들렀다고.", "Jaeon sets down the coffee; the hand shakes less. \"I didn't leave my room at nineteen either. My mom left food at the door every day. Instead of 'let's go to the hospital,' Mom said, 'want to take a walk?' I went out for that.\" Grandpa holds the coffee a long time. \"A walk, huh.\" The next week Grandpa brings the grandkid. They stopped by on a walk."]],
       [["사회복지사에게 할아버지가 상담 안내를 받을 수 있게 다리를 놓는다", "Connect Grandpa with the social worker so they can get counseling information"], 1, ["사회복지사가 내려와 할아버지 옆에 앉는다. 청소년 상담 번호, 가족 교실 날짜, 집으로 찾아가는 상담. 할아버지가 수첩에 받아 적는다. 일어서며 재온에게 말한다. \"그 쪽지, 내가 붙였어. 미안해.\" 재온이 고개를 끄덕인다. \"커피 맛은 어땠어요?\" \"...괜찮았어.\"", "The social worker comes down and sits next to Grandpa: a youth counseling line, family class dates, home-visit counseling. Grandpa writes it all down. Getting up, Grandpa says to Jaeon, \"That note. I put it up. I'm sorry.\" Jaeon nods. \"How was the coffee?\" \"...Not bad.\""]],
       [["쪽지 붙인 사람이 이제 와서 도움을 청하냐고 따진다", "Call Grandpa out for asking for help after posting that note"], 0, ["할아버지가 얼굴이 붉어져 일어난다. 커피는 반도 안 마셨다. 재온이 당신을 본다. 할아버지가 나가고 문이 닫힌다. 그 손주가 어디로 갔는지는 아무도 모른다.", "Grandpa gets up, red-faced, the coffee not even half gone. Jaeon looks at you. Grandpa leaves and the door closes. No one ever learns where that grandkid ended up."]]]],
    [["봄. 사회복지사가 제안한다. \"재온 씨, 동료 지원가로 이야기 한번 해 볼래요? 노은 주민들한테.\" 재온이 계산대 공책을 넘긴다. 바를 정 자가 수백 개다. 반대 쪽지 두 장도 공책에 끼워져 있다.", "Spring. The social worker suggests, \"Jaeon, want to give a talk as a peer support worker? To Noeun residents.\" Jaeon flips through the register notebook: hundreds of tally marks. The two protest notes are tucked inside too."],
      [[["카페 문 닫은 뒤 '쉼표 저녁'을 열어, 재온이 회복 이야기를 하고 누구든 질문하게 하자고 한다", "Suggest an after-hours \"Comma Evening\" where Jaeon tells their recovery story and anyone can ask questions"], 1, ["의자 스무 개가 찬다. 동대표 할아버지가 맨 앞에 앉는다. 손주도 옆에 있다. 재온이 공책에서 쪽지 두 장을 꺼낸다. \"이게 시작이었어요.\" 그리고 유자 차를 돌린다. 질문이 열두 개 나온다. 마지막 질문은 할아버지 손주가 한다. \"여기서 일하려면 어떻게 해요?\"", "Twenty chairs fill up. The building representative sits in the front row, the grandkid beside them. Jaeon pulls the two notes from the notebook. \"This is where it started.\" Then passes around yuzu tea. Twelve questions come. The last is from Grandpa's grandkid: \"How do I get a job here?\""]],
       [["카페 창가에 '말 걸어도 되는 자리' 표시를 두어, 이야기가 필요한 사람이 앉게 하자고 한다", "Suggest marking a \"talk to me\" seat by the café window for anyone who needs to talk"], 1, ["창가 의자에 작은 쉼표 모양 방석. '여기 앉으면 바리스타가 말을 겁니다. 싫으면 다른 자리로.' 첫 주, 아무도 안 앉는다. 둘째 주, 교복 입은 학생이 앉는다. 재온이 유자 차를 들고 간다. 한 시간 뒤 학생이 웃으며 나간다. 재온이 공책에 쉼표 하나를 그린다.", "A little comma-shaped cushion on the window seat: \"Sit here and the barista will talk with you. If you'd rather not, sit elsewhere.\" The first week, no one sits there. The second, a student in school uniform does. Jaeon brings over yuzu tea. An hour later the student leaves smiling, and Jaeon draws a comma in the notebook."]],
       [["재온 이야기를 '감동 사연'으로 방송에 내보내자고 한다", "Suggest pitching Jaeon's story to TV as a \"heartwarming tale\""], 0, ["방송이 나간다. 자막: '편견을 이겨 낸 기적의 바리스타.' 카페에 구경꾼이 몰린다. 다들 재온을 본다. 커피는 안 시킨다. 재온이 말한다. \"기적 아닌데. 약이랑, 센터랑, 단골이었는데.\"", "It airs, with the caption \"The Miracle Barista Who Beat Prejudice.\" Sightseers flood the café. They all stare at Jaeon. Nobody orders coffee. Jaeon says, \"It wasn't a miracle. It was meds, the center and the regulars.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.commacup) K.bag.ITEMS.commacup = { ic: "⛅", n: ["재온의 쉼표 컵 홀더", "Jaeon's comma cup sleeve"], price: 0, buff: 10, d: ["쉼표 하나가 찍힌 종이 컵 홀더. 뒷면에 '천천히 와요'. 들고 있으면 10분 동안 XP +10%.", "A paper cup sleeve stamped with a single comma. On the back: \"Take your time.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("com:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("commacafe:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("⛅ 노은동 정신건강복지센터 1층, 쉼표 카페 개업 날. 손님 없는 가게에서 재온이 같은 자리를 세 번째 닦는다.", "⛅ Opening day at the Comma Café on the ground floor of the Noeun-dong mental health center. In the empty shop Jaeon wipes the same spot for the third time."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "commacafe"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("commacup", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("쉼표 카페", "Comma Café"));
      if (good) K.life?.add?.("social", 8);
      K.emit("commaCafe", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "⛅", color: "#fde68a", t: L("쉼표 카페", "Comma Café"), m: L(`${S.step + 1}/${N}장, 노은동 정신건강복지센터 1층 카페`, `Chapter ${S.step + 1}/${N}, A café on the ground floor of the Noeun-dong mental health center`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "commacafe"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("⛅ 쉼표 카페", "⛅ Comma Café"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은 쉼표 카페 창가엔 쉼표 방석. 앉으면 바리스타가 말을 건다.", "A comma cushion sits on the window seat at the Comma Café in Noeun. Sit there and the barista will talk with you."))); return frame(parts); }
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
            p.id = "commacafe-done";
            p.append(el("p", null, res.gift ? L("재온이 쉼표 도장을 찍은 컵 홀더를 건넨다. \"단골 증표예요. 천천히 와요.\"", "Jaeon hands you a cup sleeve stamped with a comma. \"Proof you're a regular. Take your time.\"") : L("사회복지사가 말한다. \"대신 정해 주지 말고, 재온 씨가 고를 때까지 기다려 주면 돼요.\"", "The social worker says, \"Don't decide for Jaeon. Just wait while Jaeon chooses.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.commaCafe = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
