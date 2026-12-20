/* campus-nightcare.js: 🍳 밤 열 시의 돌봄방. 관평 공단 교대 근무 부모를 기다리며 밤마다 놀이터 그네에 혼자 앉아 있는 여덟 살 해든이(지어낸 인물)와, 아파트 경로당에 어르신과 대학생이 함께하는 저녁 돌봄방을 여는 시내 이야기 다섯 장.
   - 버스로 관평 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 밤 아홉 시 그네, 2장 같은 처지 아이들, 3장 경로당 어르신들, 4장 집에 데려다주기, 5장 밤참. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 care_star(해든이가 접어 준 종이별, 버프).
   이벤트 nightCare {step, good, done, warm}
   API: KRPG.nightCare = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.nightcare.v1"  끄기 ?nightcare=0, 시험 ?nightcareany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]nightcare=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.nightcare.v1", ANY = /[?&]nightcareany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["밤 아홉 시, 관평 아파트 놀이터. 여덟 살쯤 된 아이가 그네에 혼자 앉아 휴대폰 시계만 본다. 해든이다. \"엄마 공장 교대 열 시에 끝나요. 집에 혼자 있으면 무서워서 여기 있어요.\"", "Nine p.m., a Gwanpyeong apartment playground. A kid of about eight sits alone on a swing, watching the phone clock. This is Haedeun. \"Mom's factory shift ends at ten. Home alone is scary, so I wait here.\""],
      [[["편의점 앞 벤치로 자리를 옮겨 같이 기다리며 저녁은 먹었는지 묻는다", "Move to the bench outside the convenience store, wait together, and ask whether they've eaten"], 1, ["\"삼각김밥 먹었어요. 맨날 참치마요.\" 해든이가 웃는다. 벤치에서 학교 이야기, 공룡 이야기를 하다 보니 열 시 이십 분, 작업복 입은 엄마가 뛰어온다. \"고맙습니다, 정말.\"", "\"I had a rice ball. Tuna mayo, every time.\" Haedeun grins. Chatting about school and dinosaurs, it's suddenly 10:20, and a parent in work clothes comes running. \"Thank you, really.\""]],
       [["경비원님께 해든이를 아는지 여쭙고 같이 지켜봐 달라고 부탁한다", "Ask the security guard if they know Haedeun and to keep an eye out together"], 1, ["경비원님이 고개를 끄덕인다. \"매일 저래요. 걱정은 되는데 내가 초소를 못 비워서.\" 초소 창문을 열어 두고 의자 하나를 내놓는다. \"여기 앉아 있어. 내 옆이면 안 무서워.\"", "The guard nods. \"Every night. I worry, but I can't leave the booth.\" They open the booth window and set out a chair. \"Sit here. Next to me, nothing to be scared of.\""]],
       [["늦었으니 집에 들어가 있으라고 한다", "Tell them it's late and they should go inside"], 0, ["해든이가 그네에서 내려 천천히 걸어간다. 3층 창문에 불이 켜진다. 텔레비전 소리가 크게 들린다.", "Haedeun hops off the swing and walks slowly away. A third-floor light comes on. The TV gets loud."]]]],
    [["해든이 엄마가 단체방을 보여 준다. 공단 교대 근무 부모 모임. \"우리 단지에만 저녁에 혼자 있는 초등학생이 아홉이에요. 학원은 아홉 시면 끝나고.\"", "Haedeun's mom shows you a group chat: parents who work factory shifts. \"In our complex alone, nine elementary kids are home alone in the evening. Cram schools end at nine.\""],
      [[["저녁 시간에 비는 아파트 경로당을 돌봄방으로 쓸 수 있는지 알아본다", "Find out whether the apartment seniors' room, empty in the evenings, could be used for childcare"], 1, ["관리소장님이 장부를 펼친다. \"경로당은 여섯 시면 다들 가세요. 노인회장님이 허락하면 되겠네.\" 저녁 여섯 시부터 열한 시까지 빈 방 하나가 생긴다.", "The building manager opens the ledger. \"The seniors all leave by six. If the seniors' association head agrees, it's fine.\" An empty room, six to eleven p.m., opens up."]],
       ["friend", 1, ["친구가 학교 교육 봉사 동아리를 데려온다. \"요일별로 둘씩 돌아가며 숙제 봐 줄게요. 공단 버스 타면 이십 분이에요.\" 시간표에 대학생 이름 열넷이 채워진다.", "Your friend brings the campus tutoring club. \"Two of us each night, taking turns on homework. It's twenty minutes on the industrial-park bus.\" Fourteen student names fill the schedule."]],
       [["밤늦게까지 하는 학원을 하나 더 보내라고 한다", "Suggest signing them up for another late-night cram school"], 0, ["해든이 엄마가 쓴웃음을 짓는다. \"학원비 벌려고 교대 서는 건데요.\"", "Haedeun's mom gives a bitter smile. \"I work these shifts to pay for the cram school.\""]]]],
    [["노인회장님이 팔짱을 낀다. \"애들 아홉이 밤에 뛰어다니면 경로당 다 망가져. 우리 바둑판도 있는데.\" 다른 어르신 몇이 고개를 끄덕인다.", "The seniors' association head crosses their arms. \"Nine kids running around at night will wreck the place. Our go boards are in there.\" A few other elders nod."],
      [[["어르신들께 저녁밥을 같이 지어 주십사 부탁드린다", "Ask the elders if they'd cook dinner with the kids"], 1, ["노인회장님이 멈칫한다. \"밥?\" 한 할머니가 먼저 나선다. \"우리 손주들은 서울 살아서 밥해 줄 애가 없어.\" 다음 주 경로당 부엌에서 된장국 냄새가 난다. 해든이가 숟가락을 놓으며 외친다. \"삼각김밥보다 맛있어!\"", "The association head pauses. \"Cook?\" One grandma steps up first. \"My grandkids live in Seoul. I've got no one to cook for.\" The next week, the seniors' kitchen smells of doenjang soup. Haedeun sets down the spoon and shouts, \"Better than rice balls!\""]],
       [["여덟 시 이후엔 책 읽고 바둑 배우는 조용한 시간으로 정하자고 한다", "Propose that after eight it's quiet time: reading and learning go"], 1, ["노인회장님이 바둑판을 꺼낸다. \"그럼 내가 가르치지.\" 여덟 시가 되자 아이 아홉이 바둑판 셋에 붙어 앉는다. 조용하다. 노인회장님 목소리만 들린다. \"거기 두면 잡혀.\"", "The association head brings out a go board. \"Then I'll teach.\" At eight, nine kids crowd around three boards. Silence, except for the head's voice: \"Put it there and you'll get captured.\""]],
       [["관리사무소 권한으로 그냥 쓰자고 한다", "Just use the room on the management office's authority"], 0, ["노인회장님이 경로당 열쇠를 돌려받는다. \"우리한테 묻지도 않고.\" 돌봄방 이야기가 한 달 미뤄진다.", "The association head takes the key back. \"Without even asking us.\" The childcare idea gets pushed back a month."]]]],
    [["돌봄방이 열렸다. 그런데 부모들 퇴근이 열 시에서 열한 시 사이로 들쑥날쑥하다. 아이들을 어떻게 집까지 보내야 할지 정해야 한다.", "The room is open. But parents finish anywhere between ten and eleven. Someone has to work out how the kids get home."],
      [[["공장 교대표를 모아 경비원님과 '귀가 동행표'를 짠다", "Gather the shift schedules and draw up a 'walk-home rota' with the security guards"], 1, ["표에 아이 아홉, 동, 호수, 데려갈 시간. 경비원님이 손전등을 들고 웃는다. \"순찰 도는 김에 같이 가면 돼.\" 첫날 밤, 아홉 명이 다 현관까지 들어간다.", "The rota lists nine kids, buildings, units, pickup times. The guard holds up a flashlight and grins. \"I'll walk them on my rounds.\" First night, all nine make it to their doors."]],
       [["부모가 직접 데리러 오면 이름을 적는 인수 공책을 둔다", "Keep a pickup notebook where parents sign when they collect their kids"], 1, ["공책 첫 장에 해든이 엄마 글씨. \"22시 17분, 해든 데려감. 된장국 너무 고맙습니다.\" 공책 뒷장이 금방 고맙다는 말로 찬다.", "The first page, in Haedeun's mom's handwriting: \"10:17 p.m., picked up Haedeun. Thank you so much for the soup.\" The back pages fill fast with thank-yous."]],
       [["다 큰 애들이니 알아서 가게 한다", "They're big kids; let them find their own way home"], 0, ["밤 열 시 반, 한 아이가 다른 동 현관 앞에서 울고 있다. 비밀번호를 잊었다. 경비원님이 뛰어간다.", "At 10:30, a kid is crying outside the wrong building's door, the passcode forgotten. The guard runs over."]]]],
    [["한 달째 되는 밤. 공장 교대가 끝난 부모들이 열한 시에 경로당으로 몰려온다. 손에 치킨 봉지와 떡볶이가 들려 있다. \"오늘은 우리가 밤참 쏠게요.\"", "One month in. At eleven, parents off their shifts crowd into the seniors' room, carrying bags of chicken and tteokbokki. \"Tonight, the late-night snack is on us.\""],
      [[["아이들이 어르신마다 그린 그림을 드리는 자리를 만든다", "Set up a moment for the kids to give each elder a drawing they made"], 1, ["해든이가 노인회장님께 그림을 내민다. 바둑판 앞에 둘이 앉아 있는 그림. 제목은 \"우리 바둑 선생님\". 노인회장님이 그림을 한참 보다 경로당 벽 한가운데 붙인다.", "Haedeun hands the association head a drawing: the two of them at a go board, titled \"Our Go Teacher.\" The head looks at it a long time, then pins it in the middle of the seniors' room wall."]],
       [["부모들과 함께 공단 회사들에 돌봄방 지원을 정식으로 요청하는 편지를 쓴다", "Write a letter with the parents formally asking the industrial-park companies to support the room"], 1, ["회사 셋이 답장한다. 간식비와 보험료를 대겠다고. 한 공장장이 직접 찾아와 말한다. \"교대 서는 직원 마음이 편해야 불량이 줄어요.\"", "Three companies write back offering snacks and insurance. One plant manager drops by in person. \"When shift workers aren't worried, we get fewer defects.\""]],
       [["밤참은 사양하고 먼저 기숙사로 돌아간다", "Decline the snack and head back to the dorm"], 0, ["버스 창밖으로 경로당 불빛이 보인다. 웃음소리는 들리지 않는다.", "Through the bus window you can see the seniors' room lights. You can't hear the laughter."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.care_star) K.bag.ITEMS.care_star = { ic: "🍳", n: ["해든이의 종이별", "Haedeun's paper star"], price: 0, buff: 10, d: ["관평 저녁 돌봄방에서 해든이가 접어 준 종이별. 들고 있으면 10분 동안 XP +10%.", "A paper star Haedeun folded for you at the Gwanpyeong evening care room. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("nig:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("nightcare:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍳 밤 아홉 시, 관평 아파트 놀이터 그네에 아이 하나가 혼자 앉아 휴대폰 시계를 보고 있다.", "🍳 Nine p.m. at a Gwanpyeong playground: a kid sits alone on a swing, watching the phone clock."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "nightcare"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("care_star", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("밤 열 시의 돌봄방", "The ten o'clock care room"));
      if (good) K.life?.add?.("social", 8);
      K.emit("nightCare", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍳", color: "#fde68a", t: L("밤 열 시의 돌봄방", "The ten o'clock care room"), m: L(`${S.step + 1}/${N}장, 관평 아파트 경로당`, `Chapter ${S.step + 1}/${N}, Gwanpyeong apartment seniors' room`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "nightcare"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍳 밤 열 시의 돌봄방", "🍳 The ten o'clock care room"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관평 아파트 경로당 벽 한가운데 \"우리 바둑 선생님\" 그림이 붙어 있다. 저녁 여섯 시면 부엌에서 된장국 냄새가 난다.", "In the middle of the Gwanpyeong seniors' room wall hangs a drawing called \"Our Go Teacher.\" At six every evening, the kitchen smells of doenjang soup."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orni:" + S.step + a) - mix("orni:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "nightcare-done";
            p.append(el("p", null, res.gift ? L("해든이가 색종이로 접은 별을 손에 쥐여 준다. \"밤에 무서우면 이거 봐요. 저는 이제 안 무서워요.\"", "Haedeun presses a folded paper star into your hand. \"Look at this if night gets scary. I'm not scared anymore.\"") : L("해든이가 경로당 창문에서 손을 흔든다. 뒤에서 노인회장님이 바둑알을 놓는다.", "Haedeun waves from the seniors' room window. Behind them, the association head sets down a go stone.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.nightCare = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
