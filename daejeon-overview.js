/* 대전 먼 풍경(koreaworld overview 방식). 큰길은 content/daejeon/overview-roads.bin(tools/build_daejeon_overview_roads.py, 약 150 KB)을 바닥 띠로 그린다. 높이 15 m 넘는 건물 약 1만 9천 동을 돌린 상자로 줄인
   content/daejeon/overview.bin(tools/build_daejeon_overview.py, 약 230 KB)을 시내에 처음 들어갈 때 받아,
   아직 불러오지 않은 타일 자리의 건물만 InstancedMesh 하나(그리기 호출 1)로 그린다. 지붕은 항공사진 표본 색,
   벽은 유형별 색에 층 띠 무늬. 플레이어 둘레 데스크톱 5 km, 휴대폰 3 km(높이 25 m 넘는 것만). ?overview=off로 끈다. */
(function () {
  "use strict";
  if (new URLSearchParams(location.search).get("overview") === "off") return;
  const URL_BIN = new URL("content/daejeon/overview.bin", document.currentScript.src);
  const URL_ROADS = new URL("content/daejeon/overview-roads.bin", document.currentScript.src);
  const ROAD_COL = [[0.36, 0.36, 0.37], [0.33, 0.33, 0.34], [0.31, 0.31, 0.32], [0.40, 0.40, 0.41]];
  const WALL = [[0.93, 0.92, 0.89], [0.72, 0.76, 0.80], [0.80, 0.78, 0.74]];
  let st = null;

  function load(K) {
    const T = K.T, mobile = !!K.mobile;
    st = { ready: false, token: "", px: 1e9, pz: 1e9 };
    loadRoads(K);
    fetch(URL_BIN).then(r => r.ok ? r.arrayBuffer() : null).then(buf => {
      if (!buf) return;
      const dv = new DataView(buf);
      if (dv.getUint32(0, true) !== 0x564f4a44) return; // "DJOV"
      const n = dv.getUint32(4, true), x0 = dv.getFloat32(8, true), z0 = dv.getFloat32(12, true);
      const minH = mobile ? 25 : 15;
      const items = [];
      for (let i = 0, o = 16; i < n; i++, o += 12) {
        const h = dv.getUint8(o + 7);
        if (h < minH) continue;
        items.push({
          x: x0 + dv.getUint16(o, true), z: z0 + dv.getUint16(o + 2, true),
          L: Math.max(2, dv.getUint8(o + 4) / 2), W: Math.max(2, dv.getUint8(o + 5) / 2),
          a: dv.getUint8(o + 6) / 255 * Math.PI, h, kind: dv.getUint8(o + 8),
          roof: [dv.getUint8(o + 9), dv.getUint8(o + 10), dv.getUint8(o + 11)],
        });
      }
      // 단위 상자(바닥 0, 높이 1). top 속성 1이 지붕.
      const g = new T.BoxGeometry(1, 1, 1);
      g.translate(0, .5, 0);
      const top = new Float32Array(g.attributes.position.count);
      for (let i = 0; i < top.length; i++) top[i] = g.attributes.normal.getY(i) > .5 ? 1 : 0;
      g.setAttribute("isTop", new T.BufferAttribute(top, 1));
      const roofAttr = new T.InstancedBufferAttribute(new Float32Array(items.length * 3), 3);
      const heightAttr = new T.InstancedBufferAttribute(new Float32Array(items.length), 1);
      g.setAttribute("roofColor", roofAttr);
      g.setAttribute("bHeight", heightAttr);
      const mat = new T.MeshLambertMaterial({ color: 0xffffff });
      mat.onBeforeCompile = sh => {
        sh.vertexShader = sh.vertexShader
          .replace("#include <common>", "#include <common>\nattribute float isTop;\nattribute vec3 roofColor;\nattribute float bHeight;\nvarying float vTop;\nvarying vec3 vRoof;\nvarying float vY;")
          .replace("#include <begin_vertex>", "#include <begin_vertex>\nvTop = isTop; vRoof = roofColor; vY = position.y * bHeight;");
        sh.fragmentShader = sh.fragmentShader
          .replace("#include <common>", "#include <common>\nvarying float vTop;\nvarying vec3 vRoof;\nvarying float vY;")
          .replace("vec4 diffuseColor = vec4( diffuse, opacity );", `vec4 diffuseColor = vec4( diffuse, opacity );
  if (vTop > 0.5) { if (vRoof.r + vRoof.g + vRoof.b > 0.01) diffuseColor.rgb = vRoof; else diffuseColor.rgb *= 0.62; }
  else { float band = step(0.45, fract(vY / 3.2)); diffuseColor.rgb *= mix(1.0, 0.68, band * step(3.5, vY)); }`);
      };
      mat.customProgramCacheKey = () => "daejeon-overview";
      const mesh = new T.InstancedMesh(g, mat, items.length);
      mesh.name = "daejeon-overview";
      mesh.frustumCulled = false;
      mesh.count = 0;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      const c = new T.Color();
      for (let i = 0; i < items.length; i++) mesh.setColorAt(i, c.setRGB(...WALL[items[i].kind] || WALL[2]));
      K.scene.add(mesh);
      Object.assign(st, { ready: true, items, mesh, roofAttr, heightAttr, R: mobile ? 3000 : 5000 });
    }).catch(() => {});
  }

  // 먼 큰길: 선분마다 바닥에 붙인 띠 하나(InstancedMesh 하나). 불러온 타일 안은 daejeon-roads.js가 그린다.
  function loadRoads(K) {
    const T = K.T, mobile = !!K.mobile;
    fetch(URL_ROADS).then(r => r.ok ? r.arrayBuffer() : null).then(buf => {
      if (!buf) return;
      const dv = new DataView(buf);
      if (dv.getUint32(0, true) !== 0x524f4a44) return; // "DJOR"
      const n = dv.getUint32(4, true), x0 = dv.getFloat32(8, true), z0 = dv.getFloat32(12, true);
      const segs = [];
      for (let i = 0, o = 16; i < n; i++, o += 10) {
        const rank = dv.getUint8(o + 9);
        if (mobile && rank < 1) continue;
        const ax = x0 + dv.getUint16(o, true), az = z0 + dv.getUint16(o + 2, true);
        const bx = x0 + dv.getUint16(o + 4, true), bz = z0 + dv.getUint16(o + 6, true);
        segs.push({ ax, az, bx, bz, x: (ax + bx) / 2, z: (az + bz) / 2, w: dv.getUint8(o + 8) / 4, rank });
      }
      const g = new T.PlaneGeometry(1, 1);
      g.rotateX(-Math.PI / 2);
      const mat = new T.MeshLambertMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
      const mesh = new T.InstancedMesh(g, mat, segs.length);
      mesh.name = "daejeon-overview-roads";
      mesh.frustumCulled = false;
      mesh.count = 0;
      mesh.renderOrder = -1;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      const c = new T.Color();
      for (let i = 0; i < segs.length; i++) mesh.setColorAt(i, c.setRGB(...ROAD_COL[segs[i].rank]));
      K.scene.add(mesh);
      st.roads = { segs, mesh };
      st.token = "";
    }).catch(() => {});
  }

  function refreshRoads(K, active, size) {
    const { segs, mesh } = st.roads, T = K.T, R = st.R || (K.mobile ? 3000 : 5000);
    const px = K.player.pos.x, pz = K.player.pos.z;
    const m = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), v = new T.Vector3(), e = new T.Euler(0, 0, 0, "YZX"), c = new T.Color();
    let n = 0;
    for (const sg of segs) {
      const dx = sg.x - px, dz = sg.z - pz;
      if (dx * dx + dz * dz > R * R) continue;
      if (active.has(Math.floor(sg.x / size) + "_" + Math.floor(sg.z / size))) continue;
      const ay = K.hAt(sg.ax, sg.az) + .5, by = K.hAt(sg.bx, sg.bz) + .5;
      const hx = sg.bx - sg.ax, hz = sg.bz - sg.az, hl = Math.hypot(hx, hz), hy = by - ay;
      e.set(0, -Math.atan2(hz, hx), Math.atan2(hy, hl));
      q.setFromEuler(e);
      v.set(sg.x, (ay + by) / 2, sg.z); s.set(Math.hypot(hl, hy) + sg.w * .5, 1, sg.w);
      mesh.setMatrixAt(n, m.compose(v, q, s));
      mesh.setColorAt(n, c.setRGB(...ROAD_COL[sg.rank]));
      n++;
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  function refresh(K, active, size) {
    const { items, mesh, roofAttr, heightAttr, R } = st, T = K.T;
    const px = K.player.pos.x, pz = K.player.pos.z;
    const m = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), v = new T.Vector3(), up = new T.Vector3(0, 1, 0), c = new T.Color();
    let n = 0;
    for (const it of items) {
      const dx = it.x - px, dz = it.z - pz;
      if (dx * dx + dz * dz > R * R) continue;
      if (active.has(Math.floor(it.x / size) + "_" + Math.floor(it.z / size))) continue;
      q.setFromAxisAngle(up, -it.a);
      v.set(it.x, K.hAt(it.x, it.z) - 1, it.z); s.set(it.L, it.h + 1, it.W);
      mesh.setMatrixAt(n, m.compose(v, q, s));
      mesh.setColorAt(n, c.setRGB(...WALL[it.kind] || WALL[2]));
      roofAttr.setXYZ(n, it.roof[0] / 255, it.roof[1] / 255, it.roof[2] / 255);
      heightAttr.setX(n, it.h + 1);
      n++;
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true; roofAttr.needsUpdate = true; heightAttr.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  (window.KaistDaejeonLayers = window.KaistDaejeonLayers || []).push({
    name: "overview",
    build() { return null; },
    update({ K, active }) {
      if (!st) load(K);
      if (!st.ready && !st.roads) return;
      const token = [...active.keys()].sort().join("|");
      const moved = Math.hypot(K.player.pos.x - st.px, K.player.pos.z - st.pz) > 250;
      if (token === st.token && !moved) return;
      st.token = token; st.px = K.player.pos.x; st.pz = K.player.pos.z;
      if (st.ready) refresh(K, active, 500);
      if (st.roads) refreshRoads(K, active, 500);
    },
  });
})();
