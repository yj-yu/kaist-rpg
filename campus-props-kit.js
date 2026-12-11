/* campus-props-kit.js: 캠퍼스 소품 모듈이 같이 쓰는 도구. window.KaistProps
   - build(fn): 정점색 조각을 하나의 BufferGeometry로 합친다. fn(add) 안에서 add(geometry, "#색")
   - bar(add, [x,y,z], [x,y,z], 반지름, 색): 두 점을 잇는 막대
   - inside(polygon, x, z), onCampus(K, x, z), ground(K, x, z), free(K, x, z)
   - near(K, geo, items, opts): 카메라 주변 것만 0.4초마다 InstancedMesh에 채운다(그리기 호출 1번).
     items 원소는 {x,y,z,yaw,(tilt),(scale),(color)}. color가 있으면 흰 정점색 부분에만 묻는다.
   - shared material: 정점색 Lambert 하나를 모든 소품이 같이 쓴다. */
(function () {
  "use strict";
  let mat = null;
  const P = window.KaistProps = {};
  P.material = T => mat || (mat = new T.MeshLambertMaterial({ vertexColors: true }));
  // 인스턴스 색을 순백 정점색 부분에만 묻히는 재질. 의자, 다리, 바퀴 같은 다른 부품은 제 색을 지킨다.
  let tint = null;
  P.tintMaterial = T => tint || (tint = (() => {
    const m = new T.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace("#include <color_vertex>", `#include <color_vertex>
#if defined( USE_INSTANCING_COLOR ) && defined( USE_COLOR )
  if (min(color.r, min(color.g, color.b)) < 0.99) vColor.xyz = color.xyz;
#endif`);
    };
    m.customProgramCacheKey = () => "kaist-prop-tint";
    return m;
  })());
  P.build = function (fn) {
    const T = window.THREE, pos = [], nor = [], col = [], c = new T.Color();
    fn((g, color) => {
      const n = g.index ? g.toNonIndexed() : g;
      pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array);
      c.set(color); for (let i = 0; i < n.attributes.position.count; i++) col.push(c.r, c.g, c.b);
      if (n !== g) n.dispose(); g.dispose();
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    return g;
  };
  P.bar = function (add, a, b, r, color, seg = 6) {
    const T = window.THREE, A = new T.Vector3(...a), B = new T.Vector3(...b), axis = B.clone().sub(A);
    const g = new T.CylinderGeometry(r, r, axis.length(), seg, 1, true);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize()));
    A.lerp(B, .5); add(g.translate(A.x, A.y, A.z), color);
  };
  P.box = (add, w, h, d, x, y, z, color) => add(new window.THREE.BoxGeometry(w, h, d).translate(x, y, z), color);
  P.inside = function (poly, x, z) {
    let hit = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, zi] = poly[i], [xj, zj] = poly[j];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) hit = !hit;
    }
    return hit;
  };
  P.onCampus = (K, x, z) => !!(K.D.campus && K.D.campus[0] && P.inside(K.D.campus[0], x, z));
  P.ground = (K, x, z) => {
    const r = K.roadAt && K.roadAt(x, z);
    return r && Number.isFinite(r.surfaceY) ? Math.max(r.surfaceY, K.hAt(x, z)) : K.hAt(x, z);
  };
  P.free = (K, x, z) => !K.buildingAt(x, z) && K.waterAt(x, z) === null;
  P.rng = (x, z) => {
    let s = (Math.abs(Math.floor(x * 73 + z * 191)) % 2147483646) + 1;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  };
  P.near = function (K, geo, items, opts = {}) {
    const T = window.THREE, low = K.tier === "low", range = (low ? opts.lowRange : opts.range) || (low ? 110 : 190);
    const colored = items.some(i => i.color);
    const mesh = new T.InstancedMesh(geo, opts.material || (colored ? P.tintMaterial(T) : P.material(T)), Math.max(1, items.length));
    if (colored) mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(Math.max(1, items.length) * 3), 3);
    mesh.name = opts.name || "campus-prop"; mesh.frustumCulled = false; mesh.count = 0;
    mesh.castShadow = !low && opts.shadow !== false; mesh.receiveShadow = true; K.scene.add(mesh);
    const q = new T.Quaternion(), e = new T.Euler(), at = new T.Vector3(), sc = new T.Vector3();
    for (const i of items) {
      const s = i.scale || 1;
      i.m = new T.Matrix4().compose(at.set(i.x, i.y, i.z), q.setFromEuler(e.set(i.tilt || 0, i.yaw || 0, 0, "YXZ")), sc.set(s, s, s));
      if (i.color) i.c = new T.Color(i.color);
    }
    let last = null, wait = 0;
    function refill() {
      const p = K.camera.position, R2 = range * range;
      let n = 0;
      for (const i of items) {
        const dx = i.x - p.x, dz = i.z - p.z;
        if (dx * dx + dz * dz < R2) { mesh.setMatrixAt(n, i.m); if (colored) mesh.setColorAt(n, i.c || WHITE); n++; }
      }
      mesh.count = n; mesh.instanceMatrix.needsUpdate = true;
      if (colored) mesh.instanceColor.needsUpdate = true;
    }
    const WHITE = new T.Color(1, 1, 1);
    K.onFrame(dt => {
      wait -= dt || .016;
      if (wait > 0) return;
      wait = .4;
      const p = K.camera.position;
      if (last && (p.x - last.x) ** 2 + (p.z - last.z) ** 2 < 64) return;
      last = { x: p.x, z: p.z }; refill();
    });
    return { mesh, refill, count: items.length };
  };
  // 걸어서 통과하지 못하는 소품 상자. K.buildingAt의 보행 판정(pedestrian=true)에만 더한다(design-chairs.js와 같은 방식).
  // box: {x, z, yaw, hw(앞뒤 직각 방향 반폭, 로컬 x), hd(로컬 z 반폭)}. 4m 격자로 찾는다.
  let grid = null;
  const SOLID = { prop: "campus-prop", b: {} };
  P.solid = function (K, boxes) {
    if (!grid) {
      grid = new Map();
      const lookup = K.buildingAt;
      K.buildingAt = (x, z, pedestrian = false) => lookup(x, z, pedestrian) || (pedestrian && hit(x, z) ? SOLID : null);
    }
    for (const b of boxes) {
      const c = Math.cos(b.yaw || 0), s = Math.sin(b.yaw || 0), r = Math.hypot(b.hw, b.hd);
      const box = { x: b.x, z: b.z, c, s, hw: b.hw, hd: b.hd };
      for (let gx = Math.floor((b.x - r) / 4); gx <= Math.floor((b.x + r) / 4); gx++)
        for (let gz = Math.floor((b.z - r) / 4); gz <= Math.floor((b.z + r) / 4); gz++) {
          const k = gx + ":" + gz; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(box);
        }
    }
  };
  function hit(x, z) {
    const list = grid.get(Math.floor(x / 4) + ":" + Math.floor(z / 4));
    if (!list) return false;
    for (const b of list) {
      // 로컬 축: x = (cos, -sin), z = (sin, cos) (게임 yaw 회전)
      const dx = x - b.x, dz = z - b.z, u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c;
      if (Math.abs(u) < b.hw && Math.abs(v) < b.hd) return true;
    }
    return false;
  }
  // 길 조각 목록(보행로)과 가장 가까운 길 방향
  P.segments = function (K, types) {
    const out = [];
    for (const r of K.D.r) {
      if (!types.includes(r.t) || !r.p || r.p.length < 2 || r.tu) continue;
      for (let i = 1; i < r.p.length; i++) {
        const [ax, az] = r.p[i - 1], [bx, bz] = r.p[i], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
        if (L > .5) out.push({ ax, az, bx, bz, ux: dx / L, uz: dz / L, L, t: r.t });
      }
    }
    return out;
  };
  // 가장 가까운 길(보행로와 차도) 위의 점. {s, px, pz, d} 또는 null
  let ways = null;
  P.nearestWay = function (K, x, z, types) {
    const list = types ? P.segments(K, types) : (ways || (ways = P.segments(K, ["footway", "pedestrian", "path", "service", "residential", "unclassified", "tertiary", "secondary", "primary", "living_street"])));
    let best = null, bd = Infinity;
    for (const s of list) {
      const t = Math.max(0, Math.min(s.L, (x - s.ax) * s.ux + (z - s.az) * s.uz));
      const d = (s.ax + s.ux * t - x) ** 2 + (s.az + s.uz * t - z) ** 2;
      if (d < bd) { bd = d; best = { s, px: s.ax + s.ux * t, pz: s.az + s.uz * t, d: Math.sqrt(d) }; }
    }
    return best;
  };
  // 소품 앞(+z)이 가장 가까운 길을 바라보는 yaw. 길 위거나 너무 멀면 길과 나란히.
  P.facing = function (K, x, z, types) {
    const w = P.nearestWay(K, x, z, types);
    if (!w) return 0;
    if (w.d < .2 || w.d > 40) return Math.atan2(w.s.ux, w.s.uz);
    return Math.atan2(w.px - x, w.pz - z);
  };
})();
