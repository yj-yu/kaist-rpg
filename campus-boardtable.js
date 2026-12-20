/* campus-boardtable.js: 🍱 궁동 하숙집 저녁상. 유성 궁동 원룸촌 한가운데 하숙을 접은 지 다섯 해 된 순임 할머니(일흔여섯) 집 부엌이, 휴학생 도경과 카자흐스탄에서 온 대학원생 아이잔(모두 지어낸 인물), 그리고 주인공 덕에 일주일에 한 번 원룸 사람들 저녁상으로 다시 차려지는 시내 이야기 다섯 장.
   - 버스로 유성(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 큰 밥솥, 2장 빈 상, 3장 재료값, 4장 못 먹는 반찬, 5장 거꾸로 차린 상. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 board_recipe(순임 할머니 반찬 노트, 버프).
   이벤트 boardTable {step, good, done, warm}
   API: KRPG.boardTable = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.boardtable.v1"  끄기 ?boardtable=0, 시험 ?boardtableany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]boardtable=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.boardtable.v1", ANY = /[?&]boardtableany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["유성 궁동 원룸촌 골목. 새 원룸 건물 사이에 '하숙' 간판이 녹슨 이층집 하나. 대문 앞에 스무 인분 밥솥이 나와 있다. 순임 할머니(일흔여섯)가 밥솥을 툭 찬다. \"하숙 접은 지 다섯 해야. 이제 버려야지.\" 편의점 도시락 봉지를 든 휴학생 도경이 밥솥 앞에서 걸음을 멈춘다.", "A one-room-apartment alley in Gung-dong, Yuseong. Between new studio buildings stands a two-story house with a rusted \"Boarding House\" sign. A twenty-serving rice cooker sits outside the gate. Sunim, seventy-six, gives it a tap with a foot. \"Five years since I stopped taking boarders. Time to throw it out.\" Dogyeong, a student on leave, stops in front of the cooker holding a convenience-store lunch box bag."],
      [[["밥솥을 버리지 말고, 일주일에 한 번 원룸 사람들 저녁상을 차려 보자고 한다", "Suggest keeping the cooker and setting a dinner table for the studio-dwellers once a week"], 1, ["순임 할머니가 웃음을 터뜨린다. \"요즘 애들이 남의 집 밥을 먹나?\" 도경이 편의점 봉지를 슬쩍 등 뒤로 숨긴다. \"저는 먹을래요.\" 할머니가 밥솥을 도로 들고 들어간다. \"그럼 목요일.\"", "Sunim bursts out laughing. \"Do kids these days even eat at a stranger's house?\" Dogyeong slips the convenience-store bag behind their back. \"I would.\" Grandma Sunim picks up the cooker and carries it back inside. \"Thursday, then.\""]],
       [["할머니께 하숙 하던 시절 얘기를 여쭌다", "Ask Grandma Sunim about the boarding-house days"], 1, ["\"방 일곱에 학생 열넷. 아침 여섯 시에 밥 스무 그릇.\" 할머니가 마루 벽에 붙은 빛바랜 단체 사진을 가리킨다. \"다들 지금 어디서 밥이나 먹는지.\" 도경이 사진을 보다 말한다. \"목요일마다 그 밥, 다시 해 주시면 안 돼요?\"", "\"Seven rooms, fourteen students. Twenty bowls of rice by six in the morning.\" Sunim points to a faded group photo on the living room wall. \"Wonder if any of them eat properly now.\" Dogyeong studies the photo. \"Could you make that rice again, on Thursdays?\""]],
       [["중고로 팔아 드리겠다고 한다", "Offer to sell it secondhand for Grandma Sunim"], 0, ["밥솥이 사진 한 장으로 올라간다. 이틀 뒤 트럭이 와서 싣고 간다. 도경은 편의점 봉지를 들고 원룸 계단을 오른다.", "The cooker goes up online with one photo. Two days later a truck hauls it off. Dogyeong climbs the studio stairs with the convenience-store bag."]]]],
    [["첫 목요일 저녁 일곱 시. 마루에 상 두 개, 반찬 여덟 가지, 밥 스무 그릇. 온 사람은 도경 하나. 순임 할머니가 밥솥 뚜껑을 닫는다. \"내 이럴 줄 알았지.\"", "The first Thursday, seven in the evening. Two tables on the living room floor, eight side dishes, twenty bowls of rice. Only Dogyeong showed up. Sunim closes the cooker lid. \"Knew it.\""],
      [[["골목 원룸 건물 우편함마다 손글씨 초대장을 꽂는다", "Slip a handwritten invitation into the mailbox of every studio building on the alley"], 1, ["'목요일 저녁 일곱 시, 하숙집 밥상. 오천 원, 없으면 설거지.' 마흔 장을 쓴다. 다음 목요일, 대문이 여섯 번 열린다. 신발이 마루 앞에 줄줄이 놓인다. 할머니가 밥을 한 주걱 더 푼다.", "\"Thursday at seven, boarding-house dinner. 5,000 won, or wash the dishes.\" You write forty. The next Thursday the gate opens six times. Shoes line up outside the living room. Sunim scoops another paddle of rice."]],
       [["도경 학과 유학생 단톡에 아이잔에게 소개를 부탁한다", "Ask Aizhan to share it in the international students' group chat from Dogyeong's department"], 1, ["아이잔이 글을 올린다. '한국 할머니 집밥, 목요일.' 다음 주 대문 앞에 학생 일곱이 선다. 아이잔이 신발을 벗다 할머니에게 고개를 숙인다. \"안녕하세요, 할머니. 저 김치 좋아해요.\" 할머니 얼굴이 환해진다.", "Aizhan posts: \"Korean grandma's home cooking, Thursdays.\" The next week seven students stand at the gate. Taking off their shoes, Aizhan bows to Grandma Sunim. \"Hello, Grandma. I like kimchi.\" Sunim's face lights up."]],
       [["배달 앱에 광고를 올리자고 한다", "Suggest putting an ad on a delivery app"], 0, ["할머니가 손사래를 친다. \"남의 집 마루를 무슨 가게처럼.\" 다음 목요일도 상에는 도경 혼자다.", "Sunim waves the idea away. \"Treating someone's living room like a shop.\" The next Thursday, Dogyeong eats alone again."]]]],
    [["한 달 뒤, 목요일마다 열다섯 명. 순임 할머니가 장바구니 영수증을 펼친다. \"오천 원씩 받아도 고기 사면 모자라. 연금이 이번 달 반 남았어.\" 도경이 영수증을 보고 입을 다문다.", "A month later, fifteen people every Thursday. Sunim spreads out the grocery receipts. \"Even at 5,000 won each, it falls short once I buy meat. Half this month's pension is gone.\" Dogyeong looks at the receipts and falls silent."],
      [[["각자 반찬 하나씩 들고 오는 날로 바꾸자고 한다", "Suggest switching to everyone bringing one side dish"], 1, ["다음 목요일, 상 위에 반찬이 스물. 편의점 계란말이, 어설픈 콩나물무침, 그리고 아이잔이 들고 온 커다란 냄비. \"고향 쁠롭이에요. 양고기 쌀밥.\" 할머니가 한 숟갈 뜨더니 눈을 크게 뜬다. \"이거 우리 영양밥 같네.\"", "Next Thursday, twenty dishes on the table. A convenience-store rolled omelet, clumsily seasoned bean sprouts, and a big pot Aizhan brought. \"Plov from home. Lamb and rice.\" Sunim takes a spoonful and their eyes go wide. \"This is like our nutritious rice.\""]],
       ["friend", 1, ["친구가 학교 사람들로 장보기 당번 넷을 모아 온다. 유성 시장에서 무, 두부, 돼지 앞다리살을 나눠 들고 온다. 할머니가 영수증 대신 당번표를 냉장고에 붙인다. \"이러면 내가 반찬만 하면 되네.\"", "Your friend rounds up four grocery-run volunteers from campus. They come back from Yuseong market carrying radishes, tofu, and pork shoulder between them. Sunim tapes a rota to the fridge instead of the receipt. \"Now I just have to cook.\""]],
       [["할머니가 좋아서 하시는 거니 그냥 두자고 한다", "Say Grandma Sunim enjoys it, so let it be"], 0, ["두 주 뒤 반찬이 여덟에서 넷으로 준다. 할머니가 고기를 빼고 두부만 넣는다. 아무도 아무 말도 하지 않는다.", "Two weeks later the side dishes drop from eight to four. Sunim leaves out the meat and uses only tofu. Nobody says anything."]]]],
    [["반찬이 스무 가지가 된 목요일. 새로 온 학생 둘이 상 앞에서 머뭇거린다. 하나는 돼지고기를 먹지 않고, 하나는 고기를 아예 먹지 않는다. 순임 할머니가 당황해 김치찌개 냄비를 본다. \"다 돼지고기 넣었는데.\"", "A Thursday with twenty dishes. Two newcomers hesitate at the table. One doesn't eat pork, the other doesn't eat meat at all. Sunim looks anxiously at the kimchi stew pot. \"I put pork in everything.\""],
      [[["반찬마다 작은 이름표에 들어간 재료를 적어 두자고 한다", "Suggest a small label on every dish listing what's in it"], 1, ["아이잔이 이름표를 한국어와 영어로 쓴다. '김치찌개: 돼지고기.' '시금치나물: 채소, 참기름.' 둘이 이름표를 읽으며 접시를 채운다. 할머니가 다음 주 이름표 종이를 미리 잘라 둔다.", "Aizhan writes the labels in Korean and English. \"Kimchi stew: pork.\" \"Spinach: vegetables, sesame oil.\" The two newcomers read them as they fill their plates. Sunim cuts next week's label paper in advance."]],
       [["상 한쪽 끝을 고기 없는 반찬 줄로 정하자고 한다", "Suggest making one end of the table the no-meat row"], 1, ["할머니가 된장찌개를 따로 한 솥 끓이며 멸치도 뺀다. \"이건 이쪽 끝.\" 고기 안 먹는 학생이 된장찌개를 두 그릇 먹는다. 할머니가 슬쩍 웃는다. \"하숙할 때도 이런 애 하나 있었지.\"", "Sunim simmers a separate pot of soybean paste stew and leaves out even the anchovies. \"This goes on this end.\" The student who doesn't eat meat has two bowls. Sunim smiles quietly. \"Had a kid like that back in the boarding days too.\""]],
       [["알아서 골라 먹으라고 한다", "Say they can pick around it themselves"], 0, ["둘이 밥과 김만 먹고 일찍 일어난다. 다음 목요일 대문 앞 신발이 둘 줄었다.", "The two eat only rice and seaweed and leave early. The next Thursday, two fewer pairs of shoes sit by the gate."]]]],
    [["목요일 오후, 도경 전화. \"할머니가 감기로 누우셨어요. 오늘은 쉬자고 하세요.\" 마루에 밥솥이 식어 있다. 아이잔이 대문 앞에서 장바구니를 든 채 서 있다.", "Thursday afternoon, a call from Dogyeong. \"Grandma's down with a cold. They say let's skip today.\" The rice cooker sits cold in the living room. Aizhan stands at the gate holding a grocery bag."],
      [[["이번엔 학생들이 부엌에 들어가 할머니께 죽 한 상을 차려 드린다", "This time, have the students take over the kitchen and serve Grandma Sunim a meal of porridge"], 1, ["도경이 쌀을 씻고, 아이잔이 불을 본다. 열다섯이 마루에 모여 할머니 방문 앞에 상을 놓는다. 할머니가 문을 열고 한참 본다. \"내가 차린 밥 먹던 애들이.\" 숟가락을 든 손이 떨린다.", "Dogyeong washes the rice, Aizhan watches the stove. Fifteen gather in the living room and set the tray outside Sunim's door. Grandma Sunim opens the door and stares a long while. \"The kids who ate my cooking.\" The hand holding the spoon trembles."]],
       [["할머니 반찬을 하나씩 받아 적어 '목요일 반찬 노트'를 만든다", "Write down Grandma Sunim's side dishes one by one into a \"Thursday side-dish notebook\""], 1, ["할머니가 이불 속에서 불러 준다. \"콩나물은 뚜껑 열지 말고, 소금은 마지막에.\" 도경이 받아 적고 아이잔이 영어로 옆에 쓴다. 노트 첫 장 제목. '순임 하숙 반찬.' 다음 목요일, 노트를 보고 학생들이 상을 차린다.", "From under the blanket, Sunim dictates. \"Don't lift the lid on bean sprouts, salt goes in last.\" Dogyeong writes it down and Aizhan adds the English beside it. The notebook's first page is titled \"Sunim's Boarding-House Side Dishes.\" Next Thursday, the students set the table from the notebook."]],
       [["쉬시는 김에 이제 그만하시라고 한다", "Say this is a good time for Grandma Sunim to stop for good"], 0, ["할머니가 기침을 하며 고개를 끄덕인다. 마루 벽 단체 사진 옆에 새 사진은 붙지 않는다. 밥솥은 다시 대문 앞으로 나간다.", "Grandma Sunim coughs and nods. No new photo joins the group photo on the living room wall. The rice cooker goes back out to the gate."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.board_recipe) K.bag.ITEMS.board_recipe = { ic: "🍱", n: ["순임 하숙 반찬 노트", "Sunim's side-dish notebook"], price: 0, buff: 10, d: ["궁동 하숙집 목요일 저녁상에서 학생들이 받아 적은 순임 할머니 반찬 노트 사본. 한국어 옆에 영어가 적혀 있다. 들고 있으면 10분 동안 XP +10%.", "A copy of the notebook where students wrote down Grandma Sunim's side dishes at the Gung-dong Thursday dinners, English beside the Korean. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("boa:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("boardtable:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍱 궁동 하숙집 대문 앞에 스무 인분 밥솥이 나와 있다.", "🍱 A twenty-serving rice cooker sits outside an old boarding house gate in Gung-dong."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "boardtable"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("board_recipe", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("궁동 하숙집 저녁상", "The Gung-dong boarding-house dinner"));
      if (good) K.life?.add?.("social", 8);
      K.emit("boardTable", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍱", color: "#fdba74", t: L("궁동 하숙집 저녁상", "The Gung-dong boarding-house dinner"), m: L(`${S.step + 1}/${N}장, 유성 궁동 하숙집`, `Chapter ${S.step + 1}/${N}, Old boarding house, Gung-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "boardtable"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍱 궁동 하숙집 저녁상", "🍱 The Gung-dong boarding-house dinner"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("목요일 저녁이면 궁동 하숙집 대문 앞에 신발이 줄줄이 놓인다.", "On Thursday evenings, shoes line up outside the old Gung-dong boarding house gate."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orbo:" + S.step + a) - mix("orbo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "boardtable-done";
            p.append(el("p", null, res.gift ? L("도경이 반찬 노트 사본을 건넨다. \"할머니가 도우미님 몫도 하나 베껴 두래요.\"", "Dogyeong hands you a copy of the side-dish notebook. \"Grandma said to copy one for you too.\"") : L("순임 할머니가 주걱을 흔든다. \"목요일엔 밥 해 둔다!\"", "Sunim waves a rice paddle. \"There'll be rice on Thursday!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.boardTable = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
