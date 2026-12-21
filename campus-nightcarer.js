/* campus-nightcarer.js: 🌜 새벽 세 시의 간병인. 대전역 근처 병원 6층, 예순두 살 간병인 금화(지어낸 인물)는 중국 연변에서 온 동포다. 뇌졸중으로 입원한 만수 할아버지 곁에서 삼 주째 하루도 쉬지 못했다. 만수 할아버지의 자식 해랑은 금화 말투가 거칠다며 간병인을 바꾸겠다고 한다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 대전역, 중앙시장(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 말투, 2장 하루 쉬기, 3장 두 시간, 4장 공책, 5장 퇴원 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 carebook(간병 공책, 버프).
   이벤트 nightCarer {step, good, done, warm}
   API: KRPG.nightCarer = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.nightcarer.v1"  끄기 ?nightcarer=0, 시험 ?nightcarerany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]nightcarer=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.nightcarer.v1", ANY = /[?&]nightcarerany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["새벽 세 시, 병원 6층 휴게실. 금화가 서서 식은 도시락을 먹는다. 앉으면 잠들까 봐서다. 복도에서 해랑의 전화 목소리가 들린다. \"말투가 너무 세. 아빠한테 소리 지르는 것 같다니까. 다른 사람으로 바꿔 줘요.\" 금화가 숟가락을 내려놓는다.", "3 a.m., the sixth-floor break room of a hospital near Daejeon Station. Geumhwa eats a cold boxed meal standing up, afraid of falling asleep if they sit. From the hallway comes Haerang's voice on the phone: \"The way they talk is too harsh. It sounds like they're yelling at Dad. Send someone else.\" Geumhwa puts down the spoon."],
      [[["금화 옆에 앉아 만수 할아버지를 어떻게 돌보고 있는지 이야기를 듣는다", "Sit down next to Geumhwa and listen to how they've been caring for Grandpa Mansu"], 1, ["금화가 말한다. 연변 말이라 끝이 세게 올라간다. \"할아버지 오른쪽 귀가 안 들리오. 그래서 왼쪽에서 크게 말하오. 두 시간마다 몸 돌리고, 밥은 반 숟가락씩.\" 소리가 커서 화난 것 같지만 내용은 다정하다. 금화가 웃는다. \"내 말이 원래 이렇소. 화난 거 아니오.\"", "Geumhwa explains. In the Yanbian accent, sentence endings rise sharply. \"Grandpa's right ear doesn't hear. So I speak loudly on the left. Turn the body every two hours, food half a spoon at a time.\" It's loud enough to sound angry, but every word is kind. Geumhwa smiles. \"This is just how I talk. Not angry.\""]],
       [["해랑에게 말투 말고 금화가 실제로 하는 일을 하루만 옆에서 보자고 청한다", "Ask Haerang to set aside the accent for one day and watch what Geumhwa actually does"], 1, ["해랑이 마지못해 반나절 병실에 있는다. 금화가 아빠 왼쪽에서 크게 말한다. 아빠가 처음으로 대답한다. 금화가 아빠 발톱을 깎고, 등에 로션을 바르고, 휴대폰에서 옛 노래를 튼다. 해랑이 복도에서 말한다. \"오른쪽 귀 안 들리는 거, 나도 몰랐어요.\"", "Reluctantly, Haerang spends half a day in the room. Geumhwa speaks loudly on Dad's left side, and Dad answers for the first time. Geumhwa trims Dad's toenails, rubs lotion on Dad's back and plays an old song on a phone. In the hallway Haerang says, \"I didn't know Dad's right ear was gone either.\""]],
       [["금화에게 서울 말투로 조금 부드럽게 바꿔 보면 오해가 덜할 거라고 조언한다", "Advise Geumhwa to soften things by trying to talk more like Seoul speech, to avoid misunderstandings"], 0, ["금화가 고개를 끄덕인다. 다음 날부터 작게 말한다. 끝을 내린다. 그런데 만수 할아버지 오른쪽 귀는 안 들린다. 작은 소리를 못 알아듣는다. 할아버지가 짜증을 낸다. 해랑이 말한다. \"봐요, 아빠가 싫어하잖아요.\" 금화는 아무 말도 하지 않게 된다.", "Geumhwa nods. From the next day, Geumhwa speaks softly, endings lowered. But Grandpa Mansu's right ear can't hear, and the quiet voice doesn't get through. Grandpa gets irritable. Haerang says, \"See? Dad doesn't like it.\" Geumhwa stops talking altogether."]]]],
    [["금화 눈이 빨갛다. 삼 주 동안 보호자 간이침대에서 잤다. 밤에 할아버지가 세 번 깬다. 금화가 말한다. \"하루만 자고 싶소. 근데 내가 빠지면 할아버지 누가 돌리오.\"", "Geumhwa's eyes are red. Three weeks on a fold-out cot. Grandpa wakes three times a night. Geumhwa says, \"I want to sleep just one day. But if I'm gone, who'll turn Grandpa?\""],
      [[["해랑과 금화가 같이 일주일에 하루 쉬는 날을 정하고, 그날은 해랑이 병원에 오게 한다", "Have Haerang and Geumhwa agree on one day off a week, with Haerang coming in that day"], 1, ["해랑이 달력을 본다. \"토요일은 제가 올게요.\" 금화가 해랑에게 공책을 건넨다. 두 시간마다 돌리기, 왼쪽에서 말하기, 물은 걸쭉하게. 토요일, 금화는 대전역 근처 고시원 방에서 열네 시간을 잔다. 일요일 아침 금화가 말한다. \"하늘이 노랗지 않소.\"", "Haerang checks the calendar. \"I'll come Saturdays.\" Geumhwa hands Haerang a notebook: turn every two hours, speak on the left, thicken the water. On Saturday, Geumhwa sleeps fourteen hours in a tiny rented room near Daejeon Station. Sunday morning: \"The sky's not yellow anymore.\""]],
       [["병원 간병 지원 제도나 교대 간병인을 쓸 수 있는지 간호사실에 같이 물어본다", "Ask at the nurses' station together whether there's hospital care support or a relief caregiver option"], 1, ["간호사가 알려 준다. 간호 인력이 같이 보는 통합 병동 자리가 다음 주에 난다고. 그리고 하루짜리 교대 간병인 연락처. 금화가 연락처를 손바닥에 적는다. \"이런 거 있는 줄 몰랐소. 아무도 말 안 해 주니까.\"", "The nurse explains: a bed opens next week in the integrated ward, where nursing staff share the care. And here's a number for one-day relief caregivers. Geumhwa writes the number on their palm. \"Didn't know this existed. Nobody ever tells you.\""]],
       [["간병비를 조금 더 드릴 테니 퇴원 때까지만 계속 버텨 달라고 해랑 대신 부탁한다", "On Haerang's behalf, ask Geumhwa to hang on till discharge in exchange for a bit more pay"], 0, ["금화가 고개를 끄덕인다. 돈이 필요하다. 넷째 주 새벽, 금화가 할아버지를 돌리다 허리를 삐끗한다. 금화가 바닥에 주저앉는다. 할아버지가 놀라서 소리를 지른다. 그날 금화는 처음으로 병원 응급실에 환자로 간다.", "Geumhwa nods; they need the money. One dawn in the fourth week, Geumhwa wrenches their back turning Grandpa and sinks to the floor. Grandpa cries out in alarm. That day Geumhwa goes to the ER for the first time, as a patient."]]]],
    [["금화가 휴대폰을 본다. 연변에 있는 손주가 영상 통화를 걸어 온다. 금화가 받지 못한다. 할아버지가 지금 막 깼다. 금화가 말한다. \"애 얼굴 본 지 한 달이오. 시간이 맞지를 않소.\"", "Geumhwa looks at the phone. A grandkid in Yanbian is video-calling. Geumhwa can't pick up; Grandpa has just woken. \"Haven't seen the kid's face in a month. The timing never works.\""],
      [[["두 시간 동안 만수 할아버지 곁을 대신 지킬 테니 휴게실에서 통화하시라고 한다", "Offer to sit with Grandpa Mansu for two hours so Geumhwa can make the call in the break room"], 1, ["금화가 휴게실에서 통화한다. 문틈으로 연변 말과 웃음소리가 들린다. 당신은 할아버지 왼쪽에서 크게 신문을 읽는다. 할아버지가 야구 기사에서 웃는다. 두 시간 뒤 금화가 돌아온다. 눈이 젖었다. \"손주가 이가 빠졌소. 앞니 두 개.\"", "Geumhwa calls from the break room. Through the gap in the door come the Yanbian dialect and laughter. You read the newspaper loudly on Grandpa's left side. Grandpa laughs at a baseball story. Two hours later Geumhwa returns, eyes wet. \"The kid lost teeth. Two front ones.\""]],
       ["friend", 1, ["친구가 노트북을 가져온다. 셋이 병실 창가에 앉는다. 금화 손주와 영상 통화. 친구가 화면을 할아버지 쪽으로 돌린다. 손주가 연변 말로 \"할아버지 안녕하세요!\" 한다. 만수 할아버지가 왼손을 흔든다. 손주가 노래를 부른다. 병실 사람들이 다 웃는다. 친구가 말한다. \"이 병실 오늘 제일 시끄럽다.\"", "Your friend brings a laptop. The three of you sit by the window for a video call with Geumhwa's grandkid. Your friend turns the screen toward Grandpa Mansu. The grandkid says in Yanbian dialect, \"Hello, Grandpa!\" Grandpa waves with the left hand. The grandkid sings. Everyone in the room laughs. Your friend says, \"Loudest room on the floor today.\""]],
       [["할아버지가 깨어 있을 땐 통화를 미루는 게 간병인 도리라고 말한다", "Say a caregiver's duty is to hold off on calls while Grandpa's awake"], 0, ["금화가 휴대폰을 엎는다. 손주 전화가 세 번 더 오다 끊긴다. 그날 밤 금화가 혼자 복도 끝 창가에 서 있다. 금화가 말한다. \"연변에선 내가 할머니인데, 여기선 그냥 간병인이오.\"", "Geumhwa turns the phone face down. The grandkid calls three more times, then stops. That night Geumhwa stands alone by the window at the end of the hallway. \"Back in Yanbian I'm a grandma. Here I'm just the caregiver.\""]]]],
    [["재활 치료 시작. 만수 할아버지가 왼손으로 숟가락을 든다. 떨어뜨린다. 해랑이 말한다. \"아빠가 뭘 좋아하는지 저도 잘 몰라요. 바빠서 이십 년 동안 명절에만 봤거든요.\" 금화가 공책을 들고 있다.", "Rehab begins. Grandpa Mansu lifts a spoon with the left hand and drops it. Haerang says, \"I don't really know what Dad likes. I've been busy; for twenty years I only saw Dad on holidays.\" Geumhwa is holding a notebook."],
      [[["금화가 삼 주 동안 적은 공책을 해랑에게 보여 주며 아빠 이야기를 들려주게 한다", "Let Geumhwa show Haerang the three weeks of notes and share what they've learned about Dad"], 1, ["공책엔 금화 글씨가 빼곡하다. '옛날 야구 이야기 좋아함. 대전 팀.' '된장국 좋아함, 두부 크게.' '밤에 화장실 가는 꿈을 꿈.' '해랑 이름 부름. 세 번.' 해랑이 마지막 줄에서 멈춘다. \"저를 불렀어요?\" 금화가 끄덕인다. \"밤마다 부르오.\"", "The notebook is packed with Geumhwa's handwriting. \"Likes old baseball stories. Daejeon team.\" \"Likes soybean soup, tofu cut big.\" \"Dreams about going to the bathroom at night.\" \"Calls Haerang's name. Three times.\" Haerang stops at the last line. \"Dad called for me?\" Geumhwa nods. \"Every night.\""]],
       [["재활 시간에 해랑과 금화가 같이 할아버지 옆에 서서 숟가락 연습을 돕게 한다", "During rehab, have Haerang and Geumhwa stand together beside Grandpa and help with spoon practice"], 1, ["금화가 왼쪽에서 크게 센다. \"하나, 둘!\" 해랑이 오른쪽에서 그릇을 받친다. 할아버지가 숟가락을 입까지 가져간다. 된장국 한 숟가락. 할아버지가 해랑을 본다. 또렷하게 말한다. \"해랑아.\" 해랑이 금화를 본다. 금화가 고개를 끄덕인다. 둘 다 운다.", "Geumhwa counts loudly from the left. \"One, two!\" Haerang steadies the bowl from the right. Grandpa brings the spoon to their mouth: one spoonful of soybean soup. Grandpa looks at Haerang and says, clearly, \"Haerang.\" Haerang looks at Geumhwa. Geumhwa nods. Both of them cry."]],
       [["간병 규칙표를 당신이 대신 깔끔하게 만들어 벽에 붙여 주겠다고 한다", "Offer to make a neat care-rules chart yourself and stick it on the wall for them"], 0, ["표는 깔끔하다. 시간, 약, 자세. 그런데 '왼쪽에서 크게'와 '두부 크게'는 빠졌다. 금화 공책은 서랍으로 들어간다. 해랑은 표만 본다. 주말에 해랑이 오른쪽에서 조용히 말을 건다. 할아버지가 대답하지 않는다.", "The chart is neat: times, medicines, positions. But \"speak loudly on the left\" and \"cut the tofu big\" didn't make it in. Geumhwa's notebook goes into a drawer, and Haerang only reads the chart. On the weekend, Haerang talks quietly from the right. Grandpa doesn't answer."]]]],
    [["퇴원 날. 만수 할아버지는 요양 시설 대신 해랑 집 근처로 가서 재활을 이어 가기로 했다. 병원 1층 로비. 금화가 짐 가방 하나를 든다. 다음 환자는 아직 없다. 금화가 말한다. \"한 달 만에 고시원 가오.\"", "Discharge day. Grandpa Mansu will continue rehab near Haerang's home instead of going to a care facility. The hospital lobby. Geumhwa carries a single bag. No next patient yet. \"Back to my little room for the first time in a month.\""],
      [[["해랑과 만수 할아버지가 금화에게 직접 고마움을 전할 시간을 만들고, 기다린다", "Make time for Haerang and Grandpa Mansu to thank Geumhwa directly, and wait"], 1, ["할아버지가 휠체어에서 왼손을 내민다. 금화가 잡는다. 할아버지가 말한다. 천천히. \"고... 맙소.\" 연변 말투다. 금화가 웃음을 터뜨린다. 해랑이 봉투와 함께 공책을 돌려준다. 맨 뒷장에 해랑 글씨. '금화 선생님 말투, 아빠가 제일 잘 알아들었어요.'", "From the wheelchair, Grandpa holds out the left hand. Geumhwa takes it. Slowly, Grandpa says, \"Thank... ye.\" In a Yanbian accent. Geumhwa bursts out laughing. Haerang returns the notebook along with an envelope. On the last page, in Haerang's writing: \"Teacher Geumhwa, Dad understood your voice best.\""]],
       [["금화가 늘 말하던 요양보호사 자격 시험을 이번엔 준비해 보자고 교재를 같이 찾는다", "Look up study materials with Geumhwa for the care worker certification exam Geumhwa always talks about"], 1, ["대전역 근처 교육원. 외국 국적 동포도 교육을 받고 시험을 볼 수 있다. 저녁반이 있다. 금화가 신청서를 쓴다. 이름 칸에 또박또박. \"자격증 있으면 쉬는 날도 정해져 있다오.\" 금화가 교재를 가방에 넣는다. 짐 가방이 조금 무거워졌다.", "A training center near Daejeon Station. Overseas Koreans with foreign citizenship can take the course and the exam, and there's an evening class. Geumhwa fills out the form, writing their name carefully. \"With the certificate, days off are fixed.\" Geumhwa puts the textbook in the bag. It's a little heavier now."]],
       [["쉬면 돈이 끊기니 바로 다음 환자를 소개해 드리겠다고 한다", "Say resting means no income, so offer to introduce the next patient right away"], 0, ["금화가 웃는다. \"고맙소.\" 그날 오후 금화는 같은 병원 8층으로 올라간다. 고시원 방은 또 비어 있다. 손주 영상 통화가 저녁에 온다. 금화는 이번에도 받지 못한다.", "Geumhwa smiles. \"Thank ye.\" That afternoon Geumhwa heads up to the eighth floor of the same hospital. The little rented room stays empty again. The grandkid video-calls in the evening. Once again, Geumhwa can't pick up."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.carebook) K.bag.ITEMS.carebook = { ic: "🌜", n: ["간병 공책", "The care notebook"], price: 0, buff: 10, d: ["금화의 간병 공책 한 장을 베낀 것. '왼쪽에서 크게, 두부는 크게.' 들고 있으면 10분 동안 XP +10%.", "A copied page from Geumhwa's care notebook: \"Speak loudly on the left. Cut the tofu big.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("nig:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("nightcarer:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌜 새벽 세 시 병원 6층 휴게실, 간병인 금화가 서서 식은 도시락을 먹는다. 복도에서 들리는 목소리. \"말투가 너무 세. 다른 사람으로 바꿔 줘요.\"", "🌜 3 a.m. in a hospital's sixth-floor break room, caregiver Geumhwa eats a cold meal standing up. A voice in the hallway: \"The way they talk is too harsh. Send someone else.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "nightcarer"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("carebook", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("새벽 세 시의 간병인", "The 3 A.M. Caregiver"));
      if (good) K.life?.add?.("social", 8);
      K.emit("nightCarer", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌜", color: "#ddd6fe", t: L("새벽 세 시의 간병인", "The 3 A.M. Caregiver"), m: L(`${S.step + 1}/${N}장, 대전역 근처 병원 6층`, `Chapter ${S.step + 1}/${N}, The sixth floor of a hospital near Daejeon Station`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "nightcarer"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌜 새벽 세 시의 간병인", "🌜 The 3 A.M. Caregiver"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("병원 6층 간호사실 옆 게시판에 새 안내. '간병인 교대 연락처, 통합 병동 문의. 말투보다 손을 봐 주세요.'", "A new notice on the board by the sixth-floor nurses' station: \"Relief caregiver contacts and integrated ward inquiries. Look at the hands, not the accent.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orni:" + S.step + a) - mix("orni:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "nightcarer-done";
            p.append(el("p", null, res.gift ? L("금화가 공책 한 장을 찢어 건넨다. \"할아버지 돌보는 법이오. 누구 돌볼 일 있으면 보오.\"", "Geumhwa tears out a notebook page and hands it over. \"How to look after Grandpa. If you ever care for someone, read it.\"") : L("금화가 크게 웃는다. \"내 말 끝까지 들어 준 사람, 고맙소. 화난 거 아니었소.\"", "Geumhwa laughs loudly. \"Thanks for hearing me out to the end. I was never angry.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.nightCarer = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
