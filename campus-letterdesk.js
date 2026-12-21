/* campus-letterdesk.js: 📨 대신 쓰는 편지. 은행동 옛 우체국 자리 앞에서 오십 년 동안 "편지 써 드립니다" 책상을 펴 온 한석 할아버지(지어낸 인물)의 손이 떨리기 시작한다. 글을 모르는 끝순 할머니, 네팔에서 온 비노드, 친구와 싸운 열여섯 해온(모두 지어낸 인물)의 편지를 주인공이 할아버지와 함께 받아 적는 시내 이야기 다섯 장.
   - 버스로 원도심(daeheung-eunhaeng-seonhwa)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 손주에게, 2장 두 나라 글자, 3장 열여섯의 사과, 4장 떨리는 손, 5장 할아버지의 편지. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 desk_stamp(편지 책상 도장, 버프).
   이벤트 letterDesk {step, good, done, warm}
   API: KRPG.letterDesk = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.letterdesk.v1"  끄기 ?letterdesk=0, 시험 ?letterdeskany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]letterdesk=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.letterdesk.v1", ANY = /[?&]letterdeskany=1\b/.test(location.search), PLACE = "daeheung-eunhaeng-seonhwa";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["은행동 옛 우체국 자리 앞, 접이식 책상 하나. 종이판에 '편지 써 드립니다. 값은 마음대로.' 한석 할아버지가 만년필 뚜껑을 연다. 맞은편에 끝순 할머니가 앉는다. \"손주가 군대 갔어. 나는 글을 몰라.\" 할아버지가 종이에 첫 줄을 쓰려다 손을 멈춘다. 손끝이 떨린다. \"자네, 좀 받아 적어 주겠나.\"", "In front of where Eunhaeng-dong's old post office stood: a folding desk with a cardboard sign, \"Letters written for you. Pay what you like.\" Grandpa Hanseok uncaps a fountain pen. Grandma Kkeutsun sits across. \"My grandkid went into the army. I can't write.\" Grandpa Hanseok starts the first line and stops. The fingertips are trembling. \"Would you write it down for me?\""],
      [[["할머니가 하는 말을 고치지 않고, 들리는 그대로 받아 적는다", "Write down exactly what Grandma says, without polishing it"], 1, ["\"밥 잘 묵어라. 춥거든 양말 두 켤레 신어라. 할미는 니 방 이불 볕에 말려 놨다.\" 주인공이 그대로 쓴다. 한석 할아버지가 읽어 주자 할머니가 고개를 끄덕인다. \"그래, 내 말이 맞다. 그 애는 이걸 내 목소리로 읽을 거야.\"", "\"Eat well. If it's cold, wear two pairs of socks. Grandma aired out the quilt in your room.\" You write it word for word. When Grandpa Hanseok reads it back, Grandma nods. \"Yes, that's me. That kid will read it in my voice.\""]],
       [["편지 끝에 할머니가 직접 이름을 쓰실 수 있게, 이름 석 자를 연필로 옅게 써 드린다", "Lightly pencil in Grandma's name so they can trace and sign it themselves at the end"], 1, ["할머니가 연필 자국 위로 볼펜을 천천히 민다. 끝, 순. 세 번째 글자에서 손이 미끄러진다. 그래도 다 쓴다. 할머니가 종이를 들어 본다. \"내 이름을 내 손으로 쓴 건 처음이야.\" 한석 할아버지가 봉투에 우표를 붙인다.", "Grandma slowly pushes a ballpoint over the pencil lines: Kkeut, sun. The pen slips on the last stroke, but they finish. Grandma holds up the page. \"First time I've ever written my name with my own hand.\" Grandpa Hanseok stamps the envelope."]],
       [["군대 가는 손주에게 맞는 멋진 문장으로 다듬어서 쓴다", "Polish it into fine sentences fitting for a grandkid in the army"], 0, ["'사랑하는 손주에게. 늠름한 모습으로 조국을 지키는 너를 응원한다.' 할아버지가 읽어 주자 할머니가 눈만 깜빡인다. \"이게 내 말이야?\" 할머니가 값으로 천 원을 내고 일어선다.", "\"To my dear grandchild. I cheer you on as you bravely defend the nation.\" Grandpa Hanseok reads it back. Grandma just blinks. \"Is that what I said?\" Grandma pays a thousand won and gets up."]]]],
    [["다음 주. 책상 앞에 비노드가 서 있다. 네팔에서 와서 공단에서 일한다. 한국 말은 조금 한다. \"엄마한테 편지. 엄마 한국 글 몰라. 나 네팔 글 잘 못 써. 학교 조금 다녔어.\" 한석 할아버지가 난감한 얼굴로 주인공을 본다.", "The next week, Binod stands at the desk. From Nepal, works at the industrial park, speaks a little Korean. \"Letter to Mom. Mom can't read Korean. I can't write Nepali well. Only a little school.\" Grandpa Hanseok looks at you, at a loss."],
      [[["학교의 네팔 유학생에게 연락해, 비노드가 말하는 걸 네팔 글자로 받아 적어 달라고 부탁한다", "Contact a Nepali student at your school and ask them to write down Binod's words in Nepali script"], 1, ["영상 통화로 유학생이 연결된다. 비노드가 네팔 말로 한참 말한다. 유학생이 화면 너머에서 받아 적고 사진을 보낸다. 둥근 글자들. 비노드가 한 줄을 손가락으로 짚는다. \"이거, '매운 거 먹어도 괜찮아요'.\" 셋이 같이 웃는다.", "The student joins by video call. Binod talks a long while in Nepali. On the other end, the student writes it down and sends a photo: rounded letters. Binod points to a line. \"This one says, 'I can eat spicy food now.'\" All three of you laugh."]],
       [["비노드가 아는 만큼 네팔 글자로 직접 쓰게 하고, 한석 할아버지는 봉투 주소만 한국 쪽에서 맞춰 주게 한다", "Let Binod write in Nepali as much as they can themselves, with Grandpa Hanseok only handling the envelope and address"], 1, ["비노드가 삐뚤빼뚤 네팔 글자를 쓴다. 틀린 글자 위에 줄을 긋고 다시 쓴다. 다섯 줄. 한석 할아버지는 국제 우편 주소 칸을 정성껏 채운다. \"글씨는 서툴러도 자기 손이면 엄마는 알아.\" 비노드가 봉투에 입을 맞춘다.", "Binod writes wobbly Nepali letters, crossing out mistakes and trying again. Five lines. Grandpa Hanseok carefully fills in the international address. \"Clumsy handwriting, but if it's your own hand, your mom will know.\" Binod kisses the envelope."]],
       [["한국어로 쓰면 엄마 주변에 읽어 줄 사람이 있을 거라고 한다", "Say if it's in Korean, someone near Mom will be able to read it to them"], 0, ["한국어 편지가 네팔로 간다. 한 달 뒤 비노드가 휴대폰 메시지를 보여 준다. 엄마가 보낸 사진. 편지를 거꾸로 들고 있다. '아무도 못 읽었대.' 비노드가 웃지만 눈은 웃지 않는다.", "A Korean letter goes to Nepal. A month later Binod shows a message from Mom: a photo of the letter, held upside down. \"Nobody could read it.\" Binod laughs, but not with their eyes."]]]],
    [["토요일 저녁. 교복 입은 해온이 책상 앞을 세 번 지나쳤다가 네 번째에 앉는다. \"친구랑 싸웠어요. 전학 갔어요. 메시지는 차단당했고요. 종이 편지는... 그건 차단 못 하잖아요.\" 해온이 볼펜을 쥐었다 놨다 한다.", "Saturday evening. Haeon, in a school uniform, walks past the desk three times and sits on the fourth. \"I had a fight with my friend. They transferred schools. I'm blocked on messages. But a paper letter, they can't block that.\" Haeon picks up the pen and puts it down, again and again."],
      [[["대신 써 주지 말고, 해온이 쓰는 동안 옆에 앉아만 있겠다고 한다", "Don't write it for them; just say you'll sit beside Haeon while they write"], 1, ["해온이 쓴다. 지운다. 다시 쓴다. 사십 분. 한 장. 첫 줄은 '미안해'가 아니라 '네가 빌려준 이어폰 아직 나한테 있어'다. 한석 할아버지가 슬쩍 보고 웃는다. \"좋은 첫 줄이야. 돌려줄 핑계가 있잖아.\"", "Haeon writes, erases, writes again. Forty minutes, one page. The first line isn't \"I'm sorry\" but \"I still have the earbuds you lent me.\" Grandpa Hanseok glances over and smiles. \"Good first line. Gives you a reason to give them back.\""]],
       ["friend", 1, ["친구가 해온 옆에 앉아 자기 이야기를 한다. \"나도 중학교 때 절교한 애한테 편지 쓴 적 있어. 답은 일 년 뒤에 왔어.\" 해온이 놀란다. \"일 년이요?\" \"응. 근데 왔어.\" 해온이 '답장 안 해도 돼'라고 마지막 줄에 쓴다.", "Your friend sits next to Haeon and shares their own story. \"I wrote a letter to someone I'd cut off in middle school. The reply came a year later.\" Haeon is startled. \"A year?\" \"Yeah. But it came.\" Haeon writes as the last line: \"You don't have to answer.\""]],
       [["한석 할아버지께 사과 편지 잘 쓰는 법대로 멋지게 써 달라고 하자고 한다", "Suggest asking Grandpa Hanseok to write a polished apology the proper way"], 0, ["한석 할아버지가 떨리는 손으로 반듯한 사과문을 쓴다. 해온이 읽고 고개를 끄덕인다. 봉투가 간다. 답은 없다. 해온이 말한다. \"제 말이 아니었으니까요.\"", "With trembling hands, Grandpa Hanseok writes a proper apology. Haeon reads it, nods, and it goes. No answer comes. Haeon says, \"Because the words weren't mine.\""]]]],
    [["한석 할아버지가 만년필을 내려놓는다. 이번 주에만 잉크를 세 번 쏟았다. \"오십 년을 했는데. 이제 손이 말을 안 들어. 책상 접어야겠어.\" 책상 위에 다음 주 예약 쪽지가 넷 붙어 있다.", "Grandpa Hanseok sets down the fountain pen. Spilled ink three times this week alone. \"Fifty years I've done this. Now my hand won't listen. Time to fold up the desk.\" Four sign-up slips for next week are taped to the desk."],
      [[["할아버지가 말로 다듬고 주인공이 손이 되어 받아 적는, 둘이 하는 책상으로 바꾸자고 한다", "Suggest turning it into a two-person desk: Grandpa Hanseok shapes the words aloud and you act as the hand"], 1, ["다음 주 예약 넷. 할아버지가 손님 말을 듣고, 고르고, 주인공에게 불러 준다. \"거기서 쉼표. 그 말은 두 번 써. 손주 이름은 맨 끝에.\" 주인공이 쓴다. 손님이 읽고 운다. 할아버지가 말한다. \"편지는 원래 손이 아니라 귀로 쓰는 거야.\"", "Four bookings the next week. Grandpa Hanseok listens to each person, chooses the words, and dictates to you. \"Comma there. Write that phrase twice. The grandkid's name goes at the very end.\" You write. The customer reads it and cries. Grandpa Hanseok says, \"Letters were always written with the ears, not the hand.\""]],
       [["굵은 붓펜과 손목 받침대를 구해, 할아버지가 짧은 맺음말만은 직접 쓰게 하자고 한다", "Find a thick brush pen and a wrist rest so Grandpa Hanseok can still write the short closing line in their own hand"], 1, ["굵은 붓펜은 떨림을 덜 탄다. 손목을 받침대에 올리고 할아버지가 맺음말을 쓴다. '은행동 편지 책상에서.' 글씨가 조금 흔들린다. 그래도 반듯하다. 할아버지가 붓펜을 들여다본다. \"이런 게 있었으면 진작 썼지.\"", "A thick brush pen shows less tremor. With the wrist on the rest, Grandpa Hanseok writes the closing: \"From the Eunhaeng-dong letter desk.\" A little shaky, but straight. Grandpa Hanseok studies the pen. \"If I'd known these existed, I'd have used one long ago.\""]],
       [["무리하지 마시고 이참에 책상을 접고 쉬시는 게 좋겠다고 한다", "Say don't push it, this is a good time to fold the desk and rest"], 0, ["다음 날 책상 자리가 비어 있다. 예약 쪽지 넷이 바람에 날려 골목으로 흩어진다. 끝순 할머니가 와서 빈자리를 한참 보고 돌아간다. 손에 편지 봉투를 쥔 채.", "The next day the desk's spot is empty. The four sign-up slips blow off down the alley. Grandma Kkeutsun comes, stares at the empty spot a long while, and leaves, an envelope still in hand."]]]],
    [["한 달 뒤. 한석 할아버지가 처음으로 손님 자리에 앉는다. \"내 편지도 하나 써 주게.\" 받는 사람은 오십 년 전 이 책상의 첫 손님. 글을 몰라 고향 엄마에게 편지를 맡겼던 스무 살 버스 차장이다. 지금은 어디 사는지 모른다.", "A month later, Grandpa Hanseok sits in the customer's chair for the first time. \"Write a letter for me too.\" The recipient: this desk's very first customer, fifty years ago, a twenty-year-old bus conductor who couldn't write and dictated a letter home to their mom. No one knows where they live now."],
      [[["할아버지 말을 받아 적고, 편지를 책상 위 유리판 밑에 끼워 누구나 읽게 하자고 한다", "Take down Grandpa Hanseok's words and put the letter under the glass on the desk for anyone to read"], 1, ["'그날 자네가 엄마한테 하고 싶은 말을 다 하고 나서, 나한테도 고맙다고 했지. 그 말로 오십 년 책상을 폈네.' 유리판 밑에 편지가 들어간다. 지나가던 사람들이 멈춰 읽는다. 사흘 뒤 일흔 살 할머니 하나가 책상 앞에 선다. \"이거, 저예요.\"", "\"That day, after you'd said everything you wanted to your mom, you thanked me too. On that thanks, I kept this desk open fifty years.\" The letter goes under the glass. Passersby stop to read. Three days later a seventy-year-old grandma stands at the desk. \"That's me.\""]],
       [["끝순 할머니, 비노드, 해온에게 할아버지께 답장을 한 줄씩 써 달라고 하자고 한다", "Suggest asking Grandma Kkeutsun, Binod and Haeon to each write Grandpa Hanseok one line in reply"], 1, ["끝순 할머니는 이름 석 자를 혼자 쓴다. 연필 자국 없이. 비노드는 네팔 글자로 '고마워요'. 해온은 '답장 왔어요. 이어폰 돌려줬어요.' 할아버지가 세 줄을 읽고 안경을 벗는다. \"오십 년 만에 내가 편지를 받네.\"", "Grandma Kkeutsun writes their name alone, no pencil lines. Binod writes \"thank you\" in Nepali. Haeon: \"I got a reply. I gave the earbuds back.\" Grandpa Hanseok reads the three lines and takes off their glasses. \"Fifty years, and finally I'm the one getting letters.\""]],
       [["옛날 사람을 찾는 건 어려우니 그냥 마음속으로 간직하시라고 한다", "Say tracking down someone from so long ago is hard, so just keep it in your heart"], 0, ["할아버지가 고개를 끄덕인다. 편지는 쓰이지 않는다. 책상 위 종이판 '편지 써 드립니다'는 그대로인데, 할아버지 몫의 편지는 끝내 없다.", "Grandpa Hanseok nods. The letter never gets written. The cardboard sign, \"Letters written for you,\" stays up, but there's never one for Grandpa Hanseok."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.desk_stamp) K.bag.ITEMS.desk_stamp = { ic: "📨", n: ["편지 책상 도장", "Letter desk stamp"], price: 0, buff: 10, d: ["한석 할아버지가 봉투마다 찍던 작은 고무 도장. \"은행동 편지 책상\". 들고 있으면 10분 동안 XP +10%.", "The little rubber stamp Grandpa Hanseok pressed on every envelope: \"Eunhaeng-dong Letter Desk.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("let:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("letterdesk:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📨 은행동 옛 우체국 자리 앞 접이식 책상. \"편지 써 드립니다.\" 만년필을 쥔 한석 할아버지 손끝이 떨린다.", "📨 A folding desk where Eunhaeng-dong's old post office stood: \"Letters written for you.\" Grandpa Hanseok's fingertips tremble on the fountain pen."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "letterdesk"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("desk_stamp", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("대신 쓰는 편지", "Letters Written for You"));
      if (good) K.life?.add?.("social", 8);
      K.emit("letterDesk", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📨", color: "#93c5fd", t: L("대신 쓰는 편지", "Letters Written for You"), m: L(`${S.step + 1}/${N}장, 은행동 옛 우체국 자리 앞 편지 책상`, `Chapter ${S.step + 1}/${N}, The letter desk where Eunhaeng-dong's old post office stood`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "letterdesk"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📨 대신 쓰는 편지", "📨 Letters Written for You"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("은행동 편지 책상 유리판 밑에 한석 할아버지의 편지 한 장. 그 옆에 세 사람이 쓴 답장 세 줄.", "Under the glass of the Eunhaeng-dong letter desk: Grandpa Hanseok's letter, and beside it, three one-line replies."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 원도심에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus downtown and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orle:" + S.step + a) - mix("orle:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "letterdesk-done";
            p.append(el("p", null, res.gift ? L("한석 할아버지가 작은 고무 도장을 건넨다. \"이제 자네가 찍게. 손은 자네가 하니까.\"", "Grandpa Hanseok hands you a small rubber stamp. \"You stamp them now. You're the hand.\"") : L("한석 할아버지가 우표 한 장을 건넨다. \"누구한테든 한 통 써 보게.\"", "Grandpa Hanseok hands you a postage stamp. \"Write somebody a letter.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.letterDesk = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
