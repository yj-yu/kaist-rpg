/* campus-morningcart.js: 🥪 아침 여덟 시 수레. 가양동 중학교 급식실에서 스무 해 일하고 물러난 예순여섯 정란(지어낸 인물)이, 아침을 거르고 등교하는 중학생 시후와 아이들을 보고 경로당 사람들과 교문 앞 샌드위치 수레를 여는 시내 이야기 다섯 장.
   - 버스로 용전, 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 빈속 등교, 2장 손 모으기, 3장 조리할 곳, 4장 소문, 5장 새벽 당번. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 egg_sandwich(달걀 샌드위치, 버프).
   이벤트 morningCart {step, good, done, warm}
   API: KRPG.morningCart = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.morningcart.v1"  끄기 ?morningcart=0, 시험 ?morningcartany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]morningcart=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.morningcart.v1", ANY = /[?&]morningcartany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["아침 일곱 시 오십 분, 가양동 중학교 정문. 아이들이 하품하며 들어간다. 손에 든 건 음료수 한 캔이거나 아무것도 없다. 교문 옆 벤치에서 예순여섯 정란이 혀를 찬다. \"이 학교 급식실에서 스무 해 밥을 했어. 점심 때 허겁지겁 먹는 애들 보면 아침을 굶고 온 게 보여.\" 그때 중학교 이 학년 시후가 계단에서 휘청한다.", "Seven-fifty a.m., the front gate of a middle school in Gayang. Kids yawn their way in, holding a can of soda or nothing at all. On the bench by the gate, sixty-six-year-old Jeongran clicks their tongue. \"I cooked in this school's cafeteria for twenty years. You can always tell who skipped breakfast by how they wolf down lunch.\" Just then, eighth grader Sihu wobbles on the steps."],
      [[["시후를 벤치에 앉히고 아침을 왜 걸렀는지 묻는다", "Sit Sihu on the bench and ask why they skipped breakfast"], 1, ["\"부모님이 둘 다 새벽 다섯 시에 나가세요. 혼자 일어나서 씻고 나오면 먹을 시간이 없어요.\" 시후가 머쓱하게 웃는다. \"그래도 점심은 맛있어요.\" 정란이 시후 머리를 쓰다듬는다. \"그 점심, 내가 했었다.\"", "\"My parents both leave at five a.m. By the time I get up and wash, there's no time to eat.\" Sihu laughs awkwardly. \"Lunch is good, though.\" Jeongran pats Sihu's head. \"I used to make that lunch.\""]],
       [["정란에게 아침을 거르는 아이가 얼마나 되는지 여쭌다", "Ask Jeongran how many kids skip breakfast"], 1, ["\"한 반에 열은 될걸. 반은 바빠서, 반은 집에 먹을 게 없어서.\" 정란이 교문을 바라본다. \"급식실 있을 땐 아침에 남은 밥으로 주먹밥을 몰래 쥐여 주곤 했지. 이제는 그것도 못 하고.\"", "\"At least ten per class, I'd say. Half because they're rushed, half because there's nothing at home.\" Jeongran looks toward the gate. \"When I was in the kitchen, I'd sneak them rice balls from leftover rice. Can't even do that now.\""]],
       [["요즘 아이들은 늦게 자서 그렇다고 한다", "Say kids these days just stay up too late"], 0, ["시후가 가방을 고쳐 메고 말없이 교문으로 들어간다. 정란이 한숨을 쉰다. \"늦게 자는 것도 다 사정이 있어.\"", "Sihu adjusts their backpack and walks through the gate without a word. Jeongran sighs. \"Staying up late has its reasons too.\""]]]],
    [["정란이 공책에 셈을 해 본다. \"샌드위치 마흔 개면 식빵 넉 줄, 달걀 서른, 우유 마흔 팩. 재료는 어떻게든 하겠는데, 새벽에 마흔 개를 혼자 싸는 건 무리야.\"", "Jeongran does the math in a notebook. \"Forty sandwiches: four loaves of bread, thirty eggs, forty cartons of milk. I can manage the ingredients somehow, but wrapping forty by myself at dawn is too much.\""],
      [[["가양동 경로당에 새벽 여섯 시 샌드위치 당번을 모으러 같이 간다", "Go with Jeongran to the Gayang seniors' center to recruit a six a.m. sandwich crew"], 1, ["\"새벽잠 없는 건 우리가 일등이지.\" 어르신 다섯이 손을 든다. 첫날 새벽, 달걀 서른 개가 순식간에 까진다. 한 어르신이 웃는다. \"손주 도시락 싸던 생각 나네.\"", "\"Nobody's better at not sleeping in than us.\" Five seniors raise their hands. On the first dawn, thirty eggs get peeled in no time. One of them laughs. \"Reminds me of packing lunches for my grandkids.\""]],
       ["friend", 1, ["친구가 학교 봉사 동아리를 깨운다. 대학생 넷이 새벽 여섯 시에 터미널 첫차를 타고 가양동에 온다. 졸린 눈으로 빵에 버터를 바른다. 정란이 말한다. \"너희도 아침 거르고 왔지? 첫 개는 너희 거야.\"", "Your friend rouses the campus volunteer club. Four students take the first bus from the terminal to Gayang at six a.m. and butter bread with sleepy eyes. Jeongran says, \"You skipped breakfast too, didn't you? First ones are yours.\""]],
       [["편의점 상품권을 사서 나눠 주자고 한다", "Suggest buying convenience-store gift cards and handing them out"], 0, ["정란이 고개를 젓는다. \"그거 받아서 과자 사 먹지. 그리고 상품권 받는 애가 누군지 다 알게 돼.\"", "Jeongran shakes their head. \"They'll just buy chips with it. And everyone will know who's getting the cards.\""]]]],
    [["첫 주가 지나자 구청 위생 담당자가 찾아온다. \"학교 앞에서 음식을 나누려면 신고된 주방에서 만들고 위생 교육을 받으셔야 해요. 경로당 거실은 안 됩니다.\"", "After the first week, a district health inspector stops by. \"To share food in front of a school, it has to be made in a registered kitchen, and you need food-safety training. A seniors' center living room won't do.\""],
      [[["동네 빵집 사장님께 문 열기 전 새벽에 주방을 빌려 달라고 부탁한다", "Ask the neighborhood bakery owner to lend their kitchen at dawn before opening"], 1, ["\"새벽 네 시에 빵 굽고 다섯 시 반이면 오븐이 비어요. 그때 쓰세요.\" 사장님이 한마디 덧붙인다. \"남는 식빵 끄트머리도 다 가져가시고.\" 정란과 어르신들이 위생 교육 수료증을 빵집 벽에 나란히 붙인다.", "\"I bake at four and the ovens are free by five-thirty. Use it then.\" The owner adds, \"And take all the leftover bread ends.\" Jeongran and the seniors pin their food-safety certificates on the bakery wall, side by side."]],
       [["주민센터 공유 주방을 새벽 시간에 쓸 수 있는지 알아본다", "Find out whether the community center's shared kitchen can be used at dawn"], 1, ["주민센터 담당자가 열쇠 꾸러미를 흔든다. \"새벽엔 아무도 안 써요. 대신 마지막 사람이 불 끄고 가스 잠그기.\" 정란이 단번에 주방을 훑는다. \"급식실보다 작아도 충분해.\"", "The community center staffer jingles a key ring. \"No one uses it at dawn. Last one out turns off the lights and the gas.\" Jeongran sweeps the kitchen with a glance. \"Smaller than a school kitchen, but plenty.\""]],
       [["집에서 만들어 몰래 나누자고 한다", "Suggest making them at home and handing them out quietly"], 0, ["담당자가 단호하다. \"아이들 먹는 거예요. 한 명이라도 탈 나면 수레 자체가 없어져요.\" 수레가 한 주 멈춘다.", "The inspector is firm. \"This is food for kids. If even one gets sick, the whole cart goes away.\" The cart stops for a week."]]]],
    [["수레 앞 줄이 갑자기 짧아졌다. 시후가 작게 말한다. \"애들이 그러는데요, 수레에서 받아먹는 애는 집에 돈 없는 애래요. 그래서 다들 안 와요.\"", "The line at the cart suddenly gets short. Sihu says quietly, \"The other kids say whoever eats from the cart is poor. So now nobody comes.\""],
      [[["교장 선생님과 선생님들께 아침마다 아이들과 같은 줄에 서서 받아 달라고 부탁한다", "Ask the principal and teachers to stand in the same line as the kids every morning"], 1, ["월요일 아침, 교장 선생님이 줄 맨 끝에 선다. 체육 선생님이 두 개를 집으려다 정란에게 손등을 맞는다. 아이들이 깔깔 웃는다. 다음 날, 줄이 교문 밖까지 늘어난다.", "Monday morning, the principal stands at the end of the line. The PE teacher tries to grab two and gets a slap on the hand from Jeongran. The kids burst out laughing. The next day, the line stretches past the gate."]],
       [["아이들이 메뉴를 투표하고 돌아가며 새벽 당번을 서게 하자고 한다", "Suggest letting the kids vote on the menu and take turns on the dawn crew"], 1, ["투표 결과 일등은 '달걀 샌드위치에 오이 빼기.' 학급마다 하루씩 새벽 당번이 돌아간다. 이제 수레는 '우리 반이 싼 아침'이다. 아무도 누가 받아먹는지 묻지 않는다.", "The vote winner: 'Egg sandwich, hold the cucumber.' Each class takes a dawn shift in turn. Now the cart is 'the breakfast our class made.' Nobody asks who's eating it anymore."]],
       [["형편이 어려운 아이들만 따로 불러서 주자고 한다", "Suggest calling only the kids from struggling families aside to give them food"], 0, ["정란이 얼굴을 굳힌다. \"그러면 줄 서는 게 낙인이 되는 거야.\" 그 주, 시후마저 수레 앞을 그냥 지나간다.", "Jeongran's face hardens. \"Then standing in line becomes a label.\" That week, even Sihu walks past the cart."]]]],
    [["한 달 뒤, 새벽 다섯 시 반 빵집 주방. 오늘 당번은 시후네 반이다. 시후가 앞치마를 매고 달걀을 깐다. 정란이 옆에서 지켜본다. 일곱 시 사십 분, 수레가 교문 앞에 선다.", "A month later, five-thirty a.m. in the bakery kitchen. Today's crew is Sihu's class. Sihu ties on an apron and peels eggs. Jeongran watches from beside them. At seven-forty, the cart rolls up to the gate."],
      [[["마지막 샌드위치는 시후가 정란에게 건네게 한다", "Have Sihu hand the last sandwich to Jeongran"], 1, ["줄이 다 끝나고 수레에 하나가 남는다. 시후가 두 손으로 내민다. \"할머니도 아침 안 드셨잖아요.\" 정란이 샌드위치를 받아 든 채 한참 말이 없다. \"급식실 스무 해 동안 아무도 나한테 밥 먹었냐고 안 물었는데.\"", "When the line is done, one sandwich is left. Sihu offers it with both hands. \"You haven't had breakfast either.\" Jeongran holds it for a long moment without a word. \"Twenty years in that kitchen, and no one ever asked if I'd eaten.\""]],
       [["아이들이 쓴 감사 쪽지를 경로당 벽에 붙이자고 한다", "Suggest putting the kids' thank-you notes up on the seniors' center wall"], 1, ["쪽지 마흔 장. '오이 빼 주셔서 감사해요.' '덕분에 2교시에 안 졸았어요.' 어르신들이 돋보기를 쓰고 한 장씩 읽는다. 한 어르신이 쪽지 하나를 지갑에 넣는다.", "Forty notes. 'Thanks for holding the cucumber.' 'Didn't nod off in second period, thanks to you.' The seniors put on reading glasses and go through them one by one. One of them tucks a note into their wallet."]],
       [["수레가 잘 돌아가니 이제 빠져도 되겠다고 한다", "Say the cart's running well, so you can step back now"], 0, ["다음 날 아침, 수레는 잘 돈다. 다만 정란이 줄 끝을 한 번 돌아본다. 거기 서 있던 사람이 없다.", "The next morning, the cart runs fine. But Jeongran glances once at the end of the line, where you used to stand."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.egg_sandwich) K.bag.ITEMS.egg_sandwich = { ic: "🥪", n: ["달걀 샌드위치", "An egg sandwich"], price: 0, buff: 10, d: ["가양동 아침 수레에서 시후네 반이 싼 달걀 샌드위치(오이 빼기). 들고 있으면 10분 동안 XP +10%.", "An egg sandwich (no cucumber) made by Sihu's class for the Gayang morning cart. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("mor:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("morningcart:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🥪 아침 가양동 중학교 정문, 빈손으로 하품하며 들어가는 아이들이 보인다.", "🥪 At a Gayang middle school gate in the morning, kids yawn their way in, empty-handed."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "morningcart"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("egg_sandwich", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("아침 여덟 시 수레", "The eight a.m. cart"));
      if (good) K.life?.add?.("social", 8);
      K.emit("morningCart", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🥪", color: "#fef08a", t: L("아침 여덟 시 수레", "The eight a.m. cart"), m: L(`${S.step + 1}/${N}장, 가양동 중학교 정문, 동네 빵집 주방`, `Chapter ${S.step + 1}/${N}, Gayang middle school gate, neighborhood bakery kitchen`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "morningcart"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🥪 아침 여덟 시 수레", "🥪 The eight a.m. cart"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가양동 중학교 정문 옆에 작은 수레가 서 있다. 옆면에 \"우리 반이 싼 아침\". 경로당 벽엔 아이들 쪽지 마흔 장이 붙어 있다.", "A small cart stands by the Gayang middle school gate, \"The breakfast our class made\" on its side. Forty notes from kids line the seniors' center wall."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전, 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon or Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("ormo:" + S.step + a) - mix("ormo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "morningcart-done";
            p.append(el("p", null, res.gift ? L("시후가 수레에서 샌드위치 하나를 건넨다. \"오이 뺀 거예요. 아침 안 먹었죠?\"", "Sihu hands you a sandwich from the cart. \"No cucumber. You skipped breakfast, right?\"") : L("정란이 수레를 밀며 손을 흔든다. \"내일 아침 일곱 시 사십 분!\"", "Jeongran waves while pushing the cart. \"Tomorrow, seven-forty!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.morningCart = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
