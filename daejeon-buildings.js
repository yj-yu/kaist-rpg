/* Streamed Daejeon buildings. Footprints and heights come from the city map. */
(function () {
  "use strict";

  const CELL = 32;
  const FACADES = {
    tower: { walls: [0xc3c9cf, 0xcacec6, 0xb4b9bd, 0xd8d0bc], glass: 0x63899b, roof: 0x777f80, bay: 3.3, opening: .70 },
    housing: { walls: [0xd6c8b4, 0xe0d5bd, 0xcbb9ac, 0xc7ced0, 0xb08a7c], glass: 0x748a91, roof: 0x828d82, bay: 3.5, opening: .52 },
    shop: { walls: [0xc5bab0, 0xcbb6a7, 0xd8cdb0, 0xb9bdb9], glass: 0x668694, roof: 0x7d8884, bay: 3.8, opening: .62 },
    civic: { walls: [0xd1cec1, 0xd2c6ac, 0xb9c5c9], glass: 0x688797, roof: 0x84938d, bay: 4.5, opening: .68 },
    utility: { walls: [0xb2bbc3, 0xc5c7bb, 0xb6c3bd], glass: 0x809895, roof: 0x879194, bay: 6.5, opening: .54 }
  };
  const SHOP_FRONTS = [0x4d746c, 0xa36b55, 0x617b90, 0x857359, 0x68576e];

  function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  function polygon(ring, exterior) {
    const clean = ring.filter((point, i) => {
      const previous = ring[(i + ring.length - 1) % ring.length];
      return point[0] !== previous[0] || point[1] !== previous[1];
    });
    if (clean.length < 3) return [];
    let area = 0;
    for (let i = 0; i < clean.length; i++) {
      const [x, z] = clean[i], [nx, nz] = clean[(i + 1) % clean.length];
      area += x * nz - nx * z;
    }
    if (Math.abs(area) < .1) return [];
    if ((area > 0) !== exterior) clean.reverse();
    return clean;
  }

  function contains(x, z, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[j];
      if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside;
    }
    return inside;
  }

  function gridKey(i, j) {
    return i * 65536 + j;
  }

  function batch() {
    const position = [], normal = [], color = [], index = [];
    function vertex(x, y, z, nx, ny, nz, tint) {
      const i = position.length / 3;
      position.push(x, y, z);
      normal.push(nx, ny, nz);
      color.push(tint.r, tint.g, tint.b);
      return i;
    }
    function finish(T, name, roughness) {
      if (!index.length) return null;
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
      g.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
      g.setIndex(index);
      g.computeBoundingSphere();
      const mesh = new T.Mesh(g, new T.MeshStandardMaterial({vertexColors: true, roughness}));
      mesh.name = name;
      return mesh;
    }
    return {vertex, index, finish};
  }

  function edgePanel(out, edge, start, end, bottom, top, offset, tint) {
    const {x, z, ux, uz, nx, nz} = edge;
    const ax = x + ux * start + nx * offset, az = z + uz * start + nz * offset;
    const bx = x + ux * end + nx * offset, bz = z + uz * end + nz * offset;
    const i = out.vertex(ax, bottom, az, nx, 0, nz, tint);
    out.vertex(ax, top, az, nx, 0, nz, tint);
    out.vertex(bx, top, bz, nx, 0, nz, tint);
    out.vertex(bx, bottom, bz, nx, 0, nz, tint);
    out.index.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }

  function edgesOf(ring) {
    const edges = [];
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i], [ex, ez] = ring[(i + 1) % ring.length];
      const dx = ex - x, dz = ez - z, length = Math.hypot(dx, dz);
      if (length >= .05) edges.push({x, z, length, ux: dx / length, uz: dz / length, nx: dz / length, nz: -dx / length});
    }
    return edges;
  }

  function addRoof(T, out, p, holes, y, tint) {
    const vectors = ring => ring.map(([x, z]) => new T.Vector2(x, z));
    const triangles = T.ShapeUtils.triangulateShape(vectors(p), holes.map(vectors));
    if (!triangles.length) return false;
    const first = out.vertex(p[0][0], y, p[0][1], 0, 1, 0, tint);
    for (const [x, z] of p.slice(1)) out.vertex(x, y, z, 0, 1, 0, tint);
    for (const ring of holes) for (const [x, z] of ring) out.vertex(x, y, z, 0, 1, 0, tint);
    // A counterclockwise ring in the map's x/z plane faces down in Three.js.
    for (const [a, b, c] of triangles) out.index.push(first + a, first + c, first + b);
    return true;
  }

  function addFacade(out, outer, front, b, seed, facade, grade, bodyHeight, palette, budget) {
    const floors = Math.min(80, Math.max(1, Math.round(b.fl || bodyHeight / 3.4)));
    const floorHeight = bodyHeight / floors;
    const glass = palette(facade.glass);
    const lintel = palette(0x9ca8a5);
    const awning = palette(SHOP_FRONTS[seed % SHOP_FRONTS.length]);
    const isShop = b.style === "shop";
    const isUtility = b.style === "utility";
    // A per-tile limit prevents a cluster of apartment towers from growing unbounded.
    const rowStep = Math.max(1, Math.ceil(floors / 18));
    for (const edge of outer) {
      if (edge.length < 2.1 || floorHeight < 1.85 || budget <= 0) continue;
      const margin = Math.min(.8, edge.length * .12);
      const usable = edge.length - 2 * margin;
      const bays = Math.max(1, Math.min(28, Math.round(usable / facade.bay)));
      const bay = usable / bays;
      let firstFloor = 0;
      if (edge === front && isShop && usable > 3 && floorHeight >= 2.5) {
        edgePanel(out, edge, margin, edge.length - margin, grade + .27, grade + floorHeight * .69, .024, glass);
        edgePanel(out, edge, margin, edge.length - margin, grade + floorHeight * .72, grade + floorHeight * .93, .05, awning);
        budget -= 2;
        firstFloor = 1;
        for (let i = 1; i < bays && budget > 0; i++) {
          const center = margin + i * bay;
          edgePanel(out, edge, center - .045, center + .045, grade + .27, grade + floorHeight * .69, .045, lintel);
          budget--;
        }
      }
      for (let floor = firstFloor; floor < floors && budget > 0; floor += rowStep) {
        const sill = grade + (floor + (isUtility ? .55 : .23)) * floorHeight;
        const head = grade + (floor + .81) * floorHeight;
        for (let i = 0; i < bays && budget > 0; i++) {
          const left = margin + (i + (1 - facade.opening) / 2) * bay;
          const right = left + facade.opening * bay;
          edgePanel(out, edge, left, right, sill, head, .024, glass);
          budget--;
        }
      }
    }
    return budget;
  }

  window.KaistDaejeonBuildings = function (K, tileBuildings, hAt, detail) {
    const T = K.T;
    const mesh = new T.Group();
    mesh.name = "daejeon-buildings";
    const shell = batch(), details = batch(), paletteCache = new Map(), grid = new Map(), buildings = [];
    const palette = hex => {
      if (!paletteCache.has(hex)) paletteCache.set(hex, new T.Color(hex));
      return paletteCache.get(hex);
    };
    let detailBudget = detail ? (K.tier === "low" ? 4500 : 9000) : 0;

    for (const b of tileBuildings) {
      const p = polygon(b.p, true);
      if (!p.length || !Number.isFinite(b.h) || b.h <= 0) continue;
      const holes = (b.holes || []).map(ring => polygon(ring, false)).filter(ring => ring.length);
      let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
      let low = Infinity, grade = -Infinity;
      for (const [x, z] of p) {
        x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z);
        const h = hAt(x, z);
        low = Math.min(low, h); grade = Math.max(grade, h);
      }
      if (!Number.isFinite(grade)) continue;
      // Sample along long sloping edges so the foundation covers the full wall/terrain seam.
      const outer = edgesOf(p);
      for (const edge of outer) {
        const pieces = Math.ceil(edge.length / 12);
        for (let i = 1; i < pieces; i++) {
          const d = edge.length * i / pieces;
          const h = hAt(edge.x + edge.ux * d, edge.z + edge.uz * d);
          low = Math.min(low, h); grade = Math.max(grade, h);
        }
      }
      const base = low - .15, top = grade + b.h;
      const facade = FACADES[b.style] || FACADES.housing;
      const seed = hash(String(b.id));
      const wall = palette(facade.walls[seed % facade.walls.length]);
      const roof = palette(facade.roof);
      if (!addRoof(T, shell, p, holes, top, roof)) continue;
      const wallTop = top - Math.min(.22, b.h * .07);
      for (const edge of outer.concat(...holes.map(edgesOf))) {
        edgePanel(shell, edge, 0, edge.length, base, wallTop, 0, wall);
        edgePanel(shell, edge, 0, edge.length, wallTop, top, 0, roof);
      }
      if (detailBudget > 2 && outer.length) {
        const front = outer.reduce((best, edge) => edge.length > best.length ? edge : best);
        detailBudget = addFacade(details, outer, front, b, seed, facade, grade, b.h, palette, detailBudget);
      }
      const building = {
        b, i: b.id, p, holes, box: [x0, z0, x1, z1], base, y0: base, top,
        c: b.c || [(x0 + x1) / 2, (z0 + z1) / 2], floors: b.fl
      };
      buildings.push(building);
      for (let iz = Math.floor(z0 / CELL); iz <= Math.floor(z1 / CELL); iz++) {
        for (let ix = Math.floor(x0 / CELL); ix <= Math.floor(x1 / CELL); ix++) {
          const key = gridKey(ix, iz);
          if (!grid.has(key)) grid.set(key, []);
          grid.get(key).push(building);
        }
      }
    }

    const solids = shell.finish(T, "daejeon-building-shells", .9);
    if (solids) {
      solids.receiveShadow = detail && !!K.renderer?.shadowMap.enabled;
      mesh.add(solids);
    }
    const facadeMesh = details.finish(T, "daejeon-building-facades", .72);
    if (facadeMesh) mesh.add(facadeMesh);

    function at(x, z) {
      const candidates = grid.get(gridKey(Math.floor(x / CELL), Math.floor(z / CELL)));
      if (!candidates) return null;
      for (const building of candidates) {
        const [x0, z0, x1, z1] = building.box;
        if (x < x0 || z < z0 || x > x1 || z > z1) continue;
        if (contains(x, z, building.p) && !building.holes.some(ring => contains(x, z, ring))) return building;
      }
      return null;
    }
    return {mesh, at, buildings};
  };
})();
