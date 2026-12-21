/* campus-debtlist.js: 🐷 빚 목록 한 장. 탄방동 원룸에 사는 스물일곱 무결(지어낸 인물)은 둔산 상담 센터에서 전화 응대 일을 한다. 카드 리볼빙과 현금 서비스를 돌려 막다 보니 빚이 천팔백만 원. 독촉 문자가 하루 열 통, 그 사이로 '무직자도 당일 대출' 문자가 끼어든다. 부모님은 모른다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 둔산, 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 당일 대출 문자, 2장 숫자 적기, 3장 돈 없는 주말, 4장 부모님, 5장 첫 상환일. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 piggy(돼지 저금통, 버프).
   이벤트 debtList {step, good, done, warm}
   API: KRPG.debtList = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.debtlist.v1"  끄기 ?debtlist=0, 시험 ?debtlistany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]debtlist=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.debtlist.v1", ANY = /[?&]debtlistany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["밤 열 시, 탄방동 편의점 앞 파라솔. 무결 휴대폰이 계속 떤다. '결제 대금 연체 안내.' '리볼빙 이월 금액.' 그리고 한 통. '무직자, 연체자도 OK. 당일 300만 원.' 무결 엄지가 링크 위에서 멈춘다. \"이번 달만 막으면 돼요. 다음 달 월급 들어오면.\"", "10 p.m., under a parasol outside a Tanbang-dong convenience store. Mugyeol's phone keeps buzzing. \"Payment overdue notice.\" \"Revolving balance carried over.\" And one more: \"Unemployed or behind on payments? No problem. 3 million won today.\" Mugyeol's thumb hovers over the link. \"I just need to get through this month. Once next month's pay comes in.\""],
      [[["링크는 누르지 말자고 하고, 오늘은 빚이 몇 군데에 얼마인지 종이에 적기만 하자고 한다", "Say not to tap the link, and that tonight you'll just write on paper where the debts are and how much"], 1, ["영수증 뒷면에 적는다. 카드 A, 카드 B, 현금 서비스, 리볼빙. 처음엔 무결이 '대충 천만 원'이라고 했다. 다 더하니 천팔백. 무결이 종이를 한참 본다. \"무서운데, 이상하게 덜 무서워요. 숫자가 머릿속에서만 커지고 있었나 봐요.\" 링크 문자는 지운다.", "You write on the back of a receipt: card A, card B, cash advance, revolving balance. Mugyeol had said \"about ten million.\" The total comes to eighteen million. Mugyeol stares at the paper a long time. \"It's scary, but weirdly less scary. I guess the number only kept growing in my head.\" The link text gets deleted."]],
       [["그 문자가 불법 대출 광고일 수 있다고 말하고, 같이 신고 방법을 찾아본다", "Say that text may be an illegal loan ad, and look up together how to report it"], 1, ["무결이 검색한다. 이런 문자로 빌리면 이자가 한 해에 몇백 퍼센트. 갚지 못하면 가족과 직장에 연락을 돌린다는 기사들. 무결이 문자를 신고하고 번호를 차단한다. \"제가 이걸 누를 뻔했다니.\" 손이 조금 떤다. 그래도 링크는 지워졌다.", "Mugyeol searches. Loans from texts like this can carry interest of hundreds of percent a year. Article after article about lenders calling borrowers' families and workplaces. Mugyeol reports the text and blocks the number. \"I almost tapped that.\" Hands trembling a little. But the link is gone."]],
       [["급한 불부터 꺼야 하니 일단 그 대출로 이번 달을 넘기고 다음 달에 갚자고 한다", "Say the urgent fire comes first, so take that loan to get through the month and pay it back next month"], 0, ["무결이 링크를 누른다. 십 분 만에 돈이 들어온다. 이틀 뒤 문자. '이자 포함 상환액 안내.' 숫자가 이상하다. 일주일 이자가 원금의 삼분의 일. 그다음 주, 무결 회사로 모르는 번호가 전화를 건다.", "Mugyeol taps the link. The money arrives in ten minutes. Two days later, a text: \"Repayment amount including interest.\" The number looks wrong. One week's interest is a third of the principal. The following week, an unknown number calls Mugyeol's workplace."]]]],
    [["무결 원룸. 빚 목록 종이가 냉장고에 붙어 있다. 월급은 이백십만 원. 카드 최소 결제액만 백사십만 원. 무결이 말한다. \"한 달에 칠십으로 사는 게 말이 돼요? 월세가 오십인데.\"", "Mugyeol's studio. The debt list is stuck to the fridge. Monthly pay: 2.1 million won. Minimum card payments alone: 1.4 million. Mugyeol says, \"How am I supposed to live on seven hundred thousand? Rent is five hundred.\""],
      [[["신용회복위원회 같은 공공 상담에서 채무 조정을 받을 수 있는지 상담을 예약하자고 한다", "Suggest booking a consultation with a public credit counseling body to see whether a debt adjustment is possible"], 1, ["둔산 상담 지부, 목요일 오후. 나 선생님이 빚 목록 종이를 보고 끄덕인다. \"적어 오신 분 드물어요. 반은 끝났네요.\" 연체 기간, 소득, 생활비를 하나씩 확인한다. \"이자를 줄이고 기간을 늘리는 조정을 신청해 볼 수 있어요.\" 무결이 처음으로 '다음 달'이 아니라 '오 년 계획'이라는 말을 듣는다.", "The Dunsan branch, Thursday afternoon. Counselor Na looks at the debt list and nods. \"Not many people come in with it written down. You're halfway there.\" Overdue periods, income, living costs, checked one by one. \"You could apply for an adjustment that lowers interest and stretches the term.\" For the first time, Mugyeol hears not \"next month\" but \"a five-year plan.\""]],
       [["이번 달 들어오고 나가는 돈을 하루 단위로 표로 만들어, 줄일 수 있는 것과 못 줄이는 것을 나눈다", "Build a day-by-day table of this month's money in and out, and split it into what can and can't be cut"], 1, ["못 줄이는 것: 월세, 교통비, 휴대폰. 줄일 수 있는 것: 배달 열두 번, 구독 다섯 개, 편의점 야식. 무결이 구독 넷을 끊는다. \"이거 다 스트레스 받아서 시킨 거예요. 빚 생각하면 스트레스 받고, 스트레스 받으면 시키고.\" 그 고리가 표 위에서 보인다.", "Can't cut: rent, transit, phone. Can cut: twelve delivery orders, five subscriptions, late-night convenience snacks. Mugyeol cancels four subscriptions. \"I ordered all these because I was stressed. Thinking about the debt stresses me out, and when I'm stressed I order.\" On the table, you can see the loop."]],
       [["월급으로는 답이 없으니 코인이나 주식으로 한 번에 불려서 갚자고 한다", "Say salary alone won't cut it, so try growing the money fast with crypto or stocks to pay it off in one go"], 0, ["무결이 남은 칠십만 원을 넣는다. 사흘 동안 올라간다. 무결이 웃는다. 나흘째 반 토막. 무결이 그 화면을 캡처하지도 못한다. 냉장고의 빚 목록 종이가 떨어져 바닥에 있다. 무결은 줍지 않는다.", "Mugyeol puts in the remaining seven hundred thousand. Up for three days; Mugyeol grins. On day four, it's cut in half. Mugyeol can't even bring themselves to screenshot it. The debt list has fallen from the fridge to the floor. Mugyeol leaves it there."]]]],
    [["금요일 저녁. 회사 동기들이 둔산 고깃집 단톡방을 연다. '오늘 회식 각? n분의 1.' 무결이 휴대폰을 엎는다. \"요즘 맨날 핑계 대요. 이러다 다 멀어질 것 같아요. 돈 없다고 말하는 게 빚보다 창피해요.\"", "Friday evening. Mugyeol's coworkers open a group chat about a barbecue place in Dunsan: \"Dinner tonight? Split the bill.\" Mugyeol turns the phone face down. \"I keep making excuses lately. I'm going to drift away from everyone. Saying I'm broke is more embarrassing than the debt.\""],
      [[["동기 한 명에게만 솔직하게 '요즘 돈 아끼는 중'이라고 말해 보자고 한다", "Suggest telling just one coworker honestly, \"I'm saving money these days\""], 1, ["무결이 제일 친한 동기에게 보낸다. '나 요즘 빚 갚는 중이라 고깃집은 패스. 대신 공원 산책은 콜.' 답이 바로 온다. '나도 학자금 갚는 중ㅋㅋ 일요일 아침 한밭수목원?' 무결이 화면을 보여 준다. \"나만 그런 줄 알았어요.\"", "Mugyeol texts the closest coworker: \"Paying off debt these days, so I'll skip barbecue. But I'm in for a walk in the park.\" A reply comes right away: \"I'm paying off student loans too lol. Sunday morning at Hanbat Arboretum?\" Mugyeol shows you the screen. \"I thought it was just me.\""]],
       ["friend", 1, ["친구가 '돈 안 드는 주말 목록'을 들고 온다. 도서관 영화 상영, 수목원, 시청 광장 버스킹, 집에서 떡볶이. 셋이 토요일에 그중 둘을 한다. 쓴 돈은 떡볶이 재료 팔천 원, 셋이 나눠서. 무결이 말한다. \"빚 생긴 뒤로 제일 재밌는 토요일이에요.\"", "Your friend arrives with a \"free weekend list\": film screenings at the library, the arboretum, busking at City Hall plaza, tteokbokki at home. The three of you do two of them on Saturday. Total spent: eight thousand won on tteokbokki ingredients, split three ways. Mugyeol says, \"Best Saturday since the debt started.\""]],
       [["회식은 사회생활이니 이번만 카드로 긁고 가자고 한다", "Say dinners with coworkers are part of work life, so just put this one on the card"], 0, ["무결이 간다. 즐겁다. 사만 이천 원. 다음 날 카드 앱에 리볼빙 잔액이 또 늘어 있다. 무결이 빚 목록 종이에 숫자를 고쳐 쓴다. 이번엔 볼펜이 종이를 찢는다.", "Mugyeol goes. It's fun. Forty-two thousand won. The next day the card app shows the revolving balance grown again. Mugyeol updates the number on the debt list. This time the pen tears through the paper."]]]],
    [["추석 전. 엄마 전화. \"명절에 오지? 이번에 아빠 차 바꾸는데 좀 보탤 수 있니?\" 무결이 대답을 못 한다. 전화를 끊고 말한다. \"부모님이 알면 무너질 거예요. 근데 계속 숨기니까 저도 무너져요.\"", "Just before Chuseok, Mom calls. \"You're coming home for the holiday? Dad's replacing the car this time. Could you chip in a little?\" Mugyeol can't answer. After hanging up: \"If my parents find out, they'll fall apart. But hiding it keeps me falling apart too.\""],
      [[["무결이 정한 만큼만, 도와 달라는 말이 아니라 상황을 알리는 말로 같이 준비한다", "Help Mugyeol prepare to share only as much as Mugyeol decides, as an update, not a request for help"], 1, ["무결이 적는다. '빚이 좀 있어. 공공 상담 받아서 오 년 계획으로 갚는 중이야. 돈은 안 보태도 돼. 차 바꾸는 건 이번엔 못 보태.' 추석 밤, 무결이 읽는다. 엄마가 한참 말이 없다가 묻는다. \"밥은 먹고 다니니?\" 아빠가 말한다. \"계획 세웠으면 됐다.\"", "Mugyeol writes: \"I have some debt. I'm on a five-year repayment plan through public counseling. You don't need to give me money. I can't chip in for the car this time.\" On Chuseok night, Mugyeol reads it out. Mom is quiet a long while, then asks, \"Are you eating properly?\" Dad says, \"If you've made a plan, that's enough.\""]],
       [["아직 말할 준비가 안 됐으면, 대신 사정을 아는 믿을 사람 하나를 정해 두자고 한다", "If Mugyeol isn't ready to tell them, suggest choosing one trusted person who knows the situation instead"], 1, ["무결이 고른다. 사촌 하나. 둘이 카페에서 만난다. 사촌이 말한다. \"나도 이 년 전에 같은 상담 받았어.\" 무결이 웃다 운다. 명절엔 '차는 이번엔 어렵다'고만 말한다. 사촌이 옆에서 거든다. \"요즘 다 어려워요.\"", "Mugyeol chooses one cousin. They meet at a café. The cousin says, \"I went to the same counseling two years ago.\" Mugyeol laughs, then cries. Over the holiday, Mugyeol just says the car will be hard this time. The cousin backs Mugyeol up: \"Everyone's struggling these days.\""]],
       [["부모님께 당신이 대신 전화해서 갚아 주실 수 있는지 여쭤 보자고 한다", "Offer to call Mugyeol's parents yourself and ask whether they could pay it off"], 0, ["무결이 펄쩍 뛴다. \"그건 아니에요.\" 그래도 엄마에게 무슨 일이 있다는 느낌은 전해졌다. 엄마가 매일 전화한다. \"무슨 일이야? 사고 쳤어?\" 무결이 휴대폰을 무음으로 해 둔다. 독촉 문자와 엄마 전화가 같은 화면에 쌓인다.", "Mugyeol jumps. \"No way.\" Still, Mom senses something is wrong and calls every day. \"What's going on? Are you in trouble?\" Mugyeol mutes the phone. Collection texts and Mom's calls pile up on the same screen."]]]],
    [["채무 조정 승인 뒤 첫 상환일. 이자가 줄고 기간이 오 년으로 늘었다. 한 달 상환액은 육십만 원. 무결이 은행 앱의 이체 버튼 앞에서 숨을 고른다. 독촉 문자는 지난주부터 오지 않는다. \"육십 번 중에 첫 번째예요.\"", "The first repayment day after the debt adjustment was approved. Lower interest, a five-year term, six hundred thousand won a month. Mugyeol takes a breath at the transfer button in the bank app. No collection texts since last week. \"First of sixty.\""],
      [[["이체를 누르고 나서, 빚 목록 종이 옆에 육십 칸짜리 표를 붙이고 첫 칸을 같이 칠한다", "After the transfer, stick a sixty-box chart beside the debt list and color in the first box together"], 1, ["무결이 첫 칸을 초록색으로 칠한다. 육십 칸 중 하나. 작다. 무결이 말한다. \"작은데, 제 손으로 칠한 거예요.\" 그 옆에 무결이 돼지 저금통을 놓는다. 비상금 통이다. 매달 만 원. \"다시 카드 안 쓰려고요. 급할 땐 이 돼지가 먼저.\"", "Mugyeol colors the first box green. One of sixty. Small. \"Small, but I colored it in myself.\" Next to it, Mugyeol sets a piggy bank: an emergency fund, ten thousand won a month. \"So I don't reach for the card again. In a pinch, the pig goes first.\""]],
       [["무결이 회사에서 비슷한 처지 동료가 있으면 상담 이야기를 해 줄 수 있게 돕는다", "Help Mugyeol be ready to share the counseling route with any coworker in the same spot"], 1, ["며칠 뒤 점심시간, 무결 옆자리 동료가 한숨을 쉰다. 카드 앱 화면이 보인다. 무결이 조용히 말한다. \"나도 그거 했었어. 목요일에 같이 가 볼래?\" 동료가 놀란다. \"너가?\" 무결이 빚 목록 사진을 보여 준다. 첫 칸이 초록색이다.", "A few days later at lunch, the coworker next to Mugyeol sighs; a card app is on their screen. Mugyeol says quietly, \"I was there too. Want to go together Thursday?\" The coworker is stunned. \"You?\" Mugyeol shows a photo of the debt list. The first box is green."]],
       [["이제 조정됐으니 리볼빙은 급할 때만 다시 켜 두자고 한다", "Now that it's adjusted, suggest turning revolving credit back on, just for emergencies"], 0, ["무결이 다시 켠다. 급할 때만. 두 달 뒤 급한 일이 세 번 생긴다. 생일 선물, 병원비, 배달. 상담 조건에 새 빚이 걸린다. 나 선생님에게서 전화가 온다. \"무결 씨, 조정 유지가 어려워질 수 있어요.\"", "Mugyeol switches it back on. Just for emergencies. Within two months, three emergencies: a birthday gift, a hospital bill, a delivery order. The new debt runs into the adjustment terms. Counselor Na calls. \"Mugyeol, keeping the adjustment may become difficult.\""]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.piggy) K.bag.ITEMS.piggy = { ic: "🐷", n: ["돼지 저금통", "The piggy bank"], price: 0, buff: 10, d: ["무결의 비상금 돼지. 급할 땐 카드보다 이게 먼저. 들고 있으면 10분 동안 XP +10%.", "Mugyeol's emergency-fund pig. In a pinch, this before the card. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("deb:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("debtlist:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🐷 밤 열 시 탄방동 편의점 앞, 무결 휴대폰에 독촉 문자가 쌓인다. 그 사이로 한 통. '연체자도 OK. 당일 300만 원.'", "🐷 10 p.m. outside a Tanbang-dong convenience store, collection texts pile up on Mugyeol's phone. Among them: \"Behind on payments? No problem. 3 million won today.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "debtlist"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("piggy", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("빚 목록 한 장", "One Page of Debts"));
      if (good) K.life?.add?.("social", 8);
      K.emit("debtList", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🐷", color: "#fbcfe8", t: L("빚 목록 한 장", "One Page of Debts"), m: L(`${S.step + 1}/${N}장, 탄방동 편의점 앞과 둔산 상담 지부`, `Chapter ${S.step + 1}/${N}, Outside a Tanbang-dong convenience store and the Dunsan counseling branch`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "debtlist"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🐷 빚 목록 한 장", "🐷 One Page of Debts"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("탄방동 편의점 파라솔 기둥에 작은 스티커. '당일 대출 문자는 누르기 전에 한 번 더. 빚은 종이에 적으면 작아집니다.'", "A small sticker on the Tanbang-dong convenience store parasol pole: \"Before you tap a same-day loan text, think twice. Debts shrink when you write them down.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산, 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan or Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orde:" + S.step + a) - mix("orde:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "debtlist-done";
            p.append(el("p", null, res.gift ? L("무결이 작은 돼지 저금통을 건넨다. \"제 거랑 같은 거예요. 급할 땐 이 돼지가 먼저.\"", "Mugyeol hands over a small piggy bank. \"Same as mine. In a pinch, the pig goes first.\"") : L("무결이 초록 칸이 하나 칠해진 표를 보여 준다. \"링크 누르지 말자고 해 준 거, 그게 시작이었어요.\"", "Mugyeol shows you the chart with one green box. \"When you said not to tap that link, that was the start.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.debtList = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
