/* campus-busscenes.js: 🚌 버스 안에서 생긴 일
   시내버스에서 내릴 때 가끔(10번에 4번) 작은 장면이 뜬다. 고르는 길에 따라 XP, 돈, 시간이 달라지고,
   능력치 판정(🎲)이 붙은 선택은 해당 능력치 단계가 높을수록 잘 풀린다.
   이벤트 busScene {id, pick, ok}  API KRPG.busScenes = {show(id), roll(k, lv), SCENES}
   ?busfast일 땐 뜨지 않는다(시험용). ?busscene=1이면 버스에서 내릴 때마다 뜬다. ?busscene=0 끄기 */
(function () {
  const K = window.KRPG; if (!K) return;
  const Q = location.search;
  if (/[?&]busscene=0/.test(Q)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => Array.isArray(a) ? L(a[0], a[1]) : a;
  // c: 선택지 [글, 판정 {k, lv} 또는 null, 성공 결과, 실패 결과]. 결과 {t, xp, won, min}
  const SCENES = [
    { id: "seat", ic: "🧓", t: ["할머니 한 분이 장바구니를 들고 타신다. 빈자리가 없다.", "An elderly lady boards with a shopping cart. No empty seats."], c: [
      [["자리를 양보한다", "Give up your seat"], null, { t: ["할머니가 사탕 하나를 쥐여 주셨다. 공부 열심히 하라는 말과 함께.", "Grandma presses a candy into your hand and tells you to study hard."], xp: 25 }],
      [["창밖을 보는 척한다", "Pretend to look outside"], null, { t: ["다음 정류장에서 다른 사람이 일어났다. 괜히 귀가 뜨겁다.", "Someone else stands up at the next stop. Your ears feel warm."], xp: 0 }]] },
    { id: "homework", ic: "📐", t: ["옆자리 고등학생이 수학 문제집을 붙들고 한숨을 쉰다.", "The high schooler next to you sighs over a math workbook."], c: [
      [["슬쩍 풀이를 알려 준다", "Quietly show the solution"], { k: "int", lv: 1 }, { t: ["\"아 이렇게 하는 거구나!\" 학생 눈이 반짝였다.", "\"Oh, that's how it works!\" Their eyes light up."], xp: 40 }, { t: ["둘이서 같은 데서 막혔다. 답지를 보고 같이 웃었다.", "You both get stuck at the same step. You check the answer key and laugh together."], xp: 10 }],
      [["이어폰을 낀다", "Put in your earphones"], null, { t: ["좋아하는 노래가 마침 나왔다.", "Your favorite song happens to come on."], xp: 5 }]] },
    { id: "brake", ic: "⚠️", t: ["버스가 급정거했다! 몸이 앞으로 쏠린다.", "The bus brakes hard! You lurch forward."], c: [
      [["손잡이를 꽉 잡는다", "Grab the handle tight"], { k: "str", lv: 1 }, { t: ["균형을 잡고 옆 사람 가방까지 붙잡아 줬다.", "You keep your balance and even catch the bag of the person beside you."], xp: 25 }, { t: ["휘청하다 주머니 동전이 쏟아졌다. 몇 개는 의자 밑으로.", "You stumble and coins spill from your pocket. Some roll under the seats."], xp: 5, won: -500 }],
      [["그냥 몸을 맡긴다", "Go with the flow"], null, { t: ["앞사람 등에 살짝 부딪혔다. 서로 꾸벅.", "You bump lightly into someone's back. Mutual bows."], xp: 5 }]] },
    { id: "tourist", ic: "🗺️", t: ["여행 가방을 든 관광객이 엑스포 다리 가는 길을 영어로 묻는다.", "A tourist with a suitcase asks, in English, how to get to the Expo Bridge."], c: [
      [["손짓 섞어 설명한다", "Explain with gestures"], { k: "cha", lv: 1 }, { t: ["\"Thank you!\" 관광객이 엄지를 들었다. 지도 앱에 별표까지 쳐 줬다.", "\"Thank you!\" A thumbs-up, and you even star the spot on their map app."], xp: 35 }, { t: ["설명이 길어지다 둘 다 웃음이 터졌다. 결국 같은 정류장에서 같이 내렸다.", "Your explanation spirals and you both crack up. You end up getting off together."], xp: 15, min: 10 }],
      [["기사님께 여쭤보라고 한다", "Suggest asking the driver"], null, { t: ["기사님이 친절하게 알려 주셨다. 역시 전문가.", "The driver explains kindly. A true pro."], xp: 10 }]] },
    { id: "radio", ic: "📻", t: ["버스 라디오에서 대전 사는 대학생 사연이 흘러나온다.", "The bus radio is reading a story from a Daejeon college student."], c: [
      [["귀를 기울인다", "Listen closely"], null, { t: ["시험 망친 날 친구가 사 준 칼국수 이야기였다. 괜히 배가 고프다.", "It was about a friend buying noodles after a failed exam. Now you're hungry."], xp: 15 }],
      [["창에 머리를 기대고 존다", "Doze against the window"], null, { t: ["꿀잠. 침은 안 흘렸다. 아마도.", "A sweet nap. No drooling. Probably."], xp: 5 }]] },
    { id: "wallet", ic: "👛", t: ["앞사람이 내리면서 지갑을 떨어뜨렸다.", "The person in front drops their wallet as they get off."], c: [
      [["주워서 뛰어나가 돌려준다", "Grab it and run after them"], { k: "str", lv: 0 }, { t: ["문 닫히기 직전에 건넸다. 몇 번이나 고맙다는 인사를 받았다.", "You hand it over just before the doors close. They thank you again and again."], xp: 35 }, { t: ["문이 닫혀 버렸다. 다음 정류장에서 내려 되돌아가 건넸다.", "The doors close. You get off at the next stop and walk back to return it."], xp: 30, min: 15 }],
      [["기사님께 맡긴다", "Hand it to the driver"], null, { t: ["기사님이 분실물 함에 넣어 두겠다고 했다.", "The driver says it will go into lost and found."], xp: 20 }]] },
    { id: "sunset", ic: "🌇", t: ["갑천 위로 노을이 번진다. 버스 안이 주황빛이다.", "A sunset spreads over Gapcheon. The bus glows orange."], c: [
      [["창 너머로 사진을 찍는다", "Snap a photo through the window"], { k: "art", lv: 1 }, { t: ["흔들림 없이 한 장 건졌다. 배경화면 확정.", "One perfectly steady shot. New wallpaper secured."], xp: 30 }, { t: ["전봇대가 노을 한가운데를 가렸다. 그것도 나름 예술.", "A utility pole blocks the middle of the sunset. Art, in its own way."], xp: 10 }],
      [["그냥 눈에 담는다", "Just take it in"], null, { t: ["사진보다 오래 남을 것 같다.", "This will last longer than any photo."], xp: 15 }]] },
    { id: "card", ic: "💳", t: ["앞 승객 교통카드에서 잔액 부족 소리가 난다. 당황한 얼굴이다.", "The card reader beeps: insufficient balance. The passenger looks flustered."], c: [
      [["내 카드로 대신 찍어 준다", "Tap your own card for them"], null, { t: ["\"정말 감사해요!\" 다음에 꼭 갚겠다며 연락처를 물었지만 괜찮다고 했다.", "\"Thank you so much!\" They offer to pay you back; you say it's fine."], xp: 45, won: -1500 }],
      [["못 본 척한다", "Look away"], null, { t: ["기사님이 이번엔 그냥 타라고 했다. 대전 인심.", "The driver waves them on this time. Daejeon kindness."], xp: 0 }]] },
    { id: "dream", ic: "🎒", t: ["학원 가방을 멘 중학생이 \"카이스트 들어가려면 뭐가 제일 중요해요?\" 하고 묻는다.", "A middle schooler with a cram bag asks, \"What matters most to get into KAIST?\""], c: [
      [["잠을 잘 자라고 한다", "Say: get enough sleep"], null, { t: ["\"그게 제일 어려운데요.\" 맞는 말이다.", "\"That's the hardest part.\" Fair."], xp: 20 }],
      [["공부법을 진지하게 알려 준다", "Share real study tips"], { k: "int", lv: 2 }, { t: ["학생이 수첩에 받아 적었다. 왠지 뿌듯하다.", "They write it down in a notebook. You feel oddly proud."], xp: 50 }, { t: ["설명하다 보니 나도 시험공부가 밀린 게 생각났다.", "Halfway through, you remember your own exam prep is behind."], xp: 15 }]] },
    { id: "driver", ic: "🧢", t: ["기사님이 백미러로 보며 \"카이스트 학생이죠? 가방 보니까 알겠네.\" 하신다.", "The driver glances in the mirror: \"KAIST student, right? I can tell by the bag.\""], c: [
      [["반갑게 대화를 이어 간다", "Chat back warmly"], { k: "cha", lv: 2 }, { t: ["이 노선 30년째라는 기사님이 막히는 시간대 꿀팁을 알려 주셨다.", "Thirty years on this route, the driver shares tips on when traffic jams."], xp: 40 }, { t: ["대화가 신호 대기 하나 만큼 이어지다 끊겼다. 그래도 훈훈.", "The chat lasts about one red light. Still nice."], xp: 10 }],
      [["웃으며 고개만 끄덕인다", "Just smile and nod"], null, { t: ["기사님도 웃으셨다.", "The driver smiles too."], xp: 5 }]] },
    { id: "snooze", ic: "😴", t: ["따뜻한 히터에 눈이 감긴다. 내릴 정류장이 코앞이다.", "The warm heater makes your eyes droop. Your stop is coming up."], c: [
      [["벌떡 일어나 벨을 누른다", "Jump up and press the bell"], { k: "str", lv: 2 }, { t: ["딱 맞춰 내렸다. 반사 신경 인정.", "Off right on time. Great reflexes."], xp: 20 }, { t: ["한 정거장 지나쳤다. 걸어서 돌아오는 길에 붕어빵을 샀다.", "You miss it by one stop. On the walk back you buy a fish-shaped pastry."], xp: 10, won: -1000, min: 10 }],
      [["알람을 맞춰 두고 잔다", "Set an alarm and sleep"], null, { t: ["알람이 울렸다. 문명의 승리.", "The alarm goes off. Civilization wins."], xp: 10 }]] },
    { id: "friend", ic: "👋", t: ["뒷문으로 같은 과 동기가 탄다. 눈이 마주쳤다.", "A classmate from your department boards at the back. Your eyes meet."], c: [
      [["손 흔들고 옆에 가서 앉는다", "Wave and sit together"], null, { t: ["과제 마감 이야기로 시작해 저녁 약속으로 끝났다.", "It starts with deadline talk and ends with dinner plans."], xp: 30 }],
      [["못 본 척 휴대폰을 본다", "Pretend to check your phone"], null, { t: ["단톡방에 \"버스에서 봤는데 바빠 보여서\" 메시지가 왔다.", "The group chat pings: \"saw you on the bus, looked busy.\""], xp: 0 }]] }
  ];

  K.onBuilt(() => {
    let n = 0, dialog = null;
    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    const css = document.createElement("style");
    css.textContent = "#busscene .say{background:#f4ead5;color:#3b2f1e;border-radius:10px;padding:10px 12px;margin:6px 0;font-size:15px;line-height:1.5}#busscene .pick{display:block;width:100%;text-align:left;margin:6px 0;padding:9px 12px}#busscene small{display:block;opacity:.75;font-size:12px}#busscene .sub{color:#9fb3c8;font-size:13px}";
    document.head.append(css);
    const SN = { int: ["지력", "Intellect"], str: ["체력", "Stamina"], cha: ["매력", "Charm"], art: ["감성", "Sensibility"] };
    const chance = (k, lv) => Math.max(.15, Math.min(.95, .6 + .15 * ((K.skills?.statLv?.(k) || 0) - lv)));
    const roll = (k, lv) => Math.random() < chance(k, lv);
    function shell(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "busscene"; document.body.append(dialog); }
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal(); K.player?.clearInput?.();
    }
    function show(id) {
      // h: [시작, 끝] 시각이 있는 장면은 그 시간에만(밤을 넘으면 끝이 더 작다)
      const hh = K.clock?.hour ?? 12, wk = K.weather?.kind, fits = x => (!x.w || x.w === wk) && (!x.h || (x.h[0] < x.h[1] ? hh >= x.h[0] && hh < x.h[1] : hh >= x.h[0] || hh < x.h[1]));
      const pool = SCENES.filter(fits), timed = pool.filter(x => x.h || x.w);
      const from = timed.length && Math.random() < .6 ? timed : pool; // 그 시간 장면이 있으면 더 자주
      const s = SCENES.find(x => x.id === id) || from[Math.floor(Math.random() * from.length)];
      const parts = [el("h2", null, `${s.ic} ` + L("버스에서 생긴 일", "Something on the bus")), el("p", "say", P(s.t))];
      s.c.forEach((c, i) => {
        const b = btn(P(c[0]), () => pick(s, i)); b.className = "pick"; b.dataset.pick = i;
        if (c[1]) b.append(el("small", null, `🎲 ${P(SN[c[1].k])} ` + L(`판정, 성공 확률 ${Math.round(chance(c[1].k, c[1].lv) * 100)}%`, `check, ${Math.round(chance(c[1].k, c[1].lv) * 100)}% chance`)));
        parts.push(b);
      });
      shell(parts); return s.id;
    }
    function pick(s, i, force) {
      const c = s.c[i]; if (!c) return null;
      const ok = c[1] ? (force ?? roll(c[1].k, c[1].lv)) : true, r = ok ? c[2] : (c[3] || c[2]);
      if (r.xp) K.rpg?.addXP?.(r.xp, L("버스", "Bus"));
      if (r.won < 0) K.wallet?.spend?.(-r.won, L("버스에서 생긴 일", "On the bus"));
      if (r.min) K.clock?.advance?.(r.min);
      K.emit("busScene", { id: s.id, pick: i, ok });
      const extra = [r.xp ? `+${r.xp} XP` : "", r.won ? (K.wallet?.won?.(r.won) || r.won + "") : "", r.min ? L(`${r.min}분 늦음`, `${r.min} min late`) : ""].filter(Boolean).join(", ");
      const parts = [el("h2", null, `${s.ic} ` + (c[1] ? (ok ? L("🎲 성공!", "🎲 Success!") : L("🎲 실패...", "🎲 Failed...")) : L("그래서", "And so"))), el("p", "say", P(r.t))];
      if (extra) parts.push(el("p", "sub", extra));
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      shell(parts); return { ok, r };
    }
    const force = /[?&]busscene=1/.test(Q), fast = /[?&]busfast\b/.test(Q);
    K.on("busRide", e => {
      if (e?.mode !== "bus" || (fast && !force)) return;
      n++;
      if (!force && (n * 7 + (K.clock?.day || 0)) % 10 >= 4) return;
      setTimeout(() => { if (!document.querySelector("dialog[open]")) show(); }, 1400);
    });
    K.busScenes = { show, pick: (id, i, ok) => pick(SCENES.find(x => x.id === id), i, ok), roll, chance, SCENES };
  });
})();
