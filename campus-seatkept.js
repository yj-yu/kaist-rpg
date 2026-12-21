/* campus-seatkept.js: 🪅 비워 둔 자리. 대사동, 열 살 다인(지어낸 인물)이 백혈병 치료를 마치고 일 년 만에 학교로 돌아간다. 머리카락은 아직 짧고, 마스크는 꼭 써야 하고, 체육은 쉬어야 한다. 반 아이들은 다인 자리를 일 년 동안 비워 두었다. 다인은 그게 고맙기도 무섭기도 하다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 중구 남쪽(junggu-south)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 복귀 전날, 2장 쏟아지는 질문, 3장 체육 시간, 4장 감기 철, 5장 일 년. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 seatcard(자리 이름표, 버프).
   이벤트 seatKept {step, good, done, warm}
   API: KRPG.seatKept = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.seatkept.v1"  끄기 ?seatkept=0, 시험 ?seatkeptany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]seatkept=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.seatkept.v1", ANY = /[?&]seatkeptany=1\b/.test(location.search), PLACE = "junggu-south";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["복귀 전날 저녁, 대사동 골목 놀이터. 다인이 털모자를 눌러쓰고 그네에 앉아 있다. 다인 엄마가 멀찍이 서 있다. 다인이 말한다. \"애들이 내 머리 보고 웃으면 어떡해요. 아니면 다 나를 아기처럼 대하면요. 그게 더 싫어요.\"", "The evening before going back, a playground in a Daesa-dong alley. Dain sits on a swing, knit hat pulled down low. Dain's mom stands a little way off. Dain says, \"What if the kids laugh at my hair? Or what if they all treat me like a baby? That'd be worse.\""],
      [[["반 아이들에게 무엇을 어떻게 말할지 다인이 직접 정해서, 담임 함 선생님에게 미리 전하자고 한다", "Suggest Dain decide exactly what to tell the class and how, and pass it to Teacher Ham ahead of time"], 1, ["다인이 종이에 적는다. '1. 옮는 병 아니에요. 2. 머리는 자라는 중. 3. 마스크는 내가 감기 걸리면 안 돼서. 4. 아기 취급 금지.' 함 선생님이 답장을 보낸다. '4번 제일 크게 써서 칠판에 붙일게.'", "Dain writes on paper: '1. It's not catching. 2. Hair is growing back. 3. Mask is so I don't catch colds. 4. No treating me like a baby.' Teacher Ham replies: 'I'll write number 4 biggest and put it on the board.'"]],
       [["아이들 오기 전에 빈 교실에 한 번 가 보자고 한다. 자리가 어디인지 먼저 보게", "Suggest visiting the empty classroom once before the kids arrive, so Dain can see the seat first"], 1, ["방과 후 빈 교실. 창가 셋째 줄 책상에 이름표가 붙어 있다. '다인 자리. 비워 둠.' 아이들 글씨로 빼곡하다. '보고 싶어.' '빨리 와.' 다인이 털모자를 벗었다가 다시 쓴다. \"이거 일 년 동안 붙어 있었어요?\"", "The empty classroom after school. A name card on the third-row desk by the window: 'Dain's seat. Saved.' It's covered in kids' handwriting. 'Miss you.' 'Come back soon.' Dain takes off the hat, then puts it back on. \"This was here the whole year?\""]],
       [["처음엔 아무 말 하지 말고 모자 푹 쓰고 조용히 지내자고 한다. 그럼 아무도 모를 거라고", "Say don't explain anything at first, keep the hat pulled down and stay quiet. Then nobody will notice"], 0, ["첫날, 다인은 모자를 벗지 않는다. 아이들이 수군거린다. 쉬는 시간에 누가 묻는다. \"너 왜 실내에서 모자 써?\" 다인이 대답을 못 한다. 그날 오후, 다인은 보건실에 가서 집에 간다.", "First day, Dain won't take off the hat. Kids whisper. At break, someone asks, \"Why are you wearing a hat inside?\" Dain can't answer. That afternoon Dain goes to the nurse's office and goes home."]]]],
    [["복귀 첫 주. 쉬는 시간마다 질문이 쏟아진다. \"머리 왜 짧아?\" \"아팠어? 얼마나?\" \"그거 옮아?\" 한 아이가 다인 마스크를 툭 건드린다. 다인이 얼어붙는다. 함 선생님이 주인공을 본다.", "First week back. Questions pour in every break. \"Why's your hair short?\" \"Were you sick? How sick?\" \"Is it catching?\" One kid pokes Dain's mask. Dain freezes. Teacher Ham looks at the player."],
      [[["질문 시간을 따로 한 번 만들어, 다인이 답하고 싶은 것만 답하게 하자고 한다. '말하기 싫어요'도 답이라고", "Suggest one dedicated question time where Dain answers only what Dain wants to. 'I don't want to say' counts as an answer too"], 1, ["질문 시간. \"옮아?\" \"아니.\" \"아팠어?\" \"응. 주사 엄청 맞았어.\" \"얼마나?\" \"말하기 싫어.\" 아이들이 고개를 끄덕인다. 마지막 질문. \"그럼 이제 같이 놀 수 있어?\" 다인이 웃는다. \"응.\"", "Question time. \"Is it catching?\" \"No.\" \"Were you sick?\" \"Yeah. Tons of shots.\" \"How many?\" \"Don't want to say.\" The kids nod. Last question: \"So can you play with us now?\" Dain smiles. \"Yeah.\""]],
       [["보건 선생님에게 '면역과 마스크' 짧은 수업을 부탁하자고 한다. 다인 이야기 말고 모두의 이야기로", "Suggest asking the school nurse for a short lesson on 'immunity and masks', framed as everyone's story, not just Dain's"], 1, ["보건 선생님이 손 씻기 형광 물감을 꺼낸다. 아이들 손이 자외선 불빛에 번쩍인다. \"다인이처럼 몸이 회복 중인 친구한테는 이게 방패예요.\" 다음 날부터 반 아이들이 손 씻기 줄을 선다. 다인 마스크를 건드리는 아이는 없다.", "The nurse brings out glow-in-the-dark hand wash paint. Kids' hands flash under the UV light. \"For a friend whose body is still recovering, like Dain, this is a shield.\" From the next day, the class lines up to wash hands. Nobody pokes Dain's mask again."]],
       [["질문 자체를 못 하게 하자고 한다. 아픈 애한테 묻는 건 실례라고 반 전체에 말해서", "Say ban the questions entirely. Tell the whole class it's rude to ask a sick kid things"], 0, ["질문이 멈춘다. 대신 아무도 다인에게 말을 걸지 않는다. 다인 자리 주변이 조용하다. 다인이 엄마에게 말한다. \"애들이 나 피해. 아픈 애라고.\"", "The questions stop. But now nobody talks to Dain at all. It's quiet around Dain's desk. Dain tells Mom, \"The kids avoid me. Because I'm the sick kid.\""]]]],
    [["체육 시간, 피구. 다인은 아직 뛰면 안 된다. 운동장 스탠드에 혼자 앉아 있다. 공이 날아다니고 아이들이 소리 지른다. 다인이 운동화 끈만 만지작거린다. \"구경만 하는 거, 병원에서 일 년 했어요.\"", "PE class, dodgeball. Dain can't run yet. Dain sits alone on the bleachers. Balls fly, kids yell. Dain keeps fiddling with a shoelace. \"Just watching. I did a whole year of that in the hospital.\""],
      [[["함 선생님에게 다인이 할 수 있는 자리, 점수 기록원이나 심판을 맡게 해 달라고 하자고 한다", "Suggest asking Teacher Ham to give Dain a role Dain can do, like scorekeeper or referee"], 1, ["다인이 호루라기를 목에 건다. \"아웃! 너 발 선 넘었어!\" 아이들이 항의한다. 다인이 버틴다. \"심판 말이 법이야.\" 경기가 끝나자 아이들이 다인에게 몰려온다. \"다음 주도 네가 심판 해.\"", "Dain hangs a whistle around their neck. \"Out! Your foot was over the line!\" The kids protest. Dain stands firm. \"The ref's call is law.\" After the game the kids crowd around Dain. \"You ref again next week.\""]],
       ["friend", 1, ["친구가 말한다. \"우리 동아리에 보치아 공 있어. 앉아서도 하는 공놀이야.\" 셋이 운동장 구석에 공을 굴린다. 다인이 하얀 공에 제일 가깝게 붙인다. 피구 하던 아이들이 하나둘 와서 묻는다. \"그거 뭐야? 나도 해도 돼?\" 다인이 규칙을 설명한다. 다인이 선생님이 된다.", "Your friend says, \"My club has boccia balls. It's a ball game you can play sitting down.\" The three of you roll balls in a corner of the field. Dain gets closest to the white ball. One by one, the dodgeball kids wander over. \"What's that? Can I play?\" Dain explains the rules. Dain becomes the teacher."]],
       [["살짝만 뛰는 건 괜찮을 거라고, 피구에 들어가 보자고 한다. 빠지면 더 소외된다고", "Say a little running is probably fine, so join the dodgeball game. Sitting out just isolates Dain more"], 0, ["다인이 피구장에 들어간다. 오 분 뒤 숨이 차서 주저앉는다. 함 선생님이 달려온다. 엄마가 학교로 온다. 그날 밤 다인이 말한다. \"다음부터 체육 시간에 학교 안 갈래.\"", "Dain joins the dodgeball game. Five minutes later, out of breath, Dain sinks to the ground. Teacher Ham runs over. Mom comes to school. That night Dain says, \"I'm not going to school on PE days anymore.\""]]]],
    [["감기 철. 반에 기침 소리가 늘자 다인은 병원 지침대로 집에 있어야 한다. 이번 달만 아흐레째 결석. 진도가 밀린다. 다인이 책상에 엎드려 있다. \"애들이 분수 배운대요. 나는 아직 소수도 몰라요.\"", "Cold season. As coughing spreads through the class, Dain has to stay home per the hospital's guidance. Nine days absent this month alone. Dain's falling behind. Dain lies slumped over a desk. \"They're learning fractions. I don't even know decimals yet.\""],
      [[["짝꿍 소이가 그날 공책을 사진 찍어 보내 주고, 저녁에 영상 통화로 숙제를 같이 하자고 한다", "Suggest that Dain's deskmate Soi photograph the day's notes, and they do homework together over video call in the evening"], 1, ["밤 일곱 시, 화면 둘. 소이가 피자 그림을 그린다. \"이게 사분의 일이야.\" 다인이 따라 그린다. \"그럼 이건 팔분의 삼?\" \"맞아!\" 소이 엄마가 화면 뒤에서 말한다. \"소이가 요즘 수학을 제일 잘 해. 가르치느라.\"", "Seven p.m., two screens. Soi draws a pizza. \"This is one quarter.\" Dain copies it. \"So this is three eighths?\" \"Yes!\" Soi's mom says from behind the screen, \"Soi's been best at math lately. From all the teaching.\""]],
       [["함 선생님과 상의해서 결석하는 날 수업 일부를 화상으로 연결해 듣자고 한다", "Suggest working out with Teacher Ham a way to join part of class by video on absent days"], 1, ["교탁 옆 태블릿에 다인 얼굴. 함 선생님이 묻는다. \"다인아, 이거 몇 분의 몇?\" 다인이 손을 든다. 화면 속에서. \"이분의 일!\" 반 아이들이 태블릿을 향해 박수를 친다. 다인이 집에서 웃는다.", "Dain's face on a tablet next to the teacher's desk. Teacher Ham asks, \"Dain, what fraction is this?\" Dain raises a hand, on screen. \"One half!\" The class claps at the tablet. At home, Dain laughs."]],
       [["밀린 진도는 학습지를 몰아서 밤마다 따라잡자고 한다. 학교 가면 뒤처지면 안 된다고", "Say catch up by cramming workbooks every night. Dain can't fall behind when back at school"], 0, ["학습지 스무 장. 다인이 밤 열한 시까지 앉아 있다. 사흘째 열이 난다. 병원에서 말한다. \"무리하면 안 돼요.\" 학교로 돌아가는 날이 다시 일주일 밀린다.", "Twenty worksheets. Dain stays up until eleven. On day three, a fever. The hospital says, \"No overexertion.\" Going back to school gets pushed back another week."]]]],
    [["복귀 일 년 되는 날. 다인 머리카락이 귀를 덮는다. 엄마가 주인공에게 묻는다. \"반에서 뭘 해 주고 싶대요. 함 선생님이 깜짝 파티를 하재요. 근데 다인이가 주인공 되는 걸 싫어해서.\"", "One year since going back. Dain's hair covers their ears now. Mom asks the player, \"The class wants to do something. Teacher Ham suggested a surprise party. But Dain hates being the center of attention.\""],
      [[["다인에게 먼저 물어보고, 다인이 원하는 방식으로 하자고 한다. 깜짝은 빼고", "Suggest asking Dain first and doing it the way Dain wants. No surprises"], 1, ["다인이 말한다. \"파티 말고, 그냥 다 같이 보치아 하고 싶어요. 그리고 '다인 자리' 이름표 떼도 돼요. 이제 그냥 내 자리니까.\" 이름표를 뗀다. 뒷면에 일 년 치 글씨. 다인이 공책 사이에 끼운다.", "Dain says, \"Not a party. I just want everyone to play boccia together. And you can take down the 'Dain's seat' card. It's just my seat now.\" They take the card down. A year of handwriting on the back. Dain tucks it inside a notebook."]],
       [["반 아이들과 헌혈증을 모아 다인이 치료받은 병원 소아 병동에 보내자고 한다. 다인이 원하면", "Suggest collecting blood donation certificates with the class and sending them to the children's ward where Dain was treated, if Dain wants to"], 1, ["다인이 고개를 끄덕인다. \"나도 그거 받았어요. 누가 줬는지 몰랐는데.\" 반 아이들이 가족들 헌혈증을 모은다. 마흔두 장. 다인이 봉투에 쓴다. '병동 친구들에게. 일 년 뒤엔 학교에서 심판 해.'", "Dain nods. \"I got some of those. Never knew who gave them.\" The class collects certificates from their families. Forty-two. Dain writes on the envelope: 'To my friends on the ward. In a year, you'll be refereeing at school.'"]],
       [["일 년인데 크게 해야 한다며, 강당에서 전교생 앞 축하 행사를 열자고 한다", "Say a year deserves something big, so hold a celebration in the auditorium in front of the whole school"], 0, ["강당. 다인 이름이 현수막에 걸린다. 교장 선생님이 투병 이야기를 읽는다. 다른 반 아이들이 다인을 쳐다본다. 다인이 고개를 숙인다. 다시 '아픈 애'가 된다. 다음 날, 다인이 모자를 쓰고 온다.", "The auditorium. Dain's name on a banner. The principal reads aloud about the illness. Kids from other classes stare. Dain lowers their head, back to being 'the sick kid'. The next day, Dain comes to school in a hat."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.seatcard) K.bag.ITEMS.seatcard = { ic: "🪅", n: ["자리 이름표", "The seat card"], price: 0, buff: 10, d: ["'다인 자리. 비워 둠.' 뒷면에 일 년 치 반 아이들 글씨가 있는 이름표의 사본. 들고 있으면 10분 동안 XP +10%.", "A copy of the card reading \"Dain's seat. Saved.\" with a year of classmates' handwriting on the back. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sea:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("seatkept:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪅 대사동 골목 놀이터, 털모자를 눌러쓴 다인이 그네에 앉아 있다. 내일이 일 년 만의 등교다.", "🪅 At a Daesa-dong alley playground, Dain sits on a swing, knit hat pulled down low. Tomorrow is the first school day in a year."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "seatkept"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("seatcard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("비워 둔 자리", "The Saved Seat"));
      if (good) K.life?.add?.("social", 8);
      K.emit("seatKept", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪅", color: "#fed7aa", t: L("비워 둔 자리", "The Saved Seat"), m: L(`${S.step + 1}/${N}장, 대사동 골목 놀이터와 초등학교`, `Chapter ${S.step + 1}/${N}, A Daesa-dong alley playground and elementary school`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "seatkept"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪅 비워 둔 자리", "🪅 The Saved Seat"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("대사동 초등학교 운동장 구석에 보치아 공 한 세트와 손글씨 상자. '심판 구함. 앉아서 해도 됨.'", "In a corner of the Daesa-dong elementary school field: a set of boccia balls and a handwritten box. \"Referee wanted. Sitting is fine.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 중구 남쪽에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to south Jung-gu and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orse:" + S.step + a) - mix("orse:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "seatkept-done";
            p.append(el("p", null, res.gift ? L("다인이 이름표 사본을 건넨다. \"진짜는 내 공책에 있어요. 이건 복사한 거. 당신 이름도 뒤에 써 놨어요.\"", "Dain hands over a copy of the name card. \"The real one's in my notebook. This is a copy. I wrote your name on the back too.\"") : L("다인이 호루라기를 분다. \"아웃! 농담이에요. 첫날 같이 빈 교실 가 준 거 고마워요.\"", "Dain blows a whistle. \"Out! Just kidding. Thanks for coming to the empty classroom with me.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.seatKept = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
