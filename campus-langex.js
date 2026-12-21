/* campus-langex.js: 🌍 언어 교환. 핀란드에서 온 교환학생 엘리와 학생식당(N11)에서 만나 한국어 표현을 설명하고 핀란드어 낱말을 배운다.
   - 만남은 이틀에 한 번, 게임 시각 17~21시, N11 둘레 45m에서 목표판 줄로. 여덟 번 만나면 엘리가 귀국한다(대전역 배웅, 사흘 안).
   - 만남마다 한국어 표현 하나: 뜻을 셋 중에서 고르면(맞히면 친밀 +2, 아니면 +1, 엘리가 웃으며 다시 물어봄) 핀란드어 낱말 하나를 배운다.
   - 웃음은 말의 쓰임새 쪽으로만. 어느 나라 말투도 흉내 내거나 깎아내리지 않는다.
   이벤트 langEx {n, ok, word}, langExBye {close}
   API: KRPG.langEx = {open(), meet(), answer(i), bye(), WORDS, state}  저장 "kaist.langex.v1"  끄기 ?langex=0  시험 ?langexany=1(간격, 시각 무시) */
(() => {
  "use strict";
  const K = window.KRPG; if (!K || /[?&]langex=0\b/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k), P = a => L(a[0], a[1]);
  const KEY = "kaist.langex.v1", STATION = "station-market", any = /[?&]langexany=1\b/.test(location.search);
  let S = { n: 0, day: -9, close: 0, words: [], cur: null, done: false, byeBy: -1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = { ...S, ...o }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const day = () => K.clock?.day ?? 0;
  // [한국어 표현, 엘리의 질문, 고르기[뜻, 맞음], 엘리 이야기, 핀란드어 낱말[핀, 뜻 ko, 뜻 en]]
  const MEETS = [
    ["밥 먹었어?", ["친구가 만나자마자 '밥 먹었어?' 하고 물었어. 밥 사 주려는 거야?", "My friend asked 'Have you eaten?' the moment we met. Are they offering to buy me food?"],
      [[["그냥 안부 인사야. '잘 지냈어?'랑 비슷해", "It's just a greeting, like 'how are you?'"], 1], [["점심 메뉴 조사야", "They're surveying lunch options"], 0], [["배고프다는 뜻이야", "It means they're hungry"], 0]],
      ["그럼 나도 내일 교수님께 해 볼까? ...아, 그건 아니구나.", "So should I try it on my professor tomorrow? ...Ah, maybe not."], ["moi", "안녕", "hi"]],
    ["수고하셨습니다", ["실험 끝나고 다들 '수고하셨습니다' 하는데, 영어로 딱 맞는 말이 없어.", "After lab everyone says 'sugohasyeotseumnida'. There's no exact English for it."],
      [[["'오늘 애썼어요' 하는 고마움과 인사가 섞인 말", "A mix of thanks and 'you worked hard today'"], 1], [["'수고비 주세요'라는 뜻", "It means 'please pay me'"], 0], [["'다음엔 더 잘해'라는 꾸중", "A scolding: 'do better next time'"], 0]],
      ["핀란드에선 그냥 'kiitos'라고 해. 고마워라는 뜻이야.", "In Finland we'd just say 'kiitos', thanks."], ["kiitos", "고마워", "thanks"]],
    ["눈치", ["룸메가 나보고 '눈치가 빠르다'고 했어. 눈이 빨라?", "My roommate said my 'nunchi' is quick. Are my eyes fast?"],
      [[["분위기를 읽고 알아서 맞추는 감각", "A sense for reading the room"], 1], [["시력이 좋다는 칭찬", "Praise for good eyesight"], 0], [["눈을 자주 깜빡인다는 뜻", "It means you blink a lot"], 0]],
      ["아, 핀란드 사람은 말이 적어서 눈치가 필요해! 우리도 비슷한 게 있나 봐.", "Finns don't talk much, so we need nunchi too! Maybe we have it."], ["hiljaisuus", "고요함", "silence"]],
    ["화이팅", ["시험 전에 다들 '화이팅!' 하던데 싸우자는 거야?", "Everyone yelled 'hwaiting!' before the exam. Are they picking a fight?"],
      [[["'힘내!' 하는 응원", "It's a cheer: 'you can do it!'"], 1], [["시험지랑 싸우자는 선전포고", "A war declaration on the exam paper"], 0], [["권투 동아리 구호", "The boxing club chant"], 0]],
      ["우리한텐 'sisu'가 있어. 끝까지 버티는 힘. 화이팅이랑 친척 같아.", "We have 'sisu', the grit to keep going. A cousin of hwaiting."], ["sisu", "끈기", "grit"]],
    ["잘 먹겠습니다", ["밥 먹기 전에 다들 한마디 하더라. 누구한테 하는 말이야?", "Everyone says something before eating. Who are they talking to?"],
      [[["차려 준 사람과 함께 먹는 사람에게 하는 고마움", "Thanks to whoever made it and the people eating with you"], 1], [["음식에게 미리 사과하는 말", "An apology to the food"], 0], [["'내가 다 먹을 거야'라는 선언", "A claim: 'I'm eating it all'"], 0]],
      ["좋다. 오늘 학식은 내가 '잘 먹겠습니다' 하고 먹을게.", "Nice. I'll say it before today's cafeteria lunch."], ["kahvi", "커피", "coffee"]],
    ["정", ["한국 친구가 '정 들었다'고 했어. 무슨 병이야?", "A Korean friend said they 'caught jeong'. Is that an illness?"],
      [[["오래 함께하며 쌓인 따뜻한 마음", "The warm attachment that grows over time together"], 1], [["감기의 다른 말", "Another word for a cold"], 0], [["정리 정돈 습관", "A habit of tidying"], 0]],
      ["...나도 여기 정 들었나 봐. 돌아갈 날이 다가오니까 이상해.", "...I think I've caught jeong here too. It's strange, with my return date coming."], ["ystävä", "친구", "friend"]],
    ["아이고", ["할머니가 넘어질 뻔한 나를 보고 '아이고!' 하셨어. 화나신 거야?", "A grandma saw me nearly trip and said 'aigo!' Were they angry?"],
      [[["놀람, 안쓰러움, 반가움까지 다 담는 소리", "A sound for surprise, sympathy, even delight"], 1], [["'조심해'를 줄인 욕", "A curse meaning 'watch it'"], 0], [["할머니만 쓰는 비밀 암호", "A secret grandma code"], 0]],
      ["좋다, 나도 이제 계단에서 '아이고' 해. 핀란드 가서도 할 거야.", "Love it. I say 'aigo' on stairs now. I'll keep it in Finland."], ["lumi", "눈(내리는)", "snow"]],
    ["또 봐", ["마지막으로 하나. 헤어질 때 '안녕' 말고 다른 말 있어?", "One last thing. Is there something besides 'annyeong' for goodbyes?"],
      [[["'또 봐'. 다시 만날 걸 믿는 인사", "'See you again.' A goodbye that trusts you'll meet again"], 1], [["'잘 가'만 써야 해", "Only 'go well' is allowed"], 0], [["작별 인사는 안 해", "Koreans don't say goodbye"], 0]],
      ["그럼 '안녕'은 안 할래. 또 봐. 핀란드 말로는 'nähdään'.", "Then no 'annyeong'. See you again. In Finnish, 'nähdään'."], ["nähdään", "또 보자", "see you"]]
  ];
  const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };

  K.onBuilt(() => {
    const cafe = () => { const B = (K.buildings || []).find(b => b?.b?.d === "N11"); return B?.c ? { x: B.c[0], z: B.c[1] } : { x: -160, z: -425 }; };
    const nearCafe = () => { const c = cafe(), me = K.player?.pos; return !!(me && Math.hypot(c.x - me.x, c.z - me.z) < 45); };
    const nearStation = () => { const q = (K.transit?.places?.() || []).find(p => p.id === STATION), me = K.player?.pos; return !!(q && me && Math.hypot(q.x - me.x, q.z - me.z) < 260); };
    const hourOk = () => any || ((K.clock?.hour ?? 18) >= 17 && (K.clock?.hour ?? 18) < 21);
    const canMeet = () => !S.done && S.n < MEETS.length && !S.cur && (any ? S.day !== day() : day() - S.day >= 2) && hourOk();
    const byeOpen = () => !S.done && S.n >= MEETS.length && day() <= S.byeBy;
    function meet() { if (!canMeet() || !nearCafe()) return false; S.cur = { i: S.n }; save(); return true; }
    function answer(i) {
      const c = S.cur; if (!c) return null; const m = MEETS[c.i], o = m[2][i]; if (!o) return null;
      const ok = !!o[1]; S.close += ok ? 2 : 1; S.words.push(m[4][0]); S.n++; S.day = day(); S.cur = null;
      if (S.n >= MEETS.length) S.byeBy = day() + 3;
      save();
      K.rpg?.addXP?.(ok ? 40 : 25, L("언어 교환", "Language exchange")); K.skills?.gain?.("cha", 3); K.skills?.gain?.("int", 1);
      K.emit("langEx", { n: S.n, ok, word: m[4][0] });
      return { ok, m };
    }
    function bye() {
      if (!byeOpen() || !nearStation()) return false;
      S.done = true; save(); K.rpg?.addXP?.(150 + S.close * 5, L("엘리 배웅", "Seeing Elli off"));
      K.emit("langExBye", { close: S.close }); return true;
    }
    // 배웅을 놓치면 문자 한 통으로 끝
    K.on("sleep", () => { if (!S.done && S.n >= MEETS.length && day() > S.byeBy) { S.done = true; save(); K.toast?.("🌍 " + L('엘리: "공항 가는 길이야. 배웅 못 해도 괜찮아. 또 봐! nähdään!"', 'Elli: "On my way to the airport. It\'s fine you couldn\'t come. See you! Nähdään!"'), true); K.emit("langExBye", { close: S.close, missed: true }); } });

    let dialog = null;
    const css = el("style");
    css.textContent = "#langex .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#langex .say{white-space:pre-line;background:#132233;border:1px solid #4a7fb5;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6}#langex .opts{display:flex;flex-direction:column;gap:6px}#langex .opts button{text-align:left}#langex button{color:#eef2ff!important}#langex .big{font-size:40px;text-align:center}#langex .words{font-size:13px;color:#cfe3ff}";
    document.head.append(css);
    function frame(parts) {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "langex"; dialog.addEventListener("click", e => { if (e.target === dialog && !S.cur) dialog.close(); }); document.body.append(dialog); }
      const r = el("div", "row"); r.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    const elli = x => `🧣 ${L("엘리", "Elli")}: "${x}"`;
    const wordsLine = () => S.words.length ? el("p", "words", L("배운 낱말: ", "Words learned: ") + MEETS.filter(m => S.words.includes(m[4][0])).map(m => `${m[4][0]} (${L(m[4][1], m[4][2])})`).join(", ")) : null;
    function open() {
      const parts = [el("h2", null, L("🌍 언어 교환: 엘리", "🌍 Language exchange: Elli")), el("p", "sub", L(`만남 ${S.n}/${MEETS.length}, 친밀 ${S.close}`, `Meetups ${S.n}/${MEETS.length}, closeness ${S.close}`))];
      const w = wordsLine(); if (w) parts.push(w);
      if (S.cur) {
        const m = MEETS[S.cur.i];
        parts.push(el("div", "say", elli(P(m[1]))), el("p", "sub", L(`"${m[0]}"은(는) 무슨 뜻일까?`, `What does "${m[0]}" mean?`)));
        const box = el("div", "opts");
        // 정답 자리가 늘 첫째가 아니도록 만남마다 돌려 보여 준다(data-opt는 원래 번호)
        [0, 1, 2].map(k => (k + S.cur.i) % 3).forEach(i => { const o = m[2][i]; const b = btn(P(o[0]), () => { const r = answer(i); if (!r) return; frame([el("div", "say", (r.ok ? L("엘리가 고개를 끄덕이며 수첩에 적는다.", "Elli nods and writes it down.") : L("엘리가 갸웃하다가 옆자리 학생에게 물어보고 웃음을 터뜨린다.", "Elli tilts their head, asks the next table, and bursts out laughing.")) + "\n\n" + elli(P(r.m[3]))), el("p", null, L(`📖 새 낱말: ${r.m[4][0]} = ${r.m[4][1]}`, `📖 New word: ${r.m[4][0]} = ${r.m[4][2]}`)), el("p", "sub", L(`XP +${r.ok ? 40 : 25}`, `+${r.ok ? 40 : 25} XP`))]); }); b.dataset.opt = i; box.append(b); });
        parts.push(box); return frame(parts);
      }
      if (S.done) { parts.push(el("p", null, L("엘리는 핀란드로 돌아갔어요. 가끔 눈 사진을 보내와요.", "Elli went back to Finland. Elli sends snow photos sometimes."))); return frame(parts); }
      if (S.n >= MEETS.length) {
        if (byeOpen() && nearStation()) { bye(); return frame([el("div", "big", "🚆"), el("div", "say", elli(L("정 들어서 큰일이야. 나중에 헬싱키 오면 사우나 같이 가. Nähdään!", "I caught too much jeong. Come to Helsinki and we'll hit the sauna. Nähdään!"))), el("p", "sub", L(`XP +${150 + S.close * 5}`, `+${150 + S.close * 5} XP`))]); }
        parts.push(el("p", null, L(`엘리가 귀국해요. ${Math.max(0, S.byeBy - day())}일 안에 대전역으로 배웅 가요.`, `Elli is flying home. See Elli off at Daejeon Station within ${Math.max(0, S.byeBy - day())} days.`)));
        const r = el("div", "row"); r.append(btn(L("🚌 버스, 지하철", "🚌 Bus, subway"), () => { dialog.close(); K.transit?.open?.(); })); parts.push(r); return frame(parts);
      }
      if (!canMeet()) { parts.push(el("p", null, L("엘리와는 이틀에 한 번, 저녁 5시~9시에 학생식당(N11)에서 만나요.", "You meet Elli every other day, 5 to 9 p.m., at the cafeteria (N11)."))); return frame(parts); }
      if (!nearCafe()) { parts.push(el("p", null, L("엘리가 학생식당(N11)에서 기다려요.", "Elli is waiting at the cafeteria (N11)."))); const r = el("div", "row"); r.append(btn(L("🧭 길 안내", "🧭 Guide me"), () => { dialog.close(); const c = cafe(); K.gwanakUI?.guideToStop?.({ x: c.x, z: c.z, name: "학생식당 (N11)", en: "Cafeteria (N11)" }); })); parts.push(r); return frame(parts); }
      meet(); return open();
    }
    (K.goalHooks = K.goalHooks || []).push(() => {
      if (S.cur || (canMeet() && (S.n > 0 || nearCafe() || (K.rpg?.level?.() ?? 1) >= 2))) return { ic: "🌍", color: "#4a7fb5", t: L("언어 교환", "Language exchange"), m: L(`엘리와 ${S.n + 1}번째 만남, 학생식당`, `Meetup ${S.n + 1} with Elli, cafeteria`), go: () => open() };
      if (byeOpen()) return { ic: "🌍", color: "#4a7fb5", t: L("엘리 배웅", "See Elli off"), m: L(`대전역, ${Math.max(0, S.byeBy - day())}일 안`, `Daejeon Station, within ${Math.max(0, S.byeBy - day())} days`), go: () => open() };
      return null;
    });
    // 배웅하고 일주일 뒤 핀란드에서 엽서 한 장(추억 앨범에도)
    K.on("sleep", () => { if (S.done && !S.card && S.byeBy >= 0 && day() >= S.byeBy + 7) { S.card = 1; save(); K.rpg?.addXP?.(30, L("엘리의 엽서", "Elli's postcard")); K.toast?.("📮 " + L('엘리의 엽서: "여긴 벌써 눈이 와. 학식 김치찌개가 그리워. 정 들었나 봐. Nähdään!"', 'Postcard from Elli: "Snow already here. I miss the cafeteria kimchi stew. I caught jeong. Nähdään!"'), true); K.scrapbook?.add?.("📮", "핀란드에서 엘리의 엽서가 왔다. 눈 사진이 붙어 있다.", "A postcard from Elli in Finland, with a snow photo."); } });
    K.langEx = { open, meet, answer, bye, MEETS, get state() { return S; } };
  });
})();
