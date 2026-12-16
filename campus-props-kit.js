/* campus-props-kit.js: 캠퍼스 소품 모듈이 같이 쓰는 도구. window.KaistProps
   - build(fn): 정점색 조각을 하나의 BufferGeometry로 합친다. fn(add) 안에서 add(geometry, "#색")
   - bar(add, [x,y,z], [x,y,z], 반지름, 색): 두 점을 잇는 막대
   - inside(polygon, x, z), onCampus(K, x, z), ground(K, x, z), free(K, x, z)
   - near(K, geo, items, opts): 카메라 주변 것만 0.4초마다 InstancedMesh에 채운다(그리기 호출 1번).
     items 원소는 {x,y,z,yaw,(tilt),(scale),(color)}. color가 있으면 흰 정점색 부분에만 묻는다.
   - season(K): 게임 날짜(K.clock.calendar) {month, date}와 철 이름 spring/summer/autumn/winter. 철 소품은 이것만 읽는다
   - crowded(K, x, z, r): 먼저 놓인 다른 소품 목록(K.streetFurniture, cafeTerraces, entrancePlanters, roadFixtures, lawnSigns, deicingBoxes 등)에 r m 안 것이 있는가
   - chunks(K, geo, opts): 합친 메시를 cell(m) 칸으로 나눠 카메라에서 range(m) 안의 칸만 그린다.
   - shared material: 정점색 재질 하나를 모든 소품이 같이 쓴다. */
(function () {
  "use strict";
  let mat = null;
  const P = window.KaistProps = {};
  const shared = T => window.KRPG?.tier === "low" ?
    new T.MeshLambertMaterial({vertexColors:true}) :
    new T.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:0});
  P.material = T => mat || (mat = shared(T));
  // Selected close street props carry a compact per-vertex surface class.
  // 0 painted/mixed, 1 metal, 2 rubber, 3 ceramic/glass, 4 plastic.
  let physical=null,physicalTint=null;
  const physicalShared=(T,colored)=>{
    if(window.KRPG?.tier==="low")return new T.MeshLambertMaterial({vertexColors:true});
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:0});
    m.onBeforeCompile=sh=>{
      sh.vertexShader="attribute float surfaceClass; varying float propSurface;\n"+sh.vertexShader;
      sh.vertexShader=sh.vertexShader.replace("#include <begin_vertex>",
        "#include <begin_vertex>\npropSurface=surfaceClass;");
      sh.fragmentShader="varying float propSurface;\n"+sh.fragmentShader;
      sh.fragmentShader=sh.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        if(propSurface>.5&&propSurface<1.5)roughnessFactor=.38;
        else if(propSurface<2.5&&propSurface>1.5)roughnessFactor=.94;
        else if(propSurface<3.5&&propSurface>2.5)roughnessFactor=.18;
        else if(propSurface>3.5)roughnessFactor=.48;`);
      sh.fragmentShader=sh.fragmentShader.replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
        if(propSurface>.5&&propSurface<1.5)metalnessFactor=.58;`);
      if(colored)sh.vertexShader=sh.vertexShader.replace("#include <color_vertex>",`#include <color_vertex>
#if defined( USE_INSTANCING_COLOR ) && defined( USE_COLOR )
  if (min(color.r, min(color.g, color.b)) < 0.99) vColor.xyz = color.xyz;
#endif`);
    };
    m.customProgramCacheKey=()=>"kaist-prop-surfaces-v1-"+(colored?"tint":"plain");
    return m;
  };
  P.surfaceMaterial=T=>physical||(physical=physicalShared(T,false));
  P.surfaceTintMaterial=T=>physicalTint||(physicalTint=physicalShared(T,true));
  // 인스턴스 색을 순백 정점색 부분에만 묻히는 재질. 의자, 다리, 바퀴 같은 다른 부품은 제 색을 지킨다.
  let tint = null;
  P.tintMaterial = T => tint || (tint = (() => {
    const m = shared(T);
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace("#include <color_vertex>", `#include <color_vertex>
#if defined( USE_INSTANCING_COLOR ) && defined( USE_COLOR )
  if (min(color.r, min(color.g, color.b)) < 0.99) vColor.xyz = color.xyz;
#endif`);
    };
    m.customProgramCacheKey = () => "kaist-prop-tint";
    return m;
  })());
  P.build = function (fn, indexed=false) {
    const T = window.THREE, pos = [], nor = [], col = [], surface = [], c = new T.Color();
    // For large repeated props, keep each primitive's original index.
    // Never weld adjacent faces across a crease or a printed UV seam.
    const indices=indexed?[]:null;
    let hasSurface=false;
    // Optional per-piece print coordinates, only allocated for printed batches.
    let print;
    fn((g, color, surfaceClass=0, printed=false) => {
      const n = !indexed && g.index ? g.toNonIndexed() : g;
      if(indexed){
        const base=pos.length/3;
        if(g.index)for(const i of g.index.array)indices.push(base+i);
        else for(let i=0;i<g.attributes.position.count;i++)indices.push(base+i);
      }
      if(printed){
        print ||= [];
        while(print.length<pos.length/3*2)print.push(-1,-1);
        print.push(...n.attributes.uv.array);
      }
      pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array);
      c.set(color);surfaceClass=Math.max(0,Math.min(4,surfaceClass|0));hasSurface||=surfaceClass>0;
      for (let i = 0; i < n.attributes.position.count; i++){
        col.push(c.r,c.g,c.b);surface.push(surfaceClass);
      }
      if (n !== g) n.dispose(); g.dispose();
    });
    const g = new T.BufferGeometry();
    if(indexed)g.setIndex(indices);
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    if(print){
      while(print.length<pos.length/3*2)print.push(-1,-1);
      g.setAttribute("printUV",new T.Float32BufferAttribute(print,2));
    }
    if(hasSurface&&window.KRPG?.tier!=="low")
      g.setAttribute("surfaceClass",new T.Float32BufferAttribute(surface,1));
    return g;
  };
  P.bar = function (add, a, b, r, color, seg = 6, surfaceClass = 0) {
    const T = window.THREE, A = new T.Vector3(...a), B = new T.Vector3(...b), axis = B.clone().sub(A);
    const g = new T.CylinderGeometry(r, r, axis.length(), seg, 1, true);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize()));
    A.lerp(B, .5); add(g.translate(A.x, A.y, A.z), color, surfaceClass);
  };
  P.box = (add, w, h, d, x, y, z, color, surfaceClass = 0) =>
    add(new window.THREE.BoxGeometry(w, h, d).translate(x, y, z), color, surfaceClass);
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
  // Fit a rigid support plane to opposite wheels or four feet. The local
  // horizontal axes follow the same YXZ rotation used by near(). Do not
  // move the placement point, change yaw or register collision geometry.
  P.seatOnWalk = (K, item, halfWidth, halfDepth) => {
    if(!K.walkHeightAt)return;
    const c=Math.cos(item.yaw),s=Math.sin(item.yaw);
    const sample=(u,v)=>K.walkHeightAt(item.x+c*u+s*v,item.z-s*u+c*v);
    const a=sample(-halfWidth,-halfDepth),b=sample(-halfWidth,halfDepth);
    const d=halfWidth?sample(halfWidth,-halfDepth):a;
    const e=halfWidth?sample(halfWidth,halfDepth):b;
    if(!Number.isFinite(a+b+d+e))return;
    const sx=halfWidth?((d-a)+(e-b))/(4*halfWidth):0;
    const sz=((b-a)+(e-d))/(4*halfDepth);
    // Bound the tilt at kerbs where a rigid frame cannot meet all feet.
    const limit=Math.max(1,Math.hypot(sx,sz)/.20);
    item.tilt=-Math.atan(sz/limit);
    item.roll=Math.atan(sx*Math.cos(item.tilt)/limit);
    item.y=(a+b+d+e)*.25;
  };
  P.free = (K, x, z) => !K.buildingAt(x, z) && K.waterAt(x, z) === null;
  P.rng = (x, z) => {
    // 좌표를 섞어 씨앗을 고르게 퍼뜨리고 첫 값을 버린다(씨앗이 작으면 첫 값이 늘 0 가까이 나오던 문제)
    let h = Math.imul(Math.floor(x * 73) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(Math.floor(z * 191) + 0x632be5ab, 0xc2b2ae35);
    h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 13;
    let s = (Math.abs(h) % 2147483646) + 1;
    s = (s * 16807) % 2147483647;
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
      i.m = new T.Matrix4().compose(at.set(i.x, i.y, i.z), q.setFromEuler(e.set(i.tilt || 0, i.yaw || 0, i.roll || 0, "YXZ")), sc.set(s, s, s));
      if (i.color) i.c = new T.Color(i.color);
    }
    let last = null, wait = 0;
    function refill(p = K.camera.position) {
      const R2 = range * range;
      let n = 0;
      for (const i of items) {
        const dx = i.x - p.x, dz = i.z - p.z;
        if (dx * dx + dz * dz >= R2) continue;
        mesh.setMatrixAt(n, i.m);
        if (colored) mesh.setColorAt(n, i.c || WHITE);
        if (opts.variant) opts.variant.setX(n, i.variant);
        n++;
      }
      mesh.count = n;
      // Visible instances always occupy a contiguous prefix. A second
      // camera can refill it before the previous upload is consumed.
      function upload(attr) {
        attr.clearUpdateRanges();
        attr.addUpdateRange(0, n * attr.itemSize);
        attr.needsUpdate = true;
      }
      if (!n) return;
      upload(mesh.instanceMatrix);
      if (colored) upload(mesh.instanceColor);
      if (opts.variant) upload(opts.variant);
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
    // A still capture may use a separate camera without a game frame.
    // Retain the default player-camera behaviour for existing refill callers.
    mesh.userData.refreshForCamera = camera => { refill(camera.position); last = null; wait = 0; };
    return { mesh, refill, count: items.length };
  };
  // 걸어서 통과하지 못하는 소품 상자. K.buildingAt의 보행 판정(pedestrian=true)에만 더한다(design-chairs.js와 같은 방식).
  // box: {x, z, yaw, hw(앞뒤 직각 방향 반폭, 로컬 x), hd(로컬 z 반폭)}. 4m 격자로 찾는다.
  let grid = null;
  const SOLID = { prop: "campus-prop", b: {} };
  // 물새 산책길(campus-waterbirds.js) 3m 안 소품은 보행 충돌에서 뺀다(오리가 길에서 막혀 서식지를 벗어나지 않게, tests/population.js)
  let birdPath = null;
  const onBirdPath = (K, b) => {
    if (!birdPath) {
      const flock = K.waterbirds && K.waterbirds.flock;
      if (!flock) return false;
      birdPath = new Set();
      for (const bird of flock) {
        if (bird.swimming || !bird.path || !bird.path.getPointAt) continue;
        for (let i = 0; i <= 200; i++) { const q = bird.path.getPointAt(i / 200); birdPath.add(Math.round(q.x / 3) + ":" + Math.round(q.z / 3)); }
      }
    }
    const gx = Math.round(b.x / 3), gz = Math.round(b.z / 3);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (birdPath.has((gx + dx) + ":" + (gz + dz))) return true;
    return false;
  };
  // 이름 있는 보행 인물(K.combat.pedestrians의 route [a, b])의 곧은 산책길 1.5m 안 소품도 막지 않는다(tests/population.js)
  const onWalkRoute = (K, b) => {
    const people = K.combat && K.combat.pedestrians;
    if (!people) return false;
    const r = Math.hypot(b.hw || .5, b.hd || .5) + 1;
    for (const p of people) {
      const R = p.route; if (!R || R.length < 2 || !R[0] || !R[1]) continue;
      const [a, c] = R, dx = c[0] - a[0], dz = c[1] - a[1], L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((b.x - a[0]) * dx + (b.z - a[1]) * dz) / L2));
      if ((a[0] + dx * t - b.x) ** 2 + (a[1] + dz * t - b.z) ** 2 < r * r) return true;
    }
    return false;
  };
  P.solid = function (K, boxes) {
    boxes = boxes.filter(b => !onBirdPath(K, b) && !onWalkRoute(K, b));
    if (!grid) {
      grid = new Map();
      K.propBlocksStep = crossesSolid;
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
  // Sweep the player's step against nearby boxes, including thin shelter panels.
  function crossesSolid(x, z, nx, nz) {
    const dx = (nx-x)/2, dz = (nz-z)/2, mx = x+dx, mz = z+dz;
    const left = Math.floor(Math.min(x,nx)/4), right = Math.floor(Math.max(x,nx)/4);
    const top = Math.floor(Math.min(z,nz)/4), bottom = Math.floor(Math.max(z,nz)/4);
    for (let gx=left; gx<=right; gx++) for (let gz=top; gz<=bottom; gz++) {
      const boxes = grid.get(gx+":"+gz);
      if (!boxes) continue;
      for (const b of boxes) {
        const u=(mx-b.x)*b.c-(mz-b.z)*b.s, v=(mx-b.x)*b.s+(mz-b.z)*b.c;
        const du=dx*b.c-dz*b.s, dv=dx*b.s+dz*b.c;
        if (Math.abs(u)>=b.hw+Math.abs(du) || Math.abs(v)>=b.hd+Math.abs(dv)) continue;
        // Older saves may be inside a newly placed prop. Allow a step out.
        if (Math.abs(u-du)<b.hw && Math.abs(v-dv)<b.hd) continue;
        if (Math.abs(u*dv-v*du)<b.hw*Math.abs(dv)+b.hd*Math.abs(du)) return true;
      }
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
    return P.nearestSegment(list,x,z);
  };
  P.nearestSegment = function(list,x,z){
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
  // 늘 켜 둔 합친 메시를 칸으로 나눈다. 삼각형 무게중심으로 칸을 정하고, 칸의 범위 상자까지 거리로 켠다.
  P.chunks = function (K, geo, opts = {}) {
    const T = window.THREE, cell = opts.cell || 160, range = opts.range || 260;
    const pos = geo.attributes.position.array, nor = geo.attributes.normal.array, col = geo.attributes.color.array;
    const cells = new Map();
    for (let t = 0; t < pos.length; t += 9) {
      const cx = (pos[t] + pos[t + 3] + pos[t + 6]) / 3, cz = (pos[t + 2] + pos[t + 5] + pos[t + 8]) / 3;
      const key = Math.floor(cx / cell) + "," + Math.floor(cz / cell);
      let c = cells.get(key);
      if (!c) cells.set(key, c = []);
      c.push(t);
    }
    const meshes = [];
    for (const list of cells.values()) {
      const n = list.length * 9, P3 = new Float32Array(n), N3 = new Float32Array(n), C3 = new Float32Array(n);
      let o = 0, x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (const t of list) {
        P3.set(pos.subarray(t, t + 9), o); N3.set(nor.subarray(t, t + 9), o); C3.set(col.subarray(t, t + 9), o);
        for (let k = 0; k < 9; k += 3) { const x = pos[t + k], z = pos[t + k + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
        o += 9;
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(P3, 3)); g.setAttribute("normal", new T.BufferAttribute(N3, 3)); g.setAttribute("color", new T.BufferAttribute(C3, 3));
      g.computeBoundingSphere();
      const mesh = new T.Mesh(g, opts.material || P.material(T));
      mesh.name = opts.name || "campus-chunk"; mesh.castShadow = !!opts.castShadow; mesh.receiveShadow = true;
      mesh.userData.box = [x0, x1, z0, z1]; mesh.visible = false;
      K.scene.add(mesh); meshes.push(mesh);
    }
    geo.dispose();
    let wait = 0;
    const update = () => {
      const p = K.camera.position;
      for (const m of meshes) {
        const [x0, x1, z0, z1] = m.userData.box, dx = Math.max(x0 - p.x, 0, p.x - x1), dz = Math.max(z0 - p.z, 0, p.z - z1);
        m.visible = dx * dx + dz * dz < range * range;
      }
    };
    K.onFrame(dt => { wait -= dt; if (wait > 0) return; wait = .5; update(); });
    return meshes;
  };
  // 앞 모듈이 내보낸 소품 자리와 겹치는지. 모듈 순서대로 쌓이므로 뒤 모듈이 확인한다.
  P.season = function (K) {
    const c = K && K.clock && K.clock.calendar, now = new Date();
    const month = c ? c.month : now.getMonth() + 1, date = c ? c.date : now.getDate();
    return { month, date, season: month >= 3 && month <= 5 ? "spring" : month >= 6 && month <= 8 ? "summer" : month >= 9 && month <= 11 ? "autumn" : "winter" };
  };
  P.crowded = function (K, x, z, r = .9) {
    const r2 = r * r, lists = [];
    const sf = K.streetFurniture && K.streetFurniture.list; if (sf) lists.push(sf.benches, sf.bins, sf.signs);
    const ct = K.cafeTerraces && K.cafeTerraces.list; if (ct) lists.push(ct.tables, ct.machines);
    if (K.entrancePlanters) lists.push(K.entrancePlanters.list);
    const rf = K.roadFixtures && K.roadFixtures.list; if (rf) for (const k in rf) lists.push(rf[k]);
    if (K.signposts) lists.push(K.signposts.posts);
    if (K.safetyPoles) lists.push(K.safetyPoles.poles);
    if (K.mapBoards) lists.push(K.mapBoards.sites);
    if (K.noticeBoards) lists.push(K.noticeBoards.sites);
    // 뒤에 생긴 소품들(순서대로 쌓이므로 먼저 놓인 것만 보인다)
    if (K.plazaPlanters) lists.push(K.plazaPlanters.items);
    if (K.outdoorGym) lists.push(K.outdoorGym.spots);
    if (K.lawnSigns) lists.push(K.lawnSigns.signs);
    if (K.bikeShare) lists.push(K.bikeShare.spots);
    if (K.deliveryPickup) lists.push(K.deliveryPickup.spots);
    if (K.deicingBoxes) lists.push(K.deicingBoxes.boxes);
    if (K.assemblyPoints) lists.push(K.assemblyPoints.signs);
    for (const l of lists) if (l) for (const o of l) if ((o.x - x) ** 2 + (o.z - z) ** 2 < r2) return true;
    return false;
  };
})();
