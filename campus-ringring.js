/* campus-ringring.js: 📱 따르릉이 무서운 알바. 송촌 분식집에서 일하는 스무 살 도란은 손님 앞에선 잘하는데 가게 전화만 울리면 얼어붙는다. 분식집 금자 사장, 귀가 어두워 전화로만 주문하는 단골 춘자 할머니(모두 지어낸 인물)와 주인공이 전화 받는 법을 하나씩 같이 만드는 시내 이야기 다섯 장.
   - 버스로 대덕, 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 울리는 전화, 2장 연습 전화, 3장 단골 공책, 4장 한 번 더, 5장 혼자 있는 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 call_card(전화 옆 주문 카드, 버프).
   이벤트 ringRing {step, good, done, warm}
   API: KRPG.ringRing = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.ringring.v1"  끄기 ?ringring=0, 시험 ?ringringany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]ringring=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.ringring.v1", ANY = /[?&]ringringany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["송촌 시장 입구 분식집, 점심 열두 시. 금자 사장이 튀김을 건지고, 도란이 떡볶이를 담는다. 손님 앞에서 도란은 빠르고 상냥하다. 그런데 계산대 옆 전화가 따르릉 울리자 도란 손이 멈춘다. 다섯 번, 여섯 번. 금자 사장이 기름 묻은 손으로 수화기를 든다. \"네, 금자분식!\"", "A snack shop at the Songchon market entrance, noon. Geumja fishes out fritters while Doran scoops tteokbokki. With customers in front of them, Doran is quick and friendly. But when the phone by the register rings, Doran's hands stop. Five rings, six. Geumja grabs the receiver with oily hands. \"Hello, Geumja's!\""],
      [[["점심이 끝난 뒤 도란에게 전화 받을 때 뭐가 제일 어려운지 조용히 물어본다", "After lunch, quietly ask Doran what's hardest about answering the phone"], 1, ["도란이 앞치마 끈을 만지작거린다. \"얼굴이 안 보이니까, 무슨 말이 나올지 몰라서요. 틀리게 받아 적으면 어떡하나 싶고.\" 금자 사장이 듣고 있다가 말한다. \"난 그런 줄 몰랐네. 싫어하는 줄만 알았지.\"", "Doran fiddles with an apron string. \"I can't see their face, so I don't know what's coming. And I'm scared of writing the order down wrong.\" Geumja, listening, says, \"I didn't know that. I just thought you didn't like it.\""]],
       [["전화 주문에 꼭 필요한 질문 세 개를 카드에 적어 전화기 옆에 붙이자고 한다", "Suggest writing the three questions every phone order needs on a card next to the phone"], 1, ["'1. 무엇을, 몇 개? 2. 포장, 배달? 3. 이름과 시간?' 금자 사장이 하나 더 보탠다. '4. 다시 읽어 드리기.' 도란이 카드를 오래 본다. \"이 네 개만 하면 되는 거예요?\" \"그거면 돼. 나머진 수다야.\"", "\"1. What and how many? 2. Pickup or delivery? 3. Name and time?\" Geumja adds one: \"4. Read it back.\" Doran studies the card. \"Just these four?\" \"That's it. The rest is chitchat.\""]],
       [["전화 받는 게 뭐 어렵냐고, 그냥 받으면 된다고 한다", "Say answering a phone is nothing hard, just pick it up"], 0, ["도란이 고개를 숙인다. 다음 날 전화가 울리자 도란은 화장실에 간다. 일주일 뒤 금자 사장 책상에 쪽지. '죄송합니다. 그만둘게요.'", "Doran looks down. The next day, when the phone rings, Doran goes to the restroom. A week later there's a note on Geumja's desk: \"I'm sorry. I'm quitting.\""]]]],
    [["카드는 붙었다. 그런데 도란은 여전히 첫 '여보세요'가 안 나온다. 금자 사장이 말한다. \"연습을 해야 늘지. 근데 바쁠 때 연습시키긴 좀 그렇고.\"", "The card is up. But Doran still can't get out that first \"Hello.\" Geumja says, \"You only get better with practice. But I can't make you practice during the rush.\""],
      [[["가게 한가한 세 시에 주인공이 밖에서 연습 주문 전화를 걸어 주겠다고 한다", "Offer to call in practice orders from outside at three, when the shop is quiet"], 1, ["첫 연습 전화. 도란이 카드를 보며 받는다. 목소리가 떨린다. 둘째 날은 '떡볶이 둘, 순대 반'까지 받아 적는다. 다섯째 날, 주인공이 일부러 '튀김은 고구마 빼고 오징어 많이'를 끼워 넣는다. 도란이 웃으며 다시 읽는다. \"오징어 많이, 맞으시죠?\"", "First practice call. Doran answers, eyes on the card, voice shaking. Day two, Doran gets down \"Two tteokbokki, half a sundae.\" Day five, you slip in \"Fritters, no sweet potato, extra squid.\" Doran laughs and reads it back. \"Extra squid, right?\""]],
       [["금자 사장이 전화 받는 걸 도란이 옆에서 사흘 동안 듣고 따라 적어 보게 하자고 한다", "Suggest Doran spend three days listening beside Geumja on calls and writing the orders down alongside"], 1, ["금자 사장이 수화기를 기울여 도란도 듣게 한다. 손님은 대부분 비슷한 말을 한다. '늘 먹던 거요.' 도란이 받아 적은 공책과 금자 사장 공책이 셋째 날엔 똑같다. 도란이 중얼거린다. \"생각보다 다 비슷하네요.\"", "Geumja tilts the receiver so Doran can hear. Most customers say similar things: \"The usual.\" By day three, Doran's notebook matches Geumja's. Doran mutters, \"They're more alike than I thought.\""]],
       [["제일 바쁜 점심 시간에 전화를 도란에게 다 맡겨 확 늘게 하자고 한다", "Suggest putting Doran on every call during the lunch rush so they improve fast"], 0, ["열두 시 십 분, 전화가 연달아 셋. 도란이 첫 주문을 받아 적다가 둘째 전화에 다 지워 버린다. 배달이 둘 잘못 나간다. 도란이 앞치마를 벗고 뒷문으로 나간다.", "12:10, three calls in a row. Doran is writing down the first when the second comes in and scribbles it all out. Two deliveries go out wrong. Doran takes off the apron and leaves by the back door."]]]],
    [["금자 사장 말로는 전화 주문 열에 일곱은 단골이다. 그런데 도란은 단골 이름도, 늘 먹던 게 뭔지도 모른다. '늘 먹던 거요'라는 말이 제일 무섭다.", "Geumja says seven in ten phone orders are regulars. But Doran doesn't know the regulars' names or their usuals. \"The usual\" is the scariest phrase of all."],
      [[["금자 사장 머릿속 단골 목록을 공책에 옮겨, 이름 옆에 늘 먹는 걸 적어 두자고 한다", "Suggest moving Geumja's mental list of regulars into a notebook, with each person's usual next to their name"], 1, ["공책 첫 장. '춘자 할머니: 떡볶이 하나 덜 맵게, 순대 반, 간 빼고. 귀 어두우심, 크게.' 스무 줄이 넘는다. 다음 날 전화. \"늘 먹던 거.\" 도란이 공책을 넘긴다. \"덜 맵게 떡볶이에 순대 반, 간 빼고요?\" 수화기 너머가 조용하다가 웃는다. \"어떻게 알았대?\"", "Page one: \"Grandma Chunja: one tteokbokki less spicy, half a sundae, no liver. Hard of hearing, speak up.\" Over twenty lines. Next day a call: \"The usual.\" Doran flips the notebook. \"Less spicy tteokbokki, half a sundae, no liver?\" Silence on the line, then a laugh. \"How'd you know?\""]],
       ["friend", 1, ["친구가 학교 디자인 동아리 하나를 데려온다. 그 친구가 전화 카드를 큰 글씨와 그림으로 다시 만든다. 떡볶이 그림 옆에 맵기 칸, 순대 그림 옆에 '간?' 칸. 도란은 말하면서 동그라미만 치면 된다. 도란이 말한다. \"이건 시험지 같아서 오히려 편해요.\"", "Your friend brings someone from the campus design club, who remakes the phone card with big letters and pictures: a spice-level box next to the tteokbokki drawing, a \"liver?\" box next to the sundae. Doran only has to circle things while talking. Doran says, \"It's like an exam sheet. That's actually easier.\""]],
       [["전화 주문을 아예 받지 말고 문자 주문만 받자고 한다", "Suggest dropping phone orders altogether and taking text orders only"], 0, ["젊은 손님들은 문자로 바꾼다. 춘자 할머니는 문자를 못 보낸다. 일주일 동안 할머니 주문이 없다. 금자 사장이 할머니 집에 전화를 건다. \"요즘 왜 안 시키셔?\" \"전화 안 받는다며.\"", "Younger customers switch to texting. Grandma Chunja can't text. No orders from Grandma for a week. Geumja calls Grandma's house. \"Why haven't you ordered lately?\" \"I heard you don't take calls.\""]]]],
    [["춘자 할머니 전화. 귀가 어두워 같은 말을 세 번 묻고, 도란 목소리가 작다며 역정을 낸다. \"뭐라는 거여! 크게 혀!\" 도란 눈이 붉어진다. 수화기를 쥔 손이 하얗다.", "A call from Grandma Chunja. Hard of hearing, Grandma asks the same thing three times and snaps that Doran's voice is too quiet. \"What're you saying! Speak up!\" Doran's eyes redden. The hand gripping the receiver goes white."],
      [[["도란에게 숨 한 번 쉬고, 천천히 크게 한 번 더 말한 뒤 주문을 다시 읽어 드리게 한다", "Have Doran take a breath, say it once more slowly and loudly, then read the order back"], 1, ["도란이 숨을 쉰다. \"할머니, 도란이에요. 떡, 볶, 이, 하나요. 덜, 맵, 게요.\" 수화기 너머가 조용해진다. \"그려, 그거여.\" 할머니 목소리가 누그러진다. \"아가, 내가 귀가 먹어서 그래. 미안혀.\"", "Doran breathes. \"Grandma, it's Doran. One, tteok, bok, ki. Less, spi, cy.\" The line goes quiet. \"That's right, that's it.\" Grandma's voice softens. \"Dear, it's my ears. I'm sorry.\""]],
       [["다음 배달은 도란이 직접 가서 춘자 할머니와 얼굴을 보고 인사하게 하자고 한다", "Suggest Doran deliver the next order in person and meet Grandma Chunja face to face"], 1, ["할머니 집 대문. 할머니가 도란 얼굴을 보고 웃는다. \"이 아가가 그 목소리여? 이쁘네.\" 할머니가 보청기를 보여 준다. \"전화 땐 이게 안 들려.\" 다음 전화부터 도란은 수화기 너머에 그 얼굴을 떠올린다. 목소리가 덜 떨린다.", "Grandma's gate. Grandma sees Doran's face and smiles. \"So you're the voice? Look at you.\" Grandma shows the hearing aid. \"It doesn't work on phone calls.\" From the next call on, Doran pictures that face on the other end. The voice shakes less."]],
       [["화를 내시면 그냥 끊어도 된다고 한다", "Say if they get angry, it's fine to just hang up"], 0, ["도란이 수화기를 내려놓는다. 할머니는 다시 걸지 않는다. 사흘 뒤 할머니가 지팡이를 짚고 가게에 와서 금자 사장에게 말한다. \"내가 뭘 잘못했나 싶어서.\" 도란은 부엌에서 나오지 못한다.", "Doran sets the receiver down. Grandma doesn't call back. Three days later Grandma walks in with a cane and says to Geumja, \"I wondered what I'd done wrong.\" Doran can't come out of the kitchen."]]]],
    [["금자 사장이 몸살로 하루 쉰다. 가게엔 도란 혼자. 열한 시 반, 전화가 울린다. 열두 시까지 일곱 번. 도란이 카드와 단골 공책을 펴 놓고 수화기 앞에 선다.", "Geumja is out sick for a day. Doran is alone in the shop. 11:30, the phone rings. Seven times by noon. Doran lays out the card and the regulars' notebook and stands at the phone."],
      [[["도란 곁에서 튀김만 거들고, 전화는 도란이 끝까지 다 받게 둔다", "Help only with the fritters, and let Doran handle every call to the end"], 1, ["일곱 통, 일곱 장 주문서. 다시 읽어 드리기도 일곱 번. 하나도 틀리지 않는다. 오후에 금자 사장이 전화를 건다. \"괜찮아?\" 도란이 대답한다. \"네, 금자분식! 아, 사장님이시구나.\" 금자 사장이 수화기 너머에서 크게 웃는다.", "Seven calls, seven order slips, seven read-backs. Not one mistake. In the afternoon Geumja calls. \"You okay?\" Doran answers, \"Hello, Geumja's! Oh, it's you.\" Geumja laughs loudly on the other end."]],
       [["다음 주 새로 온 알바에게 도란이 카드와 연습 전화를 물려주게 한다", "Have Doran pass the card and the practice calls on to the new part-timer next week"], 1, ["새 알바가 전화 앞에서 얼어붙는다. 도란이 웃는다. \"저도 그랬어요. 세 시에 제가 연습 전화 걸어 줄게요.\" 전화 카드 맨 밑에 도란이 한 줄 보탠다. '5. 틀려도 괜찮아요. 다시 물어보면 돼요.'", "The new part-timer freezes at the phone. Doran smiles. \"Me too, once. I'll call in practice orders at three.\" At the bottom of the phone card, Doran adds a line: \"5. Mistakes are okay. Just ask again.\""]],
       [["혼자 있는 날은 전화선을 잠깐 빼 두자고 한다", "Suggest unplugging the phone for the day while alone"], 0, ["가게가 조용하다. 저녁에 금자 사장이 부재중 기록을 본다. 열네 통. 춘자 할머니가 넷. 다음 날 도란이 할머니에게 전화를 걸지만 손이 떨려 끊는다.", "The shop is quiet. In the evening, Geumja checks the missed calls: fourteen, four from Grandma Chunja. The next day Doran tries to call Grandma, but hangs up with shaking hands."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.call_card) K.bag.ITEMS.call_card = { ic: "📱", n: ["전화 옆 주문 카드", "The order card by the phone"], price: 0, buff: 10, d: ["송촌 분식집 전화기 옆 카드. 무엇을 몇 개, 포장 배달, 이름 시간, 다시 읽기, 그리고 \"틀려도 괜찮아요\". 들고 있으면 10분 동안 XP +10%.", "The card next to the Songchon snack shop phone: what and how many, pickup or delivery, name and time, read it back, and \"Mistakes are okay.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("rin:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("ringring:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📱 송촌 시장 분식집, 전화가 따르릉 울리자 떡볶이를 담던 도란 손이 멈춘다.", "📱 At a Songchon market snack shop, the phone rings and Doran's hands freeze over the tteokbokki."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "ringring"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("call_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("따르릉이 무서운 알바", "The Part-Timer Afraid of Ringing"));
      if (good) K.life?.add?.("social", 8);
      K.emit("ringRing", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📱", color: "#fcd34d", t: L("따르릉이 무서운 알바", "The Part-Timer Afraid of Ringing"), m: L(`${S.step + 1}/${N}장, 송촌 시장 입구 분식집`, `Chapter ${S.step + 1}/${N}, A snack shop at the Songchon market entrance`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "ringring"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📱 따르릉이 무서운 알바", "📱 The Part-Timer Afraid of Ringing"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌 분식집 전화기 옆에 큰 글씨 주문 카드와 단골 공책. 오후 세 시엔 연습 전화가 울린다.", "A big-print order card and a regulars' notebook beside the Songchon snack shop phone. At 3 p.m., practice calls ring."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대덕, 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daedeok or Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orri:" + S.step + a) - mix("orri:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "ringring-done";
            p.append(el("p", null, res.gift ? L("도란이 카드 한 장을 더 건넨다. \"이거 남는 거예요. 무서운 전화 있을 때 써요. 다섯 번째 줄이 제일 중요해요.\"", "Doran hands you a spare card. \"Use it when a call scares you. Line five matters most.\"") : L("금자 사장이 오징어 튀김을 하나 얹어 준다. \"전화로 시켜. 도란이가 받을 거야.\"", "Geumja adds a squid fritter. \"Order by phone sometime. Doran will answer.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.ringRing = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
