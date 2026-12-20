/* campus-solotrain.js: 🚄 열세 살의 첫 기차. 대전역 중앙시장 떡집 말순 할머니와 사는 열세 살 유찬이 방학에 부산 아빠한테 처음 혼자 기차를 타고 가게 되자, 가게를 비울 수 없는 할머니, 대전역 성은 역무원(모두 지어낸 인물)과 주인공이 유찬이 혼자 해낼 수 있게 돕는 시내 이야기 다섯 장(대중교통).
   - 버스로 대전역, 중앙시장(station-market)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 표 한 장, 2장 연습하는 날, 3장 가방, 4장 바뀐 타는 곳, 5장 돌아오는 기차. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 train_card(혼자 기차 카드, 버프).
   이벤트 soloTrain {step, good, done, warm}
   API: KRPG.soloTrain = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.solotrain.v1"  끄기 ?solotrain=0, 시험 ?solotrainany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]solotrain=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.solotrain.v1", ANY = /[?&]solotrainany=1\b/.test(location.search), PLACE = "station-market";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["대전역 중앙시장 떡집, 아침 일곱 시. 말순 할머니가 가래떡을 썰며 한숨을 쉰다. \"방학이라 유찬이가 부산 아빠한테 가야 하는데, 나는 가게를 못 비워.\" 열세 살 유찬이 계산대 뒤에서 휴대폰을 쥐고 있다. \"혼자 갈 수 있어요. 아마도요.\"", "Seven a.m. at a rice cake shop in Daejeon Station's central market. Grandma Malsun sighs while slicing garaetteok. \"It's vacation, and Yuchan needs to go to their dad in Busan, but I can't leave the shop.\" Thirteen-year-old Yuchan clutches a phone behind the counter. \"I can go alone. Probably.\""],
      [[["유찬이 직접 표를 사 보게 하고, 옆에서 화면만 같이 읽어 준다", "Let Yuchan buy the ticket themself while you just read the screen alongside"], 1, ["유찬이 출발역, 도착역, 날짜를 누른다. 시간표가 길게 뜬다. \"이거 고속열차랑 이거랑 뭐가 달라요?\" 둘이 걸리는 시간을 비교한다. 유찬이 오전 열 시 기차를 고르고 좌석을 누른다. 7호차 창가. 화면에 표가 뜨자 유찬이 할머니에게 내민다. \"샀어요!\"", "Yuchan taps the departure, the destination, the date. A long timetable appears. \"What's the difference between this train and that one?\" You compare travel times together. Yuchan picks the 10 a.m. train and taps a seat: car 7, window. When the ticket appears on screen, Yuchan holds it up to Grandma. \"Bought it!\""]],
       [["할머니와 유찬과 셋이 '혼자 가는 날 약속'을 정하자고 한다. 출발, 도착 때 전화 한 통씩", "Suggest the three of you set \"solo trip promises\": one call at departure, one at arrival"], 1, ["할머니가 떡 상자 뚜껑에 매직으로 적는다. '기차 타면 전화. 부산 내리면 전화. 모르면 역무원.' 유찬이 덧붙인다. '할머니는 떡 썰다가도 받기.' 할머니가 웃으며 그 줄에 동그라미를 친다.", "Grandma writes on a rice cake box lid in marker: \"Call when you board. Call when you get off in Busan. If unsure, ask station staff.\" Yuchan adds: \"Grandma answers even while slicing.\" Grandma laughs and circles that line."]],
       [["아직 어리니 아빠가 대전까지 데리러 오는 게 낫다고 한다", "Say Yuchan's too young and their dad should come pick them up in Daejeon"], 0, ["말순 할머니가 아빠에게 전화한다. 아빠는 그 주에 쉴 수 없다. 유찬이 휴대폰을 주머니에 넣는다. \"그럼 다음 방학에 가요.\" 가래떡이 식는다.", "Grandma Malsun calls the dad, who can't get time off that week. Yuchan pockets the phone. \"Then I'll go next vacation.\" The garaetteok goes cold."]]]],
    [["출발 사흘 전. 유찬과 대전역 맞이방에 왔다. 사람이 많다. 전광판 글자가 빠르게 바뀐다. 유찬이 기둥 뒤에 붙어 선다. \"타는 곳이 어디예요? 7호차는 어디 서요?\"", "Three days before departure. You and Yuchan go to Daejeon Station's concourse. It's crowded. The departure board flips fast. Yuchan sticks close to a pillar. \"Where do I board? Where does car 7 stop?\""],
      [[["전광판에서 기차 번호로 타는 곳을 찾는 법을 보여 주고, 승강장에 내려가 호차 표시를 같이 찾는다", "Show how to find the platform on the board by train number, then go down and find the car markers together"], 1, ["유찬이 전광판에서 같은 시각 다른 기차의 번호와 타는 곳을 읽는다. 입장권 없이 내려갈 수 없어 성은 역무원에게 묻는다. 역무원이 웃으며 승강장 바닥 그림을 보여 준다. \"바닥에 호차 번호가 있어요. 7은 여기쯤.\" 유찬이 사진을 찍는다.", "Yuchan reads the number and platform of a train at the same hour off the board. You can't go down without a ticket, so you ask Station Agent Seongeun. The agent smiles and shows a diagram of the platform floor. \"The car numbers are painted on the floor. Seven's about here.\" Yuchan takes a photo."]],
       [["성은 역무원께 혼자 타는 아이가 길을 잃으면 어디로 오면 되는지 여쭤본다", "Ask Agent Seongeun where a kid traveling alone should go if they get lost"], 1, ["성은 역무원이 맞이방 안내 창구를 가리킨다. \"여기, 그리고 파란 조끼 입은 사람 아무나.\" 역무원이 명찰을 손가락으로 툭 친다. \"이름 기억해 둬. 성은.\" 유찬이 휴대폰 메모에 적는다. '파란 조끼. 성은.'", "Agent Seongeun points at the concourse information desk. \"Here, or anyone in a blue vest.\" The agent taps their name tag. \"Remember the name. Seongeun.\" Yuchan types it into a phone note: \"Blue vest. Seongeun.\""]],
       [["당일에 가면 다 알게 된다며 맞이방 구경만 하고 돌아간다", "Say it'll all make sense on the day, look around the concourse, and leave"], 0, ["유찬이 편의점 앞에서 아이스크림만 산다. 버스를 타고 돌아오며 묻는다. \"근데 타는 곳은 어떻게 알아요?\" 대답할 사람이 없다.", "Yuchan only buys an ice cream at the shop. On the bus back they ask, \"But how do I know where to board?\" Nobody's there to answer."]]]],
    [["출발 전날 밤, 떡집 안쪽 방. 유찬의 가방이 터질 듯하다. 게임기, 충전기 셋, 아빠 줄 떡 다섯 상자, 과자 한 봉지. 말순 할머니가 떡 상자를 하나 더 얹는다. 유찬이 가방을 들어 보다 비틀거린다.", "The night before, in the back room of the rice cake shop. Yuchan's bag is about to burst: a game console, three chargers, five boxes of rice cakes for Dad, a bag of snacks. Grandma Malsun adds one more box. Yuchan lifts the bag and staggers."],
      [[["유찬이 혼자 계단을 오를 수 있는 무게만 남기자고, 하나씩 같이 빼 본다", "Suggest keeping only what Yuchan can carry up stairs alone, and take things out one by one together"], 1, ["충전기 셋은 하나로, 떡 다섯 상자는 둘로. 유찬이 계단 세 개를 가방 메고 오르내려 본다. 할머니가 빠진 떡 셋을 보며 아쉬워하다 말한다. \"나머지는 택배로 부칠게.\" 유찬 손에 작은 종이를 쥐여 준다. 비상 연락처 세 줄.", "Three chargers down to one, five boxes of rice cakes down to two. Yuchan practices going up and down three steps with the bag on. Grandma looks wistfully at the three boxes left out. \"I'll ship the rest.\" Grandma presses a small slip into Yuchan's hand: three emergency contacts."]],
       ["friend", 1, ["친구가 학교에서 고속열차 자주 타는 선배를 데려온다. 선배가 유찬에게 '기차 꿀팁 카드'를 써 준다. '내리기 두 역 전에 짐 챙기기. 화장실은 칸 사이. 객실 앞 화면에 다음 역.' 유찬이 카드를 휴대폰 케이스에 끼운다. \"이거 시험 족보 같아요.\"", "Your friend brings a senior from campus who rides the high-speed train all the time. They write Yuchan a \"train tips card\": \"Pack up two stops before yours. Restrooms are between cars. The screen at the front of the car shows the next stop.\" Yuchan slides the card into their phone case. \"It's like a cheat sheet for a test.\""]],
       [["다 가져가도 기차에선 앉아만 있으면 된다고 그대로 둔다", "Say it's fine to take everything since Yuchan will just be sitting on the train"], 0, ["다음 날 아침, 유찬이 대전역 계단 앞에서 가방을 내려놓는다. 숨이 차다. 떡 상자 하나가 찌그러진다. 지나가던 사람이 가방을 들어 주지만, 유찬은 고맙다는 말도 못 하고 얼굴만 빨개진다.", "Next morning, at the Daejeon Station stairs, Yuchan puts the bag down, out of breath. A rice cake box gets crushed. A passerby carries the bag up, but Yuchan just goes red without managing a thank-you."]]]],
    [["출발 날 오전 아홉 시 사십 분. 맞이방 전광판에 유찬의 기차 옆 타는 곳 숫자가 바뀌어 깜박인다. '타는 곳 변경.' 방송이 울리지만 잘 안 들린다. 유찬이 사진 찍어 둔 승강장 그림을 보다 얼어붙는다. \"어떡해요. 연습한 데가 아니에요.\"", "Departure day, 9:40 a.m. On the concourse board, the platform number next to Yuchan's train changes and blinks: \"Platform changed.\" An announcement plays but is hard to hear. Yuchan freezes, looking at the platform photo they took. \"What do I do? It's not the one we practiced.\""],
      [[["숨을 같이 한 번 쉬고, 유찬이 직접 파란 조끼를 찾아 물어보게 한다", "Take one breath together, then let Yuchan find a blue vest and ask themself"], 1, ["유찬이 두리번거리다 파란 조끼를 찾는다. 성은 역무원이다. \"저, 부산 가는 열 시 기차요.\" 역무원이 전광판을 가리킨다. \"6번으로 바뀌었어. 계단 저기. 7호차는 똑같이 바닥에 있어.\" 유찬이 고개를 꾸벅하고 계단으로 간다. 뒤돌아 손을 흔든다.", "Yuchan looks around and spots a blue vest. It's Agent Seongeun. \"Um, the ten o'clock to Busan?\" The agent points at the board. \"It's moved to platform 6. Stairs over there. Car 7 is marked on the floor the same way.\" Yuchan bows and heads for the stairs, then turns and waves."]],
       [["유찬과 전광판을 다시 읽고, 바뀐 타는 곳 번호를 손바닥에 볼펜으로 적게 한다", "Read the board again with Yuchan and have them write the new platform number on their palm in pen"], 1, ["유찬이 손바닥에 크게 쓴다. '6.' 그리고 그 밑에 '7호차'. 계단을 내려가며 손바닥을 두 번 본다. 열 시, 기차가 들어온다. 잠시 뒤 할머니 휴대폰이 울린다. 떡을 썰던 말순 할머니가 칼을 내려놓는다. \"탔어요!\"", "Yuchan writes big on their palm: \"6.\" Below it, \"Car 7.\" Going down the stairs they check the palm twice. At ten the train pulls in. A moment later Grandma's phone rings. Grandma Malsun puts the knife down. \"I'm on!\""]],
       [["시간 없으니 유찬을 데리고 직접 승강장까지 뛰어간다", "Say there's no time, grab Yuchan, and run them to the platform yourself"], 0, ["둘이 계단을 뛰어 내려간다. 유찬은 끌려가기만 한다. 기차에 탄 뒤 유찬이 할머니에게 문자를 보낸다. '탔어요. 근데 어떻게 왔는지 모르겠어요.' 돌아오는 표는 아직 손에 있다.", "The two of you race down the stairs. Yuchan just gets pulled along. Once aboard, Yuchan texts Grandma: \"I'm on. But I don't know how I got here.\" The return ticket is still in their hand."]]]],
    [["열흘 뒤 저녁, 대전역 맞이방. 말순 할머니가 떡집 앞치마를 입은 채 나왔다. 전광판에 부산발 기차 도착. 유찬이 가방을 메고 걸어 나온다. 그런데 옆에 낯선 아이 하나를 데리고 있다. \"할머니, 얘도 혼자 왔대요. 근데 데리러 오는 사람을 못 찾았대요.\"", "Ten days later, evening, Daejeon Station concourse. Grandma Malsun has come out still wearing the shop apron. The board shows the train from Busan arriving. Yuchan walks out with the bag on, and with an unfamiliar kid beside them. \"Grandma, this kid came alone too. They can't find who's picking them up.\""],
      [[["유찬이 그 아이를 안내 창구 파란 조끼에게 데려가게 하고, 옆에서 지켜만 본다", "Let Yuchan take the kid to a blue vest at the information desk while you just watch"], 1, ["유찬이 앞장선다. \"파란 조끼한테 가면 돼.\" 성은 역무원이 아이 이름으로 방송을 한다. 오 분 뒤 아이 할머니가 뛰어온다. 성은 역무원이 유찬을 본다. \"이름 기억했네.\" 유찬이 어깨를 편다.", "Yuchan leads. \"We go to a blue vest.\" Agent Seongeun pages the kid's family by name. Five minutes later the kid's grandmother comes running. Agent Seongeun looks at Yuchan. \"You remembered the name.\" Yuchan stands up straighter."]],
       [["유찬에게 '혼자 기차 타는 법'을 떡집 벽에 써 붙여 시장 아이들이 보게 하자고 한다", "Suggest Yuchan write \"How to ride the train alone\" on the shop wall for the market kids"], 1, ["유찬이 떡 상자 뚜껑을 펴서 쓴다. '표는 직접. 전광판은 번호로. 호차는 바닥. 모르면 파란 조끼. 손바닥에 적기.' 말순 할머니가 가게 벽 한가운데 붙인다. 다음 날 옆 가게 아이가 그 앞에 서서 한참 읽는다.", "Yuchan flattens a rice cake box lid and writes: \"Buy your own ticket. Read the board by number. Car numbers are on the floor. If unsure, blue vest. Write it on your palm.\" Grandma Malsun pins it in the middle of the shop wall. The next day a kid from the shop next door stands reading it for a long time."]],
       [["낯선 아이는 역에 맡기고 얼른 집에 가자고 한다", "Say leave the kid to the station and hurry home"], 0, ["유찬이 뒤를 돌아보며 걷는다. 아이는 맞이방 기둥 옆에 혼자 서 있다. 집에 가는 버스에서 유찬이 말이 없다. \"나도 저랬을 텐데.\"", "Yuchan keeps looking back as they walk. The kid stands alone by a concourse pillar. On the bus home Yuchan is quiet. \"I would've been like that too.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.train_card) K.bag.ITEMS.train_card = { ic: "🚄", n: ["혼자 기차 카드", "A solo train card"], price: 0, buff: 10, d: ["유찬이 떡 상자 뚜껑에 쓴 \"혼자 기차 타는 법\"을 손바닥만 하게 옮긴 카드. 들고 있으면 10분 동안 XP +10%.", "A palm-sized copy of Yuchan's \"How to ride the train alone,\" first written on a rice cake box lid. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sol:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("solotrain:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🚄 대전역 중앙시장 떡집, 유찬이 휴대폰을 쥐고 \"혼자 갈 수 있어요. 아마도요\" 한다.", "🚄 At a rice cake shop in Daejeon Station market, Yuchan grips a phone: \"I can go alone. Probably.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "solotrain"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("train_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("열세 살의 첫 기차", "First Train at Thirteen"));
      if (good) K.life?.add?.("social", 8);
      K.emit("soloTrain", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🚄", color: "#a5b4fc", t: L("열세 살의 첫 기차", "First Train at Thirteen"), m: L(`${S.step + 1}/${N}장, 대전역 중앙시장 떡집과 대전역 맞이방`, `Chapter ${S.step + 1}/${N}, A rice cake shop in the central market and the Daejeon Station concourse`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "solotrain"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🚄 열세 살의 첫 기차", "🚄 First Train at Thirteen"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대전역 중앙시장 떡집 벽 한가운데 \"혼자 기차 타는 법\"이 붙어 있다. 맨 밑엔 \"손바닥에 적기\".", "In the middle of the rice cake shop wall in Daejeon Station market hangs \"How to ride the train alone.\" At the bottom: \"Write it on your palm.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대전역, 중앙시장에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daejeon Station or the central market and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orso:" + S.step + a) - mix("orso:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "solotrain-done";
            p.append(el("p", null, res.gift ? L("유찬이 작은 카드를 내민다. \"떡집 벽에 붙인 거 줄였어요. 헷갈리면 손바닥에 적어요.\"", "Yuchan holds out a small card. \"A mini version of the one on the shop wall. If all else fails, write it on your palm.\"") : L("말순 할머니가 떡을 하나 쥐여 준다. \"기차 탈 땐 전화부터!\"", "Grandma Malsun presses a rice cake into your hand. \"When you board, call first!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.soloTrain = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
