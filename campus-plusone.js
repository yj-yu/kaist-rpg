/* campus-plusone.js: 🖇️ 동반 비자. 신성동 연구단지 아파트, 프랑스에서 온 서른여덟 카미유(지어낸 인물)는 연구원 파트너 쥘리앵을 따라 대전에 왔다. 리옹에서는 놀이터를 설계하던 건축가였다. 여기서는 비자 때문에 바로 일할 수 없고, 한국어는 '안녕하세요'와 '감사합니다'뿐이다. 다섯 살 레아가 유치원에서 나올 때까지 카미유는 매일 놀이터 벤치에 혼자 앉아 있다. 주인공과 함께하는 시내 이야기 다섯 장.
   - 버스로 도룡, 신성(doryong-sinseong)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 놀이터 벤치, 2장 할 수 있는 일, 3장 줄자, 4장 쥘리앵의 야근, 5장 주민 설명회. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 tapemeasure(줄자, 버프).
   이벤트 plusOne {step, good, done, warm}
   API: KRPG.plusOne = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.plusone.v1"  끄기 ?plusone=0, 시험 ?plusoneany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]plusone=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.plusone.v1", ANY = /[?&]plusoneany=1\b/.test(location.search), PLACE = "doryong-sinseong";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["오후 세 시, 신성동 아파트 놀이터. 카미유가 벤치에 앉아 미끄럼틀을 본다. 공책에 뭔가를 그린다. 다른 부모들은 저쪽 벤치에 모여 이야기한다. 카미유가 서툰 영어로 말한다. \"여섯 달째예요. 매일 여기서 레아를 기다려요. 저 사람들 웃음소리는 들리는데, 무슨 얘긴지 몰라요.\"", "Three p.m., a playground at a Sinseong-dong apartment. Camille sits on a bench watching the slide, sketching something in a notebook. The other parents gather on a bench across the way, chatting. Camille says in careful English, \"Six months now. Every day I wait here for Léa. I can hear them laughing, but I don't know what about.\""],
      [[["공책에 뭘 그리는지 묻자고 한다. 카미유가 예전에 하던 일부터", "Suggest asking what Camille is drawing. Starting with the work Camille used to do"], 1, ["공책을 넘긴다. 이 놀이터 평면도. 그늘이 없는 곳에 빨간 동그라미, 미끄럼틀 착지 자리에 화살표. \"리옹에서 놀이터를 설계했어요. 여기 미끄럼틀은 해가 정면이라 여름에 뜨거워요.\" 카미유가 처음으로 길게 말한다.", "Camille flips the pages: a floor plan of this playground. Red circles where there's no shade, arrows at the slide's landing. \"In Lyon I designed playgrounds. This slide faces the sun head-on, so it's hot in summer.\" For the first time, Camille talks at length."]],
       [["저쪽 벤치로 같이 가서 주인공이 통역하며 인사를 시켜 주자고 한다", "Suggest walking over to the other bench together, with the player interpreting the introductions"], 1, ["\"이쪽은 카미유, 레아 부모예요. 프랑스에서 왔어요.\" 부모 하나가 묻는다. \"레아 엄마? 우리 애가 레아 얘기 맨날 해요. 머리 땋은 애.\" 카미유가 웃는다. \"레아도 당신 아이 얘기를 해요. 공룡 좋아하는 아이.\" 두 벤치가 한 벤치가 된다.", "\"This is Camille, Léa's parent. From France.\" One parent asks, \"Léa's mom? My kid talks about Léa all the time. The one with braids.\" Camille laughs. \"Léa talks about your kid too. The one who loves dinosaurs.\" Two benches become one."]],
       [["한국에 왔으면 한국어부터 배워야 사람을 사귈 수 있다고, 학원부터 알아보자고 한다", "Say living in Korea means learning Korean first before you can make friends, so look into a language school"], 0, ["카미유가 고개를 끄덕인다. 학원 시간은 오전 열 시, 레아 등원 시간. 저녁반은 쥘리앵이 야근이라 못 간다. 카미유가 교재를 산다. 놀이터 벤치에서 혼자 편다. 저쪽 벤치 웃음소리는 여전히 멀다.", "Camille nods. The class is at ten a.m., Léa's drop-off time. The evening class is out since Julien works late. Camille buys a textbook and opens it alone on the playground bench. The laughter from across the way stays far away."]]]],
    [["카미유가 말한다. \"일하고 싶어요. 근데 비자 때문에 바로 일을 할 수 없어요. 리옹에선 십오 년 일했어요. 여기선 '쥘리앵의 파트너'예요. 그게 다예요.\" 손에 든 공책을 꽉 쥔다.", "Camille says, \"I want to work. But because of my visa, I can't take a job right away. Fifteen years of work in Lyon. Here I'm 'Julien's partner'. That's all.\" Camille grips the notebook tightly."],
      [[["돈 받는 일이 아니어도 할 수 있는 걸 찾자고 한다. 아파트 놀이터 리모델링 주민 의견 모임처럼", "Suggest finding something to do even if it isn't paid. Like the residents' input group for the apartment playground remodel"], 1, ["관리 사무소 게시판. '놀이터 리모델링 주민 의견 받습니다.' 카미유가 공책을 펴서 관리 사무소에 간다. 소장이 그림을 본다. \"이거 전문가 솜씨네요. 다음 주 회의에 꼭 와 주세요.\" 카미유가 '꼭'이라는 말을 공책에 적는다.", "The management office board: 'Taking resident input on the playground remodel.' Camille takes the notebook to the office. The manager looks at the drawings. \"This is professional work. Please come to next week's meeting.\" Camille writes the word 'please' in the notebook."]],
       [["외국인 주민 지원 센터에 비자로 할 수 있는 일과 준비할 수 있는 걸 물어보자고 한다", "Suggest asking the foreign residents' support center what Camille's visa allows and what can be prepared in the meantime"], 1, ["센터 상담사가 프랑스어 통역 전화를 연결한다. 카미유 얼굴이 풀린다. \"할 수 있는 봉사, 배울 수 있는 것, 나중에 바꿀 수 있는 방법이 있대요.\" 카미유가 공책에 목록을 쓴다. 맨 위에 '한국 건축 용어'.", "The center counselor connects a French interpreter line. Camille's face relaxes. \"There's volunteering I can do, things I can learn, and ways to change my status later.\" Camille writes a list in the notebook. At the top: 'Korean architecture terms'."]],
       [["비자가 안 되면 어쩔 수 없다고, 아이 키우는 데 집중하라고 한다", "Say if the visa doesn't allow it, there's nothing to be done, so just focus on raising the kid"], 0, ["카미유가 공책을 덮는다. 집에 가서 서랍에 넣는다. 그날 밤 레아가 묻는다. \"Maman, 그림 안 그려?\" 카미유가 대답한다. \"이제 안 그려.\" 레아가 이불 속에서 엄마 공책을 꺼내 와 몰래 본다.", "Camille closes the notebook and puts it in a drawer at home. That night Léa asks, \"Maman, no more drawing?\" Camille answers, \"Not anymore.\" Léa sneaks the notebook out under the blanket and looks at it in secret."]]]],
    [["주민 회의 전날. 카미유가 줄자를 들고 놀이터에 서 있다. \"치수를 재야 하는데, 혼자서는 줄자 끝을 잡아 줄 사람이 없어요. 그리고 한국 놀이터 안전 기준도 몰라요.\"", "The day before the residents' meeting. Camille stands in the playground with a tape measure. \"I need measurements, but alone there's nobody to hold the other end of the tape. And I don't know Korean playground safety standards either.\""],
      [[["놀이터에 있는 아이들과 부모들에게 줄자 끝을 같이 잡아 달라고 부탁하자고 한다. 아이들이 좋아하는 자리도 물어보면서", "Suggest asking the kids and parents in the playground to hold the other end of the tape, and ask the kids which spots they like best"], 1, ["아이 다섯이 줄자 끝을 서로 잡겠다고 싸운다. 공룡 좋아하는 아이가 말한다. \"여기 그늘 있으면 좋겠어요. 여름에 미끄럼틀 엉덩이 뜨거워요.\" 카미유가 웃는다. 공책에 아이 말을 그대로 적는다. 한국어로. 삐뚤빼뚤하게.", "Five kids fight over who gets to hold the tape. The dinosaur kid says, \"I wish there was shade here. In summer the slide burns your bottom.\" Camille laughs and writes the kid's words in the notebook exactly as said. In Korean. Wobbly letters."]],
       ["friend", 1, ["친구가 말한다. \"우리 학교 공간 디자인 동아리 애들이 이런 거 좋아해. 안전 기준 자료도 찾아 줄 수 있어.\" 토요일, 대학생 셋이 줄자를 든다. 한 명이 휴대폰으로 기준을 읽어 준다. 카미유가 숫자를 받아 적는다. \"리옹이랑 거의 같아요. 그런데 이건 달라요.\" 대학생들이 카미유 공책을 보며 감탄한다. 카미유가 웃는다. \"오래 했어요.\"", "Your friend says, \"The kids in my school's spatial design club love this stuff. They can dig up the safety standards too.\" Saturday, three college students hold the tape. One reads standards aloud from a phone. Camille writes the numbers down. \"Almost the same as Lyon. But this one's different.\" The students marvel at Camille's notebook. Camille smiles. \"I did this a long time.\""]],
       [["혼자 대충 눈으로 재서 그림만 예쁘게 그려 가자고 한다. 회의니까 그 정도면 된다고", "Say just eyeball it alone and bring pretty drawings. It's only a meeting"], 0, ["카미유가 눈대중으로 그린다. 회의에서 시설 업체 직원이 묻는다. \"이 그네, 실제 폭이 몇이에요?\" 카미유가 답을 못 한다. 단어도 숫자도. 직원이 고개를 젓는다. \"그림은 예쁜데요.\"", "Camille draws by eye. At the meeting, someone from the equipment company asks, \"What's the actual width of this swing?\" Camille can't answer. Not the word, not the number. They shake their head. \"Nice drawing, though.\""]]]],
    [["밤 열한 시, 카미유 집. 쥘리앵이 이제 들어온다. 실험이 길어졌다. 카미유가 식탁에 공책을 펴 놓고 기다렸다. 쥘리앵이 말한다. \"미안, 내일 얘기하자.\" 카미유가 주인공에게 문자를 보낸다. '여섯 달 동안 내일만 있었어요.'", "Eleven p.m., Camille's home. Julien is just getting back; the experiment ran long. Camille has been waiting at the table with the notebook open. Julien says, \"Sorry, let's talk tomorrow.\" Camille texts the player: 'Six months, and it's always tomorrow.'"],
      [[["오늘 십 분만이라도 공책을 보여 주고, 카미유가 여섯 달 동안 어땠는지 직접 말하자고 한다", "Suggest showing Julien the notebook for just ten minutes tonight, and Camille saying directly what the past six months have been like"], 1, ["카미유가 말한다. 놀이터 벤치, 저쪽 웃음소리, 서랍 속 공책. 쥘리앵이 가방을 내려놓는다. 공책을 넘긴다. 줄자 수치, 아이 글씨. \"나는 네가 괜찮은 줄 알았어. 매일 괜찮다고 해서.\" \"괜찮다는 말밖에 몰랐어. 여기 말로.\"", "Camille talks: the playground bench, the laughter from across the way, the notebook in the drawer. Julien sets the bag down and flips through the notebook. Tape measurements, a child's handwriting. \"I thought you were okay. You said so every day.\" \"Okay was the only word I knew. In this language.\""]],
       [["주말 하루를 쥘리앵이 레아를 맡는 날로 정해서 카미유가 주민 회의와 센터에 가게 하자고 한다", "Suggest making one weekend day Julien's day with Léa, so Camille can go to the residents' meeting and the support center"], 1, ["토요일, 쥘리앵과 레아가 놀이터에 간다. 쥘리앵이 저쪽 벤치 부모들에게 서툴게 인사한다. \"안녕하세요. 레아 아빠.\" 카미유는 관리 사무소 회의실에 앉는다. 처음으로 혼자, 일하는 사람으로.", "Saturday, Julien and Léa go to the playground. Julien awkwardly greets the parents on the other bench. \"Annyeonghaseyo. Léa's dad.\" Camille sits in the management office meeting room. For the first time, alone, as someone at work."]],
       [["쥘리앵 일이 중요한 시기니 카미유가 조금 더 참자고 한다. 연구 끝나면 시간이 날 거라고", "Say Julien's work is at a crucial stage, so Camille should hold on a bit longer. There'll be time once the research wraps up"], 0, ["카미유가 공책을 덮는다. 쥘리앵은 다음 날도 열한 시에 온다. 그다음 날도. 카미유가 프랑스 친구와 통화하며 운다. 레아가 문틈으로 본다. 다음 날 레아가 유치원 그림에 집을 둘 그린다. 하나는 비행기 너머에.", "Camille closes the notebook. Julien comes home at eleven the next day too. And the day after. Camille cries on the phone with a friend in France. Léa watches through the crack in the door. The next day at daycare, Léa draws two houses. One on the far side of an airplane."]]]],
    [["놀이터 리모델링 주민 설명회. 관리 사무소 회의실에 주민 서른. 소장이 말한다. \"주민 의견 대표로 카미유 씨가 발표해 주시겠어요?\" 카미유가 공책을 쥔다. 한국어 발표, 오 분. 주인공을 본다.", "The playground remodel resident briefing. Thirty residents in the management office meeting room. The manager says, \"Would Camille present on behalf of resident input?\" Camille grips the notebook. A five-minute presentation, in Korean. Camille looks at the player."],
      [[["그림을 크게 띄우고, 아이들이 한 말을 그대로 읽게 하자고 한다. 아는 한국어로 짧게", "Suggest putting the drawings up big and having Camille read out the kids' words exactly as written. Short, in the Korean Camille knows"], 1, ["화면에 놀이터 그림. 카미유가 공책을 읽는다. \"여기 그늘 있으면 좋겠어요. 여름에 미끄럼틀 엉덩이 뜨거워요.\" 회의실이 웃음으로 터진다. 카미유가 미끄럼틀 방향을 바꾼 그림을 넘긴다. \"그래서, 북쪽.\" 박수. 공룡 좋아하는 아이 부모가 제일 크게 친다.", "The playground drawing on screen. Camille reads from the notebook: \"I wish there was shade here. In summer the slide burns your bottom.\" The room bursts out laughing. Camille flips to a drawing with the slide turned. \"So: north.\" Applause. The dinosaur kid's parent claps loudest."]],
       [["카미유는 그림으로, 놀이터 벤치 부모 하나가 한국어 설명으로 둘이 같이 발표하자고 한다", "Suggest Camille present the drawings while a parent from the playground bench explains in Korean, the two of them together"], 1, ["카미유가 그림을 넘기고 공룡 아이 부모가 말한다. 막히면 카미유가 손으로 가리킨다. \"여기, 그늘.\" 부모가 이어 받는다. 발표가 끝나자 업체 직원이 묻는다. \"카미유 씨, 혹시 나중에 같이 일할 수 있을까요?\" 카미유가 웃는다. \"비자 바뀌면. 꼭.\"", "Camille turns the drawings while the dinosaur kid's parent speaks. When they get stuck, Camille points. \"Here, shade.\" The parent picks it up. Afterward, the equipment company rep asks, \"Camille, could we work together someday?\" Camille smiles. \"When the visa changes. Please.\""]],
       [["한국어가 서툴면 다들 답답해하니, 쥘리앵이 대신 영어로 발표하게 하자고 한다", "Say clumsy Korean will frustrate everyone, so have Julien present in English instead"], 0, ["쥘리앵이 영어로 발표한다. 주민 반은 못 알아듣는다. 카미유는 맨 뒤에 앉아 있다. 소장이 끝에 말한다. \"쥘리앵 씨 의견 감사합니다.\" 카미유 이름은 회의록에 없다.", "Julien presents in English. Half the residents don't follow. Camille sits in the back row. At the end the manager says, \"Thank you, Julien, for your input.\" Camille's name isn't in the minutes."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.tapemeasure) K.bag.ITEMS.tapemeasure = { ic: "🖇️", n: ["줄자", "The tape measure"], price: 0, buff: 10, d: ["카미유가 신성동 놀이터를 잰 줄자. 아이 다섯이 끝을 잡겠다고 다퉜다. 들고 있으면 10분 동안 XP +10%.", "The tape measure Camille used on the Sinseong-dong playground. Five kids fought over holding the end. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("plu:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("plusone:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🖇️ 신성동 아파트 놀이터 벤치, 프랑스에서 온 카미유가 혼자 공책에 놀이터 평면도를 그리고 있다.", "🖇️ On a Sinseong-dong apartment playground bench, Camille from France sketches a floor plan of the playground alone in a notebook."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "plusone"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("tapemeasure", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("동반 비자", "The Plus One"));
      if (good) K.life?.add?.("social", 8);
      K.emit("plusOne", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🖇️", color: "#bfdbfe", t: L("동반 비자", "The Plus One"), m: L(`${S.step + 1}/${N}장, 신성동 연구단지 아파트 놀이터`, `Chapter ${S.step + 1}/${N}, A playground at a Sinseong-dong research complex apartment`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "plusone"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🖇️ 동반 비자", "🖇️ The Plus One"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("신성동 아파트 놀이터 미끄럼틀이 북쪽을 보고 있다. 그 옆 그늘막 기둥에 작은 판. '아이들 의견과 카미유의 그림으로.'", "The Sinseong-dong apartment slide now faces north. On the shade post beside it, a small plaque: \"From the kids' ideas and Camille's drawings.\""))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도룡, 신성에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doryong or Sinseong and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orpl:" + S.step + a) - mix("orpl:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "plusone-done";
            p.append(el("p", null, res.gift ? L("카미유가 줄자를 건넨다. \"리옹에서 가져온 거예요. 새로 하나 샀어요. 이건 당신이 끝 잡아 줬으니까.\"", "Camille hands over the tape measure. \"I brought this from Lyon. I bought a new one. You held the end, so this is yours.\"") : L("카미유가 공책 한 장을 보여 준다. 삐뚤빼뚤한 한국어. '여기 그늘. 꼭.' \"이제 꼭 뜻 알아요.\"", "Camille shows you a notebook page, wobbly Korean: \"Here, shade. Please.\" \"Now I know what please means.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.plusOne = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
