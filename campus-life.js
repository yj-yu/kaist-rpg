/* campus-life.js: 🙂 나의 생활 (koreaworld-rpg life.js를 KRPG로 다시 씀)
   욕구 다섯(배고픔, 에너지, 재미, 친구, 청결)은 게임 시각에 따라 천천히 줄고, 하는 일(이벤트)로 찬다.
   기분은 욕구 평균과 가장 낮은 욕구로 정하고, 기분이 최고면 XP +10%, 바닥이면 -10%(K.rpg.addXP를 감싼다).
   기숙사 벽 3m 안에서 E로 잔다(밤이면 다음 날 7시까지, 낮이면 1시간 낮잠). 하루 일을 일기에 자동으로 적는다.
   HUD 능력치 칸(#stat) 아래에 기분 줄이 붙고, 누르면 창이 열린다.
   저장 localStorage "kaist.life.v1" {n:{hunger,energy,fun,social,clean}, t(게임 분), diary:[[day, ic, ko, en]]}
   이벤트 sleep {hours}, moodChange {mood}
   API KRPG.life = {open(), need(k), add(k, v), mood(), sleep(), state}  끄기 ?life=0 */
(function () {
  const K = window.KRPG; if (!K) return;
  if (/[?&]life=0/.test(location.search)) return;
  const L = (k, e) => (window.I18N ? I18N.L(k, e) : k);
  const KEY = "kaist.life.v1";
  const NEEDS = [["hunger", "🍚", ["배부름", "Fullness"], 7], ["energy", "⚡", ["에너지", "Energy"], 4], ["fun", "🎈", ["재미", "Fun"], 5], ["social", "💬", ["친구", "Social"], 4], ["clean", "🫧", ["청결", "Hygiene"], 3]];
  const cl = v => Math.max(0, Math.min(100, v));
  let S = { n: { hunger: 80, energy: 80, fun: 70, social: 70, clean: 80 }, t: null, diary: [] };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) S = { ...S, ...s, n: { ...S.n, ...(s.n || {}) }, diary: s.diary || [] }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  let dirty = false;
  const day = () => K.clock?.day ?? Math.floor(Date.now() / 864e5);
  function add(k, v) { if (!(k in S.n)) return; S.n[k] = cl(S.n[k] + v); dirty = true; }
  function note(ic, ko, en) { const d = day(); if (S.diary.some(x => x[0] === d && x[2] === ko)) return; S.diary.push([d, ic, ko, en]); if (S.diary.length > 60) S.diary.splice(0, S.diary.length - 60); dirty = true; }

  // 이벤트 → 욕구 변화와 일기
  const FX = {
    bagUse: e => { const it = K.bag?.ITEMS?.[e?.id]; if (!it) return; if (it.hp) add("hunger", Math.min(40, it.hp * .7)); if (e.id === "coffee" || e.id === "bacchus") add("energy", 20); },
    shopAction: e => { const a = e?.act; if (a === "meal") { add("hunger", 70); add("social", 4); note("🍚", "든든하게 밥을 먹었다.", "Had a proper meal."); } else if (a === "snack") add("hunger", 45); else if (a === "rest") { add("energy", 15); add("fun", 5); } else if (a === "wash") { add("clean", 70); note("🧺", "빨래를 했다. 옷에서 햇볕 냄새가 났다.", "Did laundry. Clothes smell like sunshine."); } else if (a === "hair") { add("clean", 20); add("fun", 10); note("💇", "머리를 다듬었다.", "Got a haircut."); } },
    regularMeal: () => { add("hunger", 60); add("social", 25); note("🍱", "친구와 밥을 먹었다.", "Ate with a friend."); },
    pedTalk: () => add("social", 3),
    bookChapter: () => { add("fun", 3); add("energy", -3); },
    bookRead: () => note("📚", "도서관 책을 한 권 다 읽었다.", "Finished a library book."),
    studyGroup: () => { add("social", 15); add("energy", -10); note("📖", "친구들과 스터디를 했다.", "Studied with friends."); },
    teamProject: e => { add("social", 15); note("👥", `팀 프로젝트 발표를 마쳤다(${e?.grade || "?"}).`, `Presented the team project (${e?.grade || "?"}).`); },
    roomVisit: () => { add("social", 20); add("fun", 10); note("🛏️", "친구가 내 방에 놀러 왔다.", "A friend came over to my room."); },
    escapeDone: e => { add("fun", 20); add("energy", -8); note("🗝️", e?.out ? "방탈출 미궁을 빠져나왔다." : "방탈출 미궁에서 손전등이 꺼졌다.", e?.out ? "Escaped the maze." : "My flashlight died in the maze."); },
    hometownVisit: e => { if (!e?.done) return; add("fun", 25); add("social", 30); add("energy", -15); note("🚆", "고향 친구를 배웅했다. 오늘 하루가 짧았다.", "Saw my hometown friend off. The day flew by."); },
    trainTrip: () => { add("fun", 35); add("energy", -20); note("🚆", "기차 타고 다른 도시에 다녀왔다. 엽서가 한 장 늘었다.", "Took a train to another city. One more postcard."); },
    mt: () => { add("fun", 40); add("social", 50); add("energy", -25); note("🏕️", "친구들과 MT를 다녀왔다. 목은 쉬었는데 마음은 꽉 찼다.", "Back from MT with friends. Voice gone, heart full."); },
    sportsDay: e => { add("fun", 25); add("social", 15); add("energy", -30); add("clean", -20); note("🏅", e?.win ? "학과 리그에서 이겼다! 목이 다 쉬었다." : "학과 리그에서 졌다. 다리는 후들거려도 재밌었다.", e?.win ? "Won the department league match! Voice is gone." : "Lost the league match. Legs shaking, but fun."); },
    volunteer: e => { add("fun", 10); add("social", 20); add("energy", -20); add("hunger", -10); note("🤲", "봉사를 다녀왔다. 몸은 고단한데 마음이 따뜻하다.", "Back from volunteering. Tired body, warm heart."); },
    baseball: e => { add("fun", 30); add("social", 10); add("energy", -10); note("⚾", e?.win ? "야구장에서 홈팀이 이겼다!" : "야구장에 다녀왔다. 졌지만 재밌었다.", e?.win ? "The home team won at the ballpark!" : "Went to a ball game. Lost, but fun."); },
    urpShift: () => { add("energy", -10); add("fun", 4); },
    sundayFC: e => { add("energy", -20); add("clean", -15); add("social", 10); note("⚽", e?.win ? "새벽 조기축구 승부차기에서 이겼다. 아저씨들이 해장국을 샀다." : "새벽 조기축구에서 졌다. 그래도 해장국은 맛있었다.", e?.win ? "Won the dawn football shootout. The uncles bought soup." : "Lost at dawn football. The soup was still good."); },
    kimjang: () => { add("energy", -15); add("clean", -10); add("hunger", 20); note("🥬", "시장에서 김치를 담갔다. 손에서 고춧가루 냄새가 난다.", "Made kimchi at the market. My hands smell of chili."); },
    brush: () => add("energy", -4),
    uamTour: () => add("energy", -5),
    familyShop: () => { note("🏪", "친구네 가게 일을 도왔다.", "Helped at a friend's family shop."); },
    underMall: () => { note("🧭", "지하상가에서 길을 안내했다.", "Guided someone through the underground mall."); },
    storytimeDone: () => { note("🧸", "작은도서관에서 그림책을 읽어 줬다.", "Read a picture book at the little library."); },
    studioDone: () => { note("🏺", "가양 공방 전시회를 열었다.", "Held the Gayang studio show."); },
    bookshopDone: () => { note("📚", "헌책방 낭독의 밤을 열었다.", "Held a reading night at the used bookshop."); },
    parentsVisit: () => { add("hunger", 60); add("energy", -15); note("👨‍👩‍👧", "부모님이 대전에 다녀가셨다. 냉장고가 반찬으로 찼다.", "My parents visited Daejeon. The fridge is full of side dishes."); },
    tashuRide: () => { add("energy", -6); add("fun", 6); add("clean", -3); },
    catPet: () => add("fun", 4),
    specialTalk: () => add("social", 6),
    bondGift: () => add("social", 6),
    hangout: e => { add("social", 35); add("fun", 25); note("📅", "약속 장소에서 친구를 만났다.", "Met a friend as planned."); },
    townfolk: e => { add("social", 10); if (e?.step === "done") note("🏘️", "동네 이웃의 부탁을 들어줬다.", "Helped a neighbor in town."); },
    fishCatch: () => { add("fun", 10); add("clean", -3); },
    busk: () => { add("fun", 15); add("energy", -5); },
    sitcomEnd: () => add("fun", 8),
    labGame: () => { add("fun", 8); add("energy", -6); },
    lecture: () => { add("energy", -5); add("fun", -2); },
    gig: () => { add("energy", -12); add("clean", -5); note("💼", "알바를 했다. 다리가 묵직하다.", "Worked a shift. Legs feel heavy."); },
    rivalDuel: e => { add("fun", 15); add("energy", -8); add("social", 6); note("😼", e?.win ? "한결에게 이겼다!" : "한결에게 졌다. 다음엔 꼭.", e?.win ? "Beat Hangyeol!" : "Lost to Hangyeol. Next time."); },
    busScene: () => add("fun", 5),
    busRide: e => { if (e?.first) note("🚌", "처음 가 보는 동네에 내렸다.", "Got off in a new neighborhood."); },
    outingDone: () => { add("fun", 20); note("🗺️", "나들이 이야기를 하나 끝냈다.", "Finished an outing story."); },
    bikeRide: e => { add("fun", 10); add("energy", -Math.min(15, (e?.m || 0) / 200)); },
    stargaze: () => { add("fun", 15); note("🌌", "노천극장에서 별을 봤다.", "Stargazed at the open-air theater."); },
    birthdayWish: () => { add("social", 15); note("🎂", "친구 생일을 챙겼다.", "Celebrated a friend's birthday."); },
    levelup: () => note("⭐", "레벨이 올랐다.", "Leveled up.")
  };

  K.onBuilt(() => {
    const mins = () => K.clock?.minutes ?? Date.now() / 10000;
    for (const [ev, f] of Object.entries(FX)) K.on(ev, e => { try { f(e); } catch (x) {} draw(); save(); });
    function mood() {
      const v = Object.values(S.n), avg = v.reduce((a, b) => a + b, 0) / v.length, lo = Math.min(...v), m = avg * .6 + lo * .4;
      return m >= 75 ? 4 : m >= 55 ? 3 : m >= 38 ? 2 : m >= 20 ? 1 : 0;
    }
    const MOOD = [["😫", ["지침", "Exhausted"]], ["😟", ["별로", "Low"]], ["😐", ["보통", "Okay"]], ["🙂", ["좋음", "Good"]], ["😄", ["최고", "Great"]]];
    const factor = () => [0.9, 1, 1, 1, 1.1][mood()];
    if (K.rpg?.addXP && !K.rpg.addXP.__life) {
      const base = K.rpg.addXP.bind(K.rpg);
      const wrapped = (n, ...a) => base(n > 0 ? Math.max(1, Math.round(n * factor())) : n, ...a);
      wrapped.__life = true; K.rpg.addXP = wrapped;
    }
    // 게임 시각으로 줄어듦 (게임 1시간마다 NEEDS의 값만큼, 자는 중엔 sleep이 처리)
    let acc = 0, lastMood = null, warned = {};
    if (S.t == null) S.t = mins();
    K.onFrame(() => {
      const nowR = performance.now(); if (nowR - acc < 1500) return; acc = nowR;
      const now = mins(), gone = Math.max(0, Math.min(180, now - S.t)); S.t = now; // 시계를 크게 건너뛰어도(시각 맞추기 등) 3시간어치만 줄어 바로 지치지 않게
      if (gone > 0) for (const [k, , , r] of NEEDS) S.n[k] = cl(S.n[k] - r * gone / 60);
      const p = K.player?.pos;
      if (p && last) { const d = Math.hypot(p.x - last[0], p.z - last[1]); if (d < 40) { walk += d; if (walk > 300) { walk -= 300; add("energy", -1); } } }
      last = p ? [p.x, p.z] : null;
      for (const [k, ic, n] of NEEDS) {
        if (S.n[k] < 15 && !warned[k]) { warned[k] = 1; K.toast?.(`${ic} ` + L(`${n[0]}${(c => c >= 0 && c < 11172 && c % 28 ? "이" : "가")(n[0].charCodeAt(n[0].length - 1) - 0xAC00)} 바닥이에요. ${TIP[k][0]}`, `${n[1]} is very low. ${TIP[k][1]}`)); }
        if (S.n[k] > 40) warned[k] = 0;
      }
      const m = mood(); if (m !== lastMood) { if (lastMood != null) K.emit("moodChange", { mood: m }); lastMood = m; }
      draw(); if (dirty || gone > 0) { save(); dirty = false; }
    });
    let last = null, walk = 0;
    const TIP = {
      hunger: ["편의점이나 식당에서 먹어요.", "Eat at a store or restaurant."], energy: ["기숙사에서 자거나 커피를 마셔요.", "Sleep at a dorm or grab coffee."],
      fun: ["낚시, 버스킹, 놀거리를 해 봐요.", "Try fishing, busking or games."], social: ["사람들과 이야기하거나 밥 약속을 잡아요.", "Talk to people or share a meal."],
      clean: ["빨래방에 가거나 기숙사에서 씻어요.", "Use a laundromat or wash up at a dorm."]
    };
    // 잠자기: 기숙사 벽 3m 안
    const dorm = () => { const p = K.player?.pos; if (!p) return null; return (K.buildingsNear?.(p.x, p.z, 40) || []).find(B => B.b?.k === "dorm" && K.distToBuilding(B, p.x, p.z) < 3) || null; };
    function sleep() {
      const h = K.clock?.hour ?? 12, night = h >= 21 || h < 6;
      const hours = night ? ((7 - h + 24) % 24 || 24) : 1;
      K.clock?.advance?.(hours * 60); S.t = mins();
      add("energy", night ? 100 : 25); add("clean", night ? 40 : 5); add("hunger", -hours * 2);
      note("🛏️", night ? "기숙사에서 푹 잤다." : "잠깐 낮잠을 잤다.", night ? "Slept soundly at the dorm." : "Took a short nap.");
      save(); draw(); K.emit("sleep", { hours });
      K.toast?.("🛏️ " + (night ? L(`${hours}시간 푹 잤어요. 에너지 가득.`, `Slept ${hours} hours. Fully rested.`) : L("한 시간 낮잠을 잤어요. 에너지 +25", "A one-hour nap. Energy +25")), true);
      return hours;
    }
    (K.interactors = K.interactors || []).push({
      priority: 0.3,
      prompt: () => (dorm() && !document.querySelector("dialog[open]") && (S.n.energy < 70 || (K.clock?.hour ?? 12) >= 21 || (K.clock?.hour ?? 12) < 6) ? "🛏️ " + L("기숙사에서 자기", "Sleep at the dorm") : null),
      interact: () => { if (!dorm()) return false; sleep(); return true; }
    });

    // HUD 기분 줄
    const stat = document.getElementById("stat");
    const row = document.createElement("button"); row.type = "button"; row.id = "life-row";
    row.setAttribute("aria-label", L("나의 생활", "My life"));
    const css = document.createElement("style");
    css.textContent = "#life-row{display:flex;align-items:center;gap:5px;margin-top:5px;padding:2px 6px;border:0;border-radius:8px;background:#ffffff14;color:inherit;font:inherit;font-size:12px;cursor:pointer;width:100%}#life-row b{font-size:15px}#life-row i{display:inline-block;width:14px;height:6px;border-radius:3px;background:#ffffff26;overflow:hidden;position:relative}#life-row i s{position:absolute;left:0;top:0;bottom:0;background:#7bd389}#life-row i s.low{background:#e86b5e}#life-row i s.mid{background:#e8c25e}#life .need{display:flex;align-items:center;gap:8px;margin:5px 0}#life .need progress{flex:1}#life .sub{color:#9fb3c8;font-size:13px}#life ul{list-style:none;padding:0;margin:6px 0;max-height:220px;overflow:auto}#life li{font-size:14px;padding:3px 0;border-bottom:1px solid #ffffff14}";
    document.head.append(css);
    function draw() {
      if (!row.isConnected && stat) stat.append(row);
      const m = MOOD[mood()];
      row.replaceChildren(Object.assign(document.createElement("b"), { textContent: m[0] }), document.createTextNode(L(m[1][0], m[1][1])));
      for (const [k, ic] of NEEDS) { const i = document.createElement("i"), s = document.createElement("s"); i.title = ic; s.style.width = S.n[k] + "%"; s.className = S.n[k] < 25 ? "low" : S.n[k] < 50 ? "mid" : ""; i.append(s); row.append(i); }
    }
    row.onclick = () => open();
    let dialog = null;
    const el = (tg, c, x) => { const n = document.createElement(tg); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "life"; dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const m = MOOD[mood()], parts = [el("h2", null, `${m[0]} ` + L("나의 생활", "My Life")), el("p", "sub", L(`기분 ${m[1][0]}. XP ${Math.round((factor() - 1) * 100) >= 0 ? "+" : ""}${Math.round((factor() - 1) * 100)}%`, `Mood: ${m[1][1]}. XP ${Math.round((factor() - 1) * 100) >= 0 ? "+" : ""}${Math.round((factor() - 1) * 100)}%`))];
      for (const [k, ic, n] of NEEDS) {
        const d = el("div", "need"), pr = el("progress"); pr.max = 100; pr.value = Math.round(S.n[k]); pr.dataset.need = k;
        d.append(el("span", null, `${ic} ${L(n[0], n[1])}`), pr, el("small", null, Math.round(S.n[k]) + ""));
        parts.push(d);
        if (S.n[k] < 40) parts.push(el("p", "sub", "↳ " + L(TIP[k][0], TIP[k][1])));
      }
      parts.push(el("h3", null, "📔 " + L("일기", "Diary")));
      const ul = el("ul"), list = S.diary.slice().reverse();
      if (!list.length) ul.append(el("li", null, L("아직 적힌 날이 없어요.", "Nothing written yet.")));
      for (const [d, ic, ko, en] of list.slice(0, 30)) ul.append(el("li", null, `${L(`${d + 1}일째`, `Day ${d + 1}`)} ${ic} ${L(ko, en)}`));
      parts.push(ul);
      const r = el("div", "row"), c = el("button", null, L("닫기", "Close")); c.type = "button"; c.onclick = () => dialog.close(); r.append(c); parts.push(r);
      dialog.replaceChildren(...parts); if (!dialog.open) dialog.showModal();
    }
    draw();
    K.life = { open, need: k => S.n[k], add: (k, v) => { add(k, v); draw(); save(); }, mood, factor, sleep, note, get state() { return S; } };
  });
})();
