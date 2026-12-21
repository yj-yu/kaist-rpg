/* campus-goryeoroots.js: 🫚 사샤의 당근 김치. 우즈베키스탄에서 노은으로 온 지 넉 달 된 고려인 4세 열다섯 사샤는 "얼굴은 한국 사람인데 왜 한국말을 못 해?"라는 말을 매일 듣는다. 러시아 말과 옛 고려말을 하는 사샤 할머니(모두 지어낸 인물)와 주인공이 사샤의 '나의 뿌리' 발표까지 함께 가는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 혼자 던지는 공, 2장 세 나라 말, 3장 삼 대 삼, 4장 나의 뿌리 발표, 5장 할머니의 당근 김치. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 root_card(사샤의 세 나라 낱말 카드, 버프).
   이벤트 goryeoRoots {step, good, done, warm}
   API: KRPG.goryeoRoots = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.goryeoroots.v1"  끄기 ?goryeoroots=0, 시험 ?goryeorootsany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]goryeoroots=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.goryeoroots.v1", ANY = /[?&]goryeorootsany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은 아파트 단지 농구 코트, 오후 다섯 시. 열다섯 사샤가 혼자 공을 던진다. 잘 들어간다. 지나가던 같은 반 아이 둘이 말한다. \"쟤 얼굴은 한국 사람인데 한국말 못 해. 신기하지?\" 사샤가 공을 멈추고 등을 돌린다. 알아들은 것이다. 말만 못 할 뿐.", "A basketball court in a Noeun apartment complex, 5 p.m. Fifteen-year-old Sasha shoots alone, sinking shot after shot. Two classmates walking by say, \"Their face is Korean but they can't speak Korean. Weird, huh?\" Sasha stops the ball and turns away. Sasha understood. They just can't answer."],
      [[["말없이 리바운드를 잡아 사샤에게 패스해 준다", "Without a word, grab the rebound and pass it back to Sasha"], 1, ["사샤가 공을 받는다. 던진다. 들어간다. 주인공이 다시 패스한다. 열 번. 스무 번. 사샤가 처음으로 입을 연다. \"고마워요.\" 또박또박한 한국말. 그리고 웃는다. \"이건 알아요. 할머니가 제일 먼저 가르쳐 줬어요.\"", "Sasha catches it. Shoots. Scores. You pass again. Ten times. Twenty. Sasha speaks for the first time. \"Thank you.\" In careful Korean. Then a smile. \"This one I know. Grandma taught me it first.\""]],
       [["휴대폰 번역기를 켜고, 짧은 한국말과 함께 사샤에게 어디서 왔는지가 아니라 농구를 언제 시작했는지 묻는다", "Open a translation app and, with a few words of Korean, ask Sasha not where they're from but when they started basketball"], 1, ["사샤가 러시아 말로 빠르게 말한다. 번역기가 읽는다. '타슈켄트에서 일곱 살 때. 아빠가 골대를 만들어 줬어요.' 사샤가 휴대폰을 보고 놀란다. \"어디서 왔냐고 안 물어봤어요.\" 사샤가 공을 건넨다. \"같이 해요.\"", "Sasha answers fast in Russian. The app reads it out: \"In Tashkent, at seven. Dad built me a hoop.\" Sasha looks at the phone, surprised. \"You didn't ask where I'm from.\" Sasha tosses you the ball. \"Play with me.\""]],
       [["한국말을 크고 천천히 또박또박 말해 주면 알아들을 거라고 생각하고 그렇게 말한다", "Assume speaking Korean loudly and slowly will help, and do that"], 0, ["\"너. 농구. 잘. 한다.\" 사샤의 얼굴이 굳는다. \"알아들어요. 저 바보 아니에요.\" 사샤가 공을 들고 코트를 나간다.", "\"You. Basket. Ball. Good.\" Sasha's face hardens. \"I understand. I'm not stupid.\" Sasha takes the ball and leaves the court."]]]],
    [["사샤네 집, 노은 아파트 십이 층. 할머니가 차를 내온다. 할머니는 옛 고려말과 러시아 말을 하고, 사샤는 러시아 말을 한다. 학교는 한국말이다. 사샤가 숙제를 펼친다. \"세 나라 말이 머리에서 싸워요.\" 할머니가 웃는다. \"우리 집은 원래 말이 많았어.\"", "Sasha's home, twelfth floor of a Noeun apartment. Grandma brings tea. Grandma speaks old Koryo-mar and Russian; Sasha speaks Russian. School is in Korean. Sasha spreads out homework. \"Three languages fight in my head.\" Grandma laughs. \"Our family's always had a lot of words.\""],
      [[["낱말 카드를 만들어 한 장에 한국말, 러시아 말, 할머니 고려말을 셋 다 적자고 한다", "Suggest making word cards with Korean, Russian and Grandma's Koryo-mar all on each one"], 1, ["첫 카드. '할머니 / бабушка /' 그리고 할머니가 적은 옛 고려말 한 낱말. 할머니가 소리 내어 읽자 사샤가 웃음을 터뜨린다. \"할머니 말이 제일 웃겨요.\" 할머니가 받아친다. \"그게 백 년 전 함경도 말이야.\" 저녁까지 카드가 서른 장이 된다. 사샤가 한국말 칸을 소리 내어 읽는다.", "First card: \"할머니 / бабушка /\" and then one old Koryo-mar word in Grandma's hand. When Grandma reads it aloud, Sasha bursts out laughing. \"Grandma's word is the funniest.\" Grandma fires back, \"That's Hamgyeong speech from a hundred years ago.\" By evening there are thirty cards. Sasha reads the Korean column aloud."]],
       [["주인공이 러시아 말 몇 마디를 배우고, 대신 사샤에게 한국말 몇 마디를 가르치는 맞바꾸기를 하자고 한다", "Suggest a swap: you learn a few Russian words, and teach Sasha a few Korean ones in return"], 1, ["\"Привет.\" 주인공 발음에 사샤가 배를 잡고 웃는다. \"틀렸어요!\" 다섯 번 만에 겨우 맞는다. 이번엔 사샤 차례. \"떡볶이.\" 사샤도 다섯 번 만에. 서로 틀리는 걸 보니 사샤 어깨가 내려간다. \"선생님도 못하니까 덜 창피해요.\"", "\"Privet.\" Sasha doubles over at your pronunciation. \"Wrong!\" It takes five tries. Then Sasha's turn: \"tteokbokki.\" Five tries for Sasha too. Watching each other fumble, Sasha's shoulders drop. \"You're bad at it too, so it's less embarrassing.\""]],
       [["한국에 왔으니 집에서도 러시아 말은 쓰지 말고 한국말만 쓰라고 한다", "Say now that they're in Korea, they should speak only Korean at home too"], 0, ["할머니 얼굴이 굳는다. \"그럼 나는 손주랑 무슨 말을 하나.\" 사샤가 러시아 말로 할머니에게 뭔가 빠르게 말한다. 주인공은 알아듣지 못한다. 그날 숙제는 펼쳐진 채 그대로다.", "Grandma's face stiffens. \"Then what language do I speak with my grandkid?\" Sasha says something fast to Grandma in Russian. You can't follow. The homework stays open and untouched."]]]],
    [["토요일 농구 코트. 사샤를 두고 말하던 같은 반 아이 둘이 와 있다. 셋이 서로 쳐다보기만 한다. 공은 사샤 손에 있다. 코트에 여섯 명이 모이면 삼 대 삼을 할 수 있다.", "Saturday at the court. The two classmates who talked about Sasha are there. All three just stare at each other. The ball is in Sasha's hands. Six people on the court would make a three-on-three game."],
      [[["주인공이 팀을 섞어 짜자고 한다. 사샤와 같은 반 아이 하나가 한 팀", "Suggest mixing the teams: Sasha and one of the classmates on the same side"], 1, ["경기가 시작된다. 사샤가 패스한다. 같은 반 아이가 받아 넣는다. \"나이스!\" 사샤가 따라 외친다. \"나이스!\" 농구 말은 다 똑같다. 경기 끝에 같은 반 아이가 묻는다. \"너 슛 어떻게 하는 거야?\" 사샤가 손으로 보여 준다. 말이 필요 없다.", "The game starts. Sasha passes; the classmate scores. \"Nice!\" Sasha echoes, \"Nice!\" Basketball words are the same everywhere. After the game, the classmate asks, \"How do you shoot like that?\" Sasha shows with their hands. No words needed."]],
       ["friend", 1, ["친구가 학교 러시아어 수업에서 아는 유학생 둘을 데려온다. 여섯이 된다. 경기 중에 러시아 말, 한국말, 영어가 섞여 날아다닌다. 같은 반 아이 하나가 러시아 말로 '패스!'를 배워 외친다. 사샤가 웃느라 공을 놓친다. 끝나고 같은 반 아이가 말한다. \"다음 주에도 하자.\"", "Your friend brings two international students from the campus Russian class. Six players. During the game, Russian, Korean and English fly around. A classmate learns \"pass!\" in Russian and yells it. Sasha laughs so hard they drop the ball. Afterward the classmate says, \"Let's do this next week too.\""]],
       [["같은 반 아이들에게 아까 한 말을 사샤에게 사과하라고 다그친다", "Demand the classmates apologize to Sasha for what they said"], 0, ["아이 둘이 웅얼거린다. \"미안.\" 그리고 바로 코트를 나간다. 사샤는 공을 든 채 서 있다. 월요일 교실에서 아이들은 사샤 쪽을 보지 않는다.", "The two mumble, \"Sorry,\" and leave the court right away. Sasha stands holding the ball. In class on Monday, the kids don't look Sasha's way."]]]],
    [["학교 사회 시간 '나의 뿌리' 발표. 사샤가 걱정한다. \"우리 집 이야기는 길어요. 할머니의 할머니가 연해주에서 기차에 실려 중앙아시아로 갔어요. 1937년에. 그걸 한국말로 어떻게 해요?\"", "A \"My Roots\" presentation in social studies. Sasha is worried. \"Our family story is long. Grandma's grandma was loaded onto a train from the Russian Far East to Central Asia. In 1937. How do I say that in Korean?\""],
      [[["사샤가 러시아 말로 발표하고, 농구 하던 같은 반 아이가 낱말 카드를 들고 한국말로 옮겨 주게 하자고 한다", "Suggest Sasha present in Russian while the classmate from basketball holds up word cards and translates into Korean"], 1, ["사샤가 러시아 말로 말한다. 같은 반 아이가 카드를 넘기며 한국말로 옮긴다. '기차. 한 달. 겨울. 할머니의 할머니.' 교실이 조용하다. 마지막에 사샤가 한국말로 말한다. \"그래서 저는 세 나라 말을 해요. 부족한 게 아니에요.\" 박수가 나온다.", "Sasha speaks in Russian. The classmate flips cards, translating: \"Train. One month. Winter. Grandma's grandma.\" The room is silent. At the end Sasha says in Korean, \"So I speak three languages. That's not a lack.\" Applause."]],
       [["할머니가 오래된 가족사진 한 장을 빌려주게 하고, 사샤가 사진 속 사람을 한국말로 한 명씩 소개하게 한다", "Have Grandma lend an old family photo, and let Sasha introduce each person in it in Korean"], 1, ["누렇게 바랜 사진. 목화밭 앞에 선 열두 명. 사샤가 하나씩 짚는다. \"할머니의 할머니. 할머니의 아빠. 할머니.\" 짧은 한국말이다. 그래도 다 전해진다. 선생님이 묻는다. \"사진 복사해서 교실에 걸어도 될까?\" 사샤가 고개를 끄덕인다.", "A yellowed photo: twelve people before a cotton field. Sasha points to each. \"Grandma's grandma. Grandma's dad. Grandma.\" Simple Korean, but it all comes through. The teacher asks, \"May we copy this and hang it in the classroom?\" Sasha nods."]],
       [["한국말이 서툴러 창피할 수 있으니 이번 발표는 빠지자고 한다", "Say their Korean is shaky and it might be embarrassing, so skip this presentation"], 0, ["사샤 차례가 넘어간다. 다른 아이들의 뿌리 이야기가 이어진다. 사샤는 공책에 러시아 말로 뭔가를 썼다가 지운다. 그날 저녁 할머니가 묻는다. \"발표 잘했니?\" 사샤는 대답하지 않는다.", "Sasha's turn is skipped. Other kids' root stories go on. Sasha writes something in Russian in a notebook, then erases it. That evening Grandma asks, \"How was the presentation?\" Sasha doesn't answer."]]]],
    [["한 달 뒤. 노은 아파트 단지 가을 장터. 사샤 할머니가 한쪽에 작은 상을 편다. 고려인 당근 김치. 채 썬 당근에 고수, 식초, 고춧가루. 사샤가 옆에서 낯선 표정으로 서 있다. 장터에 손님이 오기 시작한다.", "A month later, the autumn market in a Noeun apartment complex. Sasha's grandma sets up a small table: Koryo-saram carrot kimchi, shredded carrots with coriander, vinegar and chili. Sasha stands beside it, unsure. Customers begin arriving."],
      [[["사샤가 한국말, 러시아 말 두 줄로 상차림 판을 직접 쓰게 한다", "Let Sasha write the table's sign themselves, in Korean and Russian"], 1, ["'당근 김치. 할머니의 할머니가 기차 타고 간 곳에서 만든 김치. / Морковча.' 손님 하나가 판을 읽고 묻는다. \"기차 타고 간 곳이 어디예요?\" 사샤가 한국말로 천천히 답한다. 끝까지. 손님이 두 통을 산다.", "\"Carrot kimchi. Kimchi made where Grandma's grandma went by train. / Морковча.\" A customer reads it and asks, \"Where did they go by train?\" Sasha answers slowly in Korean, all the way through. The customer buys two tubs."]],
       [["농구 하던 같은 반 아이들이 장터에 와서 사샤 옆에서 같이 팔게 한다", "Have the basketball classmates come to the market and sell alongside Sasha"], 1, ["같은 반 아이 둘이 앞치마를 두른다. 하나가 외친다. \"고려인 당근 김치요! 맛있어요!\" 사샤가 러시아 말로 따라 외친다. 지나가던 러시아 말 하는 가족 하나가 멈춰 선다. 할머니가 그 가족과 오래 이야기한다. 웃음소리가 크다.", "Two classmates tie on aprons. One shouts, \"Koryo-saram carrot kimchi! It's delicious!\" Sasha echoes in Russian. A passing Russian-speaking family stops. Grandma talks with them a long time, laughing loudly."]],
       [["손님들이 낯설어할 수 있으니 그냥 '당근 무침'이라고만 쓰자고 한다", "Say customers might find it strange, so just label it \"seasoned carrots\""], 0, ["'당근 무침.' 손님들이 지나친다. 하나가 맛을 보고 말한다. \"식초가 세네.\" 할머니가 판을 내려다본다. 사샤가 그 판을 뒤집는다. 뒷면은 비어 있다.", "\"Seasoned carrots.\" Customers walk past. One tastes it. \"Too much vinegar.\" Grandma looks down at the sign. Sasha flips it over. The back is blank."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.root_card) K.bag.ITEMS.root_card = { ic: "🫚", n: ["사샤의 세 나라 낱말 카드", "Sasha's three-language word card"], price: 0, buff: 10, d: ["한국말, 러시아 말, 할머니 옛 고려말이 한 장에 적힌 낱말 카드. 들고 있으면 10분 동안 XP +10%.", "A word card with Korean, Russian and Grandma's old Koryo-mar on one face. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("gor:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("goryeoroots:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🫚 노은 아파트 농구 코트, 우즈베키스탄에서 온 열다섯 사샤가 혼자 공을 던진다. \"얼굴은 한국 사람인데 왜 한국말을 못 해?\"", "🫚 On a Noeun apartment court, fifteen-year-old Sasha from Uzbekistan shoots alone. \"Their face is Korean, so why can't they speak Korean?\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "goryeoroots"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("root_card", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("사샤의 당근 김치", "Sasha's Carrot Kimchi"));
      if (good) K.life?.add?.("social", 8);
      K.emit("goryeoRoots", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🫚", color: "#fdba8c", t: L("사샤의 당근 김치", "Sasha's Carrot Kimchi"), m: L(`${S.step + 1}/${N}장, 노은 아파트 단지 농구 코트`, `Chapter ${S.step + 1}/${N}, A basketball court in a Noeun apartment complex`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "goryeoroots"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🫚 사샤의 당근 김치", "🫚 Sasha's Carrot Kimchi"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은 중학교 사회 교실 벽에 누렇게 바랜 목화밭 사진 한 장. 장터 상 위엔 \"당근 김치 / Морковча\".", "On the wall of a Noeun middle school social studies room, a yellowed photo of a cotton field. On a market table: \"Carrot kimchi / Морковча.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orgo:" + S.step + a) - mix("orgo:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "goryeoroots-done";
            p.append(el("p", null, res.gift ? L("사샤가 낱말 카드 한 장을 건넨다. \"선생님 것도 만들었어요. 러시아 말 발음은 아직 틀려도 돼요.\"", "Sasha hands you a word card. \"I made one for you too. Your Russian can still be wrong.\"") : L("사샤 할머니가 당근 김치 한 통을 싸 준다. \"식초는 내 맘대로 넣었어.\"", "Sasha's grandma packs you a tub of carrot kimchi. \"I put in as much vinegar as I liked.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.goryeoRoots = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
