/* campus-bluelight.js: 💙 파란 불빛의 공장. 관평 공단 부품 공장에서 일하는 청각장애인 우경이 지게차 후진 경고음을 듣지 못해 아찔한 일을 겪자, 옥희 반장, 새 지게차 기사 재오(모두 지어낸 인물)와 주인공이 소리 대신 빛과 손말로 서로를 지키는 공장을 만드는 시내 이야기 다섯 장.
   - 버스로 관평, 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 삐삐 소리, 2장 바닥의 파란 점, 3장 손말 열 개, 4장 비상벨, 5장 새 동료. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 sign_card(손말 열 개 카드, 버프).
   이벤트 blueLight {step, good, done, warm}
   API: KRPG.blueLight = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.bluelight.v1"  끄기 ?bluelight=0, 시험 ?bluelightany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bluelight=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.bluelight.v1", ANY = /[?&]bluelightany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관평 공단 부품 공장, 점심시간 직전. 지게차가 삐삐 소리를 내며 후진한다. 상자를 나르던 우경은 돌아보지 않는다. 옥희 반장이 소리치며 뛰어가 우경 팔을 당긴다. 지게차가 한 뼘 앞에서 선다. 새로 온 기사 재오 얼굴이 하얗다. 우경이 휴대폰에 적는다. '못 들었어요. 미안해요.'", "A parts factory in the Gwanpyeong industrial complex, just before lunch. A forklift beeps as it backs up. Ugyeong, carrying boxes, doesn't turn around. Team leader Okhui shouts, runs over and pulls Ugyeong's arm. The forklift stops a hand's width away. Jaeo, the new driver, is pale. Ugyeong types on a phone: \"Didn't hear it. Sorry.\""],
      [[["우경에게 휴대폰 메모로, 어떤 신호면 알아챌 수 있는지 먼저 물어보자고 한다", "Suggest first asking Ugyeong, by phone memo, what kind of signal they could notice"], 1, ["우경이 빠르게 적는다. '빛이요. 바닥에 비치는 빛. 전에 다른 공장에선 지게차 앞에 파란 점이 비쳤어요. 그때는 한 번도 안 놀랐어요.' 옥희 반장이 메모를 오래 본다. \"우경 씨가 사과할 일이 아니었네.\"", "Ugyeong types fast: \"Light. Light on the floor. At my old factory, forklifts projected a blue dot in front. I was never startled there.\" Okhui stares at the memo a long time. \"Ugyeong shouldn't have been the one apologizing.\""]],
       [["재오와 같이 지게차 경고가 공장 안에서 어디까지 들리고 어디까지 보이는지 확인해 보자고 한다", "Suggest checking with Jaeo how far the forklift warning can be heard and seen inside the factory"], 1, ["재오가 지게차를 후진시키고, 주인공이 걸으며 잰다. 프레스 기계 옆에선 듣는 사람도 삐삐 소리가 안 들린다. 재오가 놀란다. \"저도 몰랐어요. 그럼 다들 위험했던 거네요.\" 옥희 반장이 공책에 적는다. '프레스 옆: 경고음 안 들림.'", "Jaeo backs up the forklift while you walk and measure. Next to the press machine, even hearing people can't hear the beep. Jaeo is shocked. \"I didn't know either. So everyone was in danger.\" Okhui writes in a notebook: \"By the press: warning inaudible.\""]],
       [["우경이 지게차 없는 사무실 일로 옮기면 안전할 거라고 한다", "Say Ugyeong would be safe moving to office work with no forklifts"], 0, ["우경이 고개를 젓고 메모를 지운다. 다음 날 우경 자리는 비어 있다. 옥희 반장이 말한다. \"사무실로 가라는 말에 그만둔대. 기술 제일 좋은 사람이었는데.\"", "Ugyeong shakes their head and deletes the memo. The next day Ugyeong's spot is empty. Okhui says, \"Told to go to the office, they quit. Our most skilled worker.\""]]]],
    [["옥희 반장이 공장장에게 갈 계획서를 쓴다. 지게차 넉 대. 바닥에 파란 점을 비추는 등은 값이 만만치 않다. 공장장이 묻는다. \"꼭 필요해요? 우경 씨 한 명 때문에?\"", "Okhui drafts a proposal for the plant manager. Four forklifts. Floor-projecting blue lights aren't cheap. The manager asks, \"Is it really necessary? Just for Ugyeong?\""],
      [[["프레스 옆에선 누구도 경고음을 못 듣는다는 측정 결과를 같이 내자고 한다", "Suggest submitting the measurement showing no one can hear the warning by the press"], 1, ["공장장이 공책을 넘긴다. '프레스 옆: 경고음 안 들림.' 다시 읽는다. \"모두 위험하다는 거네요.\" 다음 달 지게차 넉 대 앞에 파란 점이 비친다. 우경이 엄지를 들고, 재오가 따라 든다.", "The manager flips through the notebook: \"By the press: warning inaudible.\" Reads it again. \"So everyone's at risk.\" Next month, blue dots shine in front of all four forklifts. Ugyeong gives a thumbs up, and Jaeo copies it."]],
       [["등이 오기 전까지 지게차가 오갈 때 쓸 손 신호를 우경과 재오가 같이 정하게 한다", "Until the lights arrive, have Ugyeong and Jaeo agree on hand signals for when forklifts move"], 1, ["우경이 손바닥을 펴 보인다. '멈춰.' 주먹을 흔든다. '지나가.' 손가락으로 원을 그린다. '돌아서 가.' 재오가 지게차 위에서 따라 한다. 사흘 뒤엔 다른 동료들도 손을 든다. 프레스 옆에서도 다 보인다.", "Ugyeong shows an open palm: \"Stop.\" A shaking fist: \"Go ahead.\" A finger circle: \"Go around.\" Jaeo copies from the forklift seat. Three days later other coworkers raise their hands too. It's visible even by the press."]],
       [["우경만 노란 선 안쪽으로 다니게 하면 등은 필요 없다고 한다", "Say just have Ugyeong stay inside the yellow line, then no lights needed"], 0, ["우경이 노란 선 안에만 다닌다. 상자를 나르다 선을 넘으면 동료들이 소리친다. 우경은 그 소리도 못 듣는다. 점심시간에 우경이 혼자 앉는다.", "Ugyeong walks only inside the yellow line. When a box run crosses it, coworkers shout. Ugyeong can't hear that either. At lunch Ugyeong sits alone."]]]],
    [["점심시간. 우경은 늘 혼자 먹는다. 휴대폰 메모로는 농담이 늦다. 재오가 말한다. \"손말 좀 배우고 싶은데, 어디서부터 해요?\" 옥희 반장도 고개를 끄덕인다.", "Lunchtime. Ugyeong always eats alone. Jokes arrive too late by phone memo. Jaeo says, \"I want to learn some signing. Where do I start?\" Okhui nods too."],
      [[["우경이 점심시간마다 공장에서 쓸 손말 하나씩, 열 개를 가르쳐 주게 하자고 한다", "Suggest Ugyeong teach one factory sign each lunchtime, ten in all"], 1, ["첫날은 '고마워.' 둘째 날 '조심.' 다섯째 날 '밥 먹자.' 재오가 '맛있어'를 틀리게 해서 우경이 크게 웃는다. 처음 듣는 우경 웃음소리. 열흘째, 점심 탁자가 하나로 붙는다.", "Day one: \"Thank you.\" Day two: \"Careful.\" Day five: \"Let's eat.\" Jaeo gets \"Delicious\" wrong and Ugyeong laughs out loud, the first laugh anyone has heard from them. By day ten, the lunch tables are pushed together."]],
       ["friend", 1, ["친구가 학교 수어 동아리 둘을 데려온다. 둘은 우경과 함께 공장 손말 열 개를 카드로 만든다. 그림과 손 모양, 한국어와 영어. 카드가 지게차마다, 휴게실 벽에 붙는다. 우경이 카드 하나를 고친다. \"공장에선 이렇게 해요. 장갑 끼고도 보이게.\"", "Your friend brings two people from the campus sign language club. With Ugyeong they make cards for ten factory signs: pictures, hand shapes, Korean and English. Cards go up on every forklift and the break room wall. Ugyeong corrects one. \"At the factory we do it like this, so it shows even with gloves on.\""]],
       [["손말 표를 인쇄해 휴게실에 붙여 두면 알아서들 배울 거라고 한다", "Say print a sign chart for the break room and people will learn on their own"], 0, ["표가 붙는다. 아무도 따라 하지 않는다. 한 달 뒤 표 위에 다른 공지가 덮인다. 우경은 여전히 혼자 점심을 먹는다.", "The chart goes up. Nobody practices. A month later another notice covers it. Ugyeong still eats lunch alone."]]]],
    [["비상벨 훈련 날. 벨이 울리자 모두 출구로 뛴다. 우경은 프레스 뒤에서 상자를 정리하고 있다. 아무도 우경을 보지 못했다. 집합 장소에서 인원을 세다가 옥희 반장이 얼어붙는다. 한 명이 모자란다.", "Emergency bell drill day. The bell rings and everyone runs for the exits. Ugyeong is sorting boxes behind the press. Nobody noticed Ugyeong. Counting heads at the assembly point, Okhui freezes. One person is missing."],
      [[["비상벨에 맞춰 깜빡이는 등을 프레스 뒤와 휴게실에 달고, 짝꿍을 정해 서로 확인하게 하자고 한다", "Suggest flashing lights tied to the bell, behind the press and in the break room, plus a buddy system"], 1, ["다음 훈련. 벨과 함께 프레스 뒤 등이 번쩍인다. 우경이 고개를 들고, 짝꿍 재오가 손바닥을 편다. '나가자.' 둘이 같이 나온다. 옥희 반장이 인원을 센다. 모두 있다.", "Next drill. The bell rings and the light behind the press flashes. Ugyeong looks up; buddy Jaeo shows an open palm: \"Let's go.\" They come out together. Okhui counts heads. Everyone's there."]],
       [["다음 훈련 계획을 우경이 직접 다시 짜 보게 하자고 한다", "Suggest letting Ugyeong redesign the next drill plan"], 1, ["우경이 공장 지도에 빨간 점을 찍는다. '여기선 벨도 등도 안 보여요.' 점이 셋. 화장실 안, 창고 끝, 프레스 뒤. 등이 세 곳에 달린다. 공장장이 말한다. \"듣는 사람도 거기선 못 들었을 거예요.\"", "Ugyeong marks red dots on the factory map: \"Here you can't see the bell or any light.\" Three dots: inside the restroom, the end of the warehouse, behind the press. Lights go up in all three. The manager says, \"Hearing people couldn't have heard it there either.\""]],
       [["훈련 땐 우경을 미리 밖에 나가 있게 하면 된다고 한다", "Say during drills, just have Ugyeong wait outside in advance"], 0, ["훈련 기록엔 '전원 대피'가 적힌다. 진짜 비상은 훈련 날 오지 않는다. 우경이 메모를 남긴다. '저는 훈련에도 없는 사람이에요?'", "The drill log reads \"All evacuated.\" Real emergencies don't come on drill days. Ugyeong leaves a memo: \"Am I someone who doesn't even exist in drills?\""]]]],
    [["봄. 공장에 새 동료 넷이 온다. 둘은 한국어가 서툴고, 하나는 귀에 보청기를 꼈다. 첫날 오리엔테이션은 말로만 하는 설명 한 시간. 새 동료들이 서로 눈치만 본다.", "Spring. Four new coworkers arrive. Two speak little Korean, one wears a hearing aid. First-day orientation is an hour of talking. The newcomers just glance at one another."],
      [[["우경이 새 동료 오리엔테이션에서 손 신호 열 개와 파란 점을 직접 보여 주게 한다", "Have Ugyeong demonstrate the ten hand signals and the blue dots at orientation"], 1, ["우경이 앞에 선다. 말 대신 손바닥. '멈춰.' 파란 점 앞에서 발을 멈춘다. 새 동료들이 따라 한다. 한국어가 서툰 동료가 활짝 웃는다. 손 신호는 말이 필요 없다. 오리엔테이션이 이십 분 만에 끝난다.", "Ugyeong stands at the front. An open palm instead of words: \"Stop.\" Feet halt at a blue dot. The newcomers copy. The coworker with little Korean breaks into a grin: hand signals need no language. Orientation is over in twenty minutes."]],
       [["공장 안 안내판을 그림과 빛 중심으로 바꾸고, 새 동료마다 짝꿍을 붙이자고 한다", "Suggest switching factory signs to pictures and lights, and giving every newcomer a buddy"], 1, ["안내판에 글 대신 그림. 파란 점, 손바닥, 깜빡이는 등. 우경, 재오, 옥희 반장이 새 동료 하나씩 맡는다. 한 달 뒤 공장 아찔한 일 기록이 빈 칸으로 남는다. 옥희 반장이 공책을 덮는다. \"처음이네.\"", "Signs switch from words to pictures: blue dots, open palms, flashing lights. Ugyeong, Jaeo and Okhui each take a newcomer. A month later, the factory's near-miss log is blank. Okhui closes the notebook. \"First time ever.\""]],
       [["이제 다 바꿨으니 새 사람은 알아서 적응할 거라고 한다", "Say everything's changed now, so new people will adapt on their own"], 0, ["새 동료 하나가 파란 점 뜻을 모른 채 지게차 앞을 지난다. 재오가 급정거한다. 그 동료는 다음 주에 그만둔다. 손말 카드 위로 먼지가 앉는다.", "A newcomer, not knowing what the blue dot means, walks in front of a forklift. Jaeo slams the brakes. That coworker quits the next week. Dust settles on the sign cards."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.sign_card) K.bag.ITEMS.sign_card = { ic: "💙", n: ["손말 열 개 카드", "A card of ten signs"], price: 0, buff: 10, d: ["우경이 장갑 낀 손에 맞게 고친 공장 손말 열 개 카드. 고마워, 조심, 밥 먹자. 들고 있으면 10분 동안 XP +10%.", "A card of ten factory signs, adjusted by Ugyeong to read even with gloves: thank you, careful, let's eat. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("blu:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("bluelight:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("💙 관평 공단 부품 공장, 지게차 경고음에 돌아보지 않은 우경을 옥희 반장이 급히 당긴다.", "💙 At a Gwanpyeong parts factory, team leader Okhui yanks Ugyeong back from a beeping forklift they didn't hear."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "bluelight"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("sign_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("파란 불빛의 공장", "The Factory of Blue Lights"));
      if (good) K.life?.add?.("social", 8);
      K.emit("blueLight", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "💙", color: "#93c5fd", t: L("파란 불빛의 공장", "The Factory of Blue Lights"), m: L(`${S.step + 1}/${N}장, 관평 공단 부품 공장`, `Chapter ${S.step + 1}/${N}, A parts factory in the Gwanpyeong industrial complex`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bluelight"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("💙 파란 불빛의 공장", "💙 The Factory of Blue Lights"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관평 공단 공장 지게차 앞마다 바닥에 파란 점. 휴게실 벽엔 손말 열 개 카드, 프레스 뒤엔 깜빡이는 비상등.", "A blue dot on the floor in front of every forklift at the Gwanpyeong factory. Ten sign cards on the break room wall, a flashing emergency light behind the press."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평, 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong or Jeonmin and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orbl:" + S.step + a) - mix("orbl:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "bluelight-done";
            p.append(el("p", null, res.gift ? L("우경이 손말 카드를 건네고 손바닥을 펴 보인 뒤 엄지를 든다. 휴대폰 메모: '고마워. 이건 공장 밖에서도 써요.'", "Ugyeong hands you a sign card, shows an open palm, then a thumbs up. Phone memo: \"Thank you. You can use these outside the factory too.\"") : L("재오가 지게차 위에서 주먹을 흔든다. 지나가도 된다는 뜻이다.", "From the forklift, Jaeo shakes a fist. It means you can go ahead.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.blueLight = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
