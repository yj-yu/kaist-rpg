/* campus-holdline.js: 🔕 잠깐만요, 고객님. 은행동 빌딩 칠 층 콜센터, 스물여덟 아람(지어낸 인물)은 하루 백이십 통을 받는다. 오늘 오후 한 통에서 십오 분 동안 욕을 들었다. 끊으면 평가 점수가 깎일까 봐 끝까지 들었다. 지금은 비상계단에 앉아 있다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 대흥, 은행, 선화(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 비상계단, 2장 팀장에게, 3장 퇴근 뒤, 4장 그 번호, 5장 지침 카드. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 guidecard(지침 카드, 버프).
   이벤트 holdLine {step, good, done, warm}
   API: KRPG.holdLine = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.holdline.v1"  끄기 ?holdline=0, 시험 ?holdlineany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]holdline=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.holdline.v1", ANY = /[?&]holdlineany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["은행동 빌딩 비상계단, 칠 층과 육 층 사이. 헤드셋 자국이 남은 아람이 무릎을 안고 있다. 쉬는 시간은 십 분, 벌써 칠 분이 지났다. \"십오 분 동안 욕을 들었어요. 끊으면 안 되는 줄 알았어요. 통화 시간도 점수고, 끊긴 통화도 점수거든요.\"", "The emergency stairwell of a building in Eunhaeng-dong, between the seventh and sixth floors. Aram, headset marks still on their cheeks, hugs their knees. Ten-minute break, seven already gone. \"Fifteen minutes of being sworn at. I thought I wasn't allowed to hang up. Call time is scored, and dropped calls are scored too.\""],
      [[["회사 지침에 폭언이 이어지면 경고하고 끊어도 되는지 같이 찾아보자고 한다", "Suggest looking up together whether company guidelines allow a warning and then hanging up when abuse continues"], 1, ["사내 게시판 맨 밑, 아무도 안 여는 파일. '폭언, 욕설이 계속되면 한 번 안내 후 통화를 종료할 수 있습니다.' 아람이 화면을 한참 본다. \"이게 있었어요? 입사 교육 때 한 줄로 지나갔나 봐요.\"", "At the bottom of the company board, a file nobody opens: 'If abusive language continues, you may end the call after one warning.' Aram stares at the screen. \"This existed? I guess it flew by in one line during onboarding.\""]],
       [["남은 삼 분은 아무 말 안 하고 같이 앉아 있고, 오늘 남은 통화 전에 물 한 잔 마시자고 한다", "Suggest sitting together in silence for the last three minutes, and drinking a glass of water before the rest of today's calls"], 1, ["계단에 둘이 앉아 있다. 아무도 말하지 않는다. 삼 분이 지나고 아람이 물을 다 마신다. \"이상하게 좀 낫네요. 계속 머릿속에서 그 목소리가 돌았는데, 지금은 좀 작아졌어요.\"", "The two of you sit on the stairs. Nobody talks. Three minutes pass and Aram finishes the water. \"Weirdly, that helps. That voice kept looping in my head. It's a bit quieter now.\""]],
       [["원래 그런 일이니 웃어넘기는 연습을 하자고 한다. 다들 버틴다고", "Say that's just the job, so practice laughing it off. Everyone toughs it out"], 0, ["아람이 웃는 연습을 한다. 입꼬리만 올라간다. 다음 통화에서 목소리가 떨린다. 그 다음 통화에서도. 아람이 헤드셋을 벗는다. \"웃는 건 되는데, 손이 계속 떨려요.\"", "Aram practices smiling. Only the corners of their mouth move. On the next call, their voice shakes. The one after that too. Aram takes off the headset. \"I can smile. My hands just won't stop shaking.\""]]]],
    [["다음 날. 아람이 반 팀장 자리 앞에서 망설인다. 반 팀장은 모니터에 실시간 대기 숫자를 띄워 놓고 있다. 빨간 숫자 서른둘. \"말하면 나만 유난 떠는 것 같아서요. 다른 사람들도 다 듣는 욕인데.\"", "Next day. Aram hesitates in front of Team Lead Ban's desk. Ban has the live queue count on screen. A red thirty-two. \"If I say something, it'll look like I'm making a fuss. Everyone hears this stuff.\""],
      [[["어제 통화 기록 번호와 시간을 적어서 사실만 짧게 전하자고 한다. 같은 번호가 또 오면 어떻게 할지도 묻고", "Suggest writing down yesterday's call record number and time and reporting just the facts briefly, and asking what to do if the same number calls again"], 1, ["반 팀장이 기록을 연다. 십오 분을 듣는다. 표정이 굳는다. \"이건 끝까지 들으면 안 되는 거였어요. 이 번호는 다음부터 나한테 바로 넘겨요. 점수는 빼 줄게요.\"", "Team Lead Ban opens the record and listens to all fifteen minutes. Their face hardens. \"You should never have had to sit through this. Next time this number calls, transfer it straight to me. I'll take it off your score.\""]],
       [["옆자리 동료들에게 먼저 물어보자고 한다. 다들 어떻게 하는지, 같이 말할 사람 있는지", "Suggest asking the colleagues nearby first: how they handle it, and whether anyone would speak up together"], 1, ["점심시간, 같은 줄 네 명이 모인다. 다들 한 번씩 그런 통화가 있었다. 아무도 말한 적은 없었다. 넷이 같이 반 팀장에게 간다. 반 팀장이 말한다. \"넷이 오니까 이제야 알겠네요. 미안해요.\"", "At lunch, the four people in Aram's row get together. Each of them has had a call like that. None ever said anything. All four go to Team Lead Ban. Ban says, \"Now that four of you came, I finally get it. I'm sorry.\""]],
       [["유난 떤다는 말 들을 바엔 그냥 혼자 참자고 한다", "Say it's better to just put up with it alone than be called a fuss"], 0, ["아람이 자리로 돌아간다. 빨간 숫자가 서른다섯이 된다. 그날 아람은 쉬는 시간에도 헤드셋을 벗지 않는다. 퇴근길 버스에서 휴대폰이 울리자 아람이 움찔한다.", "Aram goes back to their seat. The red number becomes thirty-five. That day Aram doesn't take the headset off even on breaks. On the bus home, when their phone rings, Aram flinches."]]]],
    [["퇴근 뒤 으능정이 거리. 아람이 목을 만진다. \"요즘 잠을 못 자요. 꿈에서도 전화를 받아요. 목도 쉬었고. 근데 병원 갈 일은 아닌 것 같고.\"", "After work on Euneungjeongi street. Aram touches their throat. \"I can't sleep lately. I take calls in my dreams. My voice is going too. But it doesn't feel like a hospital thing.\""],
      [[["회사 직원 상담 지원이나 동네 마음 건강 센터에 한 번 이야기해 보자고 한다. 큰일이라서가 아니라 오래 할 일이라서", "Suggest talking once to the company's employee counseling or the neighborhood mental health center. Not because it's serious, but because it's long-term work"], 1, ["상담 선생님이 묻는다. \"잠들기 전에 뭘 하세요?\" \"통화 점수 확인해요.\" \"그것부터 바꿔 봐요.\" 아람이 휴대폰 알림에서 회사 앱을 끈다. 그날 밤 처음으로 다섯 시간을 잔다.", "The counselor asks, \"What do you do before bed?\" \"Check my call scores.\" \"Let's change that first.\" Aram turns off notifications for the company app. That night, for the first time in a while, Aram sleeps five hours."]],
       ["friend", 1, ["친구가 말한다. \"우리 노래방 가자. 고객님 말고 우리 목소리 좀 쓰게.\" 셋이 으능정이 코인 노래방에 들어간다. 아람이 첫 곡부터 고함을 지른다. 목은 더 쉬었는데 얼굴은 웃고 있다. \"하루 종일 '네 고객님'만 했어요. 이게 내 목소리였네.\"", "Your friend says, \"Let's go to karaoke. Time to use our own voices instead of 'valued customer' ones.\" The three of you squeeze into a coin karaoke booth on Euneungjeongi. Aram screams from the very first song. Their voice is even more hoarse, but they're grinning. \"All day it's 'yes, valued customer'. So this is what my voice sounds like.\""]],
       [["잠 안 올 땐 맥주 한 캔이 최고라고, 퇴근길마다 편의점에 들르자고 한다", "Say a can of beer is the best cure for sleeplessness, so stop by the convenience store every night after work"], 0, ["한 캔이 두 캔이 된다. 잠은 드는데 새벽 세 시에 깬다. 다음 날 목소리가 더 갈라진다. 반 팀장이 묻는다. \"아람 씨, 괜찮아요? 목소리가 많이 안 좋은데.\"", "One can becomes two. Aram falls asleep but wakes at three in the morning. Their voice cracks worse the next day. Team Lead Ban asks, \"Aram, are you okay? Your voice sounds rough.\""]]]],
    [["화면에 번호가 뜬다. 그 번호다. 아람의 손이 멈춘다. 옆자리 동료가 본다. 반 팀장은 회의 중이다. 아람이 주인공을 본다. 받아야 할지, 넘겨야 할지.", "A number pops up on screen. That number. Aram's hand freezes. The colleague next to them notices. Team Lead Ban is in a meeting. Aram looks at the player. Take it, or pass it?"],
      [[["받되, 욕이 나오면 지침 문장 그대로 한 번 안내하고 끊자고 한다. 문장은 미리 적어서 모니터에 붙이고", "Say take it, and if the swearing starts, read the guideline sentence once as written and end the call. Write the sentence down and stick it on the monitor first"], 1, ["욕이 시작된다. 아람이 포스트잇을 본다. \"고객님, 계속 욕설을 하시면 통화를 종료하겠습니다.\" 욕이 이어진다. \"종료하겠습니다.\" 딸깍. 아람이 숨을 내쉰다. 손은 떨리는데, 고개는 들고 있다.", "The swearing starts. Aram looks at the sticky note. \"If the abusive language continues, I will end this call.\" It continues. \"Ending the call now.\" Click. Aram exhales. Their hands are shaking, but their head is up."]],
       [["팀장 지시대로 옆자리 동료에게 눈짓하고 팀장 대기열로 바로 넘기자고 한다", "Say follow Team Lead Ban's instruction: signal the colleague nearby and transfer straight to the team lead queue"], 1, ["동료가 고개를 끄덕이고 회의실 문을 두드린다. 아람이 전화를 넘긴다. 오 분 뒤 반 팀장이 나온다. \"이 번호는 이제 상담 제한 목록이에요. 잘 넘겼어요.\" 아람이 다음 통화를 받는다. 평범한 주소 변경이다.", "The colleague nods and knocks on the meeting room door. Aram transfers the call. Five minutes later Team Lead Ban comes out. \"That number's on the restricted list now. Good handoff.\" Aram takes the next call. An ordinary address change."]],
       [["이번엔 참지 말고 같이 맞받아치라고 한다. 할 말은 하라고", "Say don't hold back this time, fire right back. Say what you have to say"], 0, ["아람이 목소리를 높인다. 상대가 더 높인다. 통화가 이십 분이 된다. 끝나고 민원이 접수된다. '상담원 태도 불량.' 아람이 책상에 엎드린다. \"이긴 것도 아닌데 진 것 같아요.\"", "Aram raises their voice. The caller raises theirs higher. The call hits twenty minutes. Afterward, a complaint is filed: 'Agent attitude problem.' Aram puts their head on the desk. \"I didn't win, but it feels like I lost.\""]]]],
    [["석 달 뒤. 아람이 반 팀장에게 불려 간다. \"신입 교육 맡아 볼래요? 아람 씨가 제일 잘 알 것 같아서.\" 아람이 주인공에게 묻는다. \"신입한테 뭘 먼저 가르쳐야 할까요. 상품 설명? 응대 화법?\"", "Three months later, Team Lead Ban calls Aram in. \"Want to run onboarding for new hires? I think you'd know best.\" Aram asks the player, \"What should I teach new hires first? Product info? Call scripts?\""],
      [[["첫날 첫 시간에 폭언 대응 지침을 가르치자고 한다. 끊어도 된다는 것, 넘겨도 된다는 것부터", "Suggest teaching the abuse guideline in the very first hour of day one: that it's okay to hang up, and okay to transfer"], 1, ["신입 여섯 명 앞. 아람이 첫 화면을 띄운다. '끊어도 됩니다. 넘겨도 됩니다. 점수는 빠집니다.' 맨 뒷줄 신입이 손을 든다. \"이거 진짜예요?\" 아람이 웃는다. \"진짜예요. 제가 해 봤어요.\"", "In front of six new hires, Aram puts up the first slide: 'You can hang up. You can transfer. It won't count against your score.' A new hire in the back raises a hand. \"Is that real?\" Aram smiles. \"It's real. I've done it.\""]],
       [["지침 문장과 쉬는 시간 짝 제도를 작은 카드로 만들어 모든 자리 모니터에 붙이자고 한다", "Suggest making a small card with the guideline sentence and the break-buddy system, and sticking one on every monitor"], 1, ["카드 백스무 장. 앞면엔 지침 문장, 뒷면엔 '쉬는 시간 짝: 비상계단 말고 휴게실로.' 반 팀장이 한 장을 자기 모니터에도 붙인다. \"나도 가끔 받거든요, 그런 전화.\"", "A hundred and twenty cards. The front has the guideline sentence. The back: 'Break buddy: the lounge, not the stairwell.' Team Lead Ban sticks one on their own monitor too. \"I get those calls sometimes as well.\""]],
       [["신입은 겁먹으면 안 되니 폭언 얘기는 빼고 상품 설명부터 가르치자고 한다", "Say new hires shouldn't be scared off, so skip the abuse topic and start with product info"], 0, ["신입들이 상품 설명을 외운다. 둘째 주, 한 신입이 비상계단에서 운다. 아람이 그 옆에 앉는다. 석 달 전 자기 자리다. \"말해 줄 걸 그랬어요. 첫날에.\"", "The new hires memorize product info. In week two, one of them is crying in the stairwell. Aram sits down beside them. The same spot Aram sat three months ago. \"I should have told you. On day one.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.guidecard) K.bag.ITEMS.guidecard = { ic: "🔕", n: ["지침 카드", "The guideline card"], price: 0, buff: 10, d: ["앞면엔 폭언 대응 문장, 뒷면엔 쉬는 시간 짝. 아람이 만든 콜센터 카드. 들고 있으면 10분 동안 XP +10%.", "The call center card Aram made: the abuse response line on the front, the break buddy on the back. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("hol:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("holdline:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🔕 은행동 빌딩 비상계단, 헤드셋 자국이 남은 아람이 무릎을 안고 앉아 있다. 쉬는 시간이 삼 분 남았다.", "🔕 In a stairwell of an Eunhaeng-dong building, Aram sits hugging their knees, headset marks still on their cheeks. Three minutes of break left."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "holdline"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("guidecard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("잠깐만요, 고객님", "One Moment, Please"));
      if (good) K.life?.add?.("social", 8);
      K.emit("holdLine", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🔕", color: "#bae6fd", t: L("잠깐만요, 고객님", "One Moment, Please"), m: L(`${S.step + 1}/${N}장, 은행동 빌딩 칠 층 콜센터`, `Chapter ${S.step + 1}/${N}, A seventh-floor call center in Eunhaeng-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "holdline"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🔕 잠깐만요, 고객님", "🔕 One Moment, Please"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 콜센터 휴게실 문에 손글씨. '쉬는 시간 짝: 비상계단 말고 여기로.'", "A handwritten sign on the Eunhaeng-dong call center lounge door: \"Break buddies: here, not the stairwell.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대흥, 은행, 선화에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daeheung, Eunhaeng or Seonhwa and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orho:" + S.step + a) - mix("orho:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "holdline-done";
            p.append(el("p", null, res.gift ? L("아람이 작은 카드 한 장을 건넨다. \"백스무 장 만들고 남은 마지막 거예요. 당신 거예요.\"", "Aram hands over a small card. \"The last one left from a hundred and twenty. It's yours.\"") : L("아람이 헤드셋을 목에 건 채 손을 흔든다. \"비상계단에서 같이 앉아 준 거, 아직 기억해요.\"", "Aram waves, headset around their neck. \"I still remember you sitting with me in the stairwell.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.holdLine = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
