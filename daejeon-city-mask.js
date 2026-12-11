/* Game metres (x east, z south), with the same origin/rounding as tools/build_districts.py.
 * The campus extraction uses tools/site.json bbox (campus.json bounds). The two
 * district rings use the legal-dong polygons pinned in tools/fetch_districts.py:
 * KnellBalm/kr-admin-geojson@3a859f2a45be8acf8237d9eefd9565f99cc603da, emd.geojson.
 * District source attribution: 국가공간정보포털 (V-World), 공공데이터포털, KnellBalm.
 * See docs/CREDITS.md and the pinned upstream README for the attribution conditions.
 * Expanded heightmap coverage alone does not indicate legacy feature coverage.
 */
(function () {
  'use strict';
  const rings = [
    [[-986,-884.6],[986,-884.6],[986,995.2],[-986,995.2]],
    // Gung-dong (30200122)
    [
      [-705.1,1064.4],[-916.4,1172.0],[-1647.0,1136.6],[-1726.6,1235.1],[-1887.7,1168.1],
      [-1810.2,589.6],[-1946.7,476.0],[-2001.0,296.8],[-1954.7,-156.8],[-1763.4,-487.5],
      [-1694.9,-942.2],[-1510.4,-806.7],[-1366.0,-848.8],[-1364.1,-778.7],[-1102.4,-663.8],
      [-964.6,-144.5],[-1108.6,25.9],[-1109.7,565.5],[-1006.2,611.9],[-808.9,454.9],
      [-644.4,1012.3],[-767.5,1089.6],
    ],
    // Eoeun-dong (30200123)
    [
      [126.7,-751.4],[116.3,-680.1],[402.9,-588.4],[-38.6,-535.0],[55.0,-337.0],
      [16.7,-180.9],[-263.2,-153.1],[-180.3,-108.1],[-169.0,108.1],[-62.7,67.9],
      [84.8,210.6],[-137.7,319.7],[-5.6,656.7],[-297.0,878.3],[-186.9,862.3],
      [-252.1,979.0],[-767.5,1089.6],[-644.2,1038.6],[-733.6,571.7],[-808.9,454.9],
      [-1080.6,600.0],[-1125.3,121.2],[-966.9,-158.9],[-802.1,-182.4],[-879.4,-527.9],
      [-704.4,-746.5],[-716.6,-921.5],[-481.5,-1004.3],[-479.1,-1201.8],[-288.4,-952.0],
      [-232.2,-1002.8],
    ],
  ];
  const EPS = 1e-7;
  const cross = (ax, az, bx, bz) => ax * bz - az * bx;
  function bounds(points) {
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [x, z] of points) {
      box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], z);
      box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], z);
    }
    return box;
  }
  const intersects = (a, b) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
  function edges(points) {
    return points.map((p, i) => [p, points[(i + 1) % points.length]]);
  }
  // Boundary = 0, outside = -1, inside = 1.
  function side([x, z], sides) {
    let inside = false;
    for (const [[ax, az], [bx, bz]] of sides) {
      const dx = bx - ax, dz = bz - az;
      if (Math.abs(cross(dx, dz, x - ax, z - az)) <= EPS * Math.hypot(dx, dz) &&
          x >= Math.min(ax, bx) - EPS && x <= Math.max(ax, bx) + EPS &&
          z >= Math.min(az, bz) - EPS && z <= Math.max(az, bz) + EPS) return 0;
      if ((az > z) !== (bz > z) && x < ax + dx * (z - az) / dz) inside = !inside;
    }
    return inside ? 1 : -1;
  }
  const orientation = sides => Math.sign(sides.reduce((area, [a, b]) => area + cross(...a, ...b), 0));
  function polygon(points) {
    const sides = edges(points);
    return { points, sides, box: bounds(points), orientation: orientation(sides) };
  }
  const zones = rings.map(polygon);
  const extent = bounds(rings.flat());
  const edgeBoxes = zones.flatMap(zone => zone.sides.map(bounds));
  const containsBox = (outer, inner) => inner[0] >= outer[0] && inner[1] >= outer[1] && inner[2] <= outer[2] && inner[3] <= outer[3];
  function coversPoint(point) {
    const [x, z] = point;
    return zones.some(({box, sides}) => x >= box[0] && x <= box[2] && z >= box[1] && z <= box[3] && side(point, sides) >= 0);
  }
  // Parameters of all intersections along a->b; includes the ends of shared edges.
  function cuts(a, b, c, d, result) {
    const dx = b[0] - a[0], dz = b[1] - a[1], sx = d[0] - c[0], sz = d[1] - c[1];
    const qx = c[0] - a[0], qz = c[1] - a[1], det = cross(dx, dz, sx, sz);
    if (Math.abs(det) > EPS) {
      const t = cross(qx, qz, sx, sz) / det, u = cross(qx, qz, dx, dz) / det;
      if (t > 0 && t < 1 && u >= -1e-12 && u <= 1 + 1e-12) result.push(t);
    } else if (Math.abs(cross(qx, qz, dx, dz)) <= EPS * Math.hypot(dx, dz)) {
      const length2 = dx * dx + dz * dz;
      for (const p of [c, d]) {
        const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / length2;
        if (t > 0 && t < 1) result.push(t);
      }
    }
  }
  const lerp = (a, b, t) => t === 0 ? a : t === 1 ? b :
    [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  function clipRoad(points) {
    if (points.length < 2) return [];
    const box = bounds(points);
    if (!intersects(box, extent)) return [points];
    if (containsBox(zones[0].box, box)) return [];
    const parts = [];
    let current = null, removed = false;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      if (a[0] === b[0] && a[1] === b[1]) continue;
      const ts = [0, 1], segment = bounds([a, b]);
      for (const zone of zones) {
        if (intersects(segment, zone.box)) {
          for (const [c, d] of zone.sides) cuts(a, b, c, d, ts);
        }
      }
      ts.sort((x, y) => x - y);
      for (let j = 1; j < ts.length; j++) {
        const lo = ts[j - 1], hi = ts[j];
        if (hi - lo < 1e-12) continue;
        if (coversPoint(lerp(a, b, (lo + hi) / 2))) {
          current = null;
          removed = true;
        } else {
          if (!current) { current = [lerp(a, b, lo)]; parts.push(current); }
          current.push(lerp(a, b, hi));
        }
      }
    }
    return removed || !parts.length ? parts : [points];
  }

  function polygonOverlap(points, candidates, envelope) {
    if (points.length < 3) return false;
    const box = bounds(points);
    if (!intersects(box, envelope)) return false;
    const sides = edges(points), winding = orientation(sides);
    for (const zone of candidates) {
      if (!intersects(box, zone.box)) continue;
      // A structure wholly within an empty legacy courtyard does not overlap its walls.
      if (zone.holes?.some(hole => points.every(p => side(p, hole) >= 0) &&
          sides.every(([a,b]) => {
            const ts = [0, 1];
            for (const [c,d] of hole) cuts(a,b,c,d,ts);
            ts.sort((x,y) => x-y);
            return ts.slice(1).every((hi,i) => hi-ts[i] < 1e-12 ||
              side(lerp(a,b,(ts[i]+hi)/2),hole) >= 0);
          }))) continue;
      if (points.some(p => side(p, zone.sides) > 0) || zone.points.some(p => side(p, sides) > 0)) return true;
      // Split boundary edges to catch crossing polygons with no interior vertices.
      // Collinear walls overlap area only if both polygons' interiors face the same way.
      for (const [a, b] of sides) {
        const dx = b[0] - a[0], dz = b[1] - a[1], length2 = dx * dx + dz * dz;
        if (!length2) continue;
        const ts = [0, 1];
        for (const [c, d] of zone.sides) {
          cuts(a, b, c, d, ts);
          const sx = d[0] - c[0], sz = d[1] - c[1];
          if (Math.abs(cross(dx, dz, sx, sz)) > EPS ||
              Math.abs(cross(dx, dz, c[0] - a[0], c[1] - a[1])) > EPS ||
              (dx * sx + dz * sz) * winding * zone.orientation <= 0) continue;
          const tc = ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / length2;
          const td = ((d[0] - a[0]) * dx + (d[1] - a[1]) * dz) / length2;
          if (Math.min(1, Math.max(tc, td)) - Math.max(0, Math.min(tc, td)) > 1e-12) return true;
        }
        ts.sort((x, y) => x - y);
        for (let j = 1; j < ts.length; j++) {
          if (ts[j] - ts[j - 1] > 1e-12 && side(lerp(a, b, (ts[j] + ts[j - 1]) / 2), zone.sides) > 0) return true;
        }
      }
    }
    return false;
  }

  const overlapsBuilding = points => polygonOverlap(points, zones, extent);

  function filterChunk(chunk, buildingOverlap = overlapsBuilding) {
    const buildings = chunk.b.filter(b => !buildingOverlap(b.p));
    const signs = chunk.signs.filter(s => !coversPoint(s.p));
    const roads = [];
    let changed = buildings.length !== chunk.b.length || signs.length !== chunk.signs.length;
    for (const road of chunk.r) {
      const parts = clipRoad(road.p);
      if (parts.length === 1 && parts[0] === road.p) roads.push(road);
      else {
        changed = true;
        parts.forEach((p, index) => roads.push(parts.length === 1 ? {...road, p} :
          {...road, id: road.id + '#outside-' + (index + 1), sourceId: road.id, p}));
      }
    }
    return changed ? {...chunk, b: buildings, r: roads, signs} : chunk;
  }
  // The OSM extraction includes complete buildings intersecting its bounds. Register
  // the final rendered outlines once, including any surveyed facade adjustments.
  function withLegacyBuildings(buildings) {
    const spill = [];
    for (const {p, holes, box = bounds(p)} of buildings) {
      if (p.length < 3 || containsBox(zones[0].box, box)) continue;
      if (coversPoint(p[0])) {
        if (!edgeBoxes.some(edge => intersects(box, edge))) continue;
        if (p.every(coversPoint) && !clipRoad([...p,p[0]]).length) continue;
      }
      spill.push({...polygon(p), holes: (holes || []).map(edges)});
    }
    if (!spill.length) return api;
    const buildingZones = [...zones, ...spill];
    const buildingExtent = bounds(buildingZones.flatMap(zone => zone.points));
    const overlaps = points => polygonOverlap(points, buildingZones, buildingExtent);
    return Object.freeze({...api, overlapsBuilding: overlaps, filterChunk: chunk => filterChunk(chunk, overlaps)});
  }
  const api = Object.freeze({coversPoint, overlapsBuilding, clipRoad, filterChunk, withLegacyBuildings});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.KaistCityMask = api;
})();
