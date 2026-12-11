/* campus-quirks.js: 딴짓 도감. 관악 RPG의 quirks.js를 KRPG API로 줄여 다시 만든 것.
   게임이 플레이어의 '공부 말고 한 일'을 눈치채고 한마디 한다. 과제가 아니라 놀다 보면 걸리는 숨은 기록이다.
   - 1초에 한 번 위치, 탑승, 실내, 시각만 읽고, 나머지는 다른 모듈의 이벤트(visit, pedTalk, fishMiss, askWay, photoContest, legend, lostReturn)로 센다.
   - 처음 걸리면 알림 한 줄과 20 XP. 도감(🙃)은 찾은 것만 보여 주고 나머지는 개수만.
   새 메시, 그리기 호출 없음. 저장 localStorage "kaist.quirks.v1" {got:{id:1}}
   API: KRPG.quirks = {open, hit(id), list(), state}  끄기: ?quirks=0 */
(function () {
  "use strict";
  if (/[?&]quirks=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), P = a => L(a[0], a[1]);
  const KEY = "kaist.quirks.v1", XP = 20;
  const Q = [
    { id: "afk", ic: "🗿", n: ["NPC 의혹", "Suspected NPC"], s: ["지나가던 학생: \"저분 NPC인가 봐.\"", "A passing student: \"I think that one's an NPC.\""] },
    { id: "quickride", ic: "🚗", n: ["하지만 빨랐죠", "But It Was Fast"], s: ["타자마자 내렸다. 운전 경력 4초.", "In and out. Four seconds of driving experience."] },
    { id: "dawn", ic: "🌌", n: ["새벽 네 시의 캠퍼스", "Campus at 4 a.m."], s: ["넙죽이도 자는 시간에 밖을 걷고 있다.", "Out walking at an hour even Neopjuki sleeps."] },
    { id: "marathon", ic: "🏃", n: ["캠퍼스 둘레길 완주 각", "Campus Loop Material"], s: ["오늘 2km를 걸었다. 다리가 학점보다 정직하다.", "2 km walked today. Your legs are more honest than your GPA."] },
    { id: "speedtour", ic: "⏱️", n: ["견학 스피드런", "Campus Tour Speedrun"], s: ["3분 안에 건물 넷을 살폈다. 안내 책자보다 빠르다.", "Four buildings in three minutes. Faster than the brochure."] },
    { id: "pondmiss", ic: "🐟", n: ["물고기들이 기억한다", "The Fish Remember You"], s: ["세 번 연속 놓쳤다. 연못에 소문이 퍼졌다.", "Three misses in a row. Word has spread in the pond."] },
    { id: "chatty", ic: "🗣️", n: ["말 걸기 장인", "Small Talk Artisan"], s: ["2분 동안 다섯 명과 이야기했다. 사람들이 길을 돌아가기 시작했다.", "Five chats in two minutes. People are starting to take the long way round."] },
    { id: "lib3am", ic: "📚", n: ["새벽 세 시 출석 도장", "3 a.m. Attendance Stamp"], s: ["새벽 학술문화관. 경비 아저씨가 고개를 끄덕였다. 단골 인정.", "The library before dawn. The guard nods. Regular status confirmed."] },
    { id: "indoor", ic: "🛋️", n: ["실내파 인증", "Certified Indoorsy"], s: ["건물 안에 5분째. 바깥 날씨는 소문으로만 안다.", "Five minutes indoors. You know the weather only by rumor."] },
    { id: "wrongway", ic: "🧭", n: ["자신감 있는 길 안내", "Confident Directions"], s: ["두 번이나 엉뚱한 방향을 알려 줬다. 그래도 목소리는 확신에 찼다.", "Wrong directions twice. Delivered with total confidence, though."] },
    { id: "zeroshot", ic: "🖼️", n: ["예술은 이해받지 못한다", "Art Is Never Understood"], s: ["사진 공모전 0점. 심사위원은 아직 너를 모른다.", "Zero points at the photo contest. The judges just don't get you yet."] },
    { id: "bothends", ic: "📖", n: ["결말 수집가", "Ending Collector"], s: ["괴담의 두 결말을 다 봤다. 유령도 너를 알아본다.", "Saw both endings of a legend. Even the ghosts recognize you."] },
    { id: "lostthree", ic: "🧺", n: ["걸어 다니는 분실물 센터", "Walking Lost and Found"], s: ["하루에 분실물 셋을 다 돌려줬다. 캠퍼스가 조금 덜 허둥댄다.", "All three lost items returned in one day. Campus is a little less frazzled."] },
    { id: "silentbusk", ic: "🔇", n: ["무음 공연", "The Silent Set"], s: ["버스킹에서 음을 하나도 못 맞혔다. 관객은 그걸 현대 음악이라 불렀다.", "Busked without hitting a single note. The crowd called it avant-garde."] },
    { id: "allskip", ic: "⏭️", n: ["모르는 건 넘긴다", "Skip What You Don't Know"], s: ["초성 퀴즈를 하나도 못 맞히고 끝냈다. 캠퍼스 건물 이름은 원래 어렵다.", "Finished a name quiz with zero right. Campus building names are hard, honestly."] },
    { id: "quitter", ic: "🔁", n: ["코스 쇼핑", "Course Shopping"], s: ["스탬프 랠리 코스를 세 번 바꿨다. 수강 정정 기간의 감각이 살아 있다.", "Switched stamp rally courses three times. Your add/drop instincts are strong."] },
    { id: "guess3", ic: "🎲", n: ["찍기의 세계", "The Art of Guessing"], s: ["강의 확인 문제를 연달아 세 번 틀렸다. 그래도 출석은 했다.", "Missed three lecture questions in a row. But hey, you showed up."] },
    { id: "spin", ic: "🌀", n: ["제자리 돌기", "Spinning in Place"], s: ["제자리에서 빙글빙글. 연구 주제가 안 정해졌을 때 다들 그런다.", "Spinning on the spot. Everyone does it before picking a research topic."] }
  ];
  let S = { got: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.got && typeof s.got === "object") S = { got: s.got }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  K.onBuilt(function () {
    let dialog = null;
    function hit(id) {
      const q = Q.find(x => x.id === id); if (!q || S.got[id]) return false;
      S.got[id] = 1; save();
      K.rpg?.addXP?.(XP, L("딴짓 도감", "Quirk log"));
      K.toast?.("🙃 " + L("딴짓 도감: ", "Quirk: ") + q.ic + " " + P(q.n) + "\n" + P(q.s));
      K.emit("quirk", { id });
      if (dialog?.open) open();
      return true;
    }
    // 1초마다 읽기
    let acc = 0, still = 0, last = null, walked = 0, rideT = -1, wasRide = false, inT = 0, yawPrev = null, spinAcc = 0, spinT = 0;
    K.onFrame(dt => {
      dt = dt || .016; acc += dt;
      const P0 = K.player; if (!P0?.pos) return;
      // 제자리 돌기: 카메라 방향이 4초 안에 두 바퀴 넘게 돌고 거의 움직이지 않았을 때
      const y = P0.cam?.yaw; if (Number.isFinite(y)) { if (yawPrev != null) { let d = y - yawPrev; d = Math.atan2(Math.sin(d), Math.cos(d)); spinAcc += Math.abs(d); } yawPrev = y; }
      if (acc < 1) return; acc = 0;
      const p = P0.pos, ride = !!K.vehicles?.active, h = K.clock?.hour ?? new Date().getHours();
      const moved = last ? Math.hypot(p.x - last.x, p.z - last.z) : 0; last = { x: p.x, z: p.z };
      spinT += 1; if (spinT >= 4) { if (spinAcc > Math.PI * 4 && moved < 1) hit("spin"); spinAcc = 0; spinT = 0; }
      if (!ride && moved < 8) walked += moved;
      if (walked >= 2000) hit("marathon");
      still = moved < .05 && !ride && !document.querySelector("dialog[open]") ? still + 1 : 0;
      if (still >= 45) hit("afk");
      if (ride && !wasRide) rideT = 0; else if (ride) rideT++;
      if (!ride && wasRide && rideT >= 0 && rideT <= 4) hit("quickride");
      wasRide = ride;
      const indoor = !!K.interiors?.roomAt?.(p.x, p.z);
      if (!indoor && !ride && h >= 4 && h < 5) hit("dawn");
      inT = indoor ? inT + 1 : 0; if (inT >= 300) hit("indoor");
    });
    // 이벤트로 세는 것
    const recentVisits = [], recentTalks = [];
    K.on("visit", e => {
      const now = performance.now(), code = e?.B?.b?.d;
      if (code) { recentVisits.push([now, code]); while (recentVisits.length && now - recentVisits[0][0] > 180000) recentVisits.shift(); if (new Set(recentVisits.map(v => v[1])).size >= 4) hit("speedtour"); }
      const h = K.clock?.hour ?? 12; if (code === "E9" && h >= 2 && h < 4) hit("lib3am");
    });
    K.on("pedTalk", () => { const now = performance.now(); recentTalks.push(now); while (recentTalks.length && now - recentTalks[0] > 120000) recentTalks.shift(); if (recentTalks.length >= 5) hit("chatty"); });
    let missRow = 0; K.on("fishMiss", () => { if (++missRow >= 3) hit("pondmiss"); }); K.on("fishCatch", () => { missRow = 0; });
    let wrong = 0; K.on("askWay", e => { if (!e?.ok && ++wrong >= 2) hit("wrongway"); });
    K.on("photoContest", e => { if (e && e.score === 0) hit("zeroshot"); });
    K.on("legend", e => { const seen = K.legends?.state?.seen?.[e?.id]; if (seen && seen.length >= 2) hit("bothends"); });
    K.on("busk", e => { if (e && e.hits === 0) hit("silentbusk"); });
    K.on("chosung", e => { if (e && e.right === 0) hit("allskip"); });
    let rallyStarts = 0; K.on("rallyStart", () => { if (++rallyStarts >= 3) hit("quitter"); });
    let lecWrong = 0; K.on("lecture", e => { if (e?.ok) lecWrong = 0; else if (++lecWrong >= 3) hit("guess3"); });
    K.on("lostReturn", () => { const s = K.lostfound?.state; if (s && Object.keys(s.back).length >= 3) hit("lostthree"); });

    // 화면
    const el = (tg, c, x) => { const e = document.createElement(tg); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const css = document.createElement("style");
    css.textContent = "#quirks .sub{color:#9fb3c8;font-size:13px;margin:4px 0}#quirks ul{list-style:none;padding:0;margin:8px 0;max-height:60vh;overflow:auto;outline:none}#quirks li{padding:8px 10px;margin:0 0 6px;border-radius:10px;background:#1d2a3e;font-size:14px;line-height:1.5}#quirks li b{display:block}";
    document.head.append(css);
    function open() {
      if (!dialog) { dialog = el("dialog", "album"); dialog.id = "quirks"; dialog.setAttribute("aria-labelledby", "quirks-title"); dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); document.body.append(dialog); }
      const got = Q.filter(q => S.got[q.id]);
      const h = el("h2", null, "🙃 " + L("딴짓 도감", "Quirk log")); h.id = "quirks-title";
      const ul = el("ul");
      for (const q of got) { const li = el("li"); li.append(el("b", null, q.ic + " " + P(q.n)), document.createTextNode(P(q.s))); ul.append(li); }
      if (!got.length) ul.append(el("li", null, L("아직 아무것도 걸리지 않았어요. 평소처럼 놀아 보세요.", "Nothing caught yet. Just play as you normally would.")));
      const row = el("div", "row"), b = el("button", null, L("닫기", "Close")); b.type = "button"; b.onclick = () => dialog.close(); row.append(b);
      dialog.replaceChildren(h, el("p", "sub", L(`찾은 딴짓 ${got.length}/${Q.length}. 나머지는 직접 해 봐야 알아요.`, `Quirks found ${got.length}/${Q.length}. The rest you'll have to stumble into.`)), ul, row);
      if (!dialog.open) dialog.showModal();
    }
    if (K.addButton) K.addButton("quirks", "🙃", L("딴짓 도감", "Quirk log"), open);
    try { K.dock?.assign?.("quirks", "me"); } catch (e) {}
    K.quirks = { open, hit, list: () => Q.map(q => ({ id: q.id, got: !!S.got[q.id] })), get state() { return S; } };
  });
})();
