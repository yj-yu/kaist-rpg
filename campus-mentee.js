/* 후배 멘토링: 새내기 하람(특수 인물 freshman)의 부탁을 들어주면 고민 상담을 시작한다.
   하람에게 말을 걸면 특수 인물 창에 "고민 상담" 줄이 생기고, 게임 하루 한 번 고민 하나에 답한다.
   답마다 공부(s), 사람(p), 쉼(r) 쪽으로 하람이 자라고, 8번 상담하면 가장 큰 쪽에 따라 다른 끝(세 가지)을 본다.
   상담마다 우정 +4, XP 30. 끝나면 XP 200.
   이벤트 mentee {n, pick}, menteeEnd {end}
   API: KRPG.mentee = {open(), state, ends}  저장 localStorage "kaist.mentee.v1" {n, g:{s,p,r}, day, end} */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]mentee=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = v => Array.isArray(v) ? L(v[0], v[1]) : v;
  const KEY = "kaist.mentee.v1", ID = "freshman", TOTAL = 8;
  let S = { n: 0, g: { s: 0, p: 0, r: 0 }, day: -1, end: null };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o, g: { ...S.g, ...(o.g || {}) } }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const dayNow = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  // 고민: [물음, [답, 쪽, 하람의 대답] x3]
  const W = [
    [["선배, 과제가 세 개 겹쳤어요. 뭐부터 해요?", "Three assignments are due at once. Which do I start with?"],
      [["마감 빠른 것부터 하나씩. 목록을 써 봐.", "Earliest deadline first. Write a list."], "s", ["목록 쓰니까 덜 무서워요. 하나 지웠어요!", "Writing it down made it less scary. One crossed off!"]],
      [["같은 과목 듣는 동기랑 같이 해 봐.", "Do it with a classmate in the same course."], "p", ["옆자리 친구한테 물어봤는데 걔도 막막했대요. 같이 하기로 했어요.", "I asked the person next to me and they were stuck too. We're teaming up."]],
      [["일단 밥부터 먹고 와. 배고프면 셋 다 못 해.", "Eat first. You can't do any of them hungry."], "r", ["밥 먹고 오니까 머리가 돌아가요. 신기하네요.", "After eating my brain works. Weird."]]],
    [["동아리를 몇 개나 들어야 해요? 다들 세 개씩 들었대요.", "How many clubs should I join? Everyone joined three."],
      [["하나만 깊게 해 봐. 나머지는 2학기에.", "Go deep in one. The rest can wait till fall."], "s", ["하나만 하니까 시간표가 숨을 쉬어요.", "With just one, my schedule can breathe."]],
      [["설명회 다 가 보고 사람 좋은 데로.", "Visit every info session and pick where the people are nice."], "p", ["설명회 갔다가 밥 얻어먹었어요. 거기 들기로 했어요.", "I got a free meal at one info session. Joining that one."]],
      [["안 들어도 돼. 남는 시간도 네 거야.", "You don't have to join any. Free time is yours too."], "r", ["그 말 들으니까 마음이 편해요. 천천히 볼게요.", "That makes me feel better. I'll take my time."]]],
    [["첫 퀴즈를 망쳤어요. 저 여기 오면 안 됐던 걸까요?", "I bombed my first quiz. Maybe I don't belong here."],
      [["틀린 문제만 다시 풀어 봐. 그게 제일 빨라.", "Redo only the ones you missed. Fastest way up."], "s", ["다시 푸니까 두 개는 실수였어요. 나머지는 조교님께 물어볼게요.", "Two were just careless. I'll ask the TA about the rest."]],
      [["나도 첫 퀴즈 망쳤어. 진짜로.", "I bombed my first quiz too. Really."], "p", ["진짜요? 선배도요? 갑자기 살 것 같아요.", "Really? You too? I suddenly feel alive."]],
      [["오늘은 그만 생각하고 오리 보러 가자.", "Stop thinking about it today. Let's go see the ducks."], "r", ["오리가 저보다 걱정이 없어 보여요. 배웠어요.", "The ducks look less worried than me. Lesson learned."]]],
    [["룸메이트랑 아직 어색해요. 말을 어떻게 걸어요?", "Things are still awkward with my roommate. How do I start talking?"],
      [["같은 수업 있는지 시간표부터 맞춰 봐.", "Compare timetables. Maybe you share a class."], "s", ["미적분 같은 반이었어요! 숙제 얘기로 한 시간 떠들었어요.", "Same calculus section! We talked homework for an hour."]],
      [["야식 하나 사 가서 나눠 먹어.", "Bring back a late-night snack to share."], "p", ["떡볶이 사 갔더니 룸메가 라면을 꺼냈어요. 이제 친해요.", "I brought tteokbokki and my roommate pulled out ramen. We're friends now."]],
      [["억지로 안 친해져도 돼. 편하기만 하면 돼.", "You don't have to force it. Comfortable is enough."], "r", ["그냥 인사만 해도 된다니까 오히려 말이 늘었어요.", "Knowing hello was enough, I ended up talking more."]]],
    [["밤새우는 게 멋있어 보여서 따라 했는데 다음 날 아무것도 못 했어요.", "I pulled an all-nighter because it looked cool. I couldn't do anything the next day."],
      [["밤새우지 말고 아침에 두 시간 일찍 해.", "Skip all-nighters. Start two hours earlier in the morning."], "s", ["아침에 하니까 도서관이 텅 비어서 좋아요.", "Mornings are great. The library is empty."]],
      [["밤샘 자랑하는 사람들도 다음 날 졸아. 봐 봐.", "The all-nighter bragging crowd naps the next day too. Watch."], "p", ["진짜 다들 졸고 있었어요. 다 같이 커피 마셨어요.", "They really were all nodding off. We got coffee together."]],
      [["멋있는 건 잘 자고 웃는 사람이야.", "The cool one is the person who sleeps well and smiles."], "r", ["어제 열두 시에 잤어요. 오늘 제일 잘 웃은 사람 저예요.", "I slept at midnight. Today I'm the one smiling most."]]],
    [["전공을 아직 못 정했어요. 다들 확신이 있는 것 같아요.", "I haven't picked a major. Everyone else seems so sure."],
      [["궁금한 과 수업 하나씩 들어 봐.", "Sit in on one class from each department you're curious about."], "s", ["세 과 수업을 몰래 들어 봤는데 하나가 계속 생각나요.", "I snuck into three classes. One keeps coming back to me."]],
      [["그 과 선배들한테 밥 사 달라고 해. 다들 해 줘.", "Ask seniors in those departments to buy you lunch. They all will."], "p", ["선배 둘한테 얻어먹었어요. 얘기가 교과서보다 재밌었어요.", "Two seniors bought me lunch. Better than any brochure."]],
      [["확신 있는 척하는 사람이 대부분이야. 천천히 해.", "Most of them are faking it. Take your time."], "r", ["척이었다니. 마음이 놓여요.", "Faking it? What a relief."]]],
    [["집에 가고 싶어요. 엄마 밥이 생각나요.", "I'm homesick. I miss home cooking."],
      [["주말에 하루 가. 공부는 기차에서도 돼.", "Go home for a day this weekend. You can study on the train."], "s", ["기차에서 단어 백 개 외웠어요. 엄마가 반찬도 싸 주셨어요.", "Memorized a hundred words on the train. Mom packed side dishes."]],
      [["동기들이랑 집밥 같은 식당 찾아가자.", "Let's find a homestyle restaurant with your classmates."], "p", ["어은동에 된장찌개 집 찾았어요. 동기들이 단골 하재요.", "Found a doenjang stew place in Eoeun-dong. We're becoming regulars."]],
      [["전화해. 목소리 듣는 게 제일 빨라.", "Call home. Hearing their voice works fastest."], "r", ["통화하다 울었는데 끊고 나니 개운해요.", "I cried on the phone, but I feel lighter after."]]],
    [["발표가 너무 무서워요. 다음 주예요.", "I'm terrified of presenting. It's next week."],
      [["거울 앞에서 세 번 연습해. 시간도 재.", "Practice three times in front of a mirror. Time it."], "s", ["세 번째엔 안 보고 했어요. 시간도 딱 맞아요.", "By the third run I didn't need notes. Timing's perfect."]],
      [["친구 한 명 앞에서 먼저 해 봐.", "Do it in front of one friend first."], "p", ["룸메가 들어 줬는데 질문까지 해 줬어요. 준비됐어요.", "My roommate listened and even asked questions. I'm ready."]],
      [["떨리는 건 다 보여. 괜찮아, 다들 떨어.", "Everyone can tell you're nervous. That's fine. Everyone is."], "r", ["떨어도 된다니까 덜 떨려요. 이상하죠.", "Being allowed to be nervous makes me less nervous. Strange."]]],
    [["시험 기간인데 친구가 놀자고 해요. 거절하기 미안해요.", "It's exam week and a friend wants to hang out. I feel bad saying no."],
      [["시험 끝나는 날로 약속을 미뤄.", "Move the plan to the day exams end."], "s", ["끝나는 날 치킨 먹기로 했어요. 그때까지 버틸 힘이 생겼어요.", "We're getting chicken when exams end. Now I have something to push for."]],
      [["같이 도서관 가자고 해 봐.", "Invite them to study at the library together."], "p", ["둘이 공부하니까 덜 졸려요. 걔도 좋아했어요.", "Studying as two keeps me awake. They liked it too."]],
      [["한 시간만 놀아. 쉬는 것도 계획이야.", "Hang out for one hour. Rest is part of the plan."], "r", ["한 시간 놀고 왔더니 머리가 맑아요.", "After an hour out, my head's clear."]]],
    [["선배는 왜 저를 도와줘요?", "Why do you help me?"],
      [["나도 누가 이렇게 도와줬거든.", "Someone helped me like this once."], "p", ["그럼 저도 나중에 새내기 도와줄게요. 약속이에요.", "Then I'll help a freshman someday. Promise."]],
      [["너 질문이 좋아서. 나도 배워.", "Your questions are good. I learn too."], "s", ["제 질문이요? 더 열심히 물어볼게요!", "My questions? I'll ask even harder!"]],
      [["그냥. 같이 다니면 재밌잖아.", "Just because. It's fun hanging out."], "r", ["저도요. 선배랑 걸으면 지도 안 봐도 돼요.", "Me too. With you I don't need the map."]]]
  ];
  const ENDS = {
    s: { ic: "📚", t: ["공부 잘하는 새내기", "The studious freshman"], m: ["하람이 학기 말 성적표를 들고 뛰어왔다. '선배, 저 과에서 이름 불렸어요!' 이제 하람이 동기들 질문을 받는다.", "Haram runs over with their report card. 'They called my name in class!' Now Haram answers classmates' questions."] },
    p: { ic: "🤝", t: ["사람 좋은 새내기", "The people person"], m: ["하람이 동기 열 명을 데리고 나타났다. '선배, 이번 학기 새내기 대표 됐어요.' 지도는 이제 하람이 들고 다닌다.", "Haram shows up with ten classmates. 'I became the freshman rep!' Haram carries the map for everyone now."] },
    r: { ic: "🌿", t: ["제일 행복한 새내기", "The happiest freshman"], m: ["하람이 오리 연못 옆에서 손을 흔든다. '선배, 저 여기 오길 잘한 것 같아요.' 걱정하던 얼굴이 하나도 안 남았다.", "Haram waves by the duck pond. 'I think coming here was right.' Not a trace of the worried face is left."] }
  };
  K.onBuilt(() => {
    const done = () => !!K.specials?.list?.().find(x => x.id === ID && x.done);
    const top = () => Object.entries(S.g).sort((a, b) => b[1] - a[1])[0][0];
    function pick(i) {
      const w = W[S.n % W.length], a = w[1 + i]; if (!a || S.day === dayNow() || S.end) return false;
      S.g[a[1]]++; S.n++; S.day = dayNow(); save();
      K.bonds?.add?.(ID, 4, "mentee"); K.rpg?.addXP?.(30, L("후배 고민 상담", "Mentoring"));
      K.emit("mentee", { n: S.n, pick: a[1] });
      let endTxt = null;
      if (S.n >= TOTAL) {
        S.end = top(); save(); const E = ENDS[S.end];
        K.rpg?.addXP?.(200, L("멘토링 완주", "Mentoring complete"));
        K.emit("menteeEnd", { end: S.end });
        endTxt = E;
      }
      return { reply: P(a[2]), end: endTxt };
    }
    // 특수 인물 창에 상담 줄
    K.on("specialTalk", e => { if (e?.id === ID) setTimeout(row, 70); });
    function row() {
      const dlg = document.getElementById("specials"); if (!dlg?.open) return;
      dlg.querySelector("#mentee-row")?.remove();
      const box = document.createElement("div"); box.id = "mentee-row"; box.className = "fact";
      const t = document.createElement("div"); box.append(t);
      if (!done()) t.textContent = L("💬 부탁을 들어주면 하람이 고민을 털어놓을 거예요.", "💬 Help Haram first and they'll open up.");
      else if (S.end) { const E = ENDS[S.end]; t.textContent = `${E.ic} ${P(E.t)}: ` + L("하람의 새내기 시절은 끝났어요. 가끔 하람이 다른 새내기를 데려와요.", "Haram's freshman days are over. Sometimes they bring a new freshman along."); }
      else if (S.day === dayNow()) t.textContent = L(`💬 고민 상담 ${S.n}/${TOTAL}. 오늘은 이미 들었어요. 내일 또 와요.`, `💬 Mentoring ${S.n}/${TOTAL}. Already talked today. Come back tomorrow.`);
      else {
        const w = W[S.n % W.length];
        t.textContent = L(`💬 고민 상담 ${S.n + 1}/${TOTAL}: `, `💬 Mentoring ${S.n + 1}/${TOTAL}: `) + P(w[0]);
        w.slice(1).forEach((a, i) => {
          const b = document.createElement("button"); b.type = "button"; b.dataset.mentee = i;
          b.style.cssText = "display:block;width:100%;text-align:left;margin:4px 0 0;color:#eef2ff!important"; b.textContent = P(a[0]);
          b.onclick = () => {
            const r = pick(i); if (!r) return;
            box.textContent = ""; const say = document.createElement("div"); say.textContent = "🐣 " + r.reply; box.append(say);
            const g = document.createElement("div"); g.className = "tag"; g.textContent = L(`우정 +4, +30 XP. 하람이 자라는 중: 📚${S.g.s} 🤝${S.g.p} 🌿${S.g.r}`, `Friendship +4, +30 XP. Haram is growing: 📚${S.g.s} 🤝${S.g.p} 🌿${S.g.r}`); box.append(g);
            if (r.end) { const e = document.createElement("div"); e.style.marginTop = "6px"; e.textContent = `${r.end.ic} ${P(r.end.t)}: ${P(r.end.m)} (+200 XP)`; box.append(e); K.toast?.(`${r.end.ic} ` + L("멘토링 완주: ", "Mentoring complete: ") + P(r.end.t), true); }
            K.refreshGoals?.();
          };
          box.append(b);
        });
      }
      const r = dlg.querySelector("#escort-row") || dlg.querySelector("#hangout-row") || dlg.querySelector("#bond-gift");
      if (r) r.after(box); else { const rr = dlg.querySelector(".row"); if (rr) rr.before(box); else dlg.append(box); }
    }
    // 오늘 상담할 수 있으면 목표판에 하람 자리
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.end || !done() || S.day === dayNow()) return null;
      const s = K.specials?.spot?.(ID), info = K.specials?.info?.(ID), at = info?.at || (s && s[0]);
      return { ic: "🐣", color: "#e8a33d", t: L(`후배 하람 고민 상담 ${S.n}/${TOTAL}`, `Mentor Haram ${S.n}/${TOTAL}`), m: info?.at ? L("지금 나와 있어요", "Out now") : L("창의학습관 오전, 교양분관 오후, 학생식당 저녁", "Mornings E11, afternoons N10, evenings N11"), ...(at ? { x: at.x, z: at.z } : {}) };
    });
    K.mentee = { pick, get state() { return S; }, ENDS, total: TOTAL };
  });
})();
