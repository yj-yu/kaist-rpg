/* campus-longrope.js: 🤾 5학년 2반 긴 줄넘기. 노은 초등학교 5학년 2반이 구 대회 '단체 긴 줄넘기'에 나가는데, 늘 첫 번에 걸리는 로하 때문에 반이 갈라지자, 반장 도담, 담임 다빈 선생님, 경로당의 왕년 줄넘기 선수 봉자 할머니(모두 지어낸 인물)와 함께 서른 명이 한 줄로 뛰기까지 돕는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 걸리는 아이, 2장 박자, 3장 줄 돌리는 사람, 4장 깁스, 5장 대회. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 rope_handle(긴 줄 손잡이, 버프).
   이벤트 longRope {step, good, done, warm}
   API: KRPG.longRope = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.longrope.v1"  끄기 ?longrope=0, 시험 ?longropeany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]longrope=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.longrope.v1", ANY = /[?&]longropeany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은 초등학교 운동장, 방과 후. 5학년 2반 서른 명이 긴 줄 앞에 한 줄로 섰다. 구 대회까지 한 달. 줄이 돌고, 다섯째 로하가 들어가다 발이 걸린다. 처음부터 다시. 세 번째 또 로하. 뒤에서 누가 중얼거린다. \"로하 빼고 하면 안 돼요?\" 반장 도담이 입술을 깨문다.", "The Noeun Elementary schoolyard after school. All thirty kids of Class 5-2 line up before a long rope. A month until the district contest. The rope turns, and fifth in line, Roha trips going in. Start over. Third try, Roha again. Someone mutters from the back, \"Can't we just do it without Roha?\" Class president Dodam bites their lip."],
      [[["로하에게 따로 어디서 걸리는지 물어보고, 줄 옆에서 같이 들어가는 순간을 본다", "Ask Roha privately where it goes wrong, and watch the entry moment together from beside the rope"], 1, ["로하가 작게 말한다. \"줄이 땅에 닿는 소리가 안 들려요. 다들 시끄러워서.\" 줄 옆에 쪼그려 앉아 같이 본다. 줄이 바닥을 치는 '탁' 바로 뒤가 들어갈 때다. 로하가 고개를 끄덕인다. \"탁, 하고 바로.\"", "Roha says quietly, \"I can't hear the rope hit the ground. Everyone's too loud.\" You crouch by the rope and watch together. Right after the rope slaps the ground, that's the moment to go in. Roha nods. \"Slap, then go.\""]],
       [["도담과 '한 명도 안 빼고 서른 명'을 반 목표로 칠판에 적자고 한다", "With Dodam, write \"All thirty, nobody left out\" on the board as the class goal"], 1, ["다빈 선생님이 칠판 한가운데 크게 쓴다. '5-2 긴 줄넘기: 서른 명.' 아까 중얼거리던 아이가 고개를 숙인다. 로하가 칠판을 오래 본다. 도담이 말한다. \"서른 명 아니면 안 나가.\"", "Teacher Dabin writes it big in the middle of the board: \"5-2 Long Rope: Thirty.\" The kid who muttered earlier looks down. Roha stares at the board a long time. Dodam says, \"Thirty or we don't enter.\""]],
       [["대회에선 잘하는 스물다섯만 뛰자고 한다", "Suggest only the best twenty-five jump at the contest"], 0, ["몇 명이 박수를 친다. 로하가 줄에서 빠져 벤치에 앉는다. 도담이 줄을 놓는다. 그날 연습은 아무도 끝까지 뛰지 못한다.", "A few kids clap. Roha steps out of line and sits on the bench. Dodam drops the rope. That day, nobody makes it all the way through."]]]],
    [["두 주째. 서른 명이 들어가긴 하는데, 열다섯 명쯤에서 박자가 엉킨다. 다들 자기 속도로 뛴다. 운동장 끝 벤치에서 보던 할머니 하나가 지팡이를 짚고 다가온다. 경로당 봉자 할머니다. \"내가 육십 년 전에 이 동네 줄넘기 대장이었어.\"", "Week two. All thirty get in, but around fifteen the rhythm tangles. Everyone jumps at their own pace. A grandma watching from the bench at the end of the yard comes over on a cane. Grandma Bongja from the seniors' center. \"Sixty years ago, I was this neighborhood's jump rope captain.\""],
      [[["봉자 할머니께 박자 세는 법을 배워 서른 명이 한 목소리로 '하나, 둘'을 외치게 한다", "Learn Grandma Bongja's way of counting, and have all thirty call \"one, two\" in one voice"], 1, ["할머니가 지팡이로 땅을 친다. \"탁, 하나. 탁, 둘. 입으로 세면 발이 따라와.\" 서른 명이 같이 센다. 운동장이 쩌렁쩌렁 울린다. 스물둘까지 간다. 할머니가 웃는다. \"육십 년 전 우리보다 낫네.\"", "Grandma taps the ground with the cane. \"Slap, one. Slap, two. Count with your mouth and your feet will follow.\" All thirty count together. The schoolyard rings. They get to twenty-two. Grandma laughs. \"Better than us sixty years ago.\""]],
       [["키 순서 대신 뛰는 박자가 비슷한 아이끼리 붙여 줄 순서를 다시 짠다", "Instead of ordering by height, regroup the line so kids with similar rhythm stand together"], 1, ["열 번씩 혼자 뛰게 하고 시간을 잰다. 빠른 아이, 느긋한 아이. 도담이 표를 그려 순서를 다시 짠다. 로하는 박자가 비슷한 셋 사이로 들어간다. 그날 처음 스물다섯을 넘긴다.", "Each kid jumps ten times alone while you time it. Fast ones, steady ones. Dodam draws a chart and redoes the order. Roha slots in among three with a similar rhythm. That day, they pass twenty-five for the first time."]],
       [["할머니 때랑 지금은 다르다고 정중히 돌려보낸다", "Politely send Grandma Bongja away, saying things are different now"], 0, ["할머니가 지팡이를 짚고 벤치로 돌아간다. 아이들은 각자 박자로 뛰고, 열다섯에서 또 엉킨다.", "Grandma walks back to the bench on the cane. The kids jump at their own rhythms and tangle at fifteen again."]]]],
    [["대회 열흘 전. 줄 돌리는 두 사람이 문제다. 다빈 선생님과 체육부 아이가 돌리는데, 둘의 속도가 자꾸 달라져 줄이 출렁인다. 선생님이 팔을 주무른다. \"서른 명을 몇 분씩 돌리니까 팔이 떨려.\"", "Ten days to the contest. The problem now is the two turners. Teacher Dabin and a kid from the sports club turn the rope, but their speeds keep drifting and the rope wobbles. The teacher rubs an arm. \"Turning for thirty kids, minutes at a time. My arms are shaking.\""],
      [[["돌리는 두 사람이 서로 눈을 보며 '탁'에 맞춰 같이 세게 하고, 쉬는 시간마다 둘을 바꾼다", "Have the two turners lock eyes and count together on each slap, and swap turners at every break"], 1, ["선생님과 체육부 아이가 마주 보고 센다. \"탁, 하나.\" 줄이 둥글게 돈다. 쉬는 시간마다 도담과 다른 아이가 바꿔 돌린다. 팔이 덜 떨린다. 줄이 출렁이지 않자 스물여덟까지 간다.", "The teacher and the sports club kid face each other and count. \"Slap, one.\" The rope spins in a clean arc. At each break, Dodam and another kid take a turn. Less arm shake. With the rope steady, they reach twenty-eight."]],
       ["friend", 1, ["친구가 학교 체육 동아리 둘을 데려와 줄 돌리기 시범을 보인다. 대학생들이 손목만 쓰고 팔은 고정하는 법을 알려 준다. 다빈 선생님이 따라 하더니 웃는다. \"팔이 안 아파요.\" 아이들 넷이 돌리기 연습을 배워 교대 조가 생긴다.", "Your friend brings two people from the campus sports club to demonstrate turning. The students show how to use only the wrists and keep the arms still. Teacher Dabin tries it and laughs. \"My arms don't hurt.\" Four kids learn to turn, and now there's a relief crew."]],
       [["더 빨리 돌리면 다들 집중할 거라고 한다", "Say turning faster will make everyone focus"], 0, ["줄이 빨라지자 앞쪽 다섯이 연달아 걸린다. 로하는 들어가지도 못한다. 선생님 팔이 더 떨린다.", "The rope speeds up and the first five trip one after another. Roha can't even get in. The teacher's arms shake worse."]]]],
    [["대회 닷새 전. 도담이 팔에 깁스를 하고 나타났다. 계단에서 넘어졌다. \"다리는 괜찮아요. 근데 팔에 깁스하고 뛰면 안 된대요.\" 서른 명에서 하나가 빈다. 아이들이 도담을 본다. 도담이 웃으려다 운다.", "Five days to the contest. Dodam shows up with an arm in a cast. Fell on the stairs. \"My legs are fine. But they say I can't jump with a cast.\" One short of thirty. The kids look at Dodam. Dodam tries to smile, then cries."],
      [[["도담이 줄 옆에서 박자를 외치는 '구령 담당'이 되어 서른 명에 들어가게 한다", "Make Dodam the \"count caller\" beside the rope, so Dodam is still one of the thirty"], 1, ["다빈 선생님이 대회 규칙을 확인한다. '구령 한 명 허용.' 도담이 줄 옆에 서서 외친다. \"탁, 하나!\" 스물아홉이 뛴다. 로하가 들어가며 도담 목소리에 맞춘다. 연습 처음으로 끝까지 아무도 안 걸린다.", "Teacher Dabin checks the rules: \"One caller allowed.\" Dodam stands beside the rope and shouts, \"Slap, one!\" Twenty-nine jump. Roha enters on Dodam's voice. For the first time in practice, nobody trips all the way through."]],
       [["반 아이들이 도담 깁스에 응원 글을 쓰고, 도담 자리를 비워 둔 채 '서른' 구호를 바꾸지 않는다", "Have the class write cheers on Dodam's cast, and keep the \"thirty\" chant with Dodam's spot left open"], 1, ["깁스에 스물아홉 개 글씨. 로하가 맨 아래 작게 쓴다. '탁, 하고 바로. 반장 덕분에.' 줄 서는 자리 한 칸이 비어 있다. 구호는 그대로다. \"5학년 2반, 서른!\" 도담이 소매로 눈을 닦는다.", "Twenty-nine messages on the cast. At the bottom, Roha writes small: \"Slap, then go. Thanks to our president.\" One spot in the line stays empty. The chant stays the same: \"Class 5-2, thirty!\" Dodam wipes their eyes with a sleeve."]],
       [["다른 반 아이를 빌려 오자고 한다", "Suggest borrowing a kid from another class"], 0, ["낯선 아이가 줄에 선다. 박자가 다시 엉킨다. 도담이 운동장 구석에서 혼자 깁스를 만지작거린다.", "A kid from another class joins the line. The rhythm tangles again. Dodam sits alone in a corner of the yard, fiddling with the cast."]]]],
    [["구 대회 날, 노은 체육관. 5학년 2반 차례. 관중석에 봉자 할머니가 지팡이를 들고 앉아 있다. 다빈 선생님이 줄을 잡는다. 로하가 다섯째 자리에서 숨을 고른다. 심판이 호루라기를 문다.", "District contest day, the Noeun gym. Class 5-2's turn. Grandma Bongja sits in the stands, cane in hand. Teacher Dabin grips the rope. Fifth in line, Roha takes a breath. The referee raises the whistle."],
      [[["관중석에서 봉자 할머니와 같이 반 아이들 박자에 맞춰 '탁, 하나'를 외친다", "From the stands, call \"slap, one\" along with Grandma Bongja in time with the class"], 1, ["체육관 한쪽에서 할머니와 당신 목소리가 도담 구령에 겹친다. 로하가 '탁' 뒤에 바로 들어간다. 서른 번째 칸까지 줄이 끊기지 않는다. 기록 마흔두 번. 우승은 아니지만 반 최고 기록. 아이들이 로하를 들어 올린다.", "From one side of the gym, your voice and Grandma's join Dodam's call. Roha goes in right after the slap. The rope never breaks through all thirty. Forty-two jumps. Not first place, but the class record. The kids lift Roha into the air."]],
       [["대회가 끝나면 반 아이들과 봉자 할머니를 경로당 마당에 초대해 '할머니 대 5학년 2반' 한 판을 하자고 한다", "After the contest, invite the class and Grandma Bongja to the seniors' center yard for a \"Grandma vs. Class 5-2\" round"], 1, ["대회 다음 날 경로당 마당. 봉자 할머니가 지팡이를 내려놓고 줄 앞에 선다. 아이들이 숨을 죽인다. 할머니가 '탁' 뒤에 정확히 들어가 세 번 뛰고 나온다. 운동장보다 큰 함성. 로하가 할머니 손을 잡는다. \"할머니도 탁, 하고 바로네요.\"", "The day after the contest, the seniors' center yard. Grandma Bongja sets down the cane and steps up to the rope. The kids hold their breath. Grandma goes in right on the slap, jumps three times, and steps out. A cheer louder than the gym. Roha takes Grandma's hand. \"You do slap-then-go too!\""]],
       [["기록이 아쉬우니 결과만 확인하고 간다", "The score's a bit disappointing, so just check the result and leave"], 0, ["게시판에 '5학년 2반, 4위'가 붙는다. 체육관 밖으로 나오는데 안에서 아이들 함성이 들린다. 무엇 때문인지는 모른다.", "\"Class 5-2, 4th place\" goes up on the board. As you leave the gym, a cheer from the kids sounds behind you. You don't know what for."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.rope_handle) K.bag.ITEMS.rope_handle = { ic: "🤾", n: ["긴 줄 손잡이", "A long rope handle"], price: 0, buff: 10, d: ["노은 초등학교 5학년 2반이 대회 뒤 선물한 긴 줄넘기 손잡이. \"탁, 하고 바로\"라고 쓰여 있다. 들고 있으면 10분 동안 XP +10%.", "A long-rope handle Class 5-2 at Noeun Elementary gave you after the contest, inscribed \"Slap, then go.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("lon:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("longrope:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🤾 노은 초등학교 운동장에서 긴 줄이 돌다 또 멈춘다.", "🤾 At Noeun Elementary, a long rope stops turning again."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "longrope"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("rope_handle", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("5학년 2반 긴 줄넘기", "Class 5-2 long rope"));
      if (good) K.life?.add?.("social", 8);
      K.emit("longRope", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🤾", color: "#bef264", t: L("5학년 2반 긴 줄넘기", "Class 5-2 long rope"), m: L(`${S.step + 1}/${N}장, 노은 초등학교 운동장`, `Chapter ${S.step + 1}/${N}, Noeun Elementary schoolyard`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "longrope"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🤾 5학년 2반 긴 줄넘기", "🤾 Class 5-2 long rope"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은 초등학교 운동장에서 \"탁, 하나!\" 구령이 들린다. 긴 줄이 끊기지 않고 돈다.", "\"Slap, one!\" rings across the Noeun Elementary schoolyard. The long rope turns without a break."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orlo:" + S.step + a) - mix("orlo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "longrope-done";
            p.append(el("p", null, res.gift ? L("로하가 긴 줄 손잡이 하나를 내민다. \"반 애들이 같이 골랐어요. 탁, 하고 바로!\"", "Roha holds out a long-rope handle. \"The class picked it together. Slap, then go!\"") : L("도담이 깁스한 팔을 흔든다. \"내년엔 저도 뛰어요!\"", "Dodam waves the arm in the cast. \"Next year I'm jumping too!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.longRope = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
