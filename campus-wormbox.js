/* campus-wormbox.js: 🪱 지렁이 상자 아파트. 신성동 연구단지 아파트 음식물 쓰레기통에 여름마다 파리가 끓자, 은퇴한 토양 연구원 경애 할머니가 지렁이 상자를 들고 나선다. 열 살 도겸, 동 대표 숙자(모두 지어낸 인물)와 주인공이 "징그럽다"는 이웃들 사이에서 지렁이 퇴비를 키우는 시내 이야기 다섯 장.
   - 버스로 도룡, 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 파리 끓는 통, 2장 징그러워, 3장 먹이 규칙, 4장 장마, 5장 첫 흙. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 worm_soil(지렁이 흙 한 봉지, 버프).
   이벤트 wormBox {step, good, done, warm}
   API: KRPG.wormBox = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.wormbox.v1"  끄기 ?wormbox=0, 시험 ?wormboxany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]wormbox=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.wormbox.v1", ANY = /[?&]wormboxany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["신성동 연구단지 아파트 뒤편, 음식물 쓰레기통. 칠월, 뚜껑을 열자 파리가 확 날아오른다. 도겸이 코를 막고 뛰어간다. 그 옆에서 경애 할머니가 나무 상자 하나를 쓰다듬는다. \"이 안에 지렁이가 천 마리야. 냄새 하나도 안 나.\"", "Behind an apartment in the Sinseong-dong research complex, the food waste bin. July: lift the lid and flies burst out. Dogyeom holds their nose and runs. Beside the bin, Grandma Gyeongae pats a wooden box. \"There are a thousand worms in here. Not a whiff of smell.\""],
      [[["경애 할머니께 상자를 열어 보여 달라고, 어떻게 굴러가는지 여쭤본다", "Ask Grandma Gyeongae to open the box and explain how it works"], 1, ["뚜껑 아래 젖은 신문지, 그 밑에 까만 흙. 숲 냄새가 난다. \"지렁이가 먹고 똥을 싸면 그게 흙이 돼. 사십 년 흙 연구했는데 이만한 일꾼이 없어.\" 도겸이 멀찍이서 고개를 내민다. \"진짜 냄새 안 나요?\"", "Under the lid: damp newspaper, and beneath it, black soil. It smells like a forest. \"Worms eat, and what comes out is soil. Forty years studying soil, and I never found a better worker.\" Dogyeom peeks from a distance. \"Really no smell?\""]],
       [["우리 동이 한 주에 음식물 쓰레기를 얼마나 내는지 도겸과 저울로 재 보자고 한다", "Suggest weighing with Dogyeom how much food waste the building throws out each week"], 1, ["도겸이 저울을 들고 통 옆에 선다. 일주일 동안 사십이 킬로그램. 그중 채소 껍질, 과일 껍질이 절반. 경애 할머니가 말한다. \"그 절반이면 지렁이 상자 넷이 먹어.\" 도겸이 공책에 그림을 그린다. 지렁이 넷이 수박을 먹는 그림.", "Dogyeom stands by the bin with a scale. Forty-two kilograms in a week, half of it vegetable and fruit peels. Grandma Gyeongae says, \"That half could feed four worm boxes.\" Dogyeom draws in a notebook: four worms eating a watermelon."]],
       [["냄새는 방향제를 더 뿌리면 된다고 한다", "Say just spray more air freshener for the smell"], 0, ["통 위에 방향제 냄새와 썩는 냄새가 섞인다. 파리는 그대로다. 도겸이 말한다. \"더 이상해졌어요.\" 경애 할머니는 상자를 들고 집으로 들어간다.", "Air freshener and rot mix above the bin. The flies stay. Dogyeom says, \"Now it's weirder.\" Grandma Gyeongae carries the box back inside."]]]],
    [["동 회의. 숙자 동 대표가 지렁이 상자 이야기를 꺼내자 웅성거린다. \"징그러워요.\" \"애들이 만지면 어떡해요.\" \"벌레 꼬이는 거 아니에요?\" 경애 할머니가 상자를 무릎에 올린 채 말이 없다.", "A building meeting. When representative Sukja brings up the worm box, murmurs rise. \"Gross.\" \"What if kids touch them?\" \"Won't it attract bugs?\" Grandma Gyeongae sits silent, the box on their lap."],
      [[["회의 자리에서 상자를 열어, 원하는 사람만 냄새를 맡아 보고 흙을 만져 보게 하자고 한다", "Suggest opening the box at the meeting and letting anyone who wants smell it and touch the soil"], 1, ["처음엔 아무도 다가오지 않는다. 도겸이 먼저 손가락을 넣는다. \"차가워요. 촉촉해요.\" 숙자 대표가 코를 댄다. \"어, 진짜 흙냄새네.\" 반대하던 302호가 슬쩍 들여다본다. \"생각보다 작네.\"", "At first, nobody comes near. Dogyeom pokes a finger in first. \"Cold. Moist.\" Sukja leans in to sniff. \"Huh, it really smells like soil.\" Even 302, who objected, peeks in. \"Smaller than I thought.\""]],
       [["처음엔 원하는 세 집만, 경로당 텃밭 옆에서 석 달 해 보고 다시 정하자고 한다", "Suggest starting with just three willing households, next to the seniors' center garden, for three months, then decide again"], 1, ["손을 든 집은 셋. 경애 할머니, 도겸네, 1층 신혼집. 상자는 경로당 텃밭 옆 그늘에. 숙자 대표가 회의록에 적는다. '석 달 시험, 시월에 다시 회의.' 반대하던 집들도 고개를 끄덕인다. \"석 달이면.\"", "Three households volunteer: Grandma Gyeongae, Dogyeom's family, and the newlyweds on the first floor. The box goes in the shade by the seniors' center garden. Sukja writes in the minutes: \"Three-month trial, meet again in October.\" Even the objectors nod. \"Three months, then.\""]],
       [["반대가 있어도 좋은 일이니 일단 큰 상자를 들여놓자고 한다", "Say it's a good thing despite objections, so just bring in a big box"], 0, ["다음 날 아침 상자 뚜껑에 쪽지. '누구 마음대로?' 일주일 뒤 관리사무소에 민원 다섯 건. 상자는 경애 할머니 베란다로 돌아간다.", "The next morning, a note on the lid: \"Who said you could?\" A week later, five complaints at the management office. The box goes back to Grandma Gyeongae's balcony."]]]],
    [["시험 첫 주. 세 집이 껍질을 넣는다. 그런데 사흘째, 상자 한쪽 지렁이들이 흙 위로 기어 나와 웅크려 있다. 도겸이 울상이다. \"아파요? 왜 그래요?\" 누가 넣었는지 귤껍질과 김치 국물이 보인다.", "Trial week one. Three households add peels. But on day three, worms on one side crawl up and curl on the surface. Dogyeom looks heartbroken. \"Are they sick? What's wrong?\" Someone's tangerine peels and kimchi juice are visible."],
      [[["도겸이 '먹어도 돼요, 안 돼요' 그림표를 그려 상자 뚜껑에 붙이게 한다", "Have Dogyeom draw a 'yes food, no food' picture chart for the box lid"], 1, ["왼쪽 칸 초록: 상추, 바나나 껍질, 달걀 껍데기 부순 것, 커피 찌꺼기. 오른쪽 칸 빨강: 귤, 양파, 고기, 짠 것, 김치. 아래에 도겸 글씨. '지렁이는 매운 거 못 먹어요.' 1층 신혼집이 웃으며 사과한다. \"김치 우리였어요.\"", "Left column, green: lettuce, banana peels, crushed eggshells, coffee grounds. Right column, red: citrus, onion, meat, salty stuff, kimchi. Below, in Dogyeom's handwriting: \"Worms can't eat spicy.\" The first-floor newlyweds laugh and apologize. \"The kimchi was us.\""]],
       ["friend", 1, ["친구가 학교 생명과학과 둘을 데려온다. 둘은 상자 온도와 습도를 재는 작은 막대를 꽂고, 지렁이가 좋아하는 칸과 싫어하는 칸을 지도로 그린다. 경애 할머니가 지도를 보고 놀란다. \"이건 내가 연구할 때도 안 해 본 건데.\" 도겸이 지도를 들고 매일 아침 숫자를 적는다.", "Your friend brings two life science students from campus. They insert small sticks to track temperature and moisture, and map which corners the worms like and avoid. Grandma Gyeongae is impressed. \"I never did this even when I was researching.\" Dogyeom takes the map and logs the numbers every morning."]],
       [["지렁이는 다 먹으니까 음식물 쓰레기를 몽땅 넣어도 된다고 한다", "Say worms eat anything, so put in all the food waste"], 0, ["고기와 김치, 귤이 쏟아진다. 이틀 뒤 상자에서 시큼한 냄새가 올라온다. 지렁이 절반이 죽는다. 반대하던 302호가 말한다. \"거봐요.\"", "Meat, kimchi and citrus pour in. Two days later a sour smell rises from the box. Half the worms die. 302, who objected, says, \"Told you.\""]]]],
    [["장마 사흘째 밤. 경로당 텃밭 옆 상자에 빗물이 들이찼다. 아침에 지렁이 수십 마리가 상자를 빠져나와 경로당 계단에 꿈틀거린다. 어르신 하나가 비명을 지른다. 숙자 대표가 급히 전화를 건다. \"이거 어떡해요!\"", "Night three of the monsoon. Rain has flooded the box by the seniors' center garden. In the morning, dozens of worms have escaped onto the center's steps, wriggling. An elder screams. Sukja calls in a hurry. \"What do we do!\""],
      [[["상자를 처마 밑으로 옮기고, 젖은 흙 위에 마른 신문지와 흙을 덮어 지렁이들이 돌아가게 하자고 한다", "Suggest moving the box under the eaves and covering the wet soil with dry newspaper and soil so the worms go back"], 1, ["경애 할머니와 도겸이 지렁이를 한 마리씩 상자로 옮긴다. 마른 신문지를 찢어 덮는다. 한 시간 뒤 상자 밖엔 한 마리도 없다. 비명 지르던 어르신이 처마 밑에 와서 들여다본다. \"쟤들도 물에 빠지면 싫구나.\"", "Grandma Gyeongae and Dogyeom move the worms back one by one and tear dry newspaper over the top. An hour later not one is outside. The elder who screamed comes under the eaves to look. \"So they don't like drowning either.\""]],
       [["경애 할머니가 도겸에게 흙을 꽉 쥐어 물이 몇 방울 나오는지로 축축함을 재는 법을 가르치게 한다", "Have Grandma Gyeongae teach Dogyeom to judge moisture by squeezing soil and counting the drops"], 1, ["\"꽉 쥐었을 때 한두 방울이면 딱 좋아. 줄줄 흐르면 너무 젖은 거야.\" 도겸이 쥐어 본다. 줄줄. \"신문지 더!\" 그 뒤로 비 예보가 있는 날이면 도겸이 상자 앞에 와서 흙을 쥔다. 경로당 어르신들이 도겸을 '지렁이 박사'라고 부른다.", "\"Squeeze hard. One or two drops is just right. If it streams, it's too wet.\" Dogyeom squeezes. Streaming. \"More newspaper!\" After that, whenever rain is forecast, Dogyeom comes to squeeze the soil. The seniors start calling Dogyeom \"Dr. Worm.\""]],
       [["계단에 나온 지렁이는 살충제를 뿌려 치우자고 한다", "Suggest spraying insecticide to clear the worms off the steps"], 0, ["계단이 깨끗해진다. 상자 안 지렁이도 반이 죽는다. 도겸이 상자 앞에 쪼그려 앉아 운다. 석 달 시험은 한 달 만에 끝난다.", "The steps are clean. Half the worms inside the box die too. Dogyeom crouches by the box and cries. The three-month trial ends after one."]]]],
    [["시월. 석 달 시험이 끝났다. 상자 바닥에 까맣고 보슬보슬한 흙이 한 양동이. 경애 할머니가 손으로 떠 올린다. \"이게 우리 동 석 달 치 껍질이야.\" 다시 열리는 동 회의 날. 숙자 대표가 묻는다. \"이 흙, 어디에 쓸까요?\"", "October. The three-month trial is over. A bucket of black, crumbly soil at the bottom of the box. Grandma Gyeongae scoops up a handful. \"This is three months of our building's peels.\" The building meeting meets again. Sukja asks, \"Where should we use this soil?\""],
      [[["아파트 화단에 그 흙을 깔고, 회의에 온 이웃들이 꽃모종을 한 포기씩 심게 하자고 한다", "Suggest spreading the soil in the apartment flower bed and having each neighbor at the meeting plant one seedling"], 1, ["화단에 국화 스무 포기. 302호도 한 포기 심는다. \"내 껍질도 여기 들어갔겠네.\" 회의 결과 상자는 넷으로 는다. 회의록 맨 아래 숙자 대표 글씨. '지렁이 상자 계속. 관리: 도겸, 경애 할머니.'", "Twenty chrysanthemum seedlings go in the bed. Even 302 plants one. \"My peels must be in here too.\" The meeting decides to grow to four boxes. At the bottom of the minutes, in Sukja's writing: \"Worm boxes continue. Keepers: Dogyeom, Grandma Gyeongae.\""]],
       [["흙 몇 봉지를 도룡동 토요일 화분 병원에 나눠 보내 아픈 화분 흙갈이에 쓰게 하자고 한다", "Suggest sending a few bags to the Saturday plant clinic in Doryong-dong for repotting sick plants"], 1, ["도겸이 봉지마다 이름표를 붙인다. '신성동 지렁이 흙, 아픈 화분용.' 화분 병원에서 답장이 온다. 게발선인장이 새 흙에서 꽃눈을 달았다는 사진. 경애 할머니가 사진을 오래 본다. \"흙이 일을 했네.\"", "Dogyeom labels each bag: \"Sinseong-dong worm soil, for sick plants.\" The plant clinic writes back with a photo: a Christmas cactus budding in the new soil. Grandma Gyeongae stares at it a long while. \"The soil did its job.\""]],
       [["흙을 봉지에 담아 팔아 상자 값을 벌자고 한다", "Suggest bagging the soil and selling it to pay for the boxes"], 0, ["흙 봉지에 값이 붙는다. 사는 사람은 없다. 302호가 말한다. \"우리 껍질로 만든 걸 우리한테 판다고?\" 다음 회의에서 상자를 늘리자는 말은 나오지 않는다.", "Price tags go on the bags. Nobody buys. 302 says, \"You're selling us soil made from our own peels?\" At the next meeting, nobody suggests more boxes."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.worm_soil) K.bag.ITEMS.worm_soil = { ic: "🪱", n: ["지렁이 흙 한 봉지", "A bag of worm soil"], price: 0, buff: 10, d: ["신성동 아파트 지렁이 상자에서 나온 까만 흙 한 봉지. 이름표에 도겸 글씨로 \"아픈 화분용\". 들고 있으면 10분 동안 XP +10%.", "A bag of black soil from the Sinseong-dong apartment worm box, labeled in Dogyeom's handwriting: \"For sick plants.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("wor:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("wormbox:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪱 신성동 연구단지 아파트 음식물 쓰레기통에 파리가 끓는데, 그 옆에서 경애 할머니가 나무 상자를 쓰다듬는다.", "🪱 Flies swarm the food waste bin at a Sinseong-dong research complex apartment, while Grandma Gyeongae pats a wooden box beside it."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "wormbox"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("worm_soil", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("지렁이 상자 아파트", "The Worm Box Apartment"));
      if (good) K.life?.add?.("social", 8);
      K.emit("wormBox", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪱", color: "#d9f99d", t: L("지렁이 상자 아파트", "The Worm Box Apartment"), m: L(`${S.step + 1}/${N}장, 신성동 연구단지 아파트`, `Chapter ${S.step + 1}/${N}, An apartment in the Sinseong-dong research complex`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "wormbox"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪱 지렁이 상자 아파트", "🪱 The Worm Box Apartment"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("신성동 아파트 경로당 처마 밑에 지렁이 상자 넷. 뚜껑엔 도겸의 \"먹어도 돼요, 안 돼요\" 그림표, 화단엔 국화 스무 포기.", "Four worm boxes under the eaves of the Sinseong-dong seniors' center. Dogyeom's \"yes food, no food\" chart on the lids, twenty chrysanthemums in the bed."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡, 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong or Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orwo:" + S.step + a) - mix("orwo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "wormbox-done";
            p.append(el("p", null, res.gift ? L("도겸이 흙 한 봉지를 건넨다. \"첫 흙이에요. 꽉 쥐어 보면 한두 방울. 딱 좋은 거예요.\"", "Dogyeom hands you a bag of soil. \"The first batch. Squeeze it: one or two drops. Just right.\"") : L("경애 할머니가 상자 뚜껑을 연다. \"바나나 껍질 있으면 가져와. 얘들 좋아해.\"", "Grandma Gyeongae lifts the lid. \"Bring banana peels if you have any. They love them.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.wormBox = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
