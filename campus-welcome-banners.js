/* campus-welcome-banners.js: 새 학기 첫 두 주(게임 달력 3월 1~14일) 보행로를 가로지르는 입학 환영 현수막.
   게임은 3월 2일에 시작하므로 처음 들어온 플레이어가 바로 본다. 문구는 지어낸 것(?lang=en이면 영어).
   정문(E1), 대강당(E15), 학생식당(N11), 학생회관(W2) 둘레 40m 안 보행로 한 곳씩, 길을 가로질러 기둥 둘과 천 현수막 한 장.
   기둥과 현수막을 캔버스 한 장 재질의 메시 하나로 합치고, 날짜가 맞고 카메라 220m 안일 때만 보인다(그리기 호출 0~1번).
   시험: ?welcome=on. 충돌은 기둥만. */
window.KRPG.onBuilt(K => {
  "use strict";
  const T = window.THREE, P = window.KaistProps, D = K.D, L = (ko, en) => window.I18N ? window.I18N.L(ko, en) : ko;
  if (!P || !D) return;
  const force = new URLSearchParams(location.search).get("welcome") === "on";
  const CODES = ["E1", "E15", "N11", "W2"];
  const sites = [];
  for (const code of CODES) {
    const B = K.buildings.find(B => B.b.d === code);
    if (!B) continue;
    const segs = P.segments(K, ["footway", "pedestrian"]);
    let best = null;
    for (const s of segs) {
      if (s.L < 6) continue;
      const mx = (s.ax + s.bx) / 2, mz = (s.az + s.bz) / 2, d = Math.hypot(mx - B.c[0], mz - B.c[1]);
      if (d > 45 || (best && d >= best.d)) continue;
      const nx = -s.uz, nz = s.ux;
      // 길 폭: 가운데에서 양쪽으로 roadAt이 끝나는 곳
      const half = sd => { for (let k = .3; k <= 6; k += .2) if (!K.roadAt(mx + nx * k * sd, mz + nz * k * sd)) return k; return 6; };
      const l = half(1), r = half(-1);
      const pa = [mx + nx * (l + .4), mz + nz * (l + .4)], pb = [mx - nx * (r + .4), mz - nz * (r + .4)];
      if (![pa, pb].every(([x, z]) => P.free(K, x, z) && !K.roadAt(x, z) && !P.crowded(K, x, z, .8))) continue;
      best = { d, pa, pb, code };
    }
    if (best) sites.push(best);
  }
  if (!sites.length) return;
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 256;
  const g = cv.getContext("2d");
  g.fillStyle = "#1c3f94"; g.fillRect(0, 0, 1024, 200);
  g.fillStyle = "#f2c230"; g.fillRect(0, 0, 1024, 10); g.fillRect(0, 190, 1024, 10);
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 74px sans-serif"; g.fillText(L("새내기 여러분, 환영합니다!", "Welcome, new students!"), 512, 82);
  g.font = "36px sans-serif"; g.fillText(L("길을 잃으면 거위 말고 사람에게 물어보세요", "If you get lost, ask a person, not a goose"), 512, 152);
  g.fillStyle = "#8d969a"; g.fillRect(0, 200, 1024, 56);
  const tex = new T.CanvasTexture(cv); if ("colorSpace" in tex) tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const pos = [], uv = [], nor = [];
  const POLE_UV = [.5, .1];
  const pushGeo = (geo, uvFn) => {
    const n = geo.index ? geo.toNonIndexed() : geo;
    pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array);
    for (let i = 0; i < n.attributes.position.count; i++) uv.push(...(uvFn ? uvFn(n, i) : POLE_UV));
  };
  for (const s of sites) {
    const [ax, az] = s.pa, [bx, bz] = s.pb, ya = P.ground(K, ax, az), yb = P.ground(K, bx, bz);
    for (const [x, y, z] of [[ax, ya, az], [bx, yb, bz]]) pushGeo(new T.CylinderGeometry(.06, .07, 4.2, 8).translate(x, y + 2.1, z));
    // 현수막: 두 기둥 사이 3.0~4.0m 높이, 앞뒤 두 면
    const top = Math.min(ya, yb) + 4.0, bot = top - 1.0, dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len, inset = .08;
    const A = [ax + ux * inset, bot, az + uz * inset], B2 = [bx - ux * inset, bot, bz - uz * inset], C = [bx - ux * inset, top, bz - uz * inset], Dd = [ax + ux * inset, top, az + uz * inset];
    const nx = -uz, nz = ux;
    const quad = (p, flip) => {
      const tri = flip ? [p[0], p[2], p[1], p[0], p[3], p[2]] : [p[0], p[1], p[2], p[0], p[2], p[3]];
      const U = flip ? [[1, .22], [0, 1], [0, .22], [1, .22], [1, 1], [0, 1]] : [[0, .22], [1, .22], [1, 1], [0, .22], [1, 1], [0, 1]];
      tri.forEach((q, i) => { pos.push(...q); uv.push(...U[i]); nor.push(flip ? -nx : nx, 0, flip ? -nz : nz); });
    };
    const off = (p, k) => [p[0] + nx * k, p[1], p[2] + nz * k];
    quad([A, B2, C, Dd].map(p => off(p, .01)), false);
    quad([A, B2, C, Dd].map(p => off(p, -.01)), true);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.computeBoundingSphere();
  const mesh = new T.Mesh(geo, new T.MeshLambertMaterial({ map: tex, side: T.FrontSide }));
  mesh.name = "campus-welcome-banners"; mesh.visible = false; mesh.frustumCulled = false;
  K.scene.add(mesh);
  if (P.solid) P.solid(K, sites.flatMap(s => [s.pa, s.pb].map(([x, z]) => ({ x, z, yaw: 0, hw: .1, hd: .1 }))));
  let wait = 0;
  K.onFrame(dt => {
    wait -= dt || .016; if (wait > 0) return; wait = 1;
    const d = new Date(2026, 2, 2 + (K.clock ? K.clock.day : 0)), dateOn = force || (d.getMonth() === 2 && d.getDate() <= 14);
    const c = K.camera.position;
    mesh.visible = dateOn && sites.some(s => (s.pa[0] - c.x) ** 2 + (s.pa[1] - c.z) ** 2 < 220 * 220);
  });
  K.welcomeBanners = { sites, get visible() { return mesh.visible; } };
});
