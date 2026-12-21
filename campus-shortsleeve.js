/* campus-shortsleeve.js: 🩳 반소매의 여름. 갈마동 열 살 서이(지어낸 인물)는 아토피가 있다. 팔꿈치 안쪽과 무릎 뒤가 늘 빨갛고, 밤마다 긁다 깬다. 한여름에도 긴소매를 입는다. 반 아이 하나가 "그거 옮아?"라고 물은 뒤로 체육 시간마다 보건실에 간다. 혼자 서이를 키우는 아빠는 연고가 무섭다는 글을 읽고 몰래 연고를 줄였다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 월평, 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 긴소매, 2장 연고, 3장 옮아?, 4장 밤, 5장 물놀이. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 coolband(시원한 손목띠, 버프).
   이벤트 shortSleeve {step, good, done, warm}
   API: KRPG.shortSleeve = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.shortsleeve.v1"  끄기 ?shortsleeve=0, 시험 ?shortsleeveany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]shortsleeve=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.shortsleeve.v1", ANY = /[?&]shortsleeveany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["삼십 도가 넘는 오후, 갈마동 놀이터. 아이들은 반소매에 반바지다. 서이만 긴소매 티셔츠를 입고 미끄럼틀 그늘에 앉아 있다. 소매 안에서 팔을 긁는다. 아빠가 벤치에서 말한다. \"덥다고 벗으라고 해도 안 벗어요. 보이는 게 싫대요.\"", "An afternoon over thirty degrees, a Galma-dong playground. The kids are in short sleeves and shorts. Only Seoi wears a long-sleeved T-shirt, sitting in the shade of the slide, scratching inside the sleeve. Seoi's dad says from the bench, \"I tell them to take it off in this heat, but they won't. They hate it being seen.\""],
      [[["서이에게 긴소매가 편한지 덥고 가려운지만 물어보고, 서이 대답을 기다린다", "Just ask Seoi whether the long sleeves feel comfortable or hot and itchy, and wait for the answer"], 1, ["서이가 한참 있다 말한다. \"더워요. 땀 나면 더 가려워요. 근데 보이면 애들이 쳐다봐요.\" 아빠가 놀란다. \"땀 나면 더 가렵다는 거, 처음 들었어.\" 서이가 소매를 걷는다. 팔꿈치 안쪽이 빨갛다. \"여기가 제일 가려워요.\"", "After a while Seoi says, \"It's hot. When I sweat it itches more. But if people see, the kids stare.\" Dad is surprised. \"I never heard that sweat makes it worse.\" Seoi rolls up a sleeve. The inside of the elbow is red. \"This spot itches the most.\""]],
       [["얇고 시원한 면 소재 긴소매나 팔토시처럼 서이가 고를 수 있는 다른 옷을 같이 찾아본다", "Look together for other clothes Seoi could choose, like thin cool cotton long sleeves or arm sleeves"], 1, ["갈마동 시장 옷가게. 얇은 면 셔츠, 통풍 잘되는 팔토시, 헐렁한 반소매. 서이가 고른다. 하늘색 팔토시. \"이건 축구 선수들도 하는 거잖아요.\" 놀이터에 돌아와 서이가 미끄럼틀에 올라간다. 땀이 덜 찬다.", "A clothing stall at the Galma-dong market: thin cotton shirts, breathable arm sleeves, loose short sleeves. Seoi picks sky-blue arm sleeves. \"Soccer players wear these, right?\" Back at the playground, Seoi climbs the slide. Less sweat trapped."]],
       [["보기 싫어도 여름엔 반소매가 낫다며, 오늘은 그냥 벗자고 서이를 설득한다", "Say short sleeves are better in summer even if it's not pretty, and talk Seoi into taking the long sleeves off today"], 0, ["서이가 마지못해 벗는다. 아이 하나가 서이 팔을 본다. \"어, 그거 뭐야?\" 서이가 팔을 등 뒤로 숨긴다. 그대로 집에 간다. 그날 밤 서이는 긴소매를 입고 잔다. 땀이 차서 새벽까지 긁는다.", "Seoi reluctantly takes them off. A kid sees Seoi's arm. \"Whoa, what's that?\" Seoi hides the arm behind their back and goes straight home. That night Seoi sleeps in long sleeves. Sweaty, Seoi scratches until dawn."]]]],
    [["서이 집. 아빠가 연고 통을 보여 준다. 소아과에서 받은 것. \"인터넷에서 연고가 몸에 나쁘다는 글을 봤어요. 그래서 반만 발라요. 이틀에 한 번.\" 서이 무릎 뒤가 갈라져 있다. 아빠 옆에는 '천연 소금물 목욕' 글이 띄워진 휴대폰.", "Seoi's home. Dad shows you the ointment tube from the pediatrician. \"I read online that ointments are bad for the body. So I only use half. Every other day.\" The backs of Seoi's knees are cracked. Beside Dad is a phone open to a post about \"natural salt-water baths.\""],
      [[["연고를 어떻게 얼마나 바를지 다음 진료 때 의사에게 직접 물어보자고 하고, 질문을 같이 적는다", "Suggest asking the doctor directly at the next visit how much ointment to use and how, and write the questions down together"], 1, ["아빠가 적는다. 1. 얼마나 오래 발라도 되나요? 2. 좋아지면 어떻게 줄이나요? 3. 보습제는 언제? 진료실에서 의사가 하나씩 답한다. \"처방대로 바르고, 줄일 땐 같이 정해요. 몰래 줄이면 더 심해져서 결국 더 많이 쓰게 돼요.\" 아빠가 공책에 받아 적는다.", "Dad writes: 1. How long can we use it? 2. How do we taper when it improves? 3. When does moisturizer go on? In the exam room, the doctor answers each one. \"Use it as prescribed, and we'll decide together when to taper. Cutting back secretly makes it flare, and then you end up using more.\" Dad takes notes."]],
       [["목욕 뒤 삼 분 안에 보습제 바르기를 서이와 아빠가 같이 하는 놀이로 만들어 본다", "Turn moisturizing within three minutes after a bath into a game Seoi and Dad do together"], 1, ["욕실 앞 모래시계, 삼 분. 서이가 수건으로 톡톡 두드리고, 아빠가 보습제를 짠다. 서이가 다리, 아빠가 등. 모래가 다 떨어지기 전에 끝내면 스티커 하나. 일주일 뒤 서이 무릎 뒤 갈라진 데가 붙었다. 서이가 스티커판을 보여 준다. 일곱 개.", "An hourglass outside the bathroom: three minutes. Seoi pats dry with a towel; Dad squeezes out the moisturizer. Seoi does the legs, Dad the back. Finish before the sand runs out and get a sticker. A week later, the cracks behind Seoi's knees have closed. Seoi shows the sticker chart: seven."]],
       [["연고가 걱정되면 천연 소금물 목욕이 순하다니 그걸로 바꿔 보자고 한다", "If the ointment's a worry, say salt-water baths are gentler and suggest switching to those"], 0, ["아빠가 소금물을 받는다. 서이가 발을 넣자마자 소리를 지른다. 갈라진 데가 쓰라리다. 사흘 뒤 서이 팔꿈치에 진물이 난다. 결국 소아과에 다시 간다. 의사가 말한다. \"처음보다 더 세게 써야겠네요.\"", "Dad fills a salt-water bath. The moment Seoi's foot goes in, Seoi screams; the cracked skin stings. Three days later, Seoi's elbow is weeping. They end up back at the pediatrician. The doctor says, \"Now we'll need something stronger than before.\""]]]],
    [["학교 체육 시간. 반 아이가 서이 팔을 보고 묻는다. \"그거 옮아?\" 주변 아이들이 한 발 물러선다. 서이가 보건실로 간다. 그날부터 서이는 체육 시간마다 보건실에 간다. 담임 지 선생님은 이유를 모른다.", "PE class. A classmate sees Seoi's arm and asks, \"Is that catching?\" The kids nearby step back. Seoi goes to the nurse's office, and from then on goes there every PE period. Homeroom teacher Ji doesn't know why."],
      [[["서이와 아빠가 지 선생님에게 아토피를 설명하고, 체육 뒤 씻을 시간을 부탁하게 한다", "Have Seoi and Dad explain atopic dermatitis to Teacher Ji and ask for time to rinse off after PE"], 1, ["지 선생님이 듣고 끄덕인다. \"체육 끝나고 오 분, 보건실에서 땀 닦고 보습제 바르고 와.\" 그리고 다음 날 반 전체에 말한다. \"아토피는 옮지 않아. 땀이 나면 가려워서 힘든 거야.\" 서이를 쳐다보는 아이는 있다. 물러서는 아이는 없다.", "Teacher Ji listens and nods. \"After PE, take five minutes in the nurse's office to wipe off sweat and moisturize.\" The next day, Teacher Ji tells the whole class, \"Atopic dermatitis isn't catching. Sweat makes it itch, and that's hard.\" Some kids still look at Seoi. Nobody steps back."]],
       ["friend", 1, ["친구가 말한다. \"서이가 반 애들한테 직접 말하는 게 제일 세.\" 셋이 서이 발표 종이를 만든다. 제목은 서이가 정했다. '내 피부가 하는 일.' 땀, 보습, 긁지 않는 법. 마지막 줄은 서이 생각. '옮지 않음. 대신 하이파이브는 괜찮음.' 발표가 끝나자 아까 물었던 아이가 손을 든다. 하이파이브.", "Your friend says, \"It's strongest if Seoi tells the class directly.\" The three of you make Seoi's presentation sheet. Seoi picked the title: \"What My Skin Does.\" Sweat, moisturizer, how not to scratch. The last line is Seoi's own idea: \"Not catching. High fives are fine.\" When it's over, the kid who asked earlier raises a hand. High five."]],
       [["괜히 일 키우지 말고, 체육 시간엔 계속 보건실에 가 있는 게 편하겠다고 한다", "Say not to make a fuss, and that it's easier to keep going to the nurse's office during PE"], 0, ["서이가 그렇게 한다. 한 달 동안 피구를 한 번도 안 한다. 반 아이들 사이에 말이 돈다. '서이는 체육 빠지는 애.' 운동회 날 서이 반이 계주 순서를 짠다. 서이 이름은 없다.", "Seoi does. A whole month without dodgeball. Word goes around the class: \"Seoi's the one who skips PE.\" On sports day, Seoi's class lines up the relay order. Seoi's name isn't on it."]]]],
    [["새벽 두 시. 서이 방에서 긁는 소리가 난다. 아빠가 문 앞에 서 있다. 아빠 눈도 빨갛다. 일 년째 제대로 잔 날이 없다. 아빠가 말한다. \"긁지 말라고 하면 울어요. 안 하면 피 나도록 긁고.\"", "2 a.m. Scratching sounds from Seoi's room. Dad stands at the door, eyes red too; a year without a proper night's sleep. \"If I tell them not to scratch, they cry. If I don't, they scratch till it bleeds.\""],
      [[["긁지 말라는 말 대신, 가려울 때 할 일을 서이와 정하자고 한다. 시원한 수건, 꾹 누르기", "Instead of saying 'don't scratch,' work out with Seoi what to do when it itches: a cool towel, pressing down"], 1, ["서이가 고른다. 냉장고 속 작은 수건, 손바닥으로 꾹 누르기, 손톱은 금요일마다 짧게. 서이 침대 옆 작은 통에 시원한 수건 둘. 그날 밤 서이가 깬다. 긁는 대신 수건을 팔에 댄다. 아빠는 문 앞에 서 있지 않고 잔다. 아침에 서이가 말한다. \"두 번 깼는데 혼자 했어.\"", "Seoi chooses: a little towel from the fridge, pressing hard with a palm, nails trimmed short every Friday. Two cool towels in a small box by Seoi's bed. That night Seoi wakes and lays a towel on the arm instead of scratching. Dad sleeps instead of standing at the door. In the morning Seoi says, \"I woke up twice, but I handled it myself.\""]],
       [["아빠도 쉬어야 하니, 아토피 아이 부모 모임이나 상담이 있는지 같이 알아본다", "Since Dad needs rest too, look together for a support group or counseling for parents of kids with atopic dermatitis"], 1, ["대전 아토피 천식 교육 정보 센터 같은 곳에서 부모 교실이 열린다. 토요일 오전. 아빠가 간다. 옆자리 부모가 말한다. \"저도 몰래 연고 줄였었어요.\" 아빠가 웃는다. 처음으로 혼자가 아니라는 표정이다. 그 주 아빠는 서이 손톱 깎는 날을 달력에 적는다.", "There's a parents' class at a regional atopy and asthma education center on Saturday mornings. Dad goes. The parent in the next seat says, \"I secretly cut back the ointment too.\" Dad laughs, looking for the first time like they're not alone. That week Dad marks Seoi's nail-trimming day on the calendar."]],
       [["밤에 못 긁게 장갑을 끼우고 꽉 묶어 두자고 한다", "Suggest putting gloves on Seoi at night and tying them tight so Seoi can't scratch"], 0, ["서이가 장갑을 낀 채 잔다. 새벽, 서이가 장갑 낀 손으로 이불에 팔을 문지른다. 더 빨개진다. 서이가 운다. \"나 묶인 것 같아.\" 아빠가 장갑을 푼다. 둘 다 그날 밤을 거실에서 깬 채 보낸다.", "Seoi sleeps in gloves. At dawn, Seoi rubs their arm against the blanket with gloved hands. It gets redder. Seoi cries. \"I feel tied up.\" Dad takes the gloves off. They both spend the rest of the night awake in the living room."]]]],
    [["팔월, 반 아이들이 갑천 물놀이장에 간다. 서이가 간다고 한다. 그런데 수영복 앞에서 멈춘다. 반소매 수영복이다. 아빠가 말한다. \"긴소매 래시가드 사 줄까?\" 서이가 고개를 젓는다. \"이번엔 그냥 이거.\"", "In August, Seoi's class is going to the Gapcheon water park. Seoi says they'll go, then freezes in front of the swimsuit: short sleeves. Dad says, \"Want me to get you a long-sleeved rash guard?\" Seoi shakes their head. \"This time, just this.\""],
      [[["서이 선택대로 가고, 물놀이 뒤 맑은 물로 헹구고 보습제 바를 준비물을 같이 챙긴다", "Go with Seoi's choice, and pack what's needed to rinse with clean water and moisturize afterward"], 1, ["가방에 생수 두 병, 작은 수건, 보습제. 물놀이장. 서이가 반소매로 물에 들어간다. 아이 하나가 서이 팔을 본다. 다른 아이가 먼저 말한다. \"그거 옮는 거 아니야. 서이가 발표했잖아.\" 서이가 물을 튀긴다. 끝나고 서이가 혼자 헹구고 바른다. 삼 분 안에.", "In the bag: two bottles of water, a small towel, moisturizer. At the water park, Seoi gets in wearing short sleeves. A kid looks at Seoi's arm. Another kid speaks first: \"That's not catching. Seoi gave a talk on it.\" Seoi splashes. Afterward Seoi rinses off and moisturizes alone, within three minutes."]],
       [["물놀이 사진을 찍어 서이가 원하면 지 선생님 반 게시판에 올리게 한다", "Take photos at the water park and, if Seoi wants, post one on Teacher Ji's class board"], 1, ["서이가 고른 사진. 반소매 수영복, 팔꿈치가 보이고, 입이 크게 웃고 있다. 서이가 사진 밑에 쓴다. '여름 처음으로 반소매.' 지 선생님이 반 게시판에 올린다. 댓글 스물두 개. 그중 하나. '서이 물총 짱 셈.'", "Seoi's pick: short-sleeved swimsuit, elbows visible, a huge grin. Under it Seoi writes, \"First short-sleeve summer.\" Teacher Ji posts it on the class board. Twenty-two comments, one of which reads, \"Seoi's water gun is the strongest.\""]],
       [["혹시 모르니 이번에도 긴소매 래시가드를 입고 가는 게 안전하겠다고 한다", "Say a long-sleeved rash guard would be safer, just in case"], 0, ["서이가 래시가드를 입는다. 물놀이는 즐겁다. 그런데 사진 속 서이만 긴소매다. 돌아오는 버스에서 서이가 말한다. \"나 이번엔 반소매 입고 싶었는데.\" 아빠가 대답을 못 한다. 반소매 수영복은 서랍에 그대로 있다.", "Seoi wears the rash guard. The water park is fun. But in the photos, Seoi is the only one in long sleeves. On the bus home Seoi says, \"I wanted short sleeves this time.\" Dad can't answer. The short-sleeved swimsuit stays in the drawer."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.coolband) K.bag.ITEMS.coolband = { ic: "🩳", n: ["시원한 손목띠", "The cool wristband"], price: 0, buff: 10, d: ["서이가 냉장고에 넣어 두는 것과 같은 시원한 손목띠. 들고 있으면 10분 동안 XP +10%.", "A cool wristband like the ones Seoi keeps in the fridge. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sho:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("shortsleeve:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🩳 삼십 도 넘는 갈마동 놀이터, 서이만 긴소매를 입고 미끄럼틀 그늘에 앉아 소매 안을 긁는다.", "🩳 On a Galma-dong playground over thirty degrees, only Seoi wears long sleeves, sitting in the slide's shade and scratching inside a sleeve."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "shortsleeve"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("coolband", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("반소매의 여름", "A Short-Sleeve Summer"));
      if (good) K.life?.add?.("social", 8);
      K.emit("shortSleeve", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🩳", color: "#bae6fd", t: L("반소매의 여름", "A Short-Sleeve Summer"), m: L(`${S.step + 1}/${N}장, 갈마동 놀이터와 서이네 집`, `Chapter ${S.step + 1}/${N}, A Galma-dong playground and Seoi's home`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "shortsleeve"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🩳 반소매의 여름", "🩳 A Short-Sleeve Summer"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 초등학교 보건실 문에 서이가 그린 안내. '체육 끝나고 오 분: 땀 닦기, 보습제. 옮지 않음, 하이파이브 환영.'", "A sign Seoi drew on the Galma-dong elementary nurse's office door: \"Five minutes after PE: wipe sweat, moisturize. Not catching. High fives welcome.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평, 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong or Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsh:" + S.step + a) - mix("orsh:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "shortsleeve-done";
            p.append(el("p", null, res.gift ? L("서이가 시원한 손목띠를 건넨다. \"냉장고에 넣었다가 쓰세요. 가려울 때 말고 더울 때도 좋아요.\"", "Seoi hands over a cool wristband. \"Chill it in the fridge. Good for when it's hot, not just itchy.\"") : L("서이가 스티커판을 보여 준다. 칸이 다 찼다. \"삼 분 안에 바르기, 이제 눈 감고도 해요.\"", "Seoi shows you a full sticker chart. \"Moisturizing in three minutes. I can do it with my eyes closed now.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.shortSleeve = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
