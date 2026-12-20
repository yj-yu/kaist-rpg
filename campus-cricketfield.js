/* campus-cricketfield.js: 🏏 일요일 크리켓. 관평 공단 공장에서 일하는 비카스 씨(지어낸 인물)와 동료들이 주차장 대신 마음 놓고 크리켓을 할 운동장을 찾고, 동네 야구 동호회와 한 구장을 나눠 쓰게 되는 시내 이야기 다섯 장.
   - 버스로 관평 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 주차장 경기, 2장 빈 땅 찾기, 3장 야구 동호회, 4장 나무 배트, 5장 첫 경기. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 tape_ball(테이프 감은 테니스공, 버프).
   이벤트 cricketField {step, good, done, warm}
   API: KRPG.cricketField = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.cricketfield.v1"  끄기 ?cricketfield=0, 시험 ?cricketfieldany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]cricketfield=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.cricketfield.v1", ANY = /[?&]cricketfieldany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["일요일 오후, 관평 공단 공장 주차장. 작업복 차림 열 명이 세워 둔 차 사이에서 테이프 감은 테니스공을 던지고 판자로 받아친다. 공이 화물차 문에 맞자 경비원이 호루라기를 분다. 공을 주우러 온 비카스 씨가 머리를 긁는다. \"또 쫓겨나네요.\"", "Sunday afternoon in a Gwanpyeong factory lot. Ten people in work clothes bowl a taped tennis ball between parked cars and swat it with a plank. The ball hits a truck door and the guard blows a whistle. Bikash comes over to fetch the ball, scratching their head. \"Kicked out again.\""],
      [[["무슨 경기인지, 규칙이 어떻게 되는지 묻는다", "Ask what the game is and how it works"], 1, ["\"크리켓이요. 네팔에선 골목마다 해요.\" 비카스 씨가 바닥에 막대 세 개를 그린다. \"이걸 맞히면 아웃. 일주일 내내 기계 앞에 서 있다가 이거 하면 다시 사람 같아요.\"", "\"Cricket. Back in Nepal every alley has a game.\" Bikash draws three sticks on the ground. \"Hit these and you're out. After a week standing at a machine, this makes me feel human again.\""]],
       [["굴러온 공을 잡아 던져 주고 수비 자리에 선다", "Catch the stray ball, throw it back, and take a fielding spot"], 1, ["동료들이 박수를 친다. \"잘 잡네요!\" 경비원도 이번엔 호루라기 대신 팔짱을 끼고 구경한다. 그래도 주차장은 주차장이다.", "The others applaud. \"Nice catch!\" This time the guard just folds their arms and watches. Still, a lot is a lot."]],
       [["주차장은 위험하니 실내에서 노는 게 어떠냐고 한다", "Suggest they play something indoors, since the lot's dangerous"], 0, ["비카스 씨가 웃지만 눈은 웃지 않는다. \"실내는 다 돈이에요. 그리고 크리켓은 바깥 경기예요.\"", "Bikash smiles, but not with their eyes. \"Everything indoors costs money. And cricket is an outdoor game.\""]]]],
    [["\"마음 놓고 할 땅만 있으면 돼요. 버스로 갈 수 있는 데요. 차는 없어서.\"", "\"We just need somewhere we can play without worrying. Somewhere a bus can reach. None of us has a car.\""],
      [[["관평에서 버스로 이십 분 안에 닿는 빈터와 둔치를 지도에 표시한다", "Mark every open field and riverbank within twenty minutes of Gwanpyeong by bus"], 1, ["지도에 점 일곱 개. 그중 갑천 둔치 구장 하나가 정류장에서 오 분이다. 비카스 씨가 사진을 찍어 단체방에 올린다. 답이 서른 개 넘게 달린다.", "Seven dots on the map. One, a riverside field on the Gapcheon, is five minutes from a stop. Bikash photographs it and posts it to the group chat. Over thirty replies."]],
       ["friend", 1, ["친구가 학교 크리켓 동아리를 찾아낸다. 유학생 여섯 명이 장비를 들고 오겠다고 한다. \"우리도 칠 데가 없었어요.\"", "Your friend finds the campus cricket club. Six international students offer to bring gear. \"We didn't have anywhere to play either.\""]],
       [["공원 관리소에 전화해 크리켓 구장을 빌릴 수 있는지 묻는다", "Call the parks office and ask to rent a cricket ground"], 0, ["\"크리켓이요? 신청서에 그런 종목은 없는데요. 축구, 야구, 족구 중에 고르세요.\"", "\"Cricket? That's not on the form. Pick soccer, baseball, or foot volleyball.\""]]]],
    [["갑천 둔치 구장에 가 보니 일요일마다 관평 동네 야구 동호회가 쓰고 있다. 감독을 맡은 철물점 오 사장님이 팔짱을 낀다. \"여긴 우리가 십 년째 쓰는 데야.\"", "At the riverside field, the Gwanpyeong neighborhood baseball club has it every Sunday. Their manager, O from the hardware store, folds their arms. \"We've used this field for ten years.\""],
      [[["오전은 야구, 오후는 크리켓으로 시간을 나누자고 한다", "Suggest splitting the day: baseball in the morning, cricket in the afternoon"], 1, ["오 사장님이 시계를 본다. \"우리 열두 시면 끝나긴 해. 그 뒤엔 어차피 비어.\" 구장 사용표에 줄 하나가 생긴다.", "O checks a watch. \"We're done by noon anyway. It sits empty after that.\" A new line goes on the field schedule."]],
       [["야구팀에게 크리켓을 한 판 가르쳐 주자고 제안한다", "Offer to teach the baseball club a round of cricket"], 1, ["오 사장님이 배트를 쥐어 보더니 공을 강가까지 날린다. \"이거 팔을 안 접고 치네?\" 야구팀이 우르르 몰려와 줄을 선다.", "O grips the bat and sends the ball all the way to the river. \"You don't bend your elbow?\" The baseball team crowds over and lines up."]],
       [["야구팀보다 일찍 와서 구장을 먼저 차지하자고 한다", "Suggest showing up before the baseball club to claim the field first"], 0, ["다음 일요일 새벽, 두 팀이 구장 가운데서 마주친다. 오 사장님 얼굴이 굳는다. \"그렇게 나오면 안 되지.\"", "The next Sunday at dawn, both teams meet in the middle of the field. O's face hardens. \"That's not how this works.\""]]]],
    [["구장은 생겼는데 배트가 판자 하나뿐이고, 크리켓 공 한 상자는 값을 보고 다들 입을 다문다.", "There's a field now, but the only bat is a plank, and one look at the price of a box of cricket balls shuts everyone up."],
      [[["공장 목공 반장님께 남는 판재로 크리켓 배트를 깎아 달라고 부탁한다", "Ask the factory's woodshop lead to carve bats from spare boards"], 1, ["반장님이 비카스 씨 손에 맞춰 손잡이를 깎는다. 배트 세 자루가 나온다. 손잡이에 공장 이름 대신 각자 고향 마을 이름을 새긴다.", "The woodshop lead shapes the handles to fit Bikash's grip. Three bats come out. Instead of the factory name, each handle is carved with someone's home village."]],
       [["테니스공에 전기 테이프를 감아 동네 경기용 공을 여러 개 만든다", "Wrap tennis balls in electrical tape to make a stack of street-game balls"], 1, ["비카스 씨가 테이프를 감는 법을 보여 준다. \"이렇게 감으면 진짜 공처럼 튀어요.\" 오 사장님네 철물점에서 테이프를 한 박스 들고 온다.", "Bikash shows how to wrap them. \"Wrap it like this and it bounces like the real thing.\" O brings a whole box of tape from the hardware store."]],
       [["수입 크리켓 장비 세트를 통째로 주문하자고 한다", "Suggest ordering a full imported cricket kit"], 0, ["견적서를 본 동료 하나가 조용히 말한다. \"이거면 고향에 한 달 보내는 돈이에요.\" 아무도 말이 없다.", "One of the workers looks at the quote and says quietly, \"That's a month of what I send home.\" Nobody says anything."]]]],
    [["첫 일요일 경기. 공장 팀과 야구 동호회가 반씩 섞여 두 편을 만든다. 둔치 산책하던 사람들이 하나둘 멈춰 서서 구경한다. \"저거 뭐예요?\"", "The first Sunday match. The factory team and the baseball club mix half and half into two sides. People walking along the river stop one by one to watch. \"What is that?\""],
      [[["구경꾼들에게 규칙을 설명하며 한국어 해설을 맡는다", "Explain the rules to the crowd and run the Korean commentary"], 1, ["\"방금 저건 아웃이에요, 막대가 넘어졌으니까요!\" 구경꾼들이 따라 외친다. 비카스 씨가 네팔어로 한 번, 한국어로 한 번 환호한다. 오 사장님이 공을 놓치고 웃는다.", "\"That's out, the sticks fell!\" The crowd shouts along. Bikash cheers once in Nepali and once in Korean. O drops a catch and laughs."]],
       [["끝나고 다 같이 둔치에 앉아 달밧과 김밥을 나눠 먹자고 한다", "Suggest everyone sit on the riverbank afterward and share dal bhat and gimbap"], 1, ["양은 냄비에 담아 온 달밧과 철물점에서 싸 온 김밥이 돗자리 위에서 섞인다. 오 사장님이 달밧을 한 숟갈 먹고 묻는다. \"이거 다음 주에도 있어?\"", "Dal bhat in a dented pot and gimbap from the hardware store mingle on the picnic mat. O tries a spoonful and asks, \"Will there be more of this next week?\""]],
       [["점수만 확인하고 먼저 일어난다", "Check the score and leave early"], 0, ["강바람에 웃음소리가 멀어진다. 다음 주 일정은 단체방에서만 본다.", "The laughter fades behind you on the river wind. You only hear about next week through the group chat."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.tape_ball) K.bag.ITEMS.tape_ball = { ic: "🏏", n: ["테이프 공", "A taped ball"], price: 0, buff: 10, d: ["전기 테이프를 감아 만든 동네 크리켓 공. 들고 있으면 10분 동안 XP +10%.", "A tennis ball wrapped in electrical tape for street cricket. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("cri:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("cricketfield:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🏏 관평 공단 주차장에서 테이프 감은 공이 화물차 문에 맞는다. 호루라기 소리가 난다.", "🏏 In a Gwanpyeong factory lot, a taped ball smacks a truck door. A whistle blows."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "cricketfield"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("tape_ball", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("일요일 크리켓", "Sunday cricket"));
      if (good) K.life?.add?.("social", 8);
      K.emit("cricketField", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🏏", color: "#86efac", t: L("일요일 크리켓", "Sunday cricket"), m: L(`${S.step + 1}/${N}장, 관평 공단, 갑천 둔치`, `Chapter ${S.step + 1}/${N}, Gwanpyeong, Gapcheon riverbank`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "cricketfield"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🏏 일요일 크리켓", "🏏 Sunday cricket"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갑천 둔치 구장 사용표에 \"일요일 오후 크리켓\" 줄이 붙어 있다. 오전엔 야구공, 오후엔 테이프 공이 날아다닌다.", "The riverside field schedule now reads \"Sunday afternoons: cricket.\" Baseballs in the morning, taped balls in the afternoon."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orcr:" + S.step + a) - mix("orcr:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "cricketfield-done";
            p.append(el("p", null, res.gift ? L("비카스 씨가 테이프 공 하나를 던져 준다. \"다음 주에 그거 들고 와요. 공은 늘 모자라요.\"", "Bikash tosses you a taped ball. \"Bring that next week. We're always short on balls.\"") : L("비카스 씨가 배트를 어깨에 걸치고 손을 흔든다. \"일요일에 또 봐요.\"", "Bikash rests a bat on one shoulder and waves. \"See you Sunday.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.cricketField = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
