/* campus-kestrelnest.js: 🪺 14층 베란다의 황조롱이. 전민동 아파트 14층 영순 할머니(지어낸 인물) 베란다 화분에 황조롱이가 알을 낳자, 아홉 살 이웃 수빈과 단지 사람들이 새끼가 둥지를 떠나는 날까지 지켜보는 시내 이야기 다섯 장.
   - 버스로 관평, 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 화분 속 알, 2장 지키는 법, 3장 아래층 공사, 4장 몰려드는 구경꾼, 5장 떠나는 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 kestrel_note(관찰 일지 한 장, 버프).
   이벤트 kestrelNest {step, good, done, warm}
   API: KRPG.kestrelNest = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.kestrelnest.v1"  끄기 ?kestrelnest=0, 시험 ?kestrelnestany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]kestrelnest=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.kestrelnest.v1", ANY = /[?&]kestrelnestany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["전민동 아파트 놀이터. 영순 할머니가 14층을 올려다보며 혀를 찬다. \"베란다 빈 화분에 새가 알을 다섯 개나 낳았어. 매처럼 생긴 놈이야. 빨래를 못 널어.\" 옆에서 아홉 살 수빈이 깡충 뛴다. \"황조롱이예요! 도감에서 봤어요!\"", "A playground in a Jeonmin apartment complex. Grandma Yeongsun looks up at the fourteenth floor and clicks their tongue. \"A bird laid five eggs in an empty pot on my balcony. Looks like a little hawk. I can't hang my laundry.\" Nine-year-old Subin, next to them, hops up and down. \"It's a kestrel! I saw it in my bird book!\""],
      [[["할머니께 언제 처음 알아채셨는지, 새가 어떻게 지내는지 여쭌다", "Ask Grandma Yeongsun when they first noticed and how the bird is doing"], 1, ["\"아침마다 창문 열면 노려봐. 처음엔 무서웠는데, 비 오는 날 알을 품고 꼼짝 않는 걸 보니 짠하더라고.\" 할머니가 웃는다. \"내가 애들 키울 때도 그랬지.\"", "\"Every morning when I open the window, it glares at me. Scared me at first. But on a rainy day I saw it sitting on those eggs without budging, and my heart went out to it.\" Grandma laughs. \"I was like that raising my kids.\""]],
       [["수빈에게 황조롱이에 대해 아는 걸 다 말해 달라고 한다", "Ask Subin to tell you everything they know about kestrels"], 1, ["\"천연기념물이고요, 한 달쯤 알을 품고, 새끼는 한 달 더 둥지에 있어요. 도시 아파트에 둥지 트는 일이 요즘 많대요.\" 수빈이 숨도 안 쉬고 말한다. 할머니가 놀란다. \"그럼 두 달이나?\"", "\"They're a protected species, they sit on the eggs about a month, and the chicks stay in the nest another month. They nest in city apartments a lot these days.\" Subin says it all in one breath. Grandma is startled. \"Two whole months?\""]],
       [["화분을 치우면 다른 데로 가지 않겠냐고 한다", "Suggest that if the pot gets moved, the bird will just nest somewhere else"], 0, ["수빈 얼굴이 하얘진다. \"알 있는 둥지 치우면 안 돼요. 법으로도 안 된대요.\" 할머니가 슬그머니 고개를 돌린다.", "Subin goes pale. \"You can't move a nest with eggs. It's against the law, too.\" Grandma quietly looks away."]]]],
    [["할머니 거실. 창 너머로 화분 속 어미 새가 보인다. 할머니가 걱정한다. \"내가 창문 여닫을 때마다 놀라서 날아가. 알이 식으면 어쩌누.\"", "Grandma's living room. Through the window, the mother bird sits in the pot. Grandma frets. \"Every time I open or close the window, it startles and flies off. What if the eggs get cold?\""],
      [[["구청 야생동물 구조센터에 전화해 지키는 법을 묻고 수빈과 적는다", "Call the district wildlife rescue center to ask how to protect the nest, and take notes with Subin"], 1, ["\"창문은 한쪽만 쓰시고, 둥지 쪽엔 신문지로 가림막을 붙여 주세요. 먹이는 주지 마시고요.\" 수빈이 공책에 또박또박 적는다. 그날 저녁 할머니 베란다 창에 신문지 가림막이 붙는다. 작은 구멍 하나만 남기고.", "\"Use only one window, tape newspaper over the side facing the nest, and please don't feed it.\" Subin writes it all down carefully. That evening, newspaper goes up on Grandma's balcony window, with one small peephole left."]],
       ["friend", 1, ["친구가 학교 생물 동아리를 데려온다. 대학생들이 창틀에 작은 관찰 카메라를 달고 할머니 텔레비전에 잇는다. \"이제 창문 안 여셔도 보여요.\" 할머니가 리모컨을 든 채 감탄한다. \"우리 집에 새 채널이 생겼네.\"", "Your friend brings the campus biology club. The students mount a tiny camera on the window frame and hook it to Grandma's TV. \"Now you can watch without opening the window.\" Grandma holds the remote in awe. \"I've got a new channel.\""]],
       [["새가 사람한테 익숙해질 테니 그냥 지내시라고 한다", "Tell Grandma the bird will get used to people, so just carry on as usual"], 0, ["이튿날 어미가 반나절 돌아오지 않는다. 할머니가 밤새 창가를 서성인다.", "The next day the mother stays away half a day. Grandma paces by the window all night."]]]],
    [["관리사무소 게시판: '13층 리모델링 공사, 다음 주 월요일부터 3주.' 할머니 바로 아래층이다. 수빈이 울상이다. \"드릴 소리 나면 어미가 둥지를 버릴 수도 있대요.\"", "On the management office board: 'Unit 13 renovation, starting next Monday, three weeks.' The unit right below Grandma. Subin is close to tears. \"If there's drilling, the mother might abandon the nest.\""],
      [[["공사 반장님을 찾아가 시끄러운 철거 작업만 새끼가 떠난 뒤로 미룰 수 있는지 묻는다", "Find the site foreman and ask if just the loud demolition work can wait until the chicks leave"], 1, ["반장님이 휴대폰으로 둥지 사진을 본다. \"우리 애도 새 좋아해요.\" 공정표를 고친다. \"도배, 전기부터 하고 철거는 맨 뒤로. 대신 그때 가서는 시끄러워도 봐줘요.\"", "The foreman looks at the nest photo on their phone. \"My kid loves birds too.\" They rework the schedule. \"Wallpaper and wiring first, demolition last. But when we get to it, you put up with the noise.\""]],
       [["관리사무소 방송으로 단지 사람들에게 '14층 황조롱이 가족' 소식을 알린다", "Get the management office to announce the 'Fourteenth-Floor Kestrel Family' over the complex PA"], 1, ["방송이 나가자 13층 집주인이 직접 올라온다. \"몰랐어요. 공사를 한 달 늦추죠, 뭐.\" 엘리베이터에서 사람들이 묻는다. \"알은 몇 개래요?\"", "After the announcement, the owner of Unit 13 comes up in person. \"I had no idea. I'll push the work back a month.\" In the elevator, people ask, \"How many eggs?\""]],
       [["구청에 민원을 넣어 공사를 막자고 한다", "File a complaint with the district office to stop the renovation"], 0, ["13층 집주인이 화가 나서 할머니 집 초인종을 누른다. \"새 때문에 우리 집 공사를 못 해요?\" 할머니가 한참 사과한다.", "The Unit 13 owner, angry, rings Grandma's bell. \"I can't renovate my own home because of a bird?\" Grandma apologizes for a long time."]]]],
    [["새끼 다섯이 깨어났다. 솜털 뭉치가 화분 가득 꼬물거린다. 그런데 소문이 퍼져 놀이터에 망원 렌즈를 든 사람들이 모인다. 누군가 드론을 띄우려 한다.", "Five chicks have hatched. Balls of fluff wriggle in the pot. But word has spread, and people with long lenses gather in the playground. Someone is about to launch a drone."],
      [[["수빈과 '황조롱이 관찰 약속'을 써서 놀이터와 엘리베이터에 붙인다", "Write the 'Kestrel Watching Promises' with Subin and post them at the playground and in the elevator"], 1, ["\"하나, 드론 금지. 둘, 플래시 금지. 셋, 놀이터에서 고개만 들어 보기.\" 수빈 그림이 곁들여진 종이 앞에서 드론 주인이 머리를 긁는다. \"애가 쓴 거면 지켜야지.\" 드론을 가방에 넣는다.", "\"One, no drones. Two, no flash. Three, watch from the playground, just look up.\" In front of the sign, with Subin's drawings, the drone owner scratches their head. \"If a kid wrote it, I'd better follow it.\" The drone goes back in the bag."]],
       [["할머니가 토요일 한 시간만 거실 텔레비전으로 아이들에게 둥지를 보여 주자고 한다", "Suggest Grandma open the living room on Saturdays for an hour so kids can watch the nest on the TV"], 1, ["토요일 오후, 할머니 거실 바닥에 아이들 여덟이 앉는다. 화면 속 어미가 새끼에게 먹이를 찢어 준다. 할머니가 귤을 깐다. \"우리 집이 이렇게 북적인 게 몇 년 만이야.\"", "Saturday afternoon, eight kids sit on Grandma's living room floor. On screen, the mother tears up food for the chicks. Grandma peels tangerines. \"First time in years this place has been so lively.\""]],
       [["사진을 잘 찍어서 인터넷에 올리면 단지가 유명해질 거라고 한다", "Say good photos online would make the complex famous"], 0, ["사진이 퍼지자 주말에 다른 동네 사람들까지 몰려온다. 어미가 경계음을 내며 하루 종일 둥지 위를 맴돈다.", "Once the photos spread, people from other neighborhoods show up on the weekend. The mother circles above the nest all day, giving alarm calls."]]]],
    [["한 달 뒤 아침, 수빈에게서 전화가 온다. \"새끼들이 날기 시작했어요! 그런데 막내가 1층 화단에 떨어졌어요!\" 화단 풀숲에서 깃털이 덜 난 새끼가 눈을 깜박인다. 사람들이 모여든다.", "A month later, Subin calls one morning. \"The chicks are flying! But the youngest fell into the ground-floor flower bed!\" In the grass, a half-feathered chick blinks. People start to gather."],
      [[["구조센터에서 들은 대로 만지지 말고 멀찍이 물러나 어미를 기다리자고 한다", "Remind everyone what the rescue center said: don't touch it, step way back, and wait for the mother"], 1, ["사람들이 화단에서 열 걸음 물러난다. 이십 분 뒤 어미가 내려와 새끼 옆에 먹이를 놓고 간다. 오후에 막내가 날개를 퍼덕여 화단 옆 나무에 오른다. 수빈이 할머니 손을 꼭 잡는다.", "Everyone steps ten paces back from the bed. Twenty minutes later the mother swoops down, leaves food beside the chick, and goes. By afternoon the youngest flaps up into the tree by the bed. Subin squeezes Grandma's hand."]],
       [["수빈과 단지 아이들이 화단 둘레에 멀찍이 서서 길고양이가 못 오게 지킨다", "Have Subin and the complex kids stand well back around the flower bed to keep stray cats away"], 1, ["아이들이 화단을 빙 둘러 '사람 울타리'를 만든다. 고양이가 다가왔다가 돌아선다. 해 질 녘 막내가 첫 비행으로 놀이터 가로등에 앉는다. 아이들이 소리 없이 손뼉을 친다.", "The kids form a 'human fence' around the bed at a distance. A cat approaches, then turns back. At dusk the youngest makes its first flight and lands on a playground lamppost. The kids clap without a sound."]],
       [["새끼를 상자에 담아 집에서 키우자고 한다", "Suggest putting the chick in a box and raising it at home"], 0, ["수빈이 고개를 세차게 젓는다. \"그러면 어미가 못 찾아요!\" 실랑이하는 사이 어미가 머리 위를 날카롭게 운다.", "Subin shakes their head hard. \"Then the mother can't find it!\" While you argue, the mother cries sharply overhead."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.kestrel_note) K.bag.ITEMS.kestrel_note = { ic: "🪺", n: ["황조롱이 관찰 일지", "A kestrel watch log page"], price: 0, buff: 10, d: ["전민동 14층 베란다 황조롱이를 지켜본 수빈의 관찰 일지 한 장. 들고 있으면 10분 동안 XP +10%.", "A page from Subin's log watching the kestrels on a fourteenth-floor balcony in Jeonmin. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("kes:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("kestrelnest:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪺 전민동 아파트 놀이터에서 누군가 14층 베란다를 올려다보며 혀를 찬다.", "🪺 In a Jeonmin apartment playground, someone looks up at a fourteenth-floor balcony and clicks their tongue."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "kestrelnest"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("kestrel_note", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("14층 베란다의 황조롱이", "The kestrels on the fourteenth floor"));
      if (good) K.life?.add?.("social", 8);
      K.emit("kestrelNest", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪺", color: "#fbcfe8", t: L("14층 베란다의 황조롱이", "The kestrels on the fourteenth floor"), m: L(`${S.step + 1}/${N}장, 전민동 아파트 단지 놀이터, 14층`, `Chapter ${S.step + 1}/${N}, Jeonmin apartment complex playground, 14th floor`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "kestrelnest"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪺 14층 베란다의 황조롱이", "🪺 The kestrels on the fourteenth floor"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("전민동 아파트 엘리베이터에 수빈이 그린 \"황조롱이 관찰 약속\"이 아직 붙어 있다. 14층 베란다 화분은 비었지만 할머니가 내년을 위해 그대로 두었다.", "Subin's \"Kestrel Watching Promises\" are still up in the Jeonmin apartment elevator. The balcony pot on the fourteenth floor is empty, but Grandma left it there for next year."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평, 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong or Jeonmin and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orke:" + S.step + a) - mix("orke:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "kestrelnest-done";
            p.append(el("p", null, res.gift ? L("수빈이 관찰 일지 한 장을 뜯어 준다. \"새끼 다섯 다 날아간 날이에요. 내년에도 오면 같이 봐요.\"", "Subin tears a page from the watch log for you. \"That's the day all five flew. If they come back next year, let's watch together.\"") : L("영순 할머니가 14층 창문에서 손을 흔든다. \"내년 봄에 또 와!\"", "Grandma Yeongsun waves from the fourteenth-floor window. \"Come again next spring!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.kestrelNest = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
