/* campus-prop-actions.js: 캠퍼스 소품에 E(휴대폰 행동 단추)로 하는 일.
   - 자판기(campus-cafe-terraces.js): 음료를 뽑아 체력 25 회복. 같은 자판기는 40초에 한 번.
     하루 첫 음료는 경험치 5.
   - 방향 안내 기둥(campus-signposts.js): 처음에는 미방문 건물을 안내하고, 다시 사용하면 다음 화살표의 건물로 지도 안내(⚑)를 전환.
   - 분리수거함(campus-street-furniture.js): 하루에 한 곳당 한 번, 분리수거하고 경험치 8.
   - 캠퍼스 안내도(campus-map-boards.js): 큰 지도 창을 연다.
   - 벤치, 파라솔 탁자, 광장 화단 의자: 잠깐 앉아 쉬면 체력 15 회복, 게임 시간 10분이 흐른다. 20초에 한 번.
   KRPG.interactors 고리(ui.js)에 붙는다. 다른 모듈이 쓰도록 K.emit("propAction", {kind}) 를 보낸다.
   저장: localStorage "kaist.propActions.v1" {day, drink, recycled:{자리키:1}} */
window.KRPG.onBuilt(K => {
  "use strict";
  const L = (ko, en) => I18N.L(ko, en);
  const KEY = "kaist.propActions.v1";
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  let S = { day: today(), drink: 0, recycled: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && typeof s === "object" && s.recycled && typeof s.recycled === "object") S = s; } catch (e) {}
  const fresh = () => { if (S.day !== today()) S = { day: today(), drink: 0, recycled: {} }; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  const MACHINE_KEY = "kaist.vendingUntil.v1.", REFILL_MS = 40000;
  const cool = new Map();
  const machineKey = m => MACHINE_KEY + Math.round(m.x * 10) + ":" + Math.round(m.z * 10);
  function secondsToRefill(key, now) {
    if (!cool.has(key)) {
      let until = 0;
      try { until = Number(localStorage.getItem(key)) || 0; } catch (e) {}
      cool.set(key, until);
    }
    const remaining = cool.get(key) - now;
    return remaining > 0 && remaining <= REFILL_MS ? Math.ceil(remaining / 1000) : 0;
  }
  const refillLabel = seconds => L("자판기: 다음 음료까지 " + seconds + "초", "Vending machine: next drink in " + seconds + "s");
  // Another open game tab may have just dispensed at this same location.
  addEventListener("storage", e => {
    if (e.key === null) cool.clear();
    else if (e.key.startsWith(MACHINE_KEY)) cool.delete(e.key);
  });
  let ready = false, machines = [], posts = [], bins = [], seats = [], restUntil = 0;
  function restWait(now) {
    const seconds = Math.ceil((restUntil - now) / 1000);
    return seconds > 0 ? L(`다시 쉬기까지 ${seconds}초`, `Rest again in ${seconds}s`) : "";
  }
  function collect() {
    ready = true;
    machines = (K.cafeTerraces && K.cafeTerraces.list.machines) || [];
    seats = ((K.streetFurniture && K.streetFurniture.list.benches) || []).concat((K.cafeTerraces && K.cafeTerraces.list.tables) || [], (K.plazaPlanters && K.plazaPlanters.seats) || []);
    // 분리수거함은 네 통이 한 줄이라 0.9m 안에 이웃이 있는 1.15배 통을 한 자리로 묶는다.
    const rec = ((K.streetFurniture && K.streetFurniture.list.bins) || []).filter(b => b.scale === 1.15);
    for (const b of rec) {
      const site = bins.find(s => Math.hypot(s.x - b.x, s.z - b.z) < 2.2);
      if (site) { site.n++; site.x += (b.x - site.x) / site.n; site.z += (b.z - site.z) / site.n; }
      else bins.push({ x: b.x, z: b.z, n: 1 });
    }
    for (const s of bins) s.key = Math.round(s.x) + ":" + Math.round(s.z);
    const byCode = new Map(K.buildings.filter(B => B.b.in && B.b.d).map(B => [B.b.d, B]));
    posts = ((K.signposts && K.signposts.posts) || []).map(p => ({ x: p.x, z: p.z, to: p.to.map(d => byCode.get(d)).filter(Boolean) }));
  }
  const P = K.player;
  function nearest(list, r) {
    let best = null, bd = r * r;
    for (const it of list) { const d = (it.x - P.pos.x) ** 2 + (it.z - P.pos.z) ** 2; if (d < bd) { bd = d; best = it; } }
    return best;
  }
  const idle = () => !(K.vehicles && (K.vehicles.active || K.vehicles.transition)) && !(K.combat && K.combat.down) && !document.querySelector("dialog[open]");
  const name = B => ((I18N.lang === "en" && B.b.en) || B.b.n);
  function postTarget(p) {
    const current = p.to.indexOf(K.wayfinding.current()?.building);
    if (current >= 0) return p.to[(current + 1) % p.to.length];
    const seen = K.rpg && K.rpg.state && K.rpg.state.seen || {};
    return p.to.find(B => !seen[K.rpg.key(B)]) || p.to[0];
  }
  function which() {
    if (!ready) collect();
    if (!idle()) return null;
    const m = nearest(machines, 1.6);
    if (m) return { kind: "drink", it: m };
    const b = nearest(bins, 1.8);
    if (b) return { kind: "recycle", it: b };
    const p = nearest(posts, 1.8);
    if (p && p.to.length && K.wayfinding) return { kind: "guide", it: p };
    const seat = nearest(seats, 1.7);
    if (seat) return { kind: "rest", it: seat };
    const board = K.mapBoards && K.gwanakUI && K.gwanakUI.openMap && nearest(K.mapBoards.sites, 2);
    if (board) return { kind: "map", it: board };
    return null;
  }
  K.interactors = K.interactors || [];
  K.interactors.push({
    prompt() {
      const w = which();
      if (!w) return null;
      if (w.kind === "drink") {
        const seconds = secondsToRefill(machineKey(w.it), Date.now());
        return seconds ? refillLabel(seconds) : L("자판기에서 음료 뽑기", "Buy a drink");
      }
      if (w.kind === "recycle") { fresh(); return S.recycled[w.it.key] ? L("분리수거함 (오늘 정리함)", "Recycling bins (sorted today)") : L("분리수거하기", "Sort the recycling"); }
      if (w.kind === "map") return L("캠퍼스 안내도 보기", "Read the campus map");
      if (w.kind === "rest") return restWait(Date.now()) || L("잠깐 앉아 쉬기", "Sit and rest a while");
      return L("길 안내: ", "Guide to ") + name(postTarget(w.it));
    },
    interact() {
      const w = which();
      if (!w) return false;
      fresh();
      if (w.kind === "drink") {
        const key = machineKey(w.it), now = Date.now(), seconds = secondsToRefill(key, now);
        if (seconds) { K.toast(refillLabel(seconds)); return true; }
        const until = now + REFILL_MS;
        cool.set(key, until);
        try { localStorage.setItem(key, String(until)); } catch (e) {}
        const DRINKS = [["캔커피", "canned coffee"], ["이온 음료", "sports drink"], ["식혜", "sikhye"], ["보리차", "barley tea"], ["탄산수", "sparkling water"]];
        const d = DRINKS[Math.floor(Math.random() * DRINKS.length)];
        if (K.combat?.hp > 0) K.combat.applyHealth(Math.min(K.combat.maxHp, K.combat.hp + 25));
        let msg = L(`덜컹! ${d[0]} 한 캔. 기운이 조금 난다.`, `Clunk! A can of ${d[1]}. You feel a little better.`);
        if (!S.drink) { S.drink = 1; K.rpg.addXP(5, L("오늘 첫 음료", "First drink today")); msg += L("  +5 XP", "  +5 XP"); }
        K.toast(msg); save(); K.emit("propAction", { kind: "drink" });
        return true;
      }
      if (w.kind === "recycle") {
        if (S.recycled[w.it.key]) { K.toast(L("여기는 오늘 이미 깔끔해요.", "These bins are already sorted today.")); return true; }
        S.recycled[w.it.key] = 1; save();
        K.rpg.addXP(8, L("분리수거", "Recycling"));
        K.toast(L("종이, 캔, 플라스틱을 제자리에. 캠퍼스가 조금 깨끗해졌다.  +8 XP", "Paper, cans and plastic sorted. The campus is a little cleaner.  +8 XP"));
        K.emit("propAction", { kind: "recycle" });
        return true;
      }
      if (w.kind === "rest") {
        const now = Date.now();
        const wait = restWait(now);
        if (wait) { K.toast(wait); return true; }
        restUntil = now + 20000;
        const c = K.combat, before = c && c.hp;
        if (c && c.hp > 0) c.applyHealth(Math.min(c.maxHp, c.hp + 15));
        const timedRest = K.clock && K.clock.speed > 0;
        if (timedRest) K.clock.advance(10);
        const healed = c && c.hp > before ? L("  체력 +", "  HP +") + Math.round(c.hp - before) : "";
        const LINES = [["바람이 시원하다.", "A cool breeze."], ["지나가는 거위를 구경했다.", "You watch a goose wander by."], ["하늘이 꽤 맑다.", "The sky is pretty clear."], ["다리가 조금 풀렸다.", "Your legs feel a little better."]];
        const l = LINES[Math.floor(Math.random() * LINES.length)];
        const action = timedRest ? L("잠깐 앉아 10분 쉬었다.", "You sit for ten minutes.") : L("잠깐 앉아 쉬었다.", "You sit for a moment.");
        K.toast(action + " " + L(l[0], l[1]) + healed);
        K.emit("propAction", { kind: "rest" });
        return true;
      }
      if (w.kind === "map") { K.gwanakUI.openMap(); K.emit("propAction", { kind: "map" }); return true; }
      const B = postTarget(w.it), t = K.wayfinding.destination(B, B.c, name(B));
      if (!t) return false;
      if (K.wayfinding.manual && K.wayfinding.manual.building === B) { K.toast(L("이미 그쪽으로 안내 중이에요.", "Already guiding you there.")); return true; }
      K.wayfinding.pin(t);
      const hint = w.it.to.length > 1
        ? L("다시 사용하면 다음 화살표를 안내해요.", "Use the signpost again for the next arrow.")
        : L("미니맵을 보세요.", "Check the minimap.");
      K.toast(L(`⚑ ${name(B)}(${B.b.d}) 쪽으로 길 안내를 켰어요.`, `⚑ Guiding you to ${name(B)} (${B.b.d}).`) + " " + hint);
      K.emit("propAction", { kind: "guide" });
      return true;
    }
  });
});
