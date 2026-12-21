/* campus-emptyleash.js: 🦴 빈 목줄. 중구 남쪽 보문산 산책로 입구, 저녁 여섯 시. 예순아홉 매화 할머니(지어낸 인물)가 빈 목줄을 손에 감고 서 있다. 열여섯 해를 같이 산 개 누룽지가 지난주에 떠났다. 이웃들은 "개 한 마리 갖고 뭘" 하거나 "새로 하나 들이세요" 한다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 여섯 시 산책로, 2장 산책 모임, 3장 누룽지의 방석, 4장 그루의 질문, 5장 석 달 뒤 보호소.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 nurungjileash(빈 목줄, 버프).
   이벤트 emptyLeash {step, good, done, warm}
   API: KRPG.emptyLeash = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.emptyleash.v1"  끄기 ?emptyleash=0, 시험 ?emptyleashany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]emptyleash=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.emptyleash.v1", ANY = /[?&]emptyleashany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["저녁 여섯 시, 보문산 산책로 입구. 매화 할머니가 빨간 목줄을 손에 감고 서 있다. 줄 끝엔 아무것도 없다. \"열여섯 해 동안 이 시간에 여기 왔어요. 누룽지가 여섯 시만 되면 현관에서 낑낑댔거든. 지난주에 갔는데, 다리가 자꾸 여기로 와요.\"", "Six p.m., the entrance to the Bomunsan walking trail. Grandma Maehwa stands with a red leash wound around one hand. Nothing is on the other end. \"For sixteen years I came here at this hour. Nurungji would whine at the front door the moment it hit six. It's been gone a week, and my legs keep bringing me here.\""],
      [[["누룽지 얘기를 들려 달라고 한다. 어떤 개였는지, 제일 좋아한 자리가 어디였는지", "Ask Grandma Maehwa to tell you about Nurungji: what kind of dog it was, and its favorite spot"], 1, ["할머니 얼굴이 펴진다. \"누런 잡종인데 누룽지 색이라 누룽지. 저기 세 번째 벤치 밑에서 꼭 냄새를 맡았어요. 매일 똑같은 데를.\" 둘이 세 번째 벤치까지 걷는다. 할머니가 벤치 밑을 한참 본다. \"고마워요. 아무도 안 물어봤어요.\"", "Grandma's face softens. \"A yellow mutt, the color of scorched rice, so Nurungji. It always sniffed under that third bench. The same spot every day.\" The two of you walk to the third bench. Grandma looks under it for a long time. \"Thank you. Nobody asked.\""]],
       [["오늘은 누룽지가 걷던 길을 같이 한 바퀴 걷자고 한다. 목줄은 그대로 들고", "Suggest walking Nurungji's route together once today, leash still in hand"], 1, ["빈 목줄을 든 할머니와 주인공이 천천히 한 바퀴 돈다. 할머니가 모퉁이마다 말한다. \"여기서 고양이 보고 짖었고, 여기서 비 맞고 안 가겠다고 버텼고.\" 입구로 돌아오자 할머니가 목줄을 처음으로 주머니에 넣는다.", "Grandma, holding the empty leash, and the player walk one slow lap. At every corner Grandma says something. \"Barked at a cat here. Refused to budge in the rain here.\" Back at the entrance, Grandma puts the leash in a pocket for the first time."]],
       [["시장 앞 분양 가게에 강아지가 많다고, 새로 한 마리 들이면 금방 괜찮아진다고 한다", "Say the pet shop by the market has plenty of puppies, and a new one will make things better quickly"], 0, ["할머니가 목줄을 더 꽉 쥔다. \"다들 그 말 해요. 누룽지가 무슨 신발인 줄 알아.\" 할머니가 혼자 산책로로 올라간다. 주인공은 따라가지 못한다.", "Grandma grips the leash tighter. \"Everyone says that. As if Nurungji were a pair of shoes.\" Grandma heads up the trail alone. The player can't follow."]]]],
    [["토요일 아침, 산책로 입구 공터. 개 산책 모임 사람들이 모여 있다. 누룽지와 십 년 넘게 같이 걸은 이웃들이다. 그런데 매화 할머니가 다가오자 다들 눈을 피한다. 누가 작게 말한다. \"뭐라고 해야 할지 모르겠어서.\" 할머니가 발길을 돌리려 한다.", "Saturday morning, the clearing at the trail entrance. The dog-walking group is gathered: neighbors who walked alongside Nurungji for over ten years. But when Grandma Maehwa approaches, everyone looks away. Someone says quietly, \"We just don't know what to say.\" Grandma starts to turn back."],
      [[["할머니가 먼저 모임에 말해 보게 하자고 한다. '누룽지 얘기 해 줘도 돼요. 그게 더 나아요'라고", "Suggest Grandma be the one to tell the group first: 'You can talk about Nurungji. I'd rather you did.'"], 1, ["할머니가 말한다. 한참 조용하다. 그러다 진돗개 주인이 웃는다. \"누룽지가 우리 백구 밥 뺏어 먹은 거 기억나요?\" 웃음이 번진다. 이야기가 한 시간 이어진다. 할머니가 말한다. \"이제야 장례 치른 기분이네.\"", "Grandma says it. A long silence. Then the Jindo's owner laughs. \"Remember when Nurungji stole our Baekgu's food?\" The laughter spreads. The stories run for an hour. Grandma says, \"Now it feels like we've actually had the funeral.\""]],
       [["모임 사람들한테 누룽지 사진을 한 장씩 가져와 달라고 하자고 한다. 다들 찍어 둔 게 있을 거라고", "Suggest asking the group to bring one photo of Nurungji each. Everyone must have some"], 1, ["다음 주 토요일, 공터 벤치에 사진이 열한 장 모인다. 할머니가 처음 보는 누룽지가 많다. 남의 개 옆에서 웃는 누룽지, 눈 위의 누룽지. \"내가 모르는 누룽지가 이렇게 많았네.\" 할머니가 사진을 한 장씩 손바닥으로 쓴다.", "The next Saturday, eleven photos gather on the clearing bench. Many show a Nurungji Grandma has never seen: Nurungji grinning beside someone else's dog, Nurungji in the snow. \"There was this much of Nurungji I never knew.\" Grandma smooths each photo with a palm."]],
       [["모임 사람들이 불편해하니 당분간 산책 시간을 바꾸자고 한다. 서로 편하게", "Say since the group seems uncomfortable, change the walk time for a while. Easier for everyone"], 0, ["할머니가 밤 아홉 시에 혼자 걷기 시작한다. 산책로는 어둡고 조용하다. 모임 사람들은 할머니가 안 나온다고 걱정하다가, 곧 잊는다. 누룽지 얘기를 할 사람이 아무도 없다.", "Grandma starts walking alone at nine p.m. The trail is dark and quiet. The group worries that Grandma has stopped coming, then soon forgets. There's no one left to talk about Nurungji with."]]]],
    [["할머니 집 현관. 누룽지 방석, 물그릇, 뜯지 않은 사료 두 포대, 반쯤 남은 관절약. 할머니가 말한다. \"애들이 다 버리래요. 보면 더 슬프다고.\" 할머니는 방석을 쓰다듬는다. \"근데 버리면 진짜 없어지는 것 같아서.\"", "Grandma's front hallway. Nurungji's cushion, water bowl, two unopened bags of kibble, half a bottle of joint supplements. Grandma says, \"The family says to throw it all out. That seeing it only makes it sadder.\" Grandma strokes the cushion. \"But if I throw it out, it'll feel like it's really gone.\""],
      [[["간직할 것 세 가지만 고르고, 뜯지 않은 사료와 약은 동물 보호소에 같이 갖다 주자고 한다", "Suggest picking just three things to keep, and taking the unopened kibble and supplements to an animal shelter together"], 1, ["할머니가 고른다. 목줄, 방석, 이름표. 사료 포대는 보호소 봉사자가 받는다. \"늙은 개들 관절약이 제일 귀해요.\" 돌아오는 길에 할머니가 말한다. \"누룽지 밥이 다른 늙은 개 밥이 됐네. 그건 버린 게 아니지.\"", "Grandma chooses: the leash, the cushion, the name tag. A shelter volunteer takes the kibble. \"Joint supplements for old dogs are the hardest thing to come by.\" On the way back, Grandma says, \"Nurungji's food became another old dog's food. That isn't throwing it away.\""]],
       ["friend", 1, ["친구가 말한다. \"사진 동아리 인화기 쓸 수 있어. 산책 모임에서 모은 사진으로 누룽지 산책길 지도를 만들자.\" 친구가 보문산 산책로 지도 위에 사진을 하나씩 붙인다. 세 번째 벤치, 고양이 모퉁이, 눈 오던 날. 할머니가 액자를 현관에 건다. \"이제 현관에서 낑낑대는 대신 이게 있네.\"", "Your friend says, \"I can use the photo club's printer. Let's make a map of Nurungji's walk from the photos the group collected.\" Your friend pins each photo onto a Bomunsan trail map: the third bench, the cat corner, the snowy day. Grandma hangs the frame by the front door. \"Now instead of whining at the door, there's this.\""]],
       [["할머니가 시장 간 사이에 다 치워 두자고 한다. 한 번에 정리하는 게 낫다고", "Say clear it all out while Grandma's at the market. Better to do it in one go"], 0, ["할머니가 돌아와 빈 현관을 본다. 아무 말 없이 방에 들어간다. 다음 날 할머니가 재활용장에서 방석을 찾아 들고 온다. 흙이 묻어 있다. 할머니가 주인공 쪽을 보지 않는다.", "Grandma comes back to an empty hallway. Goes into the bedroom without a word. The next day Grandma carries the cushion back from the recycling area, dirt on it. Grandma won't look at the player."]]]],
    [["일곱 살 손주 그루가 놀러 왔다. 현관에서 누룽지 방석을 보고 묻는다. \"할머니, 누룽지 어디 갔어? 언제 와?\" 할머니가 주인공을 본다. 입술이 떨린다. 어떻게 말해야 할지 모르는 얼굴이다.", "Seven-year-old grandchild Geuru comes to visit and, seeing Nurungji's cushion in the hallway, asks, \"Grandma, where did Nurungji go? When's it coming back?\" Grandma looks at the player, lips trembling, at a loss for how to say it."],
      [[["쉬운 말로 사실대로 말하자고 한다. 누룽지는 많이 늙어서 죽었고, 다시 오지 않는다고. 슬퍼해도 된다고", "Suggest telling the truth in simple words: Nurungji got very old and died, and won't come back. And it's okay to be sad"], 1, ["할머니가 말한다. 그루가 운다. 할머니도 운다. 한참 뒤 그루가 묻는다. \"누룽지 아팠어?\" \"마지막엔 안 아팠어. 할머니 무릎에서 잤어.\" 그루가 고개를 끄덕인다. \"그럼 됐다.\" 할머니가 웃는다. 처음으로 소리 내서.", "Grandma says it. Geuru cries. So does Grandma. After a long while Geuru asks, \"Did Nurungji hurt?\" \"Not at the end. It fell asleep on Grandma's lap.\" Geuru nods. \"Then that's okay.\" Grandma laughs, out loud, for the first time."]],
       [["그루랑 같이 누룽지 그림을 그려 보자고 한다. 기억나는 걸 하나씩 말하면서", "Suggest drawing a picture of Nurungji with Geuru, each naming something remembered"], 1, ["그루가 크레파스로 누런 동그라미를 그린다. \"누룽지는 내 양말 물고 도망갔어.\" 할머니가 덧붙인다. \"그루 태어나던 날엔 병원 앞에서 기다렸어.\" 그림 아래 그루가 삐뚤게 쓴다. '누룽지 고마워.' 그림이 지도 액자 옆에 붙는다.", "Geuru draws a yellow circle in crayon. \"Nurungji stole my sock and ran away.\" Grandma adds, \"The day Geuru was born, Nurungji waited outside the hospital.\" Under the picture Geuru writes in wobbly letters: 'Thank you Nurungji.' The picture goes up beside the map frame."]],
       [["아이니까 누룽지는 먼 시골로 놀러 갔다고 하자고 한다. 상처받지 않게", "Say since Geuru's a kid, tell them Nurungji went to play in the countryside far away. So it won't hurt"], 0, ["그루가 눈을 반짝인다. \"그럼 여름 방학에 보러 가자!\" 할머니가 대답을 못 한다. 그 뒤로 그루는 올 때마다 묻는다. \"누룽지 시골 언제 가?\" 할머니는 그때마다 한 번 더 누룽지를 잃는다.", "Geuru's eyes light up. \"Then let's go see it over summer vacation!\" Grandma can't answer. After that, every visit, Geuru asks, \"When are we going to Nurungji's countryside?\" And each time, Grandma loses Nurungji once more."]]]],
    [["석 달 뒤, 산책로 입구. 할머니가 보호소 전단을 들고 있다. '열네 살 노견 임시 보호자 찾아요.' 할머니가 말한다. \"마음이 가요. 근데 이러면 누룽지한테 미안한 거 아닌가 싶어서. 벌써 다른 애를 들이는 것 같아서.\"", "Three months later, the trail entrance. Grandma holds a shelter flyer: 'Seeking a foster home for a fourteen-year-old dog.' Grandma says, \"My heart's drawn to it. But I wonder if that's unfair to Nurungji. Like I'm already bringing in someone else.\""],
      [[["누룽지 자리를 채우는 게 아니라, 누룽지한테 배운 걸 늙은 개 하나한테 나눠 주는 거라고 말해 준다", "Say it isn't filling Nurungji's place; it's sharing what Nurungji taught with one more old dog"], 1, ["할머니가 전단을 오래 본다. \"누룽지가 가르쳐 준 거라.\" 다음 주, 할머니 옆에 하얀 노견 하나. 이름은 그대로 '설탕'. 여섯 시가 되자 설탕이 현관에서 낑낑댄다. 할머니가 빨간 목줄 대신 새 파란 목줄을 건다. \"빨간 건 누룽지 거니까.\"", "Grandma looks at the flyer a long time. \"What Nurungji taught me.\" The next week, a white old dog walks beside Grandma, still called by its shelter name, Seoltang. At six o'clock, Seoltang whines at the front door. Grandma clips on a new blue leash instead of the red one. \"The red one is Nurungji's.\""]],
       [["임시 보호가 아직 이르면, 산책 모임 이웃 개들 산책을 가끔 대신 맡아 보자고 한다. 할머니 속도대로", "Suggest that if fostering feels too soon, Grandma could sometimes walk the group's dogs instead, at Grandma's own pace"], 1, ["화요일엔 백구, 목요일엔 옆집 푸들. 할머니가 세 번째 벤치에서 멈추면, 남의 개들도 거기서 냄새를 맡는다. 할머니가 웃는다. \"누룽지가 여기다 뭘 묻어 놨나 봐.\" 한 달 뒤 할머니가 보호소 전단을 다시 꺼낸다. \"이제 될 것 같아요.\"", "Baekgu on Tuesdays, the poodle next door on Thursdays. When Grandma stops at the third bench, the other dogs sniff there too. Grandma laughs. \"Nurungji must have buried something here.\" A month later Grandma takes out the shelter flyer again. \"I think I'm ready now.\""]],
       [["어차피 또 떠나보낼 텐데, 다시는 개를 들이지 말자고 한다. 그게 덜 아프다고", "Say since it'll only end in another goodbye, never take in a dog again. It hurts less"], 0, ["할머니가 전단을 접어 넣는다. 여섯 시가 되어도 현관이 조용하다. 할머니는 더 이상 산책로에 가지 않는다. 지도 액자 속 세 번째 벤치에만 먼지가 쌓인다.", "Grandma folds the flyer away. Six o'clock comes and the front door stays quiet. Grandma stops going to the trail. Only the third bench in the framed map gathers dust."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.nurungjileash) K.bag.ITEMS.nurungjileash = { ic: "🦴", n: ["빨간 목줄", "The red leash"], price: 0, buff: 10, d: ["누룽지가 열여섯 해 동안 매던 빨간 목줄. 매화 할머니가 이름표만 떼어 간직했다. 들고 있으면 10분 동안 XP +10%.", "The red leash Nurungji wore for sixteen years. Grandma Maehwa kept only the name tag. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("emp:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("emptyleash:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🦴 보문산 산책로 입구, 저녁 여섯 시. 매화 할머니가 빈 목줄을 손에 감고 서 있다.", "🦴 At the Bomunsan trail entrance at six p.m., Grandma Maehwa stands with an empty leash wound around one hand."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "emptyleash"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("nurungjileash", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("빈 목줄", "The Empty Leash"));
      if (good) K.life?.add?.("social", 8);
      K.emit("emptyLeash", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🦴", color: "#fcd34d", t: L("빈 목줄", "The Empty Leash"), m: L(`${S.step + 1}/${N}장, 중구 보문산 산책로 입구`, `Chapter ${S.step + 1}/${N}, The Bomunsan walking trail entrance in Jung-gu`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "emptyleash"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦴 빈 목줄", "🦴 The Empty Leash"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("보문산 산책로 세 번째 벤치 등받이에 작은 동판. '누룽지가 매일 냄새 맡던 자리. 지금은 설탕이 맡는다.'", "On the backrest of the third bench on the Bomunsan trail, a small brass plate: \"The spot Nurungji sniffed every day. Now Seoltang sniffs it.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to southern Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orem:" + S.step + a) - mix("orem:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "emptyleash-done";
            p.append(el("p", null, res.gift ? L("매화 할머니가 빨간 목줄을 건넨다. \"설탕은 파란 거 하니까. 이건 누룽지 같이 걸어 준 사람이 갖는 게 맞아요.\"", "Grandma Maehwa hands over the red leash. \"Seoltang wears the blue one. This belongs with the person who walked alongside Nurungji.\"") : L("매화 할머니가 휴대폰 속 사진 한 장을 보여 준다. 세 번째 벤치 밑에 코를 박은 하얀 개. \"설탕도 여기를 좋아해요.\"", "Grandma Maehwa shows you a photo on the phone: a white dog with its nose under the third bench. \"Seoltang likes this spot too.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.emptyLeash = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
