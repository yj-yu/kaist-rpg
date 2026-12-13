/* Streamed Daejeon roads.
   KoreaWorld supplies centrelines, carriageway widths and bridge flags. The cross-section
   (curb, sidewalk, median, lanes) comes from KaistDaejeonStreet.profile(); lane counts,
   paving patterns and marking positions follow typical Korean urban practice
   (도로교통법 시행규칙 노면표시, 보도블록 시공 관행) and are visual estimates.

   Every surface is cut along the 25 m terrain grid lines and diagonals that daejeon-city.js
   uses for its ground mesh, so road, sidewalk and paint lie exactly parallel to the ground
   triangles underneath: no creases poke through and nothing floats.
   One shared material, one mesh per tile; patterns (asphalt grain, paving blocks, granite,
   tactile dots) are drawn in the shader from world position, so overlapping pieces of the
   same surface at junctions look identical and never flicker. */
(function () {
  "use strict";

  const STEP = 25, LIFT = .05, PAINT = .016, KERB = .15, CURB_W = .2, CELL = 24;
  // Tunnels deeper than this run in a covered tube (ceiling SUNK_TUBE above the road).
  const SUNK_COVER = 8, SUNK_TUBE = 7.2;
  const SURF = { asphalt: 0, paver: 1, curb: 2, paint: 3, tactile: 4, grass: 5, concrete: 6, grate: 7 };
  const NONE = 0, CURB = 1, OUTER = 2;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---------------------------------------------------------------- polygons
  // A polygon is [{x, z, f}], f = flag of the edge from this vertex to the next one.
  function clip(poly, nx, nz, c, flag) {
    const out = [], n = poly.length;
    for (let i = 0; i < n; i++) {
      const p = poly[i], q = poly[(i + 1) % n];
      const sp = nx * p.x + nz * p.z - c, sq = nx * q.x + nz * q.z - c;
      if (sp >= -1e-9) {
        if (sq < -1e-9) {
          if (sp < 1e-9) out.push({ x: p.x, z: p.z, f: flag });
          else {
            out.push(p);
            const t = sp / (sp - sq);
            out.push({ x: p.x + (q.x - p.x) * t, z: p.z + (q.z - p.z) * t, f: flag });
          }
        } else out.push(p);
      } else if (sq > 1e-9) {
        const t = sp / (sp - sq);
        out.push({ x: p.x + (q.x - p.x) * t, z: p.z + (q.z - p.z) * t, f: p.f });
      }
    }
    return out.length >= 3 && Math.abs(area(out)) > 1e-4 ? out : null;
  }

  function area(poly) {
    let a = 0;
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      a += p.x * q.z - q.x * p.z;
    }
    return a / 2;
  }

  function centroid(poly) {
    let x = 0, z = 0;
    for (const p of poly) { x += p.x; z += p.z; }
    return [x / poly.length, z / poly.length];
  }

  function bbox(poly) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const p of poly) {
      const x = p.x ?? p[0], z = p.z ?? p[1];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
    return [x0, z0, x1, z1];
  }
  const overlaps = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];

  // Remove convex polygon `rect` ([[x,z]...]) from every piece; edges along rect get `flag`.
  function subtract(pieces, rect, flag) {
    const [cx, cz] = rect.reduce((s, p) => [s[0] + p[0] / rect.length, s[1] + p[1] / rect.length], [0, 0]);
    const box = bbox(rect), out = [];
    for (const piece of pieces) {
      if (!overlaps(bbox(piece), box)) { out.push(piece); continue; }
      let rest = piece;
      for (let i = 0; i < rect.length && rest; i++) {
        const a = rect[i], b = rect[(i + 1) % rect.length];
        let nx = a[1] - b[1], nz = b[0] - a[0];
        if (nx * (cx - a[0]) + nz * (cz - a[1]) < 0) { nx = -nx; nz = -nz; }
        const c = nx * a[0] + nz * a[1];
        const outside = clip(rest, -nx, -nz, -c, flag);
        if (outside) out.push(outside);
        rest = clip(rest, nx, nz, c, NONE);
      }
    }
    return out;
  }

  // ---------------------------------------------------------------- terrain
  // Mirrors daejeon-city.js ground(): vertices every 25 m plus the campus edge lines,
  // each cell split along the diagonal from (x1,z0) to (x0,z1).
  function groundModel(hAt, campus) {
    const ex = [campus[0], campus[2]], ez = [campus[1], campus[3]], cache = new Map();
    const H = (x, z) => {
      const k = x * 131071 + z;
      let v = cache.get(k);
      if (v === undefined) { v = hAt(x, z); cache.set(k, v); }
      return v;
    };
    function bracket(v, edges) {
      let lo = Math.floor(v / STEP) * STEP, hi = lo + STEP;
      for (const e of edges) if (e > lo && e < hi) { if (v >= e) lo = e; else hi = e; }
      return [lo, hi];
    }
    function cell(x, z) { return [...bracket(x, ex), ...bracket(z, ez)]; }
    function y(x, z) {
      const [x0, x1, z0, z1] = cell(x, z);
      const u = (x - x0) / (x1 - x0), v = (z - z0) / (z1 - z0);
      const a = H(x0, z0), b = H(x1, z0), c = H(x0, z1);
      if (u + v <= 1) return a + u * (b - a) + v * (c - a);
      const d = H(x1, z1);
      return d + (1 - u) * (c - d) + (1 - v) * (b - d);
    }
    function lines(lo, hi, edges) {
      const out = [];
      for (let v = Math.floor(lo / STEP + 1) * STEP; v < hi; v += STEP) if (v > lo) out.push(v);
      for (const e of edges) if (e > lo && e < hi && !out.includes(e)) out.push(e);
      return out.sort((a, b) => a - b);
    }
    function sweep(pieces, axis, edges) {
      const out = [];
      for (let rest of pieces) {
        const box = bbox(rest);
        for (const c of lines(box[axis], box[axis + 2], edges)) {
          const nx = axis ? 0 : 1, nz = axis ? 1 : 0;
          const left = clip(rest, -nx, -nz, -c, NONE);
          if (left) out.push(left);
          rest = clip(rest, nx, nz, c, NONE);
          if (!rest) break;
        }
        if (rest) out.push(rest);
      }
      return out;
    }
    function split(poly) {
      const out = [];
      for (const piece of sweep(sweep([poly], 0, ex), 1, ez)) {
        const [mx, mz] = centroid(piece);
        const [x0, x1, z0, z1] = cell(mx, mz);
        const nx = 1 / (x1 - x0), nz = 1 / (z1 - z0), c = 1 + x0 * nx + z0 * nz;
        const a = clip(piece, -nx, -nz, -c, NONE), b = clip(piece, nx, nz, c, NONE);
        if (a) out.push(a);
        if (b) out.push(b);
      }
      return out;
    }
    // Points along segment p→q where it crosses terrain edges (for walls that follow the ground).
    function crossings(p, q) {
      const ts = [0, 1], dx = q.x - p.x, dz = q.z - p.z;
      if (Math.abs(dx) > 1e-9) for (const c of lines(Math.min(p.x, q.x), Math.max(p.x, q.x), ex)) ts.push((c - p.x) / dx);
      if (Math.abs(dz) > 1e-9) for (const c of lines(Math.min(p.z, q.z), Math.max(p.z, q.z), ez)) ts.push((c - p.z) / dz);
      ts.sort((a, b) => a - b);
      const out = [ts[0]];
      for (let i = 1; i < ts.length; i++) {
        const t0 = ts[i - 1], t1 = ts[i];
        if (t1 - t0 < 1e-6) continue;
        const m = (t0 + t1) / 2, [x0, x1, z0, z1] = cell(p.x + dx * m, p.z + dz * m);
        const nx = 1 / (x1 - x0), nz = 1 / (z1 - z0), c = 1 + x0 * nx + z0 * nz;
        const s0 = nx * (p.x + dx * t0) + nz * (p.z + dz * t0) - c, s1 = nx * (p.x + dx * t1) + nz * (p.z + dz * t1) - c;
        if ((s0 < 0 && s1 > 0) || (s0 > 0 && s1 < 0)) out.push(t0 + (t1 - t0) * s0 / (s0 - s1));
        out.push(t1);
      }
      return out;
    }
    return { y, split, crossings };
  }

  // Bridge decks: the grade between the ends plus the surveyed deck lift (road.deck, metres above
  // that grade at even steps along the chord, tools/build_daejeon_bridge_decks.py), never below the ground.
  function bridgeSurface(ground, road, runs) {
    const a = road.bridgeEnds?.[0] || road.p[0], b = road.bridgeEnds?.[1] || road.p.at(-1);
    const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
    const first = ground.y(a[0], a[1]), last = ground.y(b[0], b[1]), deck = road.deck;
    const lift = t => {
      if (!deck || deck.length < 2) return 0;
      const f = t * (deck.length - 1), i = Math.min(deck.length - 2, Math.floor(f));
      return lerp(deck[i], deck[i + 1], f - i);
    };
    const y = l2 < 1 ? ground.y : (x, z) => {
      const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l2, 0, 1);
      return Math.max(ground.y(x, z), lerp(first, last, t) + lift(t));
    };
    return elevated(ground, runs, y, { bridge: true, clearance: deck ? Math.max(...deck) : 0, length: Math.sqrt(l2) });
  }

  // Approach embankments (road.ramp: [s, d0, dy, len] in source-road metres): the road climbs to a
  // raised bridge end with an eased 5 % grade.
  function rampSurface(ground, road, runs) {
    const R = road.ramp, off = Number.isFinite(road.offset) ? road.offset : 0;
    function sAt(x, z) {
      let best = Infinity, s = 0;
      for (const r of runs) {
        const t = clamp((x - r.a[0]) * r.dx + (z - r.a[1]) * r.dz, 0, r.length);
        const d = Math.hypot(x - r.a[0] - r.dx * t, z - r.a[1] - r.dz * t);
        if (d < best) { best = d; s = off + r.s0 + t; }
      }
      return s;
    }
    const lift = (x, z) => {
      const s = sAt(x, z);
      let v = 0;
      for (const [sc, d0, dy, len] of R) {
        const d = d0 + Math.abs(s - sc);
        if (d >= len) continue;
        const k = d / len;
        v = Math.max(v, dy * (1 - k * k * (3 - 2 * k)));
      }
      return v;
    };
    return elevated(ground, runs, (x, z) => ground.y(x, z) + lift(x, z), { ramp: true, lift });
  }

  // Underpass and tunnel pieces (road.sunk: [dy, ...] along the sunkEnds chord, metres from the
  // straight line between the end grounds; tools/build_daejeon_sunk_roads.py). depth() is how far
  // the road lies below the ground; tunnels deeper than SUNK_COVER run in a covered tube.
  function sunkSurface(ground, road, runs) {
    const [a, b] = road.sunkEnds, dy = road.sunk?.length > 1 ? road.sunk : [0, 0];
    const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
    const first = ground.y(a[0], a[1]), last = ground.y(b[0], b[1]);
    const off = t => { const f = t * (dy.length - 1), i = Math.min(dy.length - 2, Math.floor(f)); return lerp(dy[i], dy[i + 1], f - i); };
    const y = (x, z) => {
      const t = l2 < 1 ? 0 : clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l2, 0, 1);
      return lerp(first, last, t) + off(t);
    };
    const depth = (x, z) => ground.y(x, z) - y(x, z);
    const tunnel = road.sunkKind === "tunnel";
    return elevated(ground, runs, y, { sunk: road.sunkKind, depth, tunnel, covered: (x, z) => tunnel && depth(x, z) >= SUNK_COVER });
  }

  function elevated(ground, runs, y, extra) {
    function split(poly, run) {
      const r = run || runs[0], out = [];
      for (let rest of ground.split(poly)) {
        const proj = rest.map(p => p.x * r.dx + p.z * r.dz);
        const lo = Math.min(...proj), hi = Math.max(...proj);
        for (let c = Math.ceil(lo / 6) * 6; c < hi && rest; c += 6) {
          if (c <= lo) continue;
          const left = clip(rest, -r.dx, -r.dz, -c, NONE);
          if (left) out.push(left);
          rest = clip(rest, r.dx, r.dz, c, NONE);
        }
        if (rest) out.push(rest);
      }
      return out;
    }
    // Wall and fascia samples: terrain edges plus every 6 m, so their tops follow the deck pieces.
    function crossings(p, q) {
      const ts = ground.crossings(p, q), n = Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / 6);
      for (let i = 1; i < n; i++) ts.push(i / n);
      return [...new Set(ts)].sort((u, v) => u - v);
    }
    return { y, split, crossings, ...extra };
  }

  // ---------------------------------------------------------------- material
  const materials = new WeakMap();
  function material(K) {
    const T = K.T;
    if (materials.has(K)) return materials.get(K);
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .93, metalness: 0,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    m.name = "daejeon-road";
    m.userData.shared = true;
    m.customProgramCacheKey = () => "daejeon-road-v3";
    m.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float surf;\nvarying float vSurf;\nvarying vec2 vRoadW;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvSurf = surf;\nvRoadW = (modelMatrix * vec4(transformed, 1.0)).xz;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>
varying float vSurf;
varying vec2 vRoadW;
float rdH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float rdN(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(rdH(i), rdH(i + vec2(1.0, 0.0)), f.x), mix(rdH(i + vec2(0.0, 1.0)), rdH(i + vec2(1.0, 1.0)), f.x), f.y);
}`)
        .replace("#include <color_fragment>", `#include <color_fragment>
{
  vec2 w = vRoadW;
  float fw = length(fwidth(w));
  float near = 1.0 - smoothstep(0.015, 0.06, fw);
  vec3 c = diffuseColor.rgb;
  if (vSurf < 0.5) {
    float n = rdN(w * 0.13) * 0.45 + rdN(w * 0.7) * 0.35 + rdN(w * 3.1) * 0.2;
    float grit = (rdH(floor(w * 28.0)) - 0.5) * near;
    float repair = smoothstep(0.70, 0.72, rdN(w * 0.045 + 7.0));
    float seal = smoothstep(0.985, 1.0, 1.0 - abs(rdN(w * 0.21 + 3.0) - 0.5) * 2.0) * near;
    c *= 0.86 + 0.26 * n + 0.16 * grit;
    c = mix(c, c * 0.76, repair * 0.7);
    c = mix(c, c * 0.55, seal * 0.5);
  } else if (vSurf < 1.5) {
    vec2 b = w / vec2(0.3, 0.15);
    b.x += 0.5 * mod(floor(b.y), 2.0);
    vec2 cell = floor(b), f = fract(b);
    float tint = rdH(cell + 3.1);
    vec3 col = c * (0.9 + 0.17 * tint);
    col = mix(col, col * vec3(0.8, 0.77, 0.75), step(0.9, rdH(cell * 1.7 + 0.3)));
    float joint = min(min(f.x, 1.0 - f.x) * 0.3, min(f.y, 1.0 - f.y) * 0.15);
    float line = (1.0 - smoothstep(0.005, 0.005 + max(fw, 0.002), joint)) * near;
    col *= 1.0 - 0.3 * line;
    float far = c.r * 0.0 + rdN(w * 0.6);
    c = mix(col, c * (0.93 + 0.1 * far), 1.0 - near);
    c *= 0.94 + 0.1 * rdN(w * 0.08);
  } else if (vSurf < 2.5) {
    c *= 0.9 + 0.14 * rdH(floor(w * 45.0)) * near + 0.06 * rdN(w * 0.9);
  } else if (vSurf < 3.5) {
    float wear = smoothstep(0.5, 0.9, rdN(w * 1.7 + 11.0)) * 0.35 + (rdH(floor(w * 40.0)) - 0.5) * 0.12 * near;
    c = mix(c, vec3(0.06), wear);
  } else if (vSurf < 4.5) {
    vec2 g = fract(w / 0.06) - 0.5;
    float dotm = (1.0 - smoothstep(0.2, 0.3, length(g))) * near;
    c *= 0.86 + 0.24 * dotm;
  } else if (vSurf < 5.5) {
    float leaf = rdN(w * 1.4) * 0.6 + rdN(w * 5.0) * 0.4;
    c *= 0.62 + 0.62 * leaf;
  } else if (vSurf < 6.5) {
    c *= 0.9 + 0.12 * rdN(w * 1.3);
  } else {
    float bars = smoothstep(0.35, 0.5, abs(fract((w.x + w.y) / 0.05) - 0.5)) * near;
    c *= 1.0 - 0.7 * bars;
  }
  diffuseColor.rgb = c;
}`);
      K.citySurfaces?.finish(shader,{
        road:"1.-step(.5,vSurf)",
        stone:"(step(.5,vSurf)-step(2.5,vSurf)+step(5.5,vSurf)-step(6.5,vSurf))",
        contact:true,water:true
      });
    };
    materials.set(K, m);
    return m;
  }

  // ---------------------------------------------------------------- geometry writer
  function writer(K) {
    const T = K.T;
    const layers = [0, 1, 2].map(() => ({ p: [], c: [], s: [] }));
    function vert(L, v, color, surf) {
      L.p.push(v[0], v[1], v[2]);
      L.c.push(color.r, color.g, color.b);
      L.s.push(surf);
    }
    function tri(layer, a, b, c, color, surf, up = true) {
      const L = layers[layer];
      if (up) {
        const cross = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
        if (up === "down" ? cross > 0 : cross < 0) { const t = b; b = c; c = t; }
      }
      vert(L, a, color, surf); vert(L, b, color, surf); vert(L, c, color, surf);
    }
    // Horizontal polygon draped on `surface` at `lift` metres.
    function fan(layer, poly, surface, lift, color, surf, run, facing) {
      for (const piece of surface.split(poly, run)) {
        const v = piece.map(p => [p.x, surface.y(p.x, p.z) + lift, p.z]);
        for (let i = 2; i < v.length; i++) tri(layer, v[0], v[i - 1], v[i], color, surf, facing || true);
      }
    }
    // Upright box (piers, pier caps): centre (x, z), axis (ux, uz), half sizes along and across.
    function box(layer, x, z, ux, uz, ha, hc, y0, y1, color, surf, top) {
      const vx = -uz, vz = ux, c = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) =>
        [x + ux * ha * i + vx * hc * j, z + uz * ha * i + vz * hc * j]);
      for (let i = 0; i < 4; i++) {
        let p = c[i], q = c[(i + 1) % 4];
        // Same facing rule as wall(): away from the centre.
        if ((p[1] - q[1]) * (p[0] - x) + (q[0] - p[0]) * (p[1] - z) < 0) { const t = p; p = q; q = t; }
        const a0 = [p[0], y0, p[1]], b0 = [q[0], y0, q[1]], a1 = [p[0], y1, p[1]], b1 = [q[0], y1, q[1]];
        tri(layer, a0, b0, b1, color, surf, false); tri(layer, a0, b1, a1, color, surf, false);
      }
      tri(layer, [c[0][0], y0, c[0][1]], [c[1][0], y0, c[1][1]], [c[2][0], y0, c[2][1]], color, surf, "down");
      tri(layer, [c[0][0], y0, c[0][1]], [c[2][0], y0, c[2][1]], [c[3][0], y0, c[3][1]], color, surf, "down");
      if (top) {
        tri(layer, [c[0][0], y1, c[0][1]], [c[1][0], y1, c[1][1]], [c[2][0], y1, c[2][1]], color, surf);
        tri(layer, [c[0][0], y1, c[0][1]], [c[2][0], y1, c[2][1]], [c[3][0], y1, c[3][1]], color, surf);
      }
    }
    // Vertical face along p→q between two lifts, facing away from (ox, oz).
    // With `floor`, the bottom is `bottom` metres above that surface (retaining walls down to the ground).
    function wall(layer, p, q, ox, oz, surface, bottom, top, color, surf, floor) {
      let a = p, b = q;
      const ex = q.x - p.x, ez = q.z - p.z;
      if ((-ez) * (p.x - ox) + ex * (p.z - oz) < 0) { a = q; b = p; }
      const ts = surface.crossings(a, b);
      let prev = null;
      for (const t of ts) {
        const x = lerp(a.x, b.x, t), z = lerp(a.z, b.z, t), g = surface.y(x, z);
        const cur = [[x, (floor ? floor.y(x, z) : g) + bottom, z], [x, g + top, z]];
        if (prev) {
          tri(layer, prev[0], cur[0], cur[1], color, surf, false);
          tri(layer, prev[0], cur[1], prev[1], color, surf, false);
        }
        prev = cur;
      }
    }
    function mesh(name) {
      const join = k => {
        const out = new Float32Array(layers.reduce((n, L) => n + L[k].length, 0));
        let o = 0;
        for (const L of layers) { out.set(L[k], o); o += L[k].length; }
        return out;
      };
      const p = join("p");
      if (!p.length) return null;
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(p, 3));
      g.setAttribute("color", new T.BufferAttribute(join("c"), 3));
      g.setAttribute("surf", new T.BufferAttribute(join("s"), 1));
      g.computeVertexNormals();
      const m = new T.Mesh(g, material(K));
      m.name = name;
      m.receiveShadow = !!K.renderer?.shadowMap?.enabled;
      return m;
    }
    return { tri, fan, wall, box, mesh };
  }

  // ---------------------------------------------------------------- colours
  const palettes = new WeakMap();
  function colors(T) {
    if (palettes.has(T)) return palettes.get(T);
    const C = h => new T.Color(h);
    const p = {
      // 거리뷰 낮 화면의 아스팔트는 중간 회색(sRGB 120~140): 예전 값은 너무 검었다.
      asphalt: C("#6d6f72"), paint: C("#e9e7e0"), yellow: C("#e8b437"), blue: C("#2f62b8"),
      curb: C("#b4b2ab"), edge: C("#9c9a93"), grass: C("#56733f"), soil: C("#6e6252"),
      tactile: C("#e0b62a"), deck: C("#a9a7a1"), iron: C("#4a4744"),
      // 보도블록: 회색, 적갈색, 황토, 짙은 회색
      // 둔산, 중앙로 거리뷰는 대부분 밝은 회색 블록이고 적갈색, 황토색은 일부 길에만 있다.
      pavers: [C("#aaa8a2"), C("#a3a19d"), C("#a8877c"), C("#b2a690"), C("#93939a"), C("#aaa8a2")],
    };
    palettes.set(T, p);
    return p;
  }

  // ---------------------------------------------------------------- helpers
  function mitres(runs) {
    const out = [];
    for (let i = 0; i <= runs.length; i++) {
      const a = runs[i - 1], b = runs[i];
      if (!a || !b) { const r = a || b; out.push([r.nx, r.nz]); continue; }
      const dot = a.dx * b.dx + a.dz * b.dz;
      if (dot < -.6) { out.push([b.nx, b.nz]); continue; }
      const s = Math.min(2, 1 / (1 + dot));
      out.push([(a.nx + b.nx) * s, (a.nz + b.nz) * s]);
    }
    return out;
  }

  function pointAt(it, s) {
    const runs = it.runs;
    let run = runs[0];
    for (const r of runs) { run = r; if (s <= r.s0 + r.length) break; }
    const t = clamp((s - run.s0) / run.length, 0, 1);
    return { x: lerp(run.a[0], run.b[0], t), z: lerp(run.a[1], run.b[1], t), run };
  }

  const onBorder = p => [p[0], p[1]].some(v => Math.abs(v / 500 - Math.round(v / 500)) < 2e-5);

  // ---------------------------------------------------------------- main
  // Walk-out city renderer (daejeon-city.js). KaistDaejeonRoads below stays the single-ribbon
  // renderer that the ?city= stream mode and its bridge tests share.
  window.KaistDaejeonStreetRoads = function (K, tileRoads, hAt, detail) {
    const Street = window.KaistDaejeonStreet, T = K.T;
    const detailed = detail !== false && detail !== "low";
    const campus = K.bounds || [0, 0, 0, 0];
    const ground = groundModel(hAt, campus);
    const W = writer(K), P = colors(T);
    installWalk(K);

    // Road records with their cross-section.
    const items = [];
    for (const road of tileRoads) {
      const prof = Street.profile(road);
      const runs = Street.runs(road.p, Number.isFinite(road.offset) ? road.offset : 0);
      if (!runs.length) continue;
      let s0 = 0;
      for (const r of runs) { r.s0 = s0; s0 += r.length; }
      const it = { road, prof, runs, mitre: mitres(runs), total: s0, junctions: [] };
      it.surface = prof.bridge ? bridgeSurface(ground, road, runs) : prof.sunk && road.sunkEnds ? sunkSurface(ground, road, runs)
        : road.ramp?.length ? rampSurface(ground, road, runs) : ground;
      it.paver = P.pavers[Math.floor(Street.hash(road.p[0][0], road.p[0][1], 5) * P.pavers.length)];
      items.push(it);
    }

    // Carriageway rectangles that cut other roads' sidewalks, medians and paint.
    const cutters = [];
    for (const it of items) {
      if (it.prof.bridge || it.prof.sunk) continue;
      it.runs.forEach((run, i) => {
        const e0 = i > 0 ? 1 : 0, e1 = i < it.runs.length - 1 ? 1 : 0;
        const a = [run.a[0] - run.dx * e0, run.a[1] - run.dz * e0], b = [run.b[0] + run.dx * e1, run.b[1] + run.dz * e1];
        const m = it.prof.half + 14;
        cutters.push({ it, run, a, b, box: [Math.min(a[0], b[0]) - m, Math.min(a[1], b[1]) - m, Math.max(a[0], b[0]) + m, Math.max(a[1], b[1]) + m] });
      });
    }
    const rect = (c, lat) => {
      const { a, b, run } = c, nx = run.nx * lat, nz = run.nz * lat;
      return [[a[0] - nx, a[1] - nz], [b[0] - nx, b[1] - nz], [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]];
    };
    function cuttersFor(it, run, box) {
      return cutters.filter(c => c.it !== it && overlaps(c.box, box) &&
        Math.abs(c.run.dx * run.dx + c.run.dz * run.dz) < .85 &&
        !(c.it.prof.motorway && !it.prof.motorway) && !(it.prof.motorway && !c.it.prof.motorway));
    }
    const cwWidth = prof => prof.rank >= 4 ? 6 : prof.rank >= 3 ? 5 : 4;
    const planned = (A, B) => !A.prof.motorway && !A.prof.bridge && A.prof.width >= 6 && B.prof.sidewalk > 0 &&
      (A.prof.rank >= 2 || A.prof.width >= 8);
    // Curb return radius (가각 곡선반경) at the corner between two roads.
    const cornerR = (A, B) => {
      if (!A.prof.sidewalk && !B.prof.sidewalk) return 0;
      const r = Math.min(A.prof.rank, B.prof.rank);
      return r >= 3 ? 7 : r >= 2 ? 5 : 3;
    };

    // Junctions: where a road's centreline meets another carriageway.
    const pairs = [];
    for (const A of items) {
      if (A.prof.bridge || A.prof.sunk || A.prof.motorway) continue;
      for (const run of A.runs) {
        const box = [Math.min(run.a[0], run.b[0]), Math.min(run.a[1], run.b[1]), Math.max(run.a[0], run.b[0]), Math.max(run.a[1], run.b[1])];
        for (const c of cuttersFor(A, run, box)) {
          if (c.it.prof.motorway) continue;
          const bx = c.b[0] - c.a[0], bz = c.b[1] - c.a[1], bl = Math.hypot(bx, bz);
          const den = run.dx * bz - run.dz * bx;
          if (Math.abs(den) < 1e-6) continue;
          const qx = c.a[0] - run.a[0], qz = c.a[1] - run.a[1];
          const t = (qx * bz - qz * bx) / den;            // metres along A's run
          const u = (qx * run.dz - qz * run.dx) / den;     // fraction along B
          const ext = 1.5 / bl;
          if (t < -.01 || t > run.length + .01 || u < -ext || u > 1 + ext) continue;
          const sin = Math.abs(run.dx * c.run.dz - run.dz * c.run.dx);
          if (sin < .35) continue;
          const x = run.a[0] + run.dx * t, z = run.a[1] + run.dz * t, B = c.it;
          const sB = c.run.s0 + (x - c.run.a[0]) * c.run.dx + (z - c.run.a[1]) * c.run.dz;
          if (pairs.some(p => p.A === A && p.B === B && Math.hypot(p.x - x, p.z - z) < 4)) continue;
          pairs.push({ A, B, x, z, sA: run.s0 + t, sB, runA: run, runB: c.run, sin });
        }
      }
    }
    for (const p of pairs) {
      const { A, B, sin } = p, R = cornerR(A, B);
      const reach = planned(A, B) ? .5 + (R + cwWidth(A.prof) + 2.45) * sin : .3;
      A.reach = A.reach || new Map();
      A.reach.set(B, Math.max(A.reach.get(B) || 0, reach));
      const near = A.junctions.find(j => Math.abs(j.s - p.sA) < 8);
      const entry = { s: p.sA, B, sin, hB: B.prof.half, R, planned: planned(A, B) };
      if (!near) A.junctions.push(entry);
      else if (entry.hB / entry.sin + entry.R > near.hB / near.sin + near.R) Object.assign(near, entry);
    }
    const mouthReach = (A, B) => A.reach?.get(B) ?? .3;

    // Rounded corners: triangles fanned from the sharp corner to the curb arc.
    const corners = [], cornerTris = [];
    for (const p of pairs) {
      const { A, B, runA, runB } = p, R0 = cornerR(A, B);
      if (!R0) continue;
      for (const sigma of [1, -1]) for (const tau of [1, -1]) {
        const e1 = [runA.dx * sigma, runA.dz * sigma];
        const bs = (runB.dx * runA.nx + runB.dz * runA.nz) * tau > 0 ? 1 : -1;
        const e2 = [runB.dx * bs, runB.dz * bs];
        const cosPhi = e1[0] * e2[0] + e1[1] * e2[1], phi = Math.acos(clamp(cosPhi, -1, 1));
        if (phi < .5 || phi > 2.6) continue;
        const sinAB = Math.abs(runA.dx * runB.dz - runA.dz * runB.dx);
        let L = R0 / Math.tan(phi / 2);
        if (L > 12) L = 12;
        const R = L * Math.tan(phi / 2);
        // Arms must reach past the corner.
        const armA = p.sA + sigma * (B.prof.half / sinAB + L + 1), armB = p.sB + bs * (A.prof.half / sinAB + L + 1);
        if (armA < 0 || armA > A.total || armB < 0 || armB > B.total) continue;
        // Corner point: A's curb line on side tau meets B's curb line on the arm side.
        const nB = [runB.nx, runB.nz], sB = (nB[0] * e1[0] + nB[1] * e1[1]) > 0 ? 1 : -1;
        const pA = [p.x + runA.nx * tau * A.prof.half, p.z + runA.nz * tau * A.prof.half];
        const pB = [p.x + nB[0] * sB * B.prof.half, p.z + nB[1] * sB * B.prof.half];
        const den = e1[0] * e2[1] - e1[1] * e2[0];
        if (Math.abs(den) < 1e-6) continue;
        const k = ((pB[0] - pA[0]) * e2[1] - (pB[1] - pA[1]) * e2[0]) / den;
        const C = [pA[0] + e1[0] * k, pA[1] + e1[1] * k];
        if (corners.some(c => Math.hypot(c.C[0] - C[0], c.C[1] - C[1]) < .8)) continue;
        const bis = [e1[0] + e2[0], e1[1] + e2[1]], bl = Math.hypot(...bis);
        const d = R / Math.sin(phi / 2);
        const O = [C[0] + bis[0] / bl * d, C[1] + bis[1] / bl * d];
        const T1 = [C[0] + e1[0] * L, C[1] + e1[1] * L], T2 = [C[0] + e2[0] * L, C[1] + e2[1] * L];
        const a1 = Math.atan2(T1[1] - O[1], T1[0] - O[0]);
        let a2 = Math.atan2(T2[1] - O[1], T2[0] - O[0]);
        while (a2 - a1 > Math.PI) a2 -= 2 * Math.PI;
        while (a1 - a2 > Math.PI) a2 += 2 * Math.PI;
        const n = Math.max(2, Math.ceil(Math.abs(a2 - a1) / (detailed ? .2 : .5)));
        const arc = [];
        for (let i = 0; i <= n; i++) { const a = lerp(a1, a2, i / n); arc.push([O[0] + Math.cos(a) * R, O[1] + Math.sin(a) * R, a]); }
        const tris = [];
        for (let i = 0; i < n; i++) tris.push([C, arc[i], arc[i + 1]]);
        const corner = { C, O, R, arc, tris, A, B, box: bbox([C, ...arc]) };
        corners.push(corner);
        cornerTris.push(...tris.map(t => ({ t, box: bbox(t) })));
      }
    }

    // Crosswalk mouths: crosswalk [c0,c1] and stop line at `stop` metres from the junction.
    const mouths = [];
    for (const A of items) for (const j of A.junctions) {
      if (!j.planned) continue;
      const cw = cwWidth(A.prof), c0 = (j.hB + .5) / j.sin + j.R, c1 = c0 + cw, stop = c1 + 2;
      for (const sigma of [1, -1]) {
        const far = j.s + sigma * (stop + .5);
        if (far < 0 || far > A.total) continue;
        mouths.push({ it: A, s: j.s, sigma, c0, c1, stop, B: j.B, side: -sigma, sin: j.sin });
      }
    }

    function band(it, i, lo, hi, fStart, fHi, fEnd, fLo) {
      const run = it.runs[i], m0 = it.mitre[i], m1 = it.mitre[i + 1];
      const [ax, az] = run.a, [bx, bz] = run.b;
      return [
        { x: ax + m0[0] * lo, z: az + m0[1] * lo, f: fStart },
        { x: ax + m0[0] * hi, z: az + m0[1] * hi, f: fHi },
        { x: bx + m1[0] * hi, z: bz + m1[1] * hi, f: fEnd },
        { x: bx + m1[0] * lo, z: bz + m1[1] * lo, f: fLo },
      ];
    }

    function cut(it, run, poly, extra, flag, rounded) {
      let pieces = [poly];
      const box = bbox(poly);
      if (!run.cutters) {
        const m = it.prof.half + it.prof.sidewalk + 2;
        run.cutters = cuttersFor(it, run, [Math.min(run.a[0], run.b[0]) - m, Math.min(run.a[1], run.b[1]) - m,
          Math.max(run.a[0], run.b[0]) + m, Math.max(run.a[1], run.b[1]) + m]);
        // A bridge deck is only cut where it meets the other road at grade, not where it passes over it.
        if (it.prof.bridge) run.cutters = run.cutters.filter(c => {
          const bx = c.run.dx, bz = c.run.dz, den = run.dx * bz - run.dz * bx;
          if (Math.abs(den) < 1e-6) return false;
          const qx = c.run.a[0] - run.a[0], qz = c.run.a[1] - run.a[1];
          const t = clamp((qx * bz - qz * bx) / den, 0, run.length);
          const x = run.a[0] + run.dx * t, z = run.a[1] + run.dz * t;
          return it.surface.y(x, z) - ground.y(x, z) < 2;
        });
      }
      for (const c of run.cutters) {
        if (!overlaps(c.box, box)) continue;
        pieces = subtract(pieces, rect(c, c.it.prof.half + extra(c.it)), flag);
        if (!pieces.length) return pieces;
      }
      if (rounded) for (const c of cornerTris) {
        if (!overlaps(c.box, box)) continue;
        pieces = subtract(pieces, c.t, flag);
        if (!pieces.length) break;
      }
      return pieces;
    }

    function walls(it, piece, bottom, top, color, surf, which) {
      const [ox, oz] = centroid(piece);
      for (let i = 0; i < piece.length; i++) {
        const p = piece[i];
        if (!p.f || (which && p.f !== which)) continue;
        const q = piece[(i + 1) % piece.length];
        const b = p.f === OUTER ? -.08 : bottom;
        W.wall(1, p, q, ox, oz, it.surface, b, top, p.f === OUTER ? P.edge : color, p.f === OUTER ? SURF.concrete : surf);
      }
    }

    const deadEnd = (it, p) => !onBorder(p) && !items.some(o => o !== it && o.runs.some(r =>
      Street.segment(p[0], p[1], r.a, r.b).d < o.prof.half + 1.5));

    // Bridge piers every ~30 m of the source road (same spots in every tile), skipped where
    // another carriageway runs underneath or the deck is too low.
    const SPAN = 30;
    function underRoad(it, x, z) {
      return items.some(o => o !== it && !o.prof.bridge && o.runs.some(r => Street.segment(x, z, r.a, r.b).d < o.prof.half + 1.2));
    }
    function piers(it, run, gd) {
      const off = (Number.isFinite(it.road.offset) ? it.road.offset : 0) + run.s0;
      const { half } = it.prof, w = half + Math.max(0, it.prof.sidewalk);
      const cols = w > 9 ? 3 : w > 5 ? 2 : 1;
      for (let s = Math.ceil((off - SPAN / 2) / SPAN) * SPAN + SPAN / 2; s < off + run.length; s += SPAN) {
        const t = s - off;
        if (t < 0) continue;
        const x = run.a[0] + run.dx * t, z = run.a[1] + run.dz * t;
        const deckY = it.surface.y(x, z) + LIFT - gd, g = ground.y(x, z);
        if (deckY - g < 2.2 || underRoad(it, x, z)) continue;
        const capH = Math.min(1.1, (deckY - g) * .25);
        W.box(1, x, z, run.dx, run.dz, .8, w * .92, deckY - capH, deckY, P.deck, SURF.concrete);
        for (let k = 0; k < cols; k++) {
          const c = cols === 1 ? 0 : (k / (cols - 1) - .5) * 2 * w * .62;
          W.box(1, x + run.nx * c, z + run.nz * c, run.dx, run.dz, .6, .6, g - .4, deckY - capH + .05, P.deck, SURF.concrete);
        }
      }
    }

    // Underpass trench and tunnel tube: concrete retaining walls from the road up to a 1 m parapet
    // above the ground (daejeon-city.js cuts the terrain there), a lit ceiling and portal headwalls
    // where a tunnel is covered, and a deck slab under streets that cross an open trench.
    function sunkSides(it, i, run) {
      const { half } = it.prof, S = it.surface, cover = S.covered;
      const top = { y: (x, z) => cover(x, z) ? S.y(x, z) + SUNK_TUBE : Math.max(S.y(x, z) + .3, ground.y(x, z) + 1),
        split: S.split, crossings: S.crossings };
      const mx = (run.a[0] + run.b[0]) / 2, mz = (run.a[1] + run.b[1]) / 2;
      for (const side of [-1, 1]) {
        const piece = side < 0 ? band(it, i, -half - .4, -half, NONE, NONE, NONE, NONE) : band(it, i, half, half + .4, NONE, NONE, NONE, NONE);
        const inner = side < 0 ? [piece[1], piece[2]] : [piece[0], piece[3]];
        const outer = side < 0 ? [piece[0], piece[3]] : [piece[1], piece[2]];
        const ox = mx + run.nx * side * (half + 6), oz = mz + run.nz * side * (half + 6);
        W.wall(1, inner[0], inner[1], ox, oz, top, LIFT, 0, P.deck, SURF.concrete, S);
        W.wall(1, outer[0], outer[1], mx, mz, top, -.6, 0, P.deck, SURF.concrete, ground);
        W.fan(1, piece, top, 0, P.curb, SURF.concrete, run);
      }
      if (it.surface.tunnel) {
        const keep = (poly, r) => S.split(poly, r).filter(pc => { const [cx, cz] = centroid(pc); return cover(cx, cz); });
        const ceil = { y: (x, z) => S.y(x, z) + SUNK_TUBE, split: keep, crossings: S.crossings };
        W.fan(1, band(it, i, -half - .4, half + .4, NONE, NONE, NONE, NONE), ceil, 0, P.deck, SURF.concrete, run, "down");
        W.fan(1, band(it, i, -.3, .3, NONE, NONE, NONE, NONE), ceil, -.06, P.paint, SURF.paint, run, "down");
        let was = null;
        for (let t = 0; t <= run.length; t += 2) {
          const x = run.a[0] + run.dx * t, z = run.a[1] + run.dz * t, c = cover(x, z);
          if (was !== null && c !== was) {
            W.box(1, x, z, run.dx, run.dz, .5, half + 1.6, S.y(x, z) + SUNK_TUBE - .5, ground.y(x, z) + 1.8, P.deck, SURF.concrete, true);
          }
          was = c;
        }
        return;
      }
      for (const B of items) {
        if (B === it || B.prof.bridge || B.prof.sunk) continue;
        for (const rb of B.runs) {
          const bx = rb.b[0] - rb.a[0], bz = rb.b[1] - rb.a[1];
          const den = run.dx * bz - run.dz * bx;
          if (Math.abs(den) < 1e-6) continue;
          const qx = rb.a[0] - run.a[0], qz = rb.a[1] - run.a[1];
          const t = (qx * bz - qz * bx) / den, u = (qx * run.dz - qz * run.dx) / den;
          if (t < 0 || t > run.length || u < 0 || u > 1) continue;
          const x = run.a[0] + run.dx * t, z = run.a[1] + run.dz * t;
          if (S.depth(x, z) < 2.5) continue;
          const sin = Math.max(.35, Math.abs(run.dx * rb.dz - run.dz * rb.dx)), g = ground.y(x, z);
          W.box(1, x, z, rb.dx, rb.dz, (half + .6) / sin, B.prof.half + Math.max(0, B.prof.sidewalk), g - 1.2, g + LIFT - .03, P.deck, SURF.concrete);
        }
      }
    }

    // ---- surfaces
    for (const it of items) {
      const { prof, runs } = it, { half, sidewalk, median } = prof;
      const endStart = deadEnd(it, runs[0].a), endEnd = deadEnd(it, runs.at(-1).b);
      for (let i = 0; i < runs.length; i++) {
        const run = runs[i];
        W.fan(0, band(it, i, -half, half, NONE, NONE, NONE, NONE), it.surface, LIFT, P.asphalt, SURF.asphalt, run);
        if (prof.sunk && it.surface.sunk) { sunkSides(it, i, run); continue; }
        if (prof.bridge) {
          // Raised walkway (if any), concrete parapets and deck fascia.
          const sw = sidewalk > 0 ? sidewalk : 0;
          // Girder depth grows with the span; decks that sit on the ground keep a thin edge.
          const high = it.surface.clearance > 2.5, gd = high ? clamp(1 + it.surface.length / 160, 1.3, 2.4) : .9;
          if (high) {
            W.fan(1, band(it, i, -half - sw - .35, half + sw + .35, NONE, NONE, NONE, NONE), it.surface, LIFT - gd, P.deck, SURF.concrete, run, "down");
            piers(it, run, gd);
          }
          for (const side of [-1, 1]) {
            if (sw) {
              const walk = side < 0 ? band(it, i, -half - sw, -half, NONE, CURB, NONE, NONE) : band(it, i, half, half + sw, NONE, NONE, NONE, CURB);
              for (const piece of cut(it, run, walk, () => 0, CURB)) {
                W.fan(1, piece, it.surface, LIFT + KERB, it.paver, SURF.paver, run);
                walls(it, piece, LIFT, LIFT + KERB, P.curb, SURF.curb, CURB);
              }
            }
            const o = half + sw;
            const lo = side < 0 ? -o - .35 : o, hi = side < 0 ? -o : o + .35;
            const top = side < 0 ? band(it, i, lo, hi, NONE, CURB, NONE, OUTER) : band(it, i, lo, hi, NONE, OUTER, NONE, CURB);
            const reach = B => Math.max(2, mouthReach(B, it) + 1);
            for (const piece of cut(it, run, top, reach, CURB)) {
              W.fan(1, piece, it.surface, LIFT + 1.0, P.deck, SURF.concrete, run);
              const [ox, oz] = centroid(piece);
              for (let k = 0; k < piece.length; k++) {
                const p = piece[k];
                if (!p.f) continue;
                W.wall(1, p, piece[(k + 1) % piece.length], ox, oz, it.surface, p.f === OUTER ? -gd : LIFT + (sw ? KERB : 0), LIFT + 1.0, P.deck, SURF.concrete);
              }
            }
          }
          continue;
        }
        const fs = i === 0 && endStart ? OUTER : NONE, fe = i === runs.length - 1 && endEnd ? OUTER : NONE;
        if (sidewalk > 0) {
          for (const side of [-1, 1]) {
            const inner = side * half, curbOut = side * (half + CURB_W), outer = side * (half + sidewalk);
            const curb = side < 0 ? band(it, i, curbOut, inner, fs, CURB, fe, NONE) : band(it, i, inner, curbOut, fs, NONE, fe, CURB);
            const walk = side < 0 ? band(it, i, outer, curbOut, fs, NONE, fe, OUTER) : band(it, i, curbOut, outer, fs, OUTER, fe, NONE);
            if (!detailed) {
              // Far tiles: one flat band, no curb faces.
              const flat = side < 0 ? band(it, i, outer, inner, NONE, NONE, NONE, NONE) : band(it, i, inner, outer, NONE, NONE, NONE, NONE);
              for (const piece of cut(it, run, flat, () => 0, NONE, true)) W.fan(1, piece, it.surface, LIFT + KERB, it.paver, SURF.paver);
              continue;
            }
            for (const piece of cut(it, run, curb, () => 0, CURB, true)) {
              W.fan(1, piece, it.surface, LIFT + KERB + .006, P.curb, SURF.curb);
              walls(it, piece, LIFT, LIFT + KERB + .006, P.curb, SURF.curb);
            }
            for (const piece of cut(it, run, walk, () => 0, CURB, true)) {
              W.fan(1, piece, it.surface, LIFT + KERB, it.paver, SURF.paver);
              walls(it, piece, LIFT, LIFT + KERB, P.curb, SURF.curb);
            }
          }
        }
        if (it.surface.ramp) {
          // Approach embankment: concrete retaining wall from the ground up to the raised road edge.
          const o = half + Math.max(0, sidewalk), top = LIFT + (sidewalk > 0 ? KERB : 0);
          for (const side of [-1, 1]) {
            const edge = side < 0 ? band(it, i, -o - .3, -o, NONE, NONE, NONE, OUTER) : band(it, i, o, o + .3, NONE, OUTER, NONE, NONE);
            for (const piece of cut(it, run, edge, () => 0, NONE)) {
              if (!piece.some(p => it.surface.lift(p.x, p.z) > .25)) continue;
              W.fan(1, piece, it.surface, top + .25, P.deck, SURF.concrete, run);
              const [ox, oz] = centroid(piece);
              for (let k = 0; k < piece.length; k++) if (piece[k].f === OUTER)
                W.wall(1, piece[k], piece[(k + 1) % piece.length], ox, oz, it.surface, -.3, top + .25, P.deck, SURF.concrete, ground);
            }
          }
        }
        if (median > 0) {
          const h = median / 2;
          const reach = B => Math.max(3, mouthReach(it, B) + 1);
          for (const piece of cut(it, run, band(it, i, -h, h, NONE, CURB, NONE, CURB), reach, CURB)) {
            W.fan(1, piece, it.surface, LIFT + KERB + .03, P.grass, SURF.grass);
            if (detailed) walls(it, piece, LIFT, LIFT + KERB + .03, P.curb, SURF.curb);
          }
          if (detailed) for (const [lo, hi] of [[-h, -h + CURB_W], [h - CURB_W, h]]) {
            for (const piece of cut(it, run, band(it, i, lo, hi, NONE, NONE, NONE, NONE), reach, NONE))
              W.fan(1, piece, it.surface, LIFT + KERB + .036, P.curb, SURF.curb);
          }
        }
      }
    }

    // ---- corner returns: asphalt fill and a granite curb along the arc
    for (const c of corners) {
      const cs = c.A.surface.ramp ? c.A.surface : c.B.surface.ramp ? c.B.surface : ground;
      for (const t of c.tris) W.fan(0, t.map(([x, z]) => ({ x, z, f: NONE })), cs, LIFT, P.asphalt, SURF.asphalt);
      if (!detailed || !(c.A.prof.sidewalk || c.B.prof.sidewalk)) continue;
      for (let i = 1; i < c.arc.length; i++) {
        const [x0, z0, a0] = c.arc[i - 1], [x1, z1, a1] = c.arc[i], r = c.R - CURB_W;
        const strip = [{ x: x0, z: z0, f: NONE }, { x: x1, z: z1, f: NONE },
          { x: c.O[0] + Math.cos(a1) * r, z: c.O[1] + Math.sin(a1) * r, f: NONE }, { x: c.O[0] + Math.cos(a0) * r, z: c.O[1] + Math.sin(a0) * r, f: NONE }];
        let pieces = [strip];
        for (const cu of cutters) if (overlaps(cu.box, bbox(strip))) pieces = subtract(pieces, rect(cu, cu.it.prof.half), NONE);
        for (const piece of pieces) W.fan(1, piece, cs, LIFT + KERB + .006, P.curb, SURF.curb);
      }
    }

    // ---- paint
    function solidZones(it) {
      return mouths.filter(m => m.it === it).map(m => {
        const a = m.s + m.sigma * m.stop, b = m.s + m.sigma * (m.stop + 30);
        return [Math.min(a, b), Math.max(a, b)];
      });
    }
    function intervals(it, dash, gap, zones) {
      const out = [], period = dash + gap, base = it.runs[0].distance;
      const solid = s => zones.some(z => s >= z[0] && s <= z[1]);
      for (const z of zones) {
        const a = Math.max(0, z[0]), b = Math.min(it.total, z[1]);
        if (b - a > .05) out.push([a, b]);
      }
      for (let s = Math.floor(base / period) * period - base; s < it.total; s += period) {
        const a = Math.max(0, s), b = Math.min(it.total, s + dash);
        if (b - a > .05 && !solid((a + b) / 2)) out.push([a, b]);
      }
      return out;
    }
    function line(it, offset, width, color, spans, reach) {
      for (const [s0, s1] of spans) {
        for (const run of it.runs) {
          const a = Math.max(s0, run.s0), b = Math.min(s1, run.s0 + run.length);
          if (b - a < .05) continue;
          const lo = offset - width / 2, hi = offset + width / 2;
          const P0 = [run.a[0] + run.dx * (a - run.s0), run.a[1] + run.dz * (a - run.s0)];
          const P1 = [run.a[0] + run.dx * (b - run.s0), run.a[1] + run.dz * (b - run.s0)];
          const poly = [
            { x: P0[0] + run.nx * lo, z: P0[1] + run.nz * lo, f: NONE }, { x: P0[0] + run.nx * hi, z: P0[1] + run.nz * hi, f: NONE },
            { x: P1[0] + run.nx * hi, z: P1[1] + run.nz * hi, f: NONE }, { x: P1[0] + run.nx * lo, z: P1[1] + run.nz * lo, f: NONE }];
          const pieces = it.prof.bridge ? [poly] : cut(it, run, poly, reach, NONE);
          for (const piece of pieces) W.fan(2, piece, it.surface, LIFT + (it.prof.bridge ? .03 : PAINT), color, SURF.paint, run);
        }
      }
    }

    for (const it of items) {
      const { prof } = it, { half, median, lanes, motorway, sidewalk, width } = prof;
      const reach = B => mouthReach(it, B);
      const full = [[0, it.total]];
      if (!motorway && !median) {
        if (lanes >= 4) for (const o of [-.14, .14]) line(it, o, .15, P.yellow, full, reach);
        else if (lanes >= 2) line(it, 0, .15, P.yellow, full, reach);
      }
      if (motorway) for (const o of [-.14, .14]) line(it, o, .15, P.yellow, full, reach);
      if (!detailed) continue;
      const perDir = Math.max(1, Math.floor(lanes / 2));
      const inner = median ? median / 2 + .3 : .3, laneW = (half - inner - .35) / perDir;
      if (lanes >= 4) {
        const zones = solidZones(it), spans = intervals(it, motorway ? 10 : 3, motorway ? 10 : 5, zones);
        for (let k = 1; k < perDir; k++) for (const side of [-1, 1])
          line(it, side * (inner + k * laneW), .15, P.paint, spans, reach);
      }
      if (motorway || (!sidewalk && width >= 4)) {
        const e = half - (motorway ? .5 : .3);
        for (const side of [-1, 1]) line(it, side * e, .15, P.paint, full, reach);
      }
      // 가로변 버스전용차로 (blue line) on wide arterials with sidewalks.
      if (prof.rank >= 4 && perDir >= 3 && sidewalk > 0) {
        const busW = Math.min(3.3, laneW);
        for (const side of [-1, 1]) line(it, side * (half - .35 - busW), .15, P.blue, full, reach);
      }
    }

    const mesh = new T.Group();
    mesh.name = "daejeon-roads";
    const built = W.mesh("daejeon-road-surface");
    if (built) mesh.add(built);

    // ---- queries
    const grid = new Map(), key = (x, z) => x * 100003 + z;
    for (const it of items) for (const run of it.runs) {
      const m = it.prof.half + it.prof.sidewalk + 1;
      const x0 = Math.min(run.a[0], run.b[0]) - m, x1 = Math.max(run.a[0], run.b[0]) + m;
      const z0 = Math.min(run.a[1], run.b[1]) - m, z1 = Math.max(run.a[1], run.b[1]) + m;
      for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++)
        for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) {
          const k = key(i, j);
          if (!grid.has(k)) grid.set(k, []);
          grid.get(k).push({ it, run });
        }
    }
    const nearby = (x, z) => grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || [];
    function local(run, x, z) {
      const px = x - run.a[0], pz = z - run.a[1];
      return { t: px * run.dx + pz * run.dz, d: px * run.nx + pz * run.nz };
    }

    // With `ref` (the walker's last height) the surface nearest to it wins, so a road in an
    // underpass trench and the street that crosses over it each keep their own walkers.
    function at(x, z, ref) {
      let hit = null;
      const near = Number.isFinite(ref);
      for (const { it, run } of nearby(x, z)) {
        const { t, d } = local(run, x, z);
        if (t < -.3 || t > run.length + .3 || Math.abs(d) > it.prof.half) continue;
        const y = it.surface.y(x, z) + LIFT, distance = Math.abs(d);
        const better = !hit || (near ? Math.abs(y - ref) < Math.abs(hit.y - ref) - .04 : y > hit.y + .04);
        if (better || (Math.abs(y - hit.y) <= .04 && distance < hit.distance)) hit = { y, distance, it, run };
      }
      if (!hit) return null;
      const { y, it, run } = hit;
      const raised = (!!it.surface.ramp && it.surface.lift(x, z) > .3) || (!!it.surface.sunk && it.surface.depth(x, z) > .3);
      return { type: it.prof.type, surfaceY: y, bridge: it.prof.bridge || raised, waterCrossing: it.prof.bridge,
        sunk: it.surface.sunk || undefined, dir: [run.dx, run.dz], id: it.road.id };
    }

    // How far approach embankments raise the road and its sidewalks here (props and trees stand on it).
    function liftAt(x, z) {
      let v = 0;
      for (const { it, run } of nearby(x, z)) {
        if (!it.surface.ramp) continue;
        const { t, d } = local(run, x, z);
        if (t < -.3 || t > run.length + .3 || Math.abs(d) > it.prof.half + Math.max(0, it.prof.sidewalk) + .6) continue;
        v = Math.max(v, it.surface.lift(x, z));
      }
      return v;
    }

    // Height of the walkable surface above the bare ground (raised curbs, sidewalks, medians).
    function walk(x, z) {
      let carriage = false, raised = false;
      for (const { it, run } of nearby(x, z)) {
        if (it.prof.bridge) continue;
        const { t, d } = local(run, x, z), ad = Math.abs(d);
        if (t < -.3 || t > run.length + .3) continue;
        if (ad <= it.prof.half) {
          carriage = true;
          if (it.prof.median && ad < it.prof.median / 2 && !it.junctions.some(j => Math.abs(run.s0 + t - j.s) < j.hB / j.sin + 9)) raised = true;
        } else if (it.prof.sidewalk && ad <= it.prof.half + it.prof.sidewalk) raised = true;
      }
      if (raised && carriage) {
        // A sidewalk band that crosses another carriageway is cut there.
        for (const { it, run } of nearby(x, z)) {
          const { t, d } = local(run, x, z);
          if (!it.prof.bridge && t > -.3 && t < run.length + .3 && Math.abs(d) <= it.prof.half &&
            !(it.prof.median && Math.abs(d) < it.prof.median / 2)) return LIFT;
        }
      }
      if (raised) for (const c of corners) {
        if (x < c.box[0] || x > c.box[2] || z < c.box[1] || z > c.box[3]) continue;
        // Inside the curb return: asphalt, not sidewalk.
        if (Math.hypot(x - c.O[0], z - c.O[1]) > c.R && c.tris.some(([a, b, d]) => {
          const s1 = (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]);
          const s2 = (d[0] - b[0]) * (z - b[1]) - (d[1] - b[1]) * (x - b[0]);
          const s3 = (a[0] - d[0]) * (z - d[1]) - (a[1] - d[1]) * (x - d[0]);
          return (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
        })) return LIFT;
      }
      return raised ? LIFT + KERB : carriage ? LIFT : 0;
    }

    const ctx = { K, items, mouths, cutters, ground, rect, cut, cuttersFor, writer: () => writer(K), colors: P, pointAt,
      SURF, LIFT, PAINT, KERB, CURB_W, NONE, CURB, OUTER, subtract, clip, cwWidth, detailed, corners };
    return { mesh, at, walk, liftAt, ctx };
  };

  // Lift the walk height onto raised sidewalks and road surfaces (bridges are handled by daejeon-city.js).
  function installWalk(K) {
    if (K.__daejeonRoadWalk || !K.walkHeightAt) return;
    K.__daejeonRoadWalk = true;
    const base = K.walkHeightAt, campus = K.bounds;
    K.walkHeightAt = function (x, z, previous) {
      const y = base.call(this, x, z, previous);
      const city = K.daejeon;
      if (!city || !Number.isFinite(y) || (campus && x >= campus[0] && x < campus[2] && z >= campus[1] && z < campus[3])) return y;
      const tile = city.active.get(Math.floor(x / 500) + "_" + Math.floor(z / 500));
      if (!tile?.roads?.walk) return y;
      const ground = K.hAt(x, z);
      if (Math.abs(y - ground) > .02) return y;
      return y + tile.roads.walk(x, z);
    };
  }

  window.KaistDaejeonStreetRoads.kit = { groundModel, clip, subtract, area, centroid, bbox, material, writer, colors, SURF };
})();

/* Legacy single-ribbon road data, kept for the ?city=<district> stream mode
   (bridge decks and drive segments in daejeon-city-stream.js).
   KoreaWorld supplies road centerlines, carriageway widths and bridge locations.
   Lane stripes, curb widths and bridge deck profiles are visual estimates. */
(function () {
  "use strict";

  const BRIDGE = 1;
  // Both source abutments connect to published, at-grade approaches.
  const measuredSpans = new Set(["kr:r:79:272:36", "kr:r:79:274:8", "kr:r:79:274:10", "kr:r:79:274:12"]);
  const auditedBridge = road => road.sourceFlags === BRIDGE && measuredSpans.has(road.id);
  const CELL = 24;
  const MAX_SPAN = 8;
  const WIDTHS = { motorway: 12, primary: 10, secondary: 8, tertiary: 6, residential: 4.5 };
  const TYPES = ["residential", "unclassified", "tertiary", "secondary", "primary", "motorway"];
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const key = (x, z) => x * 100000 + z;

  function centerline(points, startDistance) {
    const runs = [];
    let distance = startDistance;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
      if (length < .01) continue;
      runs.push({ a, b, dx: dx / length, dz: dz / length, length, distance });
      distance += length;
    }
    return runs;
  }

  function normal(run, neighbor) {
    if (!neighbor) return [-run.dz, run.dx];
    const dot = run.dx * neighbor.dx + run.dz * neighbor.dz;
    if (dot < -.6) return [-run.dz, run.dx];
    const scale = 1 / (1 + dot);
    return [-(run.dz + neighbor.dz) * scale, (run.dx + neighbor.dx) * scale];
  }

  function section(run, t, turn) {
    const [nx, nz] = turn || normal(run);
    return { x: lerp(run.a[0], run.b[0], t), z: lerp(run.a[1], run.b[1], t), nx, nz };
  }

  function point(row, offset, height, lift) {
    const x = row.x + row.nx * offset, z = row.z + row.nz * offset;
    return [x, height(x, z) + lift, z];
  }

  // Resolve collision height against the same triangles drawn by Three.js.
  function triangleHeight(a, b, c, x, z) {
    const bx = b[0] - a[0], bz = b[2] - a[2];
    const cx = c[0] - a[0], cz = c[2] - a[2];
    const det = bx * cz - bz * cx;
    if (Math.abs(det) < 1e-8) return null;
    const px = x - a[0], pz = z - a[2];
    const u = (px * cz - pz * cx) / det, v = (bx * pz - bz * px) / det;
    return u >= -1e-6 && v >= -1e-6 && u + v <= 1.000001
      ? a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]) : null;
  }

  function surfaceHeight(part, x, z) {
    return triangleHeight(part.a, part.b, part.c, x, z) ?? triangleHeight(part.c, part.b, part.d, x, z);
  }

  function bridgeProfile(hAt, ends) {
    const [a, b] = ends;
    const dx = b[0] - a[0], dz = b[1] - a[1], length2 = dx * dx + dz * dz;
    if (length2 < 1) return hAt;
    const first = hAt(...a), last = hAt(...b);
    return (x, z) => {
      const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / length2, 0, 1);
      return Math.max(hAt(x, z), lerp(first, last, t));
    };
  }

  function roadData(T, tileRoads, hAt, detail) {
    const positions = [], colors = [], grid = new Map(), pieces = [];
    const asphalt = new T.Color("#56595e"), curb = new T.Color("#aaa9a1");
    const white = new T.Color("#e5e2d9"), yellow = new T.Color("#e3b644");
    const detailed = detail !== false && detail !== "low";

    function triangle(a, b, c, color) {
      positions.push(...a, ...b, ...c);
      colors.push(color.r, color.g, color.b, color.r, color.g, color.b, color.r, color.g, color.b);
    }

    function quad(a, b, c, d, color) {
      triangle(a, b, c, color);
      triangle(c, b, d, color);
    }

    function strip(a, b, lo, hi, feature, lift, color) {
      const height = feature.height, y = feature.lift + lift;
      quad(point(a, lo, height, y), point(a, hi, height, y),
        point(b, lo, height, y), point(b, hi, height, y), color);
    }

    function index(part) {
      const points = [part.a, part.b, part.c, part.d];
      const xs = points.map(p => p[0]), zs = points.map(p => p[2]);
      for (let z = Math.floor(Math.min(...zs) / CELL); z <= Math.floor(Math.max(...zs) / CELL); z++) {
        for (let x = Math.floor(Math.min(...xs) / CELL); x <= Math.floor(Math.max(...xs) / CELL); x++) {
          const cell = key(x, z);
          if (!grid.has(cell)) grid.set(cell, []);
          grid.get(cell).push(part);
        }
      }
    }

    function nearby(x, z) {
      return grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || [];
    }

    for (const road of tileRoads) {
      const runs = centerline(road.p, Number.isFinite(road.offset) ? road.offset : 0);
      if (!runs.length) continue;
      const found = TYPES.indexOf(road.t);
      const rank = found < 0 ? 1 : found;
      const type = TYPES[rank];
      const width = clamp(road.tags?.width > 0 ? road.tags.width : WIDTHS[type] || 4.5, 2.8, 28);
      const half = width / 2;
      const bridge = !!(road.sourceFlags & BRIDGE);
      const height = bridge ? bridgeProfile(hAt, road.bridgeEnds || [road.p[0], road.p.at(-1)]) : hAt;
      const lift = .07 + rank * .003 + (bridge ? .02 : 0);
      const feature = { road, type, rank, width, half, bridge, height, lift };
      const top = row => [point(row, -half, height, lift), point(row, half, height, lift)];

      for (let i = 0; i < runs.length; i++) {
        const run = runs[i], spans = Math.ceil(run.length / MAX_SPAN);
        const begin = section(run, 0, normal(run, runs[i - 1]));
        const end = section(run, 1, normal(run, runs[i + 1]));
        let from = begin, [a, b] = top(from);
        for (let j = 0; j < spans; j++) {
          const to = j + 1 === spans ? end : section(run, (j + 1) / spans);
          const [c, d] = top(to);
          const part = { a, b, c, d, feature, run, from, to, start: j / spans, end: (j + 1) / spans };
          if (auditedBridge(road)) {
            // Wide cross-slopes can lift the centre of an unsplit quad above the
            // approach. Sample the centreline as well as the two outside edges.
            const m=point(from,0,height,lift), n=point(to,0,height,lift);
            quad(a,m,c,n,asphalt); quad(m,b,n,d,asphalt);
            part.left = {...part,b:m,d:n};
            part.right = {...part,a:m,c:n};
            index(part.left); index(part.right);
          } else {
            quad(a,b,c,d,asphalt); index(part);
          }
          pieces.push(part);
          from = to;
          a = c;
          b = d;
        }
      }
    }

    function intersects(part, offset) {
      const row = section(part.run, (part.start + part.end) * .5);
      const x = row.x + row.nx * offset, z = row.z + row.nz * offset;
      const ownY = part.feature.height(x, z) + part.feature.lift;
      return nearby(x, z).some(other => {
        if (other.feature.road === part.feature.road || other.feature.bridge !== part.feature.bridge ||
          Math.abs(other.run.dx * part.run.dx + other.run.dz * part.run.dz) >= .88) return false;
        const y = surfaceHeight(other, x, z);
        return y !== null && Math.abs(y - ownY) < .75;
      });
    }

    function paint(part, start, end, offset, halfWidth, color) {
      const lo = offset - halfWidth, hi = offset + halfWidth;
      if (part.left) {
        if (lo < 0) paintBand(part.left, start, end, lo, Math.min(hi, 0), color);
        if (hi > 0) paintBand(part.right, start, end, Math.max(lo, 0), hi, color);
      } else paintBand(part, start, end, lo, hi, color);
    }

    function paintBand(part, start, end, lo, hi, color) {
      const { a, b, c, d, from, to } = part;
      const at = (t, lateral) => [
        lerp(from.x + from.nx * lateral, to.x + to.nx * lateral, t),
        lerp(from.z + from.nz * lateral, to.z + to.nz * lateral, t)
      ];
      const polygon = [at(start, lo), at(start, hi), at(end, hi), at(end, lo)];
      const side = (x, z) => (c[0] - b[0]) * (z - b[2]) - (c[2] - b[2]) * (x - b[0]);
      // Paint follows both pavement planes at the diagonal, including on banked terrain.
      for (const [p, q, r, opposite] of [[a, b, c, a], [c, b, d, d]]) {
        const sign = Math.sign(side(opposite[0], opposite[2]));
        if (!sign) continue;
        const clipped = [];
        for (let i = 0; i < polygon.length; i++) {
          const head = polygon[i], tail = polygon[(i + 1) % polygon.length];
          const hs = sign * side(...head), ts = sign * side(...tail);
          if (hs >= 0) clipped.push(head);
          if ((hs > 0 && ts < 0) || (hs < 0 && ts > 0)) {
            const fraction = hs / (hs - ts);
            clipped.push([lerp(head[0], tail[0], fraction), lerp(head[1], tail[1], fraction)]);
          }
        }
        const vertices = clipped.map(([x, z]) => {
          const y = triangleHeight(p, q, r, x, z);
          return y === null ? null : [x, y + .027, z];
        });
        if (vertices.some(v => v === null)) continue;
        for (let i = 2; i < vertices.length; i++) triangle(vertices[0], vertices[i - 1], vertices[i], color);
      }
    }

    function stripe(part, offset, halfWidth, color, dashed) {
      if (intersects(part, offset)) return;
      const { run, start, end } = part;
      if (!dashed) {
        paint(part, 0, 1, offset, halfWidth, color);
        return;
      }
      const first = run.distance + run.length * start, last = run.distance + run.length * end;
      for (let mark = Math.floor(first / 9) * 9; mark < last; mark += 9) {
        const a = Math.max(mark, first), b = Math.min(mark + 3, last);
        if (b <= a) continue;
        paint(part, (a - first) / (last - first), (b - first) / (last - first), offset, halfWidth, color);
      }
    }

    for (const part of pieces) {
      const { feature, from, to } = part;
      const { width, half, height, lift, type, bridge } = feature;
      const motorway = type === "motorway";
      if (width >= 6.2 && !motorway) stripe(part, 0, .075, yellow, false);
      if (width >= 9 && detailed) {
        stripe(part, -half + .23, .06, white, false);
        stripe(part, half - .23, .06, white, false);
      }
      if (width >= 11 || (motorway && width >= 8)) {
        const lanes = Math.max(motorway ? 2 : 4, 2 * Math.floor(width / 6.7));
        for (let i = 1; i < lanes; i++) {
          if (motorway || i !== lanes / 2) stripe(part, width * i / lanes - half, .064, white, true);
        }
      }
      if (!motorway && !bridge && !["residential", "unclassified"].includes(type) && width >= 7.5) {
        const sidewalk = width >= 12 ? 1.55 : 1.05;
        for (const side of [-1, 1]) {
          const inner = side * half, outer = side * (half + sidewalk);
          if (intersects(part, (inner + outer) * .5)) continue;
          strip(from, to, Math.min(inner, outer), Math.max(inner, outer), feature, .11, curb);
          const bottomA = point(from, inner, height, lift), topA = point(from, inner, height, lift + .11);
          const bottomB = point(to, inner, height, lift), topB = point(to, inner, height, lift + .11);
          if (side > 0) quad(bottomA, topA, bottomB, topB, curb);
          else quad(topA, bottomA, topB, bottomB, curb);
        }
      }
    }

    return { positions, colors, at(x, z) {
      let hit = null;
      for (const part of nearby(x, z)) {
        const y = surfaceHeight(part, x, z);
        if (y === null) continue;
        const { feature, run } = part;
        const distance = Math.abs((x - run.a[0]) * run.dz - (z - run.a[1]) * run.dx);
        if (!hit || y > hit.y + .04 || (Math.abs(y - hit.y) <= .04 && distance < hit.distance)) {
          hit = { y, distance, feature, run };
        }
      }
      if (!hit) return null;
      const { y, feature, run } = hit;
      return { type: feature.type, surfaceY: y, bridge: feature.bridge, waterCrossing: feature.bridge,
        dir: [run.dx, run.dz], id: feature.road.id };
    } };
  }

  window.KaistDaejeonRoads = function (K, tileRoads, hAt, detail) {
    const T = K.T, {positions, colors, at} = roadData(T, tileRoads, hAt, detail);
    const mesh = new T.Group();
    mesh.name = "daejeon-roads";
    if (positions.length) {
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
      geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
      geometry.computeVertexNormals();
      mesh.add(new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors: true, roughness: .96 })));
    }
    return {mesh, at};
  };
  // District tiles batch these same vertices and use the same triangle intersections.
  window.KaistDaejeonRoads.roadData = roadData;
  window.KaistDaejeonRoads.auditedBridge = auditedBridge;
  window.KaistDaejeonRoads.walkHeight = (ground, deck, previous) =>
    Number.isFinite(deck) && (!Number.isFinite(previous) || Math.abs(previous-deck) < Math.abs(previous-ground)+.6)
      ? deck : ground;
})();
