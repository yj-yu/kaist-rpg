/* campus-sirenmorning.js: 🌄 사이렌 다음의 아침. 송촌동 119 안전센터 구급대원 재하(서른한 살, 지어낸 인물)는 지난달 큰 교통사고 현장에 다녀온 뒤로 잠을 못 잔다. 사이렌이 울리면 손이 먼저 떨린다. 그래도 동료들 앞에선 웃는다. 상담은 약한 사람이 받는 거라고 생각한다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 대덕, 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 새벽 공원, 2장 반장의 이야기, 3장 걷는 약속, 4장 첫 상담, 5장 다시 사이렌. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 dawnmug(새벽 보온병, 버프).
   이벤트 sirenMorning {step, good, done, warm}
   API: KRPG.sirenMorning = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.sirenmorning.v1"  끄기 ?sirenmorning=0, 시험 ?sirenmorningany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sirenmorning=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.sirenmorning.v1", ANY = /[?&]sirenmorningany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["새벽 다섯 시, 송촌동 공원 철봉. 비번인 재하가 턱걸이를 하고 있다. 스무 개, 서른 개. 멈추지 않는다. 손바닥이 벗겨졌다. 멀리서 구급차 사이렌이 지나간다. 재하가 철봉을 놓친다. 떨어진 채 웃는다. \"아, 손이 미끄러워서요. 잠이 안 와서 나왔어요.\"", "5 a.m., the pull-up bar in a Songchon-dong park. Off duty, Jaeha is doing pull-ups. Twenty, thirty. Not stopping. Palms rubbed raw. An ambulance siren passes in the distance. Jaeha loses the grip, lands, and laughs. \"Ah, my hands slipped. Couldn't sleep, so I came out.\""],
      [[["옆 벤치에 앉아 보온병 커피를 나누고, 잠이 언제부터 안 왔는지만 묻는다", "Sit on the bench beside Jaeha, share coffee from a thermos, and ask only since when sleep stopped coming"], 1, ["재하가 컵을 두 손으로 쥔다. \"한 달쯤요. 큰 사고 현장 다녀오고부터. 눈 감으면 그 도로가 나와요.\" 한참 말이 없다. \"이 얘기 처음 해요. 센터에선 다들 그냥 넘기거든요. 다들 겪는 거니까.\" 하늘이 밝아 온다.", "Jaeha holds the cup in both hands. \"About a month. Since that big crash call. Close my eyes and I'm on that road.\" A long silence. \"First time I've said that. At the station everyone just moves on. Everyone goes through it.\" The sky starts to lighten."]],
       [["철봉 말고 공원 둘레를 같이 천천히 한 바퀴 걷자고 한다. 숨이 고르게 될 때까지", "Suggest a slow lap of the park together instead of the bar, until Jaeha's breathing evens out"], 1, ["한 바퀴. 재하 걸음이 처음엔 빠르다. 반 바퀴쯤에서 느려진다. 재하가 말한다. \"뛰거나 들거나 둘 중 하나만 했어요. 걷는 건 생각나서 싫었는데.\" 두 바퀴째, 재하가 하품을 한다. 한 달 만의 하품이라며 웃는다.", "One lap. Jaeha walks fast at first, then slows around the halfway point. \"I've only been running or lifting. Walking lets the thoughts in, so I hated it.\" On the second lap, Jaeha yawns and laughs that it's the first yawn in a month."]],
       [["\"그런 일 하시니까 역시 강하시네요\" 하고 턱걸이 개수를 같이 세 준다", "Say, \"You do that kind of work, so of course you're tough,\" and count the pull-ups along with Jaeha"], 0, ["재하가 웃으며 다시 매달린다. 마흔, 쉰. 손바닥에서 피가 난다. \"그쵸. 강해야죠.\" 재하가 손을 털고 간다. 그날 오후 근무에서 재하는 붕대 감은 손을 주머니에 넣고 다닌다.", "Jaeha laughs and hangs on again. Forty, fifty. The palms bleed. \"Right. Gotta be tough.\" Jaeha shakes out their hands and leaves. On that afternoon's shift, Jaeha keeps a bandaged hand in a pocket."]]]],
    [["송촌 119 안전센터 앞. 재하 근무 교대 시간. 탁 반장이 재하 붕대를 보고 눈을 가늘게 뜬다. 재하가 말한다. \"상담요? 그거 기록 남잖아요. 출동에서 빠지라고 할 거예요.\" 반장이 당신을 본다. 반장 표정이 무언가 말하고 싶어 한다.", "In front of the Songchon 119 safety center, at shift change. Captain Tak narrows their eyes at Jaeha's bandage. Jaeha says, \"Counseling? That goes on your record. They'll pull me off calls.\" The captain glances at you, looking like there's something they want to say."],
      [[["반장에게 혹시 비슷한 일을 겪은 적 있는지 재하 앞에서 물어봐 달라고 눈짓한다", "Signal to the captain to share, in front of Jaeha, whether they've ever been through something similar"], 1, ["반장이 의자를 당겨 앉는다. \"십이 년 전에 나도 그랬다. 석 달을 못 잤어. 상담 여덟 번 받았다. 기록? 그 뒤로 반장 됐다.\" 재하가 반장을 본다. 처음 듣는 이야기다. 반장이 말한다. \"말 안 해서 그렇지 이 센터 반은 받았어.\"", "The captain pulls up a chair. \"Twelve years ago, I was the same. Couldn't sleep for three months. Eight counseling sessions. My record? I made captain after that.\" Jaeha stares. Never heard this before. The captain says, \"Nobody talks about it, but half this station has gone.\""]],
       [["소방관 심리 상담이 비밀이 지켜지는지, 근무에 불이익이 있는지 재하와 같이 직접 알아본다", "Look up together with Jaeha whether firefighter counseling is confidential and whether it affects duty"], 1, ["안내문을 같이 읽는다. 상담 내용은 본인 동의 없이 알리지 않는다. 센터로 찾아오는 상담실도 있다. 재하가 마지막 줄에서 멈춘다. '혼자 버티는 것도 출동 기록에 남지 않습니다.' 재하가 피식 웃는다. \"이거 누가 썼어요.\"", "You read the guide together. Session contents aren't shared without consent. A mobile counseling room even comes to stations. Jaeha stops at the last line: \"Toughing it out alone doesn't go on your dispatch record either.\" Jaeha snorts. \"Who wrote this?\""]],
       [["상담 말고 오늘 저녁에 센터 사람들이랑 한잔하면서 털어 버리자고 한다", "Instead of counseling, suggest Jaeha shake it off over drinks with the station crew tonight"], 0, ["그날 밤 재하는 많이 마신다. 다들 웃는다. 새벽 세 시, 재하가 집 현관에 앉아 있다. 잠은 여전히 안 온다. 머리만 더 아프다. 다음 날 출동 대기 중 재하가 하품을 참다 눈이 빨개진다.", "That night Jaeha drinks a lot. Everyone laughs. At 3 a.m., Jaeha is sitting in the entryway at home. Still no sleep, just a worse headache. On standby the next day, Jaeha's eyes go red from fighting yawns."]]]],
    [["재하가 말한다. \"상담은 생각해 볼게요. 근데 그 전에 버틸 게 하나 필요해요. 매일 똑같은 거.\" 재하의 근무는 사흘에 한 번 밤을 샌다. 생활이 날마다 다르다.", "Jaeha says, \"I'll think about counseling. But before that I need something to hold onto. The same thing every day.\" Jaeha pulls an all-night shift every third day. No two days are alike."],
      [[["근무표에 맞춰 비번 날 아침마다 같은 시간, 같은 길을 같이 걷는 약속을 정한다", "Match the shift schedule and set a promise to walk the same route at the same time every off-duty morning"], 1, ["아침 일곱 시, 공원 둘레 두 바퀴, 끝나면 시장 두부집 콩국. 세 번째 약속 날, 재하가 먼저 와 있다. \"어젯밤 다섯 시간 잤어요. 중간에 한 번 깼는데 다시 잤어요.\" 콩국 그릇을 비우며 말한다. \"똑같은 게 이렇게 좋은 줄 몰랐어요.\"", "7 a.m., two laps of the park, then soy milk soup at the tofu shop in the market. On the third morning, Jaeha is already there. \"Slept five hours last night. Woke once, but fell back asleep.\" Finishing the bowl, Jaeha says, \"Didn't know the same thing every time could feel this good.\""]],
       ["friend", 1, ["친구가 걷기에 끼며 말한다. \"나 시험 기간에 숨이 안 쉬어져서 학교 상담 센터 갔었어.\" 재하가 걸음을 멈춘다. \"학생도 가요?\" \"응. 세 번. 처음엔 창피했는데 두 번째부터는 그냥 수다였어.\" 재하가 그 말을 한참 곱씹는다. 다음 날 재하가 묻는다. \"수다 같았다는 거, 진짜예요?\"", "Joining the walk, your friend says, \"During exams I couldn't breathe, so I went to the campus counseling center.\" Jaeha stops walking. \"Students go too?\" \"Yeah. Three times. Embarrassing at first, but from the second time it was just talking.\" Jaeha chews on that for a long time. The next day, Jaeha asks, \"The just-talking part. Is that true?\""]],
       [["잠이 안 오면 잠이 올 때까지 운동을 더 세게 해 보자고 한다", "If sleep won't come, suggest working out even harder until it does"], 0, ["재하가 철봉에 돌아간다. 새벽마다 한 시간. 몸은 지치는데 머리는 안 꺼진다. 일주일 뒤 재하가 출동 중 계단에서 발을 헛디딘다. 동료가 붙잡는다. 반장이 재하를 조용히 부른다.", "Jaeha goes back to the bar. An hour every dawn. The body is exhausted but the mind won't switch off. A week later, Jaeha misses a step on a stairwell during a call. A teammate catches Jaeha. The captain quietly calls Jaeha aside."]]]],
    [["첫 상담 날. 송촌 버스 정류장. 재하가 버스를 두 대 보낸다. \"오늘 말고 다음 주에 할까요. 오늘은 컨디션이 좋아서. 좋은 날에 가면 할 말이 없잖아요.\"", "The day of the first counseling session. The Songchon bus stop. Jaeha lets two buses go by. \"Maybe next week instead. I'm feeling good today. If I go on a good day, I won't have anything to say.\""],
      [[["상담실 건물 앞까지만 같이 가고, 끝나면 콩국 먹자고 약속한다", "Offer to go only as far as the building entrance, and promise soy milk soup afterward"], 1, ["세 번째 버스를 같이 탄다. 건물 앞. 재하가 들어간다. 오십 분. 나오는 재하 눈이 부어 있다. 그런데 어깨가 내려가 있다. \"그 도로 얘기 했어요. 처음부터 끝까지.\" 콩국 집에서 재하가 그릇을 비운다. \"다음 주 화요일로 예약했어요.\"", "You catch the third bus together. At the building entrance, Jaeha goes in. Fifty minutes. Jaeha comes out with puffy eyes, but shoulders lowered. \"I talked about that road. Start to finish.\" At the soup place, Jaeha clears the bowl. \"Booked next Tuesday.\""]],
       [["좋은 날에 가도 된다고, 좋은 날이라 할 수 있는 말도 있다고 말해 준다", "Say it's fine to go on a good day, and that some things can only be said on a good day"], 1, ["재하가 생각한다. \"좋은 날이라 할 수 있는 말.\" 버스가 온다. 재하가 탄다. 그날 저녁 문자. '좋은 날이라서 무서웠던 걸 처음으로 차분하게 말했어요. 상담 선생님이 오늘 같은 날을 기억하래요.'", "Jaeha thinks it over. \"Things you can only say on a good day.\" A bus arrives, and Jaeha gets on. That evening, a text: \"Because it was a good day, I talked about the scary part calmly for the first time. The counselor said to remember days like this.\""]],
       [["컨디션 좋다니 다행이라고, 다음 주에 가도 되겠다고 맞장구친다", "Agree that it's great Jaeha feels good, and that next week would be fine"], 0, ["재하가 예약을 미룬다. 다음 주엔 야간 근무가 겹친다. 그다음 주엔 동료 결혼식이 있다. 한 달이 지난다. 재하의 새벽 문자가 다시 온다. '다섯 시. 철봉.'", "Jaeha pushes back the appointment. Next week clashes with a night shift. The week after, a colleague's wedding. A month goes by. Jaeha's dawn texts start again: \"5 a.m. Pull-up bar.\""]]]],
    [["석 달 뒤. 송촌 119 안전센터 마당. 출동 벨이 울린다. 재하가 구급차에 오른다. 사이렌이 켜진다. 재하 손이 조금 떨린다. 재하가 숨을 네 번 쉬고 운전석 옆자리 문을 닫는다. 그날 저녁 재하가 공원에 온다.", "Three months later, the yard of the Songchon 119 safety center. The dispatch bell rings. Jaeha climbs into the ambulance, and the siren comes on. Jaeha's hands shake a little. Jaeha takes four breaths and closes the passenger door. That evening, Jaeha comes to the park."],
      [[["재하가 센터 동료들에게 자기 이야기를 해 볼 자리를 반장과 함께 만든다", "Work with the captain to make space for Jaeha to share the experience with the station crew"], 1, ["회의실, 열두 명. 재하가 말한다. \"한 달 못 잤고, 상담 여섯 번 받았어요. 지금은 다섯 시간 자요.\" 아무도 웃지 않는다. 끝나고 막내 대원이 재하에게 따로 온다. \"저도 그 사고 현장 같이 갔었잖아요. 저도요.\" 재하가 상담실 안내문을 반으로 접어 건넨다.", "A meeting room, twelve people. Jaeha says, \"Couldn't sleep for a month, went to counseling six times. Now I get five hours.\" No one laughs. Afterward the youngest crew member comes over privately. \"I was at that crash too. Me too.\" Jaeha folds the counseling guide in half and hands it over."]],
       [["송촌 초등학교 소방 안전 교실에 재하가 강사로 나가 보게 권한다. 사이렌이 무섭지 않은 이야기로", "Encourage Jaeha to teach at the Songchon elementary school fire safety class, with a story about sirens not being scary"], 1, ["아이들이 묻는다. \"사이렌 무서워요?\" 재하가 웃는다. \"가끔. 그럼 숨을 네 번 쉬어.\" 아이 서른 명이 같이 숨을 네 번 쉰다. 재하가 구급차 사이렌을 아주 짧게 켠다. 아이들이 환호한다. 재하가 나오며 말한다. \"오늘 사이렌은 좋은 소리였어요.\"", "The kids ask, \"Are sirens scary?\" Jaeha laughs. \"Sometimes. Then I take four breaths.\" Thirty kids take four breaths together. Jaeha flicks the ambulance siren on for just a second. The kids cheer. Walking out, Jaeha says, \"Today the siren was a good sound.\""]],
       [["이제 다 나았으니 상담은 그만 다녀도 되겠다고 말한다", "Say Jaeha's all better now, so counseling can stop"], 0, ["재하가 머뭇거린다. \"선생님은 열 번은 채우자던데.\" 당신 말에 재하가 일곱 번째에서 그만둔다. 겨울, 또 큰 사고 현장. 그 주 재하의 새벽 문자. '다섯 시. 다시 시작해야 할 것 같아요.'", "Jaeha hesitates. \"The counselor said to finish ten.\" Taking your word, Jaeha stops after the seventh. In winter, another big crash call. That week, Jaeha's dawn text: \"5 a.m. I think I need to start again.\""]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.dawnmug) K.bag.ITEMS.dawnmug = { ic: "🌄", n: ["새벽 보온병", "The dawn thermos"], price: 0, buff: 10, d: ["재하와 새벽마다 나눠 마신 커피 보온병. 들고 있으면 10분 동안 XP +10%.", "The thermos you shared with Jaeha on dawn walks. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sir:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("sirenmorning:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌄 새벽 다섯 시 송촌동 공원 철봉, 구급대원 재하가 턱걸이를 멈추지 않는다. 멀리 사이렌이 지나가자 손이 미끄러진다.", "🌄 5 a.m. at the Songchon-dong park pull-up bar, paramedic Jaeha won't stop doing pull-ups. A distant siren passes, and Jaeha's grip slips."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "sirenmorning"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("dawnmug", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("사이렌 다음의 아침", "The Morning After the Siren"));
      if (good) K.life?.add?.("social", 8);
      K.emit("sirenMorning", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌄", color: "#fed7aa", t: L("사이렌 다음의 아침", "The Morning After the Siren"), m: L(`${S.step + 1}/${N}장, 송촌동 공원과 119 안전센터`, `Chapter ${S.step + 1}/${N}, A Songchon-dong park and the 119 safety center`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sirenmorning"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌄 사이렌 다음의 아침", "🌄 The Morning After the Siren"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌 119 안전센터 게시판에 손글씨 한 줄. '혼자 버티는 것도 출동 기록에 남지 않습니다. 찾아오는 상담실 매달 둘째 주.'", "One handwritten line on the Songchon 119 safety center board: \"Toughing it out alone doesn't go on your dispatch record either. Mobile counseling room, second week of every month.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대덕, 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daedeok or Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsi:" + S.step + a) - mix("orsi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "sirenmorning-done";
            p.append(el("p", null, res.gift ? L("재하가 보온병 하나를 건넨다. \"새벽에 같이 걸어 줘서요. 이젠 혼자 걸을 때도 들고 나가요.\"", "Jaeha hands over a thermos. \"For walking with me at dawn. I take one even when I walk alone now.\"") : L("재하가 숨을 네 번 쉬고 웃는다. \"이거 알려 준 거 고마워요. 아이들한테도 가르쳤어요.\"", "Jaeha takes four breaths and smiles. \"Thanks for that. I taught it to the kids too.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.sirenMorning = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
