/* campus-fireflies.js: 여름밤 연못가 반딧불이. 관악 RPG night-gimmicks.js의 버들골 반딧불이 생각을 KAIST 연못(K.nature.ponds)에 맞게 새로 썼다.
   게임 시각 20시~새벽 2시, 게임 달력 6~8월에 가장 많고(데스크톱 48, 휴대폰 24) 5월, 9월엔 몇 마리, 그 밖엔 없다. 비, 눈, 건물 안이면 없다.
   내 둘레 150m 안 가장 가까운 연못의 물가 2~12m 바깥, 높이 0.3~2m에서 천천히 떠다니며 깜빡인다.
   빛을 받지 않는 Points 하나(그리기 호출 1번, 실제 광원 없음). 시험: ?fireflies=on 이면 철과 시각을 보지 않는다. API: K.fireflies {on, count} */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, KP = window.KaistProps, low = K.tier === "low", force = new URLSearchParams(location.search).get("fireflies") === "on";
  if (!KP) return;
  const MAX = low ? 24 : 48;
  const pos = new Float32Array(MAX * 3), col = new Float32Array(MAX * 3);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(pos, 3)); geo.setAttribute("color", new T.BufferAttribute(col, 3));
  const mat = new T.PointsMaterial({ size: low ? 7 : 6, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false });
  const pts = new T.Points(geo, mat);
  pts.name = "campus-fireflies"; pts.frustumCulled = false; pts.visible = false;
  K.scene.add(pts);
  const flies = Array.from({ length: MAX }, (_, i) => ({ x: 0, y: 0, z: 0, hx: 0, hz: 0, ph: i * 1.7, sp: .6 + (i % 5) * .15, live: false }));
  const state = K.fireflies = { on: false, count: 0 };
  let scan = 0, pond = null, shore = [];
  const seed = n => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
  function placeHome(f, i) {
    if (!shore.length) return;
    const q = shore[Math.floor(seed(i + f.ph * 7 + K.clock.minutes) * shore.length)];
    const [cx, cz] = pond.c, dx = q[0] - cx, dz = q[1] - cz, L = Math.hypot(dx, dz) || 1, out = 2 + seed(i * 3.3 + f.ph) * 10;
    f.hx = q[0] + dx / L * out; f.hz = q[1] + dz / L * out;
    f.x = f.hx; f.z = f.hz; f.y = (K.hAt(f.hx, f.hz) || 0) + .3 + seed(i * 5.1) * 1.7; f.live = true;
  }
  let t = 0;
  K.onFrame(dt => {
    dt = dt || .016; t += dt;
    const P = K.player && K.player.pos; if (!P || !K.clock) return;
    if ((scan -= dt) <= 0) {
      scan = 2;
      let best = 150, near = null;
      for (const pd of (K.nature && K.nature.ponds) || []) {
        if (!pd.p || pd.p.length < 3) continue;
        let d = Infinity; for (const q of pd.p) d = Math.min(d, Math.hypot(q[0] - P.x, q[1] - P.z));
        if (d < best) { best = d; near = pd; }
      }
      if (near !== (pond && pond.src)) {
        pond = near ? { src: near, c: near.p.reduce((a, q) => [a[0] + q[0] / near.p.length, a[1] + q[1] / near.p.length], [0, 0]) } : null;
        shore = near ? near.p : [];
        flies.forEach(f => { f.live = false; });
      }
    }
    const h = K.clock.hour, mo = KP.season(K).month, W = K.weather || {};
    const night = h >= 20 || h < 2, n = force ? MAX : mo >= 6 && mo <= 8 ? MAX : mo === 5 || mo === 9 ? Math.round(MAX / 6) : 0;
    const on = !!pond && !K.inside && W.kind !== "rain" && W.kind !== "snow" && (force || (night && n > 0));
    state.on = on; pts.visible = on;
    if (!on) return;
    const count = force ? MAX : n;
    state.count = count;
    for (let i = 0; i < MAX; i++) {
      const f = flies[i], o = i * 3;
      if (i >= count) { col[o] = col[o + 1] = col[o + 2] = 0; continue; }
      if (!f.live) placeHome(f, i);
      // 집 둘레를 천천히 맴돌며 조금씩 오르내린다
      const a = t * .35 * f.sp + f.ph;
      f.x = f.hx + Math.sin(a) * 1.6 + Math.sin(a * 2.3) * .5;
      f.z = f.hz + Math.cos(a * .8) * 1.6;
      f.y += Math.sin(t * 1.3 + f.ph) * .12 * dt;
      pos[o] = f.x; pos[o + 1] = f.y; pos[o + 2] = f.z;
      const blink = Math.max(0, Math.sin(t * (1.2 + f.sp) + f.ph * 3)) ** 3;
      col[o] = .9 * blink; col[o + 1] = 1.2 * blink; col[o + 2] = .4 * blink;
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
  });
});
