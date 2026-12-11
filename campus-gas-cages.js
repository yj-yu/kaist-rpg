/* campus-gas-cages.js: 교내 연구동(k="lab")과 이름에 실험, 연구, 공학이 든 큰 건물 뒤 찻길 쪽 벽에 붙은 고압가스 용기 보관 철망 칸.
   자리: campus-waste-yards.js와 같은 규칙(벽 1.6m 바깥, 출입구 8m 밖, 서비스 찻길이 가장 가까운 벽 가운데). 건물마다 하나.
   칸 안 용기는 한국 고압가스 용기 색 관례(산소 초록, 질소와 아르곤 회색, 이산화탄소 파랑, 수소 주황)를 따른 지어낸 배치.
   칸 하나를 KaistProps.near로(그리기 호출 1번), 노란 경고판 포함. E로 짧은 안내. 보행 충돌 있음. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D;
  if (!P || !D || !D.b) return;
  let tries = 0;
  const start = () => { if (!K.entrancePlanters && tries++ < 20) return setTimeout(start, 500); build(); };
  setTimeout(start, 0);
  function build() {
    const doors = (K.entrancePlanters && K.entrancePlanters.doorList) || [];
    const CAR = ["service", "unclassified", "residential", "living_street"];
    const bins = [], yards = [];
    for (const b of D.b) {
      if (!b.in || !b.p || b.p.length < 3 || !(b.k === "lab" || /실험|연구|공학/.test(b.n || "") && b.k !== "dorm")) continue;
      let best = null;
      const pts = b.p, m = pts.length;
      for (let i = 0; i < m; i++) {
        const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % m], L = Math.hypot(bx - ax, bz - az);
        if (L < 7) continue;
        const ux = (bx - ax) / L, uz = (bz - az) / L;
        let nx = -uz, nz = ux;
        const mx = (ax + bx) / 2, mz = (az + bz) / 2;
        if (P.inside(pts, mx + nx * .6, mz + nz * .6)) { nx = -nx; nz = -nz; }
        const x = mx + nx * 1.6, z = mz + nz * 1.6;
        if (doors.some(d => (d.x - x) ** 2 + (d.z - z) ** 2 < 64)) continue;
        const w = P.nearestWay(K, x, z, CAR);
        if (!w || w.d > 18) continue;
        if (!best || w.d < best.d) best = { d: w.d, x, z, ux, uz, nx, nz, L };
      }
      if (!best) continue;
      const yaw = Math.atan2(best.nx, best.nz); // 칸 문(+z)이 벽 반대쪽
      const x = best.x + best.nx * .2, z = best.z + best.nz * .2;
      if (!P.free(K, x, z) || K.roadAt(x, z) && !/footway|pedestrian|path|service/.test(K.roadAt(x, z).type) || P.crowded(K, x, z, 1.4)) continue;
      if (bins.some(o => (o.x - x) ** 2 + (o.z - z) ** 2 < 400)) continue;
      bins.push({ x, y: K.hAt(x, z), z, yaw, code: b.d || "", name: b.n || "" });
      yards.push({ code: b.d || "", name: b.n || "", x, z });
    }
    if (!bins.length) return;
    const geo = P.build(add => {
      const STEEL = "#8d969c", W = 2.4, D2 = .9, H = 2;
      P.box(add, W, .08, D2, 0, .04, 0, "#6a6f74");
      P.box(add, W, .05, D2, 0, H, 0, STEEL);
      for (const [x, z] of [[-W / 2, -D2 / 2], [W / 2, -D2 / 2], [-W / 2, D2 / 2], [W / 2, D2 / 2]]) P.box(add, .05, H, .05, x, H / 2, z, STEEL);
      for (let i = 1; i < 12; i++) P.box(add, .015, H - .1, .015, -W / 2 + i * W / 12, H / 2, D2 / 2, STEEL); // 앞 철망 세로살
      for (const y of [.5, 1.1, 1.7]) P.box(add, W, .02, .02, 0, y, D2 / 2, STEEL);
      P.box(add, W, H - .1, .02, 0, H / 2, -D2 / 2 + .01, "#a8b0b5");
      const C = ["#2f8a3a", "#2f8a3a", "#7d8489", "#7d8489", "#7d8489", "#2a5a9a", "#e07a1a"];
      C.forEach((c, i) => {
        const x = -W / 2 + .25 + i * .32;
        add(new T.CylinderGeometry(.11, .11, 1.35, 10).translate(x, .75, -.1), c);
        add(new T.SphereGeometry(.11, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, 1.42, -.1), c);
        add(new T.CylinderGeometry(.035, .035, .1, 6).translate(x, 1.55, -.1), "#3a3a3a");
      });
      P.bar(add, [-W / 2 + .1, 1.0, .05], [W / 2 - .1, 1.0, .05], .012, "#d8c040", 4); // 넘어짐 막는 사슬
      P.box(add, .5, .36, .02, W / 2 - .4, 1.55, D2 / 2 + .02, "#f2c230");
      P.box(add, .3, .06, .022, W / 2 - .4, 1.6, D2 / 2 + .025, "#1c1c1c");
    });
    P.near(K, geo, bins, { name: "campus-gas-cages", range: 110, lowRange: 70 });
    if (P.solid) P.solid(K, bins.map(o => ({ x: o.x, z: o.z, yaw: o.yaw, hw: 1.25, hd: .5 })));
    const near = () => {
      const p = K.player && K.player.pos;
      if (!p || document.querySelector("dialog[open]") || (K.vehicles && K.vehicles.active)) return null;
      return bins.find(o => { const fx = o.x + Math.sin(o.yaw) * 1, fz = o.z + Math.cos(o.yaw) * 1; return (fx - p.x) ** 2 + (fz - p.z) ** 2 < 2.5; }) || null;
    };
    const L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
    K.interactors = K.interactors || [];
    K.interactors.push({
      prompt() { return near() ? L("고압가스 보관함 안내 읽기", "Read the gas cylinder cage sign") : null; },
      interact() {
        const o = near(); if (!o) return false;
        K.toast("⚠️ " + L("고압가스 보관 구역. 초록은 산소, 회색은 질소나 아르곤, 파랑은 이산화탄소. 용기는 사슬로 묶고 밸브 캡을 씌워 둬요.", "Compressed gas storage. Green is oxygen, grey is nitrogen or argon, blue is CO2. Chain every cylinder and keep the valve caps on."));
        K.emit && K.emit("propAction", { kind: "gasCage", code: o.code });
        return true;
      }
    });
    K.gasCages = { cages: bins };
  }
});
