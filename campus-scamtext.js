/* campus-scamtext.js: 🎣 송촌 수상한 문자 상담소. 송촌동 경로당 회장 금옥 할머니(일흔다섯) 휴대폰에 '택배 주소 오류' 문자가 오고, 영식 할아버지(여든, 모두 지어낸 인물)는 '손주가 다쳤다'는 전화에 송금 직전까지 가자, 주인공이 경로당에 매주 '수상한 문자 상담소'를 여는 시내 이야기 다섯 장.
   - 버스로 대덕, 송촌(daedeok-songchon)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 택배 문자, 2장 상담소, 3장 손주 전화, 4장 이미 누른 링크, 5장 문자 짝꿍. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 family_word(가족 암호 카드, 버프).
   이벤트 scamText {step, good, done, warm}
   API: KRPG.scamText = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.scamtext.v1"  끄기 ?scamtext=0, 시험 ?scamtextany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]scamtext=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.scamtext.v1", ANY = /[?&]scamtextany=1\b/.test(location.search), PLACE = "daedeok-songchon";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["송촌동 경로당. 금옥 할머니가 휴대폰을 내민다. '[택배] 주소 불일치로 반송 예정. 주소 확인: (링크)'. \"손주가 귤 보낸다 했거든. 이거 눌러야 오는 거지?\" 엄지가 링크 바로 위에 있다.", "The Songchon-dong seniors' center. Grandma Geumok holds out a phone: \"[Delivery] Address mismatch, package will be returned. Confirm address: (link).\" \"My grandkid said they were sending tangerines. I have to tap this to get them, right?\" A thumb hovers right over the link."],
      [[["누르기 전에 같이 보낸 번호와 링크 주소 철자를 하나씩 살펴본다", "Before tapping, look together at the sender's number and the spelling of the link"], 1, ["보낸 번호는 해외 번호. 링크 주소엔 택배 회사 이름 철자가 한 글자 틀렸다. 금옥 할머니가 안경을 고쳐 쓴다. \"어머, 진짜네. 글자가 하나 다르네.\" 할머니가 문자를 꾹 눌러 지운다.", "The sender is an overseas number. The link misspells the courier's name by one letter. Grandma Geumok adjusts their glasses. \"Oh my, you're right. One letter's off.\" Grandma presses and holds, then deletes it."]],
       [["링크 대신 손주에게 직접 전화해 정말 보냈는지 물어보시게 한다", "Instead of the link, have Grandma call the grandkid directly to ask if they really sent something"], 1, ["손주가 받는다. \"할머니, 귤은 어제 경비실에 도착했대요. 주소 확인 문자는 안 보냈어요.\" 금옥 할머니가 전화를 끊고 웃는다. \"경비실에 귤이 있었네. 이 문자는 귤도 없는 게.\"", "The grandkid picks up. \"Grandma, the tangerines arrived at the guard booth yesterday. Nobody sent an address-check text.\" Grandma Geumok hangs up and laughs. \"The tangerines were at the guard booth all along. This text doesn't even have tangerines.\""]],
       [["확인하는 거니 한번 눌러 봐도 괜찮다고 한다", "Say it's fine to tap it just to check"], 0, ["할머니가 누른다. 화면에 '앱 설치' 창이 뜬다. 금옥 할머니가 놀라 휴대폰을 떨어뜨린다. 경로당이 술렁인다.", "Grandma taps. An \"Install app\" window pops up. Grandma Geumok startles and drops the phone. A stir goes through the seniors' center."]]]],
    [["다음 날 경로당. 금옥 할머니 얘기를 듣고 어르신들이 휴대폰을 하나씩 꺼낸다. '정부 지원금 신청', '카드 결제 승인 98만 원', '건강 검진 결과 확인'. \"이것도 그거야?\" 화투판이 문자 검사판이 된다.", "The next day at the center. Hearing Grandma Geumok's story, the elders pull out their phones one by one. \"Government subsidy application.\" \"Card payment approved: 980,000 won.\" \"Check your health screening results.\" \"Is this one too?\" The card table becomes a text-checking table."],
      [[["매주 화요일 오후를 '수상한 문자 상담소'로 정해 같이 살펴보자고 한다", "Set every Tuesday afternoon as the \"Suspicious Text Clinic\" to check them together"], 1, ["경로당 벽에 종이가 붙는다. '화요일 두 시, 수상한 문자 상담소. 누르기 전에 들고 오세요.' 첫날 휴대폰 열한 대. 그중 진짜 문자는 둘. 금옥 할머니가 회장답게 줄을 세운다.", "A sheet goes up on the center wall: \"Tuesdays at two, Suspicious Text Clinic. Bring it before you tap.\" Eleven phones the first day. Only two texts are real. Grandma Geumok, as center president, keeps the line orderly."]],
       [["수상한 문자를 큰 종이에 옮겨 적고 빨간 펜으로 이상한 곳에 동그라미를 친 '문자 모음판'을 만든다", "Copy suspicious texts onto big paper and circle the red flags in red pen, making a \"text gallery\" board"], 1, ["모음판에 문자 아홉 개. 빨간 동그라미: '해외 번호', '급하다는 말', '링크', '돈 얘기'. 영식 할아버지가 모음판 앞에서 한참 서 있다. \"네 가지 다 있으면 거짓말이네.\"", "Nine texts on the board. Red circles: \"overseas number,\" \"urgent wording,\" \"link,\" \"money.\" Grandpa Yeongsik stands before the board a long while. \"If it has all four, it's a lie.\""]],
       [["문자 기능을 아예 꺼 두시라고 한다", "Tell them to just turn off texting entirely"], 0, ["금옥 할머니가 고개를 젓는다. \"손주 문자는 받아야지.\" 어르신들이 휴대폰을 주머니에 넣는다. 의심 문자는 그대로 쌓인다.", "Grandma Geumok shakes their head. \"I still need my grandkid's texts.\" The elders pocket their phones. The suspicious texts keep piling up."]]]],
    [["상담소 셋째 주 화요일. 영식 할아버지가 헐레벌떡 들어온다. 휴대폰이 귀에 붙어 있다. \"손주가 사고가 나서 병원비 삼백만 원을 지금 보내래. 목소리가 울어서 잘 안 들려.\" 손에 통장이 들려 있다.", "Third Tuesday at the clinic. Grandpa Yeongsik bursts in, phone pressed to an ear. \"My grandkid was in an accident and they need three million won for the hospital right now. They're crying, I can barely hear.\" A bankbook is in hand."],
      [[["전화를 끊으시게 하고, 저장된 손주 번호로 직접 다시 걸어 본다", "Have Grandpa hang up, then call the grandkid back on the saved number"], 1, ["영식 할아버지가 손을 떨며 끊는다. 저장된 번호로 건다. 손주가 받는다. \"할아버지? 저 도서관이에요. 왜요?\" 할아버지가 의자에 털썩 앉는다. 통장을 꼭 쥔 손이 풀린다.", "Grandpa Yeongsik hangs up with trembling hands and dials the saved number. The grandkid answers. \"Grandpa? I'm at the library. What's up?\" Grandpa drops into a chair. The hand gripping the bankbook loosens."]],
       ["friend", 1, ["친구가 학교 보안 동아리를 데려와 '가족 암호 카드'를 만든다. 가족끼리만 아는 낱말 하나를 정해 두고, 돈 얘기 전화엔 그 낱말부터 묻기. 영식 할아버지가 카드에 손주와 정한 낱말을 적는다. '누룽지.' 다음 날 비슷한 전화가 오자 할아버지가 묻는다. \"우리 암호가 뭐지?\" 전화가 끊긴다.", "Your friend brings the campus security club to make \"family password cards.\" Pick a word only the family knows, and ask for it first on any phone call about money. Grandpa Yeongsik writes the word they chose with the grandkid: \"nurungji.\" The next day a similar call comes. Grandpa asks, \"What's our password?\" The line goes dead."]],
       [["급하다니 일단 보내고 나중에 확인하자고 한다", "Say it's urgent, so send it first and check later"], 0, ["영식 할아버지가 은행으로 뛰어간다. 창구 직원이 송금 목적을 묻다가 멈칫한다. \"어르신, 혹시 전화 받고 오셨어요?\" 직원 덕에 겨우 멈춘다. 할아버지가 한참 말이 없다.", "Grandpa Yeongsik rushes to the bank. The teller asks the purpose of the transfer and pauses. \"Excuse me, did a phone call send you here?\" Only thanks to the teller does it stop. Grandpa is silent a long time."]]]],
    [["넷째 주. 금옥 할머니가 상담소에 안 나온다. 경로당 사람이 귀띔한다. \"회장이 지난주에 다른 문자를 눌렀대. 이상한 앱이 깔렸는데, 회장이 그러면 체면이 안 선다고 숨기고 있어.\" 할머니 휴대폰에 낯선 앱이 하나 있다.", "Week four. Grandma Geumok doesn't come to the clinic. Someone whispers, \"The president tapped another text last week. A strange app got installed, and they're hiding it because it'd be embarrassing for the president.\" There's an unfamiliar app on Grandma's phone."],
      [[["할머니 댁에 가서 탓하지 않고, 은행과 통신사에 바로 신고하고 휴대폰을 같이 점검한다", "Go to Grandma's place without blame, report it to the bank and carrier right away, and check the phone together"], 1, ["은행 창구에서 계좌를 잠시 막는다. 통신사 매장에서 앱을 지우고 휴대폰을 점검한다. 빠져나간 돈은 없다. 금옥 할머니가 한숨을 쉰다. \"부끄러워서 말을 못 했어.\" 매장 직원이 말한다. \"젊은 사람도 매일 당해요.\"", "At the bank counter, the account is temporarily frozen. At the carrier's store, the app is removed and the phone checked. No money was taken. Grandma Geumok sighs. \"I was too embarrassed to say anything.\" The store clerk says, \"Young people fall for these every day too.\""]],
       [["상담소에서 '나도 속을 뻔한 날' 이야기를 하나씩 나누는 시간을 만든다", "Start a sharing time at the clinic where everyone tells about the day they almost got fooled"], 1, ["영식 할아버지가 먼저 손을 든다. \"나는 삼백만 원 들고 은행까지 갔어.\" 웃음과 한숨. 당신도 하나 말한다. 마지막에 금옥 할머니가 작게 말한다. \"나는 지난주에 눌렀어.\" 아무도 웃지 않는다. 다들 고개를 끄덕인다.", "Grandpa Yeongsik raises a hand first. \"I went all the way to the bank with three million won.\" Laughter and sighs. You share one too. At the end, Grandma Geumok says quietly, \"I tapped one last week.\" Nobody laughs. Everyone nods."]],
       [["회장님이 그러시면 어떡하냐고 한다", "Say the president of all people shouldn't have done that"], 0, ["금옥 할머니가 상담소 종이를 떼어 낸다. \"나 같은 게 무슨 상담소야.\" 다음 화요일, 경로당 벽이 비어 있다.", "Grandma Geumok tears down the clinic sign. \"Who am I to run a clinic?\" The next Tuesday, the center wall is bare."]]]],
    [["두 달 뒤. 상담소에 휴대폰을 들고 오는 사람이 줄었다. 이제 어르신들이 먼저 서로 본다. 금옥 할머니가 묻는다. \"자네가 없어도 이게 돌아가려면 어떻게 해야 하나?\"", "Two months later. Fewer people bring phones to the clinic. Now the elders check each other's first. Grandma Geumok asks, \"How do we keep this going even when you're not here?\""],
      [[["어르신 둘씩 '문자 짝꿍'을 정해 이상한 문자가 오면 누르기 전에 짝에게 먼저 보여 주게 한다", "Pair the elders into \"text buddies,\" so they show a strange text to their buddy before tapping"], 1, ["짝꿍 열두 쌍. 금옥 할머니와 영식 할아버지도 짝이다. 일주일 뒤 영식 할아버지 문자. '금옥 회장, 이거 해외 번호지?' 답장. '맞아. 지워.' 경로당 벽 모음판에 빨간 동그라미가 스무 개로 는다.", "Twelve buddy pairs. Grandma Geumok and Grandpa Yeongsik are a pair. A week later, a text from Grandpa Yeongsik: \"President Geumok, this is an overseas number, right?\" Reply: \"Yep. Delete it.\" Red circles on the center's gallery board grow to twenty."]],
       [["어르신들이 거꾸로 손주들에게 사기 문자 퀴즈를 내는 날을 만든다", "Hold a day where the elders turn the tables and quiz their grandkids on scam texts"], 1, ["추석 연휴, 경로당에 손주들이 모인다. 금옥 할머니가 모음판을 가리킨다. \"이 중에 진짜는 몇 개게?\" 대학생 손주가 둘을 틀린다. 할머니가 빨간 펜을 건넨다. \"해외 번호부터 봐야지.\"", "Over the Chuseok holiday, grandkids gather at the center. Grandma Geumok points to the gallery board. \"How many of these are real?\" A college-age grandkid gets two wrong. Grandma hands over the red pen. \"Always check for the overseas number first.\""]],
       [["이제 다들 아시니 상담소를 닫자고 한다", "Say everyone knows now, so close the clinic"], 0, ["상담소 종이가 내려간다. 석 달 뒤 새 수법 문자가 돈다. '경로당 회비 환급 신청.' 경로당 몇 사람이 링크를 누른다.", "The clinic sign comes down. Three months later, a new kind of scam text circulates: \"Seniors' center membership refund application.\" A few people at the center tap the link."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.family_word) K.bag.ITEMS.family_word = { ic: "🎣", n: ["가족 암호 카드", "A family password card"], price: 0, buff: 10, d: ["송촌 수상한 문자 상담소에서 만든 가족 암호 카드 빈 칸. 돈 얘기 전화엔 이 낱말부터. 들고 있으면 10분 동안 XP +10%.", "A blank family password card from the Songchon Suspicious Text Clinic. On any call about money, ask for this word first. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("sca:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("scamtext:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🎣 송촌동 경로당에서 금옥 할머니가 \"택배 주소 확인\" 문자를 들여다본다.", "🎣 At the Songchon seniors' center, Grandma Geumok squints at an \"address confirmation\" text."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "scamtext"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("family_word", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("송촌 수상한 문자 상담소", "The Songchon Suspicious Text Clinic"));
      if (good) K.life?.add?.("social", 8);
      K.emit("scamText", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🎣", color: "#fdba74", t: L("송촌 수상한 문자 상담소", "The Songchon Suspicious Text Clinic"), m: L(`${S.step + 1}/${N}장, 송촌동 경로당`, `Chapter ${S.step + 1}/${N}, Songchon-dong seniors' center`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "scamtext"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🎣 송촌 수상한 문자 상담소", "🎣 The Songchon Suspicious Text Clinic"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("송촌동 경로당 벽 모음판에 빨간 동그라미 친 수상한 문자가 빼곡하다.", "The gallery board on the Songchon seniors' center wall is crowded with red-circled suspicious texts."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 대덕, 송촌에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Daedeok or Songchon and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orsc:" + S.step + a) - mix("orsc:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "scamtext-done";
            p.append(el("p", null, res.gift ? L("영식 할아버지가 가족 암호 카드 한 장을 건넨다. \"자네도 집에 하나 정해 둬. 나는 누룽지야. 아, 말하면 안 되지.\"", "Grandpa Yeongsik hands you a family password card. \"Set one up with your family too. Mine's nurungji. Oh, wait, I shouldn't say.\"") : L("금옥 할머니가 빨간 펜을 흔든다. \"화요일 두 시야! 누르기 전에 들고 와!\"", "Grandma Geumok waves the red pen. \"Tuesdays at two! Bring it before you tap!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.scamText = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
