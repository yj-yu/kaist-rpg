/* 대전 도시 건물 덮어쓰기 공용 등록부. 구역마다 파일 하나(daejeon-dunsan.js 등)가
   KaistDaejeonModels.register({models, heights})를 부른다. daejeon-buildings.js가 스트리밍 타일을
   그릴 때 등록된 건물만 손으로 적은 모델(models)로 그리거나 높이와 층수만(heights) 고친다.
   찾는 법: 지도 id가 먼저, 없으면 at(실제 위도, 경도)이 들어가는 외곽선. 보행 외곽선은 그대로.
   쓰는 법은 docs/realism/dunsan-buildings.md. */
(function () {
  "use strict";
  if (window.KaistDaejeonModels) return;

  const models = Object.create(null), heights = Object.create(null);

  /* 좌표계: 원점 (ox,oz), 각도 a 방향이 지역 u축, 그 왼쪽 90도가 v축(지도 z와 같은 손잡이).
     y는 건물 1층 바닥(grade) 기준. */
  const colors = new Map();
  const ownPalette = hex => {
    if (!colors.has(hex)) colors.set(hex, {r: (hex >> 16 & 255) / 255, g: (hex >> 8 & 255) / 255, b: (hex & 255) / 255});
    return colors.get(hex);
  };
  function frame(out, palette, ox, oz, a, grade) {
    palette = palette || ownPalette;
    const cu = Math.cos(a), su = Math.sin(a);
    const world = (u, y, v) => [ox + u * cu - v * su, grade + y, oz + u * su + v * cu];
    function quad(points, color, normal) {
      const p = points.map(q => world(...q));
      let nx, ny, nz;
      if (normal) {
        const [lu, ly, lv] = normal;
        nx = lu * cu - lv * su; ny = ly; nz = lu * su + lv * cu;
      } else {
        // Same handedness as the triangle winding below (first, i+1, i).
        const [a0, c0, b0] = p;
        const ux = b0[0] - a0[0], uy = b0[1] - a0[1], uz = b0[2] - a0[2];
        const vx = c0[0] - a0[0], vy = c0[1] - a0[1], vz = c0[2] - a0[2];
        nx = uy * vz - uz * vy; ny = uz * vx - ux * vz; nz = ux * vy - uy * vx;
      }
      const len = Math.hypot(nx, ny, nz) || 1;
      const tint = palette(color);
      // Two batch styles: per-vertex tint (vertex(..., tint)) or a current style (style([r,g,b])).
      const put = out.style ? (q => out.vertex(...q, nx / len, ny / len, nz / len))
        : (q => out.vertex(...q, nx / len, ny / len, nz / len, tint));
      if (out.style) out.style([tint.r, tint.g, tint.b]);
      const first = put(p[0]);
      for (const q of p.slice(1)) put(q);
      for (let i = 1; i < p.length - 1; i++) out.index.push(first, first + i + 1, first + i);
    }
    // Axis-aligned box in the local frame. Faces are wound so they point outward.
    function box(u0, u1, y0, y1, v0, v1, color, top = color, bottom = false) {
      if (u1 <= u0 || y1 <= y0 || v1 <= v0) return;
      quad([[u0, y0, v0], [u1, y0, v0], [u1, y1, v0], [u0, y1, v0]], color, [0, 0, -1]);
      quad([[u1, y0, v1], [u0, y0, v1], [u0, y1, v1], [u1, y1, v1]], color, [0, 0, 1]);
      quad([[u1, y0, v0], [u1, y0, v1], [u1, y1, v1], [u1, y1, v0]], color, [1, 0, 0]);
      quad([[u0, y0, v1], [u0, y0, v0], [u0, y1, v0], [u0, y1, v1]], color, [-1, 0, 0]);
      if (top) quad([[u0, y1, v0], [u1, y1, v0], [u1, y1, v1], [u0, y1, v1]], top, [0, 1, 0]);
      if (bottom) quad([[u0, y0, v1], [u1, y0, v1], [u1, y0, v0], [u0, y0, v0]], bottom, [0, -1, 0]);
    }
    /* A flat panel on one side of a box: side is "-v","+v","-u","+u". s0..s1 runs along the
       face from left to right as seen from outside. depth pushes it out from the wall. */
    function panel(side, plane, s0, s1, y0, y1, depth, color) {
      if (s1 <= s0 || y1 <= y0) return;
      const d = depth;
      if (side === "-v") quad([[s0, y0, plane - d], [s1, y0, plane - d], [s1, y1, plane - d], [s0, y1, plane - d]], color, [0, 0, -1]);
      else if (side === "+v") quad([[-s0, y0, plane + d], [-s1, y0, plane + d], [-s1, y1, plane + d], [-s0, y1, plane + d]], color, [0, 0, 1]);
      else if (side === "+u") quad([[plane + d, y0, s0], [plane + d, y0, s1], [plane + d, y1, s1], [plane + d, y1, s0]], color, [1, 0, 0]);
      else quad([[plane - d, y0, -s0], [plane - d, y0, -s1], [plane - d, y1, -s1], [plane - d, y1, -s0]], color, [-1, 0, 0]);
    }
    /* Repeating windows: cols x rows cells between s0..s1 and y0..y1, each filled fx, fy. */
    function grid(side, plane, s0, s1, y0, y1, cols, rows, fx, fy, depth, color, skip) {
      const pitch = (s1 - s0) / cols, rise = (y1 - y0) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (skip && skip(c, r)) continue;
        const s = s0 + pitch * (c + (1 - fx) / 2), y = y0 + rise * (r + (1 - fy) / 2);
        panel(side, plane, s, s + pitch * fx, y, y + rise * fy, depth, color);
      }
    }
    /* Faces of a box [u0,u1]x[v0,v1] seen from outside, with signed s ranges for panel(). */
    function sides(u0, u1, v0, v1) {
      return [
        {side:"-v", plane:v0, s0:u0, s1:u1},
        {side:"+u", plane:u1, s0:v0, s1:v1},
        {side:"+v", plane:v1, s0:-u1, s1:-u0},
        {side:"-u", plane:u0, s0:-v1, s1:-v0}
      ];
    }
    return {world, quad, box, panel, grid, sides};
  }

  // Shared helpers that read a mapped outline.
  function edgesOf(p) {
    return p.map(([x, z], i) => {
      const [ex, ez] = p[(i + 1) % p.length], dx = ex - x, dz = ez - z, len = Math.hypot(dx, dz);
      return {x, z, ex, ez, len, a: Math.atan2(dz, dx)};
    }).filter(e => e.len > .05);
  }
  /* Rectangle that fits the outline in a frame aligned with its longest edge. */
  function fit(p, angle) {
    const e = edgesOf(p);
    const a = angle ?? e.reduce((m, q) => q.len > m.len ? q : m).a;
    const cu = Math.cos(a), su = Math.sin(a);
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const [x, z] of p) {
      const u = x * cu + z * su, v = -x * su + z * cu;
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
    }
    const ou = (u0 + u1) / 2, ov = (v0 + v1) / 2;
    return {a, cx: ou * cu - ov * su, cz: ou * su + ov * cu, w: u1 - u0, d: v1 - v0};
  }


  const project = ([lat, lon]) => [(lon - 127.361) * 111320 * Math.cos(36.37 * Math.PI / 180), (36.37 - lat) * 110574];
  function inside(x, z, ring) {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[j];
      if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) hit = !hit;
    }
    return hit;
  }
  /* Overrides are keyed by the current map id, and by a surveyed point for a rebuilt map.
     A point matches a footprint that contains it and is big enough to be that building. */
  let located = [], ids = new Map();
  function reindex() {
    ids = new Map([...Object.entries(heights), ...Object.entries(models)]);
    located = [...ids.values()].filter(m => m.at).map(m => ({m, xz: project(m.at)}));
  }
  /* Add overrides from an area file: {models:{id:{name,at,minHeight,floors,height,build}},
     heights:{id:{name,at,floors?,height?,appearance?}}, extras:[...], clear:[ring]}. Later registrations replace the same id. */
  function register({models: more = {}, heights: fixes = {}, extras: added = [], clear = []} = {}) {
    Object.assign(models, more);
    Object.assign(heights, fixes);
    for (const e of added) addExtra(e);
    for (const ring of clear) clearRings.push(ring.map(q => project(q)));
    reindex();
  }
  /* Buildings missing from the source map: {id, ring:[[위도,경도],...] (or p in game x,z), h, fl, style}.
     They join the streamed tile that holds their centre and go through the same renderer, so a
     model registered for the same id (or at) draws them and walking collision follows the ring. (#153) */
  const extraList = [];
  function addExtra(e) {
    const p = e.p || e.ring.map(([lat, lon]) => project([lat, lon]).map(v => Math.round(v * 10) / 10));
    const c = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
    const old = extraList.findIndex(q => q.id === e.id);
    const b = {id: e.id, p, c, h: e.h, fl: e.fl, style: e.style || "shop"};
    if (old >= 0) extraList[old] = b; else extraList.push(b);
  }
  /* Areas whose source buildings are gone (demolished, rebuilt): clear:[[[위도,경도],...]] drops
     every source footprint whose centre lies inside, so an extras building can stand there. */
  const clearRings = [];
  function cleared(b) {
    while (queued < queue.length) register(queue[queued++]);
    if (!clearRings.length || !b.p?.length) return false;
    const c = b.c || [b.p.reduce((s, q) => s + q[0], 0) / b.p.length, b.p.reduce((s, q) => s + q[1], 0) / b.p.length];
    return clearRings.some(r => inside(c[0], c[1], r));
  }
  function extras(tx, tz, size) {
    while (queued < queue.length) register(queue[queued++]);
    return extraList.filter(b => Math.floor(b.c[0] / size) === tx && Math.floor(b.c[1] / size) === tz);
  }
  /* Area files may also push {models, heights} to window.KaistCityOverrides before or after
     this file loads; pending entries are registered on the next lookup. */
  const queue = window.KaistCityOverrides || (window.KaistCityOverrides = []);
  let queued = 0;
  function find(b) {
    while (queued < queue.length) register(queue[queued++]);
    const byId = ids.get(b.id);
    if (byId) return byId;
    if (!b.p || b.p.length < 3) return null;
    for (const {m, xz: [x, z]} of located) {
      if (Math.abs((b.c?.[0] ?? b.p[0][0]) - x) > 120 || Math.abs((b.c?.[1] ?? b.p[0][1]) - z) > 120) continue;
      if ((b.h ?? 0) >= (m.minHeight ?? 0) && inside(x, z, b.p)) return m;
    }
    return null;
  }

  function adjust(b) {
    const fix = find(b);
    if (!fix) return b;
    // 높이나 층수가 없는 항목은 지도값을 그대로 두고, appearance(wallColor, roofColor 등)는 지도값 위에 덮는다.
    const out = Object.assign({}, b, {h: fix.height ?? b.h, fl: fix.floors ?? b.fl});
    if (fix.appearance) out.appearance = Object.assign({}, b.appearance, fix.appearance);
    return out;
  }

  /* Called by daejeon-buildings.js for each streamed building. ctx: {out, palette?, p, grade, base,
     detail, hAt}. out is the tile batch: vertex(x,y,z,nx,ny,nz[,tint]) and index[], optionally style(rgb). Returns the top height when
     the model was drawn, or 0 to fall back to the generic shell. */
  const failed = new WeakSet();
  function build(b, ctx) {
    const model = find(b);
    if (!model?.build) return 0;
    /* The city DEM still holds some roof and canopy heights, which raise mounds under big
       footprints. Like campus-realism, sit the ground floor on a low share of the edge samples
       rather than on the highest one. */
    const samples = [];
    for (const e of edgesOf(ctx.p)) {
      const n = Math.max(1, Math.ceil(e.len / 6));
      for (let i = 0; i < n; i++) {
        const t = (i + .5) / n, h = ctx.hAt ? ctx.hAt(e.x + (e.ex - e.x) * t, e.z + (e.ez - e.z) * t) : ctx.grade;
        if (Number.isFinite(h)) samples.push(h);
      }
    }
    samples.sort((a, b) => a - b);
    // gradeQuantile: 길이 비탈진 곳은 모델마다 기준을 바꾼다(1이면 가장 높은 표본, 0이면 가장 낮은 표본).
    const q = Math.min(1, Math.max(0, model.gradeQuantile ?? .25));
    const grade = samples.length ? samples[Math.min(samples.length - 1, Math.floor(samples.length * q))] : ctx.grade;
    const world = frame(ctx.out, ctx.palette, 0, 0, 0, grade);
    // Edges of the mapped outline with their outward normal (outline is counterclockwise).
    const edges = edgesOf(ctx.p).map(e => ({...e, ux: (e.ex - e.x) / e.len, uz: (e.ez - e.z) / e.len,
      nx: (e.ez - e.z) / e.len, nz: -(e.ex - e.x) / e.len}));
    /* Panel on an outline edge: s0..s1 metres along it, y above the ground floor, pushed out by depth. */
    function edgePanel(e, s0, s1, y0, y1, depth, color) {
      if (s1 <= s0 || y1 <= y0) return;
      const at = s => [e.x + e.ux * s + e.nx * depth, e.z + e.uz * s + e.nz * depth];
      const [ax, az] = at(s0), [bx, bz] = at(s1);
      world.quad([[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], color, [e.nx, 0, e.nz]);
    }
    function roof(y, color, ring = ctx.p) {
      const T = window.THREE, flat = ring.map(([x, z]) => new T.Vector2(x, z));
      for (const [i, j, k] of T.ShapeUtils.triangulateShape(flat, []))
        world.quad([[ring[i][0], y, ring[i][1]], [ring[j][0], y, ring[j][1]], [ring[k][0], y, ring[k][1]]], color, [0, 1, 0]);
    }
    let top;
    try {
      top = model.build({
        p: ctx.p,
        frame: (ox, oz, a, lift = 0) => frame(ctx.out, ctx.palette, ox, oz, a, grade + lift),
        grade,
        detail: ctx.detail,
        edges, edgePanel, roof,
        walls(y0, y1, color, depth = 0) { for (const e of edges) edgePanel(e, 0, e.len, y0, y1, depth, color); }
      });
    } catch (err) {
      // 모델 하나가 깨져도 타일 전체를 잃지 않게 기본 외벽으로 돌아간다.
      if (!failed.has(model)) { failed.add(model); console.warn("city model failed", b.id, err); }
      return 0;
    }
    // Close the gap between the lowest terrain point and the ground floor.
    if (grade - ctx.base > .05) {
      const skirt = frame(ctx.out, ctx.palette, 0, 0, 0, 0);
      for (const e of edgesOf(ctx.p)) {
        skirt.quad([[e.x, ctx.base, e.z], [e.ex, ctx.base, e.ez], [e.ex, grade, e.ez], [e.x, grade, e.z]], 0x8f8d86);
      }
    }
    return grade + (top || model.height || b.h);
  }

  const api = {models, heights, register, extras, cleared, find, adjust, build, frame, fit, edgesOf};
  window.KaistDaejeonModels = window.KaistCityModels = api;
})();
