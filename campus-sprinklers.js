/* campus-sprinklers.js: 여름(게임 달력 6~9월) 이른 아침 5시 반~7시 반과 저녁 6~7시, 큰 잔디밭에서 도는 스프링클러 물줄기.
   자리: 교내 OSM grass 면(© OpenStreetMap contributors, ODbL) 가운데 넓은 것(1500m² 넘음)부터, 면 가운데 근처 빈 땅에 하나씩 최대 12개(휴대폰 6개).
   물줄기는 머리에서 포물선으로 뻗는 물방울 점들이 천천히 돈다. 땅에 낮은 머리 소품(KaistProps.near)과 물방울 Points 하나(그리기 호출 2번).
   비, 눈이 오거나 비 그친 뒤 땅이 아직 젖어 있으면(K.weather.wet > 0.3) 쉰다. 충돌 없음. 시험: ?sprinkler=on */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, low = K.tier === "low";
  if (!P || !D) return;
  const force = /[?&]sprinkler=on\b/.test(location.search);
  const area = p => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return Math.abs(s / 2); };
  const lawns = D.a.filter(a => a.t === "grass" && a.p && a.p.length > 2).map(a => ({ a, s: area(a.p) })).filter(o => o.s > 1500).sort((x, y) => y.s - x.s);
  const heads = [], MAX = low ? 6 : 12;
  for (const { a } of lawns) {
    if (heads.length >= MAX) break;
    let cx = 0, cz = 0; for (const [x, z] of a.p) { cx += x; cz += z; } cx /= a.p.length; cz /= a.p.length;
    if (!P.onCampus(K, cx, cz)) continue;
    let at = null;
    for (let r = 0; r <= 12 && !at; r += 2) for (let k = 0; k < (r ? 8 : 1) && !at; k++) {
      const x = cx + Math.cos(k * .785) * r, z = cz + Math.sin(k * .785) * r;
      if (P.inside(a.p, x, z) && P.free(K, x, z) && !K.roadAt(x, z) && !P.crowded(K, x, z, 3)) at = { x, z };
    }
    if (at && !heads.some(h => (h.x - at.x) ** 2 + (h.z - at.z) ** 2 < 60 * 60)) heads.push({ ...at, y: K.hAt(at.x, at.z), yaw: 0, ph: heads.length * 1.7 });
  }
  if (!heads.length) return;
  const headGeo = P.build(add => {
    add(new T.CylinderGeometry(.07, .09, .12, 8).translate(0, .06, 0), "#3a3f44");
    add(new T.CylinderGeometry(.02, .02, .14, 5).translate(0, .18, 0), "#8a9096");
  });
  const headMesh = P.near(K, headGeo, heads, { name: "campus-sprinkler-heads", range: 60, lowRange: 40, shadow: false });
  // 물줄기: 머리마다 줄기 2개(마주 보게), 줄기마다 물방울 DROPS개
  const DROPS = low ? 20 : 40, JETS = 2, n = heads.length * JETS * DROPS;
  const pos = new Float32Array(n * 3);
  const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(pos, 3));
  const mat = new T.PointsMaterial({ color: 0xcfe8ff, size: low ? .2 : .16, sizeAttenuation: true, transparent: true, opacity: .7, depthWrite: false });
  const pts = new T.Points(geo, mat); pts.name = "campus-sprinkler-spray"; pts.frustumCulled = false; pts.visible = false; K.scene.add(pts);
  const on = () => {
    if (force) return true;
    const m = P.season(K).month, h = K.clock ? K.clock.hour : 12;
    const w = K.weather; if (w && (w.kind === "rain" || w.kind === "snow" || w.wet > .3)) return false; // 비 오거나 땅이 젖어 있으면 쉰다
    return m >= 6 && m <= 9 && (h >= 5.5 && h < 7.5 || h >= 18 && h < 19);
  };
  let t = 0, wait = 0, active = false;
  K.onFrame(dt => {
    dt = dt || .016; t += dt; wait -= dt;
    if (wait <= 0) {
      wait = 2;
      const p = K.player && K.player.pos;
      active = on() && (!p || heads.some(h => (h.x - p.x) ** 2 + (h.z - p.z) ** 2 < 120 * 120));
      pts.visible = active; headMesh.mesh.visible = true;
    }
    if (!active) return;
    let k = 0;
    for (const h of heads) {
      for (let j = 0; j < JETS; j++) {
        const ang = t * .6 + h.ph + j * Math.PI, dx = Math.cos(ang), dz = Math.sin(ang);
        for (let i = 0; i < DROPS; i++) {
          const f = ((i / DROPS) + t * .9) % 1, d = f * 6.5, y = .25 + f * 4.2 * (1 - f) * 1.6; // 포물선, 6.5m 멀리
          const wob = Math.sin(i * 12.9 + t * 3) * (.06 + f * .25), lift = Math.cos(i * 7.3 + t * 2.1) * f * .2;
          pos[k++] = h.x + dx * d - dz * wob; pos[k++] = h.y + y + lift; pos[k++] = h.z + dz * d + dx * wob;
        }
      }
    }
    geo.attributes.position.needsUpdate = true;
  });
  K.sprinklers = { heads, get on() { return active; } };
});
