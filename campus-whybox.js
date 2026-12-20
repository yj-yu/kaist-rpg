/* campus-whybox.js: ❔ 왜요 우체통. 도룡동 아파트 앞에 동네 아이들 질문을 받는 빨간 질문함을 세운 은퇴 연구원 하 박사님(지어낸 인물)과, 밀린 답장을 함께 쓰는 시내 이야기 다섯 장.
   - 버스로 도룡 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 꽉 찬 질문함, 2장 하늘은 왜 파래요, 3장 모르는 질문, 4장 기다리는 아이, 5장 질문 잔치. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 old_loupe(박사님이 준 돋보기, 버프).
   이벤트 whyBox {step, good, done, warm}
   API: KRPG.whyBox = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.whybox.v1"  끄기 ?whybox=0, 시험 ?whyboxany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]whybox=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.whybox.v1", ANY = /[?&]whyboxany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["도룡동 아파트 정문 옆, 우체통처럼 생긴 빨간 상자에 \"왜요 우체통\"이라고 쓰여 있다. 입구까지 쪽지가 꽉 찼다. 돋보기를 든 박사님이 쪽지 하나를 펴며 웃는다. \"연구소 그만두고 시작했는데, 답장이 석 달 밀렸어.\"", "Next to a Doryong-dong apartment gate stands a red box shaped like a mailbox, labeled \"Why? Mailbox.\" Notes are stuffed to the slot. A retired researcher with a magnifier unfolds one and smiles. \"I started this after leaving the institute. Now I'm three months behind on replies.\""],
      [[["질문 쪽지 몇 장을 같이 읽어 본다", "Read a few question notes together"], 1, ["\"달은 왜 따라와요?\" \"모기는 왜 나만 물어요?\" 하 박사님이 소리 내어 웃는다. \"이게 제일 어려운 연구 과제야.\"", "\"Why does the moon follow me?\" \"Why do mosquitoes only bite me?\" Dr. Ha laughs out loud. \"Hardest research problems I've ever had.\""]],
       [["쪽지를 하늘, 동물, 몸, 기타로 나눠 쌓는다", "Sort the notes into sky, animals, body, and other"], 1, ["네 무더기가 생긴다. 동물 무더기가 제일 높다. 박사님: \"같은 질문이 여섯 개네. 한 번에 답할 수 있겠어.\"", "Four piles. Animals is the tallest. Dr. Ha: \"Six of the same question. One answer covers them all.\""]],
       [["어려운 질문은 빼자고 한다", "Suggest skipping the hard ones"], 0, ["박사님이 쪽지를 도로 접는다. \"어려운 게 제일 좋은 질문이야.\"", "Dr. Ha folds the note back up. \"The hard ones are the best questions.\""]]]],
    [["맨 위 쪽지: \"하늘은 왜 파래요? 3학년 서윤.\" 박사님: \"빛이 흩어진다고 쓰면 3학년이 알아들을까.\"", "Top note: \"Why is the sky blue? Seoyun, 3rd grade.\" Dr. Ha: \"If I write 'light scatters,' will a third grader get it?\""],
      [[["물컵에 우유 몇 방울을 타고 손전등을 비추는 실험을 답장에 적는다", "Write a reply that's an experiment: a few drops of milk in water, lit by a flashlight"], 1, ["옆에서 보면 물이 파르스름하고, 반대편 불빛은 노랗다. 박사님이 답장 끝에 쓴다. \"하늘도 이렇게 생긴 커다란 컵이야.\"", "From the side the water looks bluish, and the light through it looks yellow. Dr. Ha ends the reply: \"The sky is a giant cup just like this.\""]],
       ["friend", 1, ["친구가 햇빛이 공기 알갱이에 부딪혀 파란빛만 튕겨 나가는 그림을 그려 온다. 박사님이 그림을 답장에 붙인다. \"내 글보다 낫네.\"", "Your friend draws sunlight bumping into air bits and only the blue bouncing away. Dr. Ha pastes it into the reply. \"Better than my writing.\""]],
       [["백과사전 설명을 그대로 옮겨 적자고 한다", "Suggest copying the encyclopedia explanation"], 0, ["\"레일리 산란\"이라는 말이 첫 줄에 나온다. 박사님이 고개를 젓는다. \"서윤이가 여기서 덮겠다.\"", "\"Rayleigh scattering\" appears in the first line. Dr. Ha shakes their head. \"Seoyun stops reading right here.\""]]]],
    [["다음 쪽지: \"고양이는 왜 상자를 좋아해요?\" 박사님이 한참 들여다본다. \"이건 나도 정확히 몰라.\"", "Next note: \"Why do cats love boxes?\" Dr. Ha stares at it a long while. \"I honestly don't know this one.\""],
      [[["모른다고 솔직히 쓰고, 고양이가 언제 상자에 들어가는지 같이 관찰해 보자고 쓴다", "Write honestly that you don't know, and invite the kid to observe when the cat gets in the box"], 1, ["답장 마지막 줄: \"박사도 모르는 게 많단다. 네가 알아내면 나한테 알려 줘.\" 일주일 뒤 관찰 일지가 우체통에 들어온다.", "The reply's last line: \"Even a doctor doesn't know lots of things. If you find out, tell me.\" A week later an observation diary turns up in the box."]],
       [["연구단지에서 동물 행동을 공부하는 이웃에게 물어보러 간다", "Go ask a neighbor in the research district who studies animal behavior"], 1, ["이웃 연구원이 \"좁은 곳이 안전하다고 느껴서일 거예요, 아마도\" 하고 웃는다. 박사님이 '아마도'에 밑줄을 긋는다.", "The neighbor says, \"Probably because tight spaces feel safe. Probably.\" Dr. Ha underlines 'probably.'"]],
       [["그럴듯하게 지어서 쓰자고 한다", "Suggest making up something plausible"], 0, ["박사님이 펜을 내려놓는다. \"그건 답장이 아니라 거짓말이지.\"", "Dr. Ha sets the pen down. \"That's not a reply, that's a lie.\""]]]],
    [["매주 같은 글씨가 있다. \"답장 언제 와요? 지호.\" 벌써 다섯 장째다. 지호 질문은 맨 아래 깔려 있었다.", "The same handwriting every week: \"When's my reply coming? Jiho.\" That's the fifth one. Jiho's question was buried at the very bottom."],
      [[["우체통에 '답장은 토요일마다'라고 적고, 받은 쪽지마다 '받았어요' 도장을 찍어 돌려준다", "Write 'Replies every Saturday' on the box and stamp 'Received' on each note returned"], 1, ["다음 날 지호가 도장 찍힌 쪽지를 흔들며 경비실 앞을 뛰어간다. \"받았대!\"", "Next day Jiho runs past the guardhouse waving the stamped note. \"They got it!\""]],
       [["지호 질문부터 꺼내 오늘 바로 답한다", "Dig out Jiho's question and answer it today"], 1, ["\"지렁이는 비 오면 왜 나와요?\" 박사님이 답장을 쓰고 아파트 우편함에 직접 넣는다. 저녁에 지호가 지렁이 그림을 보낸다.", "\"Why do worms come out when it rains?\" Dr. Ha writes the reply and drops it in Jiho's apartment mailbox. That evening Jiho sends back a worm drawing."]],
       [["밀린 걸 한 달 뒤에 몰아서 쓰자고 한다", "Suggest catching up all at once next month"], 0, ["박사님이 다섯 번째 쪽지를 오래 본다. \"한 달이면 지호한텐 일 년이야.\"", "Dr. Ha looks at the fifth note a long time. \"A month is a year to Jiho.\""]]]],
    [["토요일 오후, 아파트 놀이터에서 '질문 잔치'가 열린다. 아이들 스무 명이 돗자리에 앉아 있다. 박사님이 가방에서 쪽지 묶음을 꺼낸다.", "Saturday afternoon, a 'question party' at the apartment playground. Twenty kids sit on mats. Dr. Ha pulls a bundle of notes from a bag."],
      [[["질문을 하나씩 읽고, 아이들이 먼저 답을 짐작해 보게 한다", "Read each question aloud and let the kids guess an answer first"], 1, ["\"달은 왜 따라와요?\" \"달이 우리를 좋아해서!\" \"너무 멀어서!\" 박사님이 두 번째 아이를 가리킨다. 놀이터가 들썩인다.", "\"Why does the moon follow me?\" \"Because it likes us!\" \"Because it's so far away!\" Dr. Ha points at the second kid. The playground erupts."]],
       [["가장 좋은 질문을 뽑아 '이달의 질문' 상을 준다", "Pick the best question and give a 'Question of the Month' award"], 1, ["상은 \"모기는 왜 나만 물어요?\"에게 간다. 받은 아이가 팔을 긁으며 웃는다.", "The award goes to \"Why do mosquitoes only bite me?\" The winner laughs, scratching an arm."]],
       [["박사님이 한 시간 강의를 하자고 한다", "Suggest Dr. Ha give an hour-long lecture"], 0, ["십 분 만에 미끄럼틀 쪽으로 아이들이 하나둘 사라진다.", "Within ten minutes kids start drifting to the slide."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.old_loupe) K.bag.ITEMS.old_loupe = { ic: "❔", n: ["박사님의 돋보기", "Dr. Ha's magnifier"], price: 0, buff: 10, d: ["하 박사님이 연구소 시절부터 쓰던 작은 돋보기. \"질문은 가까이 봐야 보여.\" 들고 있으면 10분 동안 XP +10%.", "The small magnifier Dr. Ha used since the institute days. \"Questions show up when you look closely.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("why:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("whybox:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("❔ 도룡동 아파트 앞 빨간 질문함이 쪽지로 터질 것 같다.", "❔ A red question box outside a Doryong-dong apartment is bursting with notes."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "whybox"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("old_loupe", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("왜요 우체통", "The Why? Mailbox"));
      if (good) K.life?.add?.("social", 8);
      K.emit("whyBox", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "❔", color: "#f87171", t: L("왜요 우체통", "The Why? Mailbox"), m: L(`${S.step + 1}/${N}장, 도룡 신성`, `Chapter ${S.step + 1}/${N}, Doryong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "whybox"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("❔ 왜요 우체통", "❔ The Why? Mailbox"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("도룡동 왜요 우체통에 \"답장은 토요일마다\"라고 쓰여 있다. 아이 하나가 쪽지를 넣고 우체통에 귀를 대 본다.", "The Why? Mailbox in Doryong-dong reads \"Replies every Saturday.\" A kid drops in a note and presses an ear to the box."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orwh:" + S.step + a) - mix("orwh:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "whybox-done";
            p.append(el("p", null, res.gift ? L("잔치가 끝나고 박사님이 작은 돋보기를 건넨다. \"다음 질문은 네가 받아 줘. 가까이 봐야 보여.\"", "After the party Dr. Ha hands you a small magnifier. \"You take the next questions. You have to look closely.\"") : L("박사님이 쪽지 묶음을 가방에 넣고 손을 흔든다. 우체통에 벌써 새 쪽지가 하나 꽂혀 있다.", "Dr. Ha packs the notes away and waves. A new note is already sticking out of the box.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.whyBox = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
