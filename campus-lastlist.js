/* campus-lastlist.js: 🌇 세 줄 남은 목록. 탄방동 병원 호스피스 병동의 일흔여덟 학범 할아버지(지어낸 인물)는 폐암 말기다. 수첩에 '가기 전에 할 일'을 적어 두었다. 열 줄 중 일곱 줄엔 줄이 그어졌고 세 줄이 남았다. 일곱 살 손주 도해에게 목소리 남기기, 삼십 년 말 안 한 동생 학수와 밥 한 끼, 한밭수목원 벚꽃. 주인공은 병동 봉사자로 함께한다. 시내 이야기 다섯 장.
   - 버스로 둔산 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 수첩의 세 줄, 2장 잠자리 녹음, 3장 동생에게 쓰는 편지, 4장 힘든 날, 5장 수목원 벚꽃. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 voicecard(녹음 목록 카드, 버프).
   이벤트 lastList {step, good, done, warm}
   API: KRPG.lastList = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.lastlist.v1"  끄기 ?lastlist=0, 시험 ?lastlistany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lastlist=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.lastlist.v1", ANY = /[?&]lastlistany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["탄방동 병원 7층 호스피스 병동 휴게실. 봉사 첫날, 산소 줄을 코에 건 학범 할아버지가 손짓한다. \"학생, 이거 좀 읽어 줘. 내 글씨를 내가 못 알아봐.\" 수첩 한 장. 열 줄 중 일곱 줄에 줄이 그어져 있다. 남은 세 줄: '도해한테 목소리.' '학수랑 밥.' '수목원 벚꽃.' 할아버지가 웃는다. \"벚꽃까지 한 달 반이래. 의사 선생님 말로는 빠듯하대.\"", "The 7th-floor hospice lounge at a Tanbang-dong hospital. Your first day volunteering. Grandpa Hakbeom, an oxygen line under the nose, waves you over. \"Student, read this for me. I can't make out my own writing.\" One notebook page. Seven of ten lines are crossed out. Three remain: \"Voice for Dohae.\" \"A meal with Haksu.\" \"Cherry blossoms at the arboretum.\" Grandpa laughs. \"Six weeks until the blossoms. The doctor says that's cutting it close.\""],
      [[["한 줄씩 소리 내 읽어 드리고, 셋 중 어느 것부터 하고 싶은지 할아버지에게 묻는다", "Read each line aloud, then ask Grandpa which of the three to start with"], 1, ["할아버지가 한참 생각한다. \"목소리. 그건 오늘부터 할 수 있잖아.\" 수첩 셋째 줄 옆에 할아버지가 작게 1을 쓴다. 손이 떨려서 1이 조금 기울었다. \"학생, 내일도 와?\" 화요일, 목요일이라고 하자 할아버지가 수첩 맨 뒷장에 적는다. '화, 목. 학생.'", "Grandpa thinks for a long time. \"The voice. I can start that today.\" Beside the line, Grandpa writes a small 1. The hand shakes, so the 1 leans a little. \"Student, are you coming tomorrow?\" When you say Tuesdays and Thursdays, Grandpa writes on the last page: \"Tue, Thu. Student.\""]],
       [["간호사실에 가서 외출 규칙과 휠체어, 이동식 산소통 빌리는 법을 같이 알아보자고 한다", "Suggest going to the nurses' station together to ask about outing rules and borrowing a wheelchair and portable oxygen"], 1, ["수간호사가 달력을 펼친다. \"상태 좋은 날 오전, 두 시간까지. 보호자 한 명 같이. 산소통은 네 시간짜리로 드릴게요.\" 할아버지가 수첩 셋째 줄 옆에 쓴다. '두 시간. 네 시간짜리.' \"되는 거였네. 안 된다고만 생각했어.\"", "The head nurse opens a calendar. \"On a good day, mornings, up to two hours. One family member along. We'll give you a four-hour oxygen tank.\" Grandpa writes beside the third line: \"Two hours. Four-hour tank.\" \"So it can be done. I just assumed it couldn't.\""]],
       [["\"그런 말씀 마세요, 벚꽃 몇 번은 더 보실 거예요\" 하고 수첩을 덮어 드린다", "Say, \"Don't talk like that, you'll see the blossoms plenty more times,\" and close the notebook"], 0, ["할아버지 웃음이 사라진다. \"다들 그 말을 해. 그래서 아무한테도 이 수첩을 안 보여 줬어.\" 할아버지가 수첩을 베개 밑에 넣는다. 그 주 내내 할아버지는 휴게실에 나오지 않는다.", "Grandpa's smile fades. \"Everyone says that. That's why I never showed anyone this notebook.\" Grandpa tucks it under the pillow. All week, Grandpa doesn't come out to the lounge."]]]],
    [["병실. 할아버지가 휴대폰 녹음 버튼을 누르고 멈춘다. 다시 누르고 또 멈춘다. \"도해한테 뭔가 멋있는 말을 남겨야 하는데. 할아버지가 무슨 말을 해야 일곱 살이 나중에 커서도 기억하냐.\" 녹음 파일 열한 개가 다 삼 초짜리다.", "The hospital room. Grandpa presses record on a phone and stops. Presses again, stops again. \"I need to leave Dohae something impressive. What would a grandpa have to say for a seven-year-old to remember it when they're grown?\" Eleven recordings, all three seconds long."],
      [[["멋있는 말 말고, 도해가 잠들기 전에 들을 짧은 옛날이야기를 하루 하나씩 녹음하자고 한다", "Suggest skipping the impressive words and recording one short bedtime story a day for Dohae to hear before sleep"], 1, ["첫날은 '할아버지가 어릴 때 개구리 잡다가 논에 빠진 이야기.' 사 분. 할아버지가 중간에 자기 이야기에 웃는다. 둘째 날은 '탄방동이 논이던 시절.' 셋째 날엔 할아버지가 먼저 녹음 버튼을 누른다. 열흘 뒤 파일이 열 개. 다 삼 분이 넘는다.", "Day one: \"The time Grandpa fell into a rice paddy catching frogs.\" Four minutes. Halfway through, Grandpa laughs at their own story. Day two: \"When Tanbang-dong was all rice fields.\" On day three, Grandpa presses record first. Ten days later, ten files, every one over three minutes."]],
       [["도해에게 물어볼 질문을 상연 씨에게 받아 와서, 할아버지가 대답하는 녹음을 하자고 한다", "Suggest getting questions for Grandpa from Dohae through Sangyeon, and recording Grandpa's answers"], 1, ["상연 씨가 도해 질문을 적어 온다. '할아버지는 무슨 색 좋아해?' '할아버지도 무서운 꿈 꿔?' '할아버지 어릴 때 별명 뭐야?' 할아버지가 하나씩 대답한다. 별명에서 한참 웃는다. \"메뚜기였어. 하도 뛰어다녀서.\" 녹음이 끝나자 할아버지가 말한다. \"이건 내가 하고 싶은 말이 아니라 도해가 듣고 싶은 말이네. 이게 맞네.\"", "Sangyeon brings Dohae's questions: \"Grandpa, what's your favorite color?\" \"Do you have scary dreams too?\" \"What was your nickname when you were little?\" Grandpa answers each one and laughs for a long time at the nickname. \"Grasshopper. I never stopped jumping around.\" When the recording ends, Grandpa says, \"This isn't what I wanted to say. It's what Dohae wants to hear. That's the right way round.\""]],
       [["할 말을 원고로 깔끔하게 써 드리고, 할아버지가 그걸 읽게 한다", "Write a neat script of what to say, and have Grandpa read it"], 0, ["할아버지가 원고를 읽는다. 또박또박. 다 읽고 녹음을 들어 본다. \"이거 누가 들어도 내 목소리가 아닌데.\" 파일을 지운다. 그날 오후 할아버지는 녹음 버튼을 다시 누르지 않는다.", "Grandpa reads the script. Every word clear. Then plays it back. \"No one listening would think that's me.\" Grandpa deletes the file. That afternoon, Grandpa doesn't press record again."]]]],
    [["휴게실 창가. 할아버지가 수첩 둘째 줄을 손가락으로 두드린다. '학수랑 밥.' \"동생이 부산 살아. 아버지 땅 문제로 크게 싸우고 삼십 년을 안 봤어. 지금 와서 전화하면 죽는다고 연락했구나 하겠지. 그게 싫어.\"", "The lounge window. Grandpa taps the second line of the notebook. \"A meal with Haksu.\" \"My younger sibling lives in Busan. We fought over our father's land and haven't seen each other in thirty years. If I call now, Haksu will think, so you're calling because you're dying. I hate that.\""],
      [[["전화 대신 할아버지 말로 짧은 편지를 쓰자고 하고, 할아버지가 부르는 대로 받아 적는다", "Suggest a short letter instead of a call, in Grandpa's own words, and take it down as Grandpa dictates"], 1, ["\"학수야. 나 병원이다. 땅 얘기는 이제 상관없다. 네가 좋아하던 탄방동 칼국숫집 아직 있다. 거기서 한 그릇 하자. 내가 산다.\" 할아버지가 편지를 한 번 더 읽는다. \"짧네. 이게 맞다.\" 편지를 부친다. 일주일 뒤 병실 전화가 울린다.", "\"Haksu. I'm in the hospital. The land doesn't matter anymore. That Tanbang-dong noodle place you liked is still there. Let's have a bowl. My treat.\" Grandpa reads it over once more. \"Short. That's right.\" The letter goes out. A week later, the room phone rings."]],
       ["friend", 1, ["친구가 할아버지 옛날 사진첩을 같이 넘기다 한 장에서 멈춘다. 어린 두 사람이 칼국숫집 앞에 서 있는 사진. 친구가 그 사진을 찍어 할아버지 휴대폰으로 학수에게 보내 보자고 한다. 글은 한 줄. '여기 아직 있다.' 할아버지가 전송을 누른다. 그날 밤 답장이 온다. 사진 한 장. 학수가 같은 사진을 지갑에서 꺼내 찍은 것이다.", "Your friend pages through Grandpa's old album with you and stops at one photo: the two siblings standing in front of a noodle shop. Your friend suggests photographing it and sending it to Haksu from Grandpa's phone. One line: \"It's still here.\" Grandpa presses send. That night a reply comes. One photo. Haksu has taken the same picture out of a wallet and photographed it."]],
       [["할아버지 몰래 학수 씨 번호를 찾아 병세를 알리고 와 달라고 부탁한다", "Without telling Grandpa, find Haksu's number, explain how sick Grandpa is, and ask Haksu to come"], 0, ["학수가 온다. 병실 문 앞에서 할아버지와 눈이 마주친다. 할아버지 얼굴이 굳는다. \"누가 불렀어.\" 학수가 말한다. \"죽는다길래.\" 할아버지가 등을 돌린다. 학수는 십 분 만에 돌아간다. 할아버지가 당신에게 말한다. \"내가 하려고 했던 거야.\"", "Haksu comes. At the door, their eyes meet. Grandpa's face goes hard. \"Who called you?\" Haksu says, \"I heard you were dying.\" Grandpa turns away. Haksu leaves after ten minutes. Grandpa tells you, \"I was going to do that myself.\""]]]],
    [["목요일. 할아버지가 많이 아프다. 숨이 짧다. 상연 씨가 병실 밖 복도에서 운다. 할아버지가 겨우 눈을 뜨고 당신을 본다. \"오늘은... 녹음 못 하겠다.\"", "Thursday. Grandpa is in a lot of pain. Short breaths. Sangyeon is crying in the hallway outside. Grandpa barely opens their eyes and looks at you. \"Today... I can't record.\""],
      [[["아무것도 안 해도 된다고 하고, 할아버지가 녹음했던 개구리 이야기를 작게 틀어 드린 채 옆에 앉아 있는다", "Say nothing needs doing today, play the frog story Grandpa recorded at low volume, and sit beside the bed"], 1, ["녹음 속 할아버지가 논에 빠진다. 침대 위 할아버지 입꼬리가 조금 올라간다. 숨이 고르게 바뀐다. 사 분 뒤 이야기가 끝나자 할아버지가 속삭인다. \"내 이야기 재밌네.\" 그리고 잠든다. 복도에서 상연 씨가 그 이야기를 다 들었다.", "In the recording, Grandpa falls into the paddy. On the bed, the corners of Grandpa's mouth lift a little. The breathing evens out. Four minutes later, when the story ends, Grandpa whispers, \"My story's pretty good.\" And falls asleep. In the hallway, Sangyeon heard the whole thing."]],
       [["복도의 상연 씨에게 가서, 할아버지 옆에 앉아 손만 잡고 있어도 된다고 말한다", "Go out to Sangyeon in the hallway and say it's enough to just sit by Grandpa and hold a hand"], 1, ["상연 씨가 눈을 닦고 들어간다. 할아버지 손을 잡는다. 아무 말 없이. 한 시간. 나오면서 상연 씨가 말한다. \"아빠가 제 손을 두 번 꼭 쥐었어요. 어릴 때 길 건널 때 하던 거예요.\" 상연 씨가 수첩을 펴서 셋째 줄 옆에 쓴다. '다음 주 화요일, 날씨 보기.'", "Sangyeon wipes their eyes and goes in, and holds Grandpa's hand. No words. An hour. Coming out, Sangyeon says, \"Dad squeezed my hand twice. That's what we did crossing the street when I was little.\" Sangyeon opens the notebook and writes next to the third line: \"Next Tuesday, check the weather.\""]],
       [["할아버지 손을 잡고 \"힘내세요, 이겨 내셔야죠\" 하고 계속 말을 건다", "Hold Grandpa's hand and keep saying, \"Stay strong, you've got to beat this\""], 0, ["할아버지가 고개를 조금 돌린다. 숨이 더 가빠진다. 간호사가 들어와 조용히 말한다. \"오늘은 그냥 쉬게 해 드리는 게 좋아요.\" 당신은 복도로 나온다. 상연 씨와 나란히 아무 말 없이 앉아 있다.", "Grandpa turns their head slightly away. The breathing grows shorter. A nurse comes in and says quietly, \"Today it's best to just let them rest.\" You step out into the hallway and sit beside Sangyeon, saying nothing."]]]],
    [["화요일 아침, 맑음. 휠체어, 네 시간짜리 산소통, 무릎 담요. 한밭수목원 벚꽃이 막 피었다. 할아버지가 말한다. \"두 시간이다. 뭘 제일 먼저 하지.\"", "Tuesday morning, clear skies. A wheelchair, a four-hour oxygen tank, a lap blanket. The cherry blossoms at Hanbat Arboretum have just opened. Grandpa says, \"Two hours. What do we do first?\""],
      [[["벚나무 아래 그늘에 휠체어를 세우고, 도해와 학수가 올 때까지 그냥 같이 꽃을 본다", "Park the wheelchair in the shade of a cherry tree and just watch the blossoms together until Dohae and Haksu arrive"], 1, ["도해가 뛰어온다. 할아버지 무릎 담요 위로 꽃잎이 떨어진다. 도해가 묻는다. \"할아버지, 메뚜기 맞지?\" 할아버지가 웃는다. 그 뒤로 학수가 걸어온다. 칼국수 두 그릇이 든 보온 통을 들고. 셋이 벚나무 아래서 칼국수를 나눠 먹는다. 할아버지 수첩 마지막 세 줄에 그날 다 줄이 그어진다.", "Dohae comes running. Petals fall on Grandpa's lap blanket. Dohae asks, \"Grandpa, you were the Grasshopper, right?\" Grandpa laughs. Behind Dohae, Haksu walks up carrying a thermos with two bowls of noodles. The three of them share noodles under the cherry tree. That day, the last three lines in Grandpa's notebook are all crossed out."]],
       [["녹음 하나를 더 하자고 한다. 벚꽃 아래에서, 도해 옆에서, 이번엔 도해 목소리도 같이", "Suggest one more recording, under the blossoms, next to Dohae, with Dohae's voice in it this time"], 1, ["할아버지가 녹음 버튼을 누른다. \"도해야, 지금 무슨 색이 보여?\" \"분홍! 하얀색도!\" \"할아버지는 그거 다 기억할 거다.\" 녹음 파일 이름은 도해가 붙인다. '할아버지랑 벚꽃.' 수목원 벤치에서 학수가 그 파일을 자기 휴대폰에도 받아 간다.", "Grandpa presses record. \"Dohae, what colors do you see right now?\" \"Pink! And white!\" \"Grandpa's going to remember all of it.\" Dohae names the file: \"Grandpa and the cherry blossoms.\" On an arboretum bench, Haksu copies the file onto their own phone too."]],
       [["모처럼 나왔으니 수목원을 한 바퀴 다 돌고, 사진도 많이 찍자고 한다", "Say since you're finally out, do the whole loop of the arboretum and take lots of photos"], 0, ["한 시간째, 휠체어가 자갈길에서 덜컹댄다. 할아버지 숨이 짧아진다. 산소통 눈금이 생각보다 빨리 내려간다. 사진 속 할아버지는 눈을 감고 있다. 서둘러 병원으로 돌아간다. 도해와 학수는 수목원 입구에서 엇갈린다.", "An hour in, the wheelchair rattles over gravel. Grandpa's breathing grows short. The oxygen gauge drops faster than expected. In the photos, Grandpa's eyes are closed. You hurry back to the hospital. Dohae and Haksu, arriving at the entrance, miss you."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.voicecard) K.bag.ITEMS.voicecard = { ic: "🌇", n: ["녹음 목록 카드", "The recording list card"], price: 0, buff: 10, d: ["학범 할아버지 녹음 파일 이름을 도해가 크레파스로 옮겨 적은 카드. 맨 아래 '할아버지랑 벚꽃.' 들고 있으면 10분 동안 XP +10%.", "A card where Dohae copied out the names of Grandpa Hakbeom's recordings in crayon. Last line: \"Grandpa and the cherry blossoms.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("las:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("lastlist:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌇 탄방동 병원 호스피스 병동 휴게실, 산소 줄을 건 학범 할아버지가 수첩을 내민다. \"학생, 이거 좀 읽어 줘.\"", "🌇 In the hospice lounge of a Tanbang-dong hospital, Grandpa Hakbeom, on oxygen, holds out a notebook. \"Student, read this for me.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "lastlist"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("voicecard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("세 줄 남은 목록", "Three Lines Left"));
      if (good) K.life?.add?.("social", 8);
      K.emit("lastList", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌇", color: "#fbcfe8", t: L("세 줄 남은 목록", "Three Lines Left"), m: L(`${S.step + 1}/${N}장, 탄방동 병원 호스피스 병동과 한밭수목원`, `Chapter ${S.step + 1}/${N}, A Tanbang-dong hospital hospice ward and Hanbat Arboretum`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lastlist"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌇 세 줄 남은 목록", "🌇 Three Lines Left"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("탄방동 칼국숫집 벽에 사진 한 장. 벚나무 아래 휠체어, 일곱 살 아이, 칼국수 보온 통. 주인이 말한다. \"그 두 분, 요새는 동생분 혼자 와요.\"", "A photo on the wall of a Tanbang-dong noodle shop: a wheelchair under a cherry tree, a seven-year-old, a thermos of noodles. The owner says, \"These days the younger one comes alone.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orla:" + S.step + a) - mix("orla:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "lastlist-done";
            p.append(el("p", null, res.gift ? L("상연 씨가 도해가 쓴 카드를 건넨다. \"아빠가 학생 몫도 하나 만들라고 했대요. 도해가 열심히 썼어요.\"", "Sangyeon hands you a card Dohae wrote. \"Dad asked for one for you too. Dohae worked hard on it.\"") : L("상연 씨가 말한다. \"대신 뭘 해 주지 않아도 됐어요. 아빠 옆에 앉아 있어 준 게 다였어요.\"", "Sangyeon says, \"You didn't need to do anything for us. Sitting beside Dad was everything.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.lastList = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
