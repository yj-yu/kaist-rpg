/* campus-lastrow.js: ⌨️ 맨 뒷줄 신입생. 가양동 대학 사회복지학과, 쉰여섯 춘옥(지어낸 인물)이 올봄 신입생이 되었다. 복지관 봉사만 이십 년. 그런데 강의실 맨 뒷줄에서 노트북을 켜는 데 오 분이 걸린다. 첫 조별 과제 단톡방에서 춘옥은 아직 한 마디도 못 했다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 용전, 가양(yongjeon-gayang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 맨 뒷줄, 2장 조별 과제, 3장 공유 문서, 4장 부르는 말, 5장 발표 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 keycap(자판 한 알, 버프).
   이벤트 lastRow {step, good, done, warm}
   API: KRPG.lastRow = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.lastrow.v1"  끄기 ?lastrow=0, 시험 ?lastrowany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]lastrow=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.lastrow.v1", ANY = /[?&]lastrowany=1\b/.test(location.search), PLACE = "yongjeon-gayang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["가양동 대학 강의실, 맨 뒷줄. 춘옥이 노트북 화면을 노려본다. 와이파이 비밀번호 칸이 깜빡인다. 앞줄 학생들은 벌써 필기 중이다. 교수님이 말한다. \"강의 자료는 학습 관리 시스템에 올렸어요.\" 춘옥이 주인공에게 속삭인다. \"학습 관리 뭐요? 나 그냥 종이로 주면 안 되나.\"", "A lecture hall at a university in Gayang-dong, back row. Chunok glares at a laptop screen. The Wi-Fi password field blinks. Students in front are already taking notes. The professor says, \"Lecture slides are on the learning management system.\" Chunok whispers to the player, \"Learning management what? Can't they just hand me paper?\""],
      [[["수업 끝나고 학과 사무실에 가서 신입생 전산 안내를 따로 받을 수 있는지 묻자고 한다", "Suggest going to the department office after class to ask whether there's separate computer orientation for new students"], 1, ["학과 조교가 웃는다. \"작년에도 예순 넘은 분 계셨어요. 매주 화요일 점심에 전산 도움 시간 있어요.\" 춘옥이 수첩에 적는다. '화요일 점심. 비밀번호는 종이에 적지 말 것.' \"적지 말라는 걸 적었네.\"", "The department assistant smiles. \"Last year we had someone over sixty too. There's computer help every Tuesday at lunch.\" Chunok writes in a notebook: 'Tuesday lunch. Don't write passwords on paper.' \"I just wrote down not to write it down.\""]],
       [["오늘은 옆자리 학생에게 와이파이 한 가지만 물어보자고 한다. 하나씩", "Suggest asking the student in the next seat about just the Wi-Fi today. One thing at a time"], 1, ["옆자리 학생이 이어폰을 뺀다. \"아, 이거 학번 쓰시면 돼요.\" 십 초. 연결됐다. 춘옥이 말한다. \"고마워요. 나 춘옥이에요.\" 학생이 웃는다. \"저 다올이요. 같은 조예요, 우리.\"", "The student next door pulls out an earbud. \"Oh, you just use your student ID.\" Ten seconds. Connected. Chunok says, \"Thank you. I'm Chunok.\" The student smiles. \"I'm Daol. We're in the same group, actually.\""]],
       [["나이 들어 물어보면 민폐라고, 집에 가서 혼자 유튜브로 알아보자고 한다", "Say asking at this age is a bother to others, so figure it out alone at home with videos"], 0, ["춘옥이 밤 열두 시까지 영상을 본다. 영상 속 화면이랑 춘옥 화면이 다르다. 결국 강의 자료를 못 연다. 다음 수업, 춘옥은 맨 뒷줄에서 노트북을 켜지 않는다. 그냥 듣는다.", "Chunok watches videos until midnight. The screens in the videos don't match Chunok's. The slides never open. Next class, Chunok doesn't even turn on the laptop in the back row. Just listens."]]]],
    [["첫 조별 과제. '동네 복지 시설 하나를 조사해 발표하기.' 조원 넷, 스무 살 셋과 춘옥. 단톡방엔 이모티콘과 줄임말이 쏟아진다. 'ㄱㄱ' 'ㅇㅋ' '자료조사 누가 함?' 춘옥이 화면을 본다. \"ㄱㄱ가 뭐예요?\"", "First group project: 'Research and present one local welfare facility.' Four members, three twenty-year-olds and Chunok. The group chat floods with emojis and abbreviations. 'gogo' 'k' 'who's doing research?' Chunok stares at the screen. \"What's gogo?\""],
      [[["춘옥이 이십 년 봉사한 가양동 복지관을 조사 대상으로 제안하자고 한다. 아는 사람과 현장을 연결해 줄 수 있다고", "Suggest Chunok propose the Gayang-dong welfare center where Chunok volunteered twenty years, offering to connect the group with people and the site"], 1, ["춘옥이 처음으로 단톡방에 길게 쓴다. '제가 가양동 복지관에서 이십 년 봉사했어요. 관장님 인터뷰 잡을 수 있어요.' 삼 초 뒤. '헐 대박' '선생님 최고' '그걸로 해요!!' 춘옥이 웃는다. \"헐이 좋은 거죠?\"", "For the first time Chunok writes something long in the chat: 'I volunteered twenty years at the Gayang-dong welfare center. I can set up an interview with the director.' Three seconds later: 'whoa no way' 'you're the best' 'let's do that!!' Chunok laughs. \"Whoa is good, right?\""]],
       [["모르는 줄임말은 그냥 물어보자고 한다. 그리고 춘옥도 아는 말로 답하자고", "Suggest just asking about the abbreviations, and replying in words Chunok knows"], 1, ["춘옥이 쓴다. 'ㄱㄱ가 뭐예요?' 다올이 답한다. '고고요! 가자는 뜻.' 춘옥이 쓴다. '그럼 저도 ㄱㄱ.' 조원 하나가 이모티콘을 보낸다. 엄지 척. 춘옥이 따라 보내려다 우는 얼굴을 보낸다. 단톡방이 웃음으로 가득하다.", "Chunok writes: 'What's gogo?' Daol replies: 'It means let's go!' Chunok writes: 'Then me too, gogo.' A teammate sends a thumbs-up emoji. Chunok tries to send one back and sends a crying face. The chat fills with laughter."]],
       [["단톡방에선 조용히 있고, 시키는 일만 하자고 한다. 괜히 끼면 분위기 깬다고", "Say stay quiet in the chat and just do whatever's assigned. Butting in might spoil the mood"], 0, ["춘옥에게 '자료 조사: 인터넷 검색'이 배정된다. 춘옥이 이틀 동안 검색한 걸 손으로 적어 사진을 찍어 보낸다. 아무도 읽지 않는다. 발표 자료엔 춘옥 이름만 들어간다.", "Chunok is assigned 'research: internet search'. Chunok spends two days searching, writes it all out by hand, and sends a photo. Nobody reads it. Only Chunok's name makes it into the slides."]]]],
    [["공유 문서로 보고서를 같이 쓰자고 한다. 춘옥이 링크를 누른다. 화면에 커서가 넷. 다른 사람 글자가 실시간으로 생긴다. 춘옥이 놀라 노트북을 덮는다. \"누가 내 컴퓨터에 들어왔어요!\"", "They decide to write the report together in a shared document. Chunok clicks the link. Four cursors on the screen. Other people's letters appear in real time. Startled, Chunok slams the laptop shut. \"Someone's inside my computer!\""],
      [[["화요일 전산 도움 시간에 공유 문서만 하나 배워 가자고 한다. 춘옥 칸 하나를 직접 써 보면서", "Suggest learning just shared documents at Tuesday's computer help hour, by actually writing Chunok's one section"], 1, ["조교가 춘옥 옆에 앉는다. \"이 색깔 커서가 선생님이에요. 다올이는 초록이고요.\" 춘옥이 '관장님 인터뷰' 칸에 쓴다. 독수리 타법, 이십 분. 다올의 초록 커서가 와서 댓글을 단다. '현장감 미쳤다.' \"미쳤다도 좋은 거죠?\"", "The assistant sits beside Chunok. \"This colored cursor is you. Daol's is green.\" Chunok types into the 'Director interview' section. Hunt and peck, twenty minutes. Daol's green cursor drops by and comments: 'This feels so real, it's crazy.' \"Crazy is good too, right?\""]],
       ["friend", 1, ["친구가 말한다. \"우리 동아리에서 어르신 컴퓨터 교실 하잖아. 단축키 세 개만 알아도 반은 끝나.\" 셋이 카페에 앉는다. '복사, 붙여넣기, 되돌리기.' 춘옥이 손가락에 스티커를 붙인다. 되돌리기를 열 번 누른다. \"이거면 무서울 게 없네. 다 되돌리면 되니까.\"", "Your friend says, \"Our club runs a computer class for older folks. Three shortcuts and you're halfway there.\" The three of you sit in a cafe. 'Copy, paste, undo.' Chunok puts stickers on their fingers and presses undo ten times. \"Nothing to fear now. I can just undo everything.\""]],
       [["춘옥은 손으로 써서 주고, 다올이 대신 쳐 주게 하자고 한다. 그게 빠르다고", "Suggest Chunok write by hand and let Daol type it up. It's faster"], 0, ["다올이 춘옥 손글씨를 옮긴다. 새벽 두 시. 다음 날 다올이 수업에 늦는다. 조원 하나가 단톡방에 쓴다. '다올이 혼자 너무 많이 하는 듯.' 춘옥이 그 글을 읽는다. 답을 못 쓴다.", "Daol types up Chunok's handwriting until two a.m. and is late to class the next day. A teammate writes in the chat: 'Daol's doing way too much alone.' Chunok reads it. Can't reply."]]]],
    [["조 모임, 학교 앞 카페. 다올이 조심스럽게 말한다. \"저기, 저희가 뭐라고 불러야 할지 몰라서요. 선생님이라고 하니까 진짜 선생님 같아서 의견을 못 내겠어요. 부담돼요.\" 춘옥이 커피잔을 내려놓는다.", "Group meeting at a cafe near campus. Daol says carefully, \"Um, we don't know what to call you. When we say 'teacher', it feels like you're an actual teacher, so we can't push back on your ideas. It's a lot of pressure.\" Chunok sets down the coffee cup."],
      [[["서로 부를 말을 같이 정하자고 한다. 춘옥 씨, 동기, 뭐든 다 같이 편한 걸로", "Suggest deciding together what to call each other. Chunok, classmate, whatever feels comfortable for everyone"], 1, ["다올이 말한다. \"춘옥 씨?\" 춘옥이 웃는다. \"좋네. 그럼 나도 다올 씨.\" 조원 하나가 말한다. \"그럼 우리 넷 다 '씨'로 해요.\" 그날부터 단톡방에 '춘옥 씨 ㄱㄱ'가 뜬다. 춘옥이 반대 의견을 들은 첫날이다. \"춘옥 씨, 그 슬라이드는 글자가 너무 많아요.\" \"그래요? 고칠게요.\"", "Daol says, \"Chunok?\" Chunok laughs. \"I like that. Then you're just Daol.\" A teammate says, \"Then all four of us go by first names.\" From that day, 'Chunok gogo' shows up in the chat. It's the first day anyone disagrees with Chunok. \"Chunok, that slide has way too much text.\" \"Does it? I'll fix it.\""]],
       [["춘옥이 먼저 말하자고 한다. 나이는 많아도 이 과목은 처음이니, 틀리면 틀렸다고 말해 달라고", "Suggest Chunok speak first: older, yes, but new to this subject, so please say so when Chunok is wrong"], 1, ["춘옥이 말한다. \"나 이 과목 처음이에요. 봉사는 오래 했어도 이론은 하나도 몰라요. 틀리면 틀렸다고 해 줘요.\" 다올이 바로 말한다. \"그럼 지금 말할게요. 인터뷰 질문 3번, 너무 길어요.\" 다들 웃는다. 춘옥도.", "Chunok says, \"This subject's new to me. I volunteered a long time, but I don't know any of the theory. Tell me when I'm wrong.\" Daol says right away, \"Then I'll say it now. Interview question three is way too long.\" Everyone laughs. Chunok too."]],
       [["춘옥이 나이가 많으니 조장을 맡아서 정리하자고 한다. 그래야 다들 따른다고", "Say Chunok is the oldest, so take the group leader role and run things. That way everyone will follow"], 0, ["춘옥이 조장이 된다. 회의 때마다 다들 고개만 끄덕인다. 아무도 반대하지 않는다. 발표 자료는 춘옥 생각으로만 채워진다. 다올이 단톡방을 나갔다가 다시 들어온다. '실수요.'", "Chunok becomes group leader. At every meeting everyone just nods. Nobody disagrees. The slides fill up with only Chunok's ideas. Daol leaves the group chat, then rejoins. 'Oops, my mistake.'"]]]],
    [["발표 날. 춘옥이 맨 뒷줄에서 일어나 앞으로 나간다. 손에 쥔 리모컨이 떨린다. 다올이 옆에 선다. 슬라이드 첫 장, 가양동 복지관 사진. 춘옥이 주인공을 본다.", "Presentation day. Chunok rises from the back row and walks to the front, remote control trembling in hand. Daol stands alongside. First slide: a photo of the Gayang-dong welfare center. Chunok looks at the player."],
      [[["춘옥이 이론 말고 이십 년 동안 본 한 사람 이야기부터 시작하게 하자고 한다. 다올이 이론으로 이어 받고", "Suggest Chunok start not with theory but with the story of one person seen over twenty years, and Daol pick it up with the theory"], 1, ["\"이십 년 전 복지관에서 처음 만난 할머니가 계세요. 한글을 몰라서 약 봉투를 못 읽으셨어요.\" 강의실이 조용해진다. 다올이 이어 받는다. \"이게 오늘 배운 '접근성'이에요.\" 교수님이 메모한다. 발표가 끝나자 앞줄에서 누가 박수를 친다.", "\"Twenty years ago at the welfare center I met a grandma who couldn't read Hangul, and so couldn't read the labels on their medicine.\" The lecture hall goes quiet. Daol picks it up: \"That's what we learned today as 'accessibility'.\" The professor takes notes. When it ends, someone in the front row starts clapping."]],
       [["리모컨은 다올에게 맡기고, 춘옥은 말에만 집중하자고 한다. 둘이 '다음' 신호만 정해서", "Suggest handing the remote to Daol so Chunok can focus on speaking, with just a 'next' signal agreed between them"], 1, ["춘옥이 고개를 끄덕이면 다올이 넘긴다. 한 번도 안 틀린다. 마지막 장에서 춘옥이 말한다. \"맨 뒷줄에서 시작했는데, 조원들 덕에 여기 서 있어요.\" 다올이 리모컨을 든 채 웃는다. 질문 시간, 첫 질문이 춘옥에게 온다.", "When Chunok nods, Daol advances the slide. Not a single miss. On the last slide Chunok says, \"I started in the back row. Thanks to my teammates, I'm standing here.\" Daol grins, remote in hand. At Q&A, the first question goes to Chunok."]],
       [["떨리면 원고를 그대로 읽자고 한다. 틀리는 것보다 낫다고", "Say if nervous, just read the script straight. Better than making mistakes"], 0, ["춘옥이 원고를 읽는다. 고개를 한 번도 안 든다. 이십 년 이야기는 원고 밖에 있다. 발표가 끝난다. 조용하다. 교수님이 말한다. \"내용은 좋은데, 춘옥 씨 목소리가 안 들렸어요.\"", "Chunok reads the script without looking up once. The twenty years of stories are nowhere in it. The presentation ends. Silence. The professor says, \"Good content, but I couldn't hear Chunok's own voice.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.keycap) K.bag.ITEMS.keycap = { ic: "⌨️", n: ["자판 한 알", "The keycap"], price: 0, buff: 10, d: ["춘옥이 되돌리기 스티커를 붙였던 낡은 자판 한 알. 들고 있으면 10분 동안 XP +10%.", "An old keycap Chunok once stuck an undo sticker on. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("las:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("lastrow:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("⌨️ 가양동 대학 강의실 맨 뒷줄, 쉰여섯 신입생 춘옥이 와이파이 비밀번호 칸을 노려보고 있다.", "⌨️ In the back row of a Gayang-dong university lecture hall, fifty-six-year-old freshman Chunok glares at a Wi-Fi password field."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "lastrow"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("keycap", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("맨 뒷줄 신입생", "The Back Row Freshman"));
      if (good) K.life?.add?.("social", 8);
      K.emit("lastRow", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "⌨️", color: "#c4b5fd", t: L("맨 뒷줄 신입생", "The Back Row Freshman"), m: L(`${S.step + 1}/${N}장, 가양동 대학 강의실`, `Chapter ${S.step + 1}/${N}, A university lecture hall in Gayang-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "lastrow"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("⌨️ 맨 뒷줄 신입생", "⌨️ The Back Row Freshman"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("가양동 대학 학과 사무실 앞에 쪽지. '화요일 점심 전산 도움. 나이 상관없음. 되돌리기는 언제나 됩니다.'", "A note outside the Gayang-dong department office: \"Tuesday lunch computer help. Any age. Undo always works.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 용전, 가양에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yongjeon or Gayang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orla:" + S.step + a) - mix("orla:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "lastrow-done";
            p.append(el("p", null, res.gift ? L("춘옥이 자판 한 알을 건넨다. \"노트북 바꾸면서 하나 뺐어요. 되돌리기 키예요. 무서울 때 쥐어요.\"", "Chunok hands over a keycap. \"Pulled one off when I got a new laptop. It's the undo key. Hold it when you're scared.\"") : L("춘옥이 단톡방을 보여 준다. '춘옥 씨 ㄱㄱ'. \"이제 ㄱㄱ 뜻 알아요. 당신이 처음 물어보라 했잖아요.\"", "Chunok shows you the group chat: \"Chunok gogo\". \"I know what gogo means now. You were the one who told me to ask.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.lastRow = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
