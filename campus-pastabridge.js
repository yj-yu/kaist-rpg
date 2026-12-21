/* campus-pastabridge.js: 🍝 스파게티 다리. 신성동 연구 단지 아파트, 열두 살 이든(지어낸 인물)이 영재원 시험에 떨어졌다. 엄마 아빠는 둘 다 연구원이다. 합격 문자를 기다리던 단톡방엔 축하 이모티콘이 쏟아지는데, 이든은 아파트 상가 계단에 앉아 수학 문제집을 찢고 있다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 도룡, 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 상가 계단, 2장 엄마 아빠, 3장 시험 아닌 수학, 4장 스파게티 다리, 5장 내년 원서. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 pastabeam(스파게티 기둥, 버프).
   이벤트 pastaBridge {step, good, done, warm}
   API: KRPG.pastaBridge = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.pastabridge.v1"  끄기 ?pastabridge=0, 시험 ?pastabridgeany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]pastabridge=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.pastabridge.v1", ANY = /[?&]pastabridgeany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["신성동 아파트 상가 계단. 이든이 문제집을 한 장씩 찢는다. 종이가 계단 밑으로 날린다. 이든 휴대폰에 반 단톡방 알림이 계속 울린다. '합격 축하해!' '나도 붙었어!' 이든이 휴대폰을 엎는다. \"다들 붙었대요. 우리 반에서 나만.\"", "The stairs of a Sinseong-dong apartment shopping arcade. Eden tears out workbook pages one by one. The paper flutters down the steps. Eden's phone keeps buzzing with the class group chat: 'Congrats on passing!' 'I got in too!' Eden flips the phone face down. \"Everyone passed. Except me, in our whole class.\""],
      [[["아무것도 묻지 않고 찢긴 종이를 같이 주우며 옆에 앉아 있자고 한다", "Suggest asking nothing, just picking up the torn pages together and sitting beside Eden"], 1, ["둘이 종이를 줍는다. 한참 뒤 이든이 말한다. \"사실 시험장에서 3번 문제 보고 머리가 하얘졌어요. 아는 건데.\" 주인공이 고개를 끄덕인다. 이든이 종이 한 장을 펴서 3번을 본다. \"지금 보니까 풀리네요. 짜증 나.\"", "You pick up the pages together. After a while Eden says, \"Actually, at the test I saw question three and blanked. I knew it.\" You nod. Eden smooths out a page and looks at question three. \"Now I can solve it. So annoying.\""]],
       [["시험 말고, 수학이 처음 재밌었던 때가 언제였는지 물어보자고 한다", "Suggest asking, not about the test, but about when math first felt fun"], 1, ["이든이 생각한다. \"일곱 살 때요. 아빠가 피자를 몇 조각으로 잘라야 넷이 똑같이 먹는지 물어봤어요. 제가 맞혔는데 아빠가 피자를 한 조각 더 줬어요.\" 이든이 처음으로 웃는다. \"그땐 그냥 피자였는데.\"", "Eden thinks. \"When I was seven. Dad asked how to cut a pizza so four people get the same amount. I got it right, and Dad gave me an extra slice.\" Eden smiles for the first time. \"Back then it was just pizza.\""]],
       [["내년 시험 대비반을 지금 바로 알아보자고 한다. 떨어졌을 때가 시작이라고", "Suggest looking up next year's test prep class right now, because failing is where it starts"], 0, ["이든이 찢던 손을 멈춘다. 그리고 남은 문제집을 통째로 계단 밑으로 던진다. \"또요? 내년에도 이거 해요?\" 이든이 상가 밖으로 뛰어나간다.", "Eden's hands stop tearing. Then Eden throws the rest of the workbook down the stairs. \"Again? I do this next year too?\" Eden runs out of the arcade."]]]],
    [["그날 저녁, 이든네 집. 엄마는 실험실에서 늦게 왔고, 아빠는 노트북을 덮는다. 엄마가 말한다. \"우리가 너무 몰아붙였나. 근데 우리 때는...\" 아빠가 끼어든다. \"우리 둘 다 박사인데 애가 이 정도는...\" 이든이 방문을 닫는다.", "That evening at Eden's home. Mom got back late from the lab, Dad closes a laptop. Mom says, \"Did we push too hard? But back in our day...\" Dad cuts in. \"We both have PhDs, the kid should at least...\" Eden shuts the bedroom door."],
      [[["엄마 아빠에게 이든이 시험장에서 하얘졌다는 이야기를 그대로 전하고, 오늘은 결과 말고 이든 말을 먼저 듣자고 한다", "Suggest telling Mom and Dad exactly what Eden said about blanking at the test, and listening to Eden first tonight instead of talking about the result"], 1, ["아빠가 방문을 두드린다. \"이든아, 3번 문제 얘기 들었어. 아빠도 박사 자격시험 때 하얘졌어. 한 번 떨어졌어.\" 문이 조금 열린다. \"진짜?\" \"진짜. 엄마한테도 말 안 했던 거야.\"", "Dad knocks on the door. \"Eden, I heard about question three. I blanked on my PhD qualifying exam too. Failed it once.\" The door opens a crack. \"Really?\" \"Really. I never even told Mom.\""]],
       [["오늘 밤엔 시험 얘기를 아무도 꺼내지 않기로, 대신 다 같이 피자를 시켜 똑같이 나눠 먹자고 한다", "Suggest that tonight nobody brings up the test. Order pizza instead and split it evenly together"], 1, ["피자가 온다. 아빠가 칼을 이든에게 준다. \"셋이 똑같이.\" 이든이 각도기 없이 자른다. 한 조각이 조금 크다. 엄마가 그 조각을 이든 접시에 놓는다. \"오늘은 이게 정답이야.\"", "The pizza arrives. Dad hands Eden the knife. \"Even for three.\" Eden cuts it without a protractor. One slice is a little bigger. Mom puts that slice on Eden's plate. \"Tonight, that's the right answer.\""]],
       [["옆집 아이는 붙었다며, 뭐가 다른지 같이 비교해 보자고 한다", "Say the kid next door passed, so let's compare what's different"], 0, ["엄마가 옆집 아이 학원을 검색한다. 아빠가 시간표를 묻는다. 방 안에서 이든이 듣는다. 다음 날 아침, 이든은 아무 말 없이 학교에 간다. 식탁엔 손도 안 댄 밥.", "Mom searches the neighbor kid's academy. Dad asks about their schedule. Eden hears it all from the bedroom. The next morning Eden leaves for school without a word. The breakfast on the table is untouched."]]]],
    [["일주일 뒤, 이든이 말한다. \"수학 싫어요. 숫자만 봐도 시험 생각나요.\" 이든 책상 위 수학 책들이 다 상자에 들어가 있다. 엄마가 주인공에게 묻는다. \"억지로 시키면 더 싫어하겠죠?\"", "A week later Eden says, \"I hate math. Just seeing numbers reminds me of the test.\" All the math books on Eden's desk are packed in a box. Mom asks the player, \"Forcing it will only make it worse, won't it?\""],
      [[["문제집 말고, 신성동 도서관 토요 퍼즐 모임에 한 번 가 보자고 한다. 점수도 순위도 없는 곳", "Suggest skipping workbooks and trying the Saturday puzzle group at the Sinseong-dong library once. No scores, no rankings"], 1, ["퍼즐 모임. 할아버지, 대학생, 초등학생이 탱그램을 맞춘다. 이든이 처음엔 팔짱만 낀다. 삼십 분 뒤 이든이 옆 할아버지에게 말한다. \"그거 뒤집으면 돼요.\" 할아버지가 웃는다. \"오, 선생님 오셨네.\"", "The puzzle group. Grandpas, college students and elementary kids work on tangrams. At first Eden just folds their arms. Thirty minutes later Eden tells the grandpa next to them, \"Flip that one over.\" The grandpa laughs. \"Oh, the teacher has arrived.\""]],
       ["friend", 1, ["친구가 말한다. \"우리 동아리에서 스파게티 다리 대회 여는 거 알아? 면으로 다리 만들어서 추 매다는 거.\" 셋이 마트에서 스파게티 면을 산다. 이든이 봉지를 본다. \"이걸로 다리를? 말도 안 돼.\" 그런데 눈이 반짝인다.", "Your friend says, \"Did you know my club runs a spaghetti bridge contest? You build a bridge out of noodles and hang weights on it.\" The three of you buy dry spaghetti at the market. Eden looks at the bag. \"A bridge, out of this? No way.\" But their eyes light up."]],
       [["싫어도 기본은 해야 하니, 문제집을 하루 한 장으로 줄여서라도 계속하자고 한다", "Say the basics have to be kept up even if Eden hates it, so cut it to one workbook page a day but keep going"], 0, ["한 장. 이든이 연필을 들고 십 분을 그냥 앉아 있다. 엄마가 답을 맞춰 준다. 일주일 뒤 이든이 말한다. \"한 장도 싫어요. 그냥 싫어요.\" 상자가 테이프로 봉해진다.", "One page. Eden holds a pencil and just sits for ten minutes. Mom checks the answers. A week later Eden says, \"Even one page. I just hate it.\" The box gets taped shut."]]]],
    [["이든 방 바닥에 스파게티 면 오백 가닥과 글루건. 첫 다리는 추 세 개에 부러졌다. 두 번째는 다섯 개. 이든이 머리를 쥔다. \"왜 가운데서만 부러지지?\" 엄마 아빠가 방문 앞에서 서성인다. 들어가서 도와줘야 할지.", "Five hundred strands of spaghetti and a glue gun on Eden's floor. The first bridge broke under three weights. The second, five. Eden grabs their head. \"Why does it always break in the middle?\" Mom and Dad hover at the door, unsure whether to go in and help."],
      [[["엄마 아빠는 답을 주지 말고, 이든이 부러진 자리를 같이 들여다보며 '왜 거기일까' 질문만 하자고 한다", "Suggest that Mom and Dad give no answers, just look at the break with Eden and ask, 'Why there, do you think?'"], 1, ["아빠가 묻는다. \"왜 거기일까?\" 이든이 부러진 면을 본다. \"가운데가 제일 많이 휘어서?\" 엄마가 묻는다. \"그럼 어떻게 할래?\" 이든이 삼각형으로 면을 붙인다. 세 번째 다리, 추 열한 개. 이든이 소리 지른다. \"삼각형이야!\"", "Dad asks, \"Why there, do you think?\" Eden looks at the broken noodles. \"Because the middle bends the most?\" Mom asks, \"So what will you do?\" Eden glues the noodles into triangles. The third bridge holds eleven weights. Eden yells, \"It's the triangles!\""]],
       [["부러진 다리마다 몇 개에서 부러졌는지 표로 적어 보자고 한다. 실험 노트처럼", "Suggest recording in a table how many weights each bridge broke at. Like a lab notebook"], 1, ["표 한 장. '1번: 3개, 가운데. 2번: 5개, 가운데. 3번: 11개, 끝.' 엄마가 표를 보고 웃는다. \"이거 내 실험 노트랑 똑같네.\" 이든이 묻는다. \"엄마 실험도 이렇게 맨날 부러져?\" \"맨날.\"", "One sheet: 'No. 1: 3 weights, middle. No. 2: 5, middle. No. 3: 11, end.' Mom looks at it and laughs. \"This is exactly like my lab notebook.\" Eden asks, \"Do your experiments break all the time like this too?\" \"All the time.\""]],
       [["시간 아까우니 엄마 아빠가 인터넷에서 제일 튼튼한 설계도를 찾아 주자고 한다", "Say it's a waste of time, so Mom and Dad should find the strongest design online for Eden"], 0, ["설계도대로 만든 다리는 추 스무 개를 버틴다. 이든이 별 반응 없이 본다. \"이건 내 다리 아니잖아.\" 다리는 책상 위에 그대로 놓이고, 이든은 다시 면을 만지지 않는다.", "The bridge built from the online design holds twenty weights. Eden looks at it with no reaction. \"That's not my bridge.\" It sits on the desk, and Eden doesn't touch the noodles again."]]]],
    [["가을. 영재원 내년 원서 공고가 붙었다. 엄마가 공고를 출력해 식탁에 둔다. 이든은 스파게티 다리 대회 초등부 참가 신청서를 그 옆에 둔다. 날짜가 같은 주말이다. 엄마 아빠가 주인공을 본다.", "Autumn. Next year's gifted program application notice is out. Mom prints it and leaves it on the table. Eden places the elementary-division entry form for the spaghetti bridge contest right next to it. Same weekend. Mom and Dad look at the player."],
      [[["이든이 두 장을 다 보고 스스로 고르게 하자고 한다. 어느 쪽이든 그 이유를 들어 주고", "Suggest letting Eden look at both and choose, and hearing the reasons, whichever it is"], 1, ["이든이 한참 본다. \"다리요. 영재원은 내가 가고 싶어질 때 다시 볼래요.\" 엄마가 원서를 접어 서랍에 넣는다. 버리지 않고. 대회 날, 이든 다리가 추 열일곱 개를 버틴다. 삼 등. 이든이 소리친다. \"삼각형이야!\"", "Eden looks for a long time. \"The bridge. I'll look at the gifted program again when I want to.\" Mom folds the application and puts it in a drawer. Not the trash. On contest day, Eden's bridge holds seventeen weights. Third place. Eden shouts, \"It's the triangles!\""]],
       [["시험이냐 대회냐 말고, 둘 다 안 해도 된다는 선택지까지 같이 놓아 주자고 한다", "Suggest putting a third option on the table too: neither the test nor the contest is required"], 1, ["아빠가 말한다. \"아무것도 안 해도 돼.\" 이든이 눈을 크게 뜬다. \"진짜?\" 그리고 웃는다. \"그럼 대회는 할래요. 하고 싶어서.\" 대회 날, 이든 다리는 추 열일곱 개. 이든이 아빠를 본다. \"이번엔 시켜서 한 거 아니다?\"", "Dad says, \"You don't have to do anything.\" Eden's eyes go wide. \"Really?\" Then a grin. \"Then I'll do the contest. Because I want to.\" Contest day, Eden's bridge holds seventeen weights. Eden looks at Dad. \"You didn't make me do this one, right?\""]],
       [["다리는 취미로 두고, 원서는 일단 넣어 두자고 한다. 엄마 아빠가 대신 써서", "Say keep the bridge as a hobby and just submit the application for now, with Mom and Dad filling it out"], 0, ["엄마가 원서를 쓴다. 이든은 그날 대회 대신 시험장에 간다. 이번엔 3번이 아니라 1번에서 하얘진다. 집에 와서 이든이 스파게티 면 봉지를 본다. 뜯지 않은 채로 둔다.", "Mom fills out the form. On the day, Eden goes to the test instead of the contest. This time Eden blanks on question one, not three. Back home, Eden looks at the bag of spaghetti. And leaves it unopened."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.pastabeam) K.bag.ITEMS.pastabeam = { ic: "🍝", n: ["스파게티 기둥", "The spaghetti truss"], price: 0, buff: 10, d: ["이든이 삼각형으로 붙인 스파게티 면 기둥 한 토막. 들고 있으면 10분 동안 XP +10%.", "A section of spaghetti truss Eden glued into triangles. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("pas:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("pastabridge:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍝 신성동 아파트 상가 계단, 이든이 수학 문제집을 한 장씩 찢고 있다. 단톡방 알림이 계속 울린다.", "🍝 On the stairs of a Sinseong-dong shopping arcade, Eden is tearing out workbook pages one by one. The group chat keeps buzzing."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "pastabridge"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("pastabeam", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("스파게티 다리", "Spaghetti Bridge"));
      if (good) K.life?.add?.("social", 8);
      K.emit("pastaBridge", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍝", color: "#fef08a", t: L("스파게티 다리", "Spaghetti Bridge"), m: L(`${S.step + 1}/${N}장, 신성동 아파트 상가 계단`, `Chapter ${S.step + 1}/${N}, The stairs of a Sinseong-dong apartment arcade`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "pastabridge"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍝 스파게티 다리", "🍝 Spaghetti Bridge"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("신성동 도서관 토요 퍼즐 모임 게시판에 사진 한 장. 추 열일곱 개를 매단 스파게티 다리 옆에서 아이가 웃고 있다.", "A photo on the Sinseong-dong library puzzle group board: a kid grinning beside a spaghetti bridge holding seventeen weights."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡, 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong or Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orpa:" + S.step + a) - mix("orpa:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "pastabridge-done";
            p.append(el("p", null, res.gift ? L("이든이 면 기둥 한 토막을 건넨다. \"삼각형이에요. 이거 하나로 추 두 개 버텨요. 진짜예요.\"", "Eden hands over a piece of spaghetti truss. \"It's triangles. This one piece holds two weights. For real.\"") : L("이든이 손을 흔든다. \"계단에서 종이 같이 주워 준 거 고마웠어요. 3번 문제 지금은 풀어요.\"", "Eden waves. \"Thanks for picking up the pages with me on the stairs. I can do question three now.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.pastaBridge = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
