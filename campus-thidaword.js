/* campus-thidaword.js: 🪷 띠다의 두 언어. 미얀마에서 온 지 삼 년, 노은동 중학교 2학년 띠다(모두 지어낸 인물)는 집에서 한국어를 가장 잘하는 사람이라 엄마 아빠의 은행, 주민센터, 집주인 통화를 도맡느라 한 달에 닷새씩 학교를 빠진다. 주민센터 민 주무관, 담임 선생님, 주인공과 함께 띠다가 통역사가 아닌 열네 살로 돌아가는 길을 찾고, 노은 공원에서 미얀마 새해 물 축제를 여는 시내 이야기 다섯 장.
   - 버스로 노은(noeun)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 은행 번호표, 2장 집주인 전화, 3장 엄마의 첫 한국어 문장, 4장 시험 날, 5장 띤잔 물 축제. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 flowerdipper(띠다의 물 축제 꽃 바가지, 버프).
   이벤트 thidaWord {step, good, done, warm}
   API: KRPG.thidaWord = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.thidaword.v1"  끄기 ?thidaword=0, 시험 ?thidawordany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]thidaword=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.thidaword.v1", ANY = /[?&]thidawordany=1\b/.test(location.search), PLACE = "noeun";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["노은동 은행, 화요일 오전 열한 시. 교복 입은 띠다가 번호표를 쥐고 엄마 옆에 앉아 있다. 오늘 학교는 3교시까지 빠졌다. 창구 직원이 '해외 송금 한도'와 '실명 확인'을 빠르게 말한다. 띠다가 미얀마어로 옮기다 멈춘다. \"한도가... 미얀마 말로 뭐더라.\" 엄마가 띠다를 걱정스럽게 본다.", "A Noeun-dong bank, Tuesday, 11 a.m. In a school uniform, Thida holds a queue ticket beside Mom. School is missed through third period today. The teller rattles off \"overseas transfer limit\" and \"identity verification.\" Thida starts translating into Burmese and stops. \"Limit... what's that in Burmese again?\" Mom looks at Thida, worried."],
      [[["창구 직원에게 천천히, 쉬운 말로 다시 말해 달라고 부탁하고, 종이에 숫자를 적어 달라고 한다", "Ask the teller to repeat slowly in plain words and write the numbers on paper"], 1, ["직원이 펜을 든다. '한 번에 보낼 수 있는 돈: 오천 달러까지.' 숫자 밑에 줄을 긋는다. 띠다가 그 종이를 엄마에게 보여 준다. 엄마가 고개를 끄덕인다. 숫자는 통역이 필요 없다. 일이 십 분 만에 끝난다. 띠다가 시계를 본다. \"4교시는 들어갈 수 있겠다.\"", "The teller picks up a pen: \"Most you can send at once: 5,000 dollars.\" A line under the number. Thida shows Mom the paper. Mom nods. Numbers need no interpreter. Done in ten minutes. Thida checks the clock. \"I can make fourth period.\""]],
       [["은행을 나와서, 한 달에 학교를 몇 번이나 이렇게 빠지는지 띠다에게 물어본다", "Outside the bank, ask Thida how often a month school gets missed like this"], 1, ["띠다가 손가락을 접는다. \"은행 한 번, 주민센터 한 번, 집주인 한 번, 아빠 회사 서류 한 번, 동생 학교 상담 한 번. 닷새쯤요.\" 잠시 말이 없다. \"제가 안 하면 엄마 아빠가 곤란해져요. 그런데 수학이 점점 모르겠어요.\"", "Thida counts on fingers. \"The bank once, the community center once, the landlord once, Dad's work papers once, my sibling's school meeting once. About five days.\" A pause. \"If I don't, Mom and Dad get stuck. But math keeps getting harder to follow.\""]],
       [["띠다가 한국어를 잘하니 다 해 주는 게 당연하다고 말한다", "Say Thida speaks Korean well, so of course Thida should handle it all"], 0, ["띠다가 고개를 숙인다. 번호표가 손에서 구겨진다. 그날 4교시도 빠진다. 담임 선생님 문자가 온다. '띠다야, 이번 주 결석이 많네.' 띠다는 답하지 않는다.", "Thida's head drops. The queue ticket crumples. Fourth period gets missed too. A text from the homeroom teacher: \"Thida, lots of absences this week.\" Thida doesn't reply."]]]],
    [["토요일 저녁. 집주인에게서 전화가 온다. 보일러 수리비를 누가 낼지. 집주인이 화가 나 있다. 띠다가 휴대폰을 붙들고 엄마와 집주인 사이에서 말을 옮긴다. 집주인의 거친 말까지 옮겨야 할지 띠다가 망설인다. 엄마 얼굴이 굳는다.", "Saturday evening. The landlord calls about who pays for the boiler repair, and is angry. Phone pressed to an ear, Thida relays between Mom and the landlord, hesitating over whether to pass along the landlord's harsh words. Mom's face stiffens."],
      [[["주민센터에 무료 전화 통역 서비스가 있는지 같이 찾아보고, 어른 통역사가 대신 받게 하자고 한다", "Suggest looking up whether the community center offers free phone interpreting, so an adult interpreter can take the call"], 1, ["민 주무관이 월요일에 답한다. \"외국인 주민 삼자 통화 통역이 있어요. 미얀마어도 돼요. 번호 저장해 두세요.\" 다음 집주인 전화 때 띠다가 번호를 누른다. 어른 통역사가 들어온다. 띠다는 휴대폰을 엄마에게 넘기고 방에 들어가 수학 숙제를 편다.", "Officer Min replies on Monday. \"There's three-way phone interpreting for foreign residents. Burmese too. Save this number.\" Next time the landlord calls, Thida dials it. An adult interpreter joins. Thida hands the phone to Mom, goes to their room and opens the math homework."]],
       [["통화를 끝낸 뒤, 띠다에게 방금 옮긴 말들이 어땠는지 먼저 물어본다", "After the call, first ask Thida how it felt to relay those words"], 1, ["띠다가 한참 있다 말한다. \"집주인이 '말귀를 못 알아듣는다'고 했어요. 그건 엄마한테 안 옮겼어요. 근데 그 말이 제 머릿속에 남아요.\" 엄마가 미얀마어로 무언가 묻는다. 띠다가 처음으로 엄마에게 그 말을 옮긴다. 엄마가 띠다를 안는다. \"그건 네가 들을 말이 아니었어.\"", "Thida is quiet a long while. \"The landlord said Mom 'doesn't get anything.' I didn't pass that on. But it stays in my head.\" Mom asks something in Burmese. For the first time Thida translates it. Mom hugs Thida. \"That was never yours to hear.\""]],
       [["어른들 일이니 띠다가 집주인 말을 그대로 다 옮기라고 한다", "Say it's adult business, Thida should relay the landlord's words exactly"], 0, ["띠다가 거친 말까지 옮긴다. 엄마가 전화를 끊는다. 그날 밤 띠다네 집은 조용하다. 다음 날 띠다는 학교에서 친구가 장난으로 한 말에도 눈물이 난다.", "Thida relays even the harsh words. Mom hangs up. That night the home is silent. The next day at school, a friend's harmless joke brings Thida to tears."]]]],
    [["한 달 뒤 노은 도서관 한국어 교실. 엄마가 처음으로 혼자 와 앉아 있다. 띠다가 교실 문밖에서 기다린다. 선생님이 엄마에게 자기소개를 해 보라고 한다. 엄마 입술이 움직이다 멈춘다. 엄마가 문 쪽을 본다. 띠다를 찾는다.", "A month later, the Korean class at Noeun library. For the first time Mom has come alone. Thida waits outside the door. The teacher asks Mom to introduce themself. Mom's lips move, then stop. Mom looks toward the door, looking for Thida."],
      [[["띠다가 들어가 대신 말하지 말고, 문밖에서 손가락으로 엄지 하나만 들어 보이게 하자고 한다", "Suggest Thida not go in to speak for Mom, just hold up a thumb from outside the door"], 1, ["띠다가 문 유리창 너머로 엄지를 든다. 엄마가 숨을 고른다. \"저는... 미얀마에서 왔어요. 노은동에 살아요. 우리 띠다는 중학생이에요.\" 교실에서 박수가 나온다. 띠다가 문밖에서 운다.", "Through the door's glass, Thida holds up a thumb. Mom takes a breath. \"I... came from Myanmar. I live in Noeun-dong. My Thida is in middle school.\" The class applauds. Outside, Thida cries."]],
       ["friend", 1, ["친구가 엄마에게 그림 카드 몇 장을 만들어 주자고 한다. 은행, 주민센터, 병원, 집주인, 학교. 앞면엔 그림, 뒷면엔 '천천히 말해 주세요. 종이에 써 주세요.' 엄마가 카드를 지갑에 넣는다. 다음 주 엄마가 혼자 주민센터에 간다. 카드를 내민다. 민 주무관이 종이와 펜을 꺼낸다.", "Your friend suggests making Mom a few picture cards: bank, community center, hospital, landlord, school. Front: a picture. Back: \"Please speak slowly. Please write it down.\" Mom tucks them in a wallet. The next week Mom goes to the community center alone and holds out a card. Officer Min takes out paper and a pen."]],
       [["엄마가 힘들어하니 띠다가 들어가 대신 소개해 드리라고 한다", "Say Mom is struggling, so Thida should go in and do the introduction for Mom"], 0, ["띠다가 들어가 엄마 대신 말한다. 술술. 선생님이 웃는다. 엄마도 웃는다. 그런데 다음 주 엄마는 한국어 교실에 오지 않는다. \"띠다가 하면 되니까.\"", "Thida goes in and speaks for Mom, fluently. The teacher smiles. So does Mom. But the next week Mom doesn't come to class. \"Thida can do it.\""]]]],
    [["기말고사 첫날 아침. 띠다 아빠 회사에서 급한 서류가 왔다. 오늘 오전까지 내야 한다. 아빠는 한국어 서류를 못 읽는다. 띠다가 교복을 입다 말고 서류를 본다. 시험은 아홉 시.", "The first morning of final exams. Urgent papers arrived from Dad's work, due by noon today. Dad can't read the Korean forms. Half into a school uniform, Thida stares at them. The exam starts at nine."],
      [[["띠다는 시험 보러 가고, 아빠와 함께 민 주무관이 알려 준 통역 번호로 회사에 전화하자고 한다", "Send Thida to the exam, and call Dad's workplace through the interpreting number Officer Min shared"], 1, ["띠다가 버스에 오른다. 아빠가 통역 번호를 누른다. 통역사가 서류를 한 줄씩 읽어 준다. 열한 시, 아빠가 회사에 서류를 낸다. 같은 시각 띠다는 수학 시험지 마지막 문제를 푼다. 저녁에 아빠가 말한다. \"아빠도 할 수 있더라.\"", "Thida boards the bus. Dad dials the interpreting line, and the interpreter reads the forms line by line. At eleven, Dad submits them. At the same time, Thida works the last problem on the math exam. That evening Dad says, \"Turns out I can do it too.\""]],
       [["담임 선생님께 연락해, 학교가 이런 날을 위해 할 수 있는 일이 있는지 물어보자고 한다", "Suggest contacting the homeroom teacher to ask what the school can do for days like this"], 1, ["담임 선생님이 학교 다문화 담당 선생님과 통화한다. 학교가 운영하는 통역 지원 봉사자가 아빠 회사로 간다. 띠다는 시험을 본다. 일주일 뒤 가정통신문이 미얀마어로도 나온다. 띠다가 그 종이를 오래 본다. \"이제 이건 제가 안 옮겨도 되네요.\"", "The homeroom teacher calls the school's multicultural coordinator. A school-run volunteer interpreter goes to Dad's workplace. Thida takes the exam. A week later, the school newsletter comes out in Burmese too. Thida stares at it a long time. \"So I don't have to translate this one anymore.\""]],
       [["시험은 다시 볼 기회가 있으니 오늘은 서류부터 하자고 한다", "Say there'll be another chance at exams, so do the papers first today"], 0, ["띠다가 서류를 옮긴다. 열한 시에 끝난다. 학교에 갔을 땐 수학 시험이 끝나 있다. 재시험은 없다. 띠다의 성적표에 빈칸 하나가 남는다.", "Thida translates the papers, done by eleven. By the time Thida gets to school, the math exam is over. No retakes. One blank remains on Thida's report card."]]]],
    [["사월. 노은동 공원. 띠다가 말한다. \"미얀마는 지금이 새해예요. 띤잔이라고, 서로 물을 뿌리면서 지난해를 씻어요.\" 엄마가 덧붙인다. 한국어로. \"여기서... 하고 싶어요.\" 공원 분수대가 막 다시 물을 뿜기 시작했다.", "April, a Noeun-dong park. Thida says, \"It's New Year in Myanmar now. Thingyan. People splash water on each other to wash away the old year.\" Mom adds, in Korean, \"I want to... do it here.\" The park fountain has just started running again."],
      [[["분수대 옆에서 작은 물 축제를 열고, 동네 사람들을 초대하자고 한다", "Suggest a small water festival by the fountain, inviting the neighborhood"], 1, ["바가지 열 개, 꽃잎 띄운 물동이 셋. 미얀마 가족 다섯 집과 노은동 이웃 서른 명. 띠다 엄마가 어르신 손에 물을 살짝 붓는다. \"새해 복 많이 받으세요.\" 한국어로. 아이들이 서로 물을 뿌린다. 민 주무관이 흠뻑 젖는다. 띠다는 오늘 아무것도 통역하지 않는다. 그냥 뛰어다닌다.", "Ten dippers and three tubs of water with floating petals. Five Myanmar families and thirty Noeun-dong neighbors. Thida's mom gently pours water over an elder's hands. \"Happy New Year,\" in Korean. Kids splash each other. Officer Min gets soaked. Today Thida translates nothing, just runs around."]],
       [["띠다가 같은 처지의 동네 아이들과 '어린 통역사 모임'을 만들어 서로의 이야기를 나누게 하자고 한다", "Suggest Thida start a \"young interpreters\" circle with neighborhood kids in the same situation, to share their stories"], 1, ["첫 모임. 네팔, 베트남, 우즈베키스탄, 미얀마에서 온 아이 여섯. 각자 처음 통역한 날 이야기를 한다. 병원, 경찰서, 장례식장. 띠다가 말한다. \"이제 우리 숙제는 우리가 하자.\" 민 주무관이 통역 번호 카드를 여섯 장 나눠 준다. 아이들이 그 카드를 부모님 지갑에 넣어 드리기로 한다.", "The first meeting: six kids from Nepal, Vietnam, Uzbekistan and Myanmar. Each tells about the first day they interpreted: a hospital, a police station, a funeral. Thida says, \"From now on, we do our own homework.\" Officer Min hands out six interpreting-line cards. The kids agree to put them in their parents' wallets."]],
       [["공원 분수대에서 물놀이는 민원이 들어올 수 있으니 하지 말자고 한다", "Say water play at the park fountain might draw complaints, so better not"], 0, ["엄마가 고개를 끄덕인다. 그해 띤잔은 집 화장실에서 바가지 하나로 지나간다. 띠다가 미얀마에 있는 사촌들 영상을 본다. 물보라 속에서 모두 웃고 있다.", "Mom nods. That year Thingyan passes with a single dipper in the home bathroom. Thida watches videos from cousins in Myanmar, everyone laughing in the spray."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.flowerdipper) K.bag.ITEMS.flowerdipper = { ic: "🪷", n: ["띠다의 물 축제 꽃 바가지", "Thida's Thingyan flower dipper"], price: 0, buff: 10, d: ["꽃잎이 그려진 작은 바가지. 노은 공원 띤잔 물 축제 때 쓴 것. 들고 있으면 10분 동안 XP +10%.", "A small dipper painted with petals, used at the Thingyan water festival in Noeun park. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("thi:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("thidaword:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🪷 노은동 은행, 교복 입은 띠다가 번호표를 쥐고 엄마 옆에 앉아 있다. 오늘 학교는 3교시까지 빠졌다.", "🪷 At a Noeun-dong bank, Thida sits beside Mom in a school uniform, holding a queue ticket. School is missed through third period today."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "thidaword"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("flowerdipper", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("띠다의 두 언어", "Thida's Two Languages"));
      if (good) K.life?.add?.("social", 8);
      K.emit("thidaWord", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🪷", color: "#f0abfc", t: L("띠다의 두 언어", "Thida's Two Languages"), m: L(`${S.step + 1}/${N}장, 노은동 은행과 동네 공원`, `Chapter ${S.step + 1}/${N}, A Noeun-dong bank and neighborhood park`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "thidaword"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🪷 띠다의 두 언어", "🪷 Thida's Two Languages"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("노은동 공원 분수대엔 사월마다 띤잔 물 축제. 어린 통역사 모임 아이들이 바가지를 나눠 준다.", "Every April the Noeun-dong park fountain hosts a Thingyan water festival. Kids from the young interpreters circle hand out dippers."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 노은에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Noeun and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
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
            p.id = "thidaword-done";
            p.append(el("p", null, res.gift ? L("띠다가 꽃 바가지 하나를 건넨다. \"새해 복 많이 받으세요. 미얀마에선 물이 복이에요.\"", "Thida hands you a flower dipper. \"Happy New Year. In Myanmar, water is a blessing.\"") : L("민 주무관이 통역 번호 카드 한 장을 건넨다. \"필요한 이웃이 있으면 이걸 주세요.\"", "Officer Min hands you an interpreting-line card. \"Give this to any neighbor who needs it.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.thidaWord = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
