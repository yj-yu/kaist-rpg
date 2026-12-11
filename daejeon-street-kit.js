/* Shared street geometry for the streamed Daejeon tiles.
   One cross-section (carriageway, curb, sidewalk, median) per road so that the
   road renderer, street trees and street props agree on where the sidewalk is.
   Widths follow typical Korean urban road sections (도로의 구조·시설 기준에 관한 규칙
   보도 최소 2m, 간선 보도 3~5m). Individual streets are estimates unless a layer
   has surveyed data. Layers register with window.KaistDaejeonLayers (daejeon-city.js). */
(function () {
  "use strict";
  const TYPES = ["residential", "unclassified", "tertiary", "secondary", "primary", "motorway"];
  const WIDTHS = { motorway: 12, primary: 10, secondary: 8, tertiary: 6, residential: 4.5 };
  const BRIDGE = 1;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // Cross-section of one road record from a Daejeon tile.
  function profile(road) {
    const found = TYPES.indexOf(road.t);
    const rank = found < 0 ? 1 : found;
    const type = TYPES[rank];
    let width = clamp(road.tags?.width > 0 ? road.tags.width : WIDTHS[type] || 4.5, 2.8, 28);
    const bridge = !!(road.sourceFlags & BRIDGE);
    // 지하차도, 터널 조각(tools/add_daejeon_ngii_bridges.py --kind): 보도와 화단 없이 옹벽 사이로 내려간다.
    const sunk = road.sunkKind || "";
    const motorway = type === "motorway";
    let sidewalk = 0;
    if (!motorway) {
      if (type === "primary") sidewalk = width >= 20 ? 4.5 : 3.5;
      else if (type === "secondary") sidewalk = width >= 16 ? 3.5 : 3;
      else if (type === "tertiary") sidewalk = width >= 9 ? 2.5 : width >= 6.5 ? 1.8 : 0;
      else if (type === "residential" && width >= 10) sidewalk = 2;
    }
    if (bridge) sidewalk = Math.min(sidewalk, 1.8);
    if (sunk) sidewalk = 0;
    // Raised planted median on wide urban arterials (대덕대로, 계룡로, 한밭대로 등), painted
    // double centre line otherwise.
    // 거리뷰(둔산로, 둔산중로, 문예로, 중앙로 등 폭 20~28 m 간선)는 대부분 화단 없이 겹 황색선 위에
    // 무단횡단 방지 울타리나 시선유도봉을 세운다. 화단 분리대는 30 m 넘는 대로에만 둔다.
    let median = !motorway && !bridge && rank >= 3 && width >= 30 ? 3 : 0;
    // Surveyed corridor data (street view, OSM lanes) overrides the estimates.
    // window.KaistDaejeonCorridors.forRoad(id) → {lanes (per direction), median:{type,width},
    // sidewalk:{width,paving}, trees:{species,spacing,side}, lamp, brt, underpass, elevated}
    // 국가기본공간정보로 잘라 낸 다리 조각(id~bN)은 원래 도로의 단면을 따른다.
    const corridor = window.KaistDaejeonCorridors?.forRoad?.(String(road.id).replace(/~b\d+$/, "")) || null;
    if (corridor?.sidewalk && Number.isFinite(corridor.sidewalk.width) && !sunk) sidewalk = clamp(corridor.sidewalk.width, 0, 8);
    const LINE = { none: 1, fence: 1, barrier: 1, guardrail: 1, posts: 1, delineator: 1, line: 1, paint: 1, painted: 1 };
    const ctype = corridor?.median?.type;
    if (ctype in LINE) median = 0;
    else if (corridor?.median && Number.isFinite(corridor.median.width)) median = clamp(corridor.median.width, 0, 12);
    if (sunk) median = 0;
    // Surveyed lane counts widen carriageways that the source map under-reports (한밭대로 ~40 m).
    if (corridor?.lanes > 0 && !bridge) width = Math.max(width, Math.min(50, 2 * corridor.lanes * 3.3 + median + .8));
    // Lanes of about 3.3 m per direction after the median and gutters.
    const perDir = corridor?.lanes > 0 ? corridor.lanes : Math.max(1, Math.round((width / 2 - median / 2 - .35) / 3.3));
    const lanes = motorway && !(corridor?.lanes > 0) ? Math.max(2, 2 * Math.round(width / 7.2)) : width >= 6.2 || corridor?.lanes ? 2 * perDir : 1;
    const tree = corridor?.trees ? corridor.trees.side !== "none" && sidewalk >= 1.5 : sidewalk >= 2.5;
    // 분리대 없는 4차로 넘는 간선의 가운데 시설: "fence"(무단횡단 방지 울타리), "posts"(시선유도봉), "none".
    let centre = "none";
    if (!median && !motorway && !bridge && !sunk && lanes >= 4 && rank >= 3) {
      if (ctype === "fence" || ctype === "barrier" || ctype === "guardrail") centre = "fence";
      else if (ctype === "posts" || ctype === "delineator") centre = "posts";
      else if (!(ctype in LINE)) { const h = idHash(road.id, road.p?.[0]); centre = h < .55 ? "fence" : h < .85 ? "posts" : "none"; }
    }
    return { type, rank, width, half: width / 2, sidewalk, median, centre, lanes, bridge, sunk, motorway,
      tree, lit: corridor?.lamp ? corridor.lamp !== "none" : rank >= 2, corridor };
  }
  // Same value for every tile piece of one road (ids are shared across tiles).
  function idHash(id, p) {
    if (id == null) return p ? hash(Math.round(p[0] / 50), Math.round(p[1] / 50), 9) : .5;
    let h = 2166136261;
    for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return ((h >>> 0) % 10007) / 10007;
  }

  // Polyline runs with cumulative distance.
  function runs(points, start = 0) {
    const out = [];
    let distance = start;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
      if (length < .01) continue;
      out.push({ a, b, dx: dx / length, dz: dz / length, nx: -dz / length, nz: dx / length, length, distance });
      distance += length;
    }
    return out;
  }

  // Distance from (x,z) to segment ab, with t along it.
  function segment(x, z, a, b) {
    const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
    const t = l2 ? clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l2, 0, 1) : 0;
    return { d: Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz), t };
  }

  // Per-tile helper: carriageway index and junctions. Cached on the tile data.
  function streets(data, tx, tz, size) {
    if (data.__streets) return data.__streets;
    const CELL = 16, grid = new Map(), key = (i, j) => i * 100003 + j;
    const list = data.r.map(road => ({ road, prof: profile(road), runs: runs(road.p, road.offset || 0) }));
    for (const s of list) {
      const m = s.prof.half + s.prof.sidewalk + s.prof.median + 1;
      for (const run of s.runs) {
        const x0 = Math.min(run.a[0], run.b[0]) - m, x1 = Math.max(run.a[0], run.b[0]) + m;
        const z0 = Math.min(run.a[1], run.b[1]) - m, z1 = Math.max(run.a[1], run.b[1]) + m;
        for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++)
          for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) {
            const k = key(i, j);
            if (!grid.has(k)) grid.set(k, []);
            grid.get(k).push({ s, run });
          }
      }
    }
    const near = (x, z) => grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || [];
    // Is (x,z) on a carriageway (pad metres beyond its edge)? Optionally ignore one road.
    function onCarriageway(x, z, pad = 0, ignore) {
      for (const { s, run } of near(x, z)) {
        if (s.road === ignore || s.prof.bridge) continue;
        if (segment(x, z, run.a, run.b).d < s.prof.half + pad) return s;
      }
      return null;
    }
    // Is (x,z) inside any road's sidewalk band (curb to back of walk)?
    function onSidewalk(x, z) {
      for (const { s, run } of near(x, z)) {
        if (!s.prof.sidewalk) continue;
        const d = segment(x, z, run.a, run.b).d;
        if (d >= s.prof.half && d <= s.prof.half + s.prof.sidewalk) return s;
      }
      return null;
    }
    // Junctions: road ends that meet another road (not at the tile border).
    const x0 = tx * size, z0 = tz * size, junctions = [];
    const border = p => p[0] - x0 < .6 || x0 + size - p[0] < .6 || p[1] - z0 < .6 || z0 + size - p[1] < .6;
    for (const s of list) {
      for (const end of [s.road.p[0], s.road.p.at(-1)]) {
        if (border(end)) continue;
        let hit = junctions.find(j => Math.hypot(j.x - end[0], j.z - end[1]) < 4);
        if (!hit) { hit = { x: end[0], z: end[1], roads: [], radius: 0 }; junctions.push(hit); }
        if (!hit.roads.includes(s)) hit.roads.push(s);
        hit.radius = Math.max(hit.radius, s.prof.half);
      }
    }
    // A road end touching the middle of another road is a T junction.
    for (const j of junctions) {
      for (const { s, run } of near(j.x, j.z)) {
        if (j.roads.includes(s)) continue;
        if (segment(j.x, j.z, run.a, run.b).d < s.prof.half + .5) { j.roads.push(s); j.radius = Math.max(j.radius, s.prof.half); }
      }
    }
    // Underpass and tunnel pieces stay in `near` (props keep off them) but get no props of their own.
    const result = { list: list.filter(s => !s.prof.sunk), near, onCarriageway, onSidewalk, junctions: junctions.filter(j => j.roads.length >= 2) };
    Object.defineProperty(data, "__streets", { value: result, enumerable: false });
    return result;
  }

  // Walk a road side at a fixed lateral offset, calling fn every `spacing` metres.
  // skipEnds keeps clear of junction mouths. fn(x, z, dirX, dirZ, run, distance).
  function along(s, offset, spacing, fn, { phase = 0, skipEnds = 0 } = {}) {
    const total = s.runs.reduce((a, r) => a + r.length, 0);
    let walked = 0, next = phase + skipEnds;
    for (const run of s.runs) {
      while (next <= walked + run.length && next <= total - skipEnds) {
        const t = (next - walked) / run.length;
        const x = run.a[0] + (run.b[0] - run.a[0]) * t + run.nx * offset;
        const z = run.a[1] + (run.b[1] - run.a[1]) * t + run.nz * offset;
        fn(x, z, run.dx, run.dz, run, next);
        next += spacing;
      }
      walked += run.length;
    }
  }

  // Deterministic hash of a position.
  const hash = (x, z, salt = 0) => {
    const v = Math.sin(Math.round(x * 2) * 12.9898 + Math.round(z * 2) * 78.233 + salt * 37.719) * 43758.5453;
    return v - Math.floor(v);
  };

  // Shared materials survive tile disposal (daejeon-city.js dispose()).
  function shared(material) {
    material.userData.shared = true;
    return material;
  }

  window.KaistDaejeonLayers = window.KaistDaejeonLayers || [];
  window.KaistDaejeonStreet = { profile, runs, segment, streets, along, hash, shared, TYPES };
})();
