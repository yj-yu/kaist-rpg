/* rpg.js: 경험치, 레벨, 칭호, 건물 발견, 탐험 퀘스트, 알쓸신잡.
   저장: localStorage "kaist.rpg.v1" {xp, seen:{건물키:1}, done:{퀘스트id:1}, facts:[번호]}
   API: KRPG.rpg {state, addXP(n, why), visit(B), quests} . 다른 모듈은 KRPG.on("levelup"|"visit"|"quest", fn). */
(function () {
  "use strict";
  const K = window.KRPG, L = (a, b) => I18N.L(a, b);
  const SAVE = "kaist.rpg.v1";
  const record = v => v !== null && typeof v === "object" && !Array.isArray(v);
  const safeXP = v => Number.isFinite(v) && v >= 0 ? Math.min(v, Number.MAX_SAFE_INTEGER) : 0;
  let S = { xp: 0, seen: {}, done: {}, facts: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE) || "{}");
    if (record(saved)) {
      // Recover only invalid fields; keep quest reward ledgers and unknown extension data.
      S = { ...saved, xp: safeXP(saved.xp),
        seen: record(saved.seen) ? saved.seen : {},
        done: record(saved.done) ? saved.done : {},
        facts: Array.isArray(saved.facts) ? saved.facts.filter(n => Number.isSafeInteger(n) && n >= 0) : [] };
    }
  } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} };

  // 레벨 n 까지 필요한 누적 XP: 완만한 곡선(초반은 빨리 오른다)
  const need = n => Math.round(40 * (n - 1) * (n - 1) + 60 * (n - 1));
  const levelOf = xp => {
    xp = safeXP(xp);
    // Find the same level with bounded work even for unusually large saved XP.
    let lo = 1, hi = 2;
    while (need(hi) <= xp) hi *= 2;
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (need(mid) <= xp) lo = mid; else hi = mid;
    }
    return lo;
  };
  const TITLES = [
    [1, "새내기", "Freshman"], [3, "무학과 탐험가", "Undeclared Explorer"], [5, "캠퍼스 지도 장인", "Campus Cartographer"],
    [8, "전공 선택 완료", "Major Declared"], [12, "연구실 인턴", "Lab Intern"], [16, "밤샘 프로", "All-Nighter Pro"],
    [20, "졸업 연구생", "Thesis Student"], [25, "넙죽이의 친구", "Friend of Neopjuki"], [30, "KAIST 전설", "KAIST Legend"]
  ];
  const titleOf = lv => { let t = TITLES[0]; for (const x of TITLES) if (lv >= x[0]) t = x; return L(t[1], t[2]); };

  // Persist the reward ledger and XP together before notifying listeners.
  function awardXP(n, why, beforeNotify) {
    const before = levelOf(S.xp); S.xp += n; save();
    if (beforeNotify) beforeNotify();
    K.emit("xp", { n, why });
    const after = levelOf(S.xp);
    if (after > before) K.emit("levelup", { level: after, title: titleOf(after) });
  }
  const R = K.rpg = {
    state: S, need, levelOf, titleOf,
    level: () => levelOf(S.xp),
    addXP(n, why) { awardXP(n, why); }
  };
  const bkey = B => B.b.d || ("osm" + (B.b.osm || B.i));
  R.key = bkey;

  /* 퀘스트: 건물 데이터에서 바로 만든다(학교가 바뀌어도 그대로 돈다) */
  K.onBuilt(function () {
    const inside = K.buildings.filter(B => B.b.in && (B.b.n || B.b.d));
    // Preserve visits when these existing OSM footprints receive official numbers.
    let migrated = false;
    for (const [osm, code] of [[1257679880, "W13"], [1501660296, "N29"]]) {
      const previous = "osm" + osm;
      if (!inside.some(B => B.b.osm === osm && B.b.d === code) || !Object.hasOwn(S.seen, previous)) continue;
      if (!S.seen[code]) S.seen[code] = S.seen[previous];
      delete S.seen[previous]; migrated = true;
    }
    if (migrated) save();
    const zone = z => inside.filter(B => (B.b.d || "")[0] === z);
    const kind = k => inside.filter(B => B.b.k === k);
    const Q = R.quests = [
      { id: "first", t: L("첫 건물 찾기", "Find your first building"), list: inside, goal: 1, xp: 30 },
      { id: "food", t: L("밥 먹을 곳 두 군데 알아 두기", "Find two places to eat"), list: kind("food"), goal: 2, xp: 60 },
      { id: "lib", t: L("도서관 찾아가기", "Visit a library"), list: kind("library"), goal: 1, xp: 50 },
      { id: "dorm", t: L("기숙사 세 곳 둘러보기", "Tour three dorms"), list: kind("dorm"), goal: 3, xp: 80 },
      { id: "N", t: L("북쪽(N) 구역 건물 5곳", "Five buildings in the North (N) zone"), list: zone("N"), goal: 5, xp: 100 },
      { id: "E", t: L("동쪽(E) 구역 건물 5곳", "Five buildings in the East (E) zone"), list: zone("E"), goal: 5, xp: 100 },
      { id: "W", t: L("서쪽(W) 구역 건물 5곳", "Five buildings in the West (W) zone"), list: zone("W"), goal: 5, xp: 100 },
      { id: "lab", t: L("연구 시설 네 곳 견학", "Tour four research facilities"), list: kind("lab"), goal: 4, xp: 90 },
      { id: "all20", t: L("건물 20곳 발견", "Discover 20 buildings"), list: inside, goal: 20, xp: 200 },
      { id: "all50", t: L("건물 50곳 발견", "Discover 50 buildings"), list: inside, goal: 50, xp: 500 }
    ].filter(q => q.list.length >= q.goal);
    R.progress = q => q.list.filter(B => S.seen[bkey(B)]).length;
    R.current = () => Q.find(q => !S.done[q.id]) || null;
    R.check = () => {
      for (const q of Q) if (!S.done[q.id] && R.progress(q) >= q.goal) { S.done[q.id] = 1; awardXP(q.xp, q.t, () => K.emit("quest", q)); }
    };
    R.total = inside.length;
  });

  /* 건물 방문: 처음이면 XP, 카드에 알쓸신잡 하나 */
  let FACTS = null;
  fetch("content/facts.json").then(r => r.json()).then(j => { FACTS = j; }).catch(e => console.warn("facts", e));
  R.fact = B => {
    if (!FACTS) return null;
    // 아직 못 본 학교 이야기가 있으면 그것부터, 다 봤으면 건물 종류에 맞는 짧은 장면
    const i = FACTS.facts.findIndex((_, k) => !S.facts.includes(k));
    if (i >= 0 && !S.seen[bkey(B)]) { S.facts.push(i); save(); return { gold: true, t: I18N.data(FACTS.facts[i]).t }; }
    const arr = FACTS.kind[B.b.k] || FACTS.kind.other, h = (B.i * 2654435761 >>> 0) % arr.length;
    return { t: I18N.data(arr[h]).t };
  };
  R.visit = B => {
    const k = bkey(B), first = !S.seen[k];
    const fact = R.fact(B);
    if (first) { S.seen[k] = Date.now(); R.addXP(B.b.in ? 20 : 5, L("새 건물 발견", "New building")); }
    K.emit("visit", { B, first, fact });
    // Revisit can finish eligible quests if the previous visit stopped before R.check.
    if (R.check) R.check();
    return { first, fact };
  };
})();
