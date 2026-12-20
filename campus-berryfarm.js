/* campus-berryfarm.js: 🫐 같이 농장의 블루베리. 보문산 아래 발달장애 청년들이 일하는 블루베리 농장 '같이 농장'에 풍년이 들었는데 팔 데가 없자, 열매를 누구보다 정확히 고르는 스물다섯 우진과 사회복지사 소담(모두 지어낸 인물)과 함께 판로를 여는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 풍년, 2장 팔 곳, 3장 새벽 배달, 4장 알이 작다, 5장 수확 체험의 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 berry_box(블루베리 한 줌, 버프).
   이벤트 berryFarm {step, good, done, warm}
   API: KRPG.berryFarm = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.berryfarm.v1"  끄기 ?berryfarm=0, 시험 ?berryfarmany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]berryfarm=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.berryfarm.v1", ANY = /[?&]berryfarmany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["보문산 아래 비닐하우스, 문 위 나무판에 '같이 농장.' 블루베리가 가지마다 휘게 달렸다. 스물다섯 우진이 열매를 하나씩 손끝으로 굴려 보고 바구니 셋에 나눈다. 쉬지 않고, 틀리지 않고. 사회복지사 소담이 한숨을 쉰다. \"올해 풍년인데, 팔 데가 없어요. 작년 거래처가 문을 닫았거든요.\"", "A greenhouse at the foot of Bomunsan. A wooden sign over the door: 'Together Farm.' Blueberries hang so thick the branches bend. Twenty-five-year-old Ujin rolls each berry between their fingertips and sorts them into three baskets. No pauses, no mistakes. Social worker Sodam sighs. \"Bumper crop this year, and nowhere to sell it. Our buyer from last year closed down.\""],
      [[["우진 옆에 앉아 열매 고르는 법을 배운다", "Sit next to Ujin and learn how to sort the berries"], 1, ["우진이 열매 하나를 내민다. \"하얀 가루가 있으면 싱싱해요. 꼭지 쪽이 빨가면 덜 익은 거. 눌러서 말랑하면 잼.\" 따라 해 보는데 세 개 중 하나를 틀린다. 우진이 말없이 바구니를 바꿔 놓는다. 소담이 웃는다. \"우진 씨가 우리 농장 품질 담당이에요.\"", "Ujin holds out a berry. \"White bloom means fresh. Red near the stem means not ripe. Soft when you press it means jam.\" You try and get one in three wrong. Ujin quietly moves it to the right basket. Sodam laughs. \"Ujin is our quality control.\""]],
       [["소담에게 농장이 어떻게 시작됐는지 묻는다", "Ask Sodam how the farm got started"], 1, ["\"졸업하고 갈 데가 없는 청년들이 많았어요. 같이 일할 데를 만들자고 해서 여섯 해 전에.\" 소담이 하우스를 둘러본다. \"넷이 일해요. 다들 손이 정확해요. 문제는 우리가 장사를 몰라요.\"", "\"So many young people had nowhere to go after school. We wanted a place to work together, so six years ago we started this.\" Sodam looks around the greenhouse. \"Four people work here. Everyone has precise hands. The problem is, none of us know how to sell.\""]],
       [["사정이 딱하니 몇 상자 사 주겠다고 한다", "Say it's a sad situation, so you'll buy a few boxes out of sympathy"], 0, ["소담이 고맙다고 하면서도 웃음이 옅다. \"고마워요. 근데 한 번 사 주시는 걸로는 내년이 안 와요.\" 우진은 바구니에서 눈을 떼지 않는다.", "Sodam thanks you, but the smile is thin. \"Thank you. But a one-time purchase doesn't get us to next year.\" Ujin doesn't look up from the baskets."]]]],
    [["\"한 해 동안 키운 게 무르기 전에 팔아야 해요. 길어야 열흘.\" 소담이 냉장 창고 문을 연다. 상자가 천장까지 쌓였다.", "\"We have to sell a year's growth before it goes soft. Ten days at most.\" Sodam opens the cold storage. Boxes are stacked to the ceiling."],
      [[["중구 시장 과일 가게 사장님들께 맛보기 상자를 돌리며 납품을 부탁한다", "Take tasting boxes to fruit stalls at the Jung-gu market and ask them to carry the berries"], 1, ["과일 가게 사장님이 하나 집어 먹고 또 하나 먹는다. \"이 알, 고른 사람 누구야? 다 똑같이 잘 익었네.\" 우진이 손을 든다. 사장님이 계산기를 두드린다. \"매주 스무 상자. 이 사람이 고른 걸로.\"", "The fruit vendor eats one, then another. \"Who sorted these? Every single one is perfectly ripe.\" Ujin raises a hand. The vendor taps a calculator. \"Twenty boxes a week. Sorted by this one.\""]],
       ["friend", 1, ["친구가 학교 창업 동아리를 데려온다. 대학생들이 농장 사진을 찍고 주문 페이지를 만든다. 우진이 고르는 손을 가까이 찍은 사진이 맨 위에 걸린다. 첫날 주문 쉰 건. 소담이 화면을 보며 입을 막는다.", "Your friend brings the campus startup club. The students photograph the farm and build an order page. A close-up of Ujin's hands sorting berries goes at the top. Fifty orders on the first day. Sodam covers their mouth, staring at the screen."]],
       [["상자에 '장애인이 키웠어요'를 크게 써 붙이자고 한다", "Suggest writing 'Grown by disabled workers' in big letters on the boxes"], 0, ["소담이 고개를 젓는다. \"맛으로 사 주셨으면 해요. 불쌍해서가 아니라.\" 우진이 상자를 가만히 내려다본다.", "Sodam shakes their head. \"We want people to buy for the taste, not out of pity.\" Ujin looks down at the box in silence."]]]],
    [["주문이 밀려든다. 그런데 블루베리는 따서 하루 안에 닿아야 한다. 농장 트럭은 한 대, 운전할 사람은 소담 하나. 시장, 주문한 집, 학교 급식실까지. 소담이 지도를 보고 이마를 짚는다.", "Orders pour in. But blueberries need to arrive within a day of picking. The farm has one truck, and Sodam is the only driver. The market, home orders, a school cafeteria. Sodam looks at the map and rubs their forehead."],
      [[["우진에게 포장 순서표를 만들어 달라고 한다", "Ask Ujin to make a packing-order chart"], 1, ["이튿날 아침, 하우스 벽에 종이 한 장. 배달 순서대로 상자 번호, 색깔 스티커, 묶는 끈 개수. 우진이 만든 표대로 하니 포장이 한 시간 줄었다. 소담이 표를 들여다본다. \"이거 우리가 여섯 해 동안 못 만든 거네.\"", "The next morning, one sheet of paper on the greenhouse wall: box numbers in delivery order, colored stickers, how many ties per bundle. Following Ujin's chart cuts packing by an hour. Sodam studies it. \"Six years, and we never made one of these.\""]],
       [["시장 납품 상자는 첫 시내버스로 우진과 다른 청년이 들고 가게 한다", "Have Ujin and another worker carry the market boxes on the first city bus"], 1, ["우진이 버스 노선도를 꺼낸다. 이미 다 외웠다. \"6시 12분 첫차, 시장 앞까지 열한 정거장.\" 둘이 상자를 무릎에 안고 탄다. 기사님이 매일 아침 묻는다. \"오늘도 블루베리?\" 소담은 트럭으로 다른 곳을 돈다.", "Ujin pulls out a bus map, already memorized. \"First bus at 6:12, eleven stops to the market.\" The two ride with boxes on their laps. Every morning the driver asks, \"Blueberries again today?\" Sodam takes the truck everywhere else."]],
       [["택배로 한꺼번에 보내자고 한다", "Suggest just shipping everything by courier at once"], 0, ["사흘 걸려 닿은 상자 절반이 물러 있다. 주문 페이지에 별점 하나가 달린다.", "Half the boxes arrive mushy after three days. A one-star review appears on the order page."]]]],
    [["과일 가게 사장님이 전화를 건다. \"손님이 알이 작다고 하네. 옆 가게 수입 블루베리는 엄지만 해.\" 소담이 우진을 본다. 우진이 바구니를 꼭 쥔다.", "The fruit vendor calls. \"Customers say the berries are small. The imported ones next door are the size of a thumb.\" Sodam looks at Ujin. Ujin grips the basket tight."],
      [[["우진에게 알 크기로 등급을 셋으로 나눠 달라고 한다", "Ask Ujin to split the berries into three size grades"], 1, ["우진이 체 세 개를 만든다. 구멍 크기가 다 다르다. 큰 알, 중간 알, 작은 알. 큰 알은 선물 상자로, 중간 알은 시장으로. 과일 가게 사장님이 다시 전화한다. \"선물 상자 열 개 더. 크기가 자로 잰 것 같대.\"", "Ujin makes three sieves with different hole sizes: large, medium, small. Large berries go in gift boxes, medium to the market. The vendor calls back. \"Ten more gift boxes. Customers say they look measured with a ruler.\""]],
       [["작은 알은 잼으로 만들어 따로 팔자고 한다", "Suggest turning the small berries into jam and selling it separately"], 1, ["농장 부엌에서 큰 솥이 끓는다. 작은 알이 잼이 된다. 병마다 우진이 손글씨 라벨을 붙인다. '작은 알이 더 달아요.' 시장에서 잼이 블루베리보다 먼저 떨어진다.", "A big pot bubbles in the farm kitchen. The small berries become jam. Ujin hand-letters a label for every jar: 'Small berries are sweeter.' At the market, the jam sells out before the berries do."]],
       [["작은 건 작은 대로 사라고 하자고 한다", "Say customers should just take them as they come"], 0, ["과일 가게 사장님이 주문을 스무 상자에서 열 상자로 줄인다.", "The vendor cuts the order from twenty boxes to ten."]]]],
    [["수확 끝물, 토요일. 같이 농장이 처음으로 '수확 체험의 날'을 연다. 동네 아이들과 부모들, 과일 가게 사장님, 버스 기사님까지 하우스 앞에 줄을 섰다. 우진이 바구니를 든 채 문 앞에 서 있다.", "The tail end of harvest, a Saturday. Together Farm holds its first 'Harvest Day.' Neighborhood kids and parents, the fruit vendor, even the bus driver line up outside the greenhouse. Ujin stands at the door holding a basket."],
      [[["우진에게 체험 선생님을 맡아 달라고 한다", "Ask Ujin to be the teacher for the day"], 1, ["우진이 아이들 앞에 선다. 처음엔 목소리가 작다. \"하얀 가루가 있으면 싱싱해요.\" 아이 하나가 따라 한다. \"하얀 가루!\" 다음 줄은 조금 크게. \"눌러서 말랑하면 잼.\" 아이들이 다 같이 외친다. \"잼!\" 소담이 뒤에서 사진을 찍는다. 손이 떨려 흔들렸다.", "Ujin stands in front of the kids. Quiet at first. \"White bloom means fresh.\" One kid repeats, \"White bloom!\" The next line a little louder. \"Soft when you press it means jam.\" All the kids shout, \"Jam!\" Sodam snaps a photo from the back. Their hands shake and it comes out blurry."]],
       [["체험이 끝나고 농장 넷과 같이 첫 정산 날 국수를 먹자고 한다", "Suggest all four farm workers go out for noodles together on the first payout day"], 1, ["시장 국숫집. 소담이 봉투 넷을 나눠 준다. 올해 처음 제대로 된 정산이다. 우진이 봉투를 열지 않고 주머니에 넣는다. \"집에 가서 엄마랑 열 거예요.\" 국수 그릇 네 개가 동시에 비워진다.", "A noodle shop in the market. Sodam hands out four envelopes, the first proper payout this year. Ujin pockets theirs without opening it. \"I'm going to open it at home with my mom.\" Four noodle bowls empty at the same time."]],
       [["체험 시작만 보고 먼저 간다", "Watch the start of Harvest Day and leave early"], 0, ["버스 정류장에서 하우스 쪽 웃음소리가 들린다. 무슨 말에 다 같이 웃었는지는 모른다.", "At the bus stop, laughter carries over from the greenhouse. You never find out what made everyone laugh."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.berry_box) K.bag.ITEMS.berry_box = { ic: "🫐", n: ["같이 농장 블루베리", "Together Farm blueberries"], price: 0, buff: 10, d: ["보문산 아래 같이 농장에서 우진이 고른 블루베리 한 줌. 들고 있으면 10분 동안 XP +10%.", "A handful of blueberries sorted by Ujin at Together Farm below Bomunsan. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("ber:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("berryfarm:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🫐 보문산 아래 비닐하우스, 가지마다 블루베리가 휘게 달렸다.", "🫐 In a greenhouse below Bomunsan, blueberries hang so thick the branches bend."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "berryfarm"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("berry_box", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("같이 농장의 블루베리", "Blueberries at Together Farm"));
      if (good) K.life?.add?.("social", 8);
      K.emit("berryFarm", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🫐", color: "#c4b5fd", t: L("같이 농장의 블루베리", "Blueberries at Together Farm"), m: L(`${S.step + 1}/${N}장, 보문산 아래 같이 농장`, `Chapter ${S.step + 1}/${N}, Together Farm, below Bomunsan`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "berryfarm"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🫐 같이 농장의 블루베리", "🫐 Blueberries at Together Farm"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("보문산 아래 같이 농장 하우스 벽에 우진이 만든 포장 순서표와 체 세 개가 걸려 있다. 잼 병마다 \"작은 알이 더 달아요\".", "Ujin's packing chart and three sieves hang on the Together Farm greenhouse wall below Bomunsan. Every jam jar says \"Small berries are sweeter.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to southern Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orbe:" + S.step + a) - mix("orbe:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "berryfarm-done";
            p.append(el("p", null, res.gift ? L("우진이 큰 알만 골라 한 줌 건넨다. \"하얀 가루 있는 것만 골랐어요.\"", "Ujin picks out a handful of the biggest berries for you. \"Only ones with white bloom.\"") : L("소담이 하우스 문에서 손을 흔든다. \"내년 수확 체험 때 또 와요!\"", "Sodam waves from the greenhouse door. \"Come back for next year's Harvest Day!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.berryFarm = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
