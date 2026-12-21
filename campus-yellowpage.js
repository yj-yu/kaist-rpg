/* campus-yellowpage.js: 🍋 노란 종이 위의 글자. 관저동 작은 서점에서 그림만 넘기는 열 살 루다는 게으른 게 아니라 난독증이 있다. 루다 아빠, 서점 춘심 사장님(모두 지어낸 인물)과 주인공이 루다에게 맞는 읽는 길을 찾는 시내 이야기 다섯 장.
   - 버스로 도안 관저(doan-gwanjeo)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 그림만 넘기는 아이, 2장 이름이 생긴 어려움, 3장 읽기 도구, 4장 책 이야기 발표, 5장 읽어 주는 시간. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 reading_ruler(루다의 노란 읽기 자, 버프).
   이벤트 yellowPage {step, good, done, warm}
   API: KRPG.yellowPage = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.yellowpage.v1"  끄기 ?yellowpage=0, 시험 ?yellowpageany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]yellowpage=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.yellowpage.v1", ANY = /[?&]yellowpageany=1\b/.test(location.search), PLACE = "doan-gwanjeo";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["관저동 상가 이 층 작은 서점. 열 살 루다가 바닥에 앉아 그림책을 휙휙 넘긴다. 글은 안 보고 그림만. 루다 아빠가 한숨을 쉰다. \"열 살인데 아직도 그림만 봐요. 게을러서 그래요.\" 계산대의 춘심 사장님이 고개를 갸웃한다.", "A tiny bookshop on the second floor of a Gwanjeo-dong shopping strip. Ten-year-old Ruda sits on the floor flipping through a picture book, eyes only on the pictures, never the words. Ruda's dad sighs. \"Ten years old and still just pictures. It's laziness.\" At the counter, bookshop owner Chunsim tilts their head."],
      [[["루다에게 좋아하는 페이지 한 줄만 소리 내어 읽어 줄 수 있는지 묻고, 고치지 않고 듣는다", "Ask Ruda to read just one line of a favorite page aloud, and listen without correcting"], 1, ["루다가 손가락으로 짚는다. \"고, 고양이가... 다, 아니 바, 바구니에.\" 'ㅂ'과 'ㄷ'을 자꾸 바꿔 읽는다. 한 줄에 일 분. 그런데 그림 속 고양이가 왜 바구니에 숨었는지는 정확히 말한다. 춘심 사장님이 낮게 말한다. \"이건 게으른 게 아닌 것 같은데.\"", "Ruda traces with a finger. \"The c-cat went in the... d, no, b-basket.\" Ruda keeps swapping the letters for b and d. One line takes a minute. Yet Ruda explains exactly why the cat in the picture hid in the basket. Chunsim says quietly, \"I don't think this is laziness.\""]],
       [["아빠에게 게으른 게 아닐 수도 있다고, 학교나 아동 발달 센터에 한번 물어보면 어떨지 조심스럽게 말한다", "Gently tell Dad it might not be laziness, and suggest asking the school or a child development center"], 1, ["아빠가 잠깐 굳는다. \"그런 생각은 안 해 봤어요.\" 춘심 사장님이 거든다. \"우리 서점 단골 중에도 그런 애가 있었어요. 검사 받고 나서 훨씬 편해졌대요.\" 아빠가 휴대폰에 센터 전화번호를 적는다.", "Dad freezes for a moment. \"I never thought of that.\" Chunsim chimes in. \"One of our regulars had a kid like that. After an assessment, things got much easier.\" Dad saves the center's number in their phone."]],
       [["하루 한 시간씩 학습지를 더 시키면 나아질 거라고 한다", "Say an extra hour of workbooks a day will fix it"], 0, ["아빠가 학습지를 두 권 더 산다. 일주일 뒤 서점에 온 루다는 그림책도 펴지 않는다. 의자에 앉아 손톱만 뜯는다. \"책 싫어요.\"", "Dad buys two more workbooks. A week later Ruda comes to the bookshop and doesn't even open a picture book, just sits picking at their nails. \"I hate books.\""]]]],
    [["두 주 뒤, 서점. 아빠가 종이 한 장을 들고 온다. 아동 발달 센터 검사 결과. '난독증. 듣고 이해하는 힘은 또래보다 높음.' 아빠 목소리가 떨린다. \"제가 이 년 동안 게으르다고 했어요.\" 루다는 서점 구석에서 고양이 그림책을 보고 있다.", "Two weeks later at the bookshop, Dad arrives holding a sheet: the child development center's results. \"Dyslexia. Listening comprehension above age level.\" Dad's voice shakes. \"For two years I called my kid lazy.\" Ruda is in a corner with the cat picture book."],
      [[["아빠에게 결과지의 '듣고 이해하는 힘은 높음' 줄을 같이 읽고, 루다가 잘하는 걸 먼저 말해 주자고 한다", "Read the line \"listening comprehension above age level\" with Dad, and suggest telling Ruda first what they're good at"], 1, ["아빠가 루다 옆에 쪼그려 앉는다. \"루다야, 너 이야기 이해하는 건 다른 애들보다 잘한대.\" 루다가 고개를 든다. \"진짜?\" \"글자가 좀 어렵게 생긴 거래. 네 머리 탓이 아니고.\" 루다가 결과지를 들여다본다. 읽지는 못하지만 오래 본다.", "Dad crouches beside Ruda. \"Ruda, they say you understand stories better than other kids your age.\" Ruda looks up. \"Really?\" \"Letters are just shaped hard for you. It's not your brain's fault.\" Ruda stares at the sheet. Can't read it, but stares a long time."]],
       [["루다에게 글자가 어떨 때 덜 어려운지 직접 물어본다", "Ask Ruda directly when the letters feel less hard"], 1, ["루다가 생각한다. \"하얀 종이는 글자가 움직여요. 근데 노란 포스트잇에 쓴 건 덜 움직여요.\" 춘심 사장님이 계산대 서랍에서 노란 셀로판지를 꺼낸다. 책장 위에 얹는다. 루다가 한 줄을 읽는다. 사십 초. 일 분이 안 걸린다.", "Ruda thinks. \"On white paper the letters wiggle. But the ones on yellow sticky notes wiggle less.\" Chunsim pulls a sheet of yellow cellophane from the counter drawer and lays it over the page. Ruda reads one line. Forty seconds. Under a minute."]],
       [["루다가 상처받을 수 있으니 검사 결과는 말하지 말자고 한다", "Say don't tell Ruda the results, it might hurt them"], 0, ["아빠가 결과지를 접어 주머니에 넣는다. 루다는 여전히 자기가 게으르다고 생각한다. 그날 밤 루다가 묻는다. \"아빠, 나 바보야?\" 아빠는 대답을 못 한다.", "Dad folds the sheet into a pocket. Ruda still thinks they're lazy. That night Ruda asks, \"Dad, am I stupid?\" Dad can't answer."]]]],
    [["서점 탁자 위. 춘심 사장님이 말한다. \"루다한테 맞는 도구를 좀 찾아 주고 싶은데. 뭐가 있을까?\" 루다는 노란 셀로판지를 손에 쥐고 놓지 않는다.", "On the bookshop table, Chunsim says, \"I'd like to find Ruda some tools that fit. What's out there?\" Ruda clutches the yellow cellophane and won't let go."],
      [[["춘심 사장님이 오디오북과 큰 글씨 책을 들여, 서점 한쪽에 '천천히 읽는 책장'을 만들게 한다", "Have Chunsim stock audiobooks and large-print books and set up a \"slow reading shelf\" in a corner"], 1, ["책장 하나. 큰 글씨 그림책, 노란 종이로 찍은 동화, 소리 나는 책, 이어폰 두 개. 루다가 이어폰을 꽂고 책장을 넘긴다. 귀로 듣고 눈으로 따라간다. 사십 분 동안 한 권을 다 읽는다. 처음이다.", "One bookcase: large-print picture books, stories printed on yellow paper, audiobooks, two pairs of earbuds. Ruda plugs in and turns pages, listening with the ears and following with the eyes. Finishes a whole book in forty minutes. A first."]],
       ["friend", 1, ["친구가 학교 공작실에서 노란 아크릴로 '읽기 자'를 깎아 온다. 가운데 한 줄만 보이는 창이 뚫려 있다. 루다가 책 위에 대고 한 줄씩 내린다. 다른 줄이 가려지니 글자가 덜 흔들린다. 루다가 말한다. \"이거 제 거예요?\" 친구가 자 옆면에 '루다'를 새겨 준다.", "Your friend cuts a \"reading ruler\" from yellow acrylic in the campus workshop, with a slot that shows just one line. Ruda lays it on a page and slides it down line by line. With the other lines hidden, the letters wobble less. Ruda asks, \"Is this mine?\" Your friend engraves \"Ruda\" on the edge."]],
       [["타이머를 맞춰 놓고 매일 삼십 분씩 소리 내어 읽게 하자고 한다", "Suggest setting a timer and making Ruda read aloud thirty minutes every day"], 0, ["삼십 분 타이머. 루다는 이십 분째 울기 시작한다. 아빠가 타이머를 끈다. 다음 날 루다는 서점에 안 가겠다고 한다.", "A thirty-minute timer. At twenty minutes Ruda starts crying. Dad turns it off. The next day Ruda says they won't go to the bookshop."]]]],
    [["학교에서 '내가 읽은 책 이야기' 발표가 있다. 반 아이들이 한 명씩 책 내용을 발표한다. 루다가 걱정한다. \"다른 애들은 다 글로 써서 읽잖아요. 저는 쓰는 것도 느려요.\"", "There's a \"book I read\" presentation at school. Each kid in class presents a book. Ruda worries. \"Everyone writes it out and reads it. I'm slow at writing too.\""],
      [[["아빠가 담임 선생님께 루다는 글 대신 말로 발표하게 해 달라고 부탁하게 한다", "Have Dad ask the homeroom teacher to let Ruda present by speaking instead of reading from a page"], 1, ["담임 선생님이 바로 답한다. \"그럼요. 발표는 말로 하는 거니까요.\" 루다가 종이 없이 교실 앞에 선다. 오디오북으로 들은 책 이야기를 손짓을 섞어 한다. 반 아이 하나가 손을 든다. \"그 고양이 다음에 어떻게 됐어?\" 루다가 웃는다. \"직접 읽어 봐.\"", "The teacher replies right away. \"Of course. Presenting is about speaking.\" Ruda stands at the front with no paper and tells the story from the audiobook, with gestures. A classmate raises a hand. \"What happened to the cat next?\" Ruda grins. \"Read it yourself.\""]],
       [["루다가 노란 읽기 자를 대고, 책의 가장 좋아하는 한 줄만 직접 읽게 하자고 한다", "Suggest Ruda use the yellow reading ruler and read aloud just one favorite line from the book"], 1, ["루다가 자를 대고 천천히 읽는다. \"고양이는 바구니에서 나왔다.\" 'ㅂ'을 바르게 읽는다. 십오 초. 교실이 조용히 기다린다. 다 읽자 박수가 터진다. 루다가 자를 가슴에 꼭 쥔다.", "Ruda places the ruler and reads slowly. \"The cat came out of the basket.\" Gets the b right. Fifteen seconds. The class waits quietly. When Ruda finishes, applause breaks out. Ruda presses the ruler to their chest."]],
       [["발표가 부담되니 그날은 학교를 하루 쉬게 하자고 한다", "Say the presentation is too much pressure, so let Ruda skip school that day"], 0, ["루다가 집에 있는다. 다음 날 반 아이가 묻는다. \"너 어제 왜 안 왔어? 발표 무서워서?\" 루다는 대답 대신 책상에 엎드린다.", "Ruda stays home. The next day a classmate asks, \"Why weren't you here yesterday? Scared of presenting?\" Ruda puts their head down on the desk instead of answering."]]]],
    [["석 달 뒤 토요일 오전, 관저동 서점. '읽어 주는 시간'이다. 일곱 살 꼬마 셋이 바닥에 앉아 있다. 춘심 사장님이 루다에게 그림책 한 권을 내민다. \"오늘은 네가 읽어 줄래?\"", "Three months later, Saturday morning at the Gwanjeo-dong bookshop: story time. Three seven-year-olds sit on the floor. Chunsim hands Ruda a picture book. \"Want to be the reader today?\""],
      [[["루다가 노란 자를 대고 천천히 읽게 두고, 꼬마들이 기다려 주게 한다", "Let Ruda read slowly with the yellow ruler, and let the little ones wait"], 1, ["루다가 한 줄씩 내려간다. 느리다. 꼬마 하나가 \"빨리!\" 하자 다른 꼬마가 \"쉿, 기다려야 돼\" 한다. 다섯 장. 루다가 마지막 장을 덮는다. 꼬마들이 박수를 친다. 아빠는 서점 문 뒤에서 휴대폰으로 그 소리만 녹음한다.", "Ruda goes down one line at a time, slowly. One kid says \"Faster!\" and another says \"Shh, we have to wait.\" Five pages. Ruda closes the last one. The little ones clap. Behind the bookshop door, Dad records only the sound on their phone."]],
       [["아빠와 루다가 한 장씩 번갈아 읽게 한다", "Have Dad and Ruda take turns, one page each"], 1, ["아빠가 한 장, 루다가 한 장. 아빠가 일부러 천천히 읽는다. 루다 속도에 맞춰서. 꼬마들은 누가 느린지 모른다. 마지막 장에서 루다가 말한다. \"아빠, 이거 집에서도 하자.\" 아빠가 고개를 끄덕인다. 목이 멘다.", "Dad reads a page, then Ruda. Dad reads on purpose slowly, matching Ruda's pace. The little ones can't tell who's slower. On the last page Ruda says, \"Dad, let's do this at home too.\" Dad nods, throat tight."]],
       [["루다가 읽는 속도를 표로 만들어 서점 벽에 붙이자고 한다", "Suggest charting Ruda's reading speed on the bookshop wall"], 0, ["'루다 읽기 속도: 1월 60초, 2월 45초, 3월 40초.' 지나가던 손님들이 표를 본다. 다음 주 루다는 표 앞을 지날 때마다 고개를 돌린다. 읽어 주는 시간엔 오지 않는다.", "\"Ruda's reading speed: Jan 60 sec, Feb 45, Mar 40.\" Customers walking by look at the chart. The next week, Ruda turns away every time they pass it, and doesn't come to story time."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.reading_ruler) K.bag.ITEMS.reading_ruler = { ic: "🍋", n: ["루다의 노란 읽기 자", "Ruda's yellow reading ruler"], price: 0, buff: 10, d: ["한 줄만 보이는 창이 뚫린 노란 아크릴 자. 옆면에 \"루다\". 들고 있으면 10분 동안 XP +10%.", "A yellow acrylic ruler with a slot that shows one line at a time, \"Ruda\" engraved on the edge. +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("yel:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("yellowpage:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("🍋 관저동 작은 서점, 열 살 루다가 그림만 휙휙 넘긴다. \"게을러서 그래요.\" 아빠가 한숨을 쉰다.", "🍋 At a tiny Gwanjeo-dong bookshop, ten-year-old Ruda flips through only the pictures. \"It's laziness,\" Dad sighs."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "yellowpage"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("reading_ruler", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("노란 종이 위의 글자", "Letters on Yellow Paper"));
      if (good) K.life?.add?.("social", 8);
      K.emit("yellowPage", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "🍋", color: "#fef08a", t: L("노란 종이 위의 글자", "Letters on Yellow Paper"), m: L(`${S.step + 1}/${N}장, 관저동 작은 서점`, `Chapter ${S.step + 1}/${N}, A tiny bookshop in Gwanjeo-dong`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "yellowpage"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("🍋 노란 종이 위의 글자", "🍋 Letters on Yellow Paper"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("관저동 서점 한쪽에 \"천천히 읽는 책장\". 노란 종이 동화, 소리 나는 책, 이어폰 두 개. 토요일 읽어 주는 시간엔 루다 차례가 있다.", "A \"slow reading shelf\" in the corner of the Gwanjeo-dong bookshop: stories on yellow paper, audiobooks, two pairs of earbuds. Saturday story time has a slot for Ruda."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 도안 관저에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Doan-Gwanjeo and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orye:" + S.step + a) - mix("orye:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "yellowpage-done";
            p.append(el("p", null, res.gift ? L("루다가 노란 읽기 자 하나를 내민다. \"친구분이 두 개 만들어 줬어요. 하나는 선생님 거.\"", "Ruda holds out a yellow reading ruler. \"Your friend made two. One's for you.\"") : L("춘심 사장님이 노란 셀로판지 한 장을 건넨다. \"누가 글자가 흔들린다 하면 이거 줘.\"", "Chunsim hands you a sheet of yellow cellophane. \"If anyone says the letters wiggle, give them this.\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.yellowPage = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
