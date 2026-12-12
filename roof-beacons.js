/* roof-beacons.js: 밤에 높은 건물 옥상 모서리의 빨간 항공 장애등.
   대전 둔산, 어은동 쪽 고층 아파트(한빛 등)와 높은 교내 건물 꼭대기에서 밤에 깜빡이는 빨간 불을 단다.
   - 높이 45m 이상 건물마다 외곽선에서 가장 먼 두 꼭짓점 위(지붕 높이 + 0.5m)에 하나씩.
   - 점 하나짜리 Points 한 덩이(그리기 호출 +1). 화면 크기 고정, 안개를 무시해 멀리서도 보인다.
   - 밤(K.liveEnvironment.night)에만 보이고 1.5초 주기로 천천히 깜빡인다. 낮에는 숨긴다.
   ?beacons=0 끄기.  API: KRPG.roofBeacons = { points, count, add([[x,y,z]]) }, 먼저 생긴 모듈은 KRPG.pendingBeacons에 넣어 둔다 */
(function () {
  "use strict";
  const K = window.KRPG;
  K.onBuilt(function () {
    if (/[?&]beacons=0\b/.test(location.search)) return;
    const T = K.T, pos = [];
    for (const B of K.buildings) {
      const h = B.b.h || 0, p = B.p;
      if (h < 45 || !p || p.length < 3 || !Number.isFinite(B.top)) continue;
      let best = -1, a = null, c = null;
      for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
        const d = (p[i][0] - p[j][0]) ** 2 + (p[i][1] - p[j][1]) ** 2;
        if (d > best) { best = d; a = p[i]; c = p[j]; }
      }
      // 모서리에서 40cm 안쪽(난간 위)
      for (const [q, o] of [[a, c], [c, a]]) {
        const L = Math.sqrt(best) || 1, x = q[0] + (o[0] - q[0]) / L * .4, z = q[1] + (o[1] - q[1]) / L * .4;
        pos.push(x, B.top + .5, z);
      }
    }
    // 다른 모듈이 먼저 맡겨 둔 불(공사장 크레인 꼭대기 등): [x, y, z]
    for (const q of K.pendingBeacons || []) pos.push(q[0], q[1], q[2]);
    K.pendingBeacons = null;
    if (!pos.length) return;
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.computeBoundingSphere();
    // 둥근 빛 점(캔버스 32px)
    const c = document.createElement("canvas"); c.width = c.height = 32;
    const x = c.getContext("2d"), grad = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, "rgba(255,235,225,1)"); grad.addColorStop(.25, "rgba(255,60,40,.95)"); grad.addColorStop(1, "rgba(255,20,10,0)");
    x.fillStyle = grad; x.fillRect(0, 0, 32, 32);
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace;
    const mat = new T.PointsMaterial({ map, size: K.mobile ? 7 : 9, sizeAttenuation: false, transparent: true, depthWrite: false,
      blending: T.AdditiveBlending, fog: false, opacity: 1 });
    const points = new T.Points(g, mat);
    points.name = "roof-beacons"; points.matrixAutoUpdate = false; points.frustumCulled = false; points.visible = false;
    points.renderOrder = 5;
    K.scene.add(points);
    let t = 0;
    K.onFrame(dt => {
      const night = K.liveEnvironment && K.liveEnvironment.night === true;
      points.visible = night;
      if (!night) return;
      t += dt;
      const ph = (t % 1.5) / 1.5;
      mat.opacity = ph < .45 ? 1 : .18 + .82 * Math.max(0, 1 - (ph - .45) / .2);
    });
    const add = list => { for (const q of list) pos.push(q[0], q[1], q[2]); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.computeBoundingSphere(); K.roofBeacons.count = pos.length / 3; };
    K.roofBeacons = { points, count: pos.length / 3, add };
  });
})();
