/* campus-bansang.js: 🔉 쿵쿵 소리의 범인. 탄방동 오래된 아파트에서 층간소음 쪽지 싸움이 번지자 민 통장님(지어낸 인물)과 소리를 재고 반상회를 열어 푸는 시내 이야기 다섯 장.
   - 버스로 둔산 탄방(dunsan-tanbang)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 엘리베이터 쪽지, 2장 소리 재기, 3장 범인 둘, 4장 반상회, 5장 한 달 뒤. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 thanks_note(엘리베이터에 붙었던 고마움 쪽지, 버프).
   이벤트 bansang {step, good, done, warm}
   API: KRPG.bansang = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.bansang.v1"  끄기 ?bansang=0, 시험 ?bansangany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]bansang=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.bansang.v1", ANY = /[?&]bansangany=1\b/.test(location.search), PLACE = "dunsan-tanbang";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["탄방동 오래된 아파트 엘리베이터. 거울에 쪽지가 겹겹이 붙어 있다. \"밤 11시마다 쿵쿵, 제발!\" 그 아래 다른 글씨. \"저희 집 아닙니다.\" 또 그 아래. \"그럼 누군데요?\" 같이 탄 통장님이 한숨을 쉰다.", "An elevator in an old Tanbang-dong apartment building. Notes are layered on the mirror: \"Thumping every night at 11, please!\" Below, different handwriting: \"It's not us.\" Below that: \"Then who is it?\" The building's resident rep riding with you sighs."],
      [[["\"무슨 일이에요?\" 하고 묻는다", "Ask, \"What's going on?\""], 1, ["\"7층, 8층이 한 달째 쪽지로 싸워요. 서로 아니래.\" 민 통장님이 쪽지 하나를 떼어 접는다. \"근데 둘 다 거짓말하는 사람들은 아니거든.\"", "\"The 7th and 8th floors have been fighting by note for a month. Each says it's not them.\" Rep Min folds one note. \"And neither of them is the lying type.\""]],
       [["쪽지 날짜와 시각을 휴대폰으로 찍어 둔다", "Photograph the dates and times on the notes"], 1, ["찍어 보니 소리는 늘 밤 11시 언저리다. 통장님이 화면을 보며 \"이상하게 시간이 딱딱 맞네\" 한다.", "The photos show it's always around 11 p.m. Rep Min squints at your screen. \"Strange how exact the timing is.\""]],
       [["남의 아파트 일이라 모른 척한다", "Stay out of it, it's not your building"], 0, ["엘리베이터 문이 닫힌다. 쪽지 한 장이 바닥에 떨어진다.", "The elevator doors close. A note flutters to the floor."]]]],
    [["통장님이 7층 복도에서 기다린다. \"공대생이라며. 소리가 어디서 나는지 알아낼 방법 없을까?\"", "Rep Min is waiting in the 7th-floor hallway. \"You're an engineering student, right? Any way to figure out where the sound comes from?\""],
      [[["밤 11시에 휴대폰 소리 측정 앱으로 층마다 재 본다", "At 11 p.m., measure each floor with a sound meter app"], 1, ["8층보다 7층이, 7층보다 6층이 더 크다. 아래로 갈수록 커진다. 통장님 눈이 동그래진다. \"위가 아니라 아래?\"", "Seventh is louder than eighth, sixth louder than seventh. It grows as you go down. Rep Min's eyes widen. \"Not above, but below?\""]],
       ["friend", 1, ["친구가 벽에 귀를 대 보더니 \"이건 발소리가 아니라 관 울리는 소리야\" 한다. 소리를 따라 계단을 내려가니 지하로 이어진다.", "Your friend presses an ear to the wall. \"That's not footsteps, that's pipes humming.\" Following the sound down the stairs leads to the basement."]],
       [["8층 문을 두드려 직접 물어본다", "Knock on the 8th-floor door and ask"], 0, ["문이 조금 열렸다 닫힌다. \"우리 아니라니까요.\" 통장님이 고개를 젓는다.", "The door opens a crack and shuts. \"I told you, it's not us.\" Rep Min shakes their head."]]]],
    [["지하 기계실. 밤 11시가 되자 급수 펌프가 돌면서 배관이 쿵, 쿵 운다. 그런데 7층에서 재 본 소리에는 다른 박자도 섞여 있었다. 통장님: \"704호에 초등학생이 있는데, 줄넘기 숙제를 한다더라.\"", "The basement machine room. At 11, the water pump kicks on and the pipes thud. But the 7th-floor recording had another rhythm mixed in. Rep Min: \"There's a schoolkid in 704 with jump-rope homework.\""],
      [[["범인이 둘이라는 걸 기록으로 정리해 반상회에서 보여 주자고 한다", "Suggest writing up that there are two causes and showing it at a residents' meeting"], 1, ["펌프 시각, 줄넘기 시각, 층별 소리 크기를 한 장에 그린다. 통장님이 \"이거면 싸움 안 나겠다\" 하며 반상회 공고를 붙인다.", "You chart pump times, jump-rope times, and loudness by floor on one page. \"This will keep it from becoming a fight,\" says Rep Min, posting a meeting notice."]],
       [["관리사무소에 펌프 시간을 낮으로 옮길 수 있는지 먼저 물어본다", "Ask the management office first whether the pump can run in the daytime"], 1, ["관리소장님이 기록을 보고 펌프 시간표를 꺼낸다. \"새벽 물 쓰는 집이 적으니 낮 두 시로 옮겨 볼게요.\"", "The manager studies your notes and pulls out the pump schedule. \"Few homes use water then. Let's try moving it to 2 p.m.\""]],
       [["704호 아이 탓이라고 쪽지를 붙인다", "Post a note blaming the kid in 704"], 0, ["다음 날 쪽지 위에 쪽지가 또 붙는다. \"애 탓 하지 마세요.\" 통장님이 쪽지를 모두 뗀다.", "The next day another note appears on top: \"Don't blame a child.\" Rep Min takes them all down."]]]],
    [["반상회 날. 경로당에 주민 스무 명이 모였다. 8층 어르신은 팔짱을 끼고, 704호 아이 부모는 문가에 서 있다.", "Meeting night. Twenty residents gather in the senior lounge. The 8th-floor elder sits arms crossed; the parents from 704 stand by the door."],
      [[["측정 그래프부터 보여 주며 누구 잘못도 아니라고 말한다", "Show the chart first and say it's nobody's fault"], 1, ["어르신이 그래프를 한참 본다. \"그럼 내가 한 달 동안 엉뚱한 집에 화를 냈네.\" 8층과 7층이 처음으로 마주 보고 웃는다.", "The elder studies the chart a long while. \"So I've been angry at the wrong home for a month.\" The 7th and 8th floors look at each other and laugh for the first time."]],
       [["704호 아이가 매트 위에서 저녁 8시 전에만 줄넘기하도록 다 같이 정하자고 한다", "Propose everyone agree the kid in 704 jumps rope on a mat, before 8 p.m."], 1, ["704호 부모가 고개를 숙인다. 경로당 할머니 한 분이 \"우리 경로당 마당에서 하라\" 하신다. 박수가 나온다.", "The 704 parents bow. A grandma from the lounge says, \"Let the kid use our yard.\" Applause."]],
       [["누가 먼저 쪽지를 붙였는지 따진다", "Argue about who posted the first note"], 0, ["방 안이 다시 시끄러워진다. 통장님이 \"자, 자\" 하며 손을 든다.", "The room gets loud again. Rep Min raises a hand. \"Okay, okay.\""]]]],
    [["한 달 뒤 그 엘리베이터. 거울에 쪽지가 다시 붙어 있다. \"요즘 밤이 조용해요. 고맙습니다. 803호.\" 그 아래 아이 글씨. \"줄넘기 200개 성공! 704호.\"", "A month later, the same elevator. Notes are back on the mirror: \"Nights are quiet now. Thank you. 803.\" Below, a child's writing: \"200 jump-rope skips! 704.\""],
      [[["그 아래에 \"축하해!\" 하고 한 줄 적는다", "Add a line underneath: \"Congrats!\""], 1, ["다음 날 쪽지가 하나 더 늘었다. \"축하해요. 6층.\" 엘리베이터 거울이 칭찬판이 됐다.", "The next day there's another: \"Congrats. 6th floor.\" The elevator mirror has become a praise board."]],
       [["통장님과 쪽지 사진을 찍는다", "Take a photo of the notes with Rep Min"], 1, ["통장님이 사진을 단지 소식지에 싣겠다고 한다. \"제목은 '쿵쿵 소리의 범인'으로.\"", "Rep Min wants the photo in the complex newsletter. \"Headline: 'The culprit behind the thumping.'\""]],
       [["읽고 그냥 내린다", "Read it and get off"], 0, ["문이 닫힌다. 쪽지들이 거울에서 살짝 흔들린다.", "The doors close. The notes flutter on the mirror."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.thanks_note) K.bag.ITEMS.thanks_note = { ic: "🔉", n: ["엘리베이터 고마움 쪽지", "The elevator thank-you note"], price: 0, buff: 10, d: ["탄방동 아파트 엘리베이터 거울에 붙었던 쪽지. \"요즘 밤이 조용해요. 고맙습니다.\" 들고 있으면 10분 동안 XP +10%.", "The note from the Tanbang elevator mirror: \"Nights are quiet now. Thank you.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("ban:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("bansang:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🔉 탄방동 아파트 엘리베이터 앞에서 통장님이 손짓한다.", "🔉 The resident rep waves you over by the Tanbang elevator."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "bansang"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("thanks_note", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("쿵쿵 소리의 범인", "The culprit behind the thumping"));
      if (good) K.life?.add?.("social", 8);
      K.emit("bansang", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🔉", color: "#38bdf8", t: L("쿵쿵 소리의 범인", "The culprit behind the thumping"), m: L(`${S.step + 1}/${N}장, 탄방`, `Chapter ${S.step + 1}/${N}, Tanbang`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "bansang"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🔉 쿵쿵 소리의 범인", "🔉 The culprit behind the thumping"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("탄방동 아파트 엘리베이터 거울은 이제 칭찬판이다. 오늘은 \"택배 들어 줘서 고마워요. 5층.\"이 붙어 있다.", "The Tanbang elevator mirror is a praise board now. Today's note: \"Thanks for carrying my package. 5th floor.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 둔산 탄방에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Dunsan and Tanbang and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orba:" + S.step + a) - mix("orba:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "bansang-done";
            p.append(el("p", null, res.gift ? L("통장님이 엘리베이터에서 803호 쪽지를 떼어 건넨다. \"이건 학생이 받을 몫이야. 803호도 그러래.\"", "Rep Min peels the 803 note off the mirror and hands it to you. \"This one belongs to you. 803 agrees.\"") : L("통장님이 엄지를 세운다. 엘리베이터 문이 조용히 닫힌다.", "Rep Min gives a thumbs-up. The elevator doors close quietly.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.bansang = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
