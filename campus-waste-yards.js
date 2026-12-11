/* campus-waste-yards.js: 교내 식당(k="food")과 기숙사(k="dorm") 건물 뒤 찻길 쪽 벽에 모아 둔 큰 바퀴 달린 쓰레기통과 음식물 수거통.
   자리: 건물 테두리 벽에서 1.6m 바깥 점 가운데 출입구(K.entrancePlanters.doorList)에서 8m 넘게 떨어지고, 서비스 찻길(service 등)이 가장 가까운 곳 하나.
   통은 벽을 따라 1.4m 간격으로 3~4개(일반 쓰레기 초록, 재활용 파랑, 음식물 노랑). 종류와 개수는 지어낸 것.
   통 모양 하나(인스턴스 색)를 KaistProps.near로(그리기 호출 1번). 보행 충돌 있음. */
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
      if (!b.in || !b.p || b.p.length < 3 || (b.k !== "food" && b.k !== "dorm")) continue;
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
      const yaw = Math.atan2(best.nx, best.nz); // 통 앞(+z, 손잡이)이 벽 반대쪽
      const kinds = ["#2f6b3a", "#2f6b3a", "#2a5a9a", "#e0b020"];
      const n = b.k === "food" ? 4 : 3, placed = [];
      for (let k = 0; k < n; k++) {
        const off = (k - (n - 1) / 2) * 1.4, x = best.x + best.ux * off, z = best.z + best.uz * off;
        if (!P.free(K, x, z) || K.roadAt(x, z) && !/footway|pedestrian|path|service/.test(K.roadAt(x, z).type) || P.crowded(K, x, z, .9)) continue;
        placed.push({ x, y: K.hAt(x, z), z, yaw: yaw + (P.rng(x, z)() - .5) * .15, color: kinds[(k + (n === 3 ? 1 : 0)) % 4] });
      }
      if (placed.length >= 2) { bins.push(...placed); yards.push({ code: b.d || "", name: b.n || "", x: best.x, z: best.z }); }
    }
    if (!bins.length) return;
    // 바퀴 달린 큰 통: 몸통은 흰색(인스턴스 색), 뚜껑과 바퀴는 제 색
    const geo = P.build(add => {
      const W = "#ffffff";
      const body = new T.BoxGeometry(1.2, 1, .95); body.translate(0, .62, 0); add(body, W);
      const lid = new T.BoxGeometry(1.26, .08, 1.05); lid.rotateX(-.05); add(lid.translate(0, 1.16, -.02), "#303438");
      P.box(add, 1.1, .06, .08, 0, 1.0, .5, "#303438");
      for (const [x, z] of [[-.48, -.38], [.48, -.38], [-.48, .38], [.48, .38]]) add(new T.CylinderGeometry(.08, .08, .06, 8).rotateZ(Math.PI / 2).translate(x, .08, z), "#1c1c1c");
    });
    P.near(K, geo, bins, { name: "campus-waste-bins", range: 110, lowRange: 70 });
    if (P.solid) P.solid(K, bins.map(o => ({ x: o.x, z: o.z, yaw: o.yaw, hw: .62, hd: .5 })));
    K.wasteYards = { bins, yards };
  }
});
