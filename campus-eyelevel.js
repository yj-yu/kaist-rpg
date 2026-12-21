/* campus-eyelevel.js: ⚕️ 눈높이 약국. 송촌동 오래된 약국에 새로 온 스물여덟 살 해밀 약사(지어낸 인물)는 연골무형성증으로 키가 128cm다. 일흔 살 두봉 약사님(지어낸 인물)은 올해 약국을 해밀에게 넘기고 은퇴하려 한다. 계산대는 해밀 머리보다 높다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 계산대 너머의 손님, 2장 높은 약장, 3장 동네 단톡방 사진, 4장 계산대 고치기, 5장 새 간판 다는 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 pillcase(눈높이 약통, 버프).
   이벤트 eyeLevel {step, good, done, warm}
   API: KRPG.eyeLevel = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.eyelevel.v1"  끄기 ?eyelevel=0, 시험 ?eyelevelany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]eyelevel=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.eyelevel.v1", ANY = /[?&]eyelevelany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["송촌동 골목 약국. 감기약을 사러 들어가니 앞 손님 할아버지가 계산대 너머를 기웃거린다. \"약사님 어디 갔어? 아무도 없네.\" 계산대 안쪽, 나무 상자를 딛고 선 해밀 약사가 처방전을 들고 있다. \"여기 있어요, 어르신.\" 할아버지는 못 들었는지 안쪽 방을 향해 소리친다. \"두봉 씨!\"", "A pharmacy in a Songchon-dong alley. You come in for cold medicine. The grandpa ahead of you is craning over the counter. \"Where's the pharmacist? Nobody's here.\" Behind the counter, standing on a wooden crate, pharmacist Haemil holds the prescription. \"Right here.\" Grandpa doesn't seem to hear, and calls toward the back room. \"Dubong!\""],
      [[["할아버지에게 \"이분이 약사님이세요\" 하고 한 걸음 물러나, 설명은 해밀이 하게 둔다", "Tell Grandpa, \"This is the pharmacist,\" then step back and let Haemil do the explaining"], 1, ["할아버지가 내려다본다. 잠깐 말이 없다. 해밀이 약 봉투를 펴고 하루 세 번, 식후 삼십 분을 짚어 준다. 또박또박. 할아버지가 고개를 끄덕인다. \"젊은 약사님이 설명을 잘하네.\" 나가면서 한 번 더 돌아본다. \"고마워요, 약사님.\" 해밀이 상자에서 내려와 숨을 내쉰다.", "Grandpa looks down. Silence for a moment. Haemil opens the medicine envelope and points it out: three times a day, thirty minutes after meals. Clear and steady. Grandpa nods. \"The young pharmacist explains things well.\" At the door, Grandpa turns back once more. \"Thank you, pharmacist.\" Haemil steps down off the crate and lets out a breath."]],
       [["해밀에게, 계산대 밖 의자에서 손님과 마주 앉아 설명해 보면 어떠냐고 묻는다", "Ask Haemil whether explaining from the chairs outside the counter, face to face with customers, might work"], 1, ["해밀이 계산대 문을 열고 나와 손님 의자 옆 작은 의자에 앉는다. 눈높이가 맞는다. 할아버지가 처음으로 해밀 얼굴을 본다. \"아이고, 여기 계셨구나.\" 설명이 끝나자 할아버지가 혈압약 이야기까지 꺼낸다. 해밀이 웃는다. \"이 자리, 계속 써야겠어요.\"", "Haemil opens the counter gate, comes out, and sits on a small chair beside the customer seats. Eye to eye. For the first time, Grandpa sees Haemil's face. \"Oh, there you are.\" When the explanation is done, Grandpa brings up blood pressure pills too. Haemil laughs. \"I should keep using this spot.\""]],
       [["안쪽 방에 가서 두봉 약사님을 불러다 드린다", "Go to the back room and fetch Pharmacist Dubong for Grandpa"], 0, ["두봉 약사님이 나와서 머쓱하게 웃는다. \"해밀 약사가 다 하는데.\" 할아버지는 두봉 약사님에게만 고맙다고 한다. 해밀은 상자 위에서 처방전을 내려놓고 조용히 약장 쪽으로 돌아선다. 그날 오후 내내 해밀은 계산대 앞에 나오지 않는다.", "Pharmacist Dubong comes out with an awkward smile. \"Haemil handles all of it.\" Grandpa thanks only Dubong. Haemil sets the prescription down from atop the crate and quietly turns toward the shelves. For the rest of the afternoon, Haemil doesn't come to the counter."]]]],
    [["점심시간. 해밀이 사다리를 끌고 와 약장 맨 위 서랍을 연다. 사다리가 흔들린다. 두봉 약사님이 달려온다. \"위 칸은 내가 꺼내 줄게. 그냥 그렇게 하자.\" 해밀이 사다리 위에서 멈춘다. \"약사님 은퇴하시면요?\"", "Lunchtime. Haemil drags a ladder over and opens the top drawer of the medicine cabinet. The ladder wobbles. Pharmacist Dubong rushes over. \"I'll get the top ones for you. Let's just do it that way.\" Haemil stops on the ladder. \"And when you retire?\""],
      [[["지난 석 달 처방 기록으로 자주 나가는 약을 세어, 해밀 손이 닿는 칸으로 옮기자고 한다", "Suggest counting the most-dispensed medicines from the last three months of prescriptions and moving them to shelves Haemil can reach"], 1, ["셋이 저녁까지 센다. 혈압약, 당뇨약, 위장약, 감기약. 자주 나가는 마흔 가지가 아래 세 칸에 다 들어간다. 맨 위 칸엔 한 달에 한 번 나갈까 말까 한 약만 남는다. 두봉 약사님이 말한다. \"사십 년 동안 이 순서 그대로였는데, 이게 더 빠르네.\"", "The three of you count until evening. Blood pressure pills, diabetes pills, stomach medicine, cold medicine. The forty most common all fit into the bottom three rows. Only the once-a-month medicines stay at the top. Pharmacist Dubong says, \"Forty years in the same order, and this is faster.\""]],
       [["손잡이 달린 바퀴 잠금 발판을 같이 골라, 해밀이 직접 써 보고 정하게 한다", "Pick out a locking step stool with a handrail together, and let Haemil try it and decide"], 1, ["의료기 가게에서 발판 세 개를 놓고 해밀이 올라가 본다. 둘째 것이 안 흔들린다. 바퀴를 잠그면 꿈쩍도 안 한다. 해밀이 맨 위 서랍을 혼자 연다. 두봉 약사님이 사다리를 창고에 넣으며 말한다. \"이건 이제 내 거 하지 뭐.\"", "At a medical supply shop, Haemil tries three step stools. The second doesn't wobble. With the wheels locked, it doesn't budge. Haemil opens the top drawer alone. Pharmacist Dubong carries the ladder to the storeroom. \"I'll just keep this one for myself, then.\""]],
       [["두봉 약사님 말대로 위 칸은 두봉 약사님이 맡는 게 안전하겠다고 한다", "Agree with Pharmacist Dubong that it's safer for Dubong to handle the top shelves"], 0, ["해밀이 사다리에서 내려온다. \"네, 그럼.\" 그 주 내내 해밀은 위 칸 약이 필요할 때마다 두봉 약사님을 부른다. 금요일, 두봉 약사님이 병원에 간 사이 위 칸 약이 필요한 처방전이 들어온다. 해밀이 손님에게 사과한다. \"내일 다시 와 주실 수 있을까요.\"", "Haemil climbs down. \"Okay, then.\" All week, Haemil calls Dubong whenever a top-shelf medicine is needed. On Friday, while Dubong is at the hospital, a prescription comes in that needs one. Haemil apologizes to the customer. \"Could you come back tomorrow?\""]]]],
    [["송촌 아파트 단톡방에 사진이 올라왔다. 계산대 위로 해밀 머리만 보이는 사진. '약국에 애가 약 짓고 있던데 괜찮은 거임?' 댓글이 줄줄이 달린다. 해밀이 휴대폰을 엎어 놓는다. 그때 약국 문이 열리고, 사진 올린 사람 아이가 엄마 손을 잡고 들어와 해밀을 빤히 본다. \"왜 작아요?\"", "A photo goes up in the Songchon apartment group chat. Just the top of Haemil's head above the counter. \"Some kid is making medicine at the pharmacy, is that okay??\" Comments pile up. Haemil turns the phone face down. Then the door opens, and the poster's child walks in holding Mom's hand and stares at Haemil. \"Why are you small?\""],
      [[["엄마가 아이를 혼내기 전에, 해밀이 직접 대답할 수 있게 잠깐 기다린다", "Before Mom can scold the child, wait a moment so Haemil can answer directly"], 1, ["해밀이 계산대 밖으로 나와 쪼그려 앉는다. \"뼈가 자라는 방식이 좀 달라서 그래. 대신 약 이름은 엄청 많이 알아.\" 아이가 묻는다. \"제일 쓴 약은 뭐예요?\" 둘이 한참 쓴 약 이야기를 한다. 엄마가 휴대폰을 꺼내 단톡방 사진을 지운다. \"제가 잘 모르고 올렸어요. 죄송해요, 약사님.\"", "Haemil comes out from behind the counter and crouches down. \"My bones grow a little differently. But I know a whole lot of medicine names.\" The child asks, \"What's the bitterest medicine?\" The two of them talk about bitter medicine for a while. Mom takes out a phone and deletes the photo from the group chat. \"I posted it without knowing. I'm sorry, pharmacist.\""]],
       ["friend", 1, ["친구가 해밀과 약국 문에 붙일 인사 쪽지를 같이 쓰자고 한다. '송촌 약국 새 약사 해밀입니다. 약대 6년, 약사 면허 3년 차. 키는 128cm, 설명은 길게 합니다.' 해밀이 마지막 줄을 직접 덧붙인다. 친구가 쪽지 사진을 단톡방에 올린다. 그날 밤 댓글이 바뀐다. '설명 길게 해 주는 약사님 귀하다.'", "Your friend suggests writing a greeting note with Haemil for the pharmacy door. \"I'm Haemil, the new pharmacist at Songchon Pharmacy. Six years of pharmacy school, third year licensed. 128 cm tall, long explanations.\" Haemil adds that last line personally. Your friend posts a photo of the note to the group chat. That night the comments change. \"A pharmacist who explains things properly is rare.\""]],
       [["단톡방에 들어가 사진 올린 사람을 공개적으로 꾸짖는 긴 글을 쓴다", "Join the group chat and write a long post publicly scolding whoever posted the photo"], 0, ["글이 퍼진다. 편이 갈린다. 해밀 이야기는 사라지고 누가 더 무례했냐는 말싸움만 남는다. 다음 날 해밀이 말한다. \"제 일인데, 저는 한마디도 안 했네요.\" 그 주에 약국 손님이 줄어든다.", "The post spreads. Sides form. Haemil disappears from the conversation, and all that's left is an argument about who was ruder. The next day Haemil says, \"It was about me, and I never said a word.\" That week, fewer customers come in."]]]],
    [["두봉 약사님이 은퇴 날짜를 정했다. 해밀이 약국을 맡는다. 문제는 계산대다. 인테리어 업자가 말한다. \"계산대 낮추면 손님들이 허리 숙여야 해요. 약사님 의자만 높이 올려 드릴게요.\" 해밀이 높은 의자를 올려다본다.", "Pharmacist Dubong has set a retirement date. Haemil will take over the pharmacy. The problem is the counter. The contractor says, \"If you lower the counter, customers will have to bend over. I'll just raise the pharmacist's chair.\" Haemil looks up at the tall chair."],
      [[["계산대를 두 높이로 나누자고 한다. 한쪽은 서서, 한쪽은 앉아서 이야기하는 낮은 쪽", "Suggest splitting the counter into two heights: one side for standing, and a lower side for sitting and talking"], 1, ["업자가 도면을 다시 그린다. 낮은 쪽에 의자 둘. 공사 첫날, 휠체어를 탄 동네 주민이 지나가다 묻는다. \"여기 낮은 데로 와도 돼요? 높은 계산대는 처방전 내밀기도 힘들었는데.\" 해밀이 답한다. \"네, 여기가 제 자리예요.\"", "The contractor redraws the plan. Two chairs on the low side. On the first day of work, a neighbor in a wheelchair rolls by and asks, \"Can I come to the low side? Handing over prescriptions at the high counter was always a struggle.\" Haemil answers, \"Yes. That's my spot.\""]],
       [["복약 상담은 계산대 대신 한쪽 구석 탁자에서 앉아서 하자고 한다", "Suggest moving medication counseling from the counter to a table in the corner, everyone seated"], 1, ["작은 둥근 탁자 하나, 의자 셋. 두봉 약사님이 사십 년 쓴 약 저울을 탁자 위에 올려놓는다. \"이건 기념으로.\" 첫 상담 손님은 당뇨약을 처음 받는 할머니. 앉아서 이십 분. 할머니가 일어서며 말한다. \"서서 들을 땐 하나도 몰랐는데.\"", "One small round table, three chairs. Pharmacist Dubong sets the scale used for forty years on the table. \"A keepsake.\" The first customer is a grandma getting diabetes medicine for the first time. Twenty minutes, sitting down. Getting up, Grandma says, \"When I listened standing up, I never understood a word.\""]],
       [["업자 말대로 높은 의자를 놓으면 일단 해결된다고 한다", "Agree with the contractor that a tall chair solves it for now"], 0, ["의자는 바퀴가 달려 있고 발판이 높다. 해밀이 오르내릴 때마다 의자가 밀린다. 둘째 주에 해밀이 의자에서 내려오다 발목을 접질린다. 붕대를 감고 다시 나무 상자를 딛는다. \"차라리 이게 나아요.\"", "The chair has wheels and a high footrest. Every time Haemil climbs on or off, it rolls. In the second week, Haemil twists an ankle getting down. With a bandage on, Haemil goes back to standing on the wooden crate. \"This is better, honestly.\""]]]],
    [["새 간판 다는 날. 두봉 약사님의 마지막 날이기도 하다. 단골들이 떡을 들고 왔다. 지역 방송 기자가 카메라를 들고 들어온다. \"'작은 거인 약사' 이야기로 크게 다루고 싶어요. 해밀 씨가 사다리 오르는 장면부터 찍을까요?\" 해밀 얼굴이 굳는다.", "Sign day, and Pharmacist Dubong's last day. Regulars have brought rice cakes. A local TV reporter walks in with a camera. \"We'd love to do a big piece, 'The Little Giant Pharmacist.' Shall we start with Haemil climbing a ladder?\" Haemil's face goes still."],
      [[["기자에게, 찍을 장면은 해밀이 고르게 해 달라고 한다. 해밀은 낮은 계산대에서 상담하는 장면을 고른다", "Ask the reporter to let Haemil choose what gets filmed. Haemil picks a counseling scene at the low counter"], 1, ["카메라가 낮은 계산대에 맞춰 내려온다. 해밀이 할머니에게 혈압약 먹는 시간을 설명한다. 사다리는 안 나온다. 저녁 뉴스 제목은 '송촌동, 앉아서 듣는 약국'. 두봉 약사님이 텔레비전을 보며 말한다. \"내 사십 년보다 이게 더 잘 나왔네.\"", "The camera comes down to the height of the low counter. Haemil explains blood pressure pill timing to a grandma. No ladder in sight. The evening news headline: \"Songchon-dong's Sit-Down Pharmacy.\" Watching it, Pharmacist Dubong says, \"This came out better than my forty years did.\""]],
       [["간판에 해밀이 고른 이름을 달자고 한다. 해밀이 쓴 이름은 '눈높이 약국'", "Suggest the sign carry a name Haemil chooses. Haemil writes \"Eye-Level Pharmacy\""], 1, ["두봉 약사님이 사다리에 올라 마지막으로 간판 나사를 조인다. 해밀이 발판 위에서 수평을 본다. \"조금 왼쪽이요.\" 단골들이 박수를 친다. 간판 아래, 낮은 쪽 계산대에 아이 둘이 턱을 괸다. \"약사님, 여기 사탕 있어요?\"", "Pharmacist Dubong climbs the ladder one last time to tighten the sign's screws. Haemil checks the level from the step stool. \"A little to the left.\" The regulars clap. Under the sign, two kids rest their chins on the low counter. \"Pharmacist, got any candy?\""]],
       [["기왕 오신 김에 기자 말대로 찍으면 약국 홍보가 크게 되겠다고 한다", "Say that since the reporter is here anyway, filming it their way would be great publicity"], 0, ["해밀이 사다리를 세 번 오른다. 기자가 \"한 번만 더요, 조금 힘든 척\" 하고 주문한다. 방송 제목에 '작은'이 세 번 나온다. 다음 날 손님들이 사다리 이야기만 묻는다. 해밀이 말한다. \"약 이야기는 아무도 안 하네요.\"", "Haemil climbs the ladder three times. The reporter asks, \"One more, look like it's a little hard.\" The broadcast uses the word \"little\" three times. The next day, customers only ask about the ladder. Haemil says, \"Nobody asks about medicine.\""]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.pillcase) K.bag.ITEMS.pillcase = { ic: "⚕️", n: ["눈높이 약통", "The eye-level pill case"], price: 0, buff: 10, d: ["해밀 약사가 낮은 계산대에서 건네준 요일별 약통. 뚜껑에 '앉아서 듣기'라고 적혀 있다. 들고 있으면 10분 동안 XP +10%.", "A day-of-the-week pill case Haemil handed over at the low counter. The lid says \"Sit down and listen.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("eye:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("eyelevel:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("⚕️ 송촌 골목 약국, 손님 할아버지가 계산대 너머를 기웃거린다. \"약사님 어디 갔어?\" 계산대 안에서 해밀 약사가 대답한다. \"여기 있어요.\"", "⚕️ At a Songchon alley pharmacy, a grandpa cranes over the counter. \"Where's the pharmacist?\" From behind it, Haemil answers. \"Right here.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "eyelevel"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("pillcase", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("눈높이 약국", "The Eye-Level Pharmacy"));
      if (good) K.life?.add?.("social", 8);
      K.emit("eyeLevel", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "⚕️", color: "#a7f3d0", t: L("눈높이 약국", "The Eye-Level Pharmacy"), m: L(`${S.step + 1}/${N}장, 송촌동 골목 약국`, `Chapter ${S.step + 1}/${N}, A pharmacy in a Songchon-dong alley`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "eyelevel"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("⚕️ 눈높이 약국", "⚕️ The Eye-Level Pharmacy"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌 골목의 '눈높이 약국'. 계산대 한쪽이 낮고, 둥근 탁자엔 오래된 약 저울이 놓여 있다.", "\"Eye-Level Pharmacy\" in a Songchon alley. One end of the counter is low, and an old scale sits on the round table."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orey:" + S.step + a) - mix("orey:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "eyelevel-done";
            p.append(el("p", null, res.gift ? L("해밀 약사가 낮은 계산대 너머로 약통을 건넨다. \"학생도 감기약 먹을 땐 앉아서 설명 들어요.\"", "Haemil hands a pill case across the low counter. \"When you take cold medicine, sit down and listen to the instructions too.\"") : L("해밀 약사가 말한다. \"대신 해 주지 않아도 돼요. 제가 할 자리만 있으면 돼요.\"", "Haemil says, \"You don't have to do it for me. I just need a place to do it myself.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.eyeLevel = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
