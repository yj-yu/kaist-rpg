/* campus-tavlatea.js: 🟤 타블라와 튤립 잔. 신성동 연구단지 아파트에 튀르키예에서 온 일흔 살 할릴 할아버지(지어낸 인물)가 산다. 연구원인 자식 에미네가 일하는 동안 다섯 살 손주 데니즈를 돌보러 왔다. 한국말은 "안녕하세요"와 "고맙습니다"뿐. 오후마다 경로당 앞 벤치에서 혼자 나무 판(타블라, 서양에선 백개먼)을 펴고 튤립 모양 유리잔에 차를 따른다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 도룡, 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 벤치, 2장 혼자의 낮, 3장 장기와 타블라, 4장 병원, 5장 경로당 잔치. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 tulipglass(튤립 잔, 버프).
   이벤트 tavlaTea {step, good, done, warm}
   API: KRPG.tavlaTea = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.tavlatea.v1"  끄기 ?tavlatea=0, 시험 ?tavlateaany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]tavlatea=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.tavlatea.v1", ANY = /[?&]tavlateaany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["신성동 경로당 앞 벤치. 할릴 할아버지가 나무 판을 펴 놓고 혼자 주사위를 던진다. 하얀 말, 검은 말이 오간다. 옆에 튤립 모양 유리잔 두 개. 하나는 비어 있다. 경로당 창문 너머 어르신들이 힐끔 본다. 할아버지가 당신을 보고 빈 잔을 가리킨다. \"안녕하세요.\"", "A bench in front of the Sinseong-dong senior center. Grandpa Halil has a wooden board open and rolls dice alone. White and black pieces move back and forth. Beside it, two tulip-shaped glasses, one empty. Elders glance out from the senior center window. Grandpa sees you and points to the empty glass. \"Annyeonghaseyo.\""],
      [[["옆에 앉아 차 한 잔을 받고, 번역 앱으로 이 판 놀이 규칙을 알려 달라고 한다", "Sit down, accept a glass of tea, and ask through a translation app how the board game works"], 1, ["할아버지 눈이 반짝인다. 번역 앱이 말한다. '타블라. 주사위 두 개, 말 열다섯 개, 먼저 다 빼면 이긴다.' 첫 판, 당신은 열 분 만에 진다. 할아버지가 웃으며 잔을 다시 채운다. 설탕 두 개. 번역 앱. '튀르키예에선 차를 거절하면 안 됩니다. 두 번째 판도요.'", "Grandpa's eyes light up. The translation app says, \"Tavla. Two dice, fifteen pieces, first to bear off all of them wins.\" You lose the first game in ten minutes. Laughing, Grandpa refills your glass, two sugar cubes. The app: \"In Türkiye you don't refuse tea. Or a second game.\""]],
       [["경로당 어르신 한 분에게 같이 구경해 보시자고 청한다", "Invite one of the elders from the senior center to come watch together"], 1, ["경로당 엄 회장님이 지팡이를 짚고 나온다. 판을 한참 본다. \"이거 우리 쌍륙이랑 비슷하네. 어릴 때 할아버지가 하던 거.\" 할릴 할아버지가 회장님에게 주사위를 건넨다. 말은 안 통하는데 둘이 주사위 눈을 손가락으로 같이 센다. 하나, 둘. 비르, 이키.", "Chairperson Eom from the senior center comes out with a cane and studies the board for a while. \"This looks like our ssangnyuk. My grandpa used to play it.\" Grandpa Halil hands the chairperson the dice. They share no language, but count the pips together on their fingers. Hana, dul. Bir, iki."]],
       [["한국에 오셨으니 장기를 배우시면 경로당에 금방 섞이실 거라고 장기판을 권한다", "Since Grandpa's in Korea now, suggest learning janggi to fit in at the senior center fast, and offer a janggi board"], 0, ["할아버지가 장기판을 받는다. 말에 쓰인 한자를 한참 본다. 번역 앱이 장기 규칙을 읽는다. 너무 길다. 할아버지가 고개를 끄덕이고 타블라를 접는다. 다음 날 벤치엔 장기판만 놓여 있고 할아버지는 없다.", "Grandpa takes the janggi board and stares a long time at the Chinese characters on the pieces. The translation app reads out the rules. Far too long. Grandpa nods and folds up the tavla board. The next day there's only the janggi board on the bench, and no Grandpa."]]]],
    [["할릴 할아버지 집. 아침 여덟 시 데니즈를 어린이집에 데려다주면 오후 네 시까지 할 일이 없다. 에미네는 밤 아홉 시에 온다. 할아버지가 번역 앱에 쓴다. '여기 와서 석 달. 하루에 말하는 사람이 데니즈뿐이다. 데니즈는 이제 한국말로 대답한다.'", "Grandpa Halil's home. After dropping Deniz off at daycare at 8 a.m., there's nothing to do until 4 p.m. Emine gets home at nine at night. Grandpa types into the translation app: \"Three months here. The only person I talk to all day is Deniz. And now Deniz answers in Korean.\""],
      [[["주민센터 외국인 주민 한국어 교실을 같이 찾아가 본다. 어르신 반이 있는지", "Go with Grandpa to the community center to see whether its Korean class for foreign residents has a seniors' group"], 1, ["화요일 오전 반이 있다. 수강생은 베트남, 우즈베키스탄, 필리핀에서 온 할머니, 할아버지 일곱. 다들 손주 돌보러 왔다. 첫 수업 주제는 '어린이집에서 쓰는 말'. 할릴 할아버지가 공책에 적는다. '데리러 왔어요.' 옆자리 할머니가 똑같이 적는다. 둘이 웃는다.", "There's a Tuesday morning group: seven grandmas and grandpas from Vietnam, Uzbekistan and the Philippines, all here to look after grandkids. The first lesson: \"Words for daycare.\" Grandpa Halil writes in a notebook, \"I'm here to pick up.\" The grandma at the next seat writes the same thing. They both laugh."]],
       [["할아버지가 하고 싶은 말을 에미네에게 직접 하도록, 저녁 시간을 하루 비워 달라고 같이 부탁한다", "Help Grandpa ask Emine to keep one evening free, so Grandpa can say directly what's on their mind"], 1, ["에미네가 금요일 일찍 온다. 할아버지가 튀르키예 말로 오래 말한다. 당신은 못 알아듣지만 에미네 표정이 바뀐다. 에미네가 말한다. \"아빠가 외로운 줄 몰랐어요. 매일 괜찮다고 해서.\" 그 주부터 에미네는 금요일마다 저녁을 할아버지와 먹는다.", "Emine comes home early on Friday. Grandpa speaks for a long time in Turkish. You can't follow, but Emine's expression changes. \"I didn't know Dad was lonely. Every day it was 'I'm fine.'\" From that week on, Emine has dinner with Grandpa every Friday."]],
       [["휴대폰에 번역 앱과 영상 앱을 다 깔아 드리고, 심심하실 때 보시라고 한다", "Install translation and video apps on Grandpa's phone and say to watch something when bored"], 0, ["할아버지가 고맙다고 한다. 낮마다 튀르키예 방송을 본다. 화면 속 사람들은 말이 많다. 집은 조용하다. 일주일 뒤 할아버지가 에미네에게 말한다. \"봄에 돌아가야겠다.\" 데니즈가 한국말로 묻는다. \"할아버지 어디 가?\"", "Grandpa thanks you, and watches Turkish TV every afternoon. The people on the screen talk a lot. The home is quiet. A week later, Grandpa tells Emine, \"I should go back in spring.\" Deniz asks in Korean, \"Where are you going, Grandpa?\""]]]],
    [["경로당 안. 어르신들이 장기를 둔다. 할릴 할아버지는 문간에서 본다. 엄 회장님이 말한다. \"들어와요, 들어와.\" 할아버지가 들어오지만 장기판 앞에선 할 줄 아는 게 없다. 판 옆에 서서 손을 모으고 있다.", "Inside the senior center, elders play janggi. Grandpa Halil watches from the doorway. Chairperson Eom says, \"Come in, come in.\" Grandpa does, but at the janggi board there's nothing to do. Grandpa stands beside it, hands folded."],
      [[["경로당 탁자 하나에 장기, 하나에 타블라를 펴고 서로 한 판씩 배우는 날로 하자고 회장님께 청한다", "Ask the chairperson to make it a swap day: janggi on one table, tavla on another, each learning a game from the other"], 1, ["회장님이 박수를 친다. \"좋다, 바꿔 두기.\" 할릴 할아버지가 손짓으로 타블라를 가르친다. 말이 필요 없다. 주사위 던지고, 손가락으로 칸 세고, 잡히면 \"아이고!\" 어르신 하나가 처음으로 이기자 경로당이 떠들썩하다. 할아버지가 튤립 잔에 차를 돌린다.", "The chairperson claps. \"Great, a swap.\" Grandpa Halil teaches tavla with gestures; no words needed. Roll the dice, count spaces on your fingers, and when a piece gets hit, \"Aigo!\" When one of the elders wins for the first time, the whole center erupts. Grandpa passes around tea in tulip glasses."]],
       ["friend", 1, ["친구가 장기 규칙을 그림 카드로 만들어 온다. 말마다 그림 하나, 움직이는 길 화살표. 할릴 할아버지가 카드를 들고 회장님과 장기 첫 판을 둔다. 엉터리다. 회장님이 일부러 져 준다. 할아버지가 눈치채고 크게 웃는다. 번역 앱. '다음엔 진짜로 지게 하겠다.'", "Your friend brings janggi rules drawn as picture cards: one picture per piece, arrows for how it moves. Holding the cards, Grandpa Halil plays a first game against the chairperson. It's a mess. The chairperson loses on purpose. Grandpa catches on and laughs out loud. Translation app: \"Next time, I'll make you lose for real.\""]],
       [["어르신들이 불편하실 수 있으니 할아버지는 벤치에서 따로 하시는 게 낫겠다고 한다", "Suggest that since the elders might be uncomfortable, Grandpa had better keep playing separately on the bench"], 0, ["할아버지가 고개를 끄덕이고 나간다. 벤치에서 혼자 주사위를 던진다. 경로당 창문 안에서 회장님이 그 모습을 본다. 회장님이 당신에게 말한다. \"나는 들어오라고 했는데.\"", "Grandpa nods and goes outside to roll dice alone on the bench. From the window, the chairperson watches. The chairperson says to you, \"I told them to come in.\""]]]],
    [["할릴 할아버지가 무릎을 붙잡고 벤치에 앉아 있다. 계단에서 삐끗했다. 동네 정형외과 접수대. 직원이 빠르게 묻는다. \"어디가 어떻게 아프세요? 언제부터요?\" 할아버지가 번역 앱을 켜지만 손이 떨려 글자가 틀린다. 옆에서 데니즈가 할아버지 손을 잡고 있다.", "Grandpa Halil sits on the bench clutching a knee. A misstep on the stairs. At the neighborhood orthopedic clinic, the receptionist fires off questions: \"Where does it hurt, and how? Since when?\" Grandpa opens the translation app, but shaking hands mistype the letters. Deniz stands holding Grandpa's hand."],
      [[["외국인 주민 통역 지원 전화로 튀르키예어 통역사를 연결한다", "Call the foreign-resident interpretation line and connect a Turkish interpreter"], 1, ["전화가 셋을 잇는다. 할아버지가 튀르키예어로, 통역사가 한국어로. 어제 저녁, 계단 두 칸, 무릎 바깥쪽, 걸을 때만. 의사가 끄덕인다. \"인대가 조금 늘어났어요. 이 주 쉬시면 돼요.\" 할아버지가 처음으로 의사에게 직접 묻는다. 통역사가 옮긴다. \"타블라는 앉아서 하니까 괜찮죠?\"", "The call links all three. Grandpa in Turkish, the interpreter in Korean. Last night, two steps, the outside of the knee, only when walking. The doctor nods. \"A slight sprain. Two weeks of rest.\" For the first time, Grandpa asks the doctor directly, and the interpreter relays: \"Tavla is played sitting down, so that's fine, right?\""]],
       [["아픈 곳과 아픈 정도를 그림으로 가리킬 수 있게 진료 그림판을 같이 쓴다", "Use a pictorial symptom chart together so Grandpa can point to where it hurts and how much"], 1, ["몸 그림에서 할아버지가 왼쪽 무릎을 짚는다. 얼굴 그림 다섯 개 중 넷째. 걷는 그림에 동그라미. 직원이 차트에 옮겨 적는다. \"이거 있으니까 저도 편하네요.\" 할아버지가 그림판 사진을 찍는다. 화요일 한국어 교실에 가져가 같은 반 어르신들에게 보여 준다.", "On the body diagram, Grandpa points to the left knee. Fourth of five faces. A circle on the walking picture. The receptionist copies it all into the chart. \"This makes it easier for me too.\" Grandpa photographs the chart and takes it to the Tuesday Korean class to show the others."]],
       [["데니즈가 한국말을 잘하니 데니즈에게 통역을 시키자고 한다", "Since Deniz speaks Korean well, suggest having Deniz interpret"], 0, ["다섯 살 데니즈가 \"할아버지 다리 아파\"라고 한다. 그다음은 모른다. 언제부터? 어떻게? 데니즈가 울음을 터뜨린다. 할아버지가 데니즈를 안는다. 진료는 '무릎 통증' 한 줄로 끝난다. 약은 맞는지 모른다.", "Five-year-old Deniz says, \"Grandpa's leg hurts.\" After that, nothing. Since when? How? Deniz bursts into tears. Grandpa hugs Deniz. The visit ends with one line in the chart: \"knee pain.\" Nobody knows whether the medicine is right."]]]],
    [["신성동 경로당 송년 잔치. 탁자 위에 떡, 귤, 그리고 할릴 할아버지가 끓인 튀르키예 차 서른 잔. 엄 회장님이 말한다. \"오늘 순서에 할릴 씨 거 하나 넣읍시다. 뭐 할래요?\"", "The Sinseong-dong senior center year-end party. On the tables: rice cakes, tangerines and thirty glasses of Turkish tea brewed by Grandpa Halil. Chairperson Eom says, \"Let's put something of Halil's on today's program. What would you like to do?\""],
      [[["할아버지가 직접 고르게 한다. 할아버지는 장기 반, 타블라 반 '바꿔 두기 대회'를 고른다", "Let Grandpa choose. Grandpa picks a 'swap tournament,' half janggi and half tavla"], 1, ["열여섯 명이 짝을 짓는다. 장기 한 판, 타블라 한 판. 할아버지는 장기에서 지고 타블라에서 이긴다. 결승은 엄 회장님과 할아버지. 마지막 주사위에 회장님이 이긴다. 할아버지가 회장님 손을 번쩍 든다. 한국말로 크게 말한다. \"축하합니다!\" 화요일 교실에서 배운 말이다.", "Sixteen people pair up: one game of janggi, one of tavla. Grandpa loses at janggi and wins at tavla. The final is Chairperson Eom against Grandpa. On the last roll, the chairperson wins. Grandpa raises the chairperson's hand high and shouts in Korean, \"Chukahamnida!\" Words learned in Tuesday class."]],
       [["에미네와 데니즈를 잔치에 불러, 할아버지가 동네 사람들과 지내는 모습을 보게 한다", "Invite Emine and Deniz to the party so they can see Grandpa among the neighbors"], 1, ["에미네가 퇴근길에 들른다. 할아버지가 어르신 셋 사이에서 주사위를 흔들며 한국말로 \"아이고!\" 한다. 에미네가 문간에 선 채 휴대폰을 든다. 찍지 않고 내린다. 그냥 본다. 데니즈가 회장님 무릎에 앉아 차를 홀짝인다. 에미네가 말한다. \"아빠, 봄에 안 가도 되겠네.\"", "Emine drops by on the way home from work. Grandpa is among three elders, shaking the dice and crying \"Aigo!\" in Korean. Emine stands in the doorway, raises a phone, then lowers it without taking a picture, and just watches. Deniz sits on the chairperson's lap, sipping tea. Emine says, \"Dad, maybe you don't have to leave in spring.\""]],
       [["할아버지를 '외국인 어르신 특별 순서'로 무대에 세워 튀르키예 노래를 부르시게 하자고 한다", "Suggest putting Grandpa onstage as a 'special foreign elder act' to sing a Turkish song"], 0, ["할아버지가 무대에 선다. 사회자가 \"튀르키예에서 오신 할아버지!\" 하고 소개한다. 박수. 노래. 박수. 끝. 무대에서 내려온 할아버지는 다시 탁자 끝에 앉는다. 잔치 내내 할아버지에게 말을 거는 사람은 없다. 다들 '공연한 분'으로 대한다.", "Grandpa goes onstage. The emcee announces, \"Our grandpa from Türkiye!\" Applause. A song. Applause. Done. Offstage, Grandpa sits back down at the end of a table. For the rest of the party nobody talks to Grandpa. Everyone treats Grandpa as the performer."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.tulipglass) K.bag.ITEMS.tulipglass = { ic: "🟤", n: ["튤립 잔", "The tulip glass"], price: 0, buff: 10, d: ["할릴 할아버지가 준 튤립 모양 유리잔. 차는 거절하면 안 된다. 들고 있으면 10분 동안 XP +10%.", "A tulip-shaped glass from Grandpa Halil. You don't refuse tea. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("tav:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("tavlatea:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🟤 신성동 경로당 앞 벤치, 할릴 할아버지가 나무 판을 펴고 혼자 주사위를 던진다. 튤립 모양 잔 하나가 비어 있다. \"안녕하세요.\"", "🟤 On a bench outside the Sinseong-dong senior center, Grandpa Halil rolls dice alone over a wooden board. One tulip-shaped glass sits empty. \"Annyeonghaseyo.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "tavlatea"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("tulipglass", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("타블라와 튤립 잔", "Tavla and Tulip Glasses"));
      if (good) K.life?.add?.("social", 8);
      K.emit("tavlaTea", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🟤", color: "#fde68a", t: L("타블라와 튤립 잔", "Tavla and Tulip Glasses"), m: L(`${S.step + 1}/${N}장, 신성동 경로당과 동네 의원`, `Chapter ${S.step + 1}/${N}, The Sinseong-dong senior center and a neighborhood clinic`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "tavlatea"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🟤 타블라와 튤립 잔", "🟤 Tavla and Tulip Glasses"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("신성동 경로당 탁자 하나에 장기판, 하나에 타블라 판. 벽에 손글씨. '화요일은 바꿔 두기. 지면 차 한 잔.'", "At the Sinseong-dong senior center, a janggi board on one table and a tavla board on another. A handwritten sign: \"Tuesdays are swap days. Lose and you pour the tea.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡, 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong or Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orta:" + S.step + a) - mix("orta:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "tavlatea-done";
            p.append(el("p", null, res.gift ? L("할릴 할아버지가 튤립 잔 하나를 건넨다. 번역 앱. '차는 거절하면 안 됩니다. 이 잔도요.'", "Grandpa Halil hands over a tulip glass. The translation app: \"You don't refuse tea. Or this glass.\"") : L("할릴 할아버지가 한국말로 천천히 말한다. \"고맙습니다. 다음 판. 화요일.\"", "Grandpa Halil says slowly in Korean, \"Thank you. Next game. Tuesday.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.tavlaTea = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
