/* campus-eveningduet.js: 💑 저녁 이중창. 송촌 복지관 노래 교실, 일흔둘 길례 할머니와 일흔다섯 판돌 할아버지(둘 다 지어낸 인물)가 석 달째 옆자리다. 판돌 할아버지는 끝나고 같이 걷자는 말을 석 달째 못 했다. 길례 할머니 쪽 자녀 지현은 "그 나이에 무슨"이라고 한다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 석 달째 옆자리, 2장 첫 산책, 3장 지현, 4장 먼저 간 사람의 사진, 5장 발표회. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 duetsheet(이중창 악보, 버프).
   이벤트 eveningDuet {step, good, done, warm}
   API: KRPG.eveningDuet = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.eveningduet.v1"  끄기 ?eveningduet=0, 시험 ?eveningduetany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]eveningduet=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.eveningduet.v1", ANY = /[?&]eveningduetany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["송촌 복지관 노래 교실이 끝난 오후. 다들 신발을 신는데 판돌 할아버지만 악보를 접었다 폈다 한다. 저쪽에서 길례 할머니가 목도리를 두른다. 판돌 할아버지가 주인공 소매를 잡는다. \"석 달째야. 끝나고 같이 좀 걷자는 말을 못 해. 이 나이에 거절당하면 내일부터 노래 교실 어떻게 나와.\"", "Afternoon, after singing class at the Songchon welfare center. Everyone's putting on shoes, but Grandpa Pandol keeps folding and unfolding a song sheet. Across the room, Grandma Gillye wraps a scarf. Pandol tugs the player's sleeve. \"Three months now. I can't bring myself to ask if we could walk a bit after class. If I get turned down at my age, how do I show up tomorrow?\""],
      [[["거절당해도 노래 교실 짝은 그대로라고, 걷자는 말만 짧게 해 보자고 한다. 대답은 길례 할머니 몫", "Say that even if it's a no, they're still singing partners, so just ask about the walk, short and simple. The answer is Gillye's to give"], 1, ["판돌 할아버지가 문 앞에서 말한다. \"정류장까지 같이 걸으실래요?\" 길례 할머니가 잠깐 본다. \"정류장 말고 공원 한 바퀴면 걷지요.\" 판돌 할아버지가 악보를 떨어뜨린다.", "At the door, Pandol says, \"Would you walk to the bus stop with me?\" Gillye looks for a moment. \"Not the bus stop. A lap of the park, I'll walk.\" Pandol drops the song sheet."]],
       [["다음 주 부를 노래 가사 옆에 한 줄 적어 건네 보자고 한다. 말보다 글이 편하면", "Suggest writing one line next to the lyrics for next week's song and handing it over, if writing is easier than talking"], 1, ["악보 귀퉁이에 삐뚤삐뚤한 글씨. '다음 주 끝나고 공원 한 바퀴 어떠세요.' 다음 주, 같은 악보가 돌아온다. 그 밑에 또박또박. '비 안 오면요.'", "Shaky handwriting in the sheet's corner: 'Next week after class, a lap of the park?' The next week the same sheet comes back. Neat letters underneath: 'If it doesn't rain.'"]],
       [["노래 교실 반장에게 슬쩍 말해서 분위기를 띄워 달라고 하자고 한다", "Suggest quietly asking the class leader to talk it up and set the mood"], 0, ["다음 날 노래 교실 전체가 안다. 누가 박수를 친다. 길례 할머니 얼굴이 굳는다. \"내 일은 내가 듣고 싶었는데요.\" 그날 길례 할머니는 맨 앞줄로 자리를 옮긴다.", "The next day the whole class knows. Someone claps. Gillye's face goes stiff. \"I wanted to hear about my own business myself.\" That day Gillye moves to the front row."]]]],
    [["첫 산책 날. 판돌 할아버지가 새 운동화를 신었다. 길례 할머니는 무릎이 시원찮다고 미리 말해 두었다. 판돌 할아버지가 속삭인다. \"동춘당 공원 끝까지 가서 대청호 쪽 카페까지 가 볼까 하는데.\"", "First walk. Pandol is wearing new sneakers. Gillye already mentioned their knees aren't great. Pandol whispers, \"I was thinking we go all the way through Dongchundang park to a cafe out toward the lake.\""],
      [[["벤치가 자주 있는 짧은 길로 가고, 쉬는 때는 길례 할머니가 정하게 하자고 한다", "Suggest the short path with plenty of benches, and let Gillye decide when to rest"], 1, ["벤치 네 개, 쉬는 것 세 번. 세 번째 벤치에서 길례 할머니가 귤을 꺼낸다. \"빨리 걷자고 안 해서 좋네요. 다들 날 기다리느라 한숨부터 쉬던데.\"", "Four benches, three rests. On the third bench Gillye pulls out tangerines. \"I like that you didn't rush me. Everyone else sighs while they wait.\""]],
       [["걸으면서 서로 좋아하는 노래, 젊을 때 해 보고 싶었던 것을 물어보자고 한다", "Suggest asking each other about favorite songs and what each wanted to do when young, while walking"], 1, ["길례 할머니는 버스 차장 시절 노래를 흥얼거린다. 판돌 할아버지는 배 타는 게 꿈이었다고 한다. \"아직도요?\" \"아직도.\" 둘 다 웃는다. 공원 한 바퀴가 두 바퀴가 된다.", "Gillye hums a song from their bus conductor days. Pandol says they always dreamed of working on a ship. \"Still?\" \"Still.\" They both laugh. One lap of the park becomes two."]],
       [["첫날이니 멋지게, 대청호 카페까지 택시 타고 가서 비싼 케이크를 사자고 한다", "Say it's the first day, so go big: take a taxi to the lakeside cafe and buy a fancy cake"], 0, ["택시비 이만 원, 케이크 이만 원. 길례 할머니가 포크를 내려놓는다. \"이렇게 쓰면 나도 다음에 갚아야 하잖아요. 연금 날까지 아직 멀었는데.\" 돌아오는 택시 안이 조용하다.", "Twenty thousand won for the taxi, twenty for the cake. Gillye puts down the fork. \"If you spend like this, I have to pay you back next time. Pension day is still far off.\" The taxi ride back is quiet."]]]],
    [["주말 저녁, 길례 할머니 집에 자녀 지현이 왔다. 냉장고에 붙은 노래 교실 사진을 본다. \"엄마, 이 할아버지 누구야? 그 나이에 무슨 연애야. 혹시 집이나 돈 얘기 나오면 어쩌려고.\" 길례 할머니가 주인공에게 전화한다. 목소리가 작다.", "Weekend evening. Gillye's kid, Jihyeon, is visiting and spots the singing class photo on the fridge. \"Mom, who is this grandpa? Dating, at your age? What if it turns into talk about the house or money?\" Gillye calls the player. Their voice is small."],
      [[["지현, 길례 할머니, 판돌 할아버지 셋이 밥 한 끼 먹는 자리를 만들자고 한다. 걱정은 물어도 되게", "Suggest a meal for the three of them, Jihyeon, Gillye and Pandol, where Jihyeon is free to ask about the worries"], 1, ["지현이 묻는다. \"집은요? 돈은요?\" 판돌 할아버지가 웃는다. \"내 집 있고 연금 있어요. 같이 사는 얘기는 아직 아니고. 같이 노래하는 얘기예요.\" 지현이 수저를 내려놓는다. \"엄마가 웃는 거, 오랜만에 봐서요. 놀라서 그랬어요.\"", "Jihyeon asks, \"What about the house? Money?\" Pandol laughs. \"I've got my own place and a pension. Living together isn't on the table. We're talking about singing together.\" Jihyeon sets down their spoon. \"It's been a long time since I saw Mom smile like that. It just caught me off guard.\""]],
       ["friend", 1, ["친구가 말한다. \"우리 할머니도 노래 교실 다니셔. 거기 커플 세 쌍 있대.\" 친구가 할머니 영상 통화를 연결한다. 화면 속 할머니가 지현에게 말한다. \"자네 엄마도 노래 부를 짝 하나는 있어야지. 우린 저녁에 혼자 있는 게 제일 무서워.\" 지현이 한참 조용하다.", "Your friend says, \"My grandma goes to a singing class too. There are three couples there.\" Your friend connects a video call. The grandma on screen tells Jihyeon, \"Your mom deserves someone to sing with. Being alone in the evenings is what scares us most.\" Jihyeon is quiet for a long while."]],
       [["지현이 싫어하니 당분간 몰래 만나자고 한다", "Since Jihyeon doesn't like it, suggest they meet in secret for a while"], 0, ["길례 할머니가 노래 교실 사진을 냉장고에서 뗀다. 산책은 동네 반대편에서만 한다. 판돌 할아버지가 말한다. \"일흔다섯에 숨어 다니니까 노래가 안 나와.\"", "Gillye takes the class photo off the fridge. Walks only happen on the far side of town. Pandol says, \"Hiding around at seventy-five, I can't even sing.\""]]]],
    [["판돌 할아버지 집. 거실 장 위에 먼저 간 배우자 사진이 있다. 판돌 할아버지가 사진을 만지작거린다. \"길례 씨가 오기로 했는데. 이거 치워야 하나. 근데 치우면 미안하고, 두면 길례 씨한테 미안하고.\"", "Pandol's home. On the living room cabinet, a photo of their late spouse. Pandol keeps touching the frame. \"Gillye's coming over. Should I put this away? If I do, I feel bad. If I don't, I feel bad toward Gillye.\""],
      [[["길례 할머니에게 사진 이야기를 먼저 해도 된다고, 어떻게 할지는 둘이 같이 정하자고 한다", "Say it's okay to bring up the photo with Gillye first, and decide together what to do"], 1, ["길례 할머니가 사진 앞에 선다. \"이분 얘기 들려줘요. 나도 먼저 간 우리 집 사람 얘기 할게요.\" 둘이 사진 둘을 나란히 놓고 한참 이야기한다. 사진은 그 자리에 그대로다.", "Gillye stands before the photo. \"Tell me about them. I'll tell you about mine too.\" The two set both photos side by side and talk for a long time. The photo stays right where it was."]],
       [["둘이 같이 판돌 할아버지 배우자 묘소에 다녀오자고 한다. 꽃 한 다발 들고", "Suggest they visit the grave of Pandol's late spouse together, with a bunch of flowers"], 1, ["시 외곽 공원묘지. 판돌 할아버지가 꽃을 놓는다. \"노래 교실에서 좋은 사람 만났어.\" 길례 할머니가 옆에서 고개를 숙인다. 돌아오는 버스에서 판돌 할아버지가 처음으로 먼저 손을 잡는다.", "A cemetery park outside town. Pandol sets down the flowers. \"I met someone kind at singing class.\" Gillye bows beside them. On the bus home, Pandol takes Gillye's hand first, for the very first time."]],
       [["새 출발이니 사진은 상자에 넣어 장롱에 넣자고 한다", "Say it's a fresh start, so put the photo in a box in the wardrobe"], 0, ["사진이 상자에 들어간다. 그날 밤 판돌 할아버지가 잠을 못 잔다. 다음 날 노래 교실에서 음정이 자꾸 떨어진다. 길례 할머니가 묻는다. \"장 위에 있던 사진, 어디 갔어요?\"", "The photo goes into a box. Pandol can't sleep that night. At class the next day, Pandol keeps going flat. Gillye asks, \"Where did the photo on the cabinet go?\""]]]],
    [["노래 교실 연말 발표회. 길례 할머니와 판돌 할아버지가 이중창을 맡았다. 무대 뒤에서 판돌 할아버지가 말한다. \"지현이가 묻더라. 합칠 거냐고. 혼인 신고 하냐고. 나는 모르겠어. 길례 씨 뜻을 아직 안 물어봤어.\"", "The singing class year-end recital. Gillye and Pandol have the duet. Backstage, Pandol says, \"Jihyeon asked if we're moving in. If we're registering a marriage. I don't know. I haven't asked what Gillye wants yet.\""],
      [[["무대 전에 길례 할머니에게 직접 물어보자고 한다. 합치든 따로 살든 둘이 정하는 거라고", "Suggest asking Gillye directly before going on stage. Together or apart, it's theirs to decide"], 1, ["길례 할머니가 대답한다. \"각자 집에서 살아요. 저녁은 같이 먹고. 노래는 같이 하고.\" 판돌 할아버지가 고개를 끄덕인다. \"그거 좋네.\" 무대 불이 켜진다. 이중창 첫 소절이 떨리지 않는다.", "Gillye answers, \"We each keep our own home. Have dinner together. Sing together.\" Pandol nods. \"I like that.\" The stage lights come on. The duet's first line doesn't shake."]],
       [["발표회 끝나고 지현과 판돌 할아버지 쪽 가족까지 다 같이 저녁을 먹으며 둘이 정한 걸 직접 말하자고 한다", "Suggest a dinner after the recital with Jihyeon and Pandol's family too, where the two of them share what they decided themselves"], 1, ["식당 긴 상. 길례 할머니가 말한다. \"우리는 따로 살면서 같이 늙을 거야.\" 지현이 웃으며 잔을 든다. 판돌 할아버지 쪽 손주가 묻는다. \"그럼 이제 할머니 두 명이에요?\" 상 전체가 웃는다.", "A long restaurant table. Gillye says, \"We'll live apart and grow old together.\" Jihyeon laughs and raises a glass. Pandol's grandkid asks, \"So now I have two grandmas?\" The whole table laughs."]],
       [["가족들이 원하는 대로 정리하는 게 탈이 없다며, 지현 뜻에 맞추자고 한다", "Say it's least trouble to go with what the families want, so follow Jihyeon's wishes"], 0, ["지현은 '가끔 만나는 정도'를 원한다. 둘이 그러겠다고 한다. 발표회 이중창은 박자가 맞는데 둘이 서로 보지 않는다. 끝나고 판돌 할아버지가 말한다. \"노래는 끝났는데, 내가 하고 싶은 말은 안 했네.\"", "Jihyeon wants them to 'just see each other now and then'. They agree. The duet keeps time, but the two never look at each other. Afterward Pandol says, \"The song's over, and I still never said what I wanted to say.\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.duetsheet) K.bag.ITEMS.duetsheet = { ic: "💑", n: ["이중창 악보", "The duet sheet"], price: 0, buff: 10, d: ["귀퉁이에 '비 안 오면요'가 적힌 노래 교실 이중창 악보. 들고 있으면 10분 동안 XP +10%.", "The singing class duet sheet with \"If it doesn't rain\" written in the corner. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("eve:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("eveningduet:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("💑 송촌 복지관 노래 교실이 끝났는데, 판돌 할아버지가 악보만 접었다 폈다 하며 문 앞을 서성인다.", "💑 Singing class at the Songchon welfare center is over, but Grandpa Pandol lingers by the door, folding and unfolding a song sheet."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "eveningduet"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("duetsheet", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("저녁 이중창", "Evening Duet"));
      if (good) K.life?.add?.("social", 8);
      K.emit("eveningDuet", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "💑", color: "#fecdd3", t: L("저녁 이중창", "Evening Duet"), m: L(`${S.step + 1}/${N}장, 송촌 복지관 노래 교실`, `Chapter ${S.step + 1}/${N}, The singing class at the Songchon welfare center`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "eveningduet"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("💑 저녁 이중창", "💑 Evening Duet"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌 복지관 게시판에 연말 발표회 사진. 이중창을 부르는 두 어르신이 서로를 보고 웃고 있다.", "On the Songchon welfare center board: a photo from the year-end recital. Two elders singing a duet, smiling at each other."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orev:" + S.step + a) - mix("orev:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "eveningduet-done";
            p.append(el("p", null, res.gift ? L("길례 할머니가 악보 한 장을 건넨다. \"그 귀퉁이 글씨, 우리 둘이 처음 주고받은 거예요. 복사본은 우리가 가졌어요.\"", "Grandma Gillye hands over a song sheet. \"That writing in the corner is the first thing we ever traded. We kept a copy.\"") : L("판돌 할아버지가 귤 두 개를 쥐여 준다. \"석 달 못 한 말, 자네 덕에 했어.\"", "Grandpa Pandol presses two tangerines into your hand. \"Three months I couldn't say it. You helped me say it.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.eveningDuet = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
