/* campus-env-bridge.js: 대학 RPG 공용 엔진(univ-rpg-template)의 환경 모듈이 KAIST 판에서도 돌도록 이어 주는 얇은 고리.
   - KRPG.clock.month: 게임 달력(campus-clock.js의 날짜)의 달 1~12. 실제 날짜가 아니라 게임 속 날짜를 따른다.
   - KRPG.nature.ponds: KRPG.waterBodies 가운데 강과 내(갑천, 유성천처럼 이름이 천으로 끝나는 물줄기)를 뺀 연못들 [{p: 테두리, lv: 물높이}]
   - KRPG.nature.month: 위와 같은 게임 달(물안개 같은 철 모듈이 읽는다)
   - KRPG.inside: 내가 걸어 들어간 실내(campus-interiors.js roomAt)에 있으면 true
   그래픽(조명, 하늘)은 건드리지 않는다. 날씨(KRPG.weather)는 KAIST 판에 없으므로 맑은 날로 본다. */
(function () {
  "use strict";
  const K = window.KRPG;
  const RIVERS = ["갑천", "유성천"];
  K.onBuilt(function () {
    if (K.clock && !("month" in K.clock)) Object.defineProperty(K.clock, "month", { get() { return new Date(2026, 2, 2 + (K.clock.day || 0)).getMonth() + 1; } });
    let ponds = null;
    if (!K.nature) K.nature = {};
    if (!("month" in K.nature)) Object.defineProperty(K.nature, "month", { get() { return K.clock?.month || new Date().getMonth() + 1; } });
    if (!("ponds" in K.nature)) Object.defineProperty(K.nature, "ponds", { get() {
      if (!ponds && Array.isArray(K.waterBodies)) ponds = K.waterBodies.filter(b => b.outer?.length > 2 && !RIVERS.includes(b.name) && !/천$/.test(b.name || "")).map(b => {
        let cx = 0, cz = 0; for (const q of b.outer) { cx += q[0]; cz += q[1]; } cx /= b.outer.length; cz /= b.outer.length;
        return { p: b.outer, lv: b.levelAt(cx, cz), name: b.name };
      });
      return ponds || [];
    } });
    if (!("inside" in K)) Object.defineProperty(K, "inside", { configurable: true, get() { const P = K.player?.pos; return !!(P && K.interiors?.roomAt?.(P.x, P.z)); } });
  });
})();
