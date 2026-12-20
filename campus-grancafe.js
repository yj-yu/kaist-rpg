/* campus-grancafe.js: 👵 일흔셋 바리스타. 선화동 골목에 어르신들이 일하는 작은 카페가 문을 열었는데, 주문이 밀리고 손님이 짜증을 내자 그만두려는 금 할머니(지어낸 인물)와 카페가 동네 사랑방이 되기까지 함께하는 시내 이야기 다섯 장.
   - 버스로 대흥, 은행동, 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 밀린 주문, 2장 연습, 3장 느린 카페, 4장 라테 아트, 5장 동네 사랑방. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 latte_card(금 할머니 단골 도장 카드, 버프).
   이벤트 granCafe {step, good, done, warm}
   API: KRPG.granCafe = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.grancafe.v1"  끄기 ?grancafe=0, 시험 ?grancafeany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]grancafe=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.grancafe.v1", ANY = /[?&]grancafeany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["선화동 골목 작은 카페, 점심시간. 계산대 앞에 직장인 여섯이 줄을 섰다. 에스프레소 기계 앞에서 금 할머니가 우유 거품기를 붙잡고 진땀을 흘린다. 맨 뒤 손님이 시계를 본다. \"아직이에요?\" 할머니가 앞치마에 손을 닦는다. \"일흔셋에 처음 하는 일이라. 그만둬야 하나 봐.\"", "Lunchtime at a small café in a Seonhwa-dong alley. Six office workers line up at the counter. At the espresso machine, Grandma Geum sweats over the milk frother. The customer at the back checks a watch. \"Still waiting?\" Grandma wipes their hands on the apron. \"First job I've had at seventy-three. Maybe I should quit.\""],
      [[["계산대 뒤로 들어가 주문 받는 걸 거들고 할머니가 음료에만 집중하게 한다", "Step behind the counter to take orders so Grandma can focus on the drinks"], 1, ["주문표를 순서대로 붙이니 할머니 손이 덜 떨린다. 마지막 손님 라테가 나간다. 손님이 한 모금 마시고 놀란다. \"어, 맛있네요.\" 할머니가 의자에 주저앉아 웃는다. \"맛은 있대.\"", "With the orders lined up in sequence, Grandma's hands shake less. The last latte goes out. The customer sips and looks surprised. \"Oh, this is good.\" Grandma sinks onto a stool, laughing. \"Well, they say it tastes good.\""]],
       [["한가해진 뒤에 카페에서 일하게 된 이야기를 여쭌다", "Once it's quiet, ask how Grandma came to work here"], 1, ["\"구청 어르신 일자리야. 짝 먼저 보내고 혼자 집에만 있으니 말을 안 해서 목소리가 쉬더라고.\" 할머니가 행주를 접는다. \"여기선 하루에 백 번 '어서 오세요' 해. 그게 좋아서 나왔는데.\"", "\"It's a district job program for seniors. After I lost my partner, I stayed home alone and stopped talking so much my voice went hoarse.\" Grandma folds a dish towel. \"Here I say 'welcome' a hundred times a day. That's why I came.\""]],
       [["바쁜 점심시간엔 젊은 직원을 쓰는 게 낫지 않겠느냐고 한다", "Suggest a younger staffer might handle the lunch rush better"], 0, ["할머니가 앞치마 끈을 푼다. \"그렇지. 다들 그렇게 생각하지.\" 카운터 위에 앞치마가 접혀 놓인다.", "Grandma unties the apron. \"Right. That's what everyone thinks.\" The apron is left folded on the counter."]]]],
    [["카페 매니저가 말한다. \"어르신 넷이 교대로 일하는데, 다들 거품 내기를 제일 어려워하세요. 교육은 이틀밖에 못 받았거든요.\"", "The café manager explains. \"Four seniors work in shifts, and milk frothing is the hardest part for all of them. They only got two days of training.\""],
      [[["문 닫은 뒤 저녁마다 어르신들과 우유 거품 연습을 같이 한다", "Practice frothing with the seniors every evening after closing"], 1, ["우유 열 통이 거품이 된다. 금 할머니가 비법을 찾는다. \"주전자 소리가 '쉬익'에서 '쯧쯧'으로 바뀌면 멈추면 돼. 김장 때 배추 절이는 소리 듣는 거랑 같네.\" 다른 할아버지가 수첩에 적는다.", "Ten cartons of milk turn to foam. Grandma Geum finds the trick. \"When the pitcher goes from 'hiss' to 'tsk-tsk,' stop. Just like listening to cabbage salting at kimchi time.\" One of the grandpas writes it down."]],
       ["friend", 1, ["친구가 학교 카페 동아리 바리스타를 데려온다. \"손목 말고 팔꿈치로 돌리세요.\" 할머니들이 한 시간 만에 거품 결이 고와진다. 동아리 바리스타가 놀란다. \"저보다 손이 빠르세요.\"", "Your friend brings a barista from the campus café club. \"Swirl from the elbow, not the wrist.\" In an hour, the grandmas' foam turns silky. The student barista is amazed. \"Your hands are quicker than mine.\""]],
       [["거품 없는 메뉴만 팔자고 한다", "Suggest selling only drinks that don't need foam"], 0, ["메뉴판에서 라테가 지워진다. 금 할머니가 지워진 자리를 손가락으로 문지른다. \"제일 해 보고 싶던 건데.\"", "Latte gets crossed off the menu. Grandma Geum rubs the crossed-out spot with a finger. \"That's the one I most wanted to make.\""]]]],
    [["그래도 점심시간은 늘 밀린다. 매니저가 고민한다. \"빨리는 못 해요. 그럼 뭘로 손님을 붙잡죠?\"", "Lunch still backs up every day. The manager wonders aloud, \"We'll never be fast. So how do we keep customers?\""],
      [[["입구에 '천천히 내리는 카페, 기다리는 동안 할머니 이야기 한 줄' 칠판을 건다", "Put a chalkboard at the door: 'A slow café. While you wait, a line from a grandma.'"], 1, ["칠판에 날마다 바뀌는 한 줄. \"오늘의 말: 급하면 체한다. 금 바리스타.\" 줄 선 직장인들이 칠판을 읽으며 피식 웃는다. 사진을 찍어 가는 사람도 는다. \"오늘은 뭐라고 쓰셨어요?\"", "A new line every day. \"Today's saying: rush it and you'll get indigestion. Barista Geum.\" Office workers in line read it and chuckle. More and more snap photos. \"What did you write today?\""]],
       [["근처 회사들에 미리 주문하고 찾아가는 단체 예약을 받자고 제안한다", "Propose group pre-orders from nearby offices, ready for pickup"], 1, ["오전 열한 시까지 주문이 들어오면 열두 시에 쟁반이 준비된다. 줄이 반으로 준다. 한 회사 팀장이 쟁반을 받으며 말한다. \"할머니 커피 먹고 회의하면 덜 싸워요.\"", "Orders in by eleven, trays ready by noon. The line shrinks by half. A team lead from one office picks up a tray. \"We argue less in meetings after Grandma's coffee.\""]],
       [["주문 대기 시간을 줄이려고 메뉴를 두 개로 줄인다", "Cut the menu to two drinks to speed things up"], 0, ["손님들이 메뉴판 앞에서 머뭇거리다 돌아간다. 할머니가 쓸쓸하게 웃는다. \"고를 게 없으니 재미가 없나 봐.\"", "Customers hesitate at the menu, then leave. Grandma smiles wistfully. \"Nothing to choose, so no fun, I suppose.\""]]]],
    [["금 할머니가 휴대폰 영상을 보여 준다. 라테 위에 하트가 그려지는 장면. \"이거 해 보고 싶어. 근데 자꾸 하트가 감자가 돼.\"", "Grandma Geum shows you a video on the phone: a heart forming on top of a latte. \"I want to do this. But my hearts keep turning into potatoes.\""],
      [[["감자 모양도 그대로 손님에게 내고 '오늘의 모양' 이름을 붙이자고 한다", "Serve the potatoes anyway and give each one a 'today's shape' name"], 1, ["\"오늘의 모양: 감자.\" \"오늘의 모양: 구름 낀 하트.\" 손님들이 일부러 할머니 라테를 시킨다. 한 대학생이 사진을 올린다. '세상에 하나뿐인 감자 라테.' 한 달 뒤, 진짜 하트가 나온다. 손님이 박수를 친다.", "\"Today's shape: potato.\" \"Today's shape: cloudy heart.\" Customers order Grandma's latte on purpose. A college student posts a photo: 'One-of-a-kind potato latte.' A month later, a real heart appears. The customer applauds."]],
       [["저녁마다 같이 연습하며 하트 대신 할머니가 잘 그리는 모양을 찾아본다", "Practice together each evening and look for a shape Grandma draws well instead"], 1, ["하트는 안 되는데 나뭇잎은 된다. \"이게 우리 집 앞 은행잎 같네.\" 금 할머니 라테는 은행잎 라테가 된다. 선화동 은행나무 골목 손님들이 일부러 찾아온다.", "Hearts won't come, but leaves do. \"This looks like the ginkgo leaves outside my house.\" Grandma Geum's latte becomes the ginkgo latte. People from the Seonhwa-dong ginkgo alley come specifically for it."]],
       [["라테 아트는 어려우니 포기하자고 한다", "Say latte art is too hard and suggest giving up on it"], 0, ["할머니가 영상을 끈다. \"그렇지. 이 나이에 무슨.\" 다음 날부터 라테 위는 그냥 하얗다.", "Grandma closes the video. \"Right. At my age, what was I thinking.\" From the next day, the lattes are just plain white on top."]]]],
    [["반년 뒤 오후. 점심 손님이 빠지자 카페에 동네 어르신들이 하나둘 모인다. 금 할머니가 앞치마를 두르고 묻는다. \"오늘은 뭐 드릴까?\" 매니저가 말한다. \"다음 달이 계약 끝인데, 금 바리스타님 연장하실 거죠?\"", "Six months later, afternoon. After the lunch crowd, neighborhood elders drift in one by one. Grandma Geum ties on the apron. \"What'll it be today?\" The manager says, \"Your contract ends next month, Barista Geum. You're renewing, right?\""],
      [[["오후 세 시를 '어르신 사랑방 시간'으로 정해 혼자 사는 이웃들을 초대하자고 한다", "Suggest making 3 p.m. a 'neighbors' parlor hour' and inviting people who live alone"], 1, ["세 시가 되면 테이블이 붙는다. 홀로 사는 할아버지, 산책하던 할머니, 동네 경비원님. 금 할머니가 은행잎 라테를 돌리며 말한다. \"나도 일 년 전엔 하루 한 마디도 안 했어.\" 매니저가 계약서에 도장을 받는다.", "At three, the tables get pushed together: a grandpa who lives alone, a grandma out for a walk, the local security guard. Grandma Geum passes around ginkgo lattes. \"A year ago I didn't say a word all day either.\" The manager gets the contract stamped."]],
       [["금 할머니가 새로 들어온 어르신 바리스타들에게 거품 내는 법을 가르치게 한다", "Have Grandma Geum teach the new senior baristas how to froth"], 1, ["\"쉬익에서 쯧쯧으로 바뀌면 멈춰.\" 새로 온 할아버지가 고개를 갸웃하다 성공한다. 금 할머니가 엄지를 든다. 매니저가 명찰을 바꿔 단다. \"금 수석 바리스타.\"", "\"When it goes from hiss to tsk-tsk, stop.\" The new grandpa tilts their head, then nails it. Grandma Geum gives a thumbs-up. The manager swaps the name badge: \"Geum, Head Barista.\""]],
       [["축하 인사만 하고 커피값을 내고 나온다", "Offer congratulations, pay, and leave"], 0, ["문 닫히는 소리 뒤로 \"어서 오세요\"가 들린다. 할머니가 연장했는지는 다음에 물어봐야겠다.", "Behind the closing door you hear \"Welcome!\" You'll have to ask next time whether Grandma renewed."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.latte_card) K.bag.ITEMS.latte_card = { ic: "👵", n: ["은행잎 라테 도장 카드", "A ginkgo latte stamp card"], price: 0, buff: 10, d: ["선화동 어르신 카페 금 할머니가 찍어 준 단골 도장 카드. 들고 있으면 10분 동안 XP +10%.", "A regulars' stamp card from Grandma Geum at the Seonhwa-dong seniors' café. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("gra:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("grancafe:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("👵 선화동 골목 작은 카페, 줄 선 손님들 앞에서 누가 우유 거품기를 붙잡고 진땀을 흘린다.", "👵 In a small Seonhwa-dong café, someone sweats over a milk frother in front of a line of customers."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "grancafe"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("latte_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("일흔셋 바리스타", "The seventy-three-year-old barista"));
      if (good) K.life?.add?.("social", 8);
      K.emit("granCafe", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "👵", color: "#fdba74", t: L("일흔셋 바리스타", "The seventy-three-year-old barista"), m: L(`${S.step + 1}/${N}장, 선화동 골목 카페`, `Chapter ${S.step + 1}/${N}, Seonhwa-dong alley café`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "grancafe"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("👵 일흔셋 바리스타", "👵 The seventy-three-year-old barista"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("선화동 골목 카페 입구 칠판에 오늘의 한 줄이 적혀 있다. 오후 세 시면 테이블이 붙고, 라테 위엔 은행잎이 그려진다.", "The chalkboard at the Seonhwa-dong café shows today's saying. At three p.m. the tables get pushed together, and ginkgo leaves appear on the lattes."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 선화동에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Seonhwa-dong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orgr:" + S.step + a) - mix("orgr:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "grancafe-done";
            p.append(el("p", null, res.gift ? L("금 할머니가 도장 카드에 은행잎 도장을 꾹 찍어 준다. \"열 개 모으면 감자 라테 공짜야.\"", "Grandma Geum presses a ginkgo stamp onto a card for you. \"Collect ten and the potato latte is on the house.\"") : L("금 할머니가 우유 주전자를 들고 손을 흔든다. \"쉬익에서 쯧쯧, 잊지 마.\"", "Grandma Geum waves with the milk pitcher. \"Hiss to tsk-tsk. Don't forget.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.granCafe = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
