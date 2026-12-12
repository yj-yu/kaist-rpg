/* campus-goals.js: 🎯 목표판에 역할 이야기, 보물찾기, 특수 인물 부탁의 다음 목적지를 함께 보여 준다.
   gwanak-ui-adapter.js의 K.goalHooks(함수가 {ic,t,m,color,x,z,place} 또는 null을 돌려줌)에 붙는다.
   끄기: ?goals=0 */
(function () {
  "use strict";
  if (/[?&]goals=0\b/.test(location.search)) return;
  const K = window.KRPG, L = (a, b) => I18N.L(a, b);
  K.goalHooks = K.goalHooks || [];
  const placeAt = (x, z) => { let best = null, bd = 1e9; for (const B of K.buildings || []) { const d = (B.c[0] - x) ** 2 + (B.c[1] - z) ** 2; if (d < bd) { bd = d; best = B; } } return best ? [best.b.d, (I18N.lang === "en" && best.b.en) || best.b.n].filter(Boolean).join(" ") : ""; };
  // 역할 이야기 다음 걸음
  K.goalHooks.push(() => {
    const t = K.role?.target?.(); if (!t) return null;
    const step = K.role.step(), place = placeAt(t.x, t.z);
    return { ic: t.ic || "🎭", color: "#7b61ff", t: L("내 역할 이야기 ", "Role story ") + (step + 1) + "/" + (K.role.total?.() || 20), m: place, x: t.x, z: t.z, place };
  });
  // 보물찾기: 암호를 푼 다음 장소만
  K.goalHooks.push(() => {
    const t = K.cluehunt?.target?.(); if (!t) return null;
    const S = K.cluehunt.state, place = placeAt(t.x, t.z);
    return { ic: "🗺️", color: "#d9a400", t: L("보물찾기 단서 ", "Treasure clue ") + ((S.step | 0) + 1) + "/5", m: place, x: t.x, z: t.z, place };
  });
  // 특수 인물 부탁(하나만)
  K.goalHooks.push(() => {
    const r = K.specials?.requests?.()[0]; if (!r) return null;
    return { ic: r.emoji, color: "#e0607e", t: r.name + L("의 부탁 ", "'s request ") + r.step + "/" + r.total, m: r.label, building: r.building, x: r.x, z: r.z, place: r.label };
  });
  // 이번 주 작은 부탁(하나만)
  K.goalHooks.push(() => {
    const f = K.specials?.favors?.()[0]; if (!f) return null;
    const what = { visit: f.label, fish: L("연못에서 하나 낚기", "Catch one at a pond"), legend: L("괴담 하나 살피기", "Check one legend"), photo: L("사진 공모전 40점 넘기기", "Photo contest 40+") }[f.kind];
    return { ic: f.emoji, color: "#c98bdb", t: f.name + L("의 작은 부탁", "'s favor"), m: what, building: f.building, x: f.x, z: f.z, place: f.label, go: f.x == null ? () => K.dock?.open?.("play") : null };
  });
  const refresh = () => { try { K.refreshGoals?.(); } catch (e) { console.error(e); } };
  K.onBuilt(() => {
    for (const ev of ["visit", "roleStory", "roleChange", "roleStoryDone", "specialQuest", "specialTalk", "cluehunt", "cluehuntDone"]) K.on(ev, () => setTimeout(refresh, 0));
    setTimeout(refresh, 0);
  });
})();
