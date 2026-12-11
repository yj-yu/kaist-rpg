/* Road markings for the streamed Daejeon tiles: zebra crosswalks (횡단보도), stop lines (정지선),
   lane arrows (진행방향 표시) and yellow tactile paving (점자블록) at crosswalk ends.
   Junction-mouth crosswalks come from daejeon-roads.js (where a road with sidewalks meets another);
   mid-block crossings come from Overture crossing points in the "street" tile layer
   (© OpenStreetMap contributors via Overture Maps). Positions follow common Korean practice:
   crosswalk 4 to 6 m wide with 50 cm bars, stop line 2 m before it. */
(function () {
  "use strict";
  const layers = window.KaistDaejeonLayers = window.KaistDaejeonLayers || [];
  let streetKeys = null;

  // Fallback loader, used only while no layer named "street" is registered.
  function loadStreet(root, key) {
    streetKeys ??= fetch(new URL("street/index.json", root)).then(r => r.ok ? r.json() : null)
      .then(j => new Set(j?.keys || [])).catch(() => new Set());
    return streetKeys.then(keys => keys.has(key)
      ? fetch(new URL("street/" + key + ".json", root)).then(r => r.ok ? r.json() : null).catch(() => null) : null);
  }

  const SHAPES = {
    straight: [[[0, -.15], [3.2, -.15], [3.2, .15], [0, .15]], [[3.2, -.5], [4.8, 0], [3.2, .5]]],
    left: [[[0, -.15], [2.35, -.15], [2.35, .15], [0, .15]], [[2.0, -.15], [2.0, -1.05], [2.35, -1.05], [2.35, -.15]],
      [[1.6, -1.05], [2.175, -1.75], [2.75, -1.05]]],
  };
  SHAPES.right = SHAPES.left.map(p => p.map(([u, v]) => [u, -v]));
  SHAPES.straightLeft = [...SHAPES.straight, ...SHAPES.left.slice(1)];
  SHAPES.straightRight = [...SHAPES.straight, ...SHAPES.right.slice(1)];

  function build(ctx, street) {
    const { items, mouths, ground, colors: P, SURF, LIFT, PAINT, KERB, NONE } = ctx;
    const W = ctx.writer(), lift = LIFT + PAINT * 2;
    const poly = pts => pts.map(([x, z]) => ({ x, z, f: NONE }));

    function frame(it, s) {
      const p = ctx.pointAt(it, s), r = p.run;
      return { x: p.x, z: p.z, dx: r.dx, dz: r.dz, nx: r.nx, nz: r.nz };
    }
    // Rectangle along the road between distances s0,s1 and lateral lo,hi.
    function patch(it, s0, s1, lo, hi, color, surf, h = lift, cutJunctions = false) {
      const a = frame(it, Math.min(s0, s1)), b = frame(it, Math.max(s0, s1));
      const shape = poly([[a.x + a.nx * lo, a.z + a.nz * lo], [a.x + a.nx * hi, a.z + a.nz * hi],
        [b.x + a.nx * hi, b.z + a.nz * hi], [b.x + a.nx * lo, b.z + a.nz * lo]]);
      const pieces = cutJunctions ? ctx.cut(it, ctx.pointAt(it, s0).run, shape, () => 0, NONE) : [shape];
      for (const piece of pieces) W.fan(2, piece, ground, h, color, surf);
    }

    // Zebra across the whole carriageway between s0 and s1, tactile strips at both ends.
    function zebra(it, s0, s1) {
      const { half, median, sidewalk } = it.prof;
      for (let l = -half + .35; l + .5 <= half - .3; l += 1) {
        if (median && l + .5 > -median / 2 && l < median / 2) continue;
        patch(it, s0, s1, l, l + .5, P.paint, SURF.paint);
      }
      if (sidewalk > 1) for (const side of [-1, 1]) {
        const a = half + .5, b = half + .9;
        patch(it, s0 + .3 * Math.sign(s1 - s0), s1 - .3 * Math.sign(s1 - s0), side * a, side * b, P.tactile, SURF.tactile,
          LIFT + KERB + .014, true);
      }
    }

    function stopLine(it, s, sigma, side) {
      const { half, median } = it.prof, inner = median ? median / 2 : .3;
      const lo = side < 0 ? -half + .3 : inner, hi = side < 0 ? -inner : half - .3;
      patch(it, s, s + sigma * .45, lo, hi, P.paint, SURF.paint);
    }

    function arrows(it, s, sigma, side) {
      const { half, median, lanes, rank } = it.prof;
      const perDir = Math.floor(lanes / 2);
      if (rank < 3 || perDir < 2) return;
      const inner = median ? median / 2 + .3 : .3, laneW = (half - inner - .35) / perDir;
      for (const back of [4, 34]) {
        const f = frame(it, s + sigma * (back + 4.8));
        if (s + sigma * (back + 5) < 0 || s + sigma * (back + 5) > it.total) continue;
        const tx = -sigma * f.dx, tz = -sigma * f.dz, rx = -tz, rz = tx;
        for (let k = 0; k < perDir; k++) {
          const kind = k === 0 ? (perDir >= 3 ? "left" : "straightLeft") : k === perDir - 1 ? "straightRight" : "straight";
          const lat = side * (inner + (k + .5) * laneW);
          const bx = f.x + f.nx * lat, bz = f.z + f.nz * lat;
          for (const shape of SHAPES[kind]) {
            W.fan(2, poly(shape.map(([u, v]) => [bx + tx * u + rx * v, bz + tz * u + rz * v])), ground, lift, P.paint, SURF.paint);
          }
        }
      }
    }

    for (const m of mouths) {
      const { it, s, sigma, c0, c1, stop, side } = m;
      zebra(it, s + sigma * c0, s + sigma * c1);
      stopLine(it, s + sigma * stop, sigma, side);
      arrows(it, s + sigma * (stop + .45), sigma, side);
    }

    // Gutter inlets (빗물받이) along the curbs and manhole covers in the lanes.
    const hash = window.KaistDaejeonStreet.hash;
    for (const it of items) {
      const { prof } = it;
      if (prof.bridge || prof.motorway) continue;
      if (prof.sidewalk > 0) for (const side of [-1, 1]) {
        for (let s = 12 + hash(it.runs[0].a[0], it.runs[0].a[1], side) * 20; s < it.total - 2; s += 28) {
          const lat = side * (prof.half - .3);
          const p = frame(it, s);
          if (it.junctions.some(j => Math.abs(s - j.s) < j.hB / j.sin + j.R + 2)) continue;
          if (mouths.some(m => m.it === it && Math.abs(s - (m.s + m.sigma * (m.c0 + m.c1) / 2)) < (m.c1 - m.c0) / 2 + 1)) continue;
          const shape = poly([[-.45, -.22], [.45, -.22], [.45, .22], [-.45, .22]].map(([u, v]) =>
            [p.x + p.dx * u + p.nx * (lat + v), p.z + p.dz * u + p.nz * (lat + v)]));
          W.fan(2, shape, ground, lift - .004, P.iron, SURF.grate);
        }
      }
      if (prof.width >= 6) for (let s = 20 + hash(it.runs[0].a[1], it.runs[0].a[0], 3) * 40; s < it.total - 2; s += 47) {
        if (it.junctions.some(j => Math.abs(s - j.s) < j.hB / j.sin)) continue;
        const p = frame(it, s), lanes = Math.max(1, prof.lanes);
        const lane = Math.floor(hash(p.x, p.z, 9) * lanes), w = (prof.width - (prof.median || 0)) / lanes;
        let lat = -prof.half + (lane + .5) * w;
        if (prof.median && lat > -prof.median / 2) lat += prof.median;
        if (Math.abs(lat) > prof.half - .6) continue;
        const pts = [];
        for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; pts.push([p.x + p.nx * lat + Math.cos(a) * .33, p.z + p.nz * lat + Math.sin(a) * .33]); }
        W.fan(2, poly(pts), ground, lift - .006, P.iron, SURF.concrete);
      }
    }

    // Mid-block crossings from Overture points.
    const placed = [];
    for (const [x, z, signal] of street?.x || []) {
      if (placed.some(p => Math.hypot(p[0] - x, p[1] - z) < 9)) continue;
      let best = null;
      for (const it of items) {
        if (it.prof.bridge || it.prof.motorway || it.prof.width < 5.5) continue;
        for (const run of it.runs) {
          const px = x - run.a[0], pz = z - run.a[1], t = px * run.dx + pz * run.dz, d = Math.abs(px * run.nx + pz * run.nz);
          if (t < 0 || t > run.length || d > it.prof.half + 1.5) continue;
          if (!best || d < best.d) best = { it, s: run.s0 + t, d };
        }
      }
      if (!best) continue;
      const { it, s } = best;
      if (it.junctions.some(j => Math.abs(s - j.s) < j.hB / j.sin + 14)) continue;
      const cw = ctx.cwWidth(it.prof), h = cw / 2;
      if (s - h - 3 < 0 || s + h + 3 > it.total) continue;
      placed.push([x, z]);
      zebra(it, s - h, s + h);
      if (signal || it.prof.rank >= 3) {
        stopLine(it, s + h + 2, 1, -1);
        stopLine(it, s - h - 2, -1, 1);
      }
    }
    return W.mesh("daejeon-road-marks");
  }

  layers.push({
    name: "roadmarks",
    load({ root, key }) {
      if (layers.some(l => l.name === "street")) return null;
      return loadStreet(root, key);
    },
    build({ tile, roads, extra }) {
      const ctx = roads?.ctx;
      if (!ctx?.detailed) return null;
      const mesh = build(ctx, tile.layerData?.street || extra || null);
      return mesh ? { mesh } : null;
    },
  });
})();
