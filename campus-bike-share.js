/* campus-bike-share.js: 교내 공공자전거 대여소(OSM amenity=bicycle_rental, © OpenStreetMap contributors, ODbL).
   캠퍼스 안 대여소 지점마다 거치대 8칸, 결제 기둥, 지붕 없는 받침판을 놓는다. 색과 모양은 지어낸 것(특정 업체 상표 없음).
   남은 자전거 수는 게임 시각을 따른다: 아침 등교 때 빠지고 밤에 돌아온다(기숙사 옆이라).
   대여소마다 합친 메시 1개 + 자전거 InstancedMesh 1개. E로 남은 자전거 수를 본다(대여 기능은 없음). */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !D || !D.poi) return;
  const DOCKS = 8, GAP = .85, HALF = (DOCKS - 1) * GAP / 2;
  // 주차 칸(campus-ground.js와 같은 content/ground/parking-rows.json)을 피하려고 먼저 읽는다
  fetch("content/ground/parking-rows.json").then(r => r.ok ? r.json() : []).catch(() => []).then(rows => setup(Array.isArray(rows) ? rows : []));
  function setup(rows) {
  const spots = [];
  const lots = D.a.filter(a => (a.t === "parking" || a.t === "pitch") && a.p && a.p.length > 2);
  const inLot = (x, z) => lots.some(a => P.inside(a.p, x, z)) || rows.some(([ax, az, bx, bz, dep]) => {
    const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
    return (ax + dx * t - x) ** 2 + (az + dz * t - z) ** 2 < (Math.abs(dep) + 1) ** 2;
  });
  for (const q of D.poi) {
    if (q.t !== "bicycle_rental" || !q.c || !P.onCampus(K, q.c[0], q.c[1])) continue;
    // 지점 둘레 20m 안에서 주차장과 운동장을 피해 거치대 줄(9m x 2.4m)이 빈 땅에 들어가는 자리를 찾는다
    let best = null;
    for (let r = 0; r <= 20 && !best; r += 1.5) {
      for (let k = 0; k < (r ? 12 : 1); k++) {
        const a = k / 12 * Math.PI * 2, x = q.c[0] + Math.cos(a) * r, z = q.c[1] + Math.sin(a) * r;
        const yaw = P.facing(K, x, z), c = Math.cos(yaw), s = Math.sin(yaw);
        let ok = true;
        for (const u of [-HALF - .6, -HALF / 2, 0, HALF / 2, HALF + .6]) for (const v of [-1, 0, 1.1]) {
          const px = x + u * c + v * s, pz = z - u * s + v * c;
          if (!P.free(K, px, pz) || inLot(px, pz) || K.roadAt(px, pz) && K.roadAt(px, pz).type !== "footway") { ok = false; break; }
        }
        if (ok && !P.crowded(K, x, z, 2.2)) { best = { x, z, yaw }; break; }
      }
    }
    if (best) spots.push({ ...best, y: K.hAt(best.x, best.z), name: q.n || "", count: 0 });
  }
  if (!spots.length) return;
  const GREEN = "#3a9a4a", LIME = "#c8d43a", GREY = "#4a4f54";
  const station = P.build(add => {
    P.box(add, DOCKS * GAP + .6, .06, 2.2, 0, .03, -.1, "#8d9196");
    P.box(add, DOCKS * GAP + .3, .1, .12, 0, .2, -.75, GREY);
    for (let i = 0; i < DOCKS; i++) {
      const x = -HALF + i * GAP;
      P.box(add, .12, .75, .16, x, .4, -.75, GREY);
      P.box(add, .14, .16, .18, x, .78, -.73, GREEN);
      P.box(add, .05, .05, .02, x, .78, -.63, i % 3 ? "#5adf6a" : "#e8b23a");
    }
    // 결제 기둥과 화면
    P.box(add, .4, 1.6, .3, HALF + .85, .8, -.6, GREEN);
    P.box(add, .3, .26, .03, HALF + .85, 1.3, -.44, "#1d2a33");
    P.box(add, .42, .12, .32, HALF + .85, 1.66, -.6, LIME);
    P.box(add, .2, .08, .03, HALF + .85, .95, -.44, "#d8d8d8");
  });
  const bike = P.build(add => {
    const W = .32, F = LIME;
    for (const z of [-.5, .5]) {
      add(new T.TorusGeometry(W, .03, 4, 12).rotateY(Math.PI / 2).translate(0, W, z), "#1c1c1c");
      add(new T.TorusGeometry(W * .7, .012, 3, 10).rotateY(Math.PI / 2).translate(0, W, z), "#9aa0a6");
    }
    P.bar(add, [0, .3, .02], [0, .8, -.18], .028, F); P.bar(add, [0, .3, .02], [0, .62, .4], .03, F);
    P.bar(add, [0, .6, -.12], [0, .62, .4], .028, F); P.bar(add, [0, .3, .02], [0, W, -.5], .02, F);
    P.bar(add, [0, .8, -.18], [0, W, -.5], .018, F); P.bar(add, [0, .62, .4], [0, W, .5], .022, F);
    P.bar(add, [0, .62, .4], [0, .95, .38], .02, GREY);
    P.bar(add, [-.27, .95, .38], [.27, .95, .38], .016, GREY);
    add(new T.BoxGeometry(.13, .06, .26).translate(0, .88, -.2), "#1f1f1f");
    add(new T.BoxGeometry(.3, .18, .24).translate(0, .82, .62), GREEN);
    add(new T.BoxGeometry(.12, .2, .18).translate(0, .52, -.62), "#2a2a2a");
  });
  const mat = P.material(T);
  const mats = [];
  const m4 = new T.Matrix4(), q4 = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1), v = new T.Vector3();
  for (const s of spots) {
    const g = station.clone();
    const st = new T.Mesh(g, mat); st.name = "campus-bike-share"; st.position.set(s.x, s.y, s.z); st.rotation.y = s.yaw;
    st.receiveShadow = true; K.scene.add(st);
    const im = new T.InstancedMesh(bike, mat, DOCKS); im.name = "campus-bike-share-bikes"; im.castShadow = K.tier !== "low";
    q4.setFromAxisAngle(up, s.yaw);
    for (let i = 0; i < DOCKS; i++) {
      v.set(-HALF + i * GAP, 0, -.05).applyQuaternion(q4).add(new T.Vector3(s.x, s.y, s.z));
      m4.compose(v, q4, one); im.setMatrixAt(i, m4);
    }
    im.count = 0; K.scene.add(im); s.mesh = im; s.station = st;
    mats.push(st, im);
  }
  if (P.solid) P.solid(K, spots.map(s => ({ x: s.x - Math.sin(s.yaw) * .7, z: s.z - Math.cos(s.yaw) * .7, yaw: s.yaw, hw: HALF + 1.1, hd: .25 })));
  // 남은 자전거 수: 기숙사 옆 대여소라 아침에 줄고 밤에 찬다
  const avail = (s, h) => {
    const base = h < 6 ? 7 : h < 8 ? 6 : h < 10 ? 2 : h < 17 ? 3 : h < 20 ? 4 : 6;
    const wob = Math.floor((Math.sin(s.x * .7 + Math.floor((K.clock ? K.clock.minutes : 0) / 90)) + 1) * 1.2);
    return Math.max(0, Math.min(DOCKS, base + wob - 1));
  };
  let wait = 0;
  K.onFrame(dt => {
    wait -= dt || .016; if (wait > 0) return; wait = 1;
    const p = K.player && K.player.pos, h = K.clock ? K.clock.hour : 12;
    for (const s of spots) {
      s.count = avail(s, h);
      const d2 = p ? (p.x - s.x) ** 2 + (p.z - s.z) ** 2 : 0, show = d2 < (K.tier === "low" ? 110 : 170) ** 2;
      s.mesh.count = s.count; s.mesh.visible = show; s.station.visible = show;
    }
  });
  const near = () => {
    const p = K.player && K.player.pos;
    if (!p || document.querySelector("dialog[open]") || (K.vehicles && K.vehicles.active)) return null;
    return spots.find(s => (s.x - p.x) ** 2 + (s.z - p.z) ** 2 < 30) || null;
  };
  K.interactors = K.interactors || [];
  K.interactors.push({
    prompt() { return near() ? L("공공자전거 대여소 보기", "Check the bike share dock") : null; },
    interact() {
      const s = near(); if (!s) return false;
      s.count = avail(s, K.clock ? K.clock.hour : 12);
      const msg = s.count === 0 ? L("자전거가 하나도 없어요. 다들 아침 수업 갔나 봐요.", "No bikes left. Everyone must have biked to morning class.")
        : s.count >= DOCKS - 1 ? L("거의 다 차 있어요. 반납하러 온 사람이 많았나 봐요.", "Almost full. Lots of returns tonight.")
        : L("빌릴 수 있는 자전거가 몇 대 남았어요.", "A few bikes are free to rent.");
      K.toast(`🚲 ${L("공공자전거", "Bike share")} ${s.name ? s.name + " " : ""}${s.count}/${DOCKS}. ${msg}`);
      K.emit && K.emit("propAction", { kind: "bikeShare", count: s.count });
      return true;
    }
  });
  K.bikeShare = { spots };
  }
});
