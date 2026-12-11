/* campus-assembly-points.js: 큰 교내 건물 앞 잔디나 광장에 세운 초록 "비상 대피 장소" 표지.
   자리: 4층 넘거나 바닥 넓이 1500m² 넘는 교내 건물마다, 건물 가운데에서 바깥으로 18~45m 사이 OSM grass 면(© OpenStreetMap contributors, ODbL)
   위 빈 땅 가운데 가장 가까운 곳 하나. 다른 표지와 35m 넘게 떨어진 것만. 자리 고르는 규칙과 모양은 지어낸 것.
   기둥과 판 KaistProps.near 1개 + 글씨 1개(그리기 호출 2번). E로 짧은 문구. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !D || !D.b) return;
  const grass = [];
  for (const a of D.a) {
    if (a.t !== "grass" || !a.p || a.p.length < 3) continue;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [x, z] of a.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    if ((x1 - x0) * (z1 - z0) < 300) continue;
    grass.push({ p: a.p, x0, x1, z0, z1 });
  }
  const inGrass = (x, z) => grass.some(g => x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1 && P.inside(g.p, x, z));
  const area = p => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return Math.abs(s / 2); };
  const signs = [];
  for (const b of D.b) {
    if (!b.in || !b.p || b.p.length < 3 || !b.c) continue;
    if (!((b.fl || 0) > 4 || area(b.p) > 1500)) continue;
    let best = null, bd = Infinity;
    for (let r = 18; r <= 45; r += 3) {
      for (let k = 0; k < 16; k++) {
        const a = k / 16 * Math.PI * 2, x = b.c[0] + Math.cos(a) * r, z = b.c[1] + Math.sin(a) * r;
        if (r >= bd || !inGrass(x, z) || !P.free(K, x, z) || K.roadAt(x, z) || P.crowded(K, x, z, 2.5)) continue;
        if (!P.free(K, x + 1.5, z) || !P.free(K, x - 1.5, z) || !P.free(K, x, z + 1.5) || !P.free(K, x, z - 1.5)) continue;
        if (signs.some(s => (s.x - x) ** 2 + (s.z - z) ** 2 < 35 * 35)) continue;
        best = { x, z }; bd = r;
      }
      if (best) break;
    }
    if (!best) continue;
    // 판 앞(+z)이 건물 쪽을 본다(건물에서 나온 사람이 읽게)
    signs.push({ x: best.x, y: K.hAt(best.x, best.z), z: best.z, yaw: Math.atan2(b.c[0] - best.x, b.c[1] - best.z), code: b.d || "", name: b.n || "" });
  }
  if (!signs.length) return;
  const geo = P.build(add => {
    P.box(add, .08, 2.1, .08, 0, 1.05, -.04, "#d8dcde");
    P.box(add, .9, .6, .04, 0, 1.85, -.01, "#1f8a4c");
    P.box(add, .94, .04, .05, 0, 2.17, -.01, "#e8ecee");
  });
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 170;
  const g = cv.getContext("2d");
  g.fillStyle = "#1f8a4c"; g.fillRect(0, 0, 256, 170);
  g.strokeStyle = "#ffffff"; g.lineWidth = 5; g.strokeRect(8, 8, 240, 154);
  // 사람 넷이 모인 그림
  g.fillStyle = "#ffffff";
  for (let i = 0; i < 4; i++) { const x = 56 + i * 48; g.beginPath(); g.arc(x, 44, 9, 0, 7); g.fill(); g.fillRect(x - 8, 56, 16, 26); }
  g.beginPath(); g.moveTo(40, 92); g.lineTo(216, 92); g.lineWidth = 4; g.strokeStyle = "#ffffff"; g.stroke();
  g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 28px sans-serif";
  g.fillText(L("비상 대피 장소", "Assembly point"), 128, 126);
  g.font = "18px sans-serif"; g.fillText(L("Emergency assembly point", "비상 대피 장소"), 128, 152);
  const tex = new T.CanvasTexture(cv); if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace;
  const face = new T.PlaneGeometry(.86, .57).translate(0, 1.85, .012);
  P.near(K, geo, signs, { name: "campus-assembly-signs", range: 140, lowRange: 90, shadow: false });
  P.near(K, face, signs, { name: "campus-assembly-faces", range: 70, lowRange: 45, shadow: false, material: new T.MeshLambertMaterial({ map: tex }) });
  const LINES = [
    ["화재 대피 훈련 날엔 여기로 모여요. 출석은 부르지 않지만 다들 와요.", "Fire drill day, everyone gathers here. Nobody takes attendance, yet everyone shows up."],
    ["대피할 땐 엘리베이터 말고 계단. 실험은 저장하고 나오면 더 좋고요.", "Use the stairs, not the elevator. Saving your experiment first is a bonus."],
    ["여기서 건물을 세어 보면 내 방 창문이 보여요. 아마도.", "Count the windows from here and you can spot your room. Probably."]
  ];
  const near = () => {
    const p = K.player && K.player.pos;
    if (!p || document.querySelector("dialog[open]") || (K.vehicles && K.vehicles.active)) return null;
    return signs.find(s => (s.x - p.x) ** 2 + (s.z - p.z) ** 2 < 4) || null;
  };
  K.interactors = K.interactors || [];
  K.interactors.push({
    prompt() { return near() ? L("대피 장소 표지 읽기", "Read the assembly point sign") : null; },
    interact() {
      const s = near(); if (!s) return false;
      const l = LINES[signs.indexOf(s) % LINES.length];
      K.toast("🟩 " + (s.code ? s.code + " " : "") + L(l[0], l[1]));
      K.emit && K.emit("propAction", { kind: "assembly", code: s.code });
      return true;
    }
  });
  if (P.solid) P.solid(K, signs.map(s => ({ x: s.x, z: s.z, yaw: s.yaw, hw: .12, hd: .12 })));
  K.assemblyPoints = { signs };
});
