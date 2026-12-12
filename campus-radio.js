/* campus-radio.js: 캠퍼스 라디오(가상 학생 방송). 관악 RPG radio.js를 KAIST에 맞게 작게 다시 썼다.
   - 📻 버튼으로 켜고 끈다(처음엔 꺼짐). 켜 두면 화면 아래쪽 작은 자막으로 시간대별 방송이 35초마다 한 줄.
   - 시간대: 새벽 정파, 등굣길, 점심 신청곡, 오후 공부, 저녁 노을, 심야(게임 시계 K.clock.hour).
   - 멘트 가운데 일부는 게임 상태를 읽는다: 이번 주 캠퍼스 사건, 월척 대회, 축제, 사진 공모전, 괴담(밤만), 특수 인물 소문.
   - 사연 보내기: 종류 넷 가운데 하나와 문구를 고르면 다음 멘트 때 읽힌다. 읽히면 15 XP, 하루 2통.
   저장 localStorage "kaist.radio.v1" {on, day, sent, read, queue:[{c,i}], heard}
   API: KRPG.radio = {open, toggle(v), seg(h), line(), send(c,i), tick(), state}  끄기: ?radio=0 */
(function () {
  "use strict";
  if (/[?&]radio=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.radio.v1", EVERY = 35, DAILY = 2;
  const SEG = [
    { id: "dawn", a: 2, b: 7, n: ["정파", "Off air"] },
    { id: "morning", a: 7, b: 11, n: ["등굣길 라디오", "Commute Radio"] },
    { id: "lunch", a: 11, b: 14, n: ["점심 신청곡", "Lunch Requests"] },
    { id: "after", a: 14, b: 18, n: ["오후의 공부 친구", "Afternoon Study Buddy"] },
    { id: "evening", a: 18, b: 22, n: ["저녁 노을 방송", "Sunset Hour"] },
    { id: "night", a: 22, b: 26, n: ["심야 카이스트", "Late Night KAIST"] }
  ];
  const LINES = {
    dawn: [["지금은 정파 시간입니다. 지지직.", "We're off air. Static."], ["...(아무도 없는 방송실에서 냉장고 소리만 들린다)", "...(only the fridge hums in the empty studio)"]],
    morning: [
      ["좋은 아침, 카이스트! 기숙사에서 강의동까지 걷는 분들, 오늘도 다리에 박수.", "Good morning, KAIST! Everyone walking from the dorms to class, give your legs a hand."],
      ["9시 수업 들어가는 분들 존경합니다. 커피는 챙겼나요?", "Respect to the 9 a.m. crowd. Got your coffee?"],
      ["오리연못 거위들은 벌써 출근했습니다. 횡단보도는 거위가 먼저예요.", "The duck pond geese are already at work. Geese have the right of way."],
      ["셔틀 놓친 분, 걸어도 15분이면 됩니다. 아마도요.", "Missed the shuttle? It's a 15-minute walk. Probably."]],
    lunch: [
      ["점심시간입니다. 학식 줄이 길면 10분 늦게 가는 것도 전략.", "Lunchtime. If the cafeteria line is long, going ten minutes late is a strategy."],
      ["오늘의 학식 한 줄 평: '소스가 진심이었다.' 보내 주셔서 고마워요.", "Today's one-line cafeteria review: 'The sauce was sincere.' Thanks for writing in."],
      ["신청곡이 쌓였어요. 잔디밭에서 보내 주신 분, 잘 받았습니다.", "Requests are piling up. To the one writing from the lawn, got it."]],
    after: [
      ["오후 두 시, 졸음이 오는 시간. 창문 한 번 열고 기지개 켜요.", "2 p.m., the sleepy hour. Open a window and stretch."],
      ["학술문화관에 계신 분들, 소리 줄여 들어 주셔서 고마워요.", "To everyone in the library, thanks for listening on low volume."],
      ["과제 마감이 오늘인 분? 지금 이 방송 끄고 하세요. 진심입니다.", "Assignment due today? Turn this off and get to it. I mean it."]],
    evening: [
      ["노을이 갑천 쪽으로 넘어가요. 잠깐 고개 들어 보세요.", "The sun is setting toward Gapcheon. Look up for a second."],
      ["동아리방 불이 하나둘 켜지는 시간. 오늘 합주는 몇 시에 끝날까요.", "Club room lights are coming on. When will tonight's jam end?"],
      ["저녁 먹었어요? 어은동 쪽으로 가는 분들이 많더라고요.", "Had dinner? Lots of people heading toward Eoeun-dong."]],
    night: [
      ["심야 카이스트입니다. 아직 연구동 불이 켜져 있네요. 다들 무사하길.", "This is Late Night KAIST. The lab buildings are still lit. Stay safe, everyone."],
      ["잠 못 드는 분들께 조용한 곡 하나. 내일은 오늘보다 덜 피곤하길.", "A quiet one for the sleepless. May tomorrow be less tiring."],
      ["기숙사 가는 길, 천천히 걸어요. 별도 좀 보고요.", "Walk back to the dorm slowly. Look at the stars on the way."]]
  };
  // 사연: 종류마다 문구 셋
  const CATS = [
    { id: "worry", ic: "😮‍💨", n: ["고민", "A worry"], x: [["시험이 세 개 겹쳤어요. 살아남는 법 알려 주세요.", "Three exams on the same day. How do I survive?"], ["실험이 또 안 됐어요. 내일은 될까요?", "The experiment failed again. Will tomorrow be different?"], ["룸메이트 알람이 저보다 부지런해요.", "My roommate's alarm works harder than I do."]],
      re: ["힘내세요. 오늘 할 수 있는 만큼만 하고 잘 자는 것도 실력이에요.", "Hang in there. Doing what you can today and sleeping well is a skill too."] },
    { id: "thanks", ic: "🙏", n: ["고마움", "Thanks"], x: [["길 잃었을 때 방향 알려 준 분, 고마워요.", "To the person who gave me directions when I was lost, thank you."], ["도서관에서 충전기 빌려준 분 덕에 과제 냈어요.", "Thanks to whoever lent me a charger in the library, I submitted my assignment."], ["셔틀 기사님, 뛰어오는 저를 기다려 주셔서 감사해요.", "To the shuttle driver who waited for me running, thank you."]],
      re: ["이런 사연 들으면 방송실이 따뜻해져요.", "Stories like this warm up the studio."] },
    { id: "brag", ic: "🎉", n: ["자랑", "A brag"], x: [["드디어 코드가 한 번에 돌았어요!", "My code finally ran on the first try!"], ["오리연못에서 월척 낚았어요.", "I caught a big one at the duck pond."], ["오늘 하루 계단만 썼어요.", "I took only the stairs all day."]],
      re: ["축하합니다! 오늘 방송실 박수 담당이 박수 쳤어요.", "Congratulations! Our studio applause team is clapping."] },
    { id: "lost", ic: "🔍", n: ["찾습니다", "Looking for"], x: [["어제 잔디밭에 두고 간 우산 주인을 찾아요.", "Looking for the owner of the umbrella left on the lawn yesterday."], ["학식에서 마주친 넙죽이 키링, 어디서 샀어요?", "Where did you get that Neopjuki keyring I saw at the cafeteria?"], ["노천극장에서 같이 별 본 분, 그 별자리 이름이 뭐였죠?", "To the person who stargazed with me at the Amphitheater, what was that constellation?"]],
      re: ["보신 분은 방송실로 연락 주세요. 아니면 분실물 센터로!", "If you know, get in touch. Or try the lost and found!"] }
  ];
  let S = { on: 0, day: -1, sent: 0, read: 0, queue: [], heard: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, queue: Array.isArray(s.queue) ? s.queue : [] }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const hour = () => K.clock?.hour ?? new Date().getHours();
  const today = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  const seg = h => { h = h == null ? hour() : h; if (h < 2) h += 24; return SEG.find(s => h >= s.a && h < s.b) || SEG[0]; };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  K.onBuilt(function () {
    const syncDay = () => { const d = today(); if (S.day !== d) { S.day = d; S.sent = 0; save(); } };
    // 게임 상태를 읽는 멘트(있는 것만)
    function live(sg) {
      const out = [];
      const my = K.mystery?.rumor?.(); if (my) out.push(L(`제보 받습니다. 이번 주 사건 ${my}, 본 사람은 방송실로!`, `Tips wanted on this week's case, ${my}. Call the studio!`));
      if (K.fishing?.cup?.()) out.push(L("오리연못 월척 대회 소식. 이번 주 대상 물고기는 연못에 가서 확인하세요.", "Big fish cup news. Check this week's target fish at the pond."));
      if (K.festival?.active?.()) out.push(L("지금 축제 기간이에요. 놀이 한 판 하고 가세요!", "It's festival time. Go play a round!"));
      if (K.photoContest?.themes?.().length && sg.id !== "night") out.push(L("사진 공모전 주제가 올라와 있어요. 시간대 맞춰서 찍는 게 비결.", "The photo contest themes are up. Timing is the secret."));
      if (sg.id === "night") { const g = K.legends?.rumor?.(); if (g) out.push(L("심야 괴담 코너. ", "Late-night legend corner. ") + g); }
      const wv = K.worldev?.now?.(); if (wv) { const nk = ["signup", "seat", "storm"], kn = { signup: ["수강신청 대란", "the Registration Rush"], seat: ["열람실 자리 전쟁", "the Seat War"], storm: ["중간고사 폭풍", "the Midterm Storm"] }; if (wv.active) out.push(L(`지금 월드 이벤트 진행 중! ${kn[wv.kind][0]}, 목표판에서 참여하세요.`, `A world event is on now: ${kn[wv.kind][1]}. Join from the Goals board.`)); else if (wv.next < 5 * 60000) { const k = nk[(((wv.slot + 1) % 3) + 3) % 3]; out.push(L(`잠시 뒤 ${kn[k][0]}이 열립니다. 손가락 풀어 두세요.`, `${kn[k][1]} starts shortly. Warm up your fingers.`)); } }
      if (K.busker && sg.id === "evening") out.push(L("저녁엔 노천극장 계단이 무대가 돼요. 오늘 버스킹 한 곡 어때요?", "In the evening the Amphitheater steps become a stage. How about a song tonight?"));
      if (K.lectures && (sg.id === "morning" || sg.id === "after")) out.push(L("강의 하나 들을 시간 있으세요? 과목 건물 앞에서 🎓 단추를 찾아보세요.", "Got time for a lecture? Look for the 🎓 button outside course buildings."));
      if (K.sitcom && sg.id === "lunch") out.push(L("오늘도 캠퍼스 어딘가에서 민재와 도윤이 뭔가 꾸미고 있대요. 시끌시끌한 쪽을 지나가 보세요.", "Word is Minjae and Doyun are up to something again. Walk toward the commotion."));
      const r = K.specials?.rumor?.(); if (r) out.push(L("청취자 제보: ", "Listener tip: ") + r);
      return out;
    }
    function line() {
      syncDay();
      const sg = seg();
      if (sg.id !== "dawn" && S.queue.length) {
        const q = S.queue.shift(), c = CATS[q.c]; S.read++; save();
        K.rpg?.addXP?.(15, L("라디오 사연", "Radio story"));
        K.emit("radioRead", { cat: c.id });
        return { seg: sg.id, mine: true, text: L(`📮 사연 왔어요. "${P(c.x[q.i])}" `, `📮 A letter came in: "${P(c.x[q.i])}" `) + P(c.re) };
      }
      const pool = LINES[sg.id].map(P), extra = sg.id === "dawn" ? [] : live(sg);
      return { seg: sg.id, text: extra.length && Math.random() < 0.4 ? pick(extra) : pick(pool) };
    }
    // 자막
    const css = document.createElement("style");
    css.textContent = "#radio-sub{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 96px);max-width:min(560px,86vw);background:rgba(10,18,30,.78);color:#e8eef6;border-radius:12px;padding:7px 12px;font-size:13px;line-height:1.45;z-index:30;pointer-events:none;opacity:0;transition:opacity .5s}#radio-sub.on{opacity:1}#radio-sub b{color:#f6c453;font-weight:600;margin-right:6px}#radio-sub.mine{outline:2px solid #f6c453}@media (max-width:700px),(pointer:coarse){#radio-sub{bottom:calc(env(safe-area-inset-bottom,0px) + 330px);font-size:12px;max-width:78vw}}"
      + "#radio .say{background:#0f1724;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.55}#radio .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#radio .cats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}#radio .opts{display:flex;flex-direction:column;gap:6px;margin-top:8px}#radio .opts button,#radio .cats button{text-align:left}";
    document.head.append(css);
    const sub = document.createElement("div"); sub.id = "radio-sub"; sub.setAttribute("aria-live", "polite"); document.body.append(sub);
    let t = EVERY - 3, hideAt = 0;
    function show(l) {
      const sg = SEG.find(s => s.id === l.seg);
      sub.replaceChildren(Object.assign(document.createElement("b"), { textContent: "📻 " + P(sg.n) }), document.createTextNode(l.text));
      sub.classList.toggle("mine", !!l.mine); sub.classList.add("on"); hideAt = 12; S.heard++; save();
    }
    function tick() { const l = line(); show(l); return l; }
    K.onFrame(dt => {
      if (hideAt > 0) { hideAt -= dt; if (hideAt <= 0) sub.classList.remove("on"); }
      if (!S.on || document.hidden) return;
      t += dt; if (t >= EVERY) { t = 0; tick(); }
    });
    function toggle(v) {
      S.on = v == null ? (S.on ? 0 : 1) : (v ? 1 : 0); save();
      if (S.on) { t = 0; tick(); } else { sub.classList.remove("on"); hideAt = 0; }
      return !!S.on;
    }
    function send(c, i) {
      syncDay(); if (!CATS[c] || !CATS[c].x[i]) return { ok: false };
      if (S.sent >= DAILY) return { ok: false, full: true };
      S.sent++; S.queue.push({ c, i }); if (S.queue.length > 4) S.queue.shift(); save();
      return { ok: true, left: DAILY - S.sent };
    }
    // 창
    let dialog = null;
    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const btn = (x, fn) => { const b = el("button", null, x); b.type = "button"; b.onclick = fn; return b; };
    function open(msg, cat) {
      syncDay();
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "radio"; dialog.setAttribute("aria-labelledby", "radio-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const sg = seg(), h = el("h2", null, "📻 " + L("캠퍼스 라디오", "Campus Radio")); h.id = "radio-title";
      const parts = [h, el("p", "sub", L(`지금 방송: ${P(sg.n)}. 켜 두면 화면 아래에 35초마다 한 줄씩 나와요.`, `On air: ${P(sg.n)}. When on, a line appears at the bottom every 35 seconds.`))];
      parts.push(btn(S.on ? L("🔇 라디오 끄기", "🔇 Turn off") : L("🔊 라디오 켜기", "🔊 Turn on"), () => { toggle(); open(); }));
      if (msg) parts.push(el("p", "say", msg));
      parts.push(el("p", "sub", L(`사연 보내기 (오늘 ${DAILY - S.sent}통 남음, 읽히면 15 XP). 읽힌 사연 ${S.read}통.`, `Send a letter (${DAILY - S.sent} left today, 15 XP when read). Letters read: ${S.read}.`)));
      if (cat == null) {
        const g = el("div", "cats"); CATS.forEach((c, k) => g.append(btn(c.ic + " " + P(c.n), () => open(null, k)))); parts.push(g);
      } else {
        const c = CATS[cat], o = el("div", "opts");
        c.x.forEach((x, i) => o.append(btn("✉️ " + P(x), () => { const r = send(cat, i); open(r.ok ? L("보냈어요. 다음 멘트 때 읽힐 거예요. 라디오를 켜 두세요.", "Sent! It'll be read on the next segment. Keep the radio on.") : L("오늘 사연은 다 보냈어요. 내일 또 보내요.", "You've sent all your letters today. Try again tomorrow.")); })));
        o.append(btn(L("← 다른 종류", "← Other kinds"), () => open())); parts.push(el("p", "sub", c.ic + " " + P(c.n)), o);
      }
      const row = el("div", "row"); row.append(btn(L("닫기", "Close"), () => dialog.close())); parts.push(row);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    if (K.addButton) K.addButton("radio", "📻", L("라디오", "Radio"), () => open());
    try { K.dock?.assign?.("radio", "me"); } catch (e) {}
    K.radio = { open: () => open(), toggle, seg: h => seg(h).id, line, send, tick, get state() { return S; } };
  });
})();
