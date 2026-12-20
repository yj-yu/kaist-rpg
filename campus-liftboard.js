/* campus-liftboard.js: 💬 엘리베이터 질문판. 노은 아파트로 이사 온 열네 살 선우(지어낸 인물)가 엘리베이터 거울 옆에 붙인 포스트잇 질문 하나에서 시작해, 말 한마디 없던 한 라인 서른 집이 서로 인사하게 되는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 답 없는 포스트잇, 2장 질문판, 3장 무례한 쪽지, 4장 제일 오래 산 사람, 5장 같은 라인 모임. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 lift_note(질문판 첫 답 포스트잇, 버프).
   이벤트 liftBoard {step, good, done, warm}
   API: KRPG.liftBoard = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.liftboard.v1"  끄기 ?liftboard=0, 시험 ?liftboardany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]liftboard=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.liftboard.v1", ANY = /[?&]liftboardany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은 아파트 엘리베이터. 다섯 명이 탔는데 아무도 말이 없다. 거울 옆에 노란 포스트잇 하나. \"이 엘리베이터 타는 분 중에 고양이 키우는 분 있어요? 1203호.\" 사흘째 답이 없다. 12층에서 교복 입은 아이가 내리며 포스트잇을 힐끗 본다.", "An elevator in a Noeun apartment block. Five riders, total silence. A yellow sticky note by the mirror: \"Does anyone who rides this elevator have a cat? —1203.\" Three days, no answer. A kid in a school uniform gets off at twelve, glancing at the note."],
      [[["포스트잇 아래에 답 쪽지를 붙인다", "Stick a reply underneath the note"], 1, ["\"고양이는 없지만 기숙사에 거위가 있어요.\" 다음 날 그 아래 쪽지가 하나 더 붙어 있다. \"1503호 고양이 있어요. 이름은 두부.\" 그 아래 작은 글씨. \"감사합니다! —1203\"", "\"No cat, but there's a goose at my dorm.\" The next day another note appears below: \"1503 has a cat. Name's Tofu.\" Below that, tiny writing: \"Thank you! —1203\""]],
       [["12층 아이에게 왜 고양이를 찾는지 물어본다", "Ask the kid on twelve why they're looking for a cat"], 1, ["열네 살 선우가 머뭇거린다. \"이사 오기 전 동네에선 길고양이 밥을 줬어요. 여긴 아는 사람이 하나도 없어서요. 고양이 얘기면 말 걸 수 있을 것 같아서.\"", "Fourteen-year-old Seonu hesitates. \"Where I lived before, I fed the street cats. Here I don't know anyone. I thought if it was about cats, I could talk to someone.\""]],
       [["엘리베이터에 쪽지 붙이면 관리소 규정 위반이라고 알려 준다", "Point out that notes in the elevator break building rules"], 0, ["다음 날 포스트잇이 사라졌다. 선우가 거울 옆 빈자리를 한참 본다.", "The next day the note is gone. Seonu stares at the empty spot by the mirror for a while."]]]],
    [["선우가 용기를 낸다. \"포스트잇 말고, 매주 질문 하나씩 붙이면 어떨까요? 다들 답 쓰게.\"", "Seonu works up the nerve. \"Instead of sticky notes, what if we posted one question a week? And everyone could answer.\""],
      [[["관리사무소 허락을 받아 엘리베이터 안에 작은 자석 질문판을 단다", "Get the management office's okay and mount a small magnetic question board in the elevator"], 1, ["관리소장님이 고개를 갸웃하다 웃는다. \"광고만 아니면 돼요. 내가 첫 답 써도 돼요?\" 첫 질문: \"오늘 저녁 뭐 드세요?\" 저녁이 되자 답이 아홉 개. 김치찌개가 넷이다.", "The building manager tilts their head, then smiles. \"As long as it's not ads. Can I write the first answer?\" First question: \"What's for dinner tonight?\" By evening, nine answers. Four say kimchi stew."]],
       ["friend", 1, ["친구가 펜 묶음과 색깔 포스트잇, 그리고 한 달 치 질문을 들고 온다. \"어릴 때 꿈은? 이 동네 제일 맛있는 집은? 요즘 듣는 노래는?\" 선우가 수첩에 옮겨 적는다.", "Your friend brings a bundle of pens, colored sticky notes, and a month of questions. \"What did you want to be as a kid? Best restaurant around here? What song are you into lately?\" Seonu copies them into a notebook."]],
       [["단지 앱 게시판에 질문을 올리자고 한다", "Suggest posting the questions on the complex's app board"], 0, ["앱 게시판 조회수 열한 번, 댓글 0. 선우가 휴대폰을 내린다. \"엘리베이터에선 다들 할 일이 없는데.\"", "Eleven views on the app, zero comments. Seonu lowers the phone. \"In the elevator, nobody has anything else to do.\""]]]],
    [["셋째 주 질문판에 굵은 매직 글씨 쪽지가 붙었다. \"1102호 밤마다 쿵쿵, 이사 가세요.\" 그 아래로 답이 끊겼다. 선우가 쪽지를 들고 울상이다.", "Week three, a note in thick marker appears on the board: \"1102, stomping every night. Move out.\" Answers stop after that. Seonu stands holding the note, close to tears."],
      [[["선우와 질문판 규칙 세 줄을 정해 판 위에 붙인다", "Write three rules for the board with Seonu and post them on top"], 1, ["\"하나, 층수만 쓰기. 둘, 질문, 답, 칭찬만. 셋, 불편한 일은 관리소나 직접 차 한잔.\" 다음 날 1102호 쪽지가 붙는다. \"아이 둘이 뛰어서 죄송해요. 매트 더 깔게요.\" 그 아래 답이 셋 달린다. \"우리 애들도 그래요.\"", "\"One: floor numbers only. Two: questions, answers, compliments only. Three: for problems, go to the office or talk over tea.\" The next day, a note from 1102: \"Sorry, it's our two kids running. We'll add more mats.\" Three replies follow: \"Ours do it too.\""]],
       [["쿵쿵 쪽지 옆에 '층간소음 이야기는 놀이터 벤치에서 차 한잔하며' 초대 쪽지를 붙인다", "Next to the stomping note, post an invitation: 'Let's talk noise over tea on the playground bench'"], 1, ["토요일 오후, 벤치에 1102호와 1002호가 마주 앉는다. 선우가 보리차를 따른다. 십 분 뒤 둘이 아이 학원 이야기를 하고 있다.", "Saturday afternoon, 1102 and 1002 sit across from each other on the bench. Seonu pours barley tea. Ten minutes later they're comparing their kids' after-school classes."]],
       [["시끄러워지기 전에 질문판을 떼자고 한다", "Suggest taking the board down before things get worse"], 0, ["질문판이 떼어진다. 엘리베이터는 다시 조용해진다. 선우는 다시 이어폰을 낀다.", "The board comes down. The elevator goes quiet again. Seonu puts the earbuds back in."]]]],
    [["이번 주 질문: \"이 엘리베이터를 제일 오래 탄 사람은?\" 답이 놀랍다. \"1801호. 1999년 입주. 이 엘리베이터 첫 승객.\" 다들 1801호가 누군지 궁금해한다.", "This week's question: \"Who's ridden this elevator the longest?\" The answer surprises everyone: \"1801. Moved in 1999. This elevator's first passenger.\" Now everyone wants to know who 1801 is."],
      [[["질문판 답을 모아 한 장짜리 '우리 라인 소식지'를 만들어 우편함에 넣는다", "Collect the board's answers into a one-page 'Our Line Newsletter' and drop it in every mailbox"], 1, ["소식지 맨 위에 1801호 이야기. \"입주 첫날 엘리베이터가 멈춰 세 시간 갇혔음. 그때 같이 갇힌 사람이 지금 내 짝꿍.\" 다음 날 엘리베이터에서 처음으로 누가 먼저 말을 건다. \"소식지 보셨어요?\"", "Top story: 1801. \"Got stuck in the elevator three hours on move-in day. The person stuck with me is now my partner.\" The next day, for the first time, someone in the elevator speaks first. \"Did you see the newsletter?\""]],
       [["답 쓴 사람들끼리 토요일 놀이터 벤치에서 만나 보자고 질문판에 적는다", "Write on the board inviting everyone who's answered to meet Saturday on the playground bench"], 1, ["벤치에 일곱이 온다. 서로 층수를 대며 웃는다. \"아, 김치찌개 넷 중 하나!\" 1801호 할아버지가 지팡이를 짚고 온다. \"첫 승객입니다.\" 박수가 터진다.", "Seven people show up, laughing as they trade floor numbers. \"Oh, one of the four kimchi stews!\" The grandpa from 1801 arrives with a cane. \"First passenger, reporting.\" Applause."]],
       [["질문이 바닥났으니 이쯤에서 마무리하자고 한다", "Say the questions have run dry and suggest wrapping up"], 0, ["선우가 고개를 젓지만 말을 못 한다. 질문판 칸이 다음 주부터 비어 있다.", "Seonu shakes their head but can't find words. The board sits empty from the next week on."]]]],
    [["연말. 질문판 마지막 질문: \"이 라인 사람들 한 번 다 같이 볼래요?\" 답 스물여섯 개가 \"네\". 1층 경로당을 빌렸다. 서른 집 중 스물넷이 왔다.", "Year's end. The board's final question: \"Want to all meet once, the whole line?\" Twenty-six answers say yes. They borrow the ground-floor seniors' room. Twenty-four of thirty households come."],
      [[["선우가 처음 찾던 고양이, 1503호 두부를 데려와 달라고 부탁한다", "Ask 1503 to bring Tofu, the cat Seonu was looking for at the very start"], 1, ["1503호 할머니가 바구니를 연다. 두부가 선우 무릎으로 곧장 올라간다. 선우가 얼어붙었다가 웃는다. 할머니가 말한다. \"내가 다리가 아파서 그런데, 가끔 두부 놀아 줄래?\"", "The grandma from 1503 opens a basket. Tofu climbs straight into Seonu's lap. Seonu freezes, then laughs. The grandma says, \"My legs aren't great. Would you come play with Tofu sometimes?\""]],
       [["다들 자기가 쓴 답 쪽지 하나씩 들고 와서 그걸로 자기소개를 하게 한다", "Have everyone bring one of their answer notes and introduce themselves with it"], 1, ["\"저는 김치찌개 1408호예요.\" \"저는 어릴 때 꿈이 우주비행사였던 0703호.\" 웃음이 이어진다. 마지막에 선우가 일어선다. \"저는 1203호, 고양이 찾던 사람이요.\" 다들 그 쪽지를 기억한다.", "\"I'm 1408, kimchi stew.\" \"I'm 0703, wanted to be an astronaut as a kid.\" The laughter keeps going. Last, Seonu stands. \"I'm 1203, the one looking for a cat.\" Everyone remembers that note."]],
       [["모임 공지만 붙이고 당일엔 다른 약속에 간다", "Post the meetup notice, then go to another plan that day"], 0, ["다음 날 질문판에 사진 한 장이 붙어 있다. 스물네 집이 웃고 있다. 거기 없었다.", "The next day, a photo is pinned to the board: twenty-four households smiling. You're not in it."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.lift_note) K.bag.ITEMS.lift_note = { ic: "💬", n: ["질문판 첫 답 포스트잇", "The first answer note"], price: 0, buff: 10, d: ["노은 아파트 엘리베이터 질문판에 붙었던 첫 답 포스트잇. 들고 있으면 10분 동안 XP +10%.", "The first answer sticky note from the Noeun apartment elevator question board. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("lif:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("liftboard:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("💬 노은 아파트 엘리베이터 거울 옆에 답 없는 노란 포스트잇 하나가 붙어 있다.", "💬 A yellow sticky note with no replies sits by the mirror in a Noeun apartment elevator."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "liftboard"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("lift_note", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("엘리베이터 질문판", "The elevator question board"));
      if (good) K.life?.add?.("social", 8);
      K.emit("liftBoard", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "💬", color: "#bef264", t: L("엘리베이터 질문판", "The elevator question board"), m: L(`${S.step + 1}/${N}장, 노은 아파트 엘리베이터`, `Chapter ${S.step + 1}/${N}, Noeun apartment elevator`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "liftboard"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("💬 엘리베이터 질문판", "💬 The elevator question board"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은 아파트 엘리베이터 질문판에 이번 주 질문이 붙어 있다. \"요즘 제일 고마웠던 이웃은?\" 답이 벌써 열둘이다.", "This week's question on the Noeun elevator board: \"Which neighbor are you most grateful for lately?\" Twelve answers already."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orli:" + S.step + a) - mix("orli:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "liftboard-done";
            p.append(el("p", null, res.gift ? L("선우가 질문판 맨 처음 답 쪽지를 떼어 준다. \"거위 쪽지요. 이거 보고 용기 났어요.\"", "Seonu peels off the very first answer note from the board. \"The goose one. That's what gave me the nerve.\"") : L("선우가 엘리베이터 문이 닫히기 전에 손을 흔든다. \"다음 주 질문은 제가 써요.\"", "Seonu waves before the elevator doors close. \"I'm writing next week's question.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.liftBoard = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
