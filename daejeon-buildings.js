/* Streamed Daejeon buildings. Footprints and heights come from the city map. */
(function () {
  "use strict";

  const CELL = 32;
  const FACADES = {
    tower: { walls: [0xc3c9cf, 0xcacec6, 0xb4b9bd, 0xd8d0bc], glass: 0x63899b, roof: 0x777f80, bay: 3.3 },
    housing: { walls: [0xd6c8b4, 0xe0d5bd, 0xcbb9ac, 0xc7ced0, 0xb08a7c], glass: 0x748a91, roof: 0x828d82, bay: 3.5 },
    shop: { walls: [0xc5bab0, 0xcbb6a7, 0xd8cdb0, 0xb9bdb9], glass: 0x668694, roof: 0x7d8884, bay: 3.8 },
    civic: { walls: [0xd1cec1, 0xd2c6ac, 0xb9c5c9], glass: 0x688797, roof: 0x84938d, bay: 4.5 },
    utility: { walls: [0xb2bbc3, 0xc5c7bb, 0xb6c3bd], glass: 0x809895, roof: 0x879194, bay: 6.5 }
  };
  const SHOP_FRONTS = [0x4d746c, 0xa36b55, 0x617b90, 0x857359, 0x68576e];
  const MATERIAL_COLOR = {brick:0xa47360,concrete:0xb6b5a8,glass:0x9badb7,
    metal:0x9ea5a8,wood:0x927458,stone:0xa39c90,plaster:0xd2c6ad};
  const HEX_COLOR = /^#[0-9a-f]{6}$/i;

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

  // Repeat one small window texture on the shell, including the distant tiles.
  // The existing geometry still adds projecting shopfronts close to the player.
  const windowMaps = new WeakMap();
  function windowMap(T) {
    if (windowMaps.has(T)) return windowMaps.get(T);
    const side = 32, rgba = new Uint8Array(side * side * 4);
    for (let y=0; y<side; y++) for (let x=0; x<side; x++) {
      const i = (y*side+x)*4, pane = x>=6 && x<=25 && y>=7 && y<=25;
      const frame = pane && (x===6 || x===25 || y===7 || y===25 || x===16);
      const tint = frame ? [125,136,142] : pane ? [103+y*2,146+y,175+y] : [255,255,255];
      rgba.set([...tint,255],i);
    }
    const map = new T.DataTexture(rgba,side,side);
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.magFilter = T.LinearFilter;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.generateMipmaps = true;
    map.needsUpdate = true;
    windowMaps.set(T,map);
    return map;
  }

  function batch() {
    const position = [], normal = [], color = [], uv = [], index = [];
    function vertex(x, y, z, nx, ny, nz, tint, u = 0, v = 0) {
      const i = position.length / 3;
      position.push(x, y, z);
      normal.push(nx, ny, nz);
      color.push(tint.r, tint.g, tint.b);
      uv.push(u,v);
      return i;
    }
    function finish(T, name, roughness, map = null) {
      if (!index.length) return null;
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
      g.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
      if (map) g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.setIndex(index);
      g.computeBoundingSphere();
      const mesh = new T.Mesh(g, new T.MeshStandardMaterial({vertexColors: true, roughness, map}));
      mesh.name = name;
      return mesh;
    }
    return {vertex, index, finish};
  }

  function edgePanel(out, edge, start, end, bottom, top, offset, tint, u = 0, v = 0) {
    const {x, z, ux, uz, nx, nz} = edge;
    const ax = x + ux * start + nx * offset, az = z + uz * start + nz * offset;
    const bx = x + ux * end + nx * offset, bz = z + uz * end + nz * offset;
    const i = out.vertex(ax, bottom, az, nx, 0, nz, tint);
    out.vertex(ax, top, az, nx, 0, nz, tint, 0, v);
    out.vertex(bx, top, bz, nx, 0, nz, tint, u, v);
    out.vertex(bx, bottom, bz, nx, 0, nz, tint, u, 0);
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

  function roofFace(out, points, tint, exterior) {
    const [a,b,c] = points;
    const ux=b[0]-a[0], uy=b[1]-a[1], uz=b[2]-a[2];
    const vx=c[0]-a[0], vy=c[1]-a[1], vz=c[2]-a[2];
    let nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx;
    const flip = exterior ? nx*exterior.nx+nz*exterior.nz < 0 : ny < 0;
    const sign = (flip ? -1 : 1) / Math.hypot(nx,ny,nz);
    nx*=sign; ny*=sign; nz*=sign;
    const first=out.vertex(...a,nx,ny,nz,tint);
    for (const point of points.slice(1)) out.vertex(...point,nx,ny,nz,tint);
    for (let i=1; i<points.length-1; i++)
      out.index.push(first,first+i+(flip?1:0),first+i+(flip?0:1));
  }

  function pitchedRoof(out, p, holes, top, height, kind, tint, wall) {
    if (holes.length || p.length !== 4 || !["gabled","hipped"].includes(kind)) return top;
    const edges = edgesOf(p);
    if (edges.length !== 4 || edges.some((edge,i) => {
      const next = edges[(i+1)%4], other = edges[(i+2)%4];
      return Math.abs(edge.ux*next.ux+edge.uz*next.uz) > .12 ||
        Math.abs(edge.length-other.length) > edge.length*.13;
    })) return top;
    const long = edges[0].length >= edges[1].length ? 0 : 1;
    const length = edges[long].length, width = edges[(long+1)%4].length;
    if (width < 3 || length < 5) return top;
    const eave = top-Math.min(width*.24, height*.23, 3.4);
    const corners = p.map((_,i) => {
      const [x,z] = p[(long+i)%4];
      return [x,eave,z];
    });
    const [a,b,c,d] = corners, axis = edges[long];
    const inset = kind === "hipped" ? Math.min(length*.4,width*.48) : 0;
    const start = [(a[0]+d[0])/2+axis.ux*inset,top,(a[2]+d[2])/2+axis.uz*inset];
    const end = [(b[0]+c[0])/2-axis.ux*inset,top,(b[2]+c[2])/2-axis.uz*inset];
    roofFace(out,[a,b,end,start],tint);
    roofFace(out,[c,d,start,end],tint);
    const hips = kind === "hipped";
    roofFace(out,[b,c,end],hips?tint:wall,hips?null:edges[(long+1)%4]);
    roofFace(out,[d,a,start],hips?tint:wall,hips?null:edges[(long+3)%4]);
    return eave;
  }

  function addShopFront(out, edge, seed, facade, grade, floorHeight, palette, shop) {
    if (edge.length < 3 || floorHeight < 2.5) return;
    const margin = Math.min(.8,edge.length*.12);
    const center = shop ? (shop.p[0]-edge.x)*edge.ux+(shop.p[1]-edge.z)*edge.uz : edge.length/2;
    const half = shop ? Math.max(1.15,shop.w*.57) : edge.length/2-margin;
    const start = Math.max(margin,center-half), end = Math.min(edge.length-margin,center+half);
    if (end-start < 1.3) return;
    const awning = palette(SHOP_FRONTS[seed % SHOP_FRONTS.length]);
    const doorWidth = Math.min(1.05,(end-start)*.30);
    const door = end-doorWidth;
    edgePanel(out,edge,start,door-.09,grade+.34,grade+floorHeight*.67,.035,palette(facade.glass));
    edgePanel(out,edge,door,end,grade+.07,grade+floorHeight*.71,.048,palette(0x47585a));
    edgePanel(out,edge,start,end,grade+.065,grade+.28,.12,palette(0x9a9488));
    const fascia = grade + (shop ? Math.max(2.55,floorHeight*.815) : floorHeight*.815);
    const fasciaHalf = shop ? Math.max(.29,Math.min(.49,shop.w*.185+.04)) : floorHeight*.085;
    edgePanel(out,edge,start,end,fascia-fasciaHalf,fascia+fasciaHalf,.13,awning);
  }

  function observedFacade(out,edge,grade,top,profile,palette) {
    const L=edge.length, H=top-grade;
    const panel=(a,b,y0,y1,offset,color) => {
      if (b>a && y1>y0) edgePanel(out,edge,a*L,b*L,grade+y0,grade+y1,offset,palette(color));
    };
    if (profile.kind==="bakery") {
      panel(0,1,0,Math.min(7,H),.025,profile.wall);
      for (const [a,b] of [[.07,.34],[.66,.93]]) panel(a,b,.14,2.52,.048,0x594639);
      panel(.35,.65,.04,3.05,.065,0x302721);
      panel(.40,.60,.20,2.71,.078,0x604a35);
      for (let a=.055;a<.9;a+=.30) {
        panel(a,a+.26,3.58,5.82,.05,0x374047);
        panel(a+.12,a+.13,3.58,5.82,.068,profile.trim);
      }
      for (const a of [.035,.345,.655,.945]) panel(a,a+.021,.12,6.12,.07,profile.trim);
      panel(.34,.66,2.99,3.50,.18,profile.trim);
      panel(.04,.96,5.82,6.13,.16,0x2e3033);
    } else if (profile.kind==="station") {
      panel(0,1,0,H,.045,profile.wall);
      panel(0,1,0,H*.12,.075,0xa7a7a1);
      panel(.03,.97,H*.13,H*.32,.095,0x253b47);
      panel(.03,.97,H*.38,H*.65,.095,0x264d65);
      panel(.03,.97,H*.70,H*.90,.095,0x497187);
      panel(.02,.98,H*.32,H*.38,.14,profile.trim);
      panel(.02,.98,H*.65,H*.70,.14,profile.trim);
      panel(.05,.61,H*.63,H*.69,.19,0xab433e);
      const bays=Math.round(L/2.8);
      for (let i=1;i<bays;i++) {
        const x=i/bays, w=.042/bays;
        for (const [a,b] of [[.13,.32],[.38,.65],[.70,.90]]) panel(x-w,x+w,H*a,H*b,.16,0xa1afb5);
      }
      panel(.72,.94,.10,H*.31,.22,0x1f3037);
      for (const x of [.73,.79,.85,.91]) panel(x,x+.011,.10,H*.31,.26,0xacb7ba);
      const at=(x,y,depth)=>[edge.x+edge.ux*x*L+edge.nx*depth,grade+y,edge.z+edge.uz*x*L+edge.nz*depth];
      roofFace(out,[at(.01,H*.99,0),at(.99,H*.99,0),at(.99,H*.94,2.5),at(.01,H*.94,2.5)],palette(profile.trim));
      roofFace(out,[at(.01,H*.90,2.5),at(.99,H*.90,2.5),at(.99,H*.94,2.5),at(.01,H*.94,2.5)],palette(0xabb5b7),edge);
    } else {
      panel(0,1,0,H,.035,profile.wall);
      panel(0,1,0,.50,.09,0x77716b);
      panel(0,1,H*.70,H*.73,.13,profile.trim);
      const bays=Math.max(9,Math.round(L/5.8));
      for (let i=0;i<bays;i++) {
        const x=(i+.5)/bays, w=.25/bays;
        for (const [a,b] of [[.11,.29],[.37,.56],[.75,.91]]) {
          if (Math.abs(x-.5)<.063 && a<.60) continue;
          panel(x-w,x+w,H*a,H*b,.055,profile.trim);
          panel(x-w*.74,x+w*.74,H*(a+.016),H*(b-.015),.065,0x454c50);
          panel(x-w,x+w,H*(a-.021),H*a,.14,0x736255);
        }
      }
      panel(.431,.569,.08,H*.45,.22,0x81674d);
      panel(.453,.547,.11,H*.29,.25,0x3b312e);
      panel(.431,.569,H*.29,H*.34,.31,profile.trim);
      panel(.424,.576,H*.44,H*.49,.32,0x685a4e);
      panel(.36,.64,H*.98,H,.19,profile.trim);
    }
  }

  window.KaistDaejeonBuildings = function (K, tileBuildings, hAt, detail, storefronts = [], frontsOnly = false) {
    const T = K.T;
    const mesh = new T.Group();
    mesh.name = "daejeon-buildings";
    const shell = batch(), details = batch(), paletteCache = new Map(), grid = new Map(), buildings = [];
    const palette = hex => {
      if (!paletteCache.has(hex)) paletteCache.set(hex, new T.Color(hex));
      return paletteCache.get(hex);
    };

    const shops = new Map();
    if (detail) for (const shop of storefronts) {
      if (!shops.has(shop.b)) shops.set(shop.b,[]);
      shops.get(shop.b).push(shop);
    }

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
      const appearance = b.appearance || {};
      const photo = window.KaistDaejeonPhotoFacades?.[b.id];
      const photoFront = photo && window.KaistDaejeonPhotoFront(p,photo);
      if (photoFront) observedFacade(details,photoFront,grade,top,photo,palette);
      if (frontsOnly) continue;
      const wall = palette(photo?.wall ?? (HEX_COLOR.test(appearance.wallColor) ? appearance.wallColor :
        MATERIAL_COLOR[appearance.material] ?? facade.walls[seed % facade.walls.length]));
      const roof = palette(HEX_COLOR.test(appearance.roofColor) ? appearance.roofColor : facade.roof);
      const eave = pitchedRoof(shell,p,holes,top,b.h,appearance.roofShape,roof,wall);
      if (eave === top && !addRoof(T,shell,p,holes,top,roof)) continue;
      const wallTop = eave - Math.min(.22,b.h*.07);
      const floors = Math.min(80,Math.max(1,Math.round(b.fl || b.h/3.4)));
      for (const edge of outer.concat(...holes.map(edgesOf))) {
        edgePanel(shell,edge,0,edge.length,base,grade,0,wall);
        const bays = edge.length < 2 ? 0 : Math.max(1,Math.round(edge.length/facade.bay));
        edgePanel(shell,edge,0,edge.length,grade,wallTop,0,wall,bays,bays ? floors : 0);
        edgePanel(shell,edge,0,edge.length,wallTop,eave,0,roof);
      }
      const named = shops.get(b.id);
      if (!photoFront && named) {
        for (const shop of named) {
          const edge = outer.find(edge => {
            const dx=shop.p[0]-edge.x, dz=shop.p[1]-edge.z;
            const along=dx*edge.ux+dz*edge.uz;
            return along>=0 && along<=edge.length && Math.abs(dx*edge.nx+dz*edge.nz)<.10;
          });
          if (edge) addShopFront(details,edge,seed,facade,hAt(...shop.p),b.h/floors,palette,shop);
        }
      } else if (!photoFront && detail && b.style === "shop") {
        const front = outer.reduce((best, edge) => edge.length > best.length ? edge : best);
        const ground = hAt(front.x+front.ux*front.length/2,front.z+front.uz*front.length/2);
        addShopFront(details,front,seed,facade,ground,b.h/floors,palette);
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

    const solids = shell.finish(T, "daejeon-building-shells", .9, windowMap(T));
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
