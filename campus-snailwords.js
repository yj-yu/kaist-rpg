/* campus-snailwords.js: 🐌 달팽이 낱말. 관저동 아파트 놀이터, 서른넷 태윤(지어낸 인물)의 세 살 새봄은 아직 낱말이 열 개쯤이다. 또래는 "엄마 물 줘"를 한다. 태윤은 밤마다 휴대폰으로 '세 살 말 늦음'을 검색한다. 할머니는 "때 되면 다 해"라고 한다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 도안, 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 놀이터, 2장 때 되면, 3장 첫 수업, 4장 어린이집, 5장 두 낱말. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 wordjar(낱말 병, 버프).
   이벤트 snailWords {step, good, done, warm}
   API: KRPG.snailWords = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.snailwords.v1"  끄기 ?snailwords=0, 시험 ?snailwordsany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]snailwords=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.snailwords.v1", ANY = /[?&]snailwordsany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관저동 아파트 놀이터. 새봄이 미끄럼틀 위에서 손가락으로 하늘을 가리킨다. \"어! 어!\" 비행기다. 옆 아이가 말한다. \"비행기 간다, 엄마 비행기!\" 태윤이 휴대폰을 꺼냈다가 다시 넣는다. \"같은 달에 태어났대요. 저 아이는 문장을 하고, 새봄이는 '어'를 해요.\"", "A Gwanjeo-dong apartment playground. On top of the slide, Saebom points at the sky with one finger. \"Uh! Uh!\" A plane. The kid next to them says, \"Plane's going, Mom, a plane!\" Taeyun pulls out their phone, then puts it back. \"They were born the same month. That kid makes sentences. Saebom says 'uh'.\""],
      [[["새봄이가 손짓, 소리, 표정으로 말하는 걸 오늘 하루 같이 세어 보자고 한다. 낱말만 말이 아니니까", "Suggest counting together, just for today, everything Saebom says with gestures, sounds and faces. Words aren't the only kind of talking"], 1, ["가리키기 열둘, '어' 여섯, 손 흔들기 넷, 고개 젓기 셋. 태윤이 수첩을 본다. \"이렇게 많이 말했어요? 저 혼자 낱말만 세고 있었네요.\"", "Twelve points, six uhs, four waves, three head shakes. Taeyun looks at the notebook. \"Saebom said all that? I was only counting words.\""]],
       [["다음 영유아 검진 때 말 이야기를 꼭 물어보자고, 궁금한 걸 미리 적어 두자고 한다", "Suggest asking about speech at the next well-child checkup, and writing the questions down beforehand"], 1, ["태윤이 적는다. '낱말 열 개쯤. 알아듣는 건 많음. 가리키기 잘함.' 의사가 메모를 본다. \"알아듣는 게 많고 가리키기를 잘하는 건 좋은 신호예요. 그래도 한번 발달 평가를 받아 보면 마음이 편하실 거예요.\"", "Taeyun writes: 'About ten words. Understands a lot. Points well.' The doctor reads the note. \"Understanding a lot and pointing well are good signs. Still, getting a developmental assessment might put your mind at ease.\""]],
       [["오늘 밤 육아 카페 글을 다 읽어 보면 답이 나올 거라고 한다", "Say reading every post on the parenting forums tonight will turn up the answer"], 0, ["새벽 세 시. 글 백 개. 어떤 글은 괜찮다고, 어떤 글은 큰일이라고 한다. 태윤이 다음 날 놀이터에서 새봄 말소리 하나하나에 귀를 곤두세운다. 새봄이 아빠 얼굴을 보고 미끄럼틀에서 안 내려온다.", "Three in the morning. A hundred posts. Some say it's fine, some say it's serious. The next day at the playground Taeyun strains to hear every sound Saebom makes. Saebom looks at Taeyun's face and won't come down the slide."]]]],
    [["주말, 할머니 집. 할머니가 새봄에게 떡을 쥐여 준다. \"너 아빠도 네 살까지 말 안 했어. 때 되면 다 해. 검사는 무슨 검사야, 애 기죽게.\" 태윤이 말을 삼킨다. 주인공을 본다.", "Weekend, at grandma's. Grandma hands Saebom a rice cake. \"Your dad didn't talk until four either. It comes when it comes. What test? You'll just discourage the kid.\" Taeyun swallows their words and looks at the player."],
      [[["할머니 말도 맞을 수 있다고 인정하면서, 평가는 기죽이는 게 아니라 새봄이에게 맞는 놀이법을 알아보는 거라고 같이 설명하자고 한다", "Suggest agreeing grandma might be right, while explaining together that an assessment isn't about discouraging Saebom but finding the right ways to play"], 1, ["할머니가 떡을 내려놓는다. \"놀이법?\" \"네, 어떻게 말 걸어 주면 좋은지요.\" 할머니가 고개를 끄덕인다. \"그럼 나도 알아야겠네. 주말엔 내가 보니까.\"", "Grandma sets down the rice cake. \"Ways to play?\" \"Yes, how best to talk with Saebom.\" Grandma nods. \"Then I'd better learn too. I'm the one watching on weekends.\""]],
       [["할머니에게 태윤이 어릴 때 말을 어떻게 시작했는지 물어보자고 한다. 그때 무엇이 도움이 됐는지", "Suggest asking grandma how Taeyun started talking as a kid, and what helped back then"], 1, ["할머니가 웃는다. \"너는 노래로 시작했지. 말은 안 하는데 동요는 따라 불렀어.\" 그날 저녁 할머니가 새봄에게 '곰 세 마리'를 부른다. 새봄이 '곰'에서 손뼉을 친다. 할머니가 태윤을 본다. \"검사 받아 봐. 나도 같이 가자.\"", "Grandma laughs. \"You started with songs. Wouldn't talk, but you'd sing along to nursery rhymes.\" That evening grandma sings 'Three Bears' to Saebom. Saebom claps on 'bear'. Grandma looks at Taeyun. \"Get the assessment. I'll come with you.\""]],
       [["할머니가 싫어하니 걱정은 혼자 하고, 검사 얘기는 꺼내지 말자고 한다", "Since grandma doesn't like it, say keep the worry to yourself and don't bring up the assessment"], 0, ["태윤이 고개를 끄덕인다. 걱정은 혼자 남는다. 집에 오는 차 안, 새봄이 창밖을 가리키며 '어'를 한다. 태윤은 대답하지 않는다. 운전대만 꽉 쥔다.", "Taeyun nods. The worry stays theirs alone. In the car home, Saebom points out the window. \"Uh.\" Taeyun doesn't answer. Just grips the wheel."]]]],
    [["언어 발달 평가 결과: 알아듣는 건 나이만큼, 말하는 건 조금 늦음. 동네 언어 치료실 첫 수업. 치료 선생님이 말한다. \"수업은 일주일에 한 번이에요. 나머지 엿새는 집이 교실이에요.\" 태윤이 묻는다. \"집에서 뭘 해야 하죠?\"", "Assessment results: understanding at age level, speaking a little behind. First session at the neighborhood speech therapy room. The therapist says, \"Sessions are once a week. The other six days, home is the classroom.\" Taeyun asks, \"What should I do at home?\""],
      [[["선생님이 알려 준 대로, 새봄이 한 낱말을 하면 한 낱말만 붙여서 돌려주기를 해 보자고 한다. '버스' 하면 '버스 간다'", "Suggest doing what the therapist showed: when Saebom says one word, hand it back with one word added. 'Bus' becomes 'bus going'"], 1, ["새봄: \"버.\" 태윤: \"버스 간다.\" 새봄: \"버.\" 태윤: \"빨간 버스.\" 열흘째, 새봄이 창밖을 보며 말한다. \"버스.\" 처음으로 끝까지. 태윤이 주인공 팔을 잡는다. 말이 안 나온다.", "Saebom: \"Bu.\" Taeyun: \"Bus going.\" Saebom: \"Bu.\" Taeyun: \"Red bus.\" On day ten, looking out the window, Saebom says, \"Bus.\" The whole word, for the first time. Taeyun grabs the player's arm. No words come."]],
       ["friend", 1, ["친구가 말한다. \"우리 조카도 말 늦었는데 그림책을 같이 '읽지 말고 보기'만 했대.\" 셋이 그림책을 편다. 글은 안 읽는다. 새봄이 가리키는 걸 이름만 말해 준다. \"멍멍이.\" \"사과.\" 새봄이 다음 장을 넘기며 가리킨다. \"아!\" 친구가 말한다. \"사과!\" 새봄이 따라 한다. \"아과.\"", "Your friend says, \"My nibling was a late talker too. They said the trick was to look at picture books together instead of reading them.\" The three of you open a picture book. No reading. Just naming whatever Saebom points at. \"Doggy.\" \"Apple.\" Saebom turns the page and points. \"Ah!\" Your friend says, \"Apple!\" Saebom repeats it. \"Ah-pple.\""]],
       [["빨리 따라잡게 낱말 카드 백 장을 사서 하루에 다 보여 주자고 한다", "Say buy a hundred flash cards to catch up fast, and show them all every day"], 0, ["카드 백 장. 새봄이 열 장째에 고개를 돌린다. 스무 장째에 운다. 태윤이 카드를 계속 든다. 다음 날, 카드 상자를 보자마자 새봄이 방으로 도망간다.", "A hundred cards. Saebom turns away at card ten. Cries at card twenty. Taeyun keeps holding them up. The next day, the moment Saebom sees the card box, Saebom runs to the other room."]]]],
    [["어린이집 상담 날. 여 선생님이 말한다. \"새봄이가 친구가 장난감 뺏으면 밀어요. 말로 못 하니까요.\" 태윤 얼굴이 빨개진다. \"죄송해요. 그게...\"", "Daycare parent meeting. Teacher Yeo says, \"When a friend grabs Saebom's toy, Saebom pushes. Because Saebom can't say it in words.\" Taeyun turns red. \"I'm sorry. It's just...\""],
      [[["새봄이가 집에서 쓰는 손짓과 소리 목록을 선생님과 나누자고 한다. '어어'가 무슨 뜻인지까지", "Suggest sharing with the teacher the list of gestures and sounds Saebom uses at home, including what each 'uh' means"], 1, ["목록 한 장. '손바닥 펴기 = 줘. 고개 젓기 = 싫어. 높은 어 = 봐 봐.' 여 선생님이 목록을 교실 벽에 붙인다. 일주일 뒤 알림장. '새봄이가 장난감 뺏기자 손바닥을 폈어요. 친구가 돌려줬어요.'", "One page: 'Open palm = give. Head shake = no. High-pitched uh = look.' Teacher Yeo tapes it to the classroom wall. A week later, the daycare note: 'When a friend took Saebom's toy, Saebom opened a palm. The friend gave it back.'"]],
       [["선생님에게 '싫어'와 '줘' 두 낱말을 교실에서도 같이 연습해 달라고 부탁하자고 한다", "Suggest asking the teacher to practice two words, 'no' and 'give', in the classroom as well"], 1, ["여 선생님이 반 전체 놀이로 만든다. '싫어 놀이', '줘 놀이'. 아이들이 다 같이 외친다. 새봄도 입을 벌린다. \"시어!\" 반 아이들이 박수를 친다. 새봄이 더 크게 한다. \"시어!\"", "Teacher Yeo turns it into a class game: the 'no' game, the 'give' game. All the kids shout together. Saebom opens their mouth too. \"Nuh!\" The class claps. Saebom shouts it louder. \"Nuh!\""]],
       [["어린이집엔 치료 받는 걸 말하지 말자고 한다. 새봄이가 다르게 보일까 봐", "Say don't tell the daycare about the speech therapy, in case Saebom gets seen as different"], 0, ["태윤이 고개만 숙인다. 미는 일은 계속된다. 다음 달 상담에서 여 선생님이 조심스럽게 묻는다. \"혹시 집에서 따로 하시는 게 있으세요? 저도 같이 하고 싶어서요.\"", "Taeyun just bows. The pushing continues. At next month's meeting, Teacher Yeo asks carefully, \"Are you doing anything at home? I'd like to help with it too.\""]]]],
    [["넉 달 뒤, 같은 놀이터. 새봄이 미끄럼틀 위에서 하늘을 가리킨다. 비행기다. 새봄이 입을 연다. \"아빠, 비앵기!\" 두 낱말. 태윤이 그 자리에 선다. 옆 아이 부모가 말한다. \"우리 애는 요즘 세 낱말도 해요.\"", "Four months later, the same playground. On top of the slide, Saebom points at the sky. A plane. Saebom opens their mouth. \"Dada, pwane!\" Two words. Taeyun freezes. The parent of the kid next to them says, \"Ours does three words now.\""],
      [[["오늘 두 낱말을 날짜와 같이 적어 두자고 한다. 새봄이 낱말 병에 넣을 쪽지로", "Suggest writing today's two words down with the date, as a slip for Saebom's word jar"], 1, ["쪽지에 적는다. '아빠, 비앵기. 넉 달째 수요일.' 집에 가서 유리병에 넣는다. 병 안엔 '버스', '아과', '시어'가 먼저 들어 있다. 새봄이 병을 흔든다. 소리가 난다. 새봄이 웃는다. \"또!\"", "Taeyun writes on a slip: 'Dada, pwane. A Wednesday, four months in.' At home it goes into a glass jar. Inside already: 'bus', 'ah-pple', 'nuh'. Saebom shakes the jar. It rattles. Saebom laughs. \"More!\""]],
       [["비교 말은 흘려듣고, 새봄이에게 '응, 비행기 간다!' 하고 하늘만 같이 보자고 한다", "Suggest letting the comparison slide, saying 'Yeah, the plane's going!' to Saebom, and just looking at the sky together"], 1, ["\"응, 비행기 간다. 높이 간다.\" 새봄이 따라 한다. \"노피.\" 비행기가 구름 속으로 사라진다. 새봄이 손을 흔든다. \"빠이!\" 세 번째 낱말. 아무도 세지 않는다. 그냥 같이 손을 흔든다.", "\"Yeah, the plane's going. Going high.\" Saebom repeats, \"Hai.\" The plane disappears into the clouds. Saebom waves. \"Bye!\" A third word. Nobody counts. Everyone just waves together."]],
       [["세 낱말 한다는 말에 지지 않게, 오늘부터 문장 연습을 더 늘리자고 한다", "Say don't fall behind the three-word kid, start more sentence drills from today"], 0, ["태윤이 새봄에게 말한다. \"새봄아, '비행기 높이 간다' 해 봐.\" 새봄이 입을 다문다. 다시 해 보라고 하자 미끄럼틀 뒤로 숨는다. 아까 그 두 낱말이 어디론가 들어가 버린다.", "Taeyun says to Saebom, \"Saebom, say 'plane goes high'.\" Saebom shuts their mouth. When asked again, Saebom hides behind the slide. Those two words from a moment ago crawl back inside somewhere."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.wordjar) K.bag.ITEMS.wordjar = { ic: "🐌", n: ["낱말 병", "The word jar"], price: 0, buff: 10, d: ["새봄이 처음 한 낱말 쪽지가 든 작은 유리병. 흔들면 소리가 난다. 들고 있으면 10분 동안 XP +10%.", "A small glass jar holding slips with Saebom's first words. It rattles when shaken. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sna:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("snailwords:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🐌 관저동 아파트 놀이터, 새봄이 미끄럼틀 위에서 하늘을 가리키며 \"어! 어!\" 한다. 태윤이 휴대폰을 꺼냈다 넣는다.", "🐌 At a Gwanjeo-dong apartment playground, Saebom points at the sky from the slide: \"Uh! Uh!\" Taeyun takes out their phone, then puts it away."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "snailwords"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("wordjar", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("달팽이 낱말", "Snail Words"));
      if (good) K.life?.add?.("social", 8);
      K.emit("snailWords", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🐌", color: "#d9f99d", t: L("달팽이 낱말", "Snail Words"), m: L(`${S.step + 1}/${N}장, 관저동 아파트 놀이터`, `Chapter ${S.step + 1}/${N}, A Gwanjeo-dong apartment playground`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "snailwords"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🐌 달팽이 낱말", "🐌 Snail Words"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관저동 놀이터 벤치에 누가 두고 간 그림책 한 권. 첫 장에 연필로 '읽지 말고 같이 보기'.", "A picture book left on a Gwanjeo-dong playground bench. Penciled on the first page: \"Don't read it. Look at it together.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안, 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan or Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsn:" + S.step + a) - mix("orsn:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "snailwords-done";
            p.append(el("p", null, res.gift ? L("태윤이 작은 유리병을 건넨다. \"새봄이 병은 이제 꽉 차서 새로 샀어요. 이건 처음 병이에요.\"", "Taeyun hands over a small glass jar. \"Saebom's jar filled up, so we got a new one. This is the first jar.\"") : L("새봄이 손을 흔든다. \"빠이!\" 태윤이 웃는다. \"이 낱말, 당신한테 제일 많이 했어요.\"", "Saebom waves. \"Bye!\" Taeyun laughs. \"That's the word Saebom says to you most.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.snailWords = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
