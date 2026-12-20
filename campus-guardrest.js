/* campus-guardrest.js: 📺 계단 밑 의자 하나. 월평동 아파트 경비원 만석(지어낸 인물)이 쉬는 곳이 지하 계단 밑 의자 하나뿐인 걸 알게 된 뒤, 입주자 대표 세린과 주민들이 관리동 빈 창고를 휴게실로 바꾸는 시내 이야기 다섯 장.
   - 버스로 월평, 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 계단 밑, 2장 재 본 온도, 3장 관리비, 4장 택배 더미, 5장 휴게실 여는 날. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 rest_sign(휴게 중 팻말, 버프).
   이벤트 guardRest {step, good, done, warm}
   API: KRPG.guardRest = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.guardrest.v1"  끄기 ?guardrest=0, 시험 ?guardrestany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]guardrest=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.guardrest.v1", ANY = /[?&]guardrestany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["한여름 오후, 월평동 아파트 지하 주차장 계단. 계단 밑 어둑한 구석에 접이식 의자 하나. 예순넷 경비원 만석이 수건으로 목을 닦으며 도시락을 연다. 선풍기도 창문도 없다. \"여기가 제일 덜 더워. 경비실은 택배 상자로 꽉 찼거든.\"", "A midsummer afternoon, the stairwell of a Wolpyeong apartment's underground garage. In a dim corner under the stairs, one folding chair. Sixty-four-year-old security guard Manseok wipes their neck with a towel and opens a lunchbox. No fan, no window. \"This is the coolest spot. The guard booth is packed with delivery boxes.\""],
      [[["편의점에서 얼음물 두 병을 사 와 같이 앉아 이야기를 듣는다", "Grab two bottles of ice water from the convenience store and sit down to listen"], 1, ["만석이 얼음물을 목에 댄다. \"아, 살겠다.\" 스물네 시간 맞교대, 밤에는 의자에서 졸고, 낮에는 여기서 밥을 먹는다. \"불평하려는 건 아니야. 다들 이렇게 해.\" 물병에 물방울이 맺힌다.", "Manseok presses the cold bottle to their neck. \"Ah, that's better.\" Twenty-four-hour shifts, dozing in a chair at night, eating lunch here by day. \"I'm not complaining. Everyone does it this way.\" Droplets bead on the bottle."]],
       [["경비실이 왜 택배로 꽉 찼는지 함께 가 본다", "Go with Manseok to see why the guard booth is full of packages"], 1, ["경비실 문을 열자 상자가 천장까지 쌓였다. 의자 놓을 자리도 없다. \"하루 이백 개. 다 이름 찾아 주고 나면 밤이야.\" 만석이 웃는다. \"택배 기사님들도 고생이지 뭐.\"", "The booth door opens onto boxes stacked to the ceiling, with no room for a chair. \"Two hundred a day. By the time I've sorted all the names, it's night.\" Manseok laughs. \"The delivery drivers have it rough too.\""]],
       [["경비실에 에어컨이 있지 않냐고 묻는다", "Ask whether the guard booth has air conditioning"], 0, ["만석이 어깨를 으쓱한다. \"있지. 상자들이 쐬고 있어.\" 도시락 뚜껑을 닫는다.", "Manseok shrugs. \"Sure. The boxes are enjoying it.\" They close the lunchbox."]]]],
    [["입주자 대표 세린이 이야기를 듣고 고개를 끄덕인다. \"다음 달 입주자 회의에 휴게실 안건을 올릴게요. 근데 말로만 하면 안 통해요. 근거가 있어야 해요.\"", "Serin, the residents' representative, hears it out and nods. \"I'll put a rest-room item on next month's residents' meeting agenda. But words alone won't do it. We need evidence.\""],
      [[["일주일 동안 계단 밑 온도와 만석이 쉰 시간을 재서 표로 만든다", "Measure the temperature under the stairs and Manseok's actual rest time for a week, and make a chart"], 1, ["온도계는 매일 오후 서른넷, 서른다섯. 만석이 제대로 쉰 시간은 하루 사십 분. 세린이 표를 넘겨보다 멈춘다. \"이 숫자 보면 아무도 반대 못 하겠다.\"", "The thermometer reads thirty-four, thirty-five every afternoon. Manseok's real rest: forty minutes a day. Serin flips through the chart and stops. \"Nobody can argue with these numbers.\""]],
       ["friend", 1, ["친구가 학교 건축 동아리를 데려온다. 대학생들이 단지 도면을 펼치고 빈 공간을 찾는다. \"관리동 2층 창고, 창문 있고 열 평이에요. 안 쓰는 의자만 쌓여 있어요.\" 세린이 도면에 동그라미를 친다.", "Your friend brings the campus architecture club. The students spread out the complex blueprints and look for empty space. \"Second-floor storeroom in the management building. Has a window, about thirty square meters. Just unused chairs piled up.\" Serin circles it on the plan."]],
       [["계단 밑 사진을 단지 단체방에 올려 주민들을 부끄럽게 하자고 한다", "Suggest posting the photo of the stairwell in the residents' group chat to shame everyone"], 0, ["사진이 퍼지자 만석이 관리소장에게 불려 간다. \"왜 일을 이렇게 크게 만들어요.\" 만석이 한동안 말을 아낀다.", "Once the photo spreads, Manseok gets called in by the building manager. \"Why make such a fuss?\" For a while, Manseok keeps quiet."]]]],
    [["입주자 회의. 한 주민이 손을 든다. \"휴게실 만들면 관리비 오르잖아요. 요즘 다들 빠듯한데.\" 몇이 고개를 끄덕인다. 세린이 숨을 고른다.", "The residents' meeting. One resident raises a hand. \"A rest room means higher maintenance fees. Everyone's stretched these days.\" A few nod. Serin takes a breath."],
      [[["에어컨, 소파, 작은 냉장고 값을 세대 수로 나눈 계산표를 보여 준다", "Show a breakdown of the AC, sofa, and mini-fridge cost divided by the number of households"], 1, ["화면에 숫자 하나. '세대당 한 달 칠십 원.' 회의실이 조용해진다. 아까 손 든 주민이 웃는다. \"껌 한 통도 안 되네. 그럼 찬성이요.\"", "One number on the screen: 'Seventy won per household per month.' The room goes quiet. The resident who raised the objection laughs. \"Not even a pack of gum. I'm in.\""]],
       [["주민들에게 안 쓰는 가구와 가전을 기부받자고 제안한다", "Propose collecting unused furniture and appliances from residents"], 1, ["회의가 끝나기도 전에 단체방에 글이 올라온다. '이사 가면서 소파 남아요.' '작은 냉장고 하나 있어요.' '텔레비전 바꿨는데 옛날 거 드릴게요.' 세린이 웃는다. \"관리비 한 푼 안 올려도 되겠어요.\"", "Before the meeting even ends, messages appear in the group chat: 'Moving out, have a sofa.' 'Got a spare mini-fridge.' 'Just replaced my TV, you can have the old one.' Serin laughs. \"We won't need to raise fees at all.\""]],
       [["다른 단지도 다 그렇게 한다며 밀어붙이자고 한다", "Suggest pushing it through by saying other complexes all do it"], 0, ["반대하던 주민이 팔짱을 낀다. \"그럼 다른 단지로 가시든가.\" 안건이 다음 회의로 미뤄진다.", "The objecting resident folds their arms. \"Then go live in another complex.\" The item gets pushed to the next meeting."]]]],
    [["휴게실이 생겨도 만석은 들어갈 틈이 없다. 택배 기사님들이 오는 시간마다 경비실을 지켜야 하고, 주민들이 상자를 찾으러 오는 시간이 하루 종일이다.", "Even with a rest room, Manseok has no time to use it. Every time a delivery driver comes, someone has to be at the booth, and residents come to pick up boxes all day long."],
      [[["동별로 저녁 당번을 정해 자기 동 택배를 그날 안에 다 찾아가게 한다", "Set up building-by-building evening volunteers so each building's packages get picked up the same day"], 1, ["단지 단체방에 표가 올라온다. '101동 월, 102동 화...' 저녁마다 동 당번이 경비실에 와서 자기 동 상자를 나눠 들고 간다. 사흘 만에 경비실 바닥이 보인다. 만석이 바닥을 보고 감탄한다. \"이 장판 무늬가 이거였구나.\"", "A chart goes up in the group chat: 'Building 101 Monday, 102 Tuesday...' Every evening, that building's volunteer comes and carries off their building's boxes. In three days the booth floor is visible. Manseok marvels at it. \"So that's what the floor pattern looks like.\""]],
       [["관리소와 의논해 낮 한 시부터 두 시는 '휴게 중' 팻말을 걸고 진짜로 쉬게 한다", "Work with the management office so Manseok can hang a 'On break' sign from one to two p.m. and actually rest"], 1, ["관리소장이 근무표를 고친다. 한 시가 되자 경비실 창문에 팻말이 걸린다. '휴게 중, 두 시에 돌아와요.' 택배 기사님 하나가 팻말을 보고 상자를 문 앞에 가지런히 놓고 간다. 쪽지 한 장과 함께. '푹 쉬세요.'", "The manager revises the schedule. At one o'clock, a sign goes up on the booth window: 'On break, back at two.' A delivery driver reads it and stacks the boxes neatly by the door, with a note: 'Get some good rest.'"]],
       [["택배는 경비원 일이니 어쩔 수 없다고 한다", "Say handling packages is part of the guard's job, so it can't be helped"], 0, ["휴게실 열쇠는 만석 주머니에서 일주일 내내 한 번도 나오지 않는다.", "The rest-room key never leaves Manseok's pocket all week."]]]],
    [["한 달 뒤, 관리동 2층. 문 위에 '경비원 휴게실'. 기증받은 소파, 작은 냉장고, 창가에 작은 텔레비전. 에어컨이 조용히 돈다. 세린과 주민 몇이 문 앞에 모였다. 만석이 열쇠를 돌린다.", "A month later, the second floor of the management building. Over the door: 'Security Staff Rest Room.' A donated sofa, a mini-fridge, a small TV by the window. The AC hums quietly. Serin and a few residents gather at the door. Manseok turns the key."],
      [[["단지 아이들이 그린 '휴게 중' 팻말을 문에 걸게 한다", "Have the complex kids hang a hand-drawn 'On break' sign on the door"], 1, ["크레파스로 그린 팻말. 소파에 누운 경비원 그림, 그 위에 '쉿, 휴게 중.' 아이 하나가 까치발로 문고리에 건다. 만석이 팻말을 오래 들여다본다. \"이 그림, 나보다 잘생겼네.\"", "A sign drawn in crayon: a guard lying on a sofa, and above it, 'Shh, on break.' A kid stands on tiptoe to hang it on the doorknob. Manseok studies it a long time. \"This drawing's better-looking than me.\""]],
       [["만석이 첫 휴게 시간에 텔레비전을 켜고 소파에 앉는 동안 모두 조용히 문을 닫아 준다", "Let Manseok switch on the TV and sit on the sofa for the first break, and everyone quietly closes the door"], 1, ["문틈으로 텔레비전 소리가 작게 새어 나온다. 십 분 뒤, 소리가 그대로인데 코 고는 소리가 섞인다. 세린이 손가락을 입에 댄다. 주민들이 발끝으로 계단을 내려간다.", "TV sound leaks faintly through the gap in the door. Ten minutes later, the TV's still on, but now there's snoring mixed in. Serin puts a finger to their lips. The residents tiptoe down the stairs."]],
       [["문 여는 것만 보고 간다", "Watch the door open and leave"], 0, ["계단을 내려가는데 위에서 작은 박수 소리가 난다. 만석이 처음 소파에 앉았을 때 무슨 말을 했는지는 모른다.", "Going down the stairs, you hear a little applause above. You never learn what Manseok said when they first sat on the sofa."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.rest_sign) K.bag.ITEMS.rest_sign = { ic: "📺", n: ["휴게 중 팻말", "An On-break sign"], price: 0, buff: 10, d: ["월평동 아파트 아이들이 크레파스로 그린 \"쉿, 휴게 중\" 팻말 사본. 들고 있으면 10분 동안 XP +10%.", "A copy of the crayon \"Shh, on break\" sign the Wolpyeong apartment kids drew. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("gua:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("guardrest:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📺 월평동 아파트 지하 계단 밑, 접이식 의자 하나에 경비원이 앉아 도시락을 연다.", "📺 Under the basement stairs of a Wolpyeong apartment, a guard sits on a folding chair and opens a lunchbox."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "guardrest"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("rest_sign", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("계단 밑 의자 하나", "One chair under the stairs"));
      if (good) K.life?.add?.("social", 8);
      K.emit("guardRest", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📺", color: "#a7f3d0", t: L("계단 밑 의자 하나", "One chair under the stairs"), m: L(`${S.step + 1}/${N}장, 월평동 아파트 지하 계단, 관리동 2층`, `Chapter ${S.step + 1}/${N}, Wolpyeong apartment basement stairs, management building 2F`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "guardrest"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📺 계단 밑 의자 하나", "📺 One chair under the stairs"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("월평동 아파트 관리동 2층에 \"경비원 휴게실\". 문고리에 크레파스로 그린 \"쉿, 휴게 중\" 팻말이 걸려 있다. 지하 계단 밑 의자는 치워졌다.", "On the second floor of the Wolpyeong apartment management building: \"Security Staff Rest Room.\" A crayon \"Shh, on break\" sign hangs on the doorknob. The chair under the basement stairs is gone."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평, 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong or Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orgu:" + S.step + a) - mix("orgu:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "guardrest-done";
            p.append(el("p", null, res.gift ? L("만석이 팻말 사본 하나를 건넨다. \"애들이 두 장 그렸더라고. 하나는 자네 해.\"", "Manseok hands you a copy of the sign. \"The kids drew two. One's yours.\"") : L("세린이 단체방 화면을 보여 준다. \"오늘 103동 택배 당번 저예요!\"", "Serin shows you the group chat. \"I'm on package duty for Building 103 today!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.guardRest = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
