/* campus-banhmi.js: 🥖 란 사장님의 첫 가게. 베트남에서 와 가양동에 산 지 십 년 된 란 사장님(지어낸 인물)이 가양 시장 빈 점포에 반미 가게를 여는 걸 돕고, 옆 빵집과 시장 상인들이 첫 손님이 되는 시내 이야기 다섯 장.
   - 버스로 용전, 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 빈 점포, 2장 서류 더미, 3장 옆 빵집, 4장 손님 없는 개업 날, 5장 두 나라 메뉴판. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 banhmi_coupon(첫 손님 쿠폰, 버프).
   이벤트 banhMi {step, good, done, warm}
   API: KRPG.banhMi = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.banhmi.v1"  끄기 ?banhmi=0, 시험 ?banhmiany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]banhmi=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.banhmi.v1", ANY = /[?&]banhmiany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["가양 시장 끝, 셔터 반쯤 올라간 빈 점포. 란 사장님이 사다리 위에서 종이 간판을 붙였다 뗐다 한다. \"반미, 베트남 샌드위치.\" \"가양동 산 지 십 년. 공장 식당에서 일하다 처음으로 내 가게를 해요. 근데 간판 글씨가 맞는지 모르겠어요.\"", "At the end of the Gayang market, an empty shop with the shutter half up. Lan is on a ladder, sticking up a paper sign and taking it down again: \"Banh mi, Vietnamese sandwiches.\" \"Ten years in Gayang-dong. I worked in a factory cafeteria, and now my very first shop. But I'm not sure the sign is right.\""],
      [[["사다리를 잡아 드리며 가게를 열게 된 이야기를 듣는다", "Hold the ladder and hear how the shop came to be"], 1, ["\"고향 호이안에서 엄마가 반미 수레를 했어요. 아침마다 바게트 굽는 냄새로 깼어요.\" 란 사장님이 사다리에서 내려와 웃는다. \"여기 사람들한테도 그 냄새 맡게 해 주고 싶어요.\"", "\"Back home in Hoi An, my mom ran a banh mi cart. I woke up every morning to the smell of baking bread.\" Lan climbs down and smiles. \"I want people here to smell that too.\""]],
       [["간판 문구를 같이 보며 시장 손님들이 알아보기 쉬운 말로 다듬는다", "Look over the sign together and tweak it so market shoppers will get it at a glance"], 1, ["\"반미\" 밑에 작은 글씨로 \"바삭한 빵에 고기, 채소 듬뿍\"을 더한다. 지나가던 채소 가게 할머니가 읽고 묻는다. \"그럼 우리 채소 쓰는 거야?\" 란 사장님이 웃는다. \"네! 단골 해 주세요.\"", "Under \"Banh mi\" you add, in small print, \"Crispy bread, meat, lots of veggies.\" The vegetable-stall grandma passing by reads it and asks, \"So you'll use our vegetables?\" Lan laughs. \"Yes! Be my regular supplier.\""]],
       [["한국 사람 입맛엔 김밥이 낫지 않겠느냐고 한다", "Suggest gimbap might suit Korean tastes better"], 0, ["란 사장님 손이 멈춘다. \"김밥은 옆에 세 집이 해요. 나는 내가 잘하는 걸 하고 싶어요.\"", "Lan's hands stop. \"Three shops nearby already do gimbap. I want to make what I'm good at.\""]]]],
    [["란 사장님 책상에 서류가 쌓여 있다. 사업자 등록, 위생 교육, 영업 신고, 카드 단말기 신청. \"한국말은 다 하는데, 서류 말은 어려워요. '해당 사항 없음'이 무슨 뜻이에요?\"", "Paperwork piles up on Lan's desk: business registration, food hygiene training, operating permit, card reader application. \"I speak Korean fine, but document Korean is hard. What does 'not applicable' mean?\""],
      [[["구청 창구에 같이 가서 한 장씩 읽어 가며 채운다", "Go to the district office together and fill them out page by page"], 1, ["창구 직원이 천천히 짚어 준다. \"여기는 안 쓰셔도 돼요.\" 란 사장님이 수첩에 적는다. '해당 사항 없음 = 안 써도 됨.' 두 시간 만에 서류 다섯 장이 끝난다.", "The clerk walks through it slowly. \"You can skip this part.\" Lan writes in a notebook: 'not applicable = skip it.' Two hours later, five forms are done."]],
       ["friend", 1, ["친구가 다문화 가족 센터의 창업 상담 창구를 찾아낸다. 상담사가 베트남어 안내서를 꺼낸다. \"처음 가게 하시는 분들 다 여기서 시작해요. 위생 교육도 베트남어 자막 있어요.\"", "Your friend finds the start-up desk at the multicultural family center. The counselor pulls out a Vietnamese guide. \"Everyone opening their first shop starts here. The hygiene training even has Vietnamese subtitles.\""]],
       [["대행 업체에 맡기라고 한다", "Suggest paying an agency to do it"], 0, ["견적서를 본 란 사장님이 한숨을 쉰다. \"이 돈이면 바게트 오백 개예요.\"", "Lan sighs at the quote. \"That's five hundred baguettes.\""]]]],
    [["옆 빵집 사장님이 팔짱을 끼고 찾아왔다. \"빵 장사를 바로 옆에서 하면 어떡해요. 우리 손님 다 뺏기겠네.\" 시장 분위기가 싸해진다.", "The bakery owner next door shows up, arms crossed. \"Selling bread right next to me? You'll steal all my customers.\" The market mood turns chilly."],
      [[["란 사장님 반미용 바게트를 옆 빵집에서 매일 받아 쓰자고 제안한다", "Propose that Lan buy the banh mi baguettes from the bakery next door every day"], 1, ["빵집 사장님이 눈을 깜빡인다. \"하루 몇 개?\" \"쉰 개요.\" 둘이 계산기를 두드린다. 다음 날 새벽, 빵집 오븐에서 란 사장님 레시피 바게트가 나온다. \"쌀가루를 조금 넣는 거군.\"", "The bakery owner blinks. \"How many a day?\" \"Fifty.\" They both punch calculators. The next dawn, the bakery oven turns out baguettes from Lan's recipe. \"A little rice flour, eh?\""]],
       [["두 가게가 같이 쓰는 '빵 지도' 전단을 만들자고 한다", "Suggest making a joint 'bread map' flyer for both shops"], 1, ["전단 한쪽엔 빵집 단팥빵, 한쪽엔 반미. 가운데 문구: \"빵 좋아하는 사람은 가양 시장 끝으로.\" 빵집 사장님이 전단을 들고 웃는다. \"손님이 둘로 나뉘는 게 아니라 둘이 되는 거네.\"", "One side shows the bakery's red-bean buns, the other the banh mi. Across the middle: \"Bread lovers, head to the end of the Gayang market.\" The bakery owner laughs, holding the flyer. \"We don't split the customers. We double them.\""]],
       [["메뉴가 다르니 신경 쓰지 말라고 한다", "Tell Lan the menus are different, so ignore it"], 0, ["빵집 사장님이 시장 상인회에 이야기를 꺼낸다. 다음 날 란 사장님 가게 앞에 시장 사람들 발길이 뜸하다.", "The bakery owner brings it up at the merchants' association. The next day, few market folks stop by Lan's shop."]]]],
    [["개업 날 아침. 바게트 쉰 개를 구웠는데 점심까지 손님이 셋이다. 시장 사람들이 지나가며 힐끔 볼 뿐 들어오지 않는다. \"반미가 뭔지 몰라서 그래요.\" 란 사장님이 앞치마를 만지작거린다.", "Opening day. Fifty baguettes baked, three customers by lunch. Market folks glance as they pass but don't come in. \"They don't know what banh mi is.\" Lan fidgets with the apron."],
      [[["반미를 한입 크기로 잘라 시장 가게마다 돌며 맛보게 한다", "Cut banh mi into bite-sized pieces and take samples to every stall in the market"], 1, ["생선 가게 사장님이 한입 먹고 눈이 커진다. \"이거 고수 빼면 우리 애들도 먹겠네.\" 오후가 되자 시장 상인들이 점심 주문을 몰아서 넣는다. 바게트 쉰 개가 세 시에 바닥난다.", "The fishmonger takes a bite and their eyes go wide. \"Hold the cilantro and my kids would eat this.\" By afternoon, the merchants are placing group lunch orders. All fifty baguettes are gone by three."]],
       [["학교 유학생 단체방과 친구들에게 개업 소식을 알린다", "Spread the opening news through the campus international-student chat and your friends"], 1, ["버스에서 유학생 열둘이 우르르 내린다. 베트남에서 온 대학원생이 반미를 들고 말을 잃는다. \"엄마 맛이에요.\" 란 사장님이 그 학생에게 하나를 더 싸 준다.", "Twelve international students pile off the bus. A grad student from Vietnam takes a bite and goes quiet. \"It tastes like my mom's.\" Lan wraps up another one for them."]],
       [["가격을 반으로 내려 일단 손님을 모으자고 한다", "Suggest halving the price to draw people in"], 0, ["손님이 조금 는다. 저녁에 장부를 본 란 사장님이 머리를 감싼다. \"팔수록 손해예요.\"", "A few more customers come. That night Lan looks at the ledger and holds their head. \"The more I sell, the more I lose.\""]]]],
    [["한 달 뒤. 가게 앞에 줄이 선다. 고수 넣은 것, 뺀 것, 김치 반미까지 생겼다. 란 사장님이 말한다. \"메뉴판을 다시 쓰고 싶어요. 우리 가게답게.\"", "A month later. There's a line outside. With cilantro, without, and now a kimchi banh mi too. Lan says, \"I want to rewrite the menu board. Something that's truly us.\""],
      [[["한국어와 베트남어를 나란히 쓴 두 나라 메뉴판을 같이 만든다", "Make a two-language menu board together, Korean and Vietnamese side by side"], 1, ["\"고수 빼 주세요 = Không rau mùi.\" 메뉴판 아래 작은 칸이 인기다. 시장 아이들이 베트남어로 주문하는 걸 놀이처럼 한다. 란 사장님 딸이 학교에서 자랑한다. \"우리 엄마 가게는 두 나라 말로 주문해.\"", "\"No cilantro, please = Không rau mùi.\" The little phrase box at the bottom is a hit. Market kids order in Vietnamese like it's a game. Lan's daughter brags at school: \"At my mom's shop, you order in two languages.\""]],
       [["빵집 사장님, 채소 가게 할머니와 '시장 반미'를 새 메뉴로 만든다", "Create a new 'Market Banh Mi' with the bakery owner and the vegetable-stall grandma"], 1, ["빵집 바게트, 채소 가게 무생채, 정육점 불고기. 메뉴판 맨 위에 \"가양 시장 반미\"가 올라간다. 이름 옆에 세 가게 이름이 나란히 적혀 있다.", "The bakery's baguette, the vegetable stall's radish salad, the butcher's bulgogi. \"Gayang Market Banh Mi\" goes to the top of the menu, with the three shops' names listed side by side."]],
       [["메뉴판은 그대로 두고 축하 인사만 하고 간다", "Leave the menu as is, offer congratulations, and go"], 0, ["란 사장님이 손을 흔든다. 메뉴판 귀퉁이에 테이프로 붙인 '김치 반미' 종이가 바람에 펄럭인다.", "Lan waves. A taped-on 'Kimchi Banh Mi' note flaps in the wind at the corner of the menu."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.banhmi_coupon) K.bag.ITEMS.banhmi_coupon = { ic: "🥖", n: ["반미 첫 손님 쿠폰", "A first-customer banh mi coupon"], price: 0, buff: 10, d: ["가양 시장 란 사장님 가게의 첫 손님 쿠폰. 들고 있으면 10분 동안 XP +10%.", "A first-customer coupon from Lan's shop in the Gayang market. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("ban:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("banhmi:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🥖 가양 시장 끝 빈 점포, 사다리 위에서 누가 종이 간판을 붙였다 뗐다 한다.", "🥖 At an empty shop at the end of the Gayang market, someone on a ladder keeps putting up and taking down a paper sign."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "banhmi"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("banhmi_coupon", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("란 사장님의 첫 가게", "Lan's first shop"));
      if (good) K.life?.add?.("social", 8);
      K.emit("banhMi", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🥖", color: "#fcd34d", t: L("란 사장님의 첫 가게", "Lan's first shop"), m: L(`${S.step + 1}/${N}장, 가양 시장`, `Chapter ${S.step + 1}/${N}, Gayang market`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "banhmi"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥖 란 사장님의 첫 가게", "🥖 Lan's first shop"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가양 시장 끝 반미 가게 앞에 줄이 서 있다. 메뉴판 맨 위 \"가양 시장 반미\" 옆에 빵집, 채소 가게, 정육점 이름이 나란히 적혀 있다.", "There's a line at the banh mi shop at the end of the Gayang market. At the top of the menu, next to \"Gayang Market Banh Mi,\" are the names of the bakery, the vegetable stall, and the butcher."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orba:" + S.step + a) - mix("orba:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "banhmi-done";
            p.append(el("p", null, res.gift ? L("란 사장님이 첫 손님 쿠폰을 건넨다. \"평생 고수 추가 공짜예요. 첫날 도와준 사람이니까.\"", "Lan hands you a first-customer coupon. \"Free extra cilantro for life. You helped on day one.\"") : L("란 사장님이 바게트를 한 아름 안고 손을 흔든다. \"다음엔 김치 반미 먹어 봐요.\"", "Lan waves with an armful of baguettes. \"Try the kimchi banh mi next time.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.banhMi = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
