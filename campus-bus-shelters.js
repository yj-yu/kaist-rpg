/* campus-bus-shelters.js: 버스 정류장 쉼터(지붕, 기둥, 뒤 유리벽, 긴 의자).
   자리:
     - OLEV 순환 셔틀 정류장 11곳(campus-shuttle-route.js의 승강장). shuttle-job.js가 세운 정류장 표지 옆,
       차로에서 먼 쪽으로 놓는다. K.vehicles가 준비된 뒤 한 번 만든다.
     - 캠퍼스 안 OSM bus_stop 점(© OpenStreetMap contributors, ODbL). OLEV 정류장과 20m 안이면 건너뛴다.
   길 가장자리에서 바깥으로 걸어 나가 차도와 건물이 없는 첫 자리에 놓고 길을 바라보게 한다.
   그리기 호출 2번(뼈대와 의자, 유리). 카메라 주변만 채운다. 장식이라 충돌은 넣지 않는다.
   모양은 일반적인 캠퍼스 버스 쉼터를 단순하게 만든 것이다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D || !D.campus) return;
  const ROADS = ["primary", "secondary", "tertiary", "residential", "unclassified", "service", "living_street", "primary_link", "secondary_link", "tertiary_link"];
  const blocked = (x, z) => !P.free(K, x, z) || !!K.roadAt(x, z);
  const sites = [];
  // (x,z)에서 n 방향으로 차도를 벗어날 때까지 나간다. 쉼터 깊이(1.5m)의 반만큼 더 띄운다.
  function place(x, z, nx, nz, along) {
    const ax = -nz, az = nx;
    for (let d = 0; d <= 7; d += .25) {
      const cx = x + nx * (d + .9) + ax * along, cz = z + nz * (d + .9) + az * along;
      const ok = [[0, 0], [1.9, 0], [-1.9, 0], [1.9, .8], [-1.9, .8]].every(([u, v]) => !blocked(cx + ax * u + nx * v, cz + az * u + nz * v));
      if (ok) {
        if (sites.some(s => (s.x - cx) ** 2 + (s.z - cz) ** 2 < 36)) return false;
        sites.push({ x: cx, y: P.ground(K, cx, cz), z: cz, yaw: Math.atan2(-nx, -nz) });
        return true;
      }
    }
    return false;
  }
  function fromRoad(x, z, along) {
    const w = P.nearestWay(K, x, z, ROADS);
    if (!w || w.d > 25) return false;
    let nx = x - w.px, nz = z - w.pz, L = Math.hypot(nx, nz);
    if (L < .3) { nx = -w.s.uz; nz = w.s.ux; L = 1; if (blocked(x + nx * 6, z + nz * 6)) { nx = -nx; nz = -nz; } }
    return place(w.px, w.pz, nx / L, nz / L, along);
  }

  const glassGeo = P.build(add => {
    P.box(add, 3.5, 1.75, .02, 0, 1.25, -.62, "#ffffff");
    P.box(add, .02, 1.6, 1.1, -1.74, 1.2, -.05, "#ffffff");
  });
  const frameGeo = P.build(add => {
    const steel = "#5f6b70", roof = "#d7dcdc", wood = "#a8784a";
    for (const x of [-1.78, 1.78]) for (const z of [-.66, .58]) P.box(add, .08, 2.55, .08, x, 1.275, z, steel);
    // 앞이 조금 높은 지붕과 처마
    const r = new T.BoxGeometry(3.9, .08, 1.65); r.rotateX(-.06); add(r.translate(0, 2.6, -.04), roof);
    P.box(add, 3.9, .16, .05, 0, 2.5, .78, steel);
    P.box(add, 3.6, .06, .06, 0, .37, -.62, steel);
    P.box(add, 3.6, .06, .06, 0, 2.13, -.62, steel);
    // 뒤벽에 붙은 긴 의자
    P.box(add, 2.8, .05, .36, 0, .46, -.42, wood);
    for (const x of [-1.2, 0, 1.2]) P.box(add, .05, .44, .3, x, .23, -.44, steel);
    // 옆벽 노선 안내판
    P.box(add, .05, .9, .6, 1.74, 1.45, -.1, "#0b5d6b");
    P.box(add, .06, .74, .48, 1.745, 1.45, -.1, "#e9f1ee");
    if (!low) for (let i = 0; i < 4; i++) P.box(add, .07, .04, .38, 1.75, 1.7 - i * .14, -.1, "#3f7f8a");
  });

  let built = false;
  function build() {
    built = true;
    const stops = (K.vehicles && K.vehicles.shuttle && K.vehicles.shuttle.route && K.vehicles.shuttle.route.stops) || [];
    const route = stops.length && K.vehicles.shuttle.route;
    for (const s of stops) {
      const lane = route.at(s.s);
      let nx = s.x - lane.x, nz = s.z - lane.z, L = Math.hypot(nx, nz) || 1;
      place(lane.x, lane.z, nx / L, nz / L, 3.2) || fromRoad(s.x, s.z, 3.2);
    }
    const olev = sites.slice();
    for (const p of D.poi || []) {
      if (p.t !== "bus_stop" || !p.c || !P.onCampus(K, p.c[0], p.c[1])) continue;
      if (olev.some(s => (s.x - p.c[0]) ** 2 + (s.z - p.c[1]) ** 2 < 400)) continue;
      fromRoad(p.c[0], p.c[1], 0);
    }
    if (!sites.length) return;
    const glassMat = new T.MeshLambertMaterial({ color: "#b9d6dc", transparent: true, opacity: .32, depthWrite: false, side: T.DoubleSide });
    const frame = P.near(K, frameGeo, sites, { name: "campus-bus-shelters", range: 260, lowRange: 150 });
    const glass = P.near(K, glassGeo, sites, { name: "campus-bus-shelter-glass", range: 260, lowRange: 150, material: glassMat, shadow: false });
    frame.refill(); glass.refill();
    K.busShelters = { sites, olev: olev.length };
  }
  // 셔틀 노선은 vehicles.js의 onBuilt에서 생기므로, 첫 프레임에 만든다.
  K.onFrame(() => { if (!built) build(); });
});
