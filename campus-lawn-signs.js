/* campus-lawn-signs.js: 교내 보행로 옆 잔디밭 가장자리에 꽂힌 작은 "잔디 보호" 팻말.
   자리: 캠퍼스 안 보행로(footway, path, pedestrian) 조각을 따라 약 45m마다 양옆 1.6m를 보고,
   OSM grass 면(© OpenStreetMap contributors, ODbL) 안 빈 땅이면 길을 바라보게 꽂는다. 문구와 배치는 지어낸 것.
   말뚝과 판은 KaistProps.near 하나, 글씨 판은 캔버스 한 장을 쓰는 KaistProps.near 하나(그리기 호출 2번).
   E로 읽으면 팻말마다 다른 짧은 문구가 뜬다. 충돌 없음(작고 낮아서 걷기를 막지 않게). */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !D || !P.segments) return;
  const grass = [];
  for (const a of D.a) {
    if (a.t !== "grass" || !a.p || a.p.length < 3) continue;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [x, z] of a.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    if ((x1 - x0) * (z1 - z0) < 120) continue; // 화단 띠 같은 작은 잔디는 뺀다
    grass.push({ p: a.p, x0, x1, z0, z1 });
  }
  const inGrass = (x, z) => grass.some(g => x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1 && P.inside(g.p, x, z));
  const signs = [], STEP = 45, SIDE = 1.6;
  const rnd = P.rng(7.1, 3.3);
  for (const s of P.segments(K, ["footway", "path", "pedestrian"])) {
    for (let t = 6 + rnd() * 20; t < s.L - 3; t += STEP) {
      const cx = s.ax + s.ux * t, cz = s.az + s.uz * t;
      if (!P.onCampus(K, cx, cz)) continue;
      for (const side of rnd() < .5 ? [1, -1] : [-1, 1]) {
        const x = cx - s.uz * SIDE * side, z = cz + s.ux * SIDE * side;
        if (!inGrass(x, z) || !P.free(K, x, z) || K.roadAt(x, z) || P.crowded(K, x, z, 2)) continue;
        if (signs.some(o => (o.x - x) ** 2 + (o.z - z) ** 2 < 900)) continue;
        signs.push({ x, y: K.hAt(x, z), z, yaw: Math.atan2(cx - x, cz - z) + (rnd() - .5) * .3, n: signs.length });
        break;
      }
    }
  }
  if (!signs.length) return;
  // 글씨 캔버스(지금 언어 하나)
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 160;
  const g = cv.getContext("2d");
  g.fillStyle = "#2f7d4a"; g.fillRect(0, 0, 256, 160);
  g.strokeStyle = "#f4f1e6"; g.lineWidth = 6; g.strokeRect(8, 8, 240, 144);
  g.fillStyle = "#f4f1e6"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 40px sans-serif"; g.fillText(L("잔디 보호", "Keep off"), 128, 60);
  g.font = "24px sans-serif"; g.fillText(L("돌아가 주세요", "the grass"), 128, 108);
  const tex = new T.CanvasTexture(cv); if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace;
  const W = .46, H = .29, Y = .62, TILT = -.18;
  const post = P.build(add => {
    P.box(add, .04, .7, .04, 0, .35, -.03, "#7a5a3a");
    const back = new T.BoxGeometry(W + .04, H + .04, .02); back.rotateX(TILT); add(back.translate(0, Y, -.012), "#e8e4d6");
  });
  const face = new T.PlaneGeometry(W, H).rotateX(TILT).translate(0, Y, .001);
  P.near(K, post, signs, { name: "campus-lawn-sign-posts", range: 90, lowRange: 55, shadow: false });
  P.near(K, face, signs, { name: "campus-lawn-sign-faces", range: 60, lowRange: 40, shadow: false, material: new T.MeshLambertMaterial({ map: tex }) });
  const LINES = [
    ["잔디가 쉬는 중이에요. 시험 기간이라서요.", "The grass is resting. It's exam season."],
    ["이 길로 가면 30초 빨라요. 그래도 잔디는 기억합니다.", "This shortcut saves 30 seconds. The grass remembers."],
    ["올봄에 새로 깐 잔디예요. 조금만 돌아가 주세요.", "Fresh turf this spring. Please take the long way."],
    ["오리 산책로 아님. 사람 산책로도 아님.", "Not a duck path. Not a people path either."],
    ["잔디 깎는 날은 화요일. 오늘은 눈으로만.", "Mowing day is Tuesday. Today, eyes only."],
    ["여기서 돗자리는 딸기파티 날만 봐 드려요.", "Picnic mats allowed on strawberry party day only."],
    ["밟힌 잔디가 다시 서는 데 2주 걸립니다. 과제보다 깁니다.", "Trampled grass takes two weeks to recover. Longer than a problem set."],
    ["시설팀 드림. 오늘도 물 주고 갑니다.", "From the facilities team. Watered again today."]
  ];
  const near = () => {
    const p = K.player && K.player.pos;
    if (!p || document.querySelector("dialog[open]") || (K.vehicles && K.vehicles.active)) return null;
    return signs.find(s => (s.x - p.x) ** 2 + (s.z - p.z) ** 2 < 3.2) || null;
  };
  K.interactors = K.interactors || [];
  K.interactors.push({
    prompt() { return near() ? L("잔디 팻말 읽기", "Read the lawn sign") : null; },
    interact() {
      const s = near(); if (!s) return false;
      const l = LINES[s.n % LINES.length];
      K.toast("🌱 " + L(l[0], l[1]));
      K.emit && K.emit("propAction", { kind: "lawnSign", n: s.n });
      return true;
    }
  });
  K.lawnSigns = { signs, grass: grass.length };
});
