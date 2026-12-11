/* campus-lamp-banners.js: 캠퍼스 찻길 가로등에 다는 세로 배너 한 쌍.
   가로등 자리는 campus-night-lighting.js의 K.nightLights.sites(가로등 팔이 로컬 +x, 찻길 쪽)를 쓴다.
   차도(tertiary, secondary, residential, unclassified)에서 12m 안의 가로등만, 두 개에 하나꼴로.
   배너 둘: 학교 이름(파란 바탕), 게임 달력 계절 문구. 글은 지어낸 것이고 실제 학교 배너를 옮긴 것이 아니다.
   캔버스 512x512 한 장, 배너 모양마다 InstancedMesh 하나(KaistProps.near, 그리기 호출 2번). 바람에 조금 흔들린다. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !K.D) return;
  const en = !!(window.I18N && window.I18N.lang === "en");
  const month = (() => { const d = new Date(2026, 2, 2 + (K.clock && K.clock.day || 0)); return d.getMonth() + 1; })();
  const season = month >= 3 && month <= 5 ? ["봄 학기,", "새 길을 걸어요", "Spring term", "#e98aa8"]
    : month >= 6 && month <= 8 ? ["여름 계절학기,", "물 자주 마셔요", "Summer session", "#2f9e8f"]
    : month >= 9 && month <= 11 ? ["가을 학기,", "오리 연못에서 쉬어 가요", "Autumn term", "#d07a2a"]
    : ["겨울,", "따뜻하게 다녀요", "Stay warm", "#5d7fb8"];
  // 캔버스: 왼쪽 반은 학교 배너, 오른쪽 반은 계절 배너(각 256x512, 세로 배너 비율 1:2)
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512;
  const g = cv.getContext("2d");
  const panel = (x0, bg, fg) => {
    g.fillStyle = bg; g.fillRect(x0, 0, 256, 512);
    g.fillStyle = "rgba(255,255,255,.9)"; g.fillRect(x0 + 14, 14, 228, 6); g.fillRect(x0 + 14, 492, 228, 6);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  };
  const vertical = (x, y0, text, size, gap) => { g.font = `bold ${size}px sans-serif`; [...text].forEach((ch, i) => g.fillText(ch, x, y0 + i * gap)); };
  const rotated = (x, y, text, size) => { g.save(); g.translate(x, y); g.rotate(Math.PI / 2); g.font = `bold ${size}px sans-serif`; g.fillText(text, 0, 0); g.restore(); };
  panel(0, "#1c3f94", "#ffffff");
  if (en) { rotated(128, 220, "KAIST", 96); g.font = "bold 30px sans-serif"; g.fillText("Daejeon", 128, 440); }
  else { rotated(128, 200, "KAIST", 92); g.font = "bold 40px sans-serif"; g.fillText("대전", 128, 400); g.fillText("본원", 128, 448); }
  panel(256, season[3], "#ffffff");
  if (en) rotated(384, 256, season[2], 60);
  else {
    const a = season[0].replace(",", ""), b = season[1].replace(/ /g, "");
    vertical(330, 70, a, 50, 56);
    vertical(430, 60, b.slice(0, 7), 46, 58);
  }
  const tex = new T.CanvasTexture(cv);
  if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new T.MeshLambertMaterial({ map: tex });
  // 배너 판: 앞뒤 두 면, 뒷면은 U를 뒤집어 글자가 바로 보인다. 팔 밑(+x)으로 0.15~0.75m, 높이 3.3~4.5m.
  const banner = u0 => {
    const pos = [], uv = [], nor = [], x0 = .15, x1 = .75, y0 = 3.3, y1 = 4.5, u1 = u0 + .5;
    const quad = (z, n, flip) => {
      const A = [x0, y0, z], B = [x1, y0, z], C = [x1, y1, z], D = [x0, y1, z];
      const ua = flip ? u1 : u0, ub = flip ? u0 : u1;
      const tri = flip ? [A, C, B, A, D, C] : [A, B, C, A, C, D];
      const uvs = flip ? [[ua, 0], [ub, 1], [ub, 0], [ua, 0], [ua, 1], [ub, 1]] : [[ua, 0], [ub, 0], [ub, 1], [ua, 0], [ub, 1], [ua, 1]];
      tri.forEach((p, i) => { pos.push(...p); uv.push(...uvs[i]); nor.push(0, 0, n); });
    };
    quad(.006, 1, false); quad(-.006, -1, true);
    // 위아래 받침대(얇은 막대, 지도 바탕의 흰 띠 자리를 같이 쓴다)
    for (const y of [y0, y1]) {
      const b = new T.BoxGeometry(.66, .03, .03).translate((x0 + x1) / 2, y, 0).toNonIndexed();
      pos.push(...b.attributes.position.array); nor.push(...b.attributes.normal.array);
      for (let i = 0; i < b.attributes.position.count; i++) uv.push(u0 + .25, .967);
      b.dispose();
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    return geo;
  };
  let built = false;
  K.onFrame(() => {
    if (built || !K.nightLights || !K.nightLights.sites) return;
    built = true;
    const CAR = ["tertiary", "secondary", "residential", "unclassified", "primary"];
    const picks = [[], []];
    let n = 0;
    for (const s of K.nightLights.sites) {
      if (!P.onCampus(K, s.x, s.z)) continue;
      const w = P.nearestWay(K, s.x, s.z, CAR);
      if (!w || w.d > 12) continue;
      if (n++ % 2) continue;
      // 로컬 +x(배너가 뻗는 쪽)를 길 쪽으로. 배너 판은 길과 직각이라 길을 따라 오는 사람에게 보인다.
      const rx = w.px - s.x, rz = w.pz - s.z, yaw = Math.atan2(-rz, rx);
      picks[(n >> 1) % 2].push({ x: s.x, y: s.y, z: s.z, yaw });
    }
    const a = P.near(K, banner(0), picks[0], { name: "campus-lamp-banners-school", range: 200, lowRange: 110, material: mat });
    const b = P.near(K, banner(.5), picks[1], { name: "campus-lamp-banners-season", range: 200, lowRange: 110, material: mat });
    K.lampBanners = { school: picks[0], season: picks[1], text: L(season[0] + " " + season[1], season[2]), refill() { a.refill && a.refill(); b.refill && b.refill(); } };
  });
});
