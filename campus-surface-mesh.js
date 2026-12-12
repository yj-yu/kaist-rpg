/* 볼록 다각형을 지면 격자의 실제 삼각형에서 자른다. 길과 토지 피복이 같은 경사를 따른다. */
(() => {
  "use strict";
  function clip(p, distance) {
    if (!p.length) return p;
    const out = [];
    let a = p[p.length - 1],
      d = distance(a);
    for (const b of p) {
      const e = distance(b);
      if (d < 0 !== e < 0) {
        const t = d / (d - e);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
      if (e >= 0) out.push(b);
      a = b;
      d = e;
    }
    return out;
  }
  // OSM-derived parking/road boundaries may land exactly on grid edges.
  // Keep only real convex faces; repeated endpoints otherwise create zero-area
  // triangles in the ground-marking fan. No terrain heights or source coordinates
  // are changed. Data attribution: https://www.openstreetmap.org/copyright (ODbL).
  function emitFace(p, emit) {
    const clean = [];
    for (const v of p) {
      const last = clean[clean.length - 1];
      if (!last || Math.hypot(v[0] - last[0], v[1] - last[1]) > 1e-9) clean.push(v);
    }
    if (clean.length > 1 && Math.hypot(clean[0][0] - clean.at(-1)[0], clean[0][1] - clean.at(-1)[1]) <= 1e-9) clean.pop();
    if (clean.length < 3) return;
    // Remove intermediate collinear points before downstream fan triangulation.
    for (let i = clean.length - 1; i >= 0 && clean.length >= 3; i--) {
      const a = clean[(i + clean.length - 1) % clean.length], b = clean[i], c = clean[(i + 1) % clean.length];
      const abx = b[0] - a[0], abz = b[1] - a[1], bcx = c[0] - b[0], bcz = c[1] - b[1];
      if (Math.abs(abx * bcz - abz * bcx) <= 1e-10 && abx * bcx + abz * bcz >= 0) clean.splice(i, 1);
    }
    if (clean.length < 3) return;
    const a = clean[0];
    let twiceArea = 0;
    for (let i = 1; i + 1 < clean.length; i++)
      twiceArea += (clean[i][0] - a[0]) * (clean[i+1][1] - a[1]) - (clean[i][1] - a[1]) * (clean[i+1][0] - a[0]);
    if (Math.abs(twiceArea) > 1e-10) emit(clean);
  }
  function terrain(bounds, geometry) {
    const [x0, z0, x1, z1] = bounds,
      { widthSegments: nx, heightSegments: nz } = geometry.parameters;
    const gx = (x1 - x0) / nx,
      gz = (z1 - z0) / nz;
    return function (p, emit) {
      const xs = p.map((q) => q[0]),
        zs = p.map((q) => q[1]);
      const xmin = Math.min(...xs),
        xmax = Math.max(...xs),
        zmin = Math.min(...zs),
        zmax = Math.max(...zs);
      const startX = Math.max(0, Math.floor((xmin - x0) / gx)),
        endX = Math.min(nx - 1, Math.floor((xmax - x0) / gx));
      const startZ = Math.max(0, Math.floor((zmin - z0) / gz)),
        endZ = Math.min(nz - 1, Math.floor((zmax - z0) / gz));
      for (let z = startZ; z <= endZ; z++) {
        const top = z0 + z * gz;
        let row = zmin < top ? clip(p, (v) => v[1] - top) : p;
        if (zmax > top + gz) row = clip(row, (v) => top + gz - v[1]);
        if (row.length < 3) continue;
        for (let x = startX; x <= endX; x++) {
          const left = x0 + x * gx;
          let cell = xmin < left ? clip(row, (v) => v[0] - left) : row;
          if (xmax > left + gx) cell = clip(cell, (v) => left + gx - v[0]);
          if (cell.length < 3) continue;
          const diagonal = (v) => 1 - (v[0] - left) / gx - (v[1] - top) / gz;
          if (cell.some((v) => diagonal(v) < -1e-7) && cell.some((v) => diagonal(v) > 1e-7)) {
            emitFace(clip(cell, diagonal), emit);
            emitFace(clip(cell, (v) => -diagonal(v)), emit);
          } else emitFace(cell, emit);
        }
      }
    };
  }
  window.KaistSurfaceMesh = { clip, terrain };
})();
