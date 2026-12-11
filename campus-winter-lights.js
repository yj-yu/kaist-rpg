/* campus-winter-lights.js: 겨울(게임 달력 12월~1월) 밤, 본관(E14) 앞, 학생회관(W2), 교양분관(N11) 둘레 나무에 감은 작은 전구.
   나무는 K.trees.points(OSM 나무와 가로수 열). 건물 가운데 70m 안 나무 가운데 가까운 순서로 곳마다 14그루.
   나무마다 줄기에서 수관 아래까지 나선으로 전구 점을 감는다. 저녁 17시~새벽 1시에 켜지고, 조금씩 깜박인다. 색과 장소는 지어낸 것.
   빛을 받지 않는 Points 하나(그리기 호출 1번, 실제 광원 없음). 시험: ?lights=on 이면 달과 시각을 보지 않는다. API: K.winterLights {on, count} */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, KP = window.KaistProps, low = K.tier === "low";
  if (!KP || !K.trees || !K.trees.points || !K.D) return;
  const force = /[?&]lights=on\b/.test(location.search);
  const HOSTS = ["E14", "W2", "N11"], PER = low ? 8 : 14, DOTS = low ? 18 : 30;
  const picked = [];
  for (const code of HOSTS) {
    const b = K.D.b.find(b => b.d === code); if (!b || !b.c) continue;
    const near = K.trees.points.map(t => ({ t, d: (t[0] - b.c[0]) ** 2 + (t[1] - b.c[1]) ** 2 })).filter(o => o.d < 70 * 70).sort((a, c) => a.d - c.d).slice(0, PER);
    for (const o of near) if (!picked.includes(o.t)) picked.push(o.t);
  }
  if (!picked.length) return;
  const PAL = [[1, .72, .3], [1, .85, .55], [.45, .65, 1], [1, .4, .35], [.5, 1, .55]];
  const pos = [], col = [], phase = [];
  for (const [x, z, s] of picked) {
    const sc = s || 1, gy = K.hAt(x, z), top = gy + 3.2 * sc, R = 1.6 * sc, r = KP.rng(x, z), c0 = Math.floor(r() * PAL.length);
    for (let i = 0; i < DOTS; i++) {
      const f = i / DOTS, a = f * Math.PI * 2 * 4 + r() * .3, rad = .25 + R * f; // 위는 줄기 가까이, 아래로 갈수록 넓게
      pos.push(x + Math.cos(a) * rad, top - f * 2.6 * sc, z + Math.sin(a) * rad);
      const p = PAL[(c0 + (i % 3 === 0 ? 1 : 0)) % PAL.length]; col.push(...p);
      phase.push(r() * 6.28);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  const base = new Float32Array(col);
  geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  const mat = new T.PointsMaterial({ size: low ? 5 : 4.5, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false });
  const pts = new T.Points(geo, mat); pts.name = "campus-winter-lights"; pts.visible = false; pts.frustumCulled = false;
  K.scene.add(pts);
  const on = () => {
    if (force) return true;
    const m = KP.season(K).month, h = K.clock ? K.clock.hour : 12;
    return (m === 12 || m === 1) && (h >= 17 || h < 1);
  };
  let wait = 0, t = 0, tw = 0;
  const C = geo.attributes.color.array, n = phase.length;
  K.onFrame(dt => {
    dt = dt || .016; t += dt; wait -= dt;
    if (wait <= 0) {
      wait = 2;
      const p = K.player && K.player.pos;
      pts.visible = on() && (!p || picked.some(q => (q[0] - p.x) ** 2 + (q[1] - p.z) ** 2 < 260 * 260));
    }
    if (!pts.visible) return;
    tw -= dt; if (tw > 0) return; tw = low ? .25 : .12;
    for (let i = 0; i < n; i++) { const k = .55 + .45 * Math.max(0, Math.sin(t * 2.2 + phase[i])); C[i * 3] = base[i * 3] * k; C[i * 3 + 1] = base[i * 3 + 1] * k; C[i * 3 + 2] = base[i * 3 + 2] * k; }
    geo.attributes.color.needsUpdate = true;
  });
  K.winterLights = { get on() { return pts.visible; }, count: n, trees: picked.length, list: picked };
});
