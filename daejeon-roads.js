/* KoreaWorld supplies road centerlines, carriageway widths and bridge locations.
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
