/* campus-deicing-boxes.js: 교내 비탈길 가에 놓인 노란 제설함(염화칼슘, 모래를 담아 두는 상자).
   자리: 캠퍼스 안 찻길과 보행로를 10m마다 보고 경사가 7% 넘는 곳, 길 밖 빈 땅에 길을 바라보게 둔다(서로 90m 이상 떨어짐).
   경사는 K.hAt 지형 높이로 잰다. 배치와 모양은 지어낸 것.
   상자 KaistProps.near 1개 + 글씨 1개, 겨울(게임 12~2월)에는 기대 둔 넉가래 1개. E로 짧은 문구. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !K.D) return;
  const boxes = [], MIN = 90 * 90;
  const types = ["unclassified", "service", "residential", "tertiary", "secondary", "living_street", "footway", "pedestrian", "path"];
  for (const s of P.segments(K, types)) {
    for (let t = 5; t < s.L - 5; t += 10) {
      const x = s.ax + s.ux * t, z = s.az + s.uz * t;
      if (!P.onCampus(K, x, z)) continue;
      const slope = Math.abs(K.hAt(x + s.ux * 5, z + s.uz * 5) - K.hAt(x - s.ux * 5, z - s.uz * 5)) / 10;
      if (slope < .07 || boxes.some(b => (b.x - x) ** 2 + (b.z - z) ** 2 < MIN)) continue;
      let at = null;
      for (const side of [1, -1]) {
        const nx = -s.uz * side, nz = s.ux * side;
        for (let d = 1.2; d <= 8 && !at; d += .4) {
          const px = x + nx * d, pz = z + nz * d;
          if (K.roadAt(px, pz)) continue;
          const qx = px + nx * 1.6, qz = pz + nz * 1.6; // 길 가장자리(보도 포장)에서 한 발 더 물러난 자리
          if (!K.roadAt(qx, qz) && P.free(K, qx, qz) && P.free(K, qx + nx * .5, qz + nz * .5) && !P.crowded(K, qx, qz, 1.4)) at = { x: qx, z: qz, yaw: Math.atan2(-nx, -nz) };
          break;
        }
        if (at) break;
      }
      if (!at) continue;
      boxes.push({ ...at, y: K.hAt(at.x, at.z), slope });
    }
  }
  if (!boxes.length) return;
  const YEL = "#f2c230";
  const geo = P.build(add => {
    P.box(add, .9, .5, .55, 0, .27, 0, YEL);
    const lid = new T.BoxGeometry(.96, .07, .6); lid.rotateX(.08); add(lid.translate(0, .55, -.01), "#e5b21f");
    P.box(add, .9, .06, .02, 0, .42, .28, "#c8343a");
    for (const sx of [-.38, .38]) P.box(add, .08, .05, .58, sx, .03, 0, "#5a5a5a");
    P.box(add, .12, .04, .03, 0, .5, .29, "#3a3a3a");
  });
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 96;
  const g = cv.getContext("2d");
  g.fillStyle = YEL; g.fillRect(0, 0, 256, 96);
  g.fillStyle = "#c8343a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 52px sans-serif";
  g.fillText(L("제설함", "DE-ICER"), 128, 50);
  const tex = new T.CanvasTexture(cv); if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace;
  const face = new T.PlaneGeometry(.6, .22).translate(0, .25, .277);
  const shovel = P.build(add => {
    const h = new T.CylinderGeometry(.02, .02, 1.3, 5); h.rotateX(-.35); add(h.translate(.62, .62, .1), "#8a6a44");
    const b = new T.BoxGeometry(.5, .32, .03); b.rotateX(-.35); add(b.translate(.62, .12, .32), "#3a6fb0");
  });
  P.near(K, geo, boxes, { name: "campus-deicing-boxes", range: 120, lowRange: 80, shadow: false });
  P.near(K, face, boxes, { name: "campus-deicing-labels", range: 60, lowRange: 40, shadow: false, material: new T.MeshLambertMaterial({ map: tex }) });
  const sh = P.near(K, shovel, boxes, { name: "campus-deicing-shovels", range: 70, lowRange: 45, shadow: false });
  // 물새 산책길(campus-waterbirds.js) 3m 안 통은 막지 않는다(construction-sites.js와 같은 방법, tests/population.js)
  const birdPath = new Set();
  for (const bird of (K.waterbirds && K.waterbirds.flock) || []) {
    if (bird.swimming || !bird.path || !bird.path.getPointAt) continue;
    for (let i = 0; i <= 200; i++) { const q = bird.path.getPointAt(i / 200); birdPath.add(Math.round(q.x / 3) + ":" + Math.round(q.z / 3)); }
  }
  const clear = b => { for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (birdPath.has((Math.round(b.x / 3) + dx) + ":" + (Math.round(b.z / 3) + dz))) return false; return true; };
  if (P.solid) P.solid(K, boxes.filter(clear).map(b => ({ x: b.x, z: b.z, yaw: b.yaw, hw: .48, hd: .3 })));
  let wait = 0;
  K.onFrame(dt => {
    wait -= dt || .016; if (wait > 0) return; wait = 5;
    sh.mesh.visible = P.season(K).season === "winter";
  });
  const near = () => {
    const p = K.player && K.player.pos;
    if (!p || document.querySelector("dialog[open]") || (K.vehicles && K.vehicles.active)) return null;
    return boxes.find(b => (b.x - p.x) ** 2 + (b.z - p.z) ** 2 < 3) || null;
  };
  K.interactors = K.interactors || [];
  K.interactors.push({
    prompt() { return near() ? L("제설함 열어 보기", "Open the de-icing box") : null; },
    interact() {
      const b = near(); if (!b) return false;
      const winter = P.season(K).season === "winter";
      const msg = winter ? L(`염화칼슘 포대가 반쯤 비었어요. 이 비탈(경사 ${Math.round(b.slope * 100)}%)은 아침마다 누가 뿌리고 가나 봐요.`, `The calcium chloride bag is half empty. Someone salts this ${Math.round(b.slope * 100)}% slope every morning.`)
        : L("포대와 모래가 가득. 겨울까지 쉬는 중이에요.", "Full of salt bags and sand, resting until winter.");
      K.toast("🧂 " + msg);
      K.emit && K.emit("propAction", { kind: "deicingBox" });
      return true;
    }
  });
  K.deicingBoxes = { boxes };
});
