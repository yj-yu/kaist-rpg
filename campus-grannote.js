/* campus-grannote.js: 🫶 할머니의 알림장. 관저동에서 초등학교 2학년 손녀 예솔이를 혼자 키우는 할머니(지어낸 인물)가 휴대폰 알림장과 바뀐 숙제 앞에서 쩔쩔매는 걸 돕고, 공개수업 날 예솔이 옆에 당당히 서게 되는 시내 이야기 다섯 장.
   - 버스로 도안, 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 못 읽은 알림, 2장 바뀐 수학, 3장 준비물 소동, 4장 할머니들의 모임, 5장 공개수업. 2장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 gran_letter(예솔이가 쓴 고마움 쪽지, 버프).
   이벤트 granNote {step, good, done, warm}
   API: KRPG.granNote = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.grannote.v1"  끄기 ?grannote=0, 시험 ?grannoteany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]grannote=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.grannote.v1", ANY = /[?&]grannoteany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관저동 초등학교 앞, 하교 시간. 다른 아이들은 다 체육복인데 예솔이 혼자 원피스다. 할머니가 휴대폰을 들고 발을 동동 구른다. \"알림장에 뭐가 왔다는데 글씨가 너무 작아. 체육복 입으라고 한 거였나 봐.\"", "Outside a Gwanjeo-dong elementary school at dismissal. Every kid is in gym clothes except Yesol, in a dress. Yesol's grandma stamps a foot, holding up a phone. \"Something came through the school notice app but the letters are so tiny. I think it said to wear gym clothes.\""],
      [[["휴대폰 글씨를 크게 키우고, 알림장 앱 보는 법을 천천히 같이 해 본다", "Make the phone text bigger and walk through the notice app together, slowly"], 1, ["글씨가 커지자 할머니 얼굴이 펴진다. \"이렇게 크게 되는 거였어?\" 지난 알림 열두 개가 줄줄이 나온다. 할머니가 하나하나 소리 내서 읽는다. 예솔이가 옆에서 같이 읽는다.", "Once the text is big, Grandma's face relaxes. \"It goes this big?\" Twelve past notices scroll up. Grandma reads each one aloud. Yesol reads along."]],
       [["예솔이에게 오늘 학교에서 뭐 했는지 묻는다", "Ask Yesol what they did at school today"], 1, ["\"줄넘기요! 저는 원피스라서 구경만 했어요.\" 예솔이가 아무렇지 않게 말하지만 할머니 눈시울이 붉어진다. \"내가 못 봐서 그래.\"", "\"Jump rope! I just watched 'cause of the dress.\" Yesol says it like it's nothing, but Grandma's eyes go red. \"It's because I couldn't read it.\""]],
       [["엄마 아빠 번호로 알림을 받게 바꾸라고 한다", "Suggest switching the notices to Mom or Dad's number"], 0, ["할머니가 고개를 젓는다. 예솔이가 대신 대답한다. \"우리 집은 할머니랑 저랑 둘이에요.\"", "Grandma shakes their head. Yesol answers instead. \"It's just me and Grandma at our house.\""]]]],
    [["저녁, 할머니 집 밥상에 수학 익힘책이 펼쳐져 있다. \"내가 배운 거랑 푸는 법이 달라. 가르기, 모으기가 뭐야. 그냥 빼면 되는데.\" 예솔이는 연필을 물고 있다.", "Evening. A math workbook lies open on Grandma's dinner table. \"This isn't how I learned it. 'Splitting,' 'gathering,' what is that? You just subtract.\" Yesol chews a pencil."],
      [[["바둑알로 가르기, 모으기를 보여 드리고, 할머니가 예솔이에게 다시 가르쳐 보게 한다", "Show splitting and gathering with go stones, then let Grandma teach it back to Yesol"], 1, ["할머니가 바둑알 열 개를 일곱과 셋으로 나눈다. \"아, 이거 장사할 때 거스름돈 세는 거랑 똑같네!\" 예솔이가 깔깔 웃는다. \"할머니가 나보다 빨라!\"", "Grandma splits ten go stones into seven and three. \"Oh, this is just like counting change at the shop!\" Yesol cackles. \"Grandma's faster than me!\""]],
       ["friend", 1, ["친구가 학교 교육 봉사 동아리 사람을 데려온다. 화요일, 목요일 저녁마다 한 시간씩 숙제를 봐 주기로 한다. \"할머니도 같이 앉아 계세요. 할머니가 질문하면 예솔이가 더 잘 알아들어요.\"", "Your friend brings someone from the campus tutoring club. Tuesday and Thursday evenings, an hour of homework help. \"Grandma, sit in too. Yesol gets it better when you're the one asking.\""]],
       [["답을 대신 적어 주고 끝낸다", "Just write in the answers for them"], 0, ["다음 날 받아쓰기 공책에 선생님 메모가 붙어 온다. \"집에서 혼자 풀게 해 주세요.\" 할머니가 메모를 오래 쥐고 있다.", "The next day the workbook comes back with a teacher's note: \"Please let Yesol work alone at home.\" Grandma holds the note for a long time."]]]],
    [["아침 여덟 시, 할머니에게서 다급한 전화가 온다. \"오늘 준비물이 '재활용품 세 가지'래. 뭘 보내야 해? 페트병은 되나? 우유갑은?\"", "Eight a.m., a frantic call from Grandma. \"Today's supplies list says 'three recyclables.' What do I send? Is a plastic bottle okay? A milk carton?\""],
      [[["알림장을 같이 다시 읽고, 집에 있는 것 중 고르는 걸 도와 함께 챙긴다", "Reread the notice together and help pick three things from around the house"], 1, ["우유갑, 요구르트 병, 휴지 심. 할머니가 다 씻어서 봉지에 담는다. 예솔이가 교문에서 뒤돌아 손을 흔든다. 할머니가 혼잣말을 한다. \"오늘은 빠진 거 없다.\"", "A milk carton, a yogurt bottle, a toilet paper tube. Grandma washes them and bags them up. Yesol turns at the gate and waves. Grandma mutters to themself, \"Nothing missing today.\""]],
       [["다음 주 준비물까지 미리 달력에 크게 적어 냉장고에 붙여 드린다", "Write next week's supplies on a big calendar and stick it on the fridge"], 1, ["냉장고에 커다란 달력이 붙는다. 월요일 \"리코더\", 수요일 \"색종이\", 금요일 \"체육복\". 할머니가 빨간 펜을 들고 웃는다. \"이제 내가 먼저 챙긴다.\"", "A big calendar goes on the fridge. Monday \"recorder,\" Wednesday \"colored paper,\" Friday \"gym clothes.\" Grandma picks up a red pen and laughs. \"Now I'll be the one ahead.\""]],
       [["문구점에서 아무거나 사서 보내라고 한다", "Tell them to just buy whatever at the stationery shop"], 0, ["예솔이가 문구점 새 물건을 들고 간다. 재활용품이 아니라서 다시 들고 온다.", "Yesol takes brand-new things from the stationery shop. They're not recyclables, so they come back home."]]]],
    [["놀이터 벤치에서 할머니가 털어놓는다. \"학부모 단체방이 있대. 거기서 다 정보가 오가는데 나는 거기 끼기가 겁나. 다들 젊은 엄마 아빠들이잖아.\"", "On a playground bench Grandma confides, \"There's a parents' group chat. All the information goes through it, but I'm scared to join. They're all young moms and dads.\""],
      [[["같은 학교에서 손주 키우는 할머니, 할아버지들을 찾아 작은 모임을 만든다", "Find other grandparents raising grandkids at the same school and start a small group"], 1, ["알고 보니 같은 학년에만 넷이다. 놀이터 벤치가 금방 모자란다. \"우리끼리 알림장 같이 읽자.\" \"준비물 남는 거 바꿔 쓰자.\" 할머니가 처음으로 학교 이야기를 하며 웃는다.", "Turns out there are four in the same grade alone. The bench fills up fast. \"Let's read the notices together.\" \"Let's swap spare supplies.\" For the first time, Grandma laughs while talking about school."]],
       [["담임 선생님께 할머니 사정을 전하고, 중요한 공지는 문자로도 보내 달라고 부탁한다", "Let the homeroom teacher know Grandma's situation and ask for important notices by text too"], 1, ["선생님 답장이 금방 온다. \"말씀 주셔서 감사해요. 큰 글씨 문자로 따로 보내 드릴게요. 예솔이 요즘 줄넘기 백 개 해요.\" 할머니가 그 문자를 세 번 읽는다.", "The teacher replies quickly. \"Thank you for telling me. I'll send big-text messages separately. Yesol's up to a hundred jump-rope skips these days.\" Grandma reads it three times."]],
       [["단체방은 안 들어가도 별일 없을 거라고 한다", "Say it'll be fine without the group chat"], 0, ["다음 주 반 소풍 날짜가 바뀐 걸 할머니만 모른다. 예솔이 혼자 김밥을 들고 빈 교실에 간다.", "The next week, the class picnic date changes and only Grandma doesn't know. Yesol shows up to an empty classroom with gimbap."]]]],
    [["공개수업 날. 교실 뒤에 부모들이 줄지어 섰다. 할머니는 문 앞에서 머뭇거린다. 오늘 수업 주제는 \"우리 가족을 소개해요\"다.", "Open class day. Parents line the back of the classroom. Grandma hesitates at the door. Today's topic: \"Introduce your family.\""],
      [[["할머니 손을 잡고 교실 뒤 맨 앞자리로 같이 들어간다", "Take Grandma's hand and walk into the front of the back row together"], 1, ["예솔이가 발표한다. \"우리 할머니는 바둑알로 수학을 제일 잘 가르쳐요. 그리고 알림장을 저보다 먼저 봐요.\" 교실에 웃음이 퍼진다. 옆에 선 아빠 하나가 할머니에게 속삭인다. \"바둑알 방법 좀 알려 주세요.\"", "Yesol presents: \"My grandma teaches math best with go stones. And Grandma reads the notices before I do.\" Laughter fills the room. A dad standing nearby whispers to Grandma, \"Could you show me the go-stone trick?\""]],
       [["손주 키우는 할머니 모임 넷이 같이 들어가 서로 손뼉을 쳐 주기로 한다", "Have the four grandparents from the group go in together and cheer for each other"], 1, ["교실 뒤에 할머니 할아버지 다섯이 나란히 선다. 아이들 발표가 끝날 때마다 가장 큰 박수가 그 줄에서 나온다. 예솔이가 발표 끝에 그 줄을 향해 꾸벅 인사한다.", "Five grandparents stand in a row at the back. Every time a kid finishes, the loudest applause comes from that row. When Yesol finishes, they bow straight at it."]],
       [["복도 창문으로만 보시라고 한다", "Suggest watching from the hallway window"], 0, ["예솔이가 발표하다가 교실 뒤를 두리번거린다. 할머니는 창문 밖에 있다. 발표가 짧게 끝난다.", "Mid-presentation, Yesol keeps looking toward the back of the room. Grandma is outside the window. The presentation ends quickly."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.gran_letter) K.bag.ITEMS.gran_letter = { ic: "🫶", n: ["예솔이의 고마움 쪽지", "Yesol's thank-you note"], price: 0, buff: 10, d: ["예솔이가 삐뚤빼뚤 쓴 \"할머니 알림장 선생님께\" 쪽지. 들고 있으면 10분 동안 XP +10%.", "A wobbly note from Yesol: \"To Grandma's notice teacher.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("gra:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("grannote:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🫶 관저동 초등학교 앞, 체육복 사이에 원피스 입은 아이 하나. 옆에서 누가 휴대폰을 들고 발을 동동 구른다.", "🫶 Outside a Gwanjeo-dong school, one kid in a dress among gym clothes. Beside them, someone stamps a foot over a phone."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "grannote"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("gran_letter", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("할머니의 알림장", "Grandma's school notices"));
      if (good) K.life?.add?.("social", 8);
      K.emit("granNote", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🫶", color: "#c4b5fd", t: L("할머니의 알림장", "Grandma's school notices"), m: L(`${S.step + 1}/${N}장, 관저동 초등학교`, `Chapter ${S.step + 1}/${N}, Gwanjeo-dong elementary school`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "grannote"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🫶 할머니의 알림장", "🫶 Grandma's school notices"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관저동 할머니 집 냉장고에 큰 글씨 준비물 달력이 붙어 있다. 놀이터 벤치에선 손주 키우는 어르신 넷이 알림장을 같이 읽는다.", "A big-print supplies calendar is on the fridge at Grandma's place in Gwanjeo-dong. On the playground bench, four grandparents read school notices together."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orgr:" + S.step + a) - mix("orgr:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "grannote-done";
            p.append(el("p", null, res.gift ? L("예솔이가 접은 쪽지를 내민다. \"할머니 알림장 선생님께. 고맙습니다. 줄넘기 백 개 했어요.\"", "Yesol holds out a folded note. \"To Grandma's notice teacher. Thank you. I did a hundred skips.\"") : L("예솔이 할머니가 냉장고 달력에 빨간 동그라미를 치며 손을 흔든다.", "Yesol's grandma circles a date on the fridge calendar in red and waves.")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.granNote = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
