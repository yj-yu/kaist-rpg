/* campus-goose-crossing.js: 오리연못 둘레 찻길과 보행로 가에 노란 마름모 "거위 건너는 길" 표지.
   자리: K.nature.ponds 가운데 이름이 오리연못인 못(없으면 가장 큰 못) 테두리에서 6~40m 안 길 가, 서로 35m 넘게 떨어진 곳 6군데. 표지 그림과 문구는 지어낸 것.
   기둥과 판 KaistProps.near 1개 + 그림 1개(그리기 호출 2번). E로 짧은 문구. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P) return;
  let tries = 0;
  const start = () => { const ponds = K.nature && K.nature.ponds; if (!ponds || !ponds.length) { if (tries++ < 20) setTimeout(start, 500); return; } build(ponds); };
  setTimeout(start, 0);
  function build(ponds) {
    const size = p => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return Math.abs(s / 2); };
    const pond = ponds.find(p => p.name === "오리연못") || ponds.slice().sort((a, b) => size(b.p) - size(a.p))[0];
    if (!pond) return;
    const edge = (x, z) => { let d = Infinity; for (const q of pond.p) d = Math.min(d, Math.hypot(q[0] - x, q[1] - z)); return d; };
    const signs = [];
    const rnd = P.rng(12.3, 4.5);
    const segs = P.segments(K, ["service", "unclassified", "residential", "tertiary", "footway", "pedestrian", "path"]).sort(() => rnd() - .5);
    for (const s of segs) {
      if (signs.length >= 6) break;
      for (let t = 2; t < s.L - 2 && signs.length < 6; t += 6) {
        const cx = s.ax + s.ux * t, cz = s.az + s.uz * t, e = edge(cx, cz);
        if (e < 6 || e > 40 || signs.some(o => (o.x - cx) ** 2 + (o.z - cz) ** 2 < 35 * 35)) continue;
        // 길 양옆 가운데 빈 쪽, 판은 길을 본다
        for (const side of [1, -1]) {
          let found = null;
          for (let d = 1.2; d <= 4 && !found; d += .4) {
            const x = cx - s.uz * side * d, z = cz + s.ux * side * d;
            if (K.roadAt(x, z) && !/footway|pedestrian|path/.test(K.roadAt(x, z).type)) continue;
            if (K.roadAt(x, z)) continue;
            if (P.free(K, x, z) && !P.crowded(K, x, z, 1.5)) found = { x, z };
            break;
          }
          if (!found) continue;
          signs.push({ ...found, y: K.hAt(found.x, found.z), yaw: Math.atan2(-s.uz * side * -1, s.ux * side * -1) });
          break;
        }
      }
    }
    if (!signs.length) return;
    const post = P.build(add => {
      P.box(add, .07, 2.3, .07, 0, 1.15, -.05, "#9aa0a6");
      const d = new T.BoxGeometry(.62, .62, .03); d.rotateZ(Math.PI / 4); add(d.translate(0, 2.05, -.02), "#1c1c1c");
    });
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 256;
    const g = cv.getContext("2d");
    g.translate(128, 128); g.rotate(Math.PI / 4); g.fillStyle = "#f2c230"; g.fillRect(-84, -84, 168, 168);
    g.strokeStyle = "#1c1c1c"; g.lineWidth = 8; g.strokeRect(-76, -76, 152, 152); g.setTransform(1, 0, 0, 1, 0, 0);
    // 거위 그림: 몸통, 목, 머리, 부리, 다리
    g.fillStyle = "#1c1c1c";
    g.beginPath(); g.ellipse(118, 150, 50, 30, -.12, 0, 7); g.fill(); g.beginPath(); g.moveTo(70, 140); g.lineTo(56, 128); g.lineTo(74, 152); g.fill();
    g.beginPath(); g.moveTo(152, 142); g.quadraticCurveTo(176, 118, 160, 92); g.lineTo(148, 94); g.quadraticCurveTo(162, 118, 138, 134); g.fill();
    g.beginPath(); g.arc(154, 88, 13, 0, 7); g.fill();
    g.beginPath(); g.moveTo(164, 83); g.lineTo(186, 90); g.lineTo(164, 95); g.fill();
    g.fillRect(108, 172, 5, 22); g.fillRect(126, 172, 5, 22);
    const tex = new T.CanvasTexture(cv); if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace;
    const face = new T.PlaneGeometry(.84, .84).translate(0, 2.05, .001);
    const mat = new T.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: .5 });
    P.near(K, post, signs, { name: "campus-goose-signs", range: 120, lowRange: 80, shadow: false });
    P.near(K, face, signs, { name: "campus-goose-faces", range: 70, lowRange: 45, shadow: false, material: mat });
    const LINES = [
      ["거위 우선. 거위는 이 표지를 읽지 않지만 다들 알아서 비켜 줘요.", "Geese first. They can't read the sign, but everyone steps aside anyway."],
      ["거위가 길을 건너는 데 평균 40초. 셔틀도 기다려요.", "A goose takes about 40 seconds to cross. Even the shuttle waits."],
      ["거위에게 과자를 주지 마세요. 거위가 학점을 주지 않습니다.", "Please don't feed the geese. The geese don't give out grades."]
    ];
    const near = () => {
      const p = K.player && K.player.pos;
      if (!p || document.querySelector("dialog[open]") || (K.vehicles && K.vehicles.active)) return null;
      return signs.findIndex(s => (s.x - p.x) ** 2 + (s.z - p.z) ** 2 < 3.5);
    };
    K.interactors = K.interactors || [];
    K.interactors.push({
      prompt() { return near() >= 0 ? L("거위 표지 읽기", "Read the goose crossing sign") : null; },
      interact() {
        const i = near(); if (i < 0) return false;
        const l = LINES[i % LINES.length];
        K.toast("🪿 " + L(l[0], l[1])); K.emit && K.emit("propAction", { kind: "gooseSign" });
        return true;
      }
    });
    K.gooseCrossing = { signs, pond: pond.name || "" };
  }
});
