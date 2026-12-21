/* campus-twoname.js: 🔖 두 이름의 봄. 1986년 유성에서 태어나 돌 전에 노르웨이로 입양된 마흔 살 잉에(한국 이름 봉희, 지어낸 인물)가 처음으로 유성에 왔다. 손에는 강보에 싸인 아기 사진 한 장과 한국어 서류 한 장. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 유성 온천(yuseong-center)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 족욕장의 서류, 2장 기록 열람 청구서, 3장 유성 시장 국숫집, 4장 기관에서 온 답, 5장 떠나기 전날. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 namecard(두 이름 쪽지, 버프).
   이벤트 twoName {step, good, done, warm}
   API: KRPG.twoName = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.twoname.v1"  끄기 ?twoname=0, 시험 ?twonameany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]twoname=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.twoname.v1", ANY = /[?&]twonameany=1\b/.test(location.search), PLACE = "yuseong-center";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["유성 온천 거리 족욕장. 옆자리 외국인이 서류 한 장을 무릎에 펴 놓고 번역 앱을 비춰 보다 한숨을 쉰다. 영어로 말을 건다. \"미안해요, 이거 읽을 줄 알아요? 내 서류예요. 1986년, 유성.\" 서류 귀퉁이에 강보에 싸인 아기 사진이 붙어 있다.", "The foot bath on Yuseong's hot-spring street. The visitor beside you has a sheet of paper spread on their knees, pointing a translation app at it, and sighs. They speak to you in English. \"Sorry, can you read this? It's mine. 1986, Yuseong.\" A photo of a baby wrapped in a blanket is clipped to the corner."],
      [[["천천히 한 줄씩 소리 내 읽고, 뜻을 영어로 풀어 준 뒤 잉에가 한국어로 따라 읽게 한다", "Read it aloud slowly, one line at a time, explain it in English, and let Inge repeat the Korean"], 1, ["'성명 봉희. 1986년 4월생 추정. 유성 시장 입구에서 발견.' 잉에가 따라 한다. \"봉, 희.\" 두 번, 세 번. \"이게 내 이름이었어요? 아무도 소리 내 읽어 준 적이 없어요.\" 잉에가 발을 물에 담근 채 한참 가만히 있다. 그러다 웃는다. \"내일도 여기 와요?\"", "\"Name: Bonghui. Born around April 1986. Found at the entrance to Yuseong market.\" Inge repeats it. \"Bong, hui.\" Twice, three times. \"That was my name? Nobody ever read it out loud to me.\" Inge sits still for a long time, feet in the water. Then smiles. \"Will you be here tomorrow?\""]],
       [["서류에 적힌 장소들을 휴대폰 지도에 하나씩 찍어 보여 준다", "Pin each place on the paper on a phone map and show them"], 1, ["보건소 옛 자리, 시장 입구, 지금은 없는 사진관. 지도에 빨간 점 세 개. 잉에가 휴대폰 화면을 찍어 둔다. \"사십 년 동안 이 서류는 그냥 글자였어요. 이제 길이네요.\" 족욕장에서 시장 입구까지 걸어서 칠 분이다.", "The old health center site, the market entrance, a photo studio that's gone now. Three red dots on the map. Inge takes a screenshot. \"For forty years this paper was just letters. Now it's a route.\" It's a seven-minute walk from the foot bath to the market entrance."]],
       [["번역 앱이 다 해 주니 그대로 믿으면 된다고 말하고 일어선다", "Say the translation app covers it, just trust that, and get up to leave"], 0, ["앱은 '봉희'를 'Bong Joy'로 옮겼다. 잉에가 그 말을 몇 번 중얼거린다. \"Bong Joy.\" 다음 날 족욕장에 잉에는 없다. 서류 사진만 휴대폰에 남아 있을 것이다.", "The app rendered \"Bonghui\" as \"Bong Joy.\" Inge mutters it a few times. \"Bong Joy.\" The next day Inge isn't at the foot bath. The photo of the paper is probably still sitting in their phone."]]]],
    [["유성 구청 민원실 옆 휴게실. 잉에가 입양 기록 열람 청구서를 들고 있다. 칸이 많다. '청구인 성명(한글)', '입양 당시 이름', '찾고 싶은 사람과의 관계'. 잉에가 펜을 든 채 멈춘다. \"관계라는 칸에 뭐라고 써요? 나를 낳은 사람. 그게 한 단어로 있어요?\"", "A rest area next to the Yuseong district office. Inge holds a request form for adoption records. So many boxes: \"Requester name (in Korean),\" \"Name at adoption,\" \"Relationship to the person you're looking for.\" Inge stops, pen raised. \"What do I write for relationship? The person who gave birth to me. Is there one word for that?\""],
      [[["칸마다 뜻을 풀어 주고, 한글 이름 '봉희'는 잉에가 직접 쓰도록 획순을 옆에 그려 준다", "Explain each box, and draw the stroke order beside it so Inge writes \"봉희\" in their own hand"], 1, ["ㅂ, ㅗ, ㅇ. 삐뚤다. 두 번 지우고 세 번째. '봉희.' 잉에가 종이를 들어 본다. \"내 손으로 쓴 첫 한국어예요.\" 관계 칸에는 둘이 고른 말, '낳아 준 엄마'. 창구 직원이 서류를 받으며 말한다. \"글씨 예쁘게 쓰셨네요.\"", "ㅂ, ㅗ, ㅇ. It's crooked. Two erasures, third try. \"봉희.\" Inge holds the paper up. \"My first Korean, in my own hand.\" In the relationship box, the words you chose together: \"the mother who gave birth to me.\" The clerk takes the form and says, \"Nice handwriting.\""]],
       [["열람 결과가 늦어질 수 있으니 그동안 갈 곳, 물어볼 곳을 잉에 수첩에 같이 적어 둔다", "Since the results might take a while, write down places to go and people to ask in Inge's notebook together"], 1, ["기관 상담 전화, 유성 시장 상인회 사무실, 경찰서 실종 가족 유전자 등록 창구. 잉에가 한 줄마다 별표를 친다. \"노르웨이로 돌아가도 이 수첩은 있겠네요.\" 수첩 첫 장에는 이미 서툰 한글로 '봉희'가 적혀 있다.", "The agency's counseling line, the Yuseong market merchants' office, the police desk that registers DNA for separated families. Inge stars each line. \"Even back in Norway, I'll have this notebook.\" The first page already says \"봉희\" in shaky Hangul."]],
       [["\"꼭 찾을 거예요, 걱정 마요\" 하고 대신 모든 칸을 채워 준다", "Say \"You'll definitely find them, don't worry,\" and fill in every box yourself"], 0, ["서류는 깔끔하다. 잉에가 고개를 끄덕인다. \"꼭요?\" 당신은 대답하지 못한다. 그날 밤 잉에가 문자를 보낸다. '꼭이라는 말, 노르웨이에서도 많이 들었어요.' 그 뒤로 답이 뜸하다.", "The form is neat. Inge nods. \"Definitely?\" You can't answer. That night Inge texts you: \"I heard 'definitely' a lot in Norway too.\" After that, the replies thin out."]]]],
    [["유성 시장 입구. 사십 년 된 국숫집 덕례 할머니가 잉에의 아기 사진을 본다. 오래 본다. \"그해 봄에... 아기 하나 있었지. 시장 사람들이 다 나와 봤어.\" 옆 가게 사람들이 모여든다. 누가 누구 집 애였다는 둥 말이 많아진다. 잉에가 당신 소매를 잡는다.", "The entrance to Yuseong market. Grandma Deokrye, who has run the noodle shop for forty years, looks at Inge's baby photo. For a long time. \"That spring... there was a baby. The whole market came out to see.\" People from the next stalls gather. Talk starts about whose family it might have been. Inge grabs your sleeve."],
      [[["사람들에게, 누구 집인지 짐작하는 말은 멈춰 달라고 하고 덕례 할머니 이야기만 천천히 듣자고 한다", "Ask everyone to stop guessing whose family it was, and suggest listening slowly to Grandma Deokrye alone"], 1, ["가게 사람들이 하나둘 돌아간다. 국숫집 안, 할머니가 국수를 삶으며 말한다. \"추운 날이었어. 내가 국물 데워서 젖병 대신 숟가락으로 먹였지. 순한 애였어.\" 잉에가 국수 그릇을 두 손으로 감싼다. \"처음 먹은 게 이 국물일 수도 있겠네요.\" 할머니가 한 그릇 더 담는다.", "The stallholders drift away. Inside the shop, Grandma boils noodles and talks. \"It was a cold day. I warmed some broth and fed you with a spoon, no bottle. You were a calm baby.\" Inge wraps both hands around the bowl. \"Maybe this broth was the first thing I ever ate.\" Grandma fills another bowl."]],
       ["friend", 1, ["친구가 국숫집 앞 평상에 앉아, 시장 어르신들에게 그해 봄 시장 모습만 묻자고 한다. 누구 집 애인지는 묻지 않는다. 사진관 자리, 연탄 가게, 비 오는 날 천막. 잉에가 듣고 받아 적는다. 친구가 수첩 귀퉁이에 시장 지도를 그려 준다. \"이건 확실한 이야기만 모은 거예요.\"", "Your friend sits on the bench outside the noodle shop and suggests asking the market elders only what the market looked like that spring, not whose child it was. The photo studio, the briquette shop, the tarps on rainy days. Inge listens and takes notes. Your friend sketches a market map in the corner of the notebook. \"Only the things people are sure of.\""]],
       [["다들 아는 것 같으니 소문을 다 모아 보자고 한다", "Since everyone seems to know something, suggest collecting all the rumors"], 0, ["이름 셋, 동네 둘, 이야기 다섯. 서로 맞지 않는다. 한 가게 사람이 화를 낸다. \"남의 집 일 함부로 말하지 마요.\" 잉에가 수첩을 덮는다. \"내가 이 시장에 폐를 끼쳤네요.\" 그날 잉에는 국수를 다 먹지 못한다.", "Three names, two neighborhoods, five stories. None of them match. One stallholder gets angry. \"Don't go spreading other families' business.\" Inge closes the notebook. \"I've made trouble for this market.\" Inge doesn't finish the noodles that day."]]]],
    [["기관에서 연락이 왔다. 낳아 준 엄마를 찾았다. 하지만 지금은 만나기 어렵다고 했다. 대신 짧은 편지 한 장이 왔다. '미안하다. 건강하게 자라 줘서 고맙다.' 잉에가 족욕장 의자에 앉아 편지를 쥔다. \"주소는 안 알려 준대요. 그냥 찾아가면 안 될까요?\"", "The agency called. They found the mother who gave birth to Inge. But the mother isn't ready to meet now. Instead, a short letter came: \"I'm sorry. Thank you for growing up healthy.\" Inge sits on the foot-bath bench, gripping the letter. \"They won't give me the address. Can't I just go find them?\""],
      [[["만날 준비는 그분이 정할 일이라고 말하고, 대신 기관을 통해 보낼 답장을 같이 쓰자고 한다", "Say that being ready to meet is theirs to decide, and offer to write a reply together, sent through the agency"], 1, ["잉에가 영어로 말하고, 당신이 쉬운 한국어로 옮기고, 잉에가 그 글을 한 자씩 베껴 쓴다. '저는 잘 살아요. 이름은 잉에예요. 봉희이기도 해요. 기다릴게요.' 마지막 줄은 잉에가 혼자 썼다. 맞춤법이 하나 틀렸다. 그대로 둔다.", "Inge speaks in English, you put it into simple Korean, and Inge copies it out one letter at a time. \"I'm living well. My name is Inge. I'm also Bonghui. I'll wait.\" Inge wrote the last line alone. One spelling mistake. You leave it in."]],
       [["경찰서 실종 가족 유전자 등록을 해 두자고 한다. 그분이 언젠가 마음을 바꾸면 이어질 길이다", "Suggest registering DNA at the police desk for separated families. A path that stays open if they ever change their mind"], 1, ["유성 경찰서 민원실. 면봉 하나, 서류 두 장, 십오 분. 담당 직원이 말한다. \"이 등록은 기한이 없어요.\" 잉에가 접수증을 지갑 맨 앞칸에 넣는다. \"노르웨이 신분증 옆에.\"", "The Yuseong police station front desk. One swab, two forms, fifteen minutes. The officer says, \"This registration doesn't expire.\" Inge puts the receipt in the front slot of their wallet. \"Next to my Norwegian ID.\""]],
       [["시장 사람들에게 다시 물어 주소를 알아내 같이 찾아가자고 한다", "Suggest asking around the market again, finding the address, and going there together"], 0, ["반나절 만에 주소 비슷한 것을 듣는다. 골목 앞까지 간다. 대문 앞에서 잉에가 멈춘다. 오래. \"이건... 그분이 원한 게 아니잖아요.\" 돌아오는 버스에서 잉에는 창밖만 본다. 그 주에 기관에서 연락이 온다. 상대가 더 놀라서 편지도 그만두겠다고 했다고.", "In half a day you hear something like an address. You go as far as the alley. Inge stops at the gate. A long time. \"This... isn't what they wanted.\" On the bus back, Inge only looks out the window. That week the agency calls: the mother was so shaken they want to stop the letters too."]]]],
    [["노르웨이로 돌아가기 전날. 족욕장, 처음 만난 자리. 잉에가 수첩을 편다. 한글이 꽤 늘었다. \"돌아가면 사람들이 물을 거예요. 한국에서 찾았냐고. 뭐라고 대답하면 좋을지 모르겠어요.\"", "The day before Inge flies back to Norway. The foot bath, where you first met. Inge opens the notebook. The Hangul has gotten a lot better. \"When I go back, people will ask if I found what I was looking for in Korea. I don't know what to say.\""],
      [[["덕례 할머니 국숫집에서 마지막 국수를 먹으며, 이번에 찾은 것들을 수첩에 같이 적어 보자고 한다", "Suggest a last bowl at Grandma Deokrye's noodle shop, and listing in the notebook everything Inge found this time"], 1, ["'내 이름 봉희. 내 손글씨. 처음 먹은 국물. 편지 한 장. 기한 없는 등록.' 덕례 할머니가 수첩을 보더니 맨 아래에 한 줄 더 쓴다. '유성 시장 국숫집, 언제든 와.' 잉에가 읽는다. 소리 내서. 이번엔 틀리지 않는다.", "\"My name, Bonghui. My handwriting. The first broth I ate. One letter. A registration that doesn't expire.\" Grandma Deokrye looks at the notebook and adds one more line at the bottom: \"Yuseong market noodle shop, come anytime.\" Inge reads it. Out loud. No mistakes this time."]],
       [["두 이름을 함께 적은 쪽지를 만들어, 한 장은 잉에가 갖고 한 장은 족욕장 앞 게시판에 붙이자고 한다", "Suggest making two slips with both names, one for Inge to keep and one to pin on the board by the foot bath"], 1, ["'잉에 / 봉희. 1986년 봄, 유성에서 태어남. 2026년, 다시 옴.' 게시판 쪽지 아래 다음 날 누가 볼펜으로 적어 놓았다. '어서 와요.' 당신이 사진을 찍어 보낸다. 공항에서 답이 온다. 하트 하나, 그리고 '봉희가 고맙대요.'", "\"Inge / Bonghui. Born in Yuseong, spring 1986. Came back, 2026.\" The next day someone has written in pen beneath the slip on the board: \"Welcome back.\" You send a photo. A reply comes from the airport. One heart, and \"Bonghui says thank you.\""]],
       [["다 찾은 셈이니 이제 한국은 잊고 노르웨이에서 편히 살라고 한다", "Say they've basically found it all, so now forget Korea and live comfortably in Norway"], 0, ["잉에가 수첩을 덮는다. \"잊으려고 사십 년을 살았어요.\" 말이 끊긴다. 다음 날 공항 가는 버스 정류장에서 잉에가 손만 흔든다. 수첩 첫 장의 '봉희'를 당신은 다시 보지 못한다.", "Inge closes the notebook. \"I spent forty years trying to forget.\" The conversation stops there. The next day, at the airport bus stop, Inge just waves. You never see the \"봉희\" on the notebook's first page again."]]]],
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.namecard) K.bag.ITEMS.namecard = { ic: "🔖", n: ["두 이름 쪽지", "The two-name slip"], price: 0, buff: 10, d: ["'잉에 / 봉희. 1986년 봄, 유성에서 태어남.' 덕례 할머니 국숫집 도장이 찍힌 쪽지. 들고 있으면 10분 동안 XP +10%.", "\"Inge / Bonghui. Born in Yuseong, spring 1986.\" A slip stamped by Grandma Deokrye's noodle shop. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("two:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("twoname:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🔖 유성 족욕장, 옆자리 사람이 한국어 서류를 무릎에 펴 놓고 번역 앱을 비춰 본다. \"이거 읽을 줄 알아요? 1986년, 유성.\"", "🔖 At the Yuseong foot bath, the visitor beside you points a translation app at a Korean document. \"Can you read this? 1986, Yuseong.\""));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "twoname"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("namecard", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("두 이름의 봄", "A Spring of Two Names"));
      if (good) K.life?.add?.("social", 8);
      K.emit("twoName", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🔖", color: "#fde68a", t: L("두 이름의 봄", "A Spring of Two Names"), m: L(`${S.step + 1}/${N}장, 유성 온천 족욕장과 유성 시장 국숫집`, `Chapter ${S.step + 1}/${N}, The Yuseong hot-spring foot bath and a Yuseong market noodle shop`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "twoname"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🔖 두 이름의 봄", "🔖 A Spring of Two Names"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("족욕장 앞 게시판엔 아직 그 쪽지가 있다. '잉에 / 봉희.' 아래에 누가 적은 '어서 와요'까지.", "The slip is still on the board by the foot bath. \"Inge / Bonghui.\" With \"Welcome back\" written beneath it by someone."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 유성 온천에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Yuseong hot springs and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("ortw:" + S.step + a) - mix("ortw:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "twoname-done";
            p.append(el("p", null, res.gift ? L("덕례 할머니가 쪽지에 국숫집 도장을 꾹 찍어 준다. \"학생 것도 하나. 여기 국수 맛 잊지 말라고.\"", "Grandma Deokrye presses the noodle shop's stamp onto a slip for you. \"One for you too. So you don't forget how the noodles taste.\"") : L("잉에가 말한다. \"대신 찾아 주지 않아도 돼요. 옆에서 읽어 주면 돼요.\"", "Inge says, \"You don't have to find it for me. Just read it beside me.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.twoName = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
