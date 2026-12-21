/* campus-threeseconds.js: ⏳ 기다려 주는 삼 초. 관평 테크노밸리 작은 센서 회사의 스물넷 신입 연구원 온유는 말을 더듬는다. 자기가 만든 센서를 투자 설명회에서 직접 발표하게 된 온유, 편 팀장(모두 지어낸 인물)과 주인공이 "빨리 말하기" 대신 "기다려 주기"를 연습하는 시내 이야기 다섯 장.
   - 버스로 관평 전민(gwanpyeong-jeonmin)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 첫 연습, 2장 온유가 고르는 방법, 3장 연습 청중, 4장 설명회의 여덟 초, 5장 회의 규칙. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 demo_box(온유의 센서 상자, 버프).
   이벤트 threeSeconds {step, good, done, warm}
   API: KRPG.threeSeconds = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.threeseconds.v1"  끄기 ?threeseconds=0, 시험 ?threesecondsany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]threeseconds=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.threeseconds.v1", ANY = /[?&]threesecondsany=1\b/.test(location.search), PLACE = "gwanpyeong-jeonmin";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관평 테크노밸리, 직원 열두 명짜리 센서 회사 회의실. 학교 선배 소개로 발표 연습을 봐 주러 왔다. 신입 연구원 온유가 화면 앞에 선다. \"이, 이 센서는...\" 첫 소리에서 말이 멈춘다. 입이 열린 채 소리가 안 나온다. 편 팀장이 얼른 받는다. \"센서는 물이 새는 걸 미리 알려 줍니다, 그치?\" 온유가 고개를 끄덕이고 바닥을 본다.", "A meeting room at a twelve-person sensor company in Gwanpyeong Techno Valley. A senior from school asked you to watch a presentation rehearsal. New researcher Onyu stands at the screen. \"Th-this sensor...\" The words stop at the first sound, mouth open, nothing coming out. Team lead Pyeon jumps in. \"The sensor warns you before a pipe leaks, right?\" Onyu nods and looks at the floor."],
      [[["연습이 끝난 뒤 온유에게 따로, 발표할 때 뭐가 도움이 되는지 묻는다", "After the rehearsal, ask Onyu privately what actually helps when presenting"], 1, ["온유가 잠깐 놀란다. \"그걸 물어본 사람은 처음이에요.\" 자판기 앞에서 천천히 말한다. \"ㅅ 소리가 제일 막혀요. 첫 낱말이요. 근데 제일 힘든 건 사람들이 눈을 피하는 거예요. 그럼 더 막혀요.\"", "Onyu looks surprised for a moment. \"You're the first person to ask.\" By the vending machine, slowly: \"S sounds block the most. First words. But the hardest part is when people look away. Then it blocks more.\""]],
       [["편 팀장에게, 온유 말을 대신 끝내지 말고 그냥 기다려 달라고 부탁한다", "Ask Team Lead Pyeon not to finish Onyu's sentences, just to wait"], 1, ["편 팀장이 머리를 긁는다. \"도와준다고 한 건데.\" 다시 연습. 온유가 막힌다. 편 팀장이 입을 열었다가 꾹 닫는다. 오 초. \"센서는 물이 새기 전에 알려 줍니다.\" 온유가 끝까지 말한다. 팀장이 작게 박수를 친다.", "Pyeon scratches their head. \"I thought I was helping.\" Another run. Onyu blocks. Pyeon opens their mouth, then clamps it shut. Five seconds. \"The sensor tells you before a leak starts.\" Onyu finishes the whole thing. Pyeon claps quietly."]],
       [["설명회가 중요하니 발표는 팀장님이 하시고 온유는 질문만 받자고 한다", "Say the pitch matters too much, so the team lead should present and Onyu should just take questions"], 0, ["편 팀장이 고개를 끄덕인다. \"그게 안전하겠다.\" 온유가 \"네\" 하고 노트북을 닫는다. 그날 저녁 회사 단체방에 온유가 쓴다. '발표 자료 수정본 올립니다.' 자기 이름이 빠진 발표 자료다.", "Pyeon nods. \"That's safer.\" Onyu says \"OK\" and closes the laptop. That evening Onyu posts in the company chat: \"Uploading the revised slides.\" Their own name is no longer on them."]]]],
    [["다음 주, 같은 회의실. 온유가 노트에 적어 온 걸 보여 준다. '내가 해 보고 싶은 것.' 그 아래 몇 줄이 적혀 있다. 편 팀장이 말한다. \"뭐부터 해 볼까?\"", "The next week, same room. Onyu shows you a note headed \"Things I want to try,\" with a few lines below. Pyeon says, \"Where do we start?\""],
      [[["말보다 먼저 시연부터 하자고 한다. 버튼을 눌러 센서가 삑 울리게 한 뒤 말을 시작하는 순서", "Suggest starting with a demo before any words: press the button, let the sensor beep, then speak"], 1, ["온유가 물 묻은 수건을 센서 위에 올린다. 삑. 회의실이 조용해진다. 다들 상자를 본다. 그 틈에 온유가 말을 꺼낸다. \"방금 이 상자가 물을 찾았습니다.\" 첫 낱말이 걸리지 않는다. 온유가 놀라 웃는다. \"눈이 상자로 가 있으니까 덜 무서워요.\"", "Onyu lays a damp towel on the sensor. Beep. The room goes quiet; everyone looks at the box. In that gap Onyu begins. \"This box just found water.\" The first word doesn't catch. Onyu laughs in surprise. \"With everyone's eyes on the box, it's less scary.\""]],
       [["발표 첫머리에 '저는 말을 더듬습니다. 기다려 주시면 끝까지 말합니다'라고 먼저 말하는 걸 연습하자고 한다", "Suggest practicing an opening line: \"I stutter. If you wait, I'll say all of it.\""], 1, ["첫 번째, 열 초 걸린다. 두 번째, 여섯 초. 세 번째에 온유가 말한다. \"이 말을 하고 나니까 숨길 게 없어서 편해요.\" 편 팀장이 노트에 적는다. '첫 장: 온유 소개. 시간 넉넉히.'", "First try: ten seconds. Second: six. On the third, Onyu says, \"Once I've said it, there's nothing left to hide. It's easier.\" Pyeon writes in a notebook: \"Slide one: Onyu's intro. Plenty of time.\""]],
       [["숨을 크게 쉬고 천천히 말하면 괜찮아질 거라고 조언한다", "Advise that if they take a deep breath and speak slowly, it'll be fine"], 0, ["온유가 숨을 크게 들이쉰다. 어깨가 올라간다. 첫 낱말에서 더 오래 막힌다. 온유가 쓴웃음을 짓는다. \"그 말, 초등학교 때부터 들었어요. 숨은 잘 쉬어요.\"", "Onyu takes a big breath. Shoulders rise. The first word blocks even longer. Onyu gives a tight smile. \"I've heard that since elementary school. I breathe just fine.\""]]]],
    [["설명회 사흘 전. 온유가 말한다. \"모르는 사람들 앞에서 한 번은 해 봐야 할 것 같아요. 근데 회사 사람들은 이제 너무 잘 기다려 줘서 연습이 안 돼요.\" 편 팀장이 웃는다.", "Three days before the pitch, Onyu says, \"I think I need to try it once in front of strangers. Everyone at the office waits too well now, so it's not real practice.\" Pyeon laughs."],
      [[["관평 작은도서관 세미나실을 빌려, 동네 사람 몇에게 '발표 듣고 질문 하나씩 해 주기'를 부탁하자고 한다", "Suggest borrowing the Gwanpyeong library seminar room and asking a few neighbors to listen and each ask one question"], 1, ["동네 사람 여섯이 온다. 퇴근한 공단 직원, 고등학생 둘, 은퇴한 연구원. 온유가 \"저는 말을 더듬습니다\"로 시작한다. 고등학생 하나가 질문하다 자기도 막힌다. 둘이 눈이 마주친다. 둘 다 웃는다. 은퇴한 연구원이 말한다. \"센서 설명은 제일 정확했네.\"", "Six neighbors come: an industrial park worker off shift, two high schoolers, a retired researcher. Onyu opens with \"I stutter.\" One high schooler blocks partway through a question too. Their eyes meet. Both laugh. The retired researcher says, \"Best sensor explanation I've heard.\""]],
       ["friend", 1, ["친구가 동아리 사람 여덟을 데려온다. 친구가 미리 한 가지만 부탁해 뒀다. '막혀도 눈 피하지 말고 기다리기.' 온유가 첫 낱말에서 팔 초 막힌다. 여덟 쌍의 눈이 그대로 온유를 본다. 아무도 휴대폰을 꺼내지 않는다. 발표가 끝나자 온유가 말한다. \"이렇게 기다려 주면 무섭지가 않네요.\"", "Your friend brings eight people from their club, having asked them one thing in advance: \"If it blocks, don't look away. Just wait.\" Onyu blocks eight seconds on the first word. Eight pairs of eyes stay right on Onyu. No one reaches for a phone. Afterward Onyu says, \"When people wait like that, it isn't scary.\""]],
       [["혼자 거울 앞에서 막힘 없이 될 때까지 백 번 연습하라고 한다", "Tell them to practice alone in front of a mirror a hundred times until it's smooth"], 0, ["사흘 밤 거울 앞. 거울 앞에선 막히지 않는다. 사람이 없으니까. 설명회 전날 온유가 문자를 보낸다. '거울은 기다려 주는 연습이 안 돼요.'", "Three nights at the mirror. No blocks there, because no one's there. The night before the pitch, Onyu texts: \"A mirror can't teach anyone how to wait.\""]]]],
    [["설명회 날, 관평 컨벤션 센터 작은 방. 투자자 열넷. 온유 차례. 버튼, 삑. 그리고 첫 문장. \"저는...\" 막힌다. 삼 초, 오 초, 팔 초. 맨 앞줄 투자자 하나가 시계를 본다. 편 팀장 옆에 앉은 주인공이 온유와 눈이 마주친다.", "Pitch day, a small room at a Gwanpyeong convention center. Fourteen investors. Onyu's turn. Button, beep. Then the first sentence. \"I...\" It blocks. Three seconds, five, eight. An investor in the front row checks a watch. Sitting beside Pyeon, you meet Onyu's eyes."],
      [[["눈을 피하지 않고 온유를 보며, 천천히 한 번 고개를 끄덕인다", "Keep your eyes on Onyu and nod once, slowly"], 1, ["온유가 그 끄덕임을 본다. 숨이 풀린다. \"저는 말을 더듬습니다. 기다려 주시면 끝까지 말합니다.\" 방이 조용하다. 시계를 보던 투자자가 손을 내리고 의자를 당겨 앉는다. 그다음 십 분, 온유는 몇 번 막히고 매번 끝까지 간다.", "Onyu sees the nod. The breath releases. \"I stutter. If you wait, I'll say all of it.\" The room is quiet. The investor with the watch lowers their wrist and pulls their chair in. For the next ten minutes Onyu blocks a few times and goes all the way through every time."]],
       [["약속한 대로 편 팀장이 센서 상자를 들어 투자자들 쪽으로 천천히 돌려 보이게 한다", "As agreed, have Pyeon lift the sensor box and slowly turn it toward the investors"], 1, ["편 팀장이 상자를 들어 천천히 돌린다. 투자자들 눈이 상자로 간다. 온유가 그 틈에 숨을 고른다. \"이 상자는 물이 새기 사흘 전에 압니다.\" 막힘 없이 나온다. 연습 때 둘이 정해 둔 신호다. 온유가 팀장에게 작게 고개를 숙인다.", "Pyeon raises the box and turns it slowly. The investors' eyes go to it. In that space Onyu steadies. \"This box knows three days before a leak.\" It comes out clean. A signal the two agreed on in rehearsal. Onyu gives Pyeon a small bow."]],
       [["앞줄에서 다음 낱말을 입 모양으로 알려 준다", "Mouth the next word to Onyu from the front row"], 0, ["온유가 입 모양을 본다. 얼굴이 빨개진다. 투자자 몇이 그걸 본다. 온유가 다음 낱말을 말하지만, 그 뒤 질문은 편 팀장이 다 받는다. 온유는 발표 끝까지 바닥을 본다.", "Onyu sees the mouthed word. Their face goes red. A few investors notice. Onyu says the next word, but Pyeon takes every question afterward. Onyu stares at the floor until the end."]]]],
    [["한 달 뒤. 투자자 하나가 회사에 전화를 걸어왔다. \"그 발표에서 제일 믿음 간 대목이 기다려서 들은 답이었어요.\" 회사가 투자를 받는다. 온유가 회의실 화이트보드 앞에 선다. \"제안이 하나 있어요.\"", "A month later. One investor called the company: \"The part of that pitch I trusted most was the answer we waited for.\" The company gets the investment. Onyu stands at the meeting room whiteboard. \"I have a proposal.\""],
      [[["온유가 회의 규칙을 적게 한다. '남의 말 끝을 대신 맺지 않기. 삼 초 기다리기.'", "Let Onyu write a meeting rule: \"Don't finish other people's sentences. Wait three seconds.\""], 1, ["규칙이 화이트보드 맨 위에 붙는다. 첫 주, 편 팀장이 남의 말을 받으려다 세 번 손으로 입을 막는다. 둘째 주, 회의에서 처음으로 막내 디자이너가 끝까지 의견을 말한다. 그 의견이 채택된다.", "The rule goes up at the top of the whiteboard. The first week, Pyeon catches themselves three times, hand over mouth, about to finish someone's sentence. The second week, the youngest designer gets through a whole idea in a meeting for the first time. The idea is adopted."]],
       [["온유가 대전의 말더듬 모임에서 발표 이야기를 나누게 돕는다", "Help Onyu share the pitch story at a Daejeon stuttering support group"], 1, ["모임 방에 열둘이 둘러앉는다. 온유가 시연 버튼부터 누른다. 삑. 모두 웃는다. 열다섯 살 하나가 묻는다. \"팔 초 막혔을 때 무슨 생각 했어요?\" 온유가 답한다. \"누가 고개를 끄덕여 줬어. 그거 하나.\"", "Twelve people sit in a circle. Onyu starts by pressing the demo button. Beep. Everyone laughs. A fifteen-year-old asks, \"What did you think about when you blocked for eight seconds?\" Onyu answers, \"Someone nodded at me. Just that.\""]],
       [["투자도 받았으니 다음 발표부터는 말 잘하는 사람이 맡자고 한다", "Say now that the money's in, someone who speaks smoothly should do future pitches"], 0, ["편 팀장이 망설이다 고개를 끄덕인다. 다음 설명회 발표자 칸에 다른 이름이 적힌다. 온유는 그 칸을 오래 본다. 화이트보드에 붙이려던 종이는 온유 서랍 속에 들어간다.", "Pyeon hesitates, then nods. Another name goes in the presenter slot for the next pitch. Onyu stares at it a long time. The sheet meant for the whiteboard goes into Onyu's drawer."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.demo_box) K.bag.ITEMS.demo_box = { ic: "⏳", n: ["온유의 센서 상자", "Onyu's sensor box"], price: 0, buff: 10, d: ["물 묻은 수건을 올리면 삑 하고 우는 작은 시연용 상자. 들고 있으면 10분 동안 XP +10%.", "A small demo box that beeps when you lay a damp towel on it. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("thr:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("threeseconds:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("⏳ 관평 테크노밸리 작은 센서 회사, 말을 더듬는 신입 연구원 온유가 투자 설명회 발표를 맡았다.", "⏳ At a small sensor company in Gwanpyeong Techno Valley, Onyu, a new researcher who stutters, has been given the investor pitch."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "threeseconds"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("demo_box", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("기다려 주는 삼 초", "Three Seconds of Waiting"));
      if (good) K.life?.add?.("social", 8);
      K.emit("threeSeconds", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "⏳", color: "#fcd34d", t: L("기다려 주는 삼 초", "Three Seconds of Waiting"), m: L(`${S.step + 1}/${N}장, 관평 테크노밸리 센서 회사`, `Chapter ${S.step + 1}/${N}, A sensor company in Gwanpyeong Techno Valley`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "threeseconds"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("⏳ 기다려 주는 삼 초", "⏳ Three Seconds of Waiting"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관평 센서 회사 회의실 화이트보드 맨 위에 붙은 종이. \"남의 말 끝을 대신 맺지 않기. 삼 초 기다리기.\"", "On the meeting room whiteboard at the Gwanpyeong sensor company, a sheet at the very top: \"Don't finish other people's sentences. Wait three seconds.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관평 전민에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanpyeong-Jeonmin and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orth:" + S.step + a) - mix("orth:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "threeseconds-done";
            p.append(el("p", null, res.gift ? L("온유가 시연용 센서 상자 하나를 건넨다. \"남은 시제품이에요. 삑 소리 나면 저 생각해 주세요.\"", "Onyu hands you a spare demo sensor box. \"A leftover prototype. When it beeps, think of me.\"") : L("편 팀장이 회사 스티커 한 장을 건넨다. \"삼 초. 잊지 마.\"", "Pyeon hands you a company sticker. \"Three seconds. Don't forget.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.threeSeconds = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
