/* campus-handtalk.js: 🤟 손으로 하는 주문. 노은역 출구 앞 떡볶이 포장마차를 하는 청각장애인 윤 사장님(지어낸 인물)과 그림 메뉴판, 수어 몇 마디로 주문 길을 트는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 엉킨 주문, 2장 그림 메뉴판, 3장 수어 세 마디, 4장 퇴근길 긴 줄, 5장 한 달 뒤. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 hand_card(사장님이 그려 준 수어 손 그림 카드, 버프).
   이벤트 handTalk {step, good, done, warm}
   API: KRPG.handTalk = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.handtalk.v1"  끄기 ?handtalk=0, 시험 ?handtalkany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]handtalk=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.handtalk.v1", ANY = /[?&]handtalkany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은역 2번 출구 앞 떡볶이 포장마차. 손님이 \"순대 하나요!\"를 세 번째 외친다. 사장님은 웃으며 어묵을 건넨다. 손님이 한숨을 쉬자 사장님이 귀를 가리키고 손을 젓는다. 듣지 못한다는 뜻이다.", "A tteokbokki stall outside Noeun Station exit 2. A customer shouts \"One sundae!\" for the third time. The owner smiles and hands over fish cakes. When the customer sighs, the owner points to an ear and shakes a hand: they can't hear."],
      [[["메뉴판을 손가락으로 짚어 주문한다", "Order by pointing at the menu board"], 1, ["사장님 얼굴이 환해진다. 떡볶이 1인분이 바로 나온다. 엄지를 세워 \"맛있다\"는 몸짓을 하자 사장님도 엄지로 답한다.", "The owner's face lights up and your order arrives at once. You give a thumbs-up for \"tasty\" and get one back."]],
       [["휴대폰 메모장에 적어 보여 준다", "Type the order on your phone and show it"], 1, ["사장님이 고개를 끄덕이고 화면에 답을 적는다. \"고마워요. 다들 소리만 커져요.\"", "The owner nods and types back on your screen: \"Thanks. Everyone just gets louder.\""]],
       [["더 크게, 또박또박 외친다", "Shout it louder and slower"], 0, ["옆 손님들이 돌아본다. 사장님은 미안한 얼굴로 메뉴판을 두드린다.", "Other customers turn to look. The owner taps the menu board, looking apologetic."]]]],
    [["다음에 들르니 사장님이 휴대폰에 긴 글을 적어 보여 준다. \"주문이 엉키면 손님이 화내요. 퇴근 시간엔 줄이 길어서 더 그래요. 좋은 방법 없을까요?\"", "Next time, the owner shows you a long note on the phone: \"When orders get mixed up, people get angry. It's worse at rush hour when the line's long. Any ideas?\""],
      [[["메뉴마다 그림과 번호를 단 그림 메뉴판을 만들자고 한다", "Suggest a picture menu with a number for each dish"], 1, ["사장님이 박수를 친다. 둘이 종이에 떡볶이, 순대, 어묵, 튀김을 그리고 1부터 4까지 큼직하게 적는다. 손가락으로 번호만 보이면 된다.", "The owner claps. Together you draw tteokbokki, sundae, fish cake, and fritters, numbered 1 to 4 in big print. Customers just hold up fingers."]],
       ["friend", 1, ["그림 잘 그리는 친구가 와서 메뉴 그림을 그려 코팅까지 해 온다. 사장님이 그림 속 떡볶이에 김이 나는 걸 보고 웃는다.", "Your friend, who draws well, sketches the menu and even laminates it. The owner laughs at the steam rising off the drawn tteokbokki."]],
       [["\"말 받아 줄 직원을 두시면 되잖아요\" 한다", "Say, \"Just hire someone to take orders\""], 0, ["사장님이 화면에 적는다. \"그럴 돈이 있으면 좋겠네요.\"", "The owner types: \"I wish I had the money for that.\""]]]],
    [["그림 메뉴판 덕에 주문이 빨라졌다. 사장님이 손으로 무언가를 그리고 화면에 적는다. \"이게 '고맙습니다'예요.\" 수어를 조금 배워 보고 싶어진다.", "The picture menu has sped things up. The owner makes a shape with both hands and types: \"That's 'thank you.'\" You find yourself wanting to learn a little sign language."],
      [[["노은 복지관 수어 기초반에 가 본다", "Visit the beginner sign class at the Noeun welfare center"], 1, ["첫 시간에 \"안녕하세요\", \"고맙습니다\", \"맛있어요\"를 배운다. 선생님이 손 모양보다 얼굴 표정이 반이라고 한다.", "The first lesson covers \"hello,\" \"thank you,\" and \"delicious.\" The teacher says half of it is in your face, not your hands."]],
       [["사장님에게 세 마디만 가르쳐 달라고 한다", "Ask the owner to teach you just three signs"], 1, ["손님이 뜸한 틈에 사장님이 천천히 보여 준다. 틀리면 웃으며 손을 고쳐 잡아 준다.", "In a lull, the owner shows you slowly, laughing and reshaping your hands when you get it wrong."]],
       [["손 모양을 대충 흉내 내며 장난친다", "Fool around copying the hand shapes"], 0, ["사장님 표정이 잠깐 굳는다. 장난으로 보였나 보다.", "The owner's face stiffens for a moment. It must have looked like mockery."]]]],
    [["퇴근길 줄이 길다. 처음 온 손님이 그림 메뉴판을 보고 머뭇거린다. 뒤에서 누가 \"아 빨리 좀!\" 한다.", "The rush-hour line is long. A first-time customer hesitates at the picture menu. Someone behind calls out, \"Come on, hurry up!\""],
      [[["줄 선 사람들에게 번호로 손가락만 들면 된다고 알려 준다", "Tell the line they just hold up the number with their fingers"], 1, ["줄이 금세 손가락 숫자로 바뀐다. 사장님이 번호대로 척척 담는다. 재촉하던 손님도 손가락 두 개를 든다.", "The line turns into raised fingers. The owner fills orders by number. Even the impatient customer holds up two fingers."]],
       [["메뉴판 옆에 \"손가락으로 번호를 보여 주세요\" 안내를 크게 붙인다", "Tape a big sign by the menu: \"Show the number with your fingers\""], 1, ["다음 손님부터는 아무도 머뭇거리지 않는다. 사장님이 안내문을 손가락으로 톡톡 치며 엄지를 세운다.", "No one hesitates after that. The owner taps the sign and gives a thumbs-up."]],
       [["그냥 내 차례만 기다린다", "Just wait for your turn"], 0, ["줄이 천천히 줄어든다. 사장님 손이 바쁘다.", "The line crawls forward. The owner's hands are busy."]]]],
    [["한 달 뒤 저녁. 포장마차 앞에서 초등학생 둘이 사장님에게 \"맛있어요\" 수어를 한다. 사장님이 너를 보고 새 손짓을 하나 보여 준다. 화면에 적는다. \"'또 와요.'\"", "A month later. Two schoolkids sign \"delicious\" to the owner. Seeing you, the owner shows a new sign and types: \"'Come again.'\""],
      [[["배운 수어로 \"고맙습니다\"라고 답한다", "Answer with the sign for \"thank you\""], 1, ["손 모양은 아직 서툴지만 사장님이 크게 웃는다. 아이들도 따라 한다.", "Your hands are still clumsy, but the owner laughs out loud. The kids copy you."]],
       [["그림 메뉴판 옆에서 사장님 사진을 찍어 드린다", "Take a photo of the owner beside the picture menu"], 1, ["사장님이 메뉴판 번호 1을 손가락으로 들고 포즈를 잡는다. 사진은 포장마차 기둥에 붙는다.", "The owner poses holding up one finger for menu number 1. The photo goes up on the stall's post."]],
       [["바빠서 손만 흔들고 지나간다", "Wave and hurry past"], 0, ["사장님이 손을 흔들어 준다. 김이 오르는 떡볶이 냄새가 따라온다.", "The owner waves back. The smell of steaming tteokbokki follows you."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.hand_card) K.bag.ITEMS.hand_card = { ic: "🤟", n: ["수어 손 그림 카드", "Sign language hand card"], price: 0, buff: 10, d: ["윤 사장님이 그려 준 카드. \"안녕하세요\", \"고맙습니다\", \"또 와요\" 손 모양이 그려져 있다. 들고 있으면 10분 동안 XP +10%.", "A card the stall owner drew with the hand shapes for \"hello,\" \"thank you,\" and \"come again.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("han:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("handtalk:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🤟 노은역 출구 앞 포장마차에서 떡볶이 냄새가 난다.", "🤟 The smell of tteokbokki drifts from the stall outside Noeun Station."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "handtalk"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("hand_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("손으로 하는 주문", "Ordering by hand"));
      if (good) K.life?.add?.("social", 8);
      K.emit("handTalk", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🤟", color: "#ea580c", t: L("손으로 하는 주문", "Ordering by hand"), m: L(`${S.step + 1}/${N}장, 노은`, `Chapter ${S.step + 1}/${N}, Noeun`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "handtalk"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🤟 손으로 하는 주문", "🤟 Ordering by hand"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은역 출구 앞을 지나면 포장마차 그림 메뉴판 옆에서 아이들이 손가락 숫자를 든다. 사장님이 \"또 와요\" 손짓을 한다.", "Passing Noeun Station, kids hold up finger numbers at the stall's picture menu. The owner signs \"come again.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "handtalk-done";
            p.append(el("p", null, res.gift ? L("사장님이 앞치마 주머니에서 코팅한 카드를 꺼낸다. 손 그림 세 개가 그려져 있다. 화면에 적는다. \"잊어버리지 말라고.\"", "The owner pulls a laminated card from an apron pocket with three hand drawings and types: \"So you don't forget.\"") : L("사장님이 엄지를 세운다. 포장마차 불빛이 출구 앞을 오래 밝힌다.", "The owner gives a thumbs-up. The stall's light glows outside the exit for a long time.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.handTalk = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
