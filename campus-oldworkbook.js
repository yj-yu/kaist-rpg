/* campus-oldworkbook.js: 📘 참고서 물림 장터. 갈마동 고등학교 졸업식 날 분리수거장에 쌓인 참고서 산더미를 본 졸업생 하민(열아홉)과, 학교 앞에서 마흔 해 문구점을 지킨 옥련 어르신, 중3 새롬(모두 지어낸 인물)과 함께 헌 참고서를 다음 학년에게 물려주는 장터를 여는 시내 이야기 다섯 장.
   - 버스로 월평, 갈마(wolpyeong-galma)에 내릴 때 둘에 하나꼴(장 사이 하루 이상)로 다음 장이 열린다. 알림과 목표판 줄.
   - 1장 분리수거장, 2장 답이 써진 책, 3장 쑥스러운 장터, 4장 바뀐 교육과정, 5장 다음 해. 3장은 친구에게 부탁하기도 좋음.
   - 좋은 고르기면 정(warm) +1. 끝에 정 3 이상이면 가방 workbook_note(앞 주인 응원 쪽지, 버프).
   이벤트 oldWorkbook {step, good, done, warm}
   API: KRPG.oldWorkbook = {open(), pick(i), ready(), STEPS, state}  저장 "kaist.oldworkbook.v1"  끄기 ?oldworkbook=0, 시험 ?oldworkbookany=1(확률, 날짜, 자리 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]oldworkbook=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const P = a => L(a[0], a[1]);
  const KEY = "kaist.oldworkbook.v1", ANY = /[?&]oldworkbookany=1\b/.test(location.search), PLACE = "wolpyeong-galma";
  // 장: [장면, 고르기 [글, 좋은가, 반응]]
  const STEPS = [
    [["이월, 갈마동 고등학교 졸업식 날 오후. 학교 뒤 분리수거장에 참고서가 허리 높이로 쌓였다. 꽃다발을 든 졸업생 하민이 한 권을 집어 든다. 표지엔 '수학 II, 개념편.' \"이거 삼만 원 넘는 건데.\" 길 건너 문구점 셔터 아래서 옥련 어르신이 그 산을 바라본다.", "February, the afternoon of graduation at a Galma-dong high school. Behind the school, workbooks are stacked waist-high at the recycling area. Hamin, a graduate holding a bouquet, picks one up: \"Math II, Concepts.\" \"This cost over thirty thousand won.\" Across the street, under the stationery shop's shutter, Okryeon watches the pile."],
      [[["하민과 졸업생 단톡에 '버리지 말고 물려주자' 글을 올린다", "Help Hamin post in the graduates' group chat: \"Don't toss them, pass them on\""], 1, ["삼십 분 만에 답장 마흔 개. '내 거 깨끗함.' '국어 세 권 있음.' 하민이 웃는다. \"다들 버리기 아까웠나 봐.\" 졸업생들이 분리수거장으로 되돌아와 자기 책을 다시 집어 든다.", "Forty replies in thirty minutes. \"Mine's clean.\" \"Got three Korean lit books.\" Hamin laughs. \"Guess nobody really wanted to throw them out.\" Graduates come back to the recycling area and pick their own books up again."]],
       [["옥련 어르신 문구점에 가서 책을 잠시 둘 자리를 여쭌다", "Go to Okryeon's stationery shop and ask if there's room to keep the books for a while"], 1, ["옥련 어르신이 창고 문을 연다. 빈 공책 상자 사이로 선반 셋이 빈다. \"마흔 해 동안 저 산을 해마다 봤어. 한 번은 누가 이럴 줄 알았지.\" 하민이 첫 상자를 나른다.", "Okryeon opens the storeroom door. Between boxes of blank notebooks, three shelves stand empty. \"Forty years I've watched that pile every February. Knew someone would do this eventually.\" Hamin carries in the first box."]],
       [["고물상에 한꺼번에 팔아 떡볶이값이라도 벌자고 한다", "Suggest selling the lot to a scrap dealer for some snack money"], 0, ["고물상 저울에 참고서 산이 올라간다. 칠천 원. 하민이 떡볶이를 사며 중얼거린다. \"내 일 년이 칠천 원이네.\"", "The workbook pile goes on the scrap dealer's scale. Seven thousand won. Hamin buys tteokbokki and mutters, \"My whole year is worth seven thousand won.\""]]]],
    [["문구점 창고에 참고서 이백 권. 펼쳐 보니 절반은 답이 다 써 있다. 빨간 동그라미, 엑스, 여백 가득한 풀이. 하민이 한숨을 쉰다. \"이건 못 물려주겠네.\"", "Two hundred workbooks in the stationery storeroom. Open them and half are filled in: red circles, X's, margins crammed with working. Hamin sighs. \"Can't pass these on.\""],
      [[["풀이가 꼼꼼한 책은 '풀이 노트'로 따로 묶어 내놓자고 한다", "Suggest bundling the ones with thorough working as \"worked-solution notes\""], 1, ["옥련 어르신이 한 권을 넘겨 본다. \"이건 학원 해설보다 낫네. 틀린 데마다 왜 틀렸는지 적었어.\" 하민이 상자에 '풀이 노트: 앞사람이 어디서 넘어졌는지 보세요'라고 쓴다.", "Okryeon flips through one. \"This beats the academy answer keys. They wrote why for every wrong answer.\" Hamin labels a box: \"Worked-Solution Notes: see where the last person tripped.\""]],
       [["연필로 쓴 책은 지우개 모임을 열어 함께 지운다", "Host an eraser party to clean up the ones written in pencil"], 1, ["문구점 평상에 졸업생 여덟이 앉아 지우개를 문지른다. 지우개 가루가 수북하다. 옥련 어르신이 지우개 한 상자를 뜯는다. \"오늘은 공짜. 내 마흔 해 장사에 이렇게 지우개 많이 쓰는 날은 처음이다.\"", "Eight graduates sit on the shop's bench rubbing erasers. The shavings pile up. Okryeon tears open a whole box of erasers. \"Free today. Forty years in business and I've never seen this many used at once.\""]],
       [["쓴 책은 다 버리자고 한다", "Say throw out anything written in"], 0, ["창고 선반이 반으로 준다. 하민이 버리는 상자 맨 위 책을 다시 쳐다본다. 여백에 '이 문제 세 번 틀림. 너는 틀리지 마.'", "The shelves drop by half. Hamin glances back at the top book in the discard box. In the margin: \"Got this wrong three times. Don't you.\""]]]],
    [["삼월 첫 토요일, 문구점 앞 '참고서 물림 장터.' 한 권 천 원, 풀이 노트는 공짜. 그런데 중학생들이 문구점 앞을 지나치며 힐끔거리기만 한다. 중3 새롬이 멀찍이 서서 휴대폰만 본다. 옥련 어르신이 귀띔한다. \"헌책 사는 거 친구들이 볼까 봐 그래.\"", "First Saturday of March, the \"Workbook Hand-Me-Down Market\" outside the shop. A thousand won a book, worked-solution notes free. But middle schoolers walk past, only stealing glances. Saerom, a ninth-grader, stands at a distance staring at a phone. Okryeon whispers, \"They're worried friends will see them buying used.\""],
      [[["책마다 앞 주인이 쓴 응원 쪽지를 한 장씩 끼워 둔다", "Tuck a note of encouragement from each book's previous owner inside"], 1, ["하민이 졸업생 단톡에 부탁하자 쪽지 백 장이 모인다. '삼 단원은 그냥 외워.' '이 책으로 나 6등급에서 3등급 됨.' 새롬이 한 권을 펼쳐 쪽지를 읽다가 피식 웃는다. 그리고 천 원을 내민다.", "Hamin asks the graduates' chat, and a hundred notes come in. \"Just memorize chapter three.\" \"This book took me from grade 6 to grade 3.\" Saerom opens one, reads the note, and snorts a laugh. Then holds out a thousand won."]],
       ["friend", 1, ["친구가 학교 사람들을 데려와 장터 옆에 '대학생 선배 한마디' 책상을 편다. 대학생들이 참고서 맨 앞장에 짧은 응원을 쓴다. 중학생들이 책상 앞에 줄을 선다. 새롬이 맨 뒤에서 조용히 줄에 선다.", "Your friend brings some campus people and sets up a \"word from a college senior\" desk beside the market. The students write short cheers on the first page of each workbook. Middle schoolers line up at the desk. Saerom quietly joins the back of the line."]],
       [["값을 오백 원으로 내리면 사 갈 거라고 한다", "Say drop the price to five hundred won and they'll buy"], 0, ["값을 내려도 지나치는 아이들은 그대로다. 옥련 어르신이 고개를 젓는다. \"값 때문이 아니라니까.\"", "Even at the lower price, the kids keep walking by. Okryeon shakes their head. \"I told you, it's not about the price.\""]]]],
    [["장터 둘째 주. 새롬이 문구점에 뛰어온다. \"선배 수학 책이랑 학교 교과서 단원 순서가 달라요. 반은 안 배우는 거래요.\" 교육과정이 바뀌었다. 옥련 어르신이 안경을 올린다. \"그럼 다른 애들도 헷갈리겠네.\"", "Week two of the market. Saerom runs into the shop. \"The senior's math book and our school textbook have the chapters in a different order. Half of it we don't even learn anymore.\" The curriculum changed. Okryeon pushes up their glasses. \"Then the other kids will get confused too.\""],
      [[["과목마다 바뀐 단원 대조표를 만들어 책 표지 안쪽에 붙인다", "Make a chapter conversion table for each subject and paste it inside the covers"], 1, ["하민과 새롬이 교과서와 참고서를 나란히 놓고 표를 그린다. '참고서 2단원 = 교과서 3단원.' '참고서 5단원: 이제 안 배움, 건너뛰기.' 표 마흔 장이 책 표지 안에 붙는다. 새롬이 표를 보며 말한다. \"이게 더 헷갈리지 않네.\"", "Hamin and Saerom lay the textbook and workbook side by side and draw a table. \"Workbook ch. 2 = textbook ch. 3.\" \"Workbook ch. 5: no longer taught, skip.\" Forty tables go inside forty covers. Saerom looks at one. \"This actually makes it less confusing.\""]],
       [["옥련 어르신 문구점에서 바뀐 과목만 새 책을 조금 싸게 내놓을 수 있는지 여쭌다", "Ask Okryeon if the shop could sell new copies of just the changed subjects a little cheaper"], 1, ["옥련 어르신이 계산기를 두드린다. \"헌 책 들고 오면 새 책 이천 원 빼 줄게. 내 장사도 좀 되고.\" 새롬이 헌 수학책을 내밀고 새 책을 받는다. 헌 책은 바뀌지 않은 단원만 오려 '연습 묶음'이 된다.", "Okryeon punches the calculator. \"Bring in the old one and I'll take two thousand off a new copy. Helps my business too.\" Saerom trades the old math book for a new one. The old book's unchanged chapters get cut out into a \"practice bundle.\""]],
       [["모르는 척 그냥 섞어 둔다", "Pretend not to know and leave them mixed in"], 0, ["한 주 뒤 중학생 둘이 책을 들고 돌아온다. \"반은 안 나오는 거잖아요.\" 천 원짜리 두 장이 돌아간다.", "A week later, two middle schoolers come back with their books. \"Half of this isn't even on the test.\" Two thousand-won notes go back."]]]],
    [["이듬해 이월, 졸업식 날. 분리수거장에 참고서 산이 없다. 대신 문구점 앞에 상자 다섯 개, 맨 위에 고3이 된 새롬의 글씨. '작년에 물려받은 거, 다시 물려줌.' 하민이 대학 기숙사에서 버스를 타고 왔다. 옥련 어르신이 묻는다. \"올해는 누가 맡나?\"", "The next February, graduation day. No workbook pile at the recycling area. Instead, five boxes outside the stationery shop, Saerom's handwriting on top, now a senior: \"Got these handed down last year. Handing them down again.\" Hamin took the bus in from a college dorm. Okryeon asks, \"So who runs it this year?\""],
      [[["문구점 한쪽에 '물림 책장'을 일 년 내내 두자고 한다", "Suggest keeping a year-round \"hand-me-down shelf\" in a corner of the shop"], 1, ["옥련 어르신이 볼펜 진열대를 밀어내고 책장 하나를 들인다. 맨 위 칸에 '가져갈 때 쪽지 하나, 두고 갈 때 쪽지 하나.' 새롬이 첫 쪽지를 꽂는다. '이 책 진짜 좋음. 2단원 대조표 꼭 봐.'", "Okryeon shoves aside the pen display and brings in a bookshelf. On the top shelf: \"Leave a note when you take one, leave a note when you give one.\" Saerom tucks in the first note: \"This book is really good. Check the chapter 2 table.\""]],
       [["올해 장터는 새롬이 이끌고, 하민과 당신은 거들기만 하자고 한다", "Suggest Saerom leads this year's market while Hamin and you just help out"], 1, ["새롬이 장터 앞에 서서 쭈뼛거리는 중학생들에게 먼저 말을 건다. \"나도 작년에 여기서 샀어. 쪽지 읽어 봐.\" 하민이 뒤에서 상자를 나르며 웃는다. \"이제 내가 할 일이 없네.\"", "Saerom stands at the front of the market and speaks first to the hesitant middle schoolers. \"I bought mine here last year too. Read the note.\" Hamin carries boxes in the back, grinning. \"Guess there's nothing left for me to do.\""]],
       [["한 해 잘했으니 이제 그만하자고 한다", "Say one year was enough, let's stop"], 0, ["오후가 되자 분리수거장에 다시 작은 참고서 산이 생긴다. 옥련 어르신이 셔터 아래서 그 산을 바라본다.", "By afternoon, a small workbook pile forms at the recycling area again. Okryeon watches it from under the shop's shutter."]]]]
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
    const reg = () => { if (K.bag?.ITEMS && !K.bag.ITEMS.workbook_note) K.bag.ITEMS.workbook_note = { ic: "📘", n: ["앞 주인 응원 쪽지", "A previous owner's note"], price: 0, buff: 10, d: ["갈마동 참고서 물림 장터에서 받은 헌 참고서에 끼워져 있던 응원 쪽지. \"이 문제 세 번 틀림. 너는 틀리지 마.\" 들고 있으면 10분 동안 XP +10%.", "A note of encouragement tucked in a workbook from the Galma-dong hand-me-down market: \"Got this wrong three times. Don't you.\" +10% XP for 10 min while held."] }; };
    setTimeout(reg, 0);
    const nm = id => K.specials?.info?.(id)?.name || id;
    const friend = () => {
      const l = (K.specials?.list?.() || []).filter(s => s.met && !K.abroad?.away?.(s.id) && (K.bonds?.level?.(s.id) || 0) >= 1);
      return l.length ? l[mix("old:" + d()) % l.length] : null;
    };
    K.on("busRide", e => {
      if (S.done || S.ready || S.step >= N) return;
      if (!ANY && (e?.mode !== "bus" || e?.to !== PLACE || d() <= S.day || mix("oldworkbook:" + d()) % 2 !== 0)) return;
      S.ready = true; save();
      K.toast?.(L("📘 갈마동 고등학교 뒤 분리수거장에 참고서가 허리 높이로 쌓였다.", "📘 Workbooks are stacked waist-high behind a Galma-dong high school."));
      K.refreshGoals?.();
    });
    const ready = () => S.ready && !S.done && S.step < N;
    function pick(i) {
      if (!ready()) return null;
      const st = STEPS[S.step], c = st?.[1]?.[i]; if (!c) return null;
      let fr = null;
      if (c[0] === "friend") { fr = friend(); if (!fr) return null; K.bonds?.add?.(fr.id, 1, "oldworkbook"); S.friend = fr.id; }
      const good = !!c[1]; if (good) S.warm++;
      const step = S.step; S.step++; S.ready = false; S.day = d();
      const done = S.step === N, gift = done && S.warm >= 3;
      if (done) { S.done = 1; if (gift) { reg(); K.bag?.add?.("workbook_note", 1); } }
      save();
      K.rpg?.addXP?.(done ? 60 + S.warm * 10 : (good ? 15 : 5), L("참고서 물림 장터", "The workbook hand-me-down market"));
      if (good) K.life?.add?.("social", 8);
      K.emit("oldWorkbook", { step, good, done, warm: S.warm });
      return { good, warm: S.warm, react: c[2], done, gift, fr };
    }
    (K.goalHooks = K.goalHooks || []).push(() => ready() ? { ic: "📘", color: "#bfdbfe", t: L("참고서 물림 장터", "The workbook hand-me-down market"), m: L(`${S.step + 1}/${N}장, 갈마동 학교 앞 문구점`, `Chapter ${S.step + 1}/${N}, Stationery shop by a Galma-dong school`), go: () => open() } : null);

    let dialog = null;
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "oldworkbook"; document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    function open(last) {
      const parts = [el("h2", null, L("📘 참고서 물림 장터", "📘 The workbook hand-me-down market"))];
      if (last) parts.push(last);
      if (S.done) { if (!last) parts.push(el("p", null, L("갈마동 문구점 한쪽 물림 책장에 쪽지가 꽂힌 참고서가 빼곡하다.", "The hand-me-down shelf in the Galma-dong stationery shop is packed with workbooks, each with a note tucked in."))); return frame(parts); }
      if (!ready()) { if (!last) parts.push(el("p", null, L(`버스로 월평, 갈마에 내리다 보면 또 들르게 될 거예요. (${S.step}/${N}장)`, `Take the bus to Wolpyeong or Galma and you'll drop by again. (${S.step}/${N})`))); return frame(parts); }
      const st = STEPS[S.step], fr = friend();
      parts.push(el("p", "sub", L(`${S.step + 1}/${N}장`, `Chapter ${S.step + 1}/${N}`)), el("p", null, P(st[0])));
      const ord = st[1].map((_, i) => i).filter(i => st[1][i][0] !== "friend" || fr).sort((a, b) => mix("orol:" + S.step + a) - mix("orol:" + S.step + b));
      for (const i of ord) {
        const c = st[1][i], label = c[0] === "friend" ? L(`친구에게 부탁하기: ${nm(fr.id)}`, `Ask a friend: ${nm(fr.id)}`) : P(c[0]);
        const b = btn(label, () => {
          const res = pick(i); if (!res) return;
          const p = el("div");
          if (res.react) p.append(el("p", "say", P(res.react)));
          if (res.done) {
            p.id = "oldworkbook-done";
            p.append(el("p", null, res.gift ? L("새롬이 쪽지 한 장을 건넨다. \"이거 제가 받은 첫 쪽지예요. 선배도 하나 가져요.\"", "Saerom hands you a note. \"This was the first note I ever got. You should have one too.\"") : L("옥련 어르신이 지우개 하나를 던져 준다. \"내년 이월에 또 와!\"", "Okryeon tosses you an eraser. \"Come back next February!\"")));
          }
          open(p);
        });
        b.dataset.pick = i; b.style.cssText += ";display:block;margin:4px 0;text-align:left"; parts.push(b);
      }
      frame(parts);
    }
    K.oldWorkbook = { open, pick, ready, STEPS, get state() { return S; } };
  });
})();
