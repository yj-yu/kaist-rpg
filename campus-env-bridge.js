/* campus-env-bridge.js: 대학 RPG 공용 엔진(univ-rpg-template)의 환경 모듈이 KAIST 판에서도 돌도록 이어 주는 얇은 고리.
   - KRPG.clock.month: 게임 달력(campus-clock.js의 날짜)의 달 1~12. 실제 날짜가 아니라 게임 속 날짜를 따른다.
   - KRPG.nature.ponds: KRPG.waterBodies 가운데 강과 내(갑천, 유성천처럼 이름이 천으로 끝나는 물줄기)를 뺀 연못들 [{p: 테두리, lv: 물높이}]
   - KRPG.nature.month: 위와 같은 게임 달(물안개 같은 철 모듈이 읽는다)
   - KRPG.trees.list: KRPG.trees.points를 {x, z, s, sp} 꼴로(청설모 등)
   - KRPG.nature.inPond(x, z): 연못 안이면 물 높이, 아니면 null
   - KRPG.nature.landAt(x, z): 0 빈 땅, 1 잔디, 2 숲, 3 막힘(건물, 물)
   - KRPG.wind {strength, dx, dz}: 게임 날짜와 시각으로 천천히 바뀌는 바람(실제 날씨 아님)
   - KRPG.inside: 내가 걸어 들어간 실내(campus-interiors.js roomAt)에 있으면 true
   그래픽(조명, 하늘)은 건드리지 않는다. 날씨(KRPG.weather)는 KAIST 판에 없으므로 맑은 날로 본다. */
(function () {
  "use strict";
  const K = window.KRPG;
  const RIVERS = ["갑천", "유성천"];
  K.onBuilt(function () {
    if (K.clock && !("month" in K.clock)) Object.defineProperty(K.clock, "month", { get() { return K.clock.calendar ? K.clock.calendar.month : new Date().getMonth() + 1; } }); // campus-clock.js가 이미 month를 주면 건너뜀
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
    // 나무 목록(청설모 등): KRPG.trees.points [x, z, 크기, r]를 공용 엔진 꼴 {x, z, s, sp}로
    if (K.trees && !K.trees.list && Array.isArray(K.trees.points)) K.trees.list = K.trees.points.map(([x, z, s, r]) => ({ x, z, s: Math.max(.6, Math.min(1.6, s || 1)), r, sp: (r || 0) < .3 ? "pine" : "oak" }));
    // 연못 안인지(물수제비 등): 연못이면 물 높이, 아니면 null(강과 내는 뺀다)
    if (!K.nature.inPond) { const pip2 = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
      K.nature.inPond = (x, z) => { for (const d of K.nature.ponds) if (pip2(x, z, d.p)) return d.lv; return null; }; }
    // 잔디 찾기: 땅 쓰임(K.D.a)의 잔디, 공원 테두리 안이면 1, 숲이면 2, 건물이면 3, 그 밖 0. 64m 칸으로 미리 나눠 둔다
    if (!K.nature.landAt && K.D?.a) {
      const LAWN = /^(grass|park|garden|meadow|grassland|village_green|recreation_ground)$/, WOOD = /^(wood|forest)$/, C = 64, grid = new Map();
      const pip = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
      for (const a of K.D.a) {
        const k = LAWN.test(a.t) ? 1 : WOOD.test(a.t) ? 2 : 0; if (!k || !a.p || a.p.length < 3) continue;
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of a.p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
        for (let gx = Math.floor(x0 / C); gx <= Math.floor(x1 / C); gx++) for (let gz = Math.floor(z0 / C); gz <= Math.floor(z1 / C); gz++) { const key = gx + "," + gz; if (!grid.has(key)) grid.set(key, []); grid.get(key).push([k, a.p]); }
      }
      K.nature.landAt = (x, z) => {
        if (K.buildingAt && K.buildingAt(x, z)) return 3;
        if (K.waterAt && K.waterAt(x, z) != null) return 3;
        let r = 0; for (const [k, p] of grid.get(Math.floor(x / C) + "," + Math.floor(z / C)) || []) if (pip(x, z, p)) { if (k === 2) return 2; r = 1; }
        return r;
      };
    }
    // 바람: KAIST 판에는 실제 날씨가 없어 게임 날짜와 시각으로 천천히 바뀌는 바람을 만든다(날마다 다르고, 낮에 조금 세다)
    if (!K.wind) {
      const wind = K.wind = { strength: .12, dx: .87, dz: .49 };
      K.onFrame(function (dt) {
        const d = K.clock?.day || 0, h = K.clock?.hour ?? 12, r = Math.sin(d * 12.9898) * 43758.5453, day = r - Math.floor(r);
        const want = Math.max(.05, Math.min(.5, .06 + day * .32 + Math.sin(h / 24 * 6.283 - 1.6) * .06 + Math.sin(h * 2.1 + d) * .04));
        wind.strength += (want - wind.strength) * Math.min(1, dt * .2);
        const dir = day * 6.283 + Math.sin(h * .7) * .4, k = Math.min(1, dt * .1);
        wind.dx += (Math.sin(dir) - wind.dx) * k; wind.dz += (Math.cos(dir) - wind.dz) * k;
        const n = Math.hypot(wind.dx, wind.dz) || 1; wind.dx /= n; wind.dz /= n;
      });
    }
    if (!("inside" in K)) Object.defineProperty(K, "inside", { configurable: true, get() { const P = K.player?.pos; return !!(P && K.interiors?.roomAt?.(P.x, P.z)); } });
  });
})();
