/* campus-delivery-pickup.js: 교내 기숙사 출입구 옆 "배달 음식 받는 곳" 선반.
   자리: campus-entrance-planters.js가 찾은 출입구(K.entrancePlanters.doorList) 가운데 기숙사(campus.json k="dorm") 건물마다 하나.
   저녁(게임 시각 18시~새벽 1시)에는 선반에 봉투와 상자가 놓이고, 19~23시에는 배달 오토바이가 잠깐 서 있다. 배치와 모양은 지어낸 것.
   선반과 표지판 KaistProps.near 1개, 글씨 1개, 봉투 2벌(초저녁, 한밤), 오토바이 1개. 모두 90m 안에서만 그린다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P) return;
  let tries = 0;
  const start = () => {
    const E = K.entrancePlanters;
    if (!E || !E.doorList) { if (tries++ < 20) setTimeout(start, 500); return; }
    build(E.doorList);
  };
  setTimeout(start, 0);
  function build(doorList) {
    const spots = [], used = new Set();
    for (const d of doorList) {
      const b = d.b;
      if (!b || b.k !== "dorm" || used.has(b.d || b.n)) continue;
      // 문 옆(벽을 따라) 2.6m, 벽에서 0.9m 나온 자리. 양쪽 다 보고 빈 쪽을 쓴다.
      const tx = -d.nz, tz = d.nx;
      for (const side of [1, -1]) {
        const off = (d.half || .9) + 2.6, x = d.x + tx * off * side + d.nx * .9, z = d.z + tz * off * side + d.nz * .9;
        if (!P.free(K, x, z) || K.roadAt(x, z) && K.roadAt(x, z).type !== "footway" || P.crowded(K, x, z, 1.3)) continue;
        if (!P.free(K, x + tx * .9, z + tz * .9) || !P.free(K, x - tx * .9, z - tz * .9)) continue;
        // 선반은 벽에 등을 대고 앞(+z)이 문 앞길을 본다
        const yaw = Math.atan2(d.nx, d.nz);
        spots.push({ x, y: K.hAt(x, z), z, yaw, code: b.d || "", name: b.n || "" });
        used.add(b.d || b.n);
        break;
      }
    }
    if (!spots.length) return;
    const shelf = P.build(add => {
      for (const sx of [-.75, .75]) for (const sz of [-.18, .18]) P.box(add, .04, .9, .04, sx, .45, sz, "#5a6066");
      for (const y of [.3, .85]) P.box(add, 1.6, .03, .42, 0, y, 0, "#8a9096");
      P.box(add, .05, 1.7, .05, .9, .85, -.15, "#4a4f54");
      P.box(add, .62, .42, .03, .9, 1.55, -.15, "#f2f2ee");
      P.box(add, .62, .08, .035, .9, 1.74, -.15, "#e8742a");
    });
    // 표지 글씨(지금 언어)
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 160;
    const g = cv.getContext("2d");
    g.fillStyle = "#f2f2ee"; g.fillRect(0, 0, 256, 160);
    g.fillStyle = "#e8742a"; g.fillRect(0, 0, 256, 30);
    g.fillStyle = "#2b2b2b"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 34px sans-serif"; g.fillText(L("배달 음식", "Delivery"), 128, 72);
    g.font = "26px sans-serif"; g.fillText(L("받는 곳", "pickup"), 128, 118);
    const tex = new T.CanvasTexture(cv); if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace;
    const face = new T.PlaneGeometry(.6, .4).translate(.9, 1.55, -.13);
    const bags = (seed, n) => P.build(add => {
      const r = P.rng(seed, n);
      for (let i = 0; i < n; i++) {
        const y = i % 2 ? .85 : .3, x = -.6 + (i / 2 | 0) * .42 + r() * .1, kind = r();
        if (kind < .4) { // 비닐봉투
          add(new T.SphereGeometry(.13, 6, 4).scale(1, 1.05, .8).translate(x, y + .14, .02), "#f4f4f0");
          add(new T.TorusGeometry(.05, .012, 3, 6, Math.PI).translate(x, y + .28, .02), "#f4f4f0");
        } else if (kind < .75) { // 상자(치킨, 피자)
          const w = .3 + r() * .1; P.box(add, w, .12 + r() * .06, w * .9, x, y + .09, 0, r() < .5 ? "#d9a05a" : "#c8463a");
        } else { // 종이봉투
          P.box(add, .2, .26, .12, x, y + .14, .03, "#b98a58");
        }
      }
    });
    const scooter = P.build(add => {
      for (const z of [-.55, .55]) add(new T.TorusGeometry(.2, .06, 4, 10).rotateY(Math.PI / 2).translate(0, .22, z), "#1c1c1c");
      P.box(add, .3, .26, .9, 0, .4, -.05, "#3a6fb0");
      P.box(add, .28, .1, .5, 0, .6, -.2, "#202020");
      P.bar(add, [0, .3, .45], [0, .95, .5], .03, "#4a4f54");
      P.bar(add, [-.3, .95, .5], [.3, .95, .5], .02, "#202020");
      P.box(add, .46, .4, .42, 0, .88, -.6, "#e8742a");
    });
    const scooters = spots.filter((s, i) => i % 2 === 0).map(s => ({ x: s.x + Math.sin(s.yaw) * 2.2 + Math.cos(s.yaw) * 1.2, z: s.z + Math.cos(s.yaw) * 2.2 - Math.sin(s.yaw) * 1.2, yaw: s.yaw + Math.PI / 2 }))
      .filter(v => P.free(K, v.x, v.z) && !P.crowded(K, v.x, v.z, 1)).map(v => ({ ...v, y: K.hAt(v.x, v.z) }));
    const R = { range: 90, lowRange: 60, shadow: false };
    P.near(K, shelf, spots, { ...R, name: "campus-delivery-shelf" });
    P.near(K, face, spots, { ...R, range: 60, lowRange: 40, name: "campus-delivery-sign", material: new T.MeshLambertMaterial({ map: tex }) });
    const early = P.near(K, bags(1, 4), spots, { ...R, name: "campus-delivery-bags" });
    const late = P.near(K, bags(2, 6).translate(.06, 0, 0), spots, { ...R, name: "campus-delivery-bags2" });
    const moto = scooters.length ? P.near(K, scooter, scooters, { ...R, name: "campus-delivery-scooter" }) : null;
    if (P.solid) P.solid(K, spots.map(s => ({ x: s.x, z: s.z, yaw: s.yaw, hw: .85, hd: .25 })));
    let wait = 0;
    K.onFrame(dt => {
      wait -= dt || .016; if (wait > 0) return; wait = 1;
      const h = K.clock ? K.clock.hour : 12;
      early.mesh.visible = h >= 18 || h < 1;
      late.mesh.visible = h >= 20 && h < 24;
      if (moto) moto.mesh.visible = h >= 19 && h < 23;
    });
    const LINES = [
      ["떡볶이 봉투에 호실 번호가 크게 적혀 있어요. 내 건 아니에요.", "A tteokbokki bag with a room number in big letters. Not yours."],
      ["치킨 상자 세 개가 나란히. 오늘 어느 방에서 스터디가 있나 봐요.", "Three chicken boxes in a row. Some room is having a study group."],
      ["\"문 앞에 두고 갑니다\" 쪽지가 붙어 있어요. 문 앞이 여기예요.", "A note says \"left at the door.\" This is the door."],
      ["선반이 비어 있어요. 아직 다들 실험실에 있나 봐요.", "The shelf is empty. Everyone must still be in the lab."]
    ];
    const near = () => {
      const p = K.player && K.player.pos;
      if (!p || document.querySelector("dialog[open]") || (K.vehicles && K.vehicles.active)) return null;
      return spots.find(s => (s.x - p.x) ** 2 + (s.z - p.z) ** 2 < 3.5) || null;
    };
    K.interactors = K.interactors || [];
    K.interactors.push({
      prompt() { return near() ? L("배달 선반 보기", "Look at the delivery shelf") : null; },
      interact() {
        const s = near(); if (!s) return false;
        const full = early.mesh.visible, l = full ? LINES[Math.floor(Math.random() * 3)] : LINES[3];
        K.toast("🛍️ " + L(l[0], l[1]));
        K.emit && K.emit("propAction", { kind: "deliveryShelf", code: s.code });
        return true;
      }
    });
    K.deliveryPickup = { spots, scooters };
  }
});
