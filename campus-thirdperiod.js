/* campus-thirdperiod.js: 🕒 3교시부터. 중구 대사동 중학교 2학년 유채(지어낸 인물)는 두 달째 학교에 못 간다. 아침마다 배가 아프다. 혼자 키우는 아빠는 새벽 택시 일을 마치고 들어와 방문 앞에 서 있다. 주인공은 동네 학습 멘토 봉사로 유채네 집에 간다. 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 닫힌 방문, 2장 아침 배앓이, 3장 Wee 클래스, 4장 같은 반 단톡방, 5장 3교시. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 halfslip(반쪽 시간표, 버프).
   이벤트 thirdPeriod {step, good, done, warm}
   API: KRPG.thirdPeriod = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.thirdperiod.v1"  끄기 ?thirdperiod=0, 시험 ?thirdperiodany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]thirdperiod=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.thirdperiod.v1", ANY = /[?&]thirdperiodany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["대사동 빌라 3층. 학습 멘토 봉사 첫날. 유채 아빠가 문을 열어 준다. 눈이 빨갛다. 새벽 운행을 막 마치고 왔다. \"유채가 두 달째 학교를 못 가요. 혼내도 보고 달래도 봤는데. 방문을 안 열어요.\" 방문에 포스트잇 한 장. '노크 금지.'", "A third-floor villa apartment in Daesa-dong. Your first day as a volunteer study mentor. Yuchae's dad opens the door, eyes red, just home from a night of driving a taxi. \"Yuchae hasn't been able to go to school for two months. I've tried scolding, I've tried coaxing. The bedroom door stays shut.\" A sticky note on the door: \"No knocking.\""],
      [[["노크 대신 방문 아래로 쪽지를 밀어 넣는다. '멘토예요. 오늘은 공부 안 해요. 좋아하는 거 하나만 적어 줘요.'", "Instead of knocking, slide a note under the door: \"I'm the mentor. No studying today. Just write one thing you like.\""], 1, ["오 분 뒤 쪽지가 돌아온다. 연필로 작게. '고양이 영상.' 당신이 그 밑에 쓴다. '나는 갈매기. 바다에서 새우깡 뺏어 먹는 거.' 다시 밀어 넣는다. 이번엔 일 분 만에 온다. 'ㅋㅋ 그거 봤음.' 아빠가 부엌에서 그 쪽지를 보고 숨을 내쉰다.", "Five minutes later the note comes back, small pencil letters: \"Cat videos.\" Underneath you write, \"Mine's seagulls. The ones that steal shrimp snacks at the beach.\" You slide it back. This time it returns in a minute: \"lol I've seen those.\" In the kitchen, Dad sees the note and lets out a breath."]],
       [["아빠와 부엌에 앉아 유채가 학교 이야기 말고 요즘 무엇을 하며 지내는지 먼저 듣는다", "Sit with Dad in the kitchen first and hear what Yuchae does these days, apart from anything about school"], 1, ["아빠가 한참 생각한다. \"밤에 고양이 영상 보고... 아, 그림을 그려요. 휴대폰으로.\" 아빠가 처음으로 학교 말고 유채 이야기를 한다. 말하다 놀란다. \"내가 요즘 학교 얘기만 했네.\" 그날 밤 아빠가 문자를 보낸다. '유채한테 그림 보여 달라고 했어요. 세 장 보여 줬어요.'", "Dad thinks for a long time. \"Cat videos at night... oh, and drawing. On the phone.\" For the first time, Dad talks about Yuchae instead of school, and is surprised. \"All I've talked about lately is school.\" That night Dad texts: \"I asked Yuchae to show me some drawings. Got to see three.\""]],
       [["\"유채야, 문 열어 봐. 얘기 좀 하자\" 하고 노크를 한다", "Knock and say, \"Yuchae, open up. Let's talk\""], 0, ["안에서 이어폰 소리가 커진다. 포스트잇이 하나 더 붙는다. 이번엔 안쪽에서 문틈으로 밀어 낸 것. '노크 금지라고 했잖아.' 아빠가 고개를 젓는다. \"다들 그렇게 했어요.\" 그날 방문은 열리지 않는다.", "The earphone music inside gets louder. Another note appears, pushed out under the door from inside: \"I said no knocking.\" Dad shakes their head. \"Everyone's tried that.\" The door stays shut that day."]]]],
    [["아침 여덟 시. 유채가 처음으로 교복을 입고 방에서 나왔다. 현관에서 멈춘다. 배를 움켜쥔다. \"또 아파. 진짜 아파. 꾀병 아니야.\" 아빠가 시계를 본다. 지각까지 이십 분.", "8 a.m. For the first time, Yuchae comes out of the room in a school uniform, then stops at the front door, clutching their stomach. \"It hurts again. It really hurts. I'm not faking.\" Dad checks the clock. Twenty minutes until late."],
      [[["\"꾀병이라고 생각 안 해\"라고 먼저 말하고, 오늘은 학교 대신 교문 앞까지만 같이 걸어 보자고 한다", "Say first, \"I don't think you're faking,\" then suggest just walking to the school gate together today instead of going in"], 1, ["교문까지 십이 분. 유채가 교문 기둥을 손바닥으로 한 번 짚는다. \"여기까지.\" 돌아오는 길에 편의점 바나나 우유. 유채가 말한다. \"배가 좀 덜 아파.\" 아빠가 그날 처음으로 출근 전 낮잠을 잔다.", "Twelve minutes to the gate. Yuchae touches a gatepost once with an open palm. \"This far.\" On the way back, banana milk from a convenience store. Yuchae says, \"My stomach hurts less.\" That day, for the first time, Dad naps before the shift."]],
       [["아빠에게 동네 소아청소년과에 같이 가서 배 아픈 게 몸 때문인지 마음 때문인지 같이 들어 보자고 한다", "Suggest Dad take Yuchae to a local pediatric clinic, to hear together whether the stomachaches come from the body or the mind"], 1, ["의사가 배를 눌러 보고 묻는다. 언제 아프냐고. 학교 가는 날 아침. 주말엔? 안 아파. 의사가 말한다. \"진짜 아픈 거예요. 마음이 긴장하면 배가 진짜로 아파요.\" 유채가 아빠를 본다. 아빠가 말한다. \"미안해. 꾀병이라고 해서.\"", "The doctor presses on Yuchae's stomach and asks when it hurts. School-day mornings. Weekends? No. The doctor says, \"It's real pain. When the mind tenses up, the stomach really does hurt.\" Yuchae looks at Dad. Dad says, \"I'm sorry I called it faking.\""]],
       [["조금만 참으면 괜찮아진다고, 일단 가 보라고 등을 민다", "Say it'll pass if Yuchae just pushes through, and nudge them toward the door"], 0, ["유채가 신발을 신다 말고 화장실로 뛰어간다. 문이 잠긴다. 아빠가 문 앞에 주저앉는다. 그날 저녁 유채는 교복을 옷장 깊숙이 넣는다. 다음 주엔 방에서 나오지 않는다.", "Halfway into their shoes, Yuchae runs to the bathroom and locks the door. Dad sinks down outside it. That evening Yuchae shoves the uniform deep into the closet. The next week, Yuchae doesn't come out of the room."]]]],
    [["학교 Wee 클래스 상담실. 진 선생님이 말한다. \"유채가 교실 대신 여기로만 와도 출석이 인정돼요. 근데 유채가 학교 건물에 들어오는 것 자체를 힘들어해서요.\" 유채는 상담실 소파에서 후드 모자를 깊이 눌러쓰고 있다.", "The school's Wee Class counseling room. Teacher Jin says, \"If Yuchae comes here instead of the classroom, it still counts as attendance. But just entering the school building is hard for Yuchae.\" Yuchae sits on the counseling room sofa, hood pulled low."],
      [[["진 선생님과 유채가 같이 '들어올 수 있는 시간표'를 짜게 하고, 유채가 먼저 숫자를 고르게 한다", "Have Teacher Jin and Yuchae make a \"times I can come in\" schedule together, with Yuchae picking the numbers first"], 1, ["유채가 고른다. 월수금. 3교시부터. 상담실까지만. 진 선생님이 고개를 끄덕인다. \"좋아. 그럼 3교시 종 치기 오 분 전에 내가 후문에서 기다릴게.\" 유채가 모자를 조금 올린다. \"후문은 애들 안 다녀요?\" \"그 시간엔 고양이만 다녀.\"", "Yuchae picks: Mon, Wed, Fri. From third period. Only as far as the counseling room. Teacher Jin nods. \"Okay. Five minutes before the third-period bell, I'll wait at the back gate.\" Yuchae lifts the hood a little. \"Don't kids use the back gate?\" \"At that hour only the cat does.\""]],
       ["friend", 1, ["친구가 상담실 소파 옆에 앉아 휴대폰 그림 앱을 연다. \"유채 씨, 이 고양이 좀 그려 줄래요? 저는 손이 망했어요.\" 유채가 휴대폰을 받는다. 오 분 뒤 고양이가 생긴다. 진 선생님이 그 그림을 상담실 문에 붙인다. \"다음에 오면 두 번째 고양이 붙이자.\"", "Your friend sits next to Yuchae on the sofa and opens a drawing app. \"Yuchae, could you draw this cat for me? My hands are hopeless.\" Yuchae takes the phone. Five minutes later there's a cat. Teacher Jin tapes the drawing to the counseling room door. \"Next time you come, we'll put up a second cat.\""]],
       [["교실이 바로 위층이니 오늘 한 시간만 교실에 앉아 보자고 한다", "Since the classroom is right upstairs, suggest sitting in class for just one hour today"], 0, ["계단 중간에서 유채가 멈춘다. 위층 복도에서 웃음소리가 들린다. 유채가 돌아서 계단을 뛰어 내려간다. 후문으로. 진 선생님이 당신에게 조용히 말한다. \"계단은 다음 달 일이었어요.\"", "Halfway up the stairs, Yuchae stops. Laughter echoes from the upstairs hallway. Yuchae turns and runs back down and out the back gate. Teacher Jin says quietly to you, \"The stairs were next month's step.\""]]]],
    [["토요일. 유채가 휴대폰을 내민다. 같은 반 단톡방. 누가 올렸다. '유채 요즘 상담실만 간다던데 ㅋㅋ 특별 대우?' 아래로 웃음 표시가 줄줄이. 유채 손이 떨린다. \"그래서 안 가는 거야. 이래서.\"", "Saturday. Yuchae holds out a phone. The class group chat. Someone posted: \"heard Yuchae only goes to the counseling room lol special treatment?\" Below it, a string of laughing reactions. Yuchae's hand is shaking. \"This is why I don't go. This.\""],
      [[["단톡방은 잠깐 나가도 된다고 하고, 그 화면을 캡처해 진 선생님에게 보낼지 유채가 정하게 한다", "Say it's okay to leave the group chat for now, and let Yuchae decide whether to screenshot it and send it to Teacher Jin"], 1, ["유채가 한참 보다가 캡처를 누른다. 진 선생님에게 보낸다. 십 분 뒤 답장. '보내 줘서 고마워. 월요일에 담임 선생님이랑 반에 이야기할게. 네 이름은 안 꺼내고.' 유채가 단톡방 나가기를 누른다. \"나가니까 조용하다.\"", "Yuchae stares for a long time, then takes a screenshot and sends it to Teacher Jin. Ten minutes later: \"Thank you for sending this. On Monday I'll talk to the class with your homeroom teacher, without using your name.\" Yuchae taps leave chat. \"It's quiet now that I'm out.\""]],
       [["유채가 그린 고양이 그림 중 하나를 같이 골라, 상담실 문에 붙은 고양이 옆에 두 번째로 붙이러 월요일에 가 보자고 한다", "Pick one of Yuchae's cat drawings together, and suggest going in Monday to tape it up next to the first one on the counseling room door"], 1, ["유채가 고른다. 잠자는 고양이. 월요일 3교시, 후문. 진 선생님이 기다린다. 상담실 문에 고양이 둘. 쉬는 시간에 지나가던 1학년 하나가 문 앞에 멈춘다. \"이거 누가 그렸어요? 진짜 잘 그렸다.\" 유채가 모자 속에서 작게 말한다. \"내가.\"", "Yuchae picks a sleeping cat. Monday, third period, the back gate. Teacher Jin is waiting. Two cats on the counseling room door. At break, a first-year walking by stops at the door. \"Who drew these? They're really good.\" From under the hood Yuchae says quietly, \"I did.\""]],
       [["단톡방에 들어가 올린 애한테 따끔하게 한마디 해 주라고 한다", "Tell Yuchae to go into the chat and put whoever posted it in their place"], 0, ["유채가 쓴다. '너나 잘해.' 단톡방이 폭발한다. 캡처가 다른 반까지 돈다. 월요일, 유채는 3교시에 후문까지 왔다가 돌아간다. 진 선생님이 문자를 보낸다. '오늘은 괜찮아. 다음 주에 또 기다릴게.'", "Yuchae writes, \"Mind your own business.\" The chat explodes. Screenshots spread to other classes. On Monday, Yuchae makes it to the back gate at third period and turns around. Teacher Jin texts: \"It's okay today. I'll wait again next week.\""]]]],
    [["두 달 뒤. 상담실 문에 고양이 그림이 열한 장. 유채가 말한다. \"진 선생님이 미술 시간에 들어가 보래. 미술은 3교시래. 근데 교실이잖아.\" 유채 가방 속에 휴대폰 그림 앱과 연필이 같이 들어 있다.", "Two months later. Eleven cat drawings on the counseling room door. Yuchae says, \"Teacher Jin says I should try art class. It's third period. But it's in a classroom.\" Yuchae's bag holds both the drawing app and pencils."],
      [[["미술실 맨 뒷자리, 문 바로 옆 자리를 미리 부탁해 두고, 힘들면 언제든 상담실로 돌아와도 된다는 약속을 받아 두자고 한다", "Suggest asking ahead for the back seat by the art room door, with a promise that Yuchae can go back to the counseling room any time"], 1, ["3교시. 미술실 맨 뒤, 문 옆. 유채가 연필을 꺼낸다. 이십 분 뒤 상담실로 돌아온다. 손에 그림 한 장. 진 선생님이 말한다. \"이십 분이면 엄청난 거야.\" 다음 주엔 사십 분. 그다음 주엔 종 칠 때까지. 그날 저녁 아빠가 문자를 보낸다. '유채가 미술 선생님이 칭찬했대요. 처음으로 학교 얘기를 먼저 했어요.'", "Third period. The back of the art room, next to the door. Yuchae takes out a pencil. Twenty minutes later, back in the counseling room, holding one drawing. Teacher Jin says, \"Twenty minutes is huge.\" The next week, forty. The week after, until the bell. That evening Dad texts: \"Yuchae says the art teacher praised a drawing. First time Yuchae brought up school on their own.\""]],
       [["유채가 그린 '반쪽 시간표'를 만들어 냉장고에 붙이고, 한 칸씩 늘 때마다 아빠와 바나나 우유를 사 먹기로 한다", "Make a \"half schedule\" that Yuchae draws, stick it on the fridge, and agree that every new box filled means banana milk with Dad"], 1, ["시간표에 칸이 서른 개. 지금 칠해진 건 여섯 칸. 월수금 3교시, 그리고 미술. 유채가 칸마다 작은 고양이를 그린다. 아빠가 새벽 운행 끝나고 들어와 냉장고 앞에 한참 서 있다. 다음 날 아침, 냉장고 안에 바나나 우유가 두 개 들어 있다.", "The schedule has thirty boxes. Six are filled so far: Mon, Wed, Fri third period, plus art. Yuchae draws a small cat in each one. Home from the night shift, Dad stands in front of the fridge for a long time. The next morning there are two banana milks in the fridge."]],
       [["이제 많이 좋아졌으니 다음 주부터는 1교시부터 다 들어가 보자고 한다", "Say Yuchae is much better now, so starting next week, try going in from first period for the whole day"], 0, ["유채가 고개를 끄덕인다. 월요일 1교시. 화요일 아침, 배가 아프다. 수요일엔 3교시도 못 간다. 진 선생님이 상담실 문의 고양이를 세어 본다. 열한 장에서 멈춰 있다.", "Yuchae nods. Monday, first period. Tuesday morning, the stomachache is back. By Wednesday, Yuchae can't make it even for third period. Teacher Jin counts the cats on the counseling room door. Still eleven."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.halfslip) K.bag.ITEMS.halfslip = { ic: "🕒", n: ["반쪽 시간표", "The half schedule"], price: 0, buff: 10, d: ["유채가 칸마다 작은 고양이를 그린 시간표 사본. 칠한 칸이 하나씩 늘어난다. 들고 있으면 10분 동안 XP +10%.", "A copy of the schedule where Yuchae drew a small cat in each box. The filled boxes keep growing. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("thi:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("thirdperiod:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🕒 대사동 빌라 3층, 학습 멘토 봉사 첫날. 방문에 포스트잇 한 장. '노크 금지.'", "🕒 A third-floor villa in Daesa-dong, your first day as a study mentor. A sticky note on the bedroom door: \"No knocking.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "thirdperiod"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("halfslip", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("3교시부터", "From Third Period"));
      if (good) K.life?.add?.("social", 8);
      K.emit("thirdPeriod", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🕒", color: "#bae6fd", t: L("3교시부터", "From Third Period"), m: L(`${S.step + 1}/${N}장, 중구 대사동 빌라와 중학교 상담실`, `Chapter ${S.step + 1}/${N}, A Daesa-dong villa and a middle school counseling room`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "thirdperiod"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🕒 3교시부터", "🕒 From Third Period"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대사동 중학교 상담실 문에 고양이 그림이 빼곡하다. 맨 아래 작은 글씨. '3교시부터 와도 돼.'", "The counseling room door at the Daesa-dong middle school is covered in cat drawings. Small letters at the bottom: \"You can come from third period.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to southern Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orth:" + S.step + a) - mix("orth:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "thirdperiod-done";
            p.append(el("p", null, res.gift ? L("유채가 반쪽 시간표를 한 장 더 그려 준다. \"멘토 쌤 거. 쌤도 하기 싫은 거 있으면 칸 나눠서 해요.\"", "Yuchae draws you another half schedule. \"This one's yours. If there's something you don't want to do, split it into boxes.\"") : L("유채가 말한다. \"문 안 두드려 줘서 좋았어요. 그게 다예요.\"", "Yuchae says, \"I liked that you didn't knock. That's all.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.thirdPeriod = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
