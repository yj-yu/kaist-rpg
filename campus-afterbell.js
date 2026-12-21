/* campus-afterbell.js: ⤴️ 종 친 뒤. 탄방동 학원가 편의점 앞, 수능 끝난 밤. 열아홉 단해(지어낸 인물)가 가채점표를 접었다 편다. 생각보다 두 등급씩 낮다. 휴대폰엔 부모 문자 두 통. 하나는 '재수 학원 상담 예약했다', 하나는 '수고했어, 일단 와'. 같은 집에서 온 문자다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 둔산, 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 가채점표, 2장 식탁의 네 칸, 3장 미리 가 보기, 4장 원서 마감, 5장 고른 다음 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 scoresheet(접힌 가채점표, 버프).
   이벤트 afterBell {step, good, done, warm}
   API: KRPG.afterBell = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.afterbell.v1"  끄기 ?afterbell=0, 시험 ?afterbellany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]afterbell=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.afterbell.v1", ANY = /[?&]afterbellany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["밤 아홉 시, 탄방동 학원가 편의점 앞 파라솔. 단해가 삼각김밥을 뜯지도 않고 쥐고 있다. 가채점표는 구겨져 있다. \"열두 해 공부한 게 오늘 하루였는데요. 국어 첫 문제부터 손이 떨렸어요. 집에 가기 싫어요. 엄마 아빠 문자가 서로 달라요.\"", "Nine p.m., a parasol outside a convenience store in Tanbang-dong's academy district. Danhae grips an unopened triangle gimbap. The self-graded answer sheet is crumpled. \"Twelve years of studying came down to one day. My hand was shaking from the first Korean question. I don't want to go home. Mom and Dad's texts say different things.\""],
      [[["오늘은 점수 얘기 말고, 열두 해 끝낸 날이라는 것만 같이 인정하고 따뜻한 밥부터 먹자고 한다", "Suggest skipping the scores tonight, just acknowledging together that twelve years ended today, and eating something warm first"], 1, ["편의점 컵라면 둘. 단해가 국물을 마신다. 한참 뒤 말한다. \"오늘 처음으로 아무도 '공부해'라고 안 했어요.\" 웃는다. 그리고 운다. 주인공은 그냥 옆에 앉아 있다. 라면이 식을 때까지.", "Two cup noodles from the store. Danhae drinks the broth. After a long while: \"First day in forever nobody told me to study.\" Laughs. Then cries. The player just sits there. Until the noodles go cold."]],
       [["두 문자 중 지금 단해 마음에 가까운 쪽에 먼저 답장하자고 한다. '일단 갈게'처럼 짧게", "Suggest replying first to whichever text feels closer to Danhae's heart right now. Short, like 'heading home'"], 1, ["단해가 '수고했어, 일단 와'에 답한다. '응. 갈게.' 삼 분 뒤 다른 문자가 온다. '상담은 미뤘다. 천천히 와.' 단해가 화면을 오래 본다. \"둘이 얘기했나 봐요.\"", "Danhae replies to 'well done, come home': 'ok. coming.' Three minutes later, the other text: 'Postponed the consultation. Take your time.' Danhae stares at the screen a long time. \"I guess they talked.\""]],
       [["재수 학원 상담은 빠를수록 좋다고, 내일 아침 바로 가 보자고 한다", "Say the sooner the cram school consultation the better, so go first thing tomorrow"], 0, ["다음 날 아침 아홉 시, 재수 학원 상담실. 상담 실장이 단해 가채점표를 보며 말한다. \"이 점수면 일 년 풀로 가야죠.\" 단해는 고개만 끄덕인다. 수능 다음 날인데 벌써 다음 수능이 시작됐다.", "Nine a.m. the next day, a cram school consultation room. The director looks at Danhae's answer sheet. \"With these scores, you need the full year.\" Danhae just nods. It's the day after the exam, and the next one has already begun."]]]],
    [["주말 저녁, 단해네 식탁. 엄마는 재수를, 아빠는 지금 점수로 갈 수 있는 곳을 말한다. 목소리가 커진다. 단해는 밥만 먹는다. 주인공이 숟가락을 내려놓는다.", "Weekend dinner at Danhae's. Mom argues for a retake year, Dad for wherever the current scores can get in. Voices rise. Danhae just eats. The player sets down a spoon."],
      [[["종이에 네 칸을 그리자고 한다. 재수, 지금 점수로 진학, 전문대나 직업 학교, 일 년 쉬며 일해 보기. 칸마다 좋은 점과 걱정을 같이", "Suggest drawing four boxes on paper: a retake year, enrolling with current scores, a junior college or trade school, a year off working. Pros and worries in each box, filled in together"], 1, ["네 칸이 채워진다. 재수 칸엔 엄마 글씨, 진학 칸엔 아빠 글씨. 단해가 넷째 칸에 쓴다. '사실 뭘 하고 싶은지 모름.' 식탁이 조용해진다. 아빠가 말한다. \"그게 제일 솔직하네.\"", "The four boxes fill up. Mom's handwriting in the retake box, Dad's in the enroll box. In the fourth box Danhae writes: 'honestly don't know what I want.' The table goes quiet. Dad says, \"That's the most honest one.\""]],
       [["이번엔 단해가 먼저 말할 차례라고 하자고 한다. 엄마 아빠는 끝까지 듣기만", "Suggest it's Danhae's turn to talk first this time, with Mom and Dad only listening until the end"], 1, ["단해가 말한다. \"재수는 무서워요. 또 열두 달 그 책상에 앉는 게. 근데 지금 점수로 가는 과는 관심이 없어요. 나는 그냥 뭐가 좋은지 모르겠어요.\" 엄마가 숟가락을 내려놓는다. \"그걸 우리가 한 번도 안 물어봤구나.\"", "Danhae says, \"A retake year scares me. Twelve more months at that desk. But the departments I can get into now don't interest me. I just don't know what I like.\" Mom sets down the spoon. \"We never once asked you that.\""]],
       [["부모님 둘 중 더 일리 있는 쪽으로 빨리 정하자고 한다. 시간이 없다고", "Say pick whichever parent makes more sense, quickly. There's no time"], 0, ["주인공이 엄마 쪽에 선다. 아빠가 방에 들어간다. 단해가 재수 학원 등록서에 이름을 쓴다. 자기 손으로. 그런데 단해 표정은 남의 서류를 채우는 얼굴이다.", "The player sides with Mom. Dad goes into the bedroom. Danhae writes their own name on the cram school form. By their own hand. But Danhae's face looks like someone filling out somebody else's paperwork."]]]],
    [["단해가 말한다. \"뭐가 좋은지 모르겠어요. 학과 이름만 봐서는 아무 느낌이 없어요. 공부만 했지 아무것도 해 본 적이 없으니까.\"", "Danhae says, \"I don't know what I like. Department names just don't mean anything to me. All I ever did was study. I've never actually tried anything.\""],
      [[["원서 쓰기 전 한 달 동안, 궁금한 일 세 가지를 하루씩 직접 해 보자고 한다. 공방, 동물 병원 봉사, 동네 신문사 견학처럼", "Suggest that in the month before applications, Danhae try three curious things for a day each. A workshop, volunteering at an animal clinic, visiting the local newspaper"], 1, ["첫째 날 목공방. 손에 굳은살. 둘째 날 동물 병원. 강아지 귀 청소. 셋째 날 동네 신문사. 단해가 기자 옆에서 시장 할머니 인터뷰를 받아 적는다. 돌아오는 버스에서 단해가 말한다. \"셋째 날이 제일 시간이 빨리 갔어요.\"", "Day one, a woodshop. Calluses. Day two, an animal clinic. Cleaning a puppy's ears. Day three, the local paper. Danhae takes notes beside a reporter interviewing a market grandma. On the bus home, Danhae says, \"Day three went by the fastest.\""]],
       ["friend", 1, ["친구가 말한다. \"우리 과 선배 중에 재수한 사람, 바로 간 사람, 학교 바꾼 사람 다 있어. 셋 다 불러서 밥 먹자.\" 고깃집에 넷이 앉는다. 재수한 선배: \"나는 맞았어. 근데 다 맞는 건 아냐.\" 학교 바꾼 선배: \"처음 고른 게 끝이 아니더라.\" 단해가 젓가락을 멈춘다. \"끝이 아니에요?\" \"전혀.\"", "Your friend says, \"In my department there are seniors who did a retake year, who went straight in, and who switched schools. Let's get all three over for dinner.\" Four people at a barbecue place. The retake senior: \"It worked for me. But not for everyone.\" The switcher: \"Your first pick isn't the end.\" Danhae's chopsticks stop. \"It's not the end?\" \"Not even close.\""]],
       [["진로 적성 검사 결과대로 고르자고 한다. 숫자가 제일 객관적이라고", "Say go with whatever the career aptitude test says. Numbers are the most objective"], 0, ["검사 결과: '사회형, 탐구형.' 추천 학과 스무 개. 단해가 목록을 내려다본다. \"이거 다 고르라는 거예요, 아무것도 고르지 말라는 거예요?\" 목록이 책상 서랍에 들어간다.", "Test results: 'social type, investigative type.' Twenty recommended majors. Danhae looks down at the list. \"Is this telling me to pick all of them or none of them?\" The list goes into a desk drawer."]]]],
    [["원서 마감 사흘 전. 단해가 화면에 원서 두 개를 띄워 놓았다. 하나는 지금 점수로 갈 수 있는 미디어 관련 학과, 하나는 재수 학원 등록서. 엄마 아빠는 거실에서 기다린다. 이번엔 아무 말도 하지 않기로 했다. 단해가 주인공을 본다.", "Three days before the application deadline. Danhae has two forms on screen: a media-related department the current scores can get into, and the cram school registration. Mom and Dad wait in the living room. This time they've agreed to say nothing. Danhae looks at the player."],
      [[["단해가 정하게 하고, 왜 그걸 골랐는지 한 문장으로 적어 두자고 한다. 나중에 흔들릴 때 볼 수 있게", "Suggest letting Danhae decide, and write down in one sentence why. Something to look at later when doubts come"], 1, ["단해가 미디어 학과 원서를 제출한다. 포스트잇에 쓴다. '신문사 셋째 날이 제일 빨리 갔다. 그래서.' 거실에 나가 붙인다. 엄마가 읽는다. 한참. \"재수 안 해도 되겠네. 이유가 있으니까.\"", "Danhae submits the media department application and writes on a sticky note: 'Day three at the newspaper went fastest. So.' Goes out and sticks it up in the living room. Mom reads it. For a long while. \"No need for a retake year then. You have a reason.\""]],
       [["어느 쪽이든 단해가 고르면, 엄마 아빠가 그 선택에 한 마디씩 응원을 적어 주게 하자고 한다", "Suggest that whichever Danhae picks, Mom and Dad each write one line of support for that choice"], 1, ["단해가 고른다. 엄마가 쓴다. '네가 고른 거면 엄마는 응원.' 아빠가 쓴다. '처음 고른 게 끝 아니다. 그래도 지금 고른 거 멋지다.' 단해가 두 쪽지를 지갑에 넣는다. 가채점표 옆에.", "Danhae chooses. Mom writes: 'If you chose it, I'm cheering for it.' Dad writes: 'Your first pick isn't the end. But this pick is great.' Danhae tucks both notes into their wallet. Next to the answer sheet."]],
       [["불안하면 둘 다 넣어 두자고 한다. 붙으면 그때 정하면 된다고", "Say if anxious, submit both and decide later once the results come in"], 0, ["단해가 원서도 내고 재수 학원도 등록한다. 합격 문자가 온다. 학원 첫 수업도 같은 주다. 단해가 두 문자를 번갈아 본다. 다시 수능 날 밤처럼, 아무것도 정하지 못한다.", "Danhae submits the application and registers at the cram school. An acceptance text arrives. The first cram class is the same week. Danhae looks back and forth between the two texts. Like exam night all over again, unable to decide anything."]]]],
    [["이듬해 삼월, 단해 입학 첫날. 탄방동 편의점 앞 그 파라솔. 단해가 학생증을 보여 준다. 그런데 표정이 복잡하다. \"동기들 중에 재수한 애들이 많아요. 다들 나보다 한 살 많아요. 내가 너무 쉽게 정한 건 아닐까요.\"", "The following March, Danhae's first day of college. The same parasol outside the Tanbang-dong convenience store. Danhae shows their student ID. But the face is complicated. \"Lots of my classmates did a retake year. They're all a year older. Did I decide too easily?\""],
      [[["지갑 속 포스트잇 이유를 다시 같이 읽자고 한다. 그리고 첫 학기엔 학보사 문을 두드려 보자고", "Suggest reading the reason on the sticky note in the wallet together again. And knocking on the student newspaper's door this first semester"], 1, ["단해가 포스트잇을 편다. '신문사 셋째 날이 제일 빨리 갔다. 그래서.' 고개를 끄덕인다. 다음 주, 학보사 문 앞. 선배가 묻는다. \"왜 왔어?\" 단해가 대답한다. \"하루가 빨리 가는 일을 하고 싶어서요.\" \"합격.\"", "Danhae unfolds the sticky note: 'Day three at the newspaper went fastest. So.' Nods. The next week, at the student paper's door, a senior asks, \"Why are you here?\" Danhae answers, \"I want work that makes the day go fast.\" \"You're in.\""]],
       [["재수한 동기 한 명에게 먼저 말을 걸어 보자고 한다. 서로 고른 길 이야기를 나누게", "Suggest striking up a conversation with one classmate who did a retake year, and swapping stories about the paths each chose"], 1, ["학생 식당. 재수한 동기가 말한다. \"나도 수능 날 밤에 편의점 앞에 앉아 있었어. 난 다시 하는 게 맞았고, 넌 바로 오는 게 맞았나 보다.\" 둘이 웃는다. 동기가 묻는다. \"학보사 같이 갈래?\"", "The student cafeteria. The retake classmate says, \"I sat outside a convenience store on exam night too. Going again was right for me. I guess coming straight was right for you.\" They both laugh. The classmate asks, \"Want to check out the student paper together?\""]],
       [["불안하면 지금이라도 반수를 준비하자고 한다. 더 좋은 데 갈 수도 있다고", "Say if anxious, start prepping for a mid-semester retake now. Could still get into somewhere better"], 0, ["단해가 저녁마다 다시 문제집을 편다. 낮엔 강의실, 밤엔 독서실. 학보사 모집 공고가 지나간다. 오월, 단해가 지갑 속 포스트잇을 꺼냈다가 다시 넣는다. 읽지 않고.", "Danhae opens workbooks again every evening. Lecture halls by day, a study room by night. The student paper's recruitment notice comes and goes. In May, Danhae takes the sticky note out of the wallet, then puts it back. Unread."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.scoresheet) K.bag.ITEMS.scoresheet = { ic: "⤴️", n: ["접힌 가채점표", "The folded answer sheet"], price: 0, buff: 10, d: ["단해가 수능 날 밤 구겼다가 다시 편 가채점표. 뒷면에 포스트잇 이유가 붙어 있다. 들고 있으면 10분 동안 XP +10%.", "The self-graded answer sheet Danhae crumpled on exam night and smoothed out again. The sticky note reason is stuck to the back. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("aft:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("afterbell:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("⤴️ 탄방동 학원가 편의점 앞 파라솔, 수능 끝난 밤. 단해가 가채점표를 접었다 폈다 한다.", "⤴️ At a parasol outside a Tanbang-dong academy district convenience store, on the night of the college entrance exam, Danhae folds and unfolds a self-graded answer sheet."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "afterbell"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("scoresheet", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("종 친 뒤", "After the Bell"));
      if (good) K.life?.add?.("social", 8);
      K.emit("afterBell", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "⤴️", color: "#fde68a", t: L("종 친 뒤", "After the Bell"), m: L(`${S.step + 1}/${N}장, 탄방동 학원가 편의점 앞`, `Chapter ${S.step + 1}/${N}, Outside a convenience store in the Tanbang-dong academy district`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "afterbell"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("⤴️ 종 친 뒤", "⤴️ After the Bell"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("탄방동 편의점 앞 파라솔 기둥에 학보 한 부가 꽂혀 있다. 맨 아래 기자 이름 중 하나가 단해다.", "A copy of a student paper is tucked into the parasol pole outside the Tanbang-dong convenience store. One of the reporter bylines at the bottom is Danhae."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산, 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan or Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("oraf:" + S.step + a) - mix("oraf:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "afterbell-done";
            p.append(el("p", null, res.gift ? L("단해가 접힌 가채점표를 건넨다. \"이제 이건 필요 없어요. 뒤에 붙은 이유만 기억하면 되니까. 그날 밤 라면 값이에요.\"", "Danhae hands over the folded answer sheet. \"I don't need this anymore. I just have to remember the reason stuck on the back. Call it payback for the noodles that night.\"") : L("단해가 학보 한 부를 보여 준다. 구석에 작은 기사 하나. \"제 첫 기사예요. 세 줄짜리.\"", "Danhae shows you a copy of the student paper. A tiny article in the corner. \"My first piece. Three lines long.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.afterBell = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
