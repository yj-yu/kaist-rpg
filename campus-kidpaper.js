/* campus-kidpaper.js: 🖍️ 우리 동네 어린이 신문. 관평동 아파트 단지 초등학생 셋(지어낸 인물)이 손으로 만드는 동네 신문 창간호를 돕는 시내 이야기 다섯 장.
   - 버스로 관평, 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 놀이터 편집회의, 2장 첫 인터뷰, 3장 기사 고치기, 4장 인쇄, 5장 배달. 4장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 press_badge(아이들이 만들어 준 명예 기자증, 버프).
   이벤트 kidPaper {step, good, done, warm}
   API: KRPG.kidPaper = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.kidpaper.v1"  끄기 ?kidpaper=0, 시험 ?kidpaperany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]kidpaper=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.kidpaper.v1", ANY = /[?&]kidpaperany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관평동 아파트 놀이터 정자. 초등학생 셋이 공책을 펴 놓고 다툰다. \"1면은 고양이야!\" \"아니, 새로 생긴 붕어빵 가게!\" 공책 표지에 삐뚤빼뚤 \"관평 어린이 신문 1호\"라고 적혀 있다.", "A pavilion in a Gwanpyeong-dong apartment playground. Three schoolkids argue over an open notebook. \"The front page is the cat!\" \"No, the new fish-bread stand!\" The cover says, in wobbly letters, \"Gwanpyeong Kids' News, Issue 1.\""],
      [[["\"동네 사람들한테 뭐가 제일 궁금한지 물어보면 어때?\" 한다", "Say, \"Why not ask the neighbors what they most want to know?\""], 1, ["편집장 지아가 공책에 받아 적는다. \"독자 조사!\" 셋이 놀이터 어른들에게 뛰어간다. 1등은 단지 길고양이 이름이다.", "Editor-in-chief Jia writes it down. \"Reader survey!\" The three run to the adults in the playground. The winner: the name of the complex's stray cat."]],
       [["셋이 하나씩 맡아 1면, 2면, 3면을 나누자고 한다", "Suggest each one takes a page: front, second, third"], 1, ["다툼이 바로 끝난다. 지아는 1면, 도현은 가게, 막내 서아는 고양이. \"편집 회의 끝!\"", "The fight ends at once. Jia takes the front, Dohyun the shop, little Seoa the cat. \"Meeting adjourned!\""]],
       [["애들 놀이라 웃고 지나간다", "Smile at the kids' game and walk on"], 0, ["뒤에서 \"기자님, 인터뷰 좀!\" 하는 소리가 들린다.", "Behind you: \"Reporter! An interview, please!\""]]]],
    [["첫 인터뷰. 붕어빵 가게 사장님 앞에서 도현이 얼어붙었다. 질문 공책을 쥔 손만 떨린다.", "First interview. Dohyun freezes in front of the fish-bread stand owner, only the hand holding the question notebook shaking."],
      [[["첫 질문을 같이 소리 내어 읽어 준다", "Read the first question aloud together"], 1, ["\"언제부터 붕어빵을 구우셨어요?\" 사장님이 웃으며 답하자 도현 손이 멈춘다. 둘째 질문부터는 혼자 한다.", "\"When did you start baking fish-bread?\" The owner laughs and answers, and Dohyun's hand steadies. From the second question on, Dohyun goes solo."]],
       [["\"붕어빵 하나 사 먹으면서 물어봐\" 하고 천 원을 쥐여 준다", "Hand over a thousand won: \"Buy one and ask while you eat\""], 1, ["따끈한 붕어빵을 받은 도현이 \"팥은 몇 시에 쑤세요?\" 하고 묻는다. 사장님이 새벽 다섯 시 이야기를 길게 한다.", "Warm fish-bread in hand, Dohyun asks, \"What time do you cook the red beans?\" The owner launches into a long story about 5 a.m."]],
       [["대신 질문을 다 해 준다", "Ask all the questions yourself"], 0, ["사장님은 네게 대답한다. 도현은 옆에서 받아 적기만 한다.", "The owner answers you. Dohyun just takes notes."]]]],
    [["서아가 쓴 고양이 기사. \"고양이 이름은 치즈다. 치즈는 나쁜 고양이다. 쓰레기를 뒤진다.\" 경비원님이 보면 서운할 것 같다. 치즈 밥을 챙기는 사람이 경비실이다.", "Seoa's cat story: \"The cat's name is Cheese. Cheese is a bad cat. It digs in the trash.\" The guard who feeds Cheese would be hurt to read it."],
      [[["경비실에 가서 치즈 이야기를 더 들어 보자고 한다", "Suggest going to the guard booth to learn more about Cheese"], 1, ["경비원님이 치즈가 쥐를 잡아 준 이야기를 해 준다. 서아가 기사를 고친다. \"치즈는 단지를 지키는 고양이다.\"", "The guard tells how Cheese catches mice. Seoa rewrites: \"Cheese is the cat who guards our complex.\""]],
       [["기사에 쓰레기통 뚜껑 닫기 캠페인을 덧붙이자고 한다", "Suggest adding a 'close the bin lid' campaign"], 1, ["\"치즈 탓이 아니라 뚜껑 탓!\" 서아가 그림을 그린다. 뚜껑 닫힌 쓰레기통 옆에 치즈가 앉아 있다.", "\"Not Cheese's fault, the lid's!\" Seoa draws Cheese sitting by a closed bin."]],
       [["\"재밌네\" 하고 그대로 둔다", "Say, \"That's funny,\" and leave it"], 0, ["지아가 고개를 갸웃한다. \"이거 경비원님이 보면 어떡하지.\"", "Jia frowns. \"What if the guard reads this?\""]]]],
    [["기사는 다 됐다. 지아: \"근데 몇 장 뽑아야 돼요? 우리 집 프린터는 잉크가 없어요.\"", "The stories are done. Jia: \"How many copies do we need? Our printer's out of ink.\""],
      [[["단지 세대 수를 세서 동마다 게시판에 붙일 만큼만 뽑자고 한다", "Count the buildings and print just enough for each bulletin board"], 1, ["동이 열두 개, 엘리베이터가 스물네 대. 서른 장이면 된다. 관리사무소가 복사기를 빌려준다.", "Twelve buildings, twenty-four elevators. Thirty copies will do. The management office lends its copier."]],
       ["friend", 1, ["친구가 학교에서 남는 종이를 챙겨 와 접어 미니 신문으로 만드는 법을 가르친다. 아이들이 접는 데 푹 빠진다.", "Your friend brings spare paper from school and teaches the kids to fold mini newspapers. They get hooked on folding."]],
       [["세대마다 한 장씩, 천 장을 뽑자고 한다", "Suggest a copy per household, a thousand copies"], 0, ["관리소장님이 눈을 크게 뜬다. \"종이값이 얼만데.\" 아이들이 시무룩해진다.", "The manager's eyes go wide. \"Do you know what that much paper costs?\" The kids deflate."]]]],
    [["배달 날. 셋이 엘리베이터마다 신문을 붙인다. 1층에서 할머니 한 분이 신문을 읽다 소리 내어 웃는다. \"치즈가 단지를 지킨대.\"", "Delivery day. The three tape a paper in every elevator. On the ground floor, a grandmother reads it and laughs out loud. \"Cheese guards the complex, it says.\""],
      [[["아이들에게 \"다음 호는 뭐 쓸 거야?\" 하고 묻는다", "Ask the kids, \"What's in the next issue?\""], 1, ["셋이 동시에 소리친다. \"독자 편지!\" 엘리베이터에 붙은 신문 귀퉁이에 벌써 누가 연필로 적어 놨다. \"2호 기다려요.\"", "All three shout at once: \"Letters from readers!\" Someone has already penciled in the corner of an elevator copy: \"Waiting for Issue 2.\""]],
       [["경비원님과 치즈에게 신문을 한 부 전한다", "Deliver a copy to the guard and Cheese"], 1, ["경비원님이 신문을 경비실 창에 붙인다. 치즈가 그 밑에서 하품을 한다.", "The guard tapes it to the booth window. Cheese yawns beneath it."]],
       [["배달이 끝나자 바로 버스를 탄다", "Catch the bus as soon as delivery's done"], 0, ["버스 창밖으로 아이 셋이 손을 흔든다.", "Three kids wave from outside the bus window."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.press_badge) K.bag.ITEMS.press_badge = { ic: "🖍️", n: ["명예 기자증", "Honorary press badge"], price: 0, buff: 10, d: ["관평 어린이 신문 아이들이 크레파스로 그려 코팅해 준 기자증. \"명예 기자\"라고 적혀 있다. 들고 있으면 10분 동안 XP +10%.", "A press badge the Gwanpyeong Kids' News crew drew in crayon and laminated. It says \"Honorary Reporter.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("kid:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("kidpaper:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🖍️ 관평동 아파트 놀이터 정자에서 아이들이 손짓한다.", "🖍️ Kids wave you over from a Gwanpyeong-dong playground pavilion."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "kidpaper"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("press_badge", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("우리 동네 어린이 신문", "Our neighborhood kids' paper"));
      if (good) K.life?.add?.("social", 8);
      K.emit("kidPaper", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🖍️", color: "#ca8a04", t: L("우리 동네 어린이 신문", "Our neighborhood kids' paper"), m: L(`${S.step + 1}/${N}장, 관평`, `Chapter ${S.step + 1}/${N}, Gwanpyeong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "kidpaper"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🖍️ 우리 동네 어린이 신문", "🖍️ Our neighborhood kids' paper"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관평동 아파트 엘리베이터마다 어린이 신문 새 호가 붙어 있다. 이번 1면은 \"독자 편지 열두 통 왔다!\"", "Every Gwanpyeong elevator has a new issue of the kids' paper. This front page: \"Twelve reader letters arrived!\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평, 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong and Jeonmin and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orki:" + S.step + a) - mix("orki:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "kidpaper-done";
            p.append(el("p", null, res.gift ? L("셋이 쭈뼛거리다 코팅한 카드 한 장을 내민다. 크레파스로 \"명예 기자\"라고 적혀 있다.", "The three shuffle up and hand you a laminated card. \"Honorary Reporter\" is written in crayon.") : L("아이 셋이 신문을 흔들며 손을 흔든다. 엘리베이터 문이 닫힌다.", "The three kids wave their papers. The elevator doors close.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.kidPaper = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
