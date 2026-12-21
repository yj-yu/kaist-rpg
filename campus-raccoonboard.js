/* campus-raccoonboard.js: 🦝 너구리 밤송이의 화이트보드. 보문산 아래 동물원 토종 동물사의 서른두 살 수습 사육사 윤하(모두 지어낸 인물)는 석 달 전 성인 ADHD 진단을 받았다. 먹이 시간을 놓치고 열쇠를 잃어버리지만, 한번 빠지면 밤새 너구리 먹이 퍼즐을 만든다. 선임 마 주임, 주인공과 함께 윤하가 자기에게 맞는 일하는 법을 찾는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 울타리 앞에서 기다리는 밤송이, 2장 자석 붙은 화이트보드, 3장 밤샘 먹이 퍼즐, 4장 걸리지 않은 문고리, 5장 어린이 설명회. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 puzzlebox(밤송이의 먹이 퍼즐 상자, 버프).
   이벤트 raccoonBoard {step, good, done, warm}
   API: KRPG.raccoonBoard = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.raccoonboard.v1"  끄기 ?raccoonboard=0, 시험 ?raccoonboardany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]raccoonboard=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.raccoonboard.v1", ANY = /[?&]raccoonboardany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["보문산 아래 동물원, 토종 동물사 뒤편. 아침 아홉 시 반. 너구리 밤송이가 울타리 앞에 앉아 꼬리를 말고 기다린다. 먹이 시간은 아홉 시였다. 수습 사육사 윤하가 양동이를 들고 뛰어온다. \"또 늦었어요. 고라니 우리 청소하다가 새 둥지를 봤는데, 정신 차리니까...\" 마 주임이 시계를 본다.", "The native animals house at a zoo below Bomunsan, 9:30 a.m. Bamsongi the raccoon dog sits at the fence, tail curled, waiting. Feeding was at nine. Trainee keeper Yunha runs up with a bucket. \"Late again. I was cleaning the water deer pen and saw a bird's nest, and next thing I knew...\" Supervisor Ma checks the clock."],
      [[["한 주 동안 윤하가 언제, 무엇 때문에 놓치는지 같이 적어 보자고 한다", "Suggest writing down together, for one week, when and why Yunha loses track"], 1, ["한 주 기록. 놓친 건 일곱 번. 다섯 번이 '하던 일이 끝나기 직전에 다른 게 눈에 띔'. 두 번이 '시계를 볼 이유가 없었음'. 윤하가 공책을 본다. \"제가 게으른 게 아니라, 길이 끊기는 자리가 정해져 있네요.\" 마 주임이 공책을 받아 든다.", "A week of notes. Seven misses. Five were \"something else caught my eye just before I finished.\" Two were \"no reason to look at a clock.\" Yunha studies the notebook. \"I'm not lazy. The breaks happen in the same places.\" Supervisor Ma takes the notebook."]],
       [["진단 이야기를 마 주임께 할지, 언제 할지 윤하가 정하게 하자고 한다", "Suggest letting Yunha decide whether and when to tell Supervisor Ma about the diagnosis"], 1, ["윤하가 점심시간에 마 주임 옆에 앉는다. \"석 달 전에 ADHD 진단 받았어요. 약 먹는 중이고요. 핑계 대려는 건 아니에요. 어떻게 하면 되는지 같이 찾고 싶어요.\" 마 주임이 젓가락을 내려놓는다. \"말해 줘서 다행이다. 우리 집 막내도 그래.\"", "At lunch Yunha sits beside Supervisor Ma. \"I was diagnosed with ADHD three months ago. I'm on medication. It's not an excuse. I want to figure out what works, together.\" Supervisor Ma sets down their chopsticks. \"Glad you told me. My youngest has it too.\""]],
       [["정신 바짝 차리고 시간 좀 지키라고 한다", "Tell Yunha to pull it together and keep time"], 0, ["윤하가 고개를 숙인다. \"네.\" 다음 날 윤하는 시계만 본다. 일곱 번 본다. 그 사이 고라니 우리 문을 닫는 걸 잊는다. 고라니가 통로로 나와 있다. 마 주임이 달려간다.", "Yunha bows their head. \"Okay.\" The next day Yunha watches only the clock, checking seven times, and forgets to close the water deer pen. A water deer wanders into the walkway. Supervisor Ma runs."]]]],
    [["둘째 주. 토종 동물사 일은 하루 마흔두 가지다. 먹이, 물, 청소, 체중, 문 잠금, 기록. 마 주임은 다 머릿속에 있다. 윤하는 아니다. 윤하가 수첩을 세 권째 잃어버렸다. \"적어 둔 데를 못 찾아요.\"", "Week two. The native animals house has forty-two tasks a day: feeding, water, cleaning, weighing, locking, records. Supervisor Ma keeps them all in their head. Yunha can't. Yunha has lost a third notebook. \"I can't find where I wrote things.\""],
      [[["사무실 벽에 큰 화이트보드를 걸고, 동물 사진 자석을 시간 칸에 붙였다가 끝나면 '끝' 칸으로 옮기자고 한다", "Suggest hanging a big whiteboard in the office, with animal photo magnets placed in time slots and moved to a \"done\" column when finished"], 1, ["화이트보드에 시간 칸 열둘. 밤송이 자석, 고라니 자석, 삵 자석, 수리부엉이 자석. 끝나면 오른쪽 '끝' 칸으로 탁. 오후 세 시, 왼쪽 칸이 비었다. 윤하가 손뼉을 친다. 다음 날 아침, 마 주임이 자기 몫 자석도 만들어 와 붙인다. \"이거 나도 편하다.\"", "Twelve time slots on the whiteboard: Bamsongi, water deer, leopard cat and eagle owl magnets. When done, slap to the \"done\" column. At 3 p.m. the left side is empty. Yunha claps. The next morning Supervisor Ma brings their own magnets. \"This helps me too.\""]],
       [["진동 손목시계에 알람을 걸고, 큰 일을 십오 분짜리 조각으로 나누자고 한다", "Suggest a vibrating wristwatch with alarms, and breaking big tasks into fifteen-minute pieces"], 1, ["손목이 부르르 떤다. '밤송이 먹이.' 윤하가 하던 일을 멈춘다. '우리 청소' 대신 '바닥 쓸기 15분', '물그릇 15분', '은신처 15분'. 조각마다 끝이 보인다. 그 주 금요일, 밤송이가 울타리 앞에서 기다리지 않는다. 윤하가 먼저 와 있다.", "The wrist buzzes: \"Bamsongi feeding.\" Yunha stops. Instead of \"clean the pen,\" it's \"sweep floor, 15 min,\" \"water bowls, 15 min,\" \"den, 15 min.\" Each piece has a visible end. That Friday, Bamsongi isn't waiting at the fence. Yunha is already there."]],
       [["마흔두 가지를 다 외우면 수첩이 필요 없다고 한다", "Say memorize all forty-two tasks and you won't need a notebook"], 0, ["윤하가 밤마다 외운다. 마흔두 줄. 아침이면 반이 사라진다. 사흘째 윤하가 화장실에서 운다. \"저는 원래 이런 사람인가 봐요.\"", "Yunha memorizes every night. Forty-two lines. By morning half are gone. On day three Yunha cries in the restroom. \"Maybe this is just who I am.\""]]]],
    [["셋째 주 월요일. 윤하 눈이 빨갛다. 밤을 새웠다. 사무실 탁자 위에 종이 상자 하나. 구멍 열두 개, 미로처럼 이어진 통로, 끝에 숨긴 삶은 메추리알. \"밤송이가 요즘 심심해 보여서요. 너구리는 원래 냄새로 뒤지는 동물이잖아요.\" 마 주임이 상자를 들어 본다.", "Monday of week three. Yunha's eyes are red from an all-nighter. On the office table sits a cardboard box: twelve holes, maze-like passages and a boiled quail egg hidden at the end. \"Bamsongi has looked bored lately. Raccoon dogs are natural sniffers, right?\" Supervisor Ma lifts the box."],
      [[["이 몰입을 '먹이 풍부화' 일로 윤하가 정식으로 맡게 하자고 마 주임께 제안한다", "Suggest to Supervisor Ma that Yunha officially take on \"feeding enrichment\" with this focus"], 1, ["상자를 밤송이 우리에 넣는다. 밤송이가 코를 박는다. 구멍 셋, 넷. 이십 분 만에 메추리알. 그리고 상자를 다시 뒤진다. 마 주임이 화이트보드에 새 칸을 만든다. '풍부화: 윤하.' \"다른 사람은 하루 걸려도 생각 못 하는 걸 하룻밤에 했네. 대신 밤은 새지 말고.\"", "The box goes into Bamsongi's pen. Nose in. Hole three, four. Twenty minutes to the quail egg. Then Bamsongi searches the box again. Supervisor Ma adds a new column on the whiteboard: \"Enrichment: Yunha.\" \"You did in one night what others couldn't think up in a day. Just don't skip sleep.\""]],
       ["friend", 1, ["친구가 상자 위에 작은 스톱워치를 붙여 밤송이가 먹이를 찾는 시간을 재 보자고 한다. 첫날 이십 분, 셋째 날 십이 분, 닷새째 칠 분. \"얘가 배우고 있어요.\" 윤하가 기록을 그래프로 그린다. 다음 주엔 통로를 바꾼다. 밤송이가 다시 이십 분. 윤하가 웃는다. \"이건 끝없이 할 수 있어요.\"", "Your friend tapes a small stopwatch on the box to time how long Bamsongi takes. Day one, twenty minutes. Day three, twelve. Day five, seven. \"Bamsongi is learning.\" Yunha graphs the data. Next week the passages change and Bamsongi is back to twenty. Yunha laughs. \"I could do this forever.\""]],
       [["쓸데없는 데 힘 빼지 말고 정해진 일부터 하라고 한다", "Say don't waste energy on extras, do the assigned work first"], 0, ["윤하가 상자를 접어 재활용 칸에 넣는다. 그 주 내내 일정은 지킨다. 밤송이는 하루 대부분을 은신처에서 잔다. 윤하도 웃지 않는다.", "Yunha folds the box into the recycling bin. All week Yunha keeps to the schedule. Bamsongi sleeps in the den most of the day. Yunha doesn't smile either."]]]],
    [["한 달째 저녁. 윤하가 퇴근 버스에서 내리려다 멈춘다. 수리부엉이 우리 문고리. 걸었던가. 기억이 없다. 마 주임은 이미 퇴근했다. 윤하 손이 떨린다. 동물원 정문까지 버스로 십오 분.", "Evening, a month in. About to get off the bus home, Yunha freezes. The eagle owl pen latch. Did it get locked? No memory. Supervisor Ma has already left. Yunha's hands shake. Fifteen minutes by bus back to the zoo gate."],
      [[["지금 바로 돌아가 확인하고, 내일부터 '문고리를 손가락으로 짚으며 소리 내 말하기'를 토종 동물사 모두가 하자고 한다", "Go back right now to check, and from tomorrow have everyone in the native animals house point at each latch and say it aloud"], 1, ["문고리는 걸려 있지 않았다. 부엉이는 횃대에서 졸고 있다. 윤하가 문고리를 건다. 손가락으로 짚는다. \"부엉이 문, 잠금.\" 다음 날 아침 마 주임이 이야기를 듣고 모두에게 똑같이 하게 한다. 일주일 뒤 마 주임이 말한다. \"나도 지난주에 하나 안 걸었더라.\"", "The latch wasn't locked. The owl dozes on its perch. Yunha locks it, points: \"Owl door, locked.\" Next morning Supervisor Ma hears the story and has everyone do the same. A week later Supervisor Ma says, \"Turns out I missed one last week too.\""]],
       [["확인한 뒤, 윤하가 이 일을 숨기지 말고 직접 사고 보고서를 써서 아침 회의에서 말하게 한다", "After checking, have Yunha write an incident report and present it at the morning meeting instead of hiding it"], 1, ["윤하가 보고서 한 장을 들고 선다. '17시 40분, 부엉이 문 잠금 안 함. 19시 확인, 이상 없음. 원인: 마지막 일 직후 다른 일로 넘어감. 대책: 문고리 화이트보드 칸 추가.' 회의실이 조용하다. 원장이 말한다. \"이런 보고가 제일 고맙습니다.\"", "Yunha stands with a one-page report: \"17:40, owl door not locked. Checked 19:00, no problem. Cause: moved to another task right after the last one. Fix: add a latch column on the whiteboard.\" The room is quiet. The director says, \"Reports like this are the ones I'm most grateful for.\""]],
       [["별일 없었으니 아무에게도 말하지 말고 넘어가자고 한다", "Say nothing happened, so don't tell anyone and move on"], 0, ["윤하가 입을 다문다. 그 뒤로 윤하는 퇴근 버스에서 매일 문고리를 떠올린다. 세 번 돌아간다. 한 번은 정말 안 걸려 있었다. 아무도 모른다. 윤하는 잠을 못 잔다.", "Yunha says nothing. After that Yunha thinks of latches on every bus home and goes back three times. Once it really was unlocked. No one knows. Yunha can't sleep."]]]],
    [["어린이날 특별 설명회. 토종 동물사 앞에 아이들 서른 명. 윤하가 밤송이 먹이 퍼즐을 설명하는데, 맨 앞 아이 하나가 계속 일어섰다 앉았다 한다. 보호자가 아이 팔을 잡는다. \"가만있어.\" 아이 얼굴이 빨개진다.", "A Children's Day special talk. Thirty kids in front of the native animals house. As Yunha explains Bamsongi's food puzzle, one kid in front keeps standing up and sitting down. The parent grabs the kid's arm. \"Sit still.\" The kid's face goes red."],
      [[["윤하가 그 아이를 앞으로 불러 다음 먹이 퍼즐을 같이 만들게 하자고 한다", "Have Yunha call that kid up front to build the next food puzzle together"], 1, ["아이가 상자에 구멍을 뚫는다. 손이 빠르다. 통로를 하나 더 만든다. 윤하가 말한다. \"밤송이도 가만히 못 있어. 그래서 이런 게 필요해.\" 밤송이가 새 퍼즐에 코를 박는다. 아이가 소리친다. \"내가 만든 데로 들어갔어!\" 보호자가 윤하에게 조용히 고개를 숙인다.", "The kid punches holes in the box, hands quick, and adds one more passage. Yunha says, \"Bamsongi can't sit still either. That's why we need these.\" Bamsongi noses into the new puzzle. The kid shouts, \"It went in the one I made!\" The parent quietly bows to Yunha."]],
       [["화이트보드와 자석 방법을 다른 동물사 사육사들도 쓸 수 있게 한 장짜리로 정리하자고 한다", "Suggest writing up the whiteboard and magnet method on one page so keepers at other animal houses can use it"], 1, ["한 장짜리 안내. '머리 대신 벽에. 끝나면 옮기기. 문고리는 짚고 말하기. 십오 분 조각.' 맹수사, 조류사, 파충류사 벽에 화이트보드가 걸린다. 석 달 뒤 동물원 전체 사고 기록이 반으로 줄어든다. 안내 맨 아래에 작은 글씨. '처음 만든 사람: 윤하와 밤송이.'", "A one-page guide: \"Put it on the wall, not in your head. Move it when done. Point at latches and say it. Fifteen-minute pieces.\" Whiteboards go up at the big cats, birds and reptiles houses. Three months later, the zoo's incident log is cut in half. At the bottom, small print: \"First made by Yunha and Bamsongi.\""]],
       [["설명회 중이니 아이는 보호자에게 맡기고 하던 이야기를 계속하자고 한다", "Say it's mid-talk, leave the kid to the parent and keep going"], 0, ["윤하가 하던 설명을 이어 간다. 아이는 보호자 손에 끌려 뒤로 간다. 설명회가 끝날 즈음 아이는 사라지고 없다. 윤하는 그 아이 얼굴이 오래 잊히지 않는다.", "Yunha keeps talking. The kid is pulled to the back by the parent. By the end of the talk the kid is gone. Yunha can't forget that face for a long time."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.puzzlebox) K.bag.ITEMS.puzzlebox = { ic: "🦝", n: ["밤송이의 먹이 퍼즐 상자", "Bamsongi's food puzzle box"], price: 0, buff: 10, d: ["구멍 열두 개와 미로 통로가 있는 종이 상자. 윤하가 밤새 만든 첫 번째 것. 들고 있으면 10분 동안 XP +10%.", "A cardboard box with twelve holes and maze passages, the first one Yunha built overnight. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("rac:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("raccoonboard:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🦝 보문산 아래 동물원, 너구리 밤송이가 울타리 앞에서 기다린다. 수습 사육사 윤하가 양동이를 들고 뛰어온다. \"또 늦었어요.\"", "🦝 At a zoo below Bomunsan, Bamsongi the raccoon dog waits at the fence. Trainee keeper Yunha runs up with a bucket. \"Late again.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "raccoonboard"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("puzzlebox", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("너구리 밤송이의 화이트보드", "Bamsongi's Whiteboard"));
      if (good) K.life?.add?.("social", 8);
      K.emit("raccoonBoard", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🦝", color: "#d6d3d1", t: L("너구리 밤송이의 화이트보드", "Bamsongi's Whiteboard"), m: L(`${S.step + 1}/${N}장, 보문산 아래 동물원 토종 동물사`, `Chapter ${S.step + 1}/${N}, The native animals house at a zoo below Bomunsan`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "raccoonboard"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🦝 너구리 밤송이의 화이트보드", "🦝 Bamsongi's Whiteboard"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("보문산 아래 동물원 사무실마다 동물 사진 자석이 붙은 화이트보드. 문고리 앞에선 모두 손가락으로 짚고 말한다.", "Every office at the zoo below Bomunsan has a whiteboard with animal photo magnets. At every latch, everyone points and says it aloud."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to the south of Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orra:" + S.step + a) - mix("orra:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "raccoonboard-done";
            p.append(el("p", null, res.gift ? L("윤하가 작은 먹이 퍼즐 상자를 건넨다. \"밤송이가 다 뒤진 거예요. 냄새가 좀 나요.\"", "Yunha hands you a small food puzzle box. \"Bamsongi already searched this one. It smells a bit.\"") : L("마 주임이 밤송이 사진 자석 하나를 건넨다. \"끝나면 옮기는 거야. 머리 대신 벽에.\"", "Supervisor Ma hands you a Bamsongi photo magnet. \"Move it when you're done. Put it on the wall, not in your head.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.raccoonBoard = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
