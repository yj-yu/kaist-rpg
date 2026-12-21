/* campus-adobonight.js: 🌺 아도보 저녁. 필리핀에서 와 유성에 산 지 열두 해 된 마리셀(지어낸 인물)이 귀화 시험을 준비한다. 한국어로 장 보고, 학부모 상담 하고, 동네 반찬 가게에서 일한다. 그런데 시험지 속 낱말은 낯설다. 열한 살 루하는 "엄마 발음 틀렸어"라고 웃는다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 유성(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 공부 노트, 2장 집에서 쓰는 말, 3장 모의 면접, 4장 이름 고르기, 5장 결과 날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 studynote(공부 노트, 버프).
   이벤트 adoboNight {step, good, done, warm}
   API: KRPG.adoboNight = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.adobonight.v1"  끄기 ?adobonight=0, 시험 ?adobonightany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]adobonight=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.adobonight.v1", ANY = /[?&]adobonightany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["유성 반찬 가게 뒷방, 점심 손님이 빠진 오후. 마리셀이 앞치마를 걸친 채 문제집을 편다. '지방 자치 단체', '삼권 분립', '국경일'. 형광펜 줄이 빽빽하다. \"말은 다 하는데요, 이런 낱말은 한 번도 써 본 적이 없어요. 열두 해 살았는데.\"", "The back room of a side-dish shop in Yuseong, after the lunch rush. Maricel opens a workbook, apron still on. 'Local self-government', 'separation of powers', 'national holidays'. Highlighter everywhere. \"I can talk about anything. But I've never once used words like these. Twelve years here.\""],
      [[["낱말마다 마리셀이 이미 아는 일과 이어 적어 보자고 한다. 구청 민원, 주민 센터 갔던 날, 루하 학교 휴일", "Suggest linking each word to something Maricel already knows: the district office, trips to the community center, Ruha's school holidays"], 1, ["'지방 자치 단체' 옆에 '쓰레기 봉투 값 정하는 곳'. '국경일' 옆에 '루하 학교 쉬는 날, 태극기 단 날'. 마리셀이 웃는다. \"아, 이거 다 해 본 거네요. 이름만 몰랐어요.\"", "Next to 'local self-government': 'who sets the price of trash bags'. Next to 'national holidays': 'Ruha's days off, the days we hang the flag'. Maricel laughs. \"Oh, I've done all of these. I just didn't know the names.\""]],
       [["동네 가족 센터 한국어 교실 저녁반을 같이 알아보자고 한다. 같은 시험 준비하는 사람들이 있다고", "Suggest looking up the evening Korean class at the neighborhood family center, where others are studying for the same test"], 1, ["저녁반엔 베트남, 우즈베키스탄, 캄보디아에서 온 사람들. 다 같은 문제집이다. 마리셀이 옆자리 사람과 형광펜을 바꿔 쓴다. \"나만 어려운 게 아니었네.\"", "The evening class has people from Vietnam, Uzbekistan and Cambodia. Same workbook, all of them. Maricel trades highlighters with the person next to them. \"So it's not just me.\""]],
       [["기출 문제 답만 통째로 외우면 빠르다고 한다", "Say it's faster to just memorize the answers to past questions"], 0, ["마리셀이 답 번호를 외운다. 3, 1, 4, 2. 다음 날 모의 문제는 순서가 바뀌어 있다. 마리셀이 문제집을 덮는다. \"번호는 기억나는데, 왜 그런지는 하나도 몰라요.\"", "Maricel memorizes answer numbers. 3, 1, 4, 2. The next day the practice test has them shuffled. Maricel closes the workbook. \"I remember the numbers. I have no idea why any of them are right.\""]]]],
    [["저녁 식탁. 마리셀이 소리 내어 읽는다. \"삼권 분닙.\" 루하가 숟가락을 든 채 웃는다. \"엄마, 분립이야. 분닙 아니고.\" 마리셀도 웃는다. 그런데 그 뒤로 말이 줄었다. 오늘은 루하 앞에서 문제집을 펴지 않는다.", "Dinner. Maricel reads aloud. \"Separation of pow-uhs.\" Ruha laughs, spoon in hand. \"Mom, it's powers. Not pow-uhs.\" Maricel laughs too. But they talk less after that. Tonight, the workbook stays closed in front of Ruha."],
      [[["루하에게 저녁마다 십 분씩 '사회 선생님'을 맡겨 보자고 한다. 틀려도 웃지 않기 약속과 함께", "Suggest making Ruha the 'social studies teacher' for ten minutes each evening, with a promise not to laugh at mistakes"], 1, ["루하가 안경 쓴 흉내를 내며 문제를 낸다. \"국회는 무슨 일을 할까요?\" 마리셀이 답한다. 루하가 별 스티커를 붙인다. \"엄마, 이거 나도 학교에서 배우는 거야. 같이 하니까 쉽다.\"", "Ruha pretends to push up glasses and asks, \"What does the National Assembly do?\" Maricel answers. Ruha adds a star sticker. \"Mom, I'm learning this at school too. It's easier together.\""]],
       [["대신 마리셀이 루하에게 필리핀 말을 하루 한 낱말씩 가르쳐 주자고 한다. 서로 배우기", "Suggest Maricel teach Ruha one Filipino word a day in return, so they both learn"], 1, ["\"Salamat. 고맙다는 뜻.\" 루하가 따라 한다. 발음이 이상하다. 이번엔 마리셀이 웃는다. 루하가 어깨를 으쓱한다. \"어렵네. 엄마는 이걸 매일 했구나.\"", "\"Salamat. It means thank you.\" Ruha repeats it. The pronunciation is off. This time Maricel laughs. Ruha shrugs. \"That's hard. You did this every single day.\""]],
       [["집에서는 한국어만 쓰면 시험에 더 도움이 된다고, 필리핀 말은 당분간 쉬자고 한다", "Say speaking only Korean at home will help more with the test, so put Filipino on hold for now"], 0, ["집이 조용해진다. 마리셀이 필리핀 친구 전화도 밖에 나가서 받는다. 루하가 묻는다. \"엄마, 요즘 왜 노래 안 해?\" 마리셀은 대답할 낱말을 못 찾는다.", "The house goes quiet. Maricel steps outside even to take calls from friends back home. Ruha asks, \"Mom, why don't you sing anymore?\" Maricel can't find the words to answer."]]]],
    [["면접이 열흘 남았다. 마리셀이 손을 비빈다. \"필기는 이제 괜찮아요. 근데 면접은 사람이 앞에 앉아서 묻잖아요. 떨면 아는 것도 하얘져요. 가게 손님 앞에선 안 그런데.\"", "Ten days until the interview. Maricel rubs their hands. \"The written part is okay now. But in an interview a person sits across from you and asks. When I'm nervous, even what I know goes blank. Never happens with customers at the shop.\""],
      [[["반찬 가게 문 닫은 뒤, 주인공이 면접관 역을 맡아 모의 면접을 해 보자고 한다. 모르면 '다시 말씀해 주세요'도 연습", "Suggest a mock interview after the shop closes, with the player as the interviewer, including practicing 'Could you say that again, please?'"], 1, ["주인공이 묻는다. \"애국가 첫 소절을 불러 보세요.\" 마리셀이 부른다. 목소리가 떨린다. 두 번째엔 덜 떨린다. 일부러 빠르게 묻자 마리셀이 말한다. \"다시 말씀해 주세요.\" 그리고 웃는다. \"이 말 해도 되는 거였네요.\"", "The player asks, \"Please sing the first line of the national anthem.\" Maricel sings. Their voice shakes. Less the second time. When the player asks something too fast on purpose, Maricel says, \"Could you say that again, please?\" Then smiles. \"So I'm allowed to say that.\""]],
       ["friend", 1, ["친구가 말한다. \"우리 과에 귀화한 선배 있어. 면접 본 얘기 해 달라고 해 볼게.\" 화상 통화 너머로 그 선배가 웃는다. \"저도 하얘졌어요. 근데 면접관도 사람이에요. 천천히 말하면 기다려 줘요.\" 마리셀이 수첩에 적는다. '천천히. 기다려 준다.'", "Your friend says, \"There's a senior in my department who naturalized. I'll ask them to share their interview story.\" Over a video call, the senior laughs. \"I went blank too. But interviewers are people. Talk slowly and they wait.\" Maricel writes in a notebook: 'Slowly. They wait.'"]],
       [["예상 질문 답을 대본으로 써서 그대로 외우게 한다. 토씨 하나 안 틀리게", "Have Maricel write scripted answers to expected questions and memorize them word for word"], 0, ["마리셀이 대본을 외운다. 연습에서 질문이 살짝 바뀌자 대본 첫 줄부터 말한다. 엉뚱한 대답. 마리셀이 입을 다문다. \"외운 건 나오는데, 내 말이 안 나와요.\"", "Maricel memorizes the script. In practice, when a question is slightly reworded, Maricel starts from the script's first line. Wrong answer. Maricel goes silent. \"The memorized part comes out. My own words don't.\""]]]],
    [["서류를 쓰다 마리셀이 멈춘다. 이름 칸. 한국 이름을 새로 지을 수도 있고, 원래 이름을 그대로 쓸 수도 있다. 루하의 할머니가 이름을 몇 개 적어 보냈다. \"다 좋은 뜻인데요. 근데 이게 나인지 모르겠어요.\"", "Filling out forms, Maricel stops. The name field. They can choose a new Korean name, or keep the original one. Ruha's grandma sent a list of names. \"They all mean something nice. But I don't know if any of them are me.\""],
      [[["어떤 이름이 좋을지는 마리셀이 직접 고르는 거라고, 원래 이름을 그대로 써도 된다는 것까지 같이 알아본다", "Say the choice of name is Maricel's to make, and look up together that keeping the original name is an option too"], 1, ["마리셀이 한참 본다. 그리고 원래 이름을 한글로 적는다. 마리셀. \"열두 해 동안 시장 사람들이 이렇게 불렀어요. 이게 한국에서 산 내 이름이에요.\"", "Maricel looks for a long time. Then writes their original name in Hangul. 마리셀. \"For twelve years the market people have called me this. This is the name I lived in Korea with.\""]],
       [["할머니 목록과 마리셀 이름을 나란히 놓고, 루하까지 셋이 저녁에 같이 이야기해 보자고 한다", "Suggest laying grandma's list beside Maricel's name and talking it over at dinner, the three of them with Ruha"], 1, ["할머니가 말한다. \"나는 부르기 쉬우라고 적은 거지. 네가 좋은 게 제일이다.\" 루하가 끼어든다. \"엄마는 마리셀이지.\" 마리셀이 할머니 목록에서 한 글자를 가져와 가운데 이름처럼 적는다. 둘 다 웃는다.", "Grandma says, \"I just wrote ones that are easy to say. What you like is what matters.\" Ruha jumps in. \"Mom is Maricel.\" Maricel borrows one syllable from grandma's list and writes it in like a middle name. Both of them laugh."]],
       [["시험 붙으려면 한국 이름이 유리할 거라며, 할머니 목록 첫 번째를 그냥 쓰자고 한다", "Say a Korean name will probably look better for the test, so just use the first one on grandma's list"], 0, ["마리셀이 첫 번째 이름을 적는다. 서류는 깔끔하다. 그날 밤 가게 단골이 \"마리셀 씨!\" 하고 부르자 마리셀이 잠깐 대답을 망설인다. 이름이 시험이랑 무슨 상관인지, 아무도 말해 주지 않았다.", "Maricel writes the first name. The form looks tidy. That night, when a regular calls out \"Maricel!\", Maricel hesitates before answering. Nobody ever said what a name had to do with the test."]]]],
    [["결과 문자가 오는 날. 마리셀이 반찬 가게 카운터에서 휴대폰을 엎어 둔다. 손님이 올 때마다 뒤집었다 다시 엎는다. \"붙으면 좋겠어요. 근데 떨어지면, 루하 앞에서 어떤 얼굴을 해야 할지 모르겠어요.\"", "Results day. At the side-dish shop counter, Maricel keeps their phone face down. Every time a customer comes in, they flip it over and back. \"I hope I passed. But if I didn't, I don't know what face to make in front of Ruha.\""],
      [[["결과와 상관없이 오늘 저녁은 아도보를 끓여 공부한 열두 달을 축하하자고 한다", "Suggest that, whatever the result, tonight they cook adobo and celebrate the twelve months of studying"], 1, ["간장과 식초 냄새가 반찬 가게 뒷방까지 번진다. 문자가 온다. 합격. 마리셀이 국자를 든 채 운다. 루하가 별 스티커 한 판을 통째로 엄마 앞치마에 붙인다.", "The smell of soy and vinegar fills the back room. The text arrives. Passed. Maricel cries, ladle in hand. Ruha sticks a whole sheet of star stickers on Mom's apron."]],
       [["가족 센터 저녁반 다음 사람들을 위해 마리셀의 낱말 노트를 남기자고 한다", "Suggest leaving Maricel's word notebook for the next people in the family center's evening class"], 1, ["노트 첫 장에 마리셀이 적는다. '지방 자치 단체 = 쓰레기 봉투 값 정하는 곳. 모르면 다시 말씀해 주세요.' 저녁반 선생님이 사진을 찍어 간다. 그리고 문자가 온다. 합격.", "On the notebook's first page, Maricel writes: 'Local self-government = who sets the price of trash bags. If you don't know, say: could you say that again, please.' The evening class teacher snaps a photo. Then the text arrives. Passed."]],
       [["떨어지면 창피하니 오늘은 아무에게도 말하지 말고 혼자 확인하자고 한다", "Say failing would be embarrassing, so tell no one today and check alone"], 0, ["마리셀이 화장실에서 혼자 문자를 연다. 합격. 그런데 나와서 루하를 봐도 말이 안 나온다. 그날 저녁은 그냥 평소 반찬. 루하가 일주일 뒤에야 서랍에서 통지서를 찾는다. \"엄마, 왜 나한테 말 안 했어?\"", "Maricel opens the text alone in the restroom. Passed. But stepping out and seeing Ruha, the words won't come. Dinner is the usual side dishes. A week later Ruha finds the letter in a drawer. \"Mom, why didn't you tell me?\""]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.studynote) K.bag.ITEMS.studynote = { ic: "🌺", n: ["공부 노트", "The study notebook"], price: 0, buff: 10, d: ["마리셀이 낱말마다 사는 일을 이어 적은 귀화 시험 공부 노트. 들고 있으면 10분 동안 XP +10%.", "Maricel's naturalization test notebook, every word tied to something from daily life. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("ado:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("adobonight:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🌺 유성 반찬 가게 뒷방, 마리셀이 앞치마를 두른 채 형광펜으로 문제집을 칠하고 있다.", "🌺 In the back room of a Yuseong side-dish shop, Maricel is highlighting a workbook, apron still on."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "adobonight"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("studynote", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("아도보 저녁", "Adobo Night"));
      if (good) K.life?.add?.("social", 8);
      K.emit("adoboNight", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🌺", color: "#fbcfe8", t: L("아도보 저녁", "Adobo Night"), m: L(`${S.step + 1}/${N}장, 유성 반찬 가게 뒷방`, `Chapter ${S.step + 1}/${N}, The back room of a Yuseong side-dish shop`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "adobonight"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🌺 아도보 저녁", "🌺 Adobo Night"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("유성 반찬 가게 카운터에 별 스티커가 잔뜩 붙은 앞치마가 걸려 있다. 그 옆 쪽지. '다시 말씀해 주세요. 괜찮은 말.'", "An apron covered in star stickers hangs at the Yuseong side-dish shop counter. A note beside it: \"Could you say that again, please. It's okay to say.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orad:" + S.step + a) - mix("orad:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "adobonight-done";
            p.append(el("p", null, res.gift ? L("마리셀이 낡은 노트를 건넨다. \"다음 사람한테 줄 건 사진으로 남겼어요. 이건 당신 거예요.\"", "Maricel hands over a worn notebook. \"I photographed it for the next class. This one's yours.\"") : L("마리셀이 아도보 한 통을 싸 준다. \"면접관 역 해 준 사람, 당신이 처음이에요.\"", "Maricel packs a container of adobo for you. \"You were the first one to play the interviewer for me.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.adoboNight = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
