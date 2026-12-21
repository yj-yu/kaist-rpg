/* campus-nodebut.js: 🩰 데뷔 없는 무대. 관저동 열일곱 리아(지어낸 인물)는 열네 살부터 서울 기획사에서 연습생으로 지냈다. 석 달 전 데뷔 조에서 빠졌다는 문자 한 통으로 끝났다. 관저 고등학교 2학년에 돌아왔지만 수업은 두 해가 밀렸고, 복도에선 "망한 연습생"이라는 말이 들린다. 리아는 밤마다 놀이터에서 혼자 춤을 춘다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 도안, 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 밤 놀이터, 2장 밀린 수업, 3장 복도의 말, 4장 다시 오디션, 5장 아이들 무대. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 countcard(여덟 박자 카드, 버프).
   이벤트 noDebut {step, good, done, warm}
   API: KRPG.noDebut = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.nodebut.v1"  끄기 ?nodebut=0, 시험 ?nodebutany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]nodebut=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.nodebut.v1", ANY = /[?&]nodebutany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["밤 열한 시, 관저동 아파트 놀이터. 휴대폰 스피커에서 노래가 작게 흐른다. 리아가 혼자 춤을 춘다. 동작이 칼 같다. 노래가 끝나자 리아가 바닥에 주저앉아 휴대폰을 본다. 연습생 시절 단체 사진. 리아가 사진을 넘기다 앱을 지운다.", "11 p.m., a Gwanjeo-dong apartment playground. A song plays softly from a phone speaker. Ria dances alone, every move razor-sharp. When the song ends, Ria sinks to the ground and looks at the phone: a group photo from trainee days. Ria swipes through, then deletes the app."],
      [[["아무것도 묻지 않고 박수를 치고, 한 곡 더 보여 줄 수 있는지 묻는다", "Ask nothing, just applaud, and ask if Ria would dance one more"], 1, ["리아가 놀란다. 그러다 일어선다. 한 곡 더. 이번엔 리아 동작이 조금 느슨하다. 웃음이 섞인다. 끝나고 리아가 말한다. \"평가 없이 박수받은 거 삼 년 만이에요. 거기선 박수 대신 점수였거든요.\"", "Ria looks startled, then stands. One more song. This time the moves are a little looser, with some laughter in them. Afterward Ria says, \"First applause with no evaluation in three years. Back there it was scores instead of clapping.\""]],
       [["편의점 컵라면 두 개를 사 와서 그네에 나란히 앉는다. 리아가 먼저 말할 때까지", "Buy two cup noodles from the convenience store and sit side by side on the swings until Ria speaks first"], 1, ["리아가 국물을 다 마신다. \"거기선 라면 못 먹었어요. 체중 재니까.\" 한참 뒤 말한다. \"떨어진 게 슬픈 게 아니에요. 열일곱인데 할 줄 아는 게 춤밖에 없는 게 무서워요.\" 처음으로 그 말을 소리 내어 한다.", "Ria drinks every drop of the broth. \"Couldn't eat ramen there. They weighed us.\" A long while later: \"It's not that I got cut. It's that I'm seventeen and dancing is all I know how to do. That's what scares me.\" The first time Ria has said it out loud."]],
       [["왜 데뷔 조에서 빠졌는지, 그 기획사는 어디였는지 궁금한 걸 묻는다", "Ask what you're curious about: why Ria got cut from the debut team and which agency it was"], 0, ["리아가 웃는다. 익숙한 웃음이다. \"다들 그거부터 물어요.\" 리아가 휴대폰을 주머니에 넣고 일어선다. \"늦었네요.\" 다음 날 밤 놀이터엔 아무도 없다. 리아는 연습 장소를 옮겼다.", "Ria smiles, a well-worn smile. \"Everyone asks that first.\" Ria pockets the phone and stands. \"It's late.\" The next night the playground is empty. Ria has found somewhere else to practice."]]]],
    [["관저 고등학교 2학년 교실. 수학 시간. 칠판 위 식이 낯설다. 중3, 고1 내용을 거의 건너뛰었다. 리아가 공책 귀퉁이에 박자를 센다. 원, 투, 쓰리, 포. 쉬는 시간에 리아가 말한다. \"그냥 자퇴할까 봐요. 어차피 다 늦었는데.\"", "A second-year classroom at Gwanjeo High School. Math period. The equations on the board look foreign; Ria skipped most of ninth and tenth grade. In the margin of a notebook, Ria counts beats: one, two, three, four. At break Ria says, \"Maybe I'll just drop out. I'm too far behind anyway.\""],
      [[["담임 선생님에게 리아가 직접 상황을 말하고, 학교 기초 학력 보충 수업을 같이 알아보자고 한다", "Suggest Ria tell the homeroom teacher directly, and look into the school's basic-skills catch-up classes together"], 1, ["담임 선생님이 리아 말을 끝까지 듣는다. \"방과 후 보충반이 화목에 있어. 중3 내용부터 다시 해.\" 첫 보충 수업. 리아가 일차함수 그래프를 그리다 웃는다. \"이거 동선 짜는 거랑 비슷하네요. 어디서 시작해서 어디로 가는지.\"", "The homeroom teacher hears Ria out. \"There's an after-school catch-up class Tuesdays and Thursdays. Start again from ninth-grade material.\" At the first session, Ria laughs while graphing a linear function. \"This is like blocking out stage movement. Where you start, where you go.\""]],
       [["연습생 때 익힌 것 중에 공부에 쓸 수 있는 걸 같이 찾아 본다", "Look together for things Ria learned as a trainee that could help with studying"], 1, ["리아가 꼽는다. 여덟 박자로 쪼개 외우기. 거울 대신 녹음해서 다시 보기. 하루 열 시간 버티기. 리아가 영어 단어를 여덟 개씩 끊어 박자에 맞춰 외운다. 일주일 뒤 단어 시험. 열여섯 개 중 열둘. 리아가 말한다. \"연습실에서 배운 게 쓸모가 있네요.\"", "Ria lists them: memorizing in eight-count chunks, recording yourself instead of using a mirror, enduring ten-hour days. Ria starts learning English words eight at a time, to a beat. A week later, a vocab quiz: twelve of sixteen. \"Turns out the practice room taught me something useful.\""]],
       [["연습생이었다는 건 말하지 말고 조용히 지내는 게 낫다고 한다", "Say it's better not to mention being a trainee and just keep a low profile"], 0, ["리아가 고개를 끄덕인다. 그런데 소문은 이미 돌았다. 말을 안 하니 소문이 대신 말한다. '쫓겨났대.' '사고 쳤대.' 리아는 쉬는 시간마다 엎드린다. 보충 수업 안내문은 가방에서 구겨진다.", "Ria nods. But the rumor is already out, and since Ria says nothing, the rumor speaks instead. \"Got kicked out.\" \"Got in trouble.\" Ria puts their head down on the desk every break. The catch-up class flyer crumples in the bag."]]]],
    [["복도. 다른 반 아이가 큰 소리로 말한다. \"망한 연습생이다. 춤 한번 춰 봐.\" 몇이 웃는다. 누가 휴대폰을 든다. 리아가 굳는다. 손끝이 박자를 세고 있다.", "The hallway. A kid from another class says loudly, \"It's the washed-up trainee. Dance for us.\" A few laugh. Someone raises a phone. Ria freezes. Ria's fingertips are counting beats."],
      [[["휴대폰 든 아이에게 찍지 말라고 하고, 리아와 함께 그 자리를 떠난다", "Tell the kid with the phone not to film, and leave the spot together with Ria"], 1, ["\"찍지 마.\" 휴대폰이 내려간다. 리아와 계단을 내려간다. 리아가 말한다. \"거기선 웃으면서 춰 줬을 거예요. 시키면 하는 게 일이었으니까.\" 계단 끝에서 리아가 숨을 쉰다. \"안 춰도 되는 거였네요.\"", "\"Don't film.\" The phone goes down. You head down the stairs with Ria. \"Back there I would've danced with a smile. Doing it when told was the job.\" At the bottom, Ria breathes. \"I didn't have to dance.\""]],
       ["friend", 1, ["친구가 학교 댄스 동아리 부장과 아는 사이다. 셋이 동아리방에 간다. 부장이 말한다. \"우리 대회 안무가 엉망이야. 봐 줄 수 있어?\" 리아가 십 분 만에 동선을 고친다. 부원들이 박수를 친다. 다음 날 복도에서 그 동아리 아이들이 리아를 부른다. \"쌤!\" 놀리던 말이 들리지 않는다.", "Your friend knows the head of the school dance club. The three of you go to the club room. The head says, \"Our competition choreography is a mess. Could you look at it?\" Ria fixes the blocking in ten minutes. The members applaud. The next day in the hallway, club kids call out to Ria, \"Teacher!\" The teasing can't be heard over it."]],
       [["보란 듯이 그 자리에서 제대로 한 곡 춰서 입을 다물게 하자고 한다", "Suggest Ria dance one properly right there to shut them up"], 0, ["리아가 춘다. 완벽하다. 영상이 찍힌다. 그날 밤 영상이 퍼진다. 제목은 '망한 연습생 복도 공연'. 댓글이 수백 개. 리아가 다시 앱을 깐다. 그리고 밤새 댓글을 읽는다.", "Ria dances. It's flawless. It gets filmed. That night the clip spreads, titled \"Washed-Up Trainee's Hallway Show,\" with hundreds of comments. Ria reinstalls the app and reads comments all night."]]]],
    [["리아 집. 엄마가 다른 기획사 오디션 공고를 보여 준다. \"한 번만 더 해 보자. 삼 년이 아깝잖아.\" 엄마는 리아 연습생 시절 주말마다 서울을 오갔다. 리아가 공고를 보다 입을 다문다.", "Ria's home. Mom shows Ria a different agency's audition notice. \"Let's try once more. Three years can't go to waste.\" Every weekend of Ria's trainee years, Mom went back and forth to Seoul. Ria looks at the notice and says nothing."],
      [[["리아가 엄마에게 지금 원하는 걸 직접 말할 수 있게, 말할 거리를 같이 적어 본다", "Help Ria write down what to say, so Ria can tell Mom directly what they want now"], 1, ["리아가 쓴다. '춤은 계속 추고 싶어. 근데 데뷔 말고. 가르치는 것도 좋았어. 그리고 수학을 처음으로 알아들었어.' 리아가 엄마 앞에서 읽는다. 엄마가 한참 있다 말한다. \"삼 년이 아까운 건 나였나 보다. 너는 그 삼 년을 다 갖고 있는데.\"", "Ria writes: \"I want to keep dancing. Just not for a debut. I liked teaching. And for the first time, I understood math.\" Ria reads it to Mom. After a long pause, Mom says, \"Maybe I'm the one who thought the three years were wasted. You're carrying all three of them with you.\""]],
       [["오디션은 마감까지 생각해 보기로 하고, 그때까지 리아가 해 보고 싶은 걸 하나 해 보자고 한다", "Agree to think about the audition until the deadline, and meanwhile try one thing Ria wants to do"], 1, ["리아가 고른다. 관저 청소년 문화의 집 초등반 춤 수업 보조. 첫 수업, 아홉 살 아이들이 박자를 놓친다. 리아가 무릎을 꿇고 눈높이에서 센다. 원, 투. 아이 하나가 해낸다. 마감 날, 리아가 오디션 공고를 접는다. \"이게 더 떨려요. 좋은 쪽으로.\"", "Ria chooses: assisting the elementary dance class at the Gwanjeo youth culture center. At the first class, nine-year-olds lose the beat. Ria kneels to eye level and counts. One, two. One kid gets it. On deadline day, Ria folds up the audition notice. \"This makes me more nervous. The good kind.\""]],
       [["엄마 마음도 있으니 일단 지원서를 대신 써 주고, 붙으면 그때 고민하자고 한다", "Since Mom means well, offer to fill out the application for Ria now and worry about it if Ria passes"], 0, ["지원서가 나간다. 1차 합격 문자가 온다. 엄마가 기뻐한다. 리아는 2차 오디션 대기실에서 손이 떨린다. 거울 속 얼굴이 열네 살 때 얼굴이다. 리아가 대기실을 나온다. 엄마 전화를 받지 않는다.", "The application goes out. A first-round pass arrives by text. Mom is overjoyed. In the second-round waiting room, Ria's hands shake. The face in the mirror is the fourteen-year-old's. Ria walks out of the waiting room and doesn't answer Mom's calls."]]]],
    [["관저 청소년 문화의 집 연말 발표회. 리아가 안무를 짠 초등반 열두 명의 무대. 리아는 무대 옆에서 박자를 센다. 편 쌤이 말한다. \"리아야, 마지막 여덟 박자는 네가 같이 나가.\" 리아가 고개를 젓는다. \"이건 애들 무대예요.\"", "The year-end showcase at the Gwanjeo youth culture center: a stage for twelve elementary kids, choreographed by Ria. Ria counts beats from the wings. Teacher Pyeon says, \"Ria, go out with them for the last eight counts.\" Ria shakes their head. \"This is the kids' stage.\""],
      [[["객석 맨 앞에 앉아 무대가 끝나면 아이들보다 먼저 리아 쪽을 향해 박수를 친다", "Sit in the front row, and when it ends, turn toward Ria in the wings and applaud before the kids even bow"], 1, ["열두 명이 마지막 동작에서 딱 멈춘다. 객석이 박수를 친다. 당신은 무대 옆을 본다. 리아가 그 박수를 보고 웃는다. 아이들이 무대 옆으로 뛰어가 리아를 끌어낸다. 리아가 마지막에 아이들 사이에서 인사를 한다. 데뷔는 아니다. 그래도 무대다.", "The twelve freeze on the final move. The audience applauds. You turn toward the wings. Ria sees that applause and smiles. The kids run over and drag Ria out onstage. At the very end, Ria bows among them. It isn't a debut. It's still a stage."]],
       [["발표회 뒤 편 쌤과 함께 리아가 매주 정식으로 아이들 수업을 맡는 이야기를 해 본다", "After the showcase, talk with Teacher Pyeon about Ria officially teaching the kids' class every week"], 1, ["편 쌤이 말한다. \"봉사 시간으로 인정되고, 내년엔 청소년 강사 과정도 있어.\" 리아가 묻는다. \"저 수학 보충반 있는 날은 빼도 돼요?\" 편 쌤이 웃는다. \"수요일로 하자.\" 리아 달력에 두 칸이 생긴다. 화목 수학, 수요일 춤.", "Teacher Pyeon says, \"It counts as volunteer hours, and next year there's a youth instructor course.\" Ria asks, \"Can I skip the days I have math catch-up?\" Teacher Pyeon laughs. \"Wednesdays, then.\" Two new slots on Ria's calendar: math Tuesdays and Thursdays, dance Wednesdays."]],
       [["무대 영상을 '전 연습생이 가르친 아이들'이라는 제목으로 올려 홍보하자고 한다", "Suggest posting the stage video titled \"Kids Taught by a Former Trainee\" to promote it"], 0, ["영상이 퍼진다. 조회수는 높다. 댓글은 아이들 춤 대신 리아 이야기뿐이다. '어느 기획사였대?' '왜 떨어졌대?' 리아가 영상을 내려 달라고 한다. 아이들 부모 둘이 다음 학기 수업을 그만둔다.", "The video spreads. Lots of views. But the comments are all about Ria, not the kids' dancing. \"Which agency?\" \"Why'd they get cut?\" Ria asks for it to be taken down. Two families pull their kids from next term's class."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.countcard) K.bag.ITEMS.countcard = { ic: "🩰", n: ["여덟 박자 카드", "The eight-count card"], price: 0, buff: 10, d: ["리아가 아이들에게 나눠 주는 박자 카드. '원, 투, 쓰리, 포.' 들고 있으면 10분 동안 XP +10%.", "The beat card Ria hands out to the kids: \"One, two, three, four.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("nod:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("nodebut:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🩰 밤 열한 시 관저동 놀이터, 리아가 혼자 칼 같은 춤을 춘다. 노래가 끝나자 연습생 시절 사진을 보다 앱을 지운다.", "🩰 11 p.m. on a Gwanjeo-dong playground, Ria dances alone, razor-sharp. When the song ends, Ria looks at trainee-days photos, then deletes the app."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "nodebut"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("countcard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("데뷔 없는 무대", "A Stage Without a Debut"));
      if (good) K.life?.add?.("social", 8);
      K.emit("noDebut", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🩰", color: "#fecdd3", t: L("데뷔 없는 무대", "A Stage Without a Debut"), m: L(`${S.step + 1}/${N}장, 관저동 놀이터, 고등학교, 청소년 문화의 집`, `Chapter ${S.step + 1}/${N}, A Gwanjeo-dong playground, high school and youth culture center`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "nodebut"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🩰 데뷔 없는 무대", "🩰 A Stage Without a Debut"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관저 청소년 문화의 집 게시판에 새 시간표. '수요일 초등 춤반, 강사 리아. 박자 못 세도 됨.'", "A new timetable on the Gwanjeo youth culture center board: \"Wednesday elementary dance class, instructor Ria. Can't count beats? That's fine.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안, 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan or Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orno:" + S.step + a) - mix("orno:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "nodebut-done";
            p.append(el("p", null, res.gift ? L("리아가 박자 카드 한 장을 건넨다. \"애들한테 주는 거예요. 박자 놓치면 이거 보고 다시 세요.\"", "Ria hands over a beat card. \"I give these to the kids. If you lose the beat, look at this and count again.\"") : L("리아가 컵라면 두 개를 들고 온다. \"그날 아무것도 안 물어봐 줘서 고마웠어요. 이번엔 제가 사요.\"", "Ria shows up with two cup noodles. \"Thanks for not asking anything that night. My treat this time.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.noDebut = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
