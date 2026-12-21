/* campus-featherweight.js: 🪶 교정 나이 두 달 반. 유성 봉명동에 사는 서른셋 서온(지어낸 인물)의 아기 콩알은 스물아홉 주에 1.1킬로그램으로 태어났다. 신생아 중환자실 두 달을 지나 집에 온 지 석 달. 실제로는 다섯 달이지만 교정 나이로는 두 달 반. 서온은 다른 아기들 옆에 콩알을 데려가는 게 무섭다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 유성 도심(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 놀이실, 2장 첫 산책, 3장 잠, 4장 검진, 5장 교정 백일. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 tinysock(작은 양말, 버프).
   이벤트 featherWeight {step, good, done, warm}
   API: KRPG.featherWeight = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.featherweight.v1"  끄기 ?featherweight=0, 시험 ?featherweightany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]featherweight=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.featherweight.v1", ANY = /[?&]featherweightany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["유성 육아 지원 센터 놀이실. 매트 위에 다섯 달 아기들이 뒤집고 옹알이를 한다. 구석에서 서온이 아기띠 속 콩알을 감싸 안고 있다. 옆 부모가 묻는다. \"몇 개월이에요? 와, 작다. 우리 애는 벌써 뒤집는데.\" 서온이 대답 대신 일어선다.", "The play room at the Yuseong childcare support center. On the mats, five-month-olds roll over and babble. In the corner, Seoon holds baby Kongal close inside a carrier. Another parent asks, \"How many months? Oh, so tiny. Mine's already rolling over.\" Seoon stands up instead of answering."],
      [[["따라 나가서, 아무 말 없이 센터 앞 벤치에 같이 앉는다. 서온이 먼저 말할 때까지", "Follow Seoon out and sit together on the bench outside, saying nothing until Seoon speaks first"], 1, ["오 분. 서온이 말한다. \"스물아홉 주에 나왔어요. 1.1킬로. 손바닥만 했어요.\" 콩알이 아기띠에서 하품을 한다. 서온이 웃는다. \"이렇게 하품하는 것도 처음엔 기계가 숨 쉬어 줬어요.\" 처음 만난 사람에게 처음 하는 이야기다.", "Five minutes. Seoon says, \"Born at twenty-nine weeks. 1.1 kilos. The size of my palm.\" Kongal yawns in the carrier. Seoon smiles. \"At first, even breathing like that took a machine.\" The first time Seoon has told anyone new."]],
       [["이른둥이는 교정 나이로 본다는 걸 아는지 묻고, 교정 나이로는 콩알이 몇 달인지 같이 세 본다", "Ask whether Seoon knows preemies are measured by corrected age, and count together how old Kongal is that way"], 1, ["\"다섯 달에서 열한 주 빼면... 두 달 반.\" 서온이 손가락을 접다 멈춘다. \"두 달 반 아기는 원래 못 뒤집잖아요.\" 서온이 휴대폰 메모를 연다. 맨 위에 쓴다. '콩알 교정 나이: 두 달 반. 비교는 이걸로.'", "\"Five months minus eleven weeks... two and a half months.\" Seoon stops counting on their fingers. \"A two-and-a-half-month-old can't roll over anyway.\" Seoon opens a phone memo and types at the top: \"Kongal, corrected age: 2.5 months. Compare by this.\""]],
       [["다 따라잡으니 걱정 말라고, 금방 뒤집을 거라고 힘주어 말해 준다", "Say firmly that preemies catch up, so don't worry, Kongal will be rolling over in no time"], 0, ["서온이 고개를 끄덕인다. \"다들 그렇게 말해요. 금방이요.\" 그 '금방'이 서온에겐 날짜가 없다. 서온이 아기띠를 고쳐 매고 버스 정류장으로 간다. 다음 주 놀이실 명단에서 서온 이름이 빠진다.", "Seoon nods. \"Everyone says that. 'In no time.'\" For Seoon, that \"in no time\" has no date on it. Seoon readjusts the carrier and heads to the bus stop. The next week, Seoon's name is gone from the play room list."]]]],
    [["서온 집. 콩알이 온 뒤로 서온은 병원 말고는 집 밖에 거의 나가지 않았다. 감기 하나에도 콩알 폐가 버틸지 무섭다. 커튼이 닫혀 있다. 서온이 말한다. \"햇빛 보여 줘야 한다는데, 문 열면 다 세균 같아요.\"", "Seoon's home. Since Kongal arrived, Seoon has barely gone out except to the hospital. Seoon is afraid Kongal's lungs couldn't handle even a cold. The curtains are shut. Seoon says, \"They say to give the baby sunlight, but when I open the door everything feels like germs.\""],
      [[["보건소 방문 간호사 선생님에게 외출 기준을 같이 물어본다. 언제, 어디, 얼마나", "Together, ask the health center's visiting nurse for outing guidelines: when, where, how long"], 1, ["간호사 선생님이 적어 준다. '사람 적은 오전, 바깥 공기, 십 분부터. 손 씻기. 겨울엔 호흡기 바이러스 예방 주사 꼭.' 서온이 그 종이를 냉장고에 붙인다. \"기준이 있으니까 덜 무서워요. 그냥 무서운 게 제일 무서웠어요.\"", "The nurse writes it out: \"Mornings when it's quiet, outdoor air, start with ten minutes. Wash hands. In winter, don't skip the respiratory virus shot.\" Seoon sticks it on the fridge. \"Having rules makes it less scary. Just being scared was the scariest part.\""]],
       [["사람 없는 아침 여덟 시, 유성천 둔치를 십 분만 걷고 바로 돌아오자고 한다", "Suggest a ten-minute walk on the Yuseongcheon riverbank at 8 a.m., when nobody's around, then straight home"], 1, ["아침 공기가 차다. 콩알이 눈을 가늘게 뜨고 하늘을 본다. 서온이 초시계를 본다. 칠 분. 콩알 볼에 햇빛이 닿는다. 콩알이 입을 오물거린다. 서온이 사진을 찍는다. \"병원 천장 말고 하늘 본 거 처음이에요.\" 십 분에서 딱 멈추고 돌아간다.", "The morning air is cold. Kongal squints up at the sky. Seoon checks the timer. Seven minutes. Sunlight touches Kongal's cheek, and Kongal's mouth works. Seoon takes a photo. \"First time looking at sky instead of a hospital ceiling.\" You turn back right at ten minutes."]],
       [["답답할 테니 큰맘 먹고 주말 유성 온천 축제에 콩알을 데려가 보자고 한다", "Seoon must be going stir-crazy, so suggest taking Kongal to the weekend Yuseong hot spring festival"], 0, ["축제 입구. 사람들 어깨가 아기띠를 스친다. 누가 기침을 한다. 서온 얼굴이 하얘진다. 오 분 만에 돌아선다. 그 주 내내 서온은 콩알 체온을 하루 스무 번 잰다. 커튼은 다시 닫힌다.", "The festival entrance. Shoulders brush the carrier. Someone coughs. Seoon goes white and turns back after five minutes. All week Seoon takes Kongal's temperature twenty times a day. The curtains close again."]]]],
    [["서온 눈 밑이 까맣다. 콩알은 두 시간마다 먹고, 한 번에 조금씩밖에 못 먹는다. 짝꿍은 밤 근무다. 서온이 말한다. \"제가 자다가 숨소리 못 들으면 어떡해요. 병원에선 기계가 삑 했는데.\"", "Dark circles under Seoon's eyes. Kongal eats every two hours, and only a little at a time. Seoon's partner works nights. Seoon says, \"What if I sleep through Kongal's breathing? In the hospital, a machine would beep.\""],
      [[["짝꿍과 낮 교대표를 짜서 서온이 하루 네 시간은 통으로 자게 한다", "Make a daytime shift chart with Seoon's partner so Seoon gets four solid hours of sleep a day"], 1, ["짝꿍이 퇴근하고 아침 아홉 시부터 한 시까지 맡는다. 서온은 귀마개를 하고 잔다. 첫날 서온은 두 번 깨서 콩알 방을 본다. 셋째 날 처음으로 네 시간을 다 잔다. 일어난 서온이 말한다. \"꿈을 꿨어요. 콩알이 걸었어요.\"", "After the night shift, Seoon's partner takes over from 9 a.m. to 1 p.m. Seoon sleeps with earplugs. The first day Seoon wakes twice to check Kongal's room. On the third day, Seoon sleeps all four hours for the first time. Waking up, Seoon says, \"I had a dream. Kongal was walking.\""]],
       ["friend", 1, ["친구가 반찬 통 다섯 개를 들고 온다. \"밥은 우리가 할게. 콩알은 서온 씨가.\" 둘이 부엌에서 일주일 치 반찬을 만드는 동안 서온이 콩알을 안고 소파에서 잠든다. 친구가 속삭인다. \"아기가 엄청 작은데 엄청 세게 쥐네.\" 콩알이 서온 손가락을 꽉 쥐고 있다.", "Your friend arrives with five containers. \"We'll handle the food. Seoon handles Kongal.\" While the two of you make a week of side dishes in the kitchen, Seoon falls asleep on the sofa holding Kongal. Your friend whispers, \"Tiny baby, but what a grip.\" Kongal is clutching Seoon's finger tight."]],
       [["불안하면 잠을 줄이고 밤새 지켜보는 게 마음 편할 거라고 한다", "Say that if Seoon is anxious, it might feel better to cut back on sleep and watch over Kongal all night"], 0, ["서온이 그렇게 한다. 사흘째 새벽, 분유를 타다 젖병을 떨어뜨린다. 손이 떨린다. 서온이 부엌 바닥에 주저앉는다. 콩알은 잘 자고 있다. 무너진 건 서온이다.", "Seoon does. On the third dawn, mixing formula, Seoon drops the bottle. Hands shaking. Seoon sinks to the kitchen floor. Kongal is sleeping fine. It's Seoon who has collapsed."]]]],
    [["영유아 검진 전날 새벽 세 시. 서온이 육아 카페 글을 읽고 있다. '다섯 달인데 목을 못 가누면...' 화면을 내릴수록 무서운 단어가 나온다. 서온이 문자를 보낸다. '콩알 목 아직 흔들려요. 내일 뭐라고 할까요.'", "3 a.m., the night before the infant checkup. Seoon is reading parenting forum posts. \"If a five-month-old can't hold up their head...\" The more Seoon scrolls, the scarier the words get. Seoon texts you: \"Kongal's head still wobbles. What will they say tomorrow?\""],
      [[["궁금한 걸 공책에 세 줄로 적어 가서 의사에게 직접 묻자고 하고, 휴대폰은 내려놓게 한다", "Suggest writing three questions in a notebook to ask the doctor directly, and getting Seoon to put the phone down"], 1, ["서온이 쓴다. 1. 목 가누기, 교정 나이로 보면? 2. 다음 검진 언제? 3. 집에서 해 줄 것? 다음 날 의사가 공책을 보고 웃는다. \"교정 두 달 반이면 지금 딱 이만큼이에요. 엎드려 놀기 하루 몇 번 해 주세요.\" 서온이 셋째 줄 옆에 받아 적는다.", "Seoon writes: 1. Head control, by corrected age? 2. When's the next checkup? 3. What can I do at home? The next day the doctor glances at the notebook and smiles. \"At two and a half months corrected, this is exactly right. Give some tummy time a few times a day.\" Seoon writes it beside question three."]],
       [["검진 때 문진표 나이 칸 옆에 교정 나이를 같이 적어 가자고 한다", "Suggest writing the corrected age beside the age box on the checkup questionnaire"], 1, ["'실제 5개월, 교정 2.5개월(29주 출생).' 간호사가 그 줄을 보고 이른둥이용 발달 기준표를 꺼낸다. 콩알 칸에 동그라미가 하나씩 쳐진다. 다 '정상 범위'. 서온이 그 표를 사진 찍는다. \"세 시에 본 글들은 다 다섯 달짜리 표였어요.\"", "\"Actual age 5 months, corrected 2.5 months (born at 29 weeks).\" Seeing that line, the nurse pulls out the preemie development chart. Kongal's boxes get circled one by one, all \"within normal range.\" Seoon photographs the chart. \"Everything I read at 3 a.m. was for five-month-olds.\""]],
       [["불안하면 다른 아기들 발달 영상을 더 찾아보고 비교해 두자고 한다", "If Seoon's anxious, suggest finding more videos of other babies' development to compare"], 0, ["서온이 아침까지 영상을 본다. 다섯 달 아기들이 앉고, 웃고, 뒤집는다. 검진 날 서온은 의사 말이 잘 안 들린다. 머릿속에 영상만 돈다. 집에 와서 콩알을 매트에 눕히고 계속 뒤집기를 시킨다. 콩알이 운다.", "Seoon watches videos until morning: five-month-olds sitting up, laughing, rolling over. At the checkup, Seoon can barely hear the doctor over the videos looping in their head. Back home, Seoon puts Kongal on the mat and keeps trying to make Kongal roll. Kongal cries."]]]],
    [["교정 나이로 백일이 되는 날. 서온이 작은 상을 차린다. 백설기 한 접시, 콩알 발 도장, 신생아 중환자실에서 신던 손가락만 한 양말. 서온이 말한다. \"진짜 백일엔 콩알이 중환자실에 있었어요. 그래서 오늘 해요.\"", "The day Kongal turns one hundred days old by corrected age. Seoon sets a small table: a plate of white rice cake, Kongal's footprint, and a sock the size of a finger from the NICU. Seoon says, \"On the real hundredth day, Kongal was in the NICU. So we're doing it today.\""],
      [[["서온이 신생아 중환자실 간호사들에게 오늘 사진과 짧은 편지를 보내게 돕는다", "Help Seoon send today's photo and a short letter to the NICU nurses"], 1, ["서온이 쓴다. '1.1킬로 콩알이에요. 오늘 교정 백일. 하늘 보고, 엎드려 놀고, 손가락 꽉 쥐어요.' 이틀 뒤 답장. 간호사실 벽에 걸린 사진 한 장. 콩알 사진이 다른 아기들 사진 사이에 붙어 있다. '다음 아기 부모님들에게 보여 줄게요.'", "Seoon writes: \"It's Kongal, the 1.1-kilo baby. Corrected hundredth day today. Looks at the sky, does tummy time, grips fingers tight.\" A reply comes two days later: a photo of the nurses' station wall, Kongal's picture pinned among other babies'. \"We'll show it to the next parents.\""]],
       [["다음 달 육아 지원 센터 놀이실에, 이번엔 이른둥이 부모 모임 시간으로 같이 가 본다", "Next month, go back with Seoon to the childcare center play room, this time for the preemie parents' hour"], 1, ["매트 위 아기 넷. 다 작다. 한 부모가 묻는다. \"몇 주에 나왔어요?\" 개월이 아니라 주다. 서온이 대답한다. \"스물아홉 주요.\" 그 부모가 말한다. \"우리 애는 스물여섯 주요. 지금 교정 한 달.\" 서온이 처음으로 묻는 쪽이 된다. \"잠은 좀 자요?\"", "Four babies on the mat, all small. A parent asks, \"How many weeks?\" Weeks, not months. Seoon answers, \"Twenty-nine.\" The parent says, \"Mine was twenty-six. One month corrected now.\" For the first time Seoon is the one asking. \"Are you getting any sleep?\""]],
       [["이제 다 컸으니 다른 아기들처럼 실제 날짜로 돌잔치를 크게 준비하자고 한다", "Now that Kongal's grown, suggest planning a big first-birthday party by the actual date, like other babies"], 0, ["서온이 달력을 본다. 실제 돌은 일곱 달 뒤. 그날도 교정 나이로는 아홉 달 남짓이다. 서온이 백설기 접시를 만지작거린다. \"오늘은 오늘 거 하면 안 돼요?\" 상 위의 작은 양말이 밀려 바닥에 떨어진다.", "Seoon looks at the calendar. The actual first birthday is seven months off, and even then Kongal will be just past nine months corrected. Seoon fiddles with the rice cake plate. \"Can't today just be about today?\" The tiny sock gets pushed off the table onto the floor."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.tinysock) K.bag.ITEMS.tinysock = { ic: "🪶", n: ["작은 양말", "The tiny sock"], price: 0, buff: 10, d: ["콩알이 신생아 중환자실에서 신던 것과 같은 손가락만 한 양말. 들고 있으면 10분 동안 XP +10%.", "A finger-sized sock like the one Kongal wore in the NICU. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("fea:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("featherweight:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪶 유성 육아 지원 센터 놀이실 구석, 서온이 아기띠 속 콩알을 감싸 안는다. 옆 부모가 묻는다. \"몇 개월이에요? 와, 작다.\"", "🪶 In a corner of the Yuseong childcare center play room, Seoon holds baby Kongal close in a carrier. Another parent asks, \"How many months? Wow, so tiny.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "featherweight"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("tinysock", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("교정 나이 두 달 반", "Two and a Half Months, Corrected"));
      if (good) K.life?.add?.("social", 8);
      K.emit("featherWeight", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪶", color: "#fbcfe8", t: L("교정 나이 두 달 반", "Two and a Half Months, Corrected"), m: L(`${S.step + 1}/${N}장, 유성 육아 지원 센터와 유성천 둔치`, `Chapter ${S.step + 1}/${N}, The Yuseong childcare support center and the Yuseongcheon riverbank`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "featherweight"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪶 교정 나이 두 달 반", "🪶 Two and a Half Months, Corrected"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("유성 육아 지원 센터 놀이실 문에 새 안내. '매달 둘째 화요일 오전: 이른둥이 부모 시간. 개월 말고 주로 물어봐 주세요.'", "A new notice on the Yuseong childcare center play room door: \"Second Tuesday mornings: preemie parents' hour. Ask in weeks, not months.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성 도심에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to central Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orfe:" + S.step + a) - mix("orfe:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "featherweight-done";
            p.append(el("p", null, res.gift ? L("서온이 손가락만 한 양말 한 짝을 건넨다. \"콩알이 처음 신은 거랑 같은 거예요. 작은 것도 다 큰다는 증거.\"", "Seoon hands over a finger-sized sock. \"Same as the first one Kongal wore. Proof that small things grow.\"") : L("서온이 콩알 발 도장 사진을 보여 준다. \"기준 같이 찾아 줘서 고마워요. 이제 덜 무서워요.\"", "Seoon shows you a photo of Kongal's footprint. \"Thanks for helping me find the rules. It's less scary now.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.featherWeight = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
