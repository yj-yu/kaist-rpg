/* campus-sorryletter.js: 📃 변명 없는 편지. 노은동 중학교 3학년 하건(지어낸 인물)은 작년에 같은 반 소윤을 따돌린 무리에 있었다. 소윤은 전학을 갔다. 학교폭력 심의 뒤 하건은 노은 도서관에서 봉사 서른 시간과 반성문을 받았다. 주인공은 같은 도서관의 봉사자다. 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 베낀 반성문, 2장 보내고 싶은 메시지, 3장 옛 무리의 단톡방, 4장 소윤의 대답, 5장 반년 뒤. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 plainpage(줄 없는 편지지, 버프).
   이벤트 sorryLetter {step, good, done, warm}
   API: KRPG.sorryLetter = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.sorryletter.v1"  끄기 ?sorryletter=0, 시험 ?sorryletterany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]sorryletter=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.sorryletter.v1", ANY = /[?&]sorryletterany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은 도서관 봉사자 휴게실. 하건이 휴대폰을 보며 반성문을 쓴다. 화면엔 '반성문 예시 잘 쓰는 법'. '저의 경솔한 행동으로 인해 피해 학생에게 깊은 상처를...' 하건이 당신에게 종이를 내민다. \"이 정도면 돼요? 내일까지 내야 돼요.\"", "The volunteers' lounge at Noeun Library. Hageon is writing a letter of reflection while reading a phone: \"How to write a good reflection letter: examples.\" \"Due to my thoughtless actions, I caused deep hurt to the affected student...\" Hageon hands you the page. \"Is this good enough? It's due tomorrow.\""],
      [[["예시 말고, 그때 실제로 무슨 일이 있었는지 하건 말로 한 줄씩 적어 보자고 한다", "Suggest dropping the template and writing, one line at a time in Hageon's own words, what actually happened"], 1, ["하건이 한참 펜을 돌린다. 그러다 쓴다. '단톡방에서 소윤이 사진에 웃는 이모티콘 붙였다. 세 번.' '급식실에서 소윤이 앉으면 일어났다. 다 같이.' 다섯 줄. 예시보다 훨씬 짧다. 하건이 종이를 내려다본다. \"이렇게 쓰니까 진짜 나쁜 애 같아요.\" 펜을 내려놓지 않는다.", "Hageon spins the pen for a long time, then writes. \"In the group chat I put laughing emojis on Soyun's photo. Three times.\" \"In the cafeteria, when Soyun sat down, we got up. All of us.\" Five lines, much shorter than the template. Hageon stares at the page. \"Written like this, I sound like a really bad kid.\" Hageon doesn't put the pen down."]],
       [["반성문 대신, 소윤 자리에서 그 다섯 달이 어땠을지를 먼저 생각해 보자고 한다", "Before the letter, suggest thinking first about what those five months were like from Soyun's seat"], 1, ["\"소윤이 자리요?\" 하건이 도서관 창밖을 본다. \"아침마다 교실 문 열 때... 오늘은 누가 웃을까.\" 하건 목소리가 작아진다. \"저는 그냥 따라 웃은 거라고 생각했는데. 소윤이한텐 따라 웃은 애가 없었겠네요. 다 웃은 거지.\"", "\"From Soyun's seat?\" Hageon looks out the library window. \"Every morning, opening the classroom door... who's going to laugh today.\" Hageon's voice gets smaller. \"I thought I was just laughing along. But for Soyun, nobody was laughing along. Everybody was just laughing.\""]],
       [["문장을 다듬어 더 진심 있어 보이게 고쳐 준다", "Polish the sentences so the letter sounds more sincere"], 0, ["반성문이 매끄러워진다. 하건이 고맙다고 한다. 일주일 뒤 상담 선생님이 반성문을 돌려준다. 빨간 펜으로 한 줄. '이건 누가 써도 똑같은 글이야.' 하건이 종이를 구겨 가방에 넣는다.", "The letter reads smoothly now. Hageon thanks you. A week later the counselor hands it back with one line in red pen: \"Anyone could have written this.\" Hageon crumples it into a bag."]]]],
    [["하건이 휴대폰을 보여 준다. 소윤 계정. 아직 차단은 안 됐다. 메시지 창에 써 놓은 글. '소윤아 미안해. 진짜로. 답장해 줘.' \"지금 보낼까요? 직접 사과하는 게 제일 좋다잖아요.\"", "Hageon shows you a phone. Soyun's account, not blocked yet. A message drafted in the chat box: \"Soyun I'm sorry. Really. Please reply.\" \"Should I send it now? They say apologizing directly is best.\""],
      [[["소윤이 사과를 받을 준비가 됐는지는 소윤이 정할 일이라고 말하고, 학교 상담 선생님을 통해 먼저 물어보자고 한다", "Say whether Soyun is ready for an apology is Soyun's call, and suggest asking first through the school counselor"], 1, ["하건이 메시지를 지운다. 상담 선생님에게 문자를 보낸다. '소윤이한테 사과하고 싶은데, 소윤이가 원하는지 물어봐 주실 수 있어요?' 답이 온다. '물어볼게. 시간이 걸릴 수도 있고, 싫다고 할 수도 있어. 그래도 괜찮아?' 하건이 오래 생각하고 쓴다. '네.'", "Hageon deletes the message and texts the counselor: \"I want to apologize to Soyun. Could you ask if Soyun wants that?\" The reply comes: \"I'll ask. It might take a while, and the answer might be no. Is that okay?\" Hageon thinks a long time, then types, \"Yes.\""]],
       [["'답장해 줘'라는 말이 소윤에게 무엇을 요구하는지 같이 생각해 보자고 한다", "Suggest thinking together about what \"please reply\" asks of Soyun"], 1, ["\"답장해 달라는 거요? 그냥...\" 하건이 멈춘다. \"아. 소윤이가 또 저한테 뭘 해 줘야 되는 거네요.\" 하건이 마지막 줄을 지운다. 그리고 메시지 전체를 지운다. \"사과도 제가 편하자고 하는 거면 안 되겠다.\"", "\"Asking for a reply? It's just...\" Hageon stops. \"Oh. That means Soyun has to do something for me again.\" Hageon deletes the last line, then the whole message. \"If I'm apologizing so I feel better, that's not it.\""]],
       [["진심이면 통한다고, 지금 바로 보내라고 한다", "Say sincerity gets through, so send it right now"], 0, ["전송. 읽음 표시가 뜬다. 답은 없다. 한 시간 뒤 하건 계정이 차단된다. 다음 날 소윤 부모가 학교에 전화한다. 가해 학생이 연락했다고. 하건이 상담실에 불려 간다. \"저는 사과한 건데요.\"", "Sent. It shows as read. No reply. An hour later Hageon's account is blocked. The next day Soyun's parents call the school: the student who bullied Soyun made contact. Hageon is called to the counseling office. \"But I was apologizing.\""]]]],
    [["하건 휴대폰이 울린다. 옛 무리의 단톡방. '하건 요즘 도서관에서 착한 척함 ㅋㅋ' '소윤이 전학 간 데서도 혼자 다닌다던데' 웃음 이모티콘이 줄줄이. 하건이 화면을 엎는다. \"나가면 다음엔 제가 저 자리예요.\"", "Hageon's phone buzzes. The old crew's group chat. \"hageon playing the good kid at the library lol\" \"heard soyun walks around alone at the new school too\" A string of laughing emojis. Hageon flips the phone over. \"If I leave, next time it's me in that seat.\""],
      [[["나가는 건 하건이 정할 일이지만, 소윤 이야기가 아직 돈다는 건 상담 선생님이 알아야 한다고 말한다", "Say leaving is Hageon's call, but the counselor needs to know Soyun is still being talked about"], 1, ["하건이 캡처를 찍는다. 손이 떨린다. 상담 선생님에게 보낸다. 그리고 단톡방을 나간다. 그날 밤 문자 열두 개. '배신자.' 하건이 하나도 답하지 않는다. 대신 당신에게 쓴다. '무서운데, 작년보다는 덜 무서워요.'", "Hageon takes a screenshot, hands shaking, and sends it to the counselor. Then leaves the chat. That night, twelve texts: \"traitor.\" Hageon answers none of them. Instead, Hageon texts you: \"I'm scared, but less scared than last year.\""]],
       ["friend", 1, ["친구가 하건 옆에 앉는다. \"나도 중학교 때 그 자리에 있어 봤어. 단톡방에서 혼자 아무 말도 안 하는 거, 그것도 하나의 말이더라.\" 하건이 단톡방에 처음으로 쓴다. '소윤이 얘기 그만해.' 읽음 표시 일곱. 아무도 답하지 않는다. 그 뒤로 소윤 이야기는 올라오지 않는다.", "Your friend sits down next to Hageon. \"I was in that seat in middle school. Staying silent in the group chat was its own kind of message.\" For the first time, Hageon writes in the chat: \"Stop talking about Soyun.\" Seven read receipts. Nobody replies. After that, nobody brings Soyun up again."]],
       [["괜히 튀지 말고 그냥 단톡방에 남아 있으라고 한다", "Say don't stand out, just stay in the chat quietly"], 0, ["하건이 단톡방에 남는다. 다음 날 누가 소윤 새 학교 사진을 올린다. 하건 손가락이 웃음 이모티콘 위에서 멈춘다. 누르지는 않았다. 그래도 그 사진은 하건 휴대폰에도 저장돼 있다. 하건이 말한다. \"저 아직 그 무리예요.\"", "Hageon stays. The next day someone posts a photo of Soyun's new school. Hageon's finger hovers over the laughing emoji. Doesn't press it. But the photo is saved on Hageon's phone too. Hageon says, \"I'm still part of that crew.\""]]]],
    [["상담 선생님이 전화로 소윤의 대답을 전한다. '만나고 싶지 않아요. 편지는 받을게요. 답장은 안 할 거예요.' 하건이 도서관 열람실 구석에서 줄 없는 편지지 한 장을 편다. \"뭐부터 써요? 이유부터 써야 되나. 제가 왜 그랬는지.\"", "The counselor calls with Soyun's answer: \"I don't want to meet. I'll accept a letter. I won't reply.\" In a corner of the library reading room, Hageon spreads out a sheet of unlined letter paper. \"Where do I start? Do I explain first? Why I did it?\""],
      [[["이유와 변명은 빼고, 내가 한 일, 그게 소윤에게 어땠을지, 앞으로 할 일만 쓰자고 한다", "Suggest leaving out reasons and excuses, and writing only what Hageon did, what it must have been like for Soyun, and what Hageon will do now"], 1, ["하건이 세 번 쓰고 세 번 찢는다. 네 번째. '내가 한 일: 단톡방 웃음 세 번, 급식실에서 일어난 것, 체육 시간 짝 안 해 준 것. 너는 아침마다 교실 문 열기가 무서웠을 거야. 나는 이제 단톡방에서 나왔고, 우리 학교 또래 상담반에 들어간다. 답장 안 해도 돼.' 하건이 '근데'라는 말을 한 번도 쓰지 않았다는 걸 다 쓰고 나서야 안다.", "Hageon writes three drafts and tears up all three. The fourth: \"What I did: laughing emojis three times in the group chat, getting up in the cafeteria, refusing to be your partner in PE. You must have been scared to open the classroom door every morning. I've left the group chat, and I'm joining our school's peer counseling club. You don't have to reply.\" Only after finishing does Hageon realize the word \"but\" never appears once."]],
       [["편지와 함께, 지금 학교에서 혼자인 아이를 위해 하건이 할 수 있는 일을 하나 정해 실제로 하자고 한다", "Suggest that along with the letter, Hageon pick one thing to do for a kid who's alone at school right now, and actually do it"], 1, ["하건이 정한다. 급식실에서 혼자 먹는 1학년 옆자리에 앉기. 일주일에 세 번. 첫날, 1학년이 놀라서 수저를 떨어뜨린다. 하건이 주워 준다. 아무 말도 안 한다. 둘째 주, 1학년이 먼저 말한다. \"선배, 오늘 반찬 별로죠.\" 하건이 그 이야기를 편지 맨 끝에 한 줄로 쓴다.", "Hageon decides: sit next to a first-year who eats alone in the cafeteria, three times a week. On day one, the first-year is so startled their spoon clatters to the floor. Hageon picks it up and says nothing. In week two, the first-year speaks first: \"Today's side dishes are bad, huh.\" Hageon adds one line about it at the very end of the letter."]],
       [["그때는 분위기 때문이었다고 솔직하게 쓰면 소윤도 이해할 거라고 한다", "Say if Hageon honestly writes that it was the mood back then, Soyun will understand"], 0, ["'그때는 다들 그래서 나도 모르게...' 상담 선생님이 편지를 읽고 하건에게 돌려준다. \"이건 소윤이한테 또 이해해 달라는 편지야.\" 편지는 그 주에 부쳐지지 않는다. 하건이 말한다. \"뭘 써도 변명 같아요.\"", "\"Back then everyone was doing it so I just...\" The counselor reads it and hands it back. \"This letter is asking Soyun to understand you, again.\" It isn't sent that week. Hageon says, \"Whatever I write sounds like an excuse.\""]]]],
    [["반년 뒤. 하건의 봉사 서른 시간은 석 달 전에 끝났다. 그런데 하건은 아직 토요일마다 도서관에 온다. 소윤에게서 답은 없다. 하건이 말한다. \"상담 선생님이 그러는데, 소윤이 새 학교에서 친구 생겼대요. 그 말 듣고 이상하게 울었어요.\"", "Six months later. Hageon's thirty hours of service ended three months ago, but Hageon still comes to the library every Saturday. No word from Soyun. Hageon says, \"The counselor told me Soyun made friends at the new school. When I heard that, I cried, which was weird.\""],
      [[["답이 없는 것도 소윤의 대답이라고 말하고, 하건이 지금 하는 일을 계속 이어 가자고 한다", "Say no reply is also Soyun's answer, and suggest Hageon keep on with what they're doing now"], 1, ["하건이 고개를 끄덕인다. \"알아요. 기다리는 거 아니에요. 그냥 하는 거예요.\" 또래 상담반 명찰이 하건 가방에 달려 있다. 급식실 1학년은 이제 친구 둘이랑 앉는다. 하건 자리는 비었다. 하건이 웃는다. \"그게 맞는 거죠.\"", "Hageon nods. \"I know. I'm not waiting. I'm just doing it.\" A peer counseling club badge hangs from Hageon's bag. The first-year in the cafeteria now sits with two friends; Hageon's seat is empty. Hageon smiles. \"That's how it should be.\""]],
       [["하건이 또래 상담반에서 '단톡방에서 아무 말 안 하는 것도 말이다'를 주제로 이야기해 보자고 한다", "Suggest Hageon lead a peer counseling session on \"staying silent in a group chat is also a message\""], 1, ["3학년 교실 하나, 열두 명. 하건이 칠판에 쓴다. '웃음 이모티콘 하나의 무게.' 자기 이야기를 한다. 이름은 빼고. 끝나고 한 아이가 남는다. \"저 지금 그 단톡방에 있어요. 어떻게 나와요?\" 하건이 의자를 당겨 앉는다.", "One third-year classroom, twelve kids. Hageon writes on the board: \"The weight of one laughing emoji.\" Hageon tells their own story, leaving out names. Afterward, one kid stays behind. \"I'm in a chat like that right now. How do I get out?\" Hageon pulls up a chair."]],
       [["반년이나 지났으니 이제 소윤에게 한 번 만나자고 직접 연락해 보라고 한다", "Say it's been six months, so Hageon should contact Soyun directly and ask to meet"], 0, ["하건이 당신을 본다. \"소윤이가 만나기 싫다고 했어요. 반년 지났다고 그게 바뀌는 건 아니잖아요.\" 하건이 책 수레를 밀고 서가 쪽으로 간다. 그날 하건은 휴게실에 다시 오지 않는다.", "Hageon looks at you. \"Soyun said no to meeting. Six months doesn't change that.\" Hageon pushes the book cart toward the shelves and doesn't come back to the lounge that day."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.plainpage) K.bag.ITEMS.plainpage = { ic: "📃", n: ["줄 없는 편지지", "The unlined letter paper"], price: 0, buff: 10, d: ["하건이 네 번째에 쓴 편지와 같은 종이. 맨 위에 연필로 '근데, 금지.' 들고 있으면 10분 동안 XP +10%.", "The same paper Hageon used for the fourth draft. Penciled at the top: \"No 'but.'\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sor:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("sorryletter:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📃 노은 도서관 봉사자 휴게실, 하건이 휴대폰 속 반성문 예시를 베끼고 있다. \"이 정도면 돼요? 내일까지 내야 돼요.\"", "📃 In the Noeun Library volunteers' lounge, Hageon is copying a reflection letter template from a phone. \"Is this good enough? It's due tomorrow.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "sorryletter"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("plainpage", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("변명 없는 편지", "A Letter Without Excuses"));
      if (good) K.life?.add?.("social", 8);
      K.emit("sorryLetter", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📃", color: "#e9d5ff", t: L("변명 없는 편지", "A Letter Without Excuses"), m: L(`${S.step + 1}/${N}장, 노은 도서관 봉사자 휴게실`, `Chapter ${S.step + 1}/${N}, The Noeun Library volunteers' lounge`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "sorryletter"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📃 변명 없는 편지", "📃 A Letter Without Excuses"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은 도서관 휴게실 게시판에 또래 상담반 모집 쪽지. '웃음 이모티콘 하나의 무게, 같이 이야기해요.'", "A flyer for the peer counseling club on the Noeun Library lounge board: \"The weight of one laughing emoji. Let's talk about it.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orso:" + S.step + a) - mix("orso:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "sorryletter-done";
            p.append(el("p", null, res.gift ? L("하건이 줄 없는 편지지 한 장을 건넨다. \"쌤도 언젠가 쓸 일 있으면, 근데 빼고 써요.\"", "Hageon hands you a sheet of unlined letter paper. \"If you ever need to write one, leave out the 'but.'\"") : L("하건이 말한다. \"대신 써 주지 않아서 다행이었어요. 그랬으면 아직도 베끼고 있었을 거예요.\"", "Hageon says, \"I'm glad you didn't write it for me. Otherwise I'd still be copying.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.sorryLetter = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
