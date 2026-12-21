/* campus-busscenes2.js: 🌅 시간대 버스 장면. campus-busscenes.js 장면 목록(K.busScenes.SCENES)에 시각(h)이 붙은 장면을 더한다.
   - 첫차(5~7시): 새벽 청소 일 마친 분, 시장 가는 상인, 밤 근무 마친 간호사. 출근길(7~9시): 꽉 찬 버스, 졸다가 기대 오는 사람.
   - 밤(22~1시): 막차 안 시험공부, 회식 끝난 직장인, 창밖 야경. 장면 고르기, 판정, 보상은 원래 모듈이 맡는다.
   - 날씨 장면(w): 비 오는 날 우산 같이 쓰기, 눈 오는 날 느린 버스.
   - 처음 보는 시간대 장면을 다섯 가지 보면 '첫차와 막차 사이' 기록(이벤트 busSceneTimes {n}).
   끄기 ?busscene=0 (원래 모듈과 같이) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]busscene=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.busscenes2.v1";
  let S = { seen: {} };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const MORE = [
    { id: "dawn_clean", h: [5, 7], ic: "🧹", t: ["첫차 맨 뒷자리, 형광 조끼를 입은 분이 꾸벅꾸벅 존다. 밤새 거리를 쓸고 오는 길이란다.", "Back seat of the first bus, someone in a neon vest nods off. They've been sweeping streets all night."], c: [
      [["내릴 정류장을 대신 봐 드린다", "Watch for their stop for them"], null, { t: ["\"여기요!\" 깨워 드리자 고맙다며 박하사탕을 건네셨다.", "\"This is your stop!\" You wake them, and they hand you a mint with thanks."], xp: 30 }],
      [["조용히 창밖을 본다", "Quietly watch the window"], null, { t: ["하늘이 남색에서 분홍으로 바뀌는 걸 처음부터 끝까지 봤다.", "You watch the sky turn from navy to pink, start to finish."], xp: 10 }]] },
    { id: "dawn_market", h: [5, 7], ic: "🧺", t: ["시장 가는 할머니가 커다란 보따리를 세 개나 들고 타신다.", "A grandma heading to market boards with three huge bundles."], c: [
      [["보따리 하나를 받아 든다", "Take one of the bundles"], { k: "str", lv: 1 }, { t: ["무거웠지만 버텼다. 내릴 때 할머니가 사과 하나를 주머니에 넣어 주셨다.", "Heavy, but you hold on. Getting off, the grandma slips an apple in your pocket."], xp: 35 }, { t: ["버스가 흔들려 보따리째 휘청했다. 할머니가 웃으며 도로 가져가셨다.", "The bus lurches and you stagger with the bundle. The grandma laughs and takes it back."], xp: 10 }],
      [["자리를 비켜 드린다", "Give up your seat"], null, { t: ["할머니가 앉자마자 보따리에서 떡을 꺼내 나눠 주셨다.", "As soon as the grandma sits, out come rice cakes to share."], xp: 25 }]] },
    { id: "dawn_nurse", h: [6, 8], ic: "🩺", t: ["밤 근무를 마친 간호사가 창에 기대 눈을 감았다. 휴대폰 알람이 계속 울린다.", "A nurse off a night shift leans on the window, eyes shut. Their phone alarm keeps ringing."], c: [
      [["살짝 어깨를 두드려 알려 준다", "Tap their shoulder gently"], { k: "cha", lv: 1 }, { t: ["\"아, 감사해요. 내릴 데 지날 뻔했어요.\" 피곤한 얼굴로도 웃어 주었다.", "\"Oh, thank you. I almost missed my stop.\" A tired smile."], xp: 30 }, { t: ["깜짝 놀라 휴대폰을 떨어뜨렸다. 주워 드리며 둘 다 사과했다.", "Startled, they drop the phone. You both apologize as you pick it up."], xp: 10 }],
      [["못 들은 척한다", "Pretend not to hear"], null, { t: ["두 정류장 뒤에 스스로 깼다. 다행이다.", "They wake on their own two stops later. Phew."], xp: 0 }]] },
    { id: "rush_packed", h: [7, 9], ic: "🥫", t: ["출근길 버스가 통조림처럼 꽉 찼다. 문 앞에 선 학생이 못 타고 있다.", "The rush-hour bus is packed like a tin can. A student at the door can't squeeze in."], c: [
      [["안쪽으로 한 걸음 더 들어간다", "Step further inside"], { k: "str", lv: 0 }, { t: ["한 뼘이 생겼다. 학생이 타면서 \"감사합니다\"를 세 번 했다.", "A hand's width opens. The student gets on, saying thanks three times."], xp: 25 }, { t: ["더 들어갈 데가 없었다. 학생은 다음 차를 기다린다.", "There's no more room. The student waits for the next one."], xp: 5 }],
      [["이어폰 볼륨을 높인다", "Turn up your earphones"], null, { t: ["노래 두 곡 만에 내릴 곳이다. 버텼다.", "Two songs and you're there. Survived."], xp: 5 }]] },
    { id: "rush_lean", h: [7, 9], ic: "😴", t: ["옆자리 직장인이 졸다가 점점 어깨에 기대 온다.", "The office worker beside you dozes off and slowly leans onto your shoulder."], c: [
      [["그냥 둔다", "Let them be"], null, { t: ["세 정류장 동안 어깨를 빌려줬다. 내리면서 그분이 얼굴이 빨개져 꾸벅 인사했다.", "You lend your shoulder for three stops. Getting off, they bow, red-faced."], xp: 20 }],
      [["헛기침을 한다", "Clear your throat"], null, { t: ["번쩍 깨서 똑바로 앉았다. 둘 다 앞만 본다.", "They jolt awake and sit up straight. You both stare ahead."], xp: 5 }]] },
    { id: "night_study", h: [22, 1], ic: "📚", t: ["막차에서 대학생 하나가 단어장을 넘기며 중얼거린다. 내일 시험인가 보다.", "On the last bus, a student mutters through vocabulary cards. Exam tomorrow, it seems."], c: [
      [["\"화이팅\" 하고 사탕을 건넨다", "Say \"good luck\" and offer a candy"], { k: "cha", lv: 0 }, { t: ["\"헐, 감사해요.\" 사탕을 물고 단어를 다시 외운다. 덩달아 기운이 난다.", "\"Whoa, thanks.\" Candy in mouth, they go back to the words. You feel cheered too."], xp: 25 }, { t: ["깜짝 놀라 단어장을 떨어뜨렸다. 같이 주웠다. 그래도 고맙다고 했다.", "Startled, they drop the cards. You pick them up together. They still thank you."], xp: 10 }],
      [["나도 내일 할 일을 떠올린다", "Think about your own to-dos"], null, { t: ["휴대폰 메모장에 할 일 세 개를 적었다. 오늘은 여기까지.", "You jot three tasks in your notes app. That's enough for today."], xp: 10 }]] },
    { id: "night_office", h: [22, 1], ic: "👔", t: ["회식 끝난 직장인 둘이 넥타이를 풀고 소곤소곤 노래를 부른다.", "Two office workers fresh from a team dinner loosen their ties and hum a song."], c: [
      [["따라 흥얼거린다", "Hum along"], { k: "art", lv: 1 }, { t: ["후렴에서 셋이 화음이 맞았다. 기사님이 라디오 볼륨을 살짝 올렸다.", "On the chorus the three of you harmonize. The driver nudges up the radio."], xp: 30 }, { t: ["음이 하나 빗나갔다. 둘이 웃으며 박수를 쳐 줬다.", "One note goes off. They laugh and clap anyway."], xp: 15 }],
      [["창밖 야경을 본다", "Watch the night view"], null, { t: ["갑천 위로 다리 불빛이 길게 비친다. 하루가 이렇게 끝난다.", "Bridge lights stretch long across the Gapcheon. That's how the day ends."], xp: 10 }]] }
  ];
  // 날씨 장면(w)
  MORE.push(
    { id: "rain_share", w: "rain", ic: "☂️", t: ["내릴 정류장에 비가 퍼붓는다. 옆에 선 사람이 우산이 없어 발만 동동 구른다.", "Rain is pouring at your stop. The person next to you has no umbrella and hops in place."], c: [
      [["\"방향 같으면 같이 써요\"", "\"Same way? Share mine\""], null, { t: ["정류장 두 개 거리를 같이 걸었다. 헤어질 때 그 사람이 캔커피를 사 줬다.", "You walk two stops' worth together. At parting, they buy you a canned coffee."], xp: 30 }],
      [["먼저 뛰어간다", "Make a run for it"], { k: "str", lv: 1 }, { t: ["빗방울 사이로 달렸다. 생각보다 덜 젖었다.", "You dash between the drops. Less wet than expected."], xp: 15 }, { t: ["웅덩이를 밟았다. 양말까지 젖었다.", "You step in a puddle. Socks soaked."], xp: 5 }]] },
    { id: "snow_slow", w: "snow", ic: "🌨️", t: ["눈 때문에 버스가 기어간다. 기사님이 \"오늘은 천천히 갑니다\" 하고 방송한다.", "The bus crawls through the snow. The driver announces, \"Taking it slow today.\""], c: [
      [["창에 손가락으로 그림을 그린다", "Draw on the foggy window"], { k: "art", lv: 1 }, { t: ["오리 한 마리를 그렸다. 뒷자리 아이가 거위라고 우긴다.", "You draw a duck. The kid behind insists it's a goose."], xp: 25 }, { t: ["그림이 금방 흘러내렸다. 아이가 깔깔 웃는다.", "The drawing runs right away. The kid giggles."], xp: 10 }],
      [["\"천천히 가 주셔서 감사합니다\" 하고 내린다", "Thank the driver as you get off"], null, { t: ["기사님이 백미러로 웃었다. 미끄러우니 조심하라고 했다.", "The driver smiles in the mirror and tells you to watch your step."], xp: 15 }]] }
  );
  K.onBuilt(() => {
    const add = () => { const A = K.busScenes?.SCENES; if (!A) return false; for (const s of MORE) if (!A.some(x => x.id === s.id)) A.push(s); return true; };
    if (!add()) { let n = 0; const t = setInterval(() => { if (add() || ++n > 40) clearInterval(t); }, 250); }
    K.on("busScene", e => {
      const s = MORE.find(x => x.id === e?.id); if (!s || S.seen[s.id]) return;
      S.seen[s.id] = 1; save();
      const n = Object.keys(S.seen).length;
      if (n === 5) { K.rpg?.addXP?.(60, L("첫차와 막차 사이", "Between the first and last bus")); K.toast?.("🌅 " + L("첫차와 막차 사이, 버스 사람들 이야기 다섯 개를 모았어요. +60 XP", "Between the first and last bus: five stories of bus riders collected. +60 XP"), true); }
      K.emit("busSceneTimes", { n });
    });
    K.busScenes2 = { MORE, get state() { return S; } };
  });
})();
