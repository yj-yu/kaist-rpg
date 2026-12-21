/* campus-handshoe.js: 🥾 한 짝만 높은 신발. 은행동 골목 수제화 가게 칠용 할아버지가, 두 다리 길이가 이 센티미터 다른 열 살 해나(모두 지어낸 인물)가 운동화 속에 깔창을 겹겹이 쌓아 절뚝이며 지나가는 걸 보고, 주인공과 함께 운동회에서 달릴 맞춤 신발을 만드는 시내 이야기 다섯 장.
   - 버스로 대흥, 은행, 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 겹친 깔창, 2장 발 본뜨기, 3장 이 센티미터, 4장 물집, 5장 운동회. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 shoe_last(작은 나무 구두 골, 버프).
   이벤트 handShoe {step, good, done, warm}
   API: KRPG.handShoe = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.handshoe.v1"  끄기 ?handshoe=0, 시험 ?handshoeany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]handshoe=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.handshoe.v1", ANY = /[?&]handshoeany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["은행동 골목, 오십 년 된 수제화 가게. 칠용 할아버지가 망치를 내려놓고 창밖을 본다. 열 살 해나가 왼발을 살짝 끌며 지나간다. 운동화 뒤축이 한쪽만 닳았다. 할아버지가 문을 연다. \"얘야, 신발 좀 봐도 되겠니?\" 해나가 경계하는 눈으로 선다.", "A fifty-year-old handmade shoe shop in an Eunhaeng-dong alley. Grandpa Chilyong sets down a hammer and looks out the window. Ten-year-old Haena walks by, dragging the left foot slightly. Only one sneaker heel is worn down. Grandpa opens the door. \"Hey there, may I take a look at your shoes?\" Haena stops, wary."],
      [[["해나에게 먼저, 신발이 어디가 불편한지와 신고 꼭 해 보고 싶은 게 뭔지 물어보자고 한다", "Suggest first asking Haena what feels wrong in the shoes and what they most want to do in them"], 1, ["해나가 운동화를 벗는다. 오른쪽 안에 깔창이 넷 겹쳐 있다. \"자꾸 미끄러져요. 그리고... 운동회 달리기요. 맨날 꼴찌라 안 나가요.\" 칠용 할아버지가 깔창을 만져 본다. \"이걸로 뛰면 누구라도 꼴찌지.\"", "Haena takes off a sneaker. Four insoles are stacked inside the right one. \"They keep slipping. And... the sports day race. I'm always last, so I don't run.\" Grandpa Chilyong feels the insoles. \"Anyone would come last running on these.\""]],
       [["칠용 할아버지와 해나가 골목을 걸어가는 모습을 함께 보며 어디가 기우는지 살펴보자고 한다", "Suggest watching with Grandpa Chilyong as Haena walks the alley, to see where they lean"], 1, ["해나가 골목 끝까지 걸어갔다 온다. 할아버지가 눈을 가늘게 뜬다. \"오른쪽이 짧구나. 두 센티쯤. 그래서 왼발로 버티느라 끄는 거야.\" 해나가 놀란다. \"어떻게 알아요? 병원에서도 이 센티래요.\"", "Haena walks to the end of the alley and back. Grandpa squints. \"The right side's shorter. About two centimeters. So you brace on the left and drag it.\" Haena is surprised. \"How'd you know? The hospital said two centimeters too.\""]],
       [["한 치수 큰 운동화를 사서 깔창을 더 넣으면 된다고 한다", "Say just buy sneakers a size bigger and add more insoles"], 0, ["깔창 다섯 장. 해나 발이 신발 안에서 헛돈다. 다음 날 해나가 넘어져 무릎이 까진다. 해나는 그 골목으로 다시 오지 않는다.", "Five insoles. Haena's foot slides around inside. The next day Haena falls and scrapes a knee, and doesn't walk down that alley again."]]]],
    [["가게 안 작업대. 칠용 할아버지가 석고 반죽을 젓는다. \"발 모양을 떠야 해.\" 해나 아빠가 따라와 걱정스레 묻는다. \"비싸지 않을까요?\" 할아버지가 손을 젓는다. \"재료값만.\" 해나는 진열장 구두들을 기웃거린다.", "The workbench inside. Grandpa Chilyong stirs plaster. \"We need a mold of the feet.\" Haena's dad, who came along, asks anxiously, \"Won't it be expensive?\" Grandpa waves a hand. \"Just materials.\" Haena peeks at the shoes in the display case."],
      [[["해나에게 신발 색과 끈, 무늬를 직접 고르게 하자고 한다", "Suggest letting Haena choose the color, laces and pattern"], 1, ["해나 눈이 반짝인다. 가죽 조각 상자를 뒤져 하늘색 하나, 노란 끈 하나. \"뒤꿈치에 번개 그려 주실 수 있어요?\" 할아버지가 웃는다. \"오십 년 동안 번개는 처음이다.\" 해나가 처음으로 가게 의자에 털썩 앉는다.", "Haena's eyes light up, digging through the leather scrap box: one sky blue, one yellow lace. \"Can you draw lightning on the heel?\" Grandpa laughs. \"Fifty years and never a lightning bolt.\" For the first time, Haena plops down in a shop chair."]],
       [["발을 아침과 저녁 두 번 떠서, 하루 동안 발이 붓는 것까지 재자고 한다", "Suggest making molds in the morning and the evening, to measure how the feet swell during the day"], 1, ["아침 틀과 저녁 틀. 저녁 오른발이 오 밀리 더 넓다. 할아버지가 고개를 끄덕인다. \"짧은 쪽으로 버티니까 오른발이 더 붓는 거야. 이걸 몰랐으면 오후엔 아팠겠다.\" 해나 아빠가 받아 적는다.", "A morning mold and an evening mold. The evening right foot is five millimeters wider. Grandpa nods. \"Bracing on the short side makes the right foot swell more. Without this, it'd hurt by afternoon.\" Haena's dad writes it down."]],
       [["유명한 운동화 상표 모양을 그대로 따서 붙이면 해나가 좋아할 거라고 한다", "Say copying a famous sneaker brand's logo would make Haena happy"], 0, ["할아버지가 고개를 젓는다. \"남의 이름 붙인 건 내 신발이 아니야.\" 해나도 시무룩해진다. 색 고르는 이야기는 나오지 않는다. 신발은 검은색으로 정해진다.", "Grandpa shakes their head. \"Something with another maker's name isn't my shoe.\" Haena deflates too. No one talks about colors after that. The shoes end up black."]]]],
    [["오른쪽 굽을 이 센티 높여야 한다. 그런데 그만큼 쌓으면 신발이 무겁다. 칠용 할아버지가 굽 재료를 들었다 놨다 한다. \"옛날 가죽 굽으로는 해나가 못 뛰어.\"", "The right heel needs to go up two centimeters. But stacking that much makes the shoe heavy. Grandpa Chilyong picks up heel materials and puts them down. \"With old leather heels, Haena can't run.\""],
      [[["해나 재활 선생님께 걸음 기록과 필요한 높이를 여쭤 보자고 한다", "Suggest asking Haena's physical therapist for gait records and the height needed"], 1, ["재활 선생님이 기록지를 보내 준다. '전체 이 센티 중 굽 일 센티 반, 안쪽 깔창 오 밀리로 나눌 것. 갑자기 다 올리면 허리가 아픔.' 할아버지가 기록지를 작업대에 붙인다. \"이런 건 나도 몰랐네.\"", "The therapist sends records: \"Of the two centimeters, split it: 1.5 cm in the heel, 5 mm in the inner sole. Raising it all at once strains the back.\" Grandpa pins the sheet above the bench. \"Even I didn't know that.\""]],
       ["friend", 1, ["친구가 학교 기계공학과 둘을 데려온다. 둘은 가벼운 발포 고무 굽을 깎아 보고, 무게를 저울에 잰다. 가죽 굽의 절반. 할아버지가 손으로 눌러 본다. \"말랑한데 버티네.\" 겉은 할아버지가 하늘색 가죽으로 싼다. 해나는 무게 차이를 못 느낀다.", "Your friend brings two mechanical engineering students from campus. They carve a lightweight foam rubber heel and weigh it: half a leather heel. Grandpa presses it. \"Soft, but it holds.\" Grandpa wraps it in sky blue leather. Haena can't feel the weight difference."]],
       [["눈대중으로 대충 높이면 된다고, 장인의 감을 믿자고 한다", "Say just raise it by eye, trust the craftsperson's instinct"], 0, ["굽이 이 센티 반으로 나온다. 해나가 신고 몇 걸음 걷자 몸이 왼쪽으로 기운다. \"반대로 됐어요.\" 할아버지가 굽을 뜯는다. 다시 일주일.", "The heel comes out 2.5 cm. A few steps in, Haena leans left. \"Now it's the other way.\" Grandpa tears off the heel. Another week."]]]],
    [["신발이 나왔다. 하늘색, 노란 끈, 뒤꿈치에 번개. 해나가 신고 골목을 걷는다. 절뚝임이 없다. 그런데 사흘 뒤 해나가 신발을 들고 온다. 뒤꿈치에 물집. \"아파요. 그냥 옛날 거 신을래요.\"", "The shoes are ready: sky blue, yellow laces, lightning on the heels. Haena walks the alley in them. No limp. But three days later Haena brings them back. A blister on the heel. \"It hurts. I'll just wear my old ones.\""],
      [[["해나에게 아픈 곳을 신발 안에 분필로 표시해 달라고 하고, 할아버지가 그 자리를 고치게 한다", "Ask Haena to mark the sore spots inside the shoe with chalk, and have Grandpa fix those spots"], 1, ["분필 자국이 셋. 뒤꿈치 안쪽, 새끼발가락, 발등 끈 밑. 할아버지가 가죽을 늘이고 안감을 덧댄다. \"새 신발은 원래 사람 발을 배워야 해. 아프면 말해 주는 게 가르쳐 주는 거야.\"", "Three chalk marks: inner heel, little toe, under the laces. Grandpa stretches the leather and adds lining. \"New shoes have to learn your feet. Telling me where it hurts is how you teach them.\""]],
       [["처음엔 하루 십 분씩만 신고, 매일 오 분씩 늘려 가자고 한다", "Suggest wearing them only ten minutes a day at first, adding five minutes daily"], 1, ["해나 달력에 칸이 생긴다. '10분, 15분, 20분...' 둘째 주가 되자 학교에서 하루 종일 신는다. 물집 자리에 굳은살이 앉는다. 해나가 할아버지에게 달력을 보여 준다. \"다 채웠어요.\"", "Boxes appear on Haena's calendar: \"10 min, 15 min, 20 min...\" By week two, Haena wears them all day at school. A callus forms where the blister was. Haena shows Grandpa the calendar. \"Filled it all in.\""]],
       [["원래 새 신발은 아픈 거니 참고 신으라고 한다", "Say new shoes always hurt, just put up with it"], 0, ["해나가 참고 신는다. 물집이 터진다. 해나 아빠가 신발을 상자에 넣어 장롱 위에 올린다. 해나는 다시 깔창 넷 운동화를 신는다.", "Haena puts up with it. The blister bursts. Haena's dad puts the shoes in a box on top of the wardrobe. Haena goes back to the sneakers with four insoles."]]]],
    [["가을 운동회. 해나가 출발선에 선다. 하늘색 신발, 번개 뒤꿈치. 칠용 할아버지가 가게를 닫고 와서 운동장 울타리에 매달린다. 탕! 해나가 달린다. 여섯 명 중 넷째. 결승선에서 해나가 두 팔을 번쩍 든다. 꼴찌가 아니다.", "Autumn sports day. Haena stands at the starting line in sky blue shoes with lightning heels. Grandpa Chilyong closed the shop to come and clings to the field fence. Bang! Haena runs. Fourth out of six. At the finish line Haena throws both arms up. Not last."],
      [[["할아버지가 해나 발이 자라는 만큼 해마다 한 켤레씩 새로 만들기로 약속하게 한다", "Have Grandpa promise to make a new pair every year as Haena's feet grow"], 1, ["할아버지가 작은 나무 구두 골을 꺼낸다. 발바닥에 '해나 10살'. \"내년엔 11살 골을 깎을 거다.\" 해나 아빠가 고개를 숙인다. 할아버지가 손을 젓는다. \"번개 그리는 재미로 하는 거요.\"", "Grandpa takes out a small wooden shoe last, \"Haena, age 10\" on the sole. \"Next year I'll carve the age 11 one.\" Haena's dad bows. Grandpa waves it off. \"I do it for the fun of drawing lightning.\""]],
       [["해나가 운동회에서 만난, 같은 고민 있는 친구를 가게에 데려오게 한다", "Have Haena bring a friend from sports day who has the same problem to the shop"], 1, ["며칠 뒤 해나가 다른 반 아이 손을 끌고 온다. 그 아이 운동화 속에도 깔창이 셋. 할아버지가 석고 반죽을 젓는다. 해나가 가죽 상자를 내민다. \"색은 직접 골라. 번개는 내 거니까 다른 거.\"", "A few days later Haena drags in a kid from another class. That kid's sneakers have three insoles inside. Grandpa stirs plaster. Haena holds out the leather box. \"Pick your own color. Lightning is mine, so pick something else.\""]],
       [["해나 신발을 가게 진열장에 해나 이름과 함께 걸어 광고하자고 한다", "Suggest hanging Haena's shoes in the shop window with Haena's name, as an ad"], 0, ["진열장 앞에 사람들이 선다. 학교에서 아이들이 해나에게 묻는다. \"너 다리 왜 그래?\" 해나가 할아버지에게 말한다. \"내 이름 빼 주세요.\" 해나는 그 신발을 다시 신지 않는다.", "People stop at the window. At school, kids ask Haena, \"What's wrong with your leg?\" Haena tells Grandpa, \"Take my name off.\" Haena never wears those shoes again."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.shoe_last) K.bag.ITEMS.shoe_last = { ic: "🥾", n: ["작은 나무 구두 골", "A small wooden shoe last"], price: 0, buff: 10, d: ["칠용 할아버지가 깎아 준 손바닥만 한 나무 구두 골. 발바닥에 연필로 번개 하나. 들고 있으면 10분 동안 XP +10%.", "A palm-sized wooden shoe last Grandpa Chilyong carved for you, with a pencil lightning bolt on the sole. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("han:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("handshoe:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🥾 은행동 수제화 가게, 칠용 할아버지가 망치를 내려놓고 왼발을 끌며 지나가는 아이를 본다.", "🥾 At an Eunhaeng-dong handmade shoe shop, Grandpa Chilyong sets down a hammer to watch a kid drag one foot past the window."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "handshoe"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("shoe_last", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("한 짝만 높은 신발", "The Shoe With One Higher Heel"));
      if (good) K.life?.add?.("social", 8);
      K.emit("handShoe", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🥾", color: "#7dd3fc", t: L("한 짝만 높은 신발", "The Shoe With One Higher Heel"), m: L(`${S.step + 1}/${N}장, 은행동 골목 수제화 가게`, `Chapter ${S.step + 1}/${N}, A handmade shoe shop in an Eunhaeng-dong alley`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "handshoe"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥾 한 짝만 높은 신발", "🥾 The Shoe With One Higher Heel"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 수제화 가게 선반에 작은 나무 구두 골이 나란히. \"해나 10살\", \"해나 11살\", 그 옆에 다른 아이 이름.", "Small wooden lasts in a row on the Eunhaeng-dong shoe shop shelf: \"Haena, 10,\" \"Haena, 11,\" and another kid's name beside them."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대흥, 은행, 선화에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daeheung, Eunhaeng or Seonhwa and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orha:" + S.step + a) - mix("orha:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "handshoe-done";
            p.append(el("p", null, res.gift ? L("칠용 할아버지가 손바닥만 한 나무 골을 건넨다. \"남은 나무로 깎았다. 번개는 해나가 그렸고.\"", "Grandpa Chilyong hands you a palm-sized wooden last. \"Carved from leftover wood. Haena drew the lightning.\"") : L("해나가 뒤꿈치 번개를 보여 준다. \"오늘 체육 시간에 셋째 했어요!\"", "Haena shows off the lightning heel. \"I came third in PE today!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.handShoe = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
