/* campus-firstmeal.js: 🫕 일흔여섯의 첫 밥상. 보문산 아래 동네에서 오십 년 같이 산 순옥 할머니를 반년 전에 떠나보낸 윤복 할아버지가 날마다 라면만 사 가는 걸 본 반찬가게 두레 사장(모두 지어낸 인물)과 주인공이, 할아버지가 처음으로 자기 밥상을 차리도록 돕는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 라면 세 봉지, 2장 서랍 속 공책, 3장 혼자 먹는 밥, 4장 탄 냄비, 5장 손님상. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 meal_note(순옥 할머니 찌개 쪽지, 버프).
   이벤트 firstMeal {step, good, done, warm}
   API: KRPG.firstMeal = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.firstmeal.v1"  끄기 ?firstmeal=0, 시험 ?firstmealany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]firstmeal=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.firstmeal.v1", ANY = /[?&]firstmealany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["보문산 아래 골목 반찬가게. 윤복 할아버지가 옆 슈퍼에서 라면 세 봉지를 사 들고 반찬가게 앞을 지나간다. 두레 사장이 한숨을 쉰다. \"순옥 할머니 가시고 반년째 저래요. 오십 년 동안 부엌엔 한 번도 안 들어가 보셨대요.\"", "A side dish shop in an alley below Bomunsan. Grandpa Yunbok walks past carrying three packs of instant noodles from the store next door. Dure, the owner, sighs. \"Six months like that since Grandma Sunok passed. Fifty years and Grandpa never once set foot in the kitchen.\""],
      [[["윤복 할아버지께 순옥 할머니가 해 주시던 것 중 제일 그리운 게 뭔지 여쭤본다", "Ask Grandpa Yunbok which of Grandma Sunok's dishes they miss most"], 1, ["할아버지가 걸음을 멈춘다. 한참 뒤에 말한다. \"애호박 된장찌개. 두부 큼직하게.\" 목소리가 떨린다. \"그 맛을 다시는 못 먹겠지.\" 두레 사장이 가게에서 나온다. \"그거 어렵지 않아요. 같이 해 봐요.\"", "Grandpa stops. After a long pause: \"Zucchini doenjang stew. Big chunks of tofu.\" The voice shakes. \"I'll never taste that again.\" Dure steps out of the shop. \"That's not hard. Let's make it together.\""]],
       [["두레 사장에게 가게 부엌에서 일주일에 한 번 할아버지와 한 가지씩 만들어 볼 수 있는지 묻는다", "Ask Dure if Grandpa could make one dish a week in the shop kitchen"], 1, ["두레 사장이 앞치마를 하나 더 꺼낸다. \"화요일 오후 세 시, 손님 없을 때요.\" 할아버지가 손사래를 친다. \"내가 무슨.\" 그래도 화요일 세 시, 할아버지가 가게 문 앞에 서 있다. 앞치마 끈을 어떻게 매는지 모른다.", "Dure pulls out a second apron. \"Tuesdays, 3 p.m., when it's quiet.\" Grandpa waves it off. \"Me? Please.\" But Tuesday at three, Grandpa is standing at the shop door, not knowing how to tie the apron."]],
       [["라면만 드시면 건강에 안 좋다고 할아버지께 따끔하게 말씀드리자고 한다", "Suggest telling Grandpa sternly that eating only noodles is unhealthy"], 0, ["할아버지 얼굴이 굳는다. \"내 알아서 해.\" 다음 날부터 할아버지는 반찬가게 앞을 피해 큰길로 돌아 다닌다.", "Grandpa's face hardens. \"I'll manage.\" From the next day, Grandpa takes the main road to avoid passing the shop."]]]],
    [["첫 화요일. 두레 사장 가게 부엌. 할아버지가 칼을 쥐고 애호박을 본다. \"이걸 어떻게 썰어?\" 그런데 할아버지가 주머니에서 누런 공책 한 권을 꺼낸다. \"집 서랍에서 나왔어. 순옥이 글씨야.\"", "The first Tuesday, in Dure's shop kitchen. Grandpa holds a knife and stares at a zucchini. \"How do I cut this?\" Then Grandpa pulls a yellowed notebook from a pocket. \"Found it in a drawer at home. Sunok's handwriting.\""],
      [[["공책에서 된장찌개 쪽을 찾아, 그 글씨대로 한 줄씩 따라 해 보자고 한다", "Suggest finding the doenjang stew page and following it line by line"], 1, ["'된장 크게 한 숟갈, 멸치 다섯, 애호박 반달, 두부는 윤복 씨가 좋아하니까 크게.' 할아버지가 그 줄에서 오래 멈춘다. 두레 사장이 조용히 냄비를 올린다. 한 시간 뒤 찌개가 끓는다. 맛을 본 할아버지가 눈을 감는다. \"비슷하다.\"", "\"A big spoon of doenjang, five anchovies, zucchini half-moons, tofu cut big because Yunbok likes it big.\" Grandpa pauses on that line a long time. Dure quietly sets the pot on. An hour later the stew bubbles. Grandpa tastes it and closes their eyes. \"Close.\""]],
       [["오늘은 찌개 말고 밥 짓기 하나만, 쌀 씻는 것부터 해 보자고 한다", "Suggest skipping the stew today and just making rice, starting with washing it"], 1, ["쌀을 세 번 씻는다. 손등까지 물. 할아버지가 손등을 물에 대 보며 웃는다. \"이게 계량이야?\" 이십 분 뒤 밥솥이 칙칙 운다. 할아버지가 처음 지은 밥을 한 숟갈 뜬다. \"고슬하네.\" 두레 사장이 김치를 한 접시 내놓는다.", "Wash the rice three times; water up to the back of the hand. Grandpa tests it, laughing. \"This is measuring?\" Twenty minutes later the cooker hisses. Grandpa takes a spoonful of the first rice they've ever made. \"Fluffy.\" Dure puts out a plate of kimchi."]],
       [["기왕이면 잡채처럼 손님 대접하는 요리부터 배우자고 한다", "Suggest starting with something impressive, like japchae"], 0, ["당면이 불고, 채소가 타고, 간이 안 맞는다. 두 시간 뒤 할아버지가 앞치마를 벗는다. \"나한텐 안 맞아.\" 다음 화요일 할아버지는 오지 않는다.", "The noodles get soggy, the vegetables burn, the seasoning is off. Two hours later Grandpa takes off the apron. \"Not for me.\" Grandpa doesn't show up the next Tuesday."]]]],
    [["삼 주째. 할아버지는 이제 밥과 찌개를 한다. 그런데 두레 사장이 말한다. \"어제 저녁에 들렀더니 찌개를 반도 안 드셨더라고요. 혼자 먹으니 맛이 없대요.\"", "Week three. Grandpa can make rice and stew now. But Dure says, \"I stopped by last night and Grandpa hadn't eaten even half the stew. Said it doesn't taste good eating alone.\""],
      [[["경로당에 목요일마다 한 사람이 한 그릇씩 들고 와 같이 먹는 저녁을 열자고 한다", "Suggest a Thursday supper at the seniors' center where everyone brings one dish"], 1, ["첫 목요일, 그릇이 일곱. 나물, 전, 김치, 그리고 윤복 할아버지의 된장찌개. 옆에 앉은 할아버지가 한 숟갈 뜬다. \"이거 순옥 씨 맛인데?\" 윤복 할아버지가 처음으로 크게 웃는다.", "First Thursday: seven dishes. Greens, pancakes, kimchi, and Grandpa Yunbok's doenjang stew. The grandpa sitting next to them takes a spoonful. \"This tastes like Sunok's!\" Grandpa Yunbok laughs out loud for the first time."]],
       ["friend", 1, ["친구가 혼자 자취하는 대학 동기 셋을 데려온다. 다들 라면으로 산다. 윤복 할아버지가 찌개를 크게 끓인다. \"너희도 라면이냐. 나도 그랬다.\" 넷이 둘러앉아 밥을 먹는다. 동기 하나가 공책을 가리킨다. \"그거 저도 베껴 가도 돼요?\"", "Your friend brings three classmates who live alone, all surviving on noodles. Grandpa Yunbok makes a big pot of stew. \"Noodles for you too? Same for me.\" The four sit around and eat. One classmate points at the notebook. \"Could I copy that?\""]],
       [["혼자 먹는 게 편하실 테니 텔레비전 켜 두고 드시라고 한다", "Say eating alone must be comfortable, so just keep the TV on while eating"], 0, ["할아버지 집 텔레비전이 밤늦게까지 켜져 있다. 찌개 냄비는 사흘째 그대로. 할아버지가 다시 라면을 산다.", "Grandpa's TV stays on late into the night. The stew pot sits untouched for three days. Grandpa buys noodles again."]]]],
    [["화요일 오후, 두레 사장에게 전화. 할아버지 목소리가 다급하다. \"냄비가 까맣게 탔어. 집에 연기가 가득해.\" 불은 껐다. 다친 데는 없다. 그런데 할아버지가 말한다. \"나는 역시 안 되나 봐. 이제 그만할란다.\"", "Tuesday afternoon, a call to Dure. Grandpa's voice is urgent. \"The pot's burnt black. The house is full of smoke.\" The burner's off, no one's hurt. But Grandpa says, \"I guess I just can't. I'm quitting.\""],
      [[["두레 사장과 가서 탄 냄비를 같이 닦으며, 두레 사장도 처음엔 냄비를 열 개 태웠다는 이야기를 듣게 한다", "Go with Dure to scrub the burnt pot together, and let Grandpa hear that Dure burnt ten pots at first too"], 1, ["두레 사장이 수세미를 쥐고 웃는다. \"저 가게 처음 열 때 냄비 열 개 태웠어요. 열한 번째부터 안 태웠고요.\" 할아버지가 냄비를 내려다본다. \"그럼 나는 아직 하나네.\" 셋이 웃는다.", "Dure grabs a scrubber and laughs. \"When I opened the shop, I burnt ten pots. From the eleventh on, never again.\" Grandpa looks down at the pot. \"So I'm only at one.\" All three of you laugh."]],
       [["가스레인지 손잡이 옆에 '센 불, 중간 불, 약한 불' 스티커를 붙이고 타이머를 하나 놓자고 한다", "Suggest putting 'high, medium, low' stickers by the stove knobs, and a kitchen timer"], 1, ["빨강, 주황, 초록 스티커. 찌개 끓으면 초록으로. 타이머는 십오 분. 할아버지가 타이머를 목에 건다. \"이거 차고 다니면 잊을 일 없지.\" 다음 화요일 찌개는 한 번도 타지 않는다.", "Red, orange, green stickers. Once the stew boils, turn to green. Timer set for fifteen minutes. Grandpa hangs the timer around their neck. \"Wear this and I'll never forget.\" The next Tuesday, the stew doesn't burn once."]],
       [["위험하니 이제 불은 쓰지 마시고 도시락을 배달시키자고 한다", "Say it's dangerous, so no more cooking with fire; order meal deliveries instead"], 0, ["도시락이 날마다 문 앞에 온다. 할아버지는 반만 먹는다. 서랍 속 순옥 할머니 공책은 다시 닫힌다.", "A lunchbox arrives at the door every day. Grandpa eats half. Grandma Sunok's notebook goes back in the drawer."]]]],
    [["순옥 할머니 생일 날. 윤복 할아버지가 처음으로 손님을 부르겠다고 한다. \"순옥이 생일엔 늘 사람들이 와서 먹고 갔어. 이번엔 내가 차릴란다.\" 상에 올릴 건 된장찌개, 밥, 그리고 공책 맨 뒷장의 호박전.", "Grandma Sunok's birthday. Grandpa Yunbok says for the first time they'll host. \"On Sunok's birthday, people always came to eat. This time I'll cook.\" On the menu: doenjang stew, rice, and the zucchini pancakes from the last page of the notebook."],
      [[["두레 사장, 목요일 저녁 식구들, 그동안 도운 이웃을 모두 부르게 한다", "Have Grandpa invite Dure, the Thursday supper crowd and all the neighbors who helped"], 1, ["좁은 마루에 열두 명. 할아버지가 찌개를 나른다. 호박전은 조금 탔다. 아무도 말하지 않는다. 마지막에 할아버지가 공책을 펴 소리 내 읽는다. '두부는 크게.' 다들 숟가락을 든다. 할아버지가 말한다. \"순옥아, 나 이제 밥 한다.\"", "Twelve people on a narrow porch. Grandpa carries out the stew. The pancakes are a little burnt; nobody mentions it. At the end Grandpa opens the notebook and reads aloud: \"Tofu cut big.\" Everyone raises their spoons. Grandpa says, \"Sunok, I cook now.\""]],
       [["요즘 혼자 된 옆 골목 어르신을 초대해, 할아버지가 공책 쓰는 법을 가르쳐 주게 한다", "Invite a neighbor from the next alley who recently lost their partner, and have Grandpa teach them to use the notebook"], 1, ["옆 골목 할머니가 쭈뼛거리며 온다. 할아버지가 공책을 보여 준다. \"여기 적힌 대로만 하면 돼. 나도 석 달 전엔 쌀도 못 씻었어.\" 할머니가 웃는다. 다음 화요일 두레 사장 가게 부엌에 앞치마가 셋.", "The grandma from the next alley arrives hesitantly. Grandpa shows the notebook. \"Just do what it says. Three months ago I couldn't even wash rice.\" The grandma laughs. The next Tuesday, three aprons hang in Dure's shop kitchen."]],
       [["손님상이니 근사하게 식당 음식을 시켜 차리자고 한다", "Say for guests, order fancy restaurant food"], 0, ["상에 배달 음식이 가득하다. 다들 맛있게 먹는다. 그런데 할아버지는 부엌에 서서 끓이다 만 찌개 냄비만 본다. 공책은 서랍 속에 있다.", "The table is full of delivery food. Everyone enjoys it. But Grandpa stands in the kitchen, staring at a half-made pot of stew. The notebook stays in the drawer."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.meal_note) K.bag.ITEMS.meal_note = { ic: "🫕", n: ["순옥 할머니 찌개 쪽지", "Grandma Sunok's stew note"], price: 0, buff: 10, d: ["윤복 할아버지가 공책에서 베껴 준 쪽지. \"된장 크게 한 숟갈, 멸치 다섯, 두부는 크게.\" 들고 있으면 10분 동안 XP +10%.", "A note Grandpa Yunbok copied from the notebook: \"A big spoon of doenjang, five anchovies, tofu cut big.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("fir:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("firstmeal:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🫕 보문산 아래 골목, 윤복 할아버지가 라면 세 봉지를 들고 반찬가게 앞을 지나간다.", "🫕 In an alley below Bomunsan, Grandpa Yunbok walks past the side dish shop carrying three packs of noodles."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "firstmeal"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("meal_note", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("일흔여섯의 첫 밥상", "A First Meal at Seventy-Six"));
      if (good) K.life?.add?.("social", 8);
      K.emit("firstMeal", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🫕", color: "#fdba74", t: L("일흔여섯의 첫 밥상", "A First Meal at Seventy-Six"), m: L(`${S.step + 1}/${N}장, 보문산 아래 골목 반찬가게`, `Chapter ${S.step + 1}/${N}, A side dish shop in an alley below Bomunsan`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "firstmeal"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🫕 일흔여섯의 첫 밥상", "🫕 A First Meal at Seventy-Six"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("보문산 아래 반찬가게 부엌에 화요일 오후 앞치마 셋. 경로당 목요일 저녁엔 늘 된장찌개 한 냄비.", "Three aprons in the side dish shop kitchen below Bomunsan on Tuesday afternoons. A pot of doenjang stew at every Thursday supper at the seniors' center."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to southern Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orfi:" + S.step + a) - mix("orfi:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "firstmeal-done";
            p.append(el("p", null, res.gift ? L("윤복 할아버지가 공책 한 장을 베껴 건넨다. \"너도 혼자 살면 이거 해 먹어. 두부는 크게.\"", "Grandpa Yunbok copies a page from the notebook for you. \"If you live alone, make this. Tofu cut big.\"") : L("두레 사장이 반찬 통을 하나 건넨다. \"할아버지가 오늘 만든 호박전이에요. 안 탔어요.\"", "Dure hands you a container. \"Zucchini pancakes Grandpa made today. Not burnt.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.firstMeal = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
