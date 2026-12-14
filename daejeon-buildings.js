/* Streamed Daejeon buildings. Footprints and heights come from the city map.
   건물 모양(아파트, 오피스, 상가, 다세대, 단독, 공장, 학교, 관공서)은 지도 용도(style), 층수, 바닥 모양과
   Overture 건물 class, 동 이름, 주거 단지 land_use(content/daejeon/bldmeta, tools/build_daejeon_building_meta.py)로 짐작한다.
   외벽은 daejeon-building-kit.js의 아틀라스 한 장과 재질 하나(타일마다 그리기 호출 하나).
   가까운 타일(detail)만 발코니 슬래브, 옥상 계단실과 물탱크, 동 번호, 난간벽 안쪽을 더한다. */
(function () {
  "use strict";

  const CELL = 32;
  const TY = { APT: 1, OFFICE: 2, MIXED: 3, VILLA: 4, HOUSE: 5, FACTORY: 6, SCHOOL: 7, CIVIC: 8, SHOP: 9, CHURCH: 10, GREEN: 11, PARK: 12, SHED: 13, HOTEL: 14 };
  const SHOP_FRONTS = [0x2f5f8a, 0xb2492f, 0x2f7a55, 0x7a4b8c, 0xc58a1f, 0x3a3f45, 0x8c2f3a, 0x1f6f78];
  const MATERIAL_COLOR = { brick: 0xa86a52, concrete: 0xb6b5a8, glass: 0x9badb7, metal: 0x9ea5a8, wood: 0x927458, stone: 0xa39c90, plaster: 0xd2c6ad };
  const HEX_COLOR = /^#[0-9a-f]{6}$/i;
  // 아파트 상표 포인트색(tools/build_daejeon_building_meta.py BRANDS 순서). 칠해진 색 띠, 동 번호 색으로만 쓴다.
  const BRAND = [0, 0x3d8a4f, 0x6a4c39, 0x4b4f57, 0x2e4f7c, 0x245f97, 0x2f8a63, 0x8a3b2e, 0x3b3f46,
    0xe07b22, 0x2c6aa0, 0x6b4a8f, 0x2d5f9e, 0x2f6f8f, 0x4e7f3c, 0x1f5c8c, 0x3c7d6b, 0x2c7c8e,
    0x3f9a52, 0xb05f8f, 0x2f6aa3, 0xc0484f, 0xc98b25, 0x2b7aa6, 0x3d6db0, 0x6a8f3a, 0x3f7f5f];
  const APT_WALL = [0xf1eee6, 0xece7da, 0xe8e3d6, 0xf3f2ee, 0xe3ded2, 0xefe9dc, 0xe6e4df];
  const APT_ACCENT = [0x2f6fa3, 0x3d8c5a, 0xb8573a, 0x7a5a9a, 0xc48a2c, 0x4e6b84, 0x8a3f3f, 0x2c8a8a];
  const BRICK = [0xa9583f, 0x9c5a44, 0xb36c4f, 0x8f5142, 0xc28763, 0xb9a283, 0xa47a62, 0x93664f];
  const VILLA_LIGHT = [0xe8e3d8, 0xd9d2c4, 0xc9c3b6, 0xe2d6c1];
  const STUCCO = [0xe9e2d2, 0xdcd0b8, 0xefe9de, 0xe7d7c6, 0xd5d0c3, 0xe3dccb, 0xcfc6b0];
  const SHOP_WALL = [0xddd0b8, 0xbfc1c0, 0xe8e6e0, 0xa1806a, 0x8b8784, 0xb0705a, 0xd8c3a0, 0xc9ccc9, 0x7d8890];
  const SHOP_ACCENT = [0xc6c9cc, 0x464c52, 0x8fa4b3, 0xa79b88, 0x5d6a74];
  const OFFICE_WALL = [0xd9d6cf, 0xc9c6c0, 0xb8b6b2, 0xe6e4de, 0x9a9894];
  const OFFICE_ACCENT = [0x4a5560, 0x2f3a44, 0x6b7a86, 0x8a9198, 0x3c4a3f];
  const METAL = [0xc9cdd0, 0x8fa3b4, 0xb8b39a, 0x6f8a9c, 0xd5d7d3, 0x9aa9a0];
  const PITCH_ROOF = [0x3f5f8a, 0x4f7a55, 0xa9533a, 0x6e4a3a, 0x5d6266, 0x2f6c6e, 0x8c3b32];
  const FLAT_ROOF_GREEN = 0x5f8f6a, FLAT_ROOF_GREY = 0x8d8f8a;

  function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return h >>> 0;
  }
  const pick = (list, h) => list[h % list.length];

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

  const gridKey = (i, j) => i * 65536 + j;

  function edgesOf(ring) {
    const edges = [];
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i], [ex, ez] = ring[(i + 1) % ring.length];
      const dx = ex - x, dz = ez - z, length = Math.hypot(dx, dz);
      if (length >= .05) edges.push({ x, z, length, ux: dx / length, uz: dz / length, nx: dz / length, nz: -dx / length });
    }
    return edges;
  }

  // Height is linear between triangle borders on the packed DEM. Include each
  // x, z and diagonal crossing so a valley between regular samples cannot leave
  // daylight under the wall. The packed grid starts on a multiple of its step.
  function foundationLow(edge, hAt, step, low) {
    const dx=edge.ux*edge.length, dz=edge.uz*edge.length;
    function scan(start, delta) {
      const stop = start + delta;
      const high = Math.max(start, stop);
      for (let line = (Math.floor(Math.min(start, stop)/step)+1)*step; line < high; line += step) {
        const fraction = (line-start)/delta;
        low = Math.min(low, hAt(edge.x+dx*fraction, edge.z+dz*fraction));
      }
    }
    scan(edge.x, dx);
    scan(edge.z, dz);
    scan(edge.x+edge.z, dx+dz);
    return low;
  }

  // 정점 버퍼: 위치, 법선, 벽색(정점색), 포인트색, 외벽 uv(칸 수, 층 수), 칸 정보(위층 칸, 1층 칸, 씨앗, 방식+유리*4)
  function batch() {
    let cap = 16384, n = 0, index = [];
    let position = new Float32Array(cap * 3), normal = new Int8Array(cap * 3), color = new Uint8Array(cap * 3),
      accent = new Uint8Array(cap * 3), uv = new Float32Array(cap * 2), info = new Uint8Array(cap * 4);
    let t0 = 255, t1 = 255, t2 = 255, a0 = 255, a1 = 255, a2 = 255, f0 = 0, f1 = 0, f2 = 0, f3 = 0;
    const byte = v => v >= 1 ? 255 : v <= 0 ? 0 : (v * 255 + .5) | 0;
    function grow() {
      cap *= 2;
      const g = (old, k, C) => { const a = new C(cap * k); a.set(old); return a; };
      position = g(position, 3, Float32Array); normal = g(normal, 3, Int8Array); color = g(color, 3, Uint8Array);
      accent = g(accent, 3, Uint8Array); uv = g(uv, 2, Float32Array); info = g(info, 4, Uint8Array);
    }
    function style(t, a, f) {
      a = a || t; f = f || SOLID;
      t0 = byte(t[0]); t1 = byte(t[1]); t2 = byte(t[2]); a0 = byte(a[0]); a1 = byte(a[1]); a2 = byte(a[2]);
      f0 = f[0]; f1 = f[1]; f2 = f[2]; f3 = f[3];
    }
    function vertex(x, y, z, nx, ny, nz, u = 0, v = 0) {
      if (n >= cap) grow();
      const i3 = n * 3;
      position[i3] = x; position[i3 + 1] = y; position[i3 + 2] = z;
      normal[i3] = Math.round(nx * 127); normal[i3 + 1] = Math.round(ny * 127); normal[i3 + 2] = Math.round(nz * 127);
      color[i3] = t0; color[i3 + 1] = t1; color[i3 + 2] = t2; accent[i3] = a0; accent[i3 + 1] = a1; accent[i3 + 2] = a2;
      uv[n * 2] = u; uv[n * 2 + 1] = v;
      const i4 = n * 4; info[i4] = f0; info[i4 + 1] = f1; info[i4 + 2] = f2; info[i4 + 3] = f3;
      return n++;
    }
    function quad(a, b, c, d, nn, uvs) {
      const i = uvs ? vertex(a[0], a[1], a[2], nn[0], nn[1], nn[2], uvs[0][0], uvs[0][1]) : vertex(a[0], a[1], a[2], nn[0], nn[1], nn[2]);
      if (uvs) {
        vertex(b[0], b[1], b[2], nn[0], nn[1], nn[2], uvs[1][0], uvs[1][1]);
        vertex(c[0], c[1], c[2], nn[0], nn[1], nn[2], uvs[2][0], uvs[2][1]);
        vertex(d[0], d[1], d[2], nn[0], nn[1], nn[2], uvs[3][0], uvs[3][1]);
      } else {
        vertex(b[0], b[1], b[2], nn[0], nn[1], nn[2]); vertex(c[0], c[1], c[2], nn[0], nn[1], nn[2]); vertex(d[0], d[1], d[2], nn[0], nn[1], nn[2]);
      }
      index.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    function finish(T, material, name) {
      if (!index.length) return null;
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(position.slice(0, n * 3), 3));
      g.setAttribute("normal", new T.BufferAttribute(normal.slice(0, n * 3), 3, true));
      g.setAttribute("color", new T.BufferAttribute(color.slice(0, n * 3), 3, true));
      g.setAttribute("facAccent", new T.BufferAttribute(accent.slice(0, n * 3), 3, true));
      g.setAttribute("facUv", new T.BufferAttribute(uv.slice(0, n * 2), 2));
      g.setAttribute("facInfo", new T.BufferAttribute(info.slice(0, n * 4), 4, false));
      g.setIndex(n > 65535 ? new T.Uint32BufferAttribute(index, 1) : new T.Uint16BufferAttribute(index, 1));
      g.computeBoundingSphere();
      const mesh = new T.Mesh(g, material);
      mesh.name = name;
      return mesh;
    }
    return { style, vertex, quad, index, finish };
  }
  const SOLID = [0, 0, 0, 0];
  const GROUND_BAND = 4.2;
  // 1층에 흔한 업종(daejeon-building-kit.js WORDS 번호): 공인중개사, 약국, 헤어살롱, 스터디카페, 휴대폰
  const GROUND_WORDS = [4, 5, 10, 13, 20];

  // 위치, 법선, uv만 있는 판(간판)
  function plainBatch() {
    const position = [], normal = [], uv = [], index = [];
    function quad(a, b, c, d, n, uvs) {
      const i = position.length / 3;
      for (const [p, t] of [[a, uvs[0]], [b, uvs[1]], [c, uvs[2]], [d, uvs[3]]]) { position.push(...p); normal.push(...n); uv.push(...t); }
      index.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    function wall(e, start, end, bottom, top, offset, u0, u1, v0, v1) {
      const ax = e.x + e.ux * start + e.nx * offset, az = e.z + e.uz * start + e.nz * offset;
      const bx = e.x + e.ux * end + e.nx * offset, bz = e.z + e.uz * end + e.nz * offset;
      quad([ax, bottom, az], [ax, top, az], [bx, top, bz], [bx, bottom, bz], [e.nx, 0, e.nz], [[u0, v0], [u0, v1], [u1, v1], [u1, v0]]);
    }
    function finish(T, material, name) {
      if (!index.length) return null;
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
      g.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.setIndex(index);
      g.computeBoundingSphere();
      const mesh = new T.Mesh(g, material);
      mesh.name = name;
      return mesh;
    }
    return { quad, wall, finish };
  }

  // 벽 한 면(edge를 따라 start~end, 높이 bottom~top). u는 칸 수, v는 층 수.
  function wall(out, e, start, end, bottom, top, offset, u0 = 0, u1 = 0, v0 = 0, v1 = 0) {
    const ax = e.x + e.ux * start + e.nx * offset, az = e.z + e.uz * start + e.nz * offset;
    const bx = e.x + e.ux * end + e.nx * offset, bz = e.z + e.uz * end + e.nz * offset;
    // 밖에서 보면 edge 방향(ux,uz)이 왼쪽을 향하므로 u를 거꾸로 매겨 그림이 뒤집히지 않게 한다
    out.quad([ax, bottom, az], [ax, top, az], [bx, top, bz], [bx, bottom, bz], [e.nx, 0, e.nz],
      [[u1, v0], [u1, v1], [u0, v1], [u0, v0]]);
  }

  function addRoof(T, out, p, holes, y) {
    const vectors = ring => ring.map(([x, z]) => new T.Vector2(x, z));
    const triangles = T.ShapeUtils.triangulateShape(vectors(p), holes.map(vectors));
    if (!triangles.length) return false;
    const first = out.vertex(p[0][0], y, p[0][1], 0, 1, 0);
    for (const [x, z] of p.slice(1)) out.vertex(x, y, z, 0, 1, 0);
    for (const ring of holes) for (const [x, z] of ring) out.vertex(x, y, z, 0, 1, 0);
    // A counterclockwise ring in the map's x/z plane faces down in Three.js.
    for (const [a, b, c] of triangles) out.index.push(first + a, first + c, first + b);
    return true;
  }

  // 임의의 평면 다각형(점 3~4개). 바깥 방향을 가리키도록 법선을 맞춘다.
  function face(out, points, hint) {
    const [a, b, c] = points;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const flip = hint ? nx * hint[0] + ny * hint[1] + nz * hint[2] < 0 : ny < 0;
    const s = (flip ? -1 : 1) / (Math.hypot(nx, ny, nz) || 1);
    nx *= s; ny *= s; nz *= s;
    const first = out.vertex(...a, nx, ny, nz);
    for (const p of points.slice(1)) out.vertex(...p, nx, ny, nz);
    for (let i = 1; i < points.length - 1; i++) out.index.push(first, first + i + (flip ? 1 : 0), first + i + (flip ? 0 : 1));
  }

  // 축(ux,uz)에 맞춘 상자. 가운데 cx,cz, 바닥 y0, 반길이 hl, 반폭 hw, 높이 h. 아랫면 없음.
  function box(out, cx, cz, ux, uz, hl, hw, y0, h, side, topColor) {
    const vx = -uz, vz = ux, y1 = y0 + h;
    const P = (a, b, y) => [cx + ux * a + vx * b, y, cz + uz * a + vz * b];
    const sides = [[[-hl, -hw], [hl, -hw], [-vx, -vz]], [[hl, -hw], [hl, hw], [ux, uz]], [[hl, hw], [-hl, hw], [vx, vz]], [[-hl, hw], [-hl, -hw], [-ux, -uz]]];
    for (const [[a0, b0], [a1, b1], [nx, nz]] of sides) out.quad(P(a0, b0, y0), P(a0, b0, y1), P(a1, b1, y1), P(a1, b1, y0), [nx, 0, nz]);
    if (topColor) out.style(topColor);
    out.quad(P(-hl, -hw, y1), P(-hl, hw, y1), P(hl, hw, y1), P(hl, -hw, y1), [0, 1, 0]);
  }

  // 박공(ridge=true) 또는 모임(hip) 지붕을 축에 맞춘 직사각형 위에. 박공 끝 삼각형은 벽색.
  function pitched(out, cx, cz, ux, uz, hl, hw, y0, rise, hip, roofC, wallC) {
    const vx = -uz, vz = ux;
    const P = (a, b, y) => [cx + ux * a + vx * b, y, cz + uz * a + vz * b];
    const r = hip ? Math.max(0, hl - hw) : hl;
    const A = P(-hl, -hw, y0), B = P(hl, -hw, y0), C = P(hl, hw, y0), D = P(-hl, hw, y0), E = P(-r, 0, y0 + rise), F = P(r, 0, y0 + rise);
    out.style(roofC);
    face(out, [A, B, F, E], [-vx, 1, -vz]);
    face(out, [C, D, E, F], [vx, 1, vz]);
    if (hip) { face(out, [B, C, F], [ux, 1, uz]); face(out, [D, A, E], [-ux, 1, -uz]); }
    else { out.style(wallC); face(out, [B, C, F], [ux, 0, uz]); face(out, [D, A, E], [-ux, 0, -uz]); }
  }

  // 바닥 모양: 가장 긴 변 방향 축, 그 축의 길이와 폭, 축에 맞춘 사각형 가운데, 채움 비율
  function frame(p, area) {
    let best = null;
    for (let i = 0; i < p.length; i++) {
      const [x, z] = p[i], [ex, ez] = p[(i + 1) % p.length], l = Math.hypot(ex - x, ez - z);
      if (!best || l > best.l) best = { l, ux: (ex - x) / l, uz: (ez - z) / l };
    }
    const { ux, uz } = best, vx = -uz, vz = ux;
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const [x, z] of p) { const a = x * ux + z * uz, b = x * vx + z * vz; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2;
    const L = a1 - a0, W = b1 - b0;
    return { ux, uz, L, W, cx: ux * am + vx * bm, cz: uz * am + vz * bm, fill: area / Math.max(1, L * W) };
  }

  function areaOf(p) {
    let a = 0;
    for (let i = 0; i < p.length; i++) { const [x, z] = p[i], [nx, nz] = p[(i + 1) % p.length]; a += x * nz - nx * z; }
    return Math.abs(a) / 2;
  }

  // 옛 도심(중구 은행동, 대흥동, 동구 대전역, 서대전) 대략 범위. 좌표는 캠퍼스 좌표계 m.
  const oldTown = (x, z) => (x > 3300 && x < 8200 && z > 2600 && z < 7200) || (x > -2300 && x < -1100 && z > 1300 && z < 2300);

  // 용도와 모양으로 한국 건물 유형 고르기
  function classify(b, f, area, meta, x, z) {
    const fl = b.fl || Math.max(1, Math.round(b.h / 3.3)), cls = meta ? meta[0] : 0, dong = meta ? meta[1] : 0, zone = meta ? meta[3] : 0;
    const aspect = f.L / Math.max(1, f.W), s = b.style;
    if (cls === 8) return TY.GREEN;
    if (cls === 14 || (b.h < 3.2 && area > 120 && s === "utility")) return TY.SHED;
    if (cls === 13) return TY.PARK;
    if (cls === 9) return TY.CHURCH;
    if (cls === 1 || dong) return fl >= 5 ? TY.APT : TY.VILLA;
    if (cls === 5 || (zone === 4 && (s === "civic" || area > 600) && fl >= 2 && fl <= 6)) return fl <= 6 ? TY.SCHOOL : TY.CIVIC;
    if (cls === 6) return fl >= 8 ? TY.OFFICE : TY.SCHOOL;
    if (cls === 7 || (s === "utility" && fl <= 3)) return fl <= 3 ? TY.FACTORY : TY.CIVIC;
    if (cls === 10 || cls === 11 || cls === 12) return fl >= 9 ? TY.OFFICE : TY.CIVIC;
    if (cls === 4) return fl >= 3 ? TY.OFFICE : TY.SHOP;
    if (cls === 2) return fl <= 2 ? TY.HOUSE : TY.VILLA;
    if (s === "tower") return fl >= 5 ? TY.APT : TY.VILLA;
    if (s === "civic") return fl >= 9 ? TY.OFFICE : fl <= 1 && area < 200 ? TY.SHOP : TY.CIVIC;
    if (s === "utility") return fl >= 9 ? TY.OFFICE : TY.CIVIC;
    if (s === "shop" || cls === 3) {
      if (fl >= 12) {
        if (zone === 1 || (meta && meta[2])) return TY.APT;
        return area < 700 && aspect < 1.6 && (hash(String(b.id)) & 3) === 0 ? TY.HOTEL : TY.OFFICE;
      }
      if (fl >= 3) return zone === 1 && area < 260 && fl <= 5 ? TY.VILLA : (fl >= 6 && area < 500 && (hash(String(b.id)) % 5) === 0 ? TY.HOTEL : TY.MIXED);
      return TY.SHOP;
    }
    // housing
    if (fl >= 6) return TY.APT;
    if (fl >= 3) return TY.VILLA;
    if (fl === 2 && area > 220 && zone !== 1) return TY.VILLA;
    return TY.HOUSE;
  }

  // 이름난 건물: 정부대전청사 1~4동(둔산, 화강석 격자와 옥상 왕관)
  const LANDMARK = { "kr:71:267:5": "gov", "kr:71:267:6": "gov", "kr:71:267:8": "gov", "kr:71:267:9": "gov" };
  const kit = () => window.KaistDaejeonBuildingKit;
  // 단지 이름에서 벽에 쓰는 짧은 이름: 상표가 있으면 상표, 아니면 '아파트', 'N단지' 앞말을 뺀 이름
  const BRAND_WORDS = ["푸르지오", "힐스테이트", "자이", "래미안", "더샵", "e편한세상", "롯데캐슬", "아이파크", "꿈에그린", "리슈빌", "예미지", "센트레빌", "데시앙", "스위첸", "어울림", "휴먼시아"];
  function wallName(name) {
    for (const w of BRAND_WORDS) if (name.includes(w)) return w;
    let n = name.replace(/\(.*?\)/g, "").replace(/아파트|APT/gi, "").replace(/^.*?\d+\s*단지\s*/, "").replace(/\d+\s*차$/, m => m).trim();
    if (!n || n.length > 9 || /마을$|단지$/.test(n)) return "";
    return n;
  }
  const metaById = new Map(), complexById = new Map();
  let metaIndex = null;

  // 단서 파일은 타일 레이어로 받는다(daejeon-city.js가 건물을 짓기 전에 load를 기다린다).
  (window.KaistDaejeonLayers = window.KaistDaejeonLayers || []).push({
    name: "bldmeta",
    async load({ key, root }) {
      if (!metaIndex) metaIndex = fetch(new URL("bldmeta/index.json", root)).then(r => r.ok ? r.json() : null).then(i => i && { ...i, set: new Set(i.keys) }).catch(() => null);
      const index = await metaIndex;
      if (!index || !index.set.has(key)) return null;
      const data = await fetch(new URL("bldmeta/" + key + ".json?v=" + index.version, root)).then(r => r.ok ? r.json() : null);
      if (!data) return null;
      for (const [id, m] of Object.entries(data.b)) {
        metaById.set(id, m);
        if (m[2] && data.c && data.c[m[2] - 1]) complexById.set(id, data.c[m[2] - 1]);
      }
      return null;
    },
    build() { return null; }
  });

  // 건축물대장 표제부(tools/build_daejeon_bldreg.py, content/daejeon/bldreg): [지상층, 높이 dm, 용도, 사용승인연도, 구조, 지붕, 이름].
  // 층수, 높이, 용도(건물 유형), 연식(낡은 외관)에 쓴다. 손 모델 등록부(daejeon-models.js)가 있는 건물은 건드리지 않는다. ?bldreg=off
  const regById = new Map();
  let regIndex = null;
  // 대장 용도 번호(bldreg/index.json uses 순서) → Overture class 묶음 번호(classify의 cls)
  const REG_CLS = [0, 2, 1, 3, 3, 3, 4, 3, 5, 10, 9, 11, 11, 11, 7, 7, 13, 12, 3, 7, 7, 11, 0];
  if (new URLSearchParams(location.search).get("bldreg") !== "off") (window.KaistDaejeonLayers = window.KaistDaejeonLayers || []).push({
    name: "bldreg",
    async load({ key, root }) {
      if (!regIndex) regIndex = fetch(new URL("bldreg/index.json", root)).then(r => r.ok ? r.json() : null).then(i => i && { ...i, set: new Set(i.keys) }).catch(() => null);
      const index = await regIndex;
      if (!index || !index.set.has(key)) return null;
      const data = await fetch(new URL("bldreg/" + key + ".json?v=" + index.version, root)).then(r => r.ok ? r.json() : null);
      if (data) for (const [id, r] of Object.entries(data.b)) regById.set(id, r);
      return null;
    },
    build() { return null; }
  });
  function registryAdjust(b) {
    const r = regById.get(b.id);
    if (!r) return b;
    const fl = r[0], h = r[1] / 10;
    if (!fl && !h) return b;
    const oldFl = b.fl || Math.max(1, Math.round(b.h / 3.3));
    let height = h || b.h;
    if (!h && fl && fl !== oldFl) height = fl * Math.min(4.2, Math.max(2.9, b.h / oldFl)) + (fl <= 2 ? .6 : 1);
    return Object.assign({}, b, { fl: fl || b.fl, h: height });
  }

  // 항공사진에서 잰 지붕 색(tools/build_daejeon_roof_colors.py, content/daejeon/roofs). 16진수 세 자리 sRGB.
  const roofById = new Map();
  let roofIndex = null;
  if (new URLSearchParams(location.search).get("roofs") !== "off") (window.KaistDaejeonLayers = window.KaistDaejeonLayers || []).push({
    name: "roofs",
    async load({ key, root }) {
      if (!roofIndex) roofIndex = fetch(new URL("roofs/index.json", root)).then(r => r.ok ? r.json() : null).then(i => i && { ...i, set: new Set(i.keys) }).catch(() => null);
      const index = await roofIndex;
      if (!index || !index.set.has(key)) return null;
      const data = await fetch(new URL("roofs/" + key + ".json?v=" + index.version, root)).then(r => r.ok ? r.json() : null);
      if (data) for (const [id, c] of Object.entries(data.r)) roofById.set(id, parseInt(c[0] + c[0] + c[1] + c[1] + c[2] + c[2], 16));
      return null;
    },
    build() { return null; }
  });

  function addShopFascia(out, e, seed, grade, floorHeight, color, shop) {
    if (e.length < 3 || floorHeight < 2.5) return;
    const margin = Math.min(.8, e.length * .12);
    const center = shop ? (shop.p[0] - e.x) * e.ux + (shop.p[1] - e.z) * e.uz : e.length / 2;
    const half = shop ? Math.max(1.15, shop.w * .57) : e.length / 2 - margin;
    const start = Math.max(margin, center - half), end = Math.min(e.length - margin, center + half);
    if (end - start < 1.3) return;
    const fascia = grade + (shop ? Math.max(2.55, floorHeight * .815) : floorHeight * .815);
    const fasciaHalf = shop ? Math.max(.29, Math.min(.49, shop.w * .185 + .04)) : floorHeight * .085;
    out.style(color(SHOP_FRONTS[(seed >>> 3) % SHOP_FRONTS.length]));
    wall(out, e, start, end, fascia - fasciaHalf, fascia + fasciaHalf, .13);
    // 가게 앞 차양 아랫면
    out.style(color(0x30353a));
    const ax = e.x + e.ux * start, az = e.z + e.uz * start, bx = e.x + e.ux * end, bz = e.z + e.uz * end, y = fascia - fasciaHalf;
    out.quad([ax, y, az], [bx, y, bz], [bx + e.nx * .13, y, bz + e.nz * .13], [ax + e.nx * .13, y, az + e.nz * .13], [0, -1, 0]);
  }

  window.KaistDaejeonBuildings = function (K, tileBuildings, hAt, detail, storefronts = [], terrainStep = 0) {
    const T = K.T, Kit = kit();
    const mesh = new T.Group();
    mesh.name = "daejeon-buildings";
    const out = batch(), grid = new Map(), buildings = [];
    const sign = plainBatch(), signs = Kit.signMaterial(K);
    const colorCache = new Map();
    const color = hex => {
      if (!colorCache.has(hex)) { const c = new T.Color(hex); colorCache.set(hex, [c.r, c.g, c.b]); }
      return colorCache.get(hex);
    };
    const shade = (rgb, k) => [rgb[0] * k, rgb[1] * k, rgb[2] * k];
    const near = detail && !K.mobile;
    // paintAtlas registers CELL indices. Populate them before encoding the first tile,
    // regardless of which neighbourhood finishes downloading first.
    const { material } = Kit.material(K);
    const CE = Kit.CELL;

    // 1층 실제 상호(shops)와 위층 실제 상호가 있는 층(upperShops: 건물 id → 층 번호 모음)
    const shops = new Map(), upperShops = new Map();
    if (detail) for (const shop of storefronts || []) {
      if (shop.f > 1) {
        if (!upperShops.has(shop.b)) upperShops.set(shop.b, new Set());
        upperShops.get(shop.b).add(shop.f);
        continue;
      }
      if (!shops.has(shop.b)) shops.set(shop.b, []);
      shops.get(shop.b).push(shop);
    }

    // 1단계: 바닥 모양, 땅 높이, 찾기 격자
    const sites = [];
    // 구역 스레드의 건물별 덮어쓰기 등록부(daejeon-models.js, PR #124): 높이, 층수 고침과 손 모델.
    const models = window.KaistDaejeonModels;
    for (const source of tileBuildings) {
      const adjusted = models?.find(source) ? models.adjust(source) : registryAdjust(source);
      const review = window.KaistDaejeonFronts?.review(adjusted);
      const b = review ? {...adjusted, h:review.profile.height ?? adjusted.h, fl:review.profile.floors ?? adjusted.fl} : adjusted;
      const p = polygon(b.p, true);
      if (!p.length || !Number.isFinite(b.h) || b.h <= 0) continue;
      const holes = (b.holes || []).map(ring => polygon(ring, false)).filter(ring => ring.length);
      let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity, low = Infinity, grade = -Infinity;
      for (const [x, z] of p) {
        x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z);
        const h = hAt(x, z);
        low = Math.min(low, h); grade = Math.max(grade, h);
      }
      if (!Number.isFinite(grade)) continue;
      const outer = edgesOf(p);
      for (const e of outer) {
        const pieces = Math.ceil(e.length / 12);
        for (let i = 1; i < pieces; i++) {
          const h = hAt(e.x + e.ux * e.length * i / pieces, e.z + e.uz * e.length * i / pieces);
          low = Math.min(low, h); grade = Math.max(grade, h);
        }
      }
      if (terrainStep > 0) {
        for (const hole of holes) for (const [x, z] of hole) low = Math.min(low, hAt(x, z));
        for (const e of outer.concat(...holes.map(edgesOf))) low = foundationLow(e, hAt, terrainStep, low);
      }
      const base = low - .15, top = grade + b.h;
      const building = { b, i: b.id, p, holes, box: [x0, z0, x1, z1], base, y0: base, top, c: b.c || [(x0 + x1) / 2, (z0 + z1) / 2], floors: b.fl };
      if (review) { building.review = review; building.grade = grade; }
      buildings.push(building);
      sites.push({ building, outer, grade });
      for (let iz = Math.floor(z0 / CELL); iz <= Math.floor(z1 / CELL); iz++) for (let ix = Math.floor(x0 / CELL); ix <= Math.floor(x1 / CELL); ix++) {
        const k = gridKey(ix, iz);
        if (!grid.has(k)) grid.set(k, []);
        grid.get(k).push(building);
      }
    }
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
    // 벽 바로 바깥이 다른 건물이면 맞벽(창 없음)
    const party = (e, self, y) => {
      for (const t of [.3, .7]) {
        const x = e.x + e.ux * e.length * t + e.nx * .9, z = e.z + e.uz * e.length * t + e.nz * .9;
        const o = at(x, z);
        if (o && o !== self && o.top > y) return true;
      }
      return false;
    };

    // 아파트 동 번호: 단지(또는 타일)마다 위치 순서로 101부터, 실제 이름이 있으면 그것
    const dongOf = new Map();
    {
      const groups = new Map();
      for (const s of sites) {
        const m = metaById.get(s.building.b.id);
        if (m && m[1]) { dongOf.set(s.building, m[1]); continue; }
        const cx = complexById.get(s.building.b.id);
        const g = cx ? cx[0] : "_";
        if (!groups.has(g)) groups.set(g, []);
        groups.get(g).push(s);
      }
      for (const list of groups.values()) {
        list.sort((a, b) => (a.building.c[1] - b.building.c[1]) || (a.building.c[0] - b.building.c[0]));
        let n = 101;
        for (const s of list) if (s.building.b.fl >= 5) dongOf.set(s.building, n++);
      }
    }

    // 2단계: 유형별 외벽, 지붕, 옥상
    // 등록부 모델은 정점마다 색(tint)을 넘긴다. 무늬 없는 단색 칸으로 같은 버퍼에 쌓는다.
    const modelOut = {
      index: out.index,
      vertex(x, y, z, nx, ny, nz, tint) {
        if (tint) out.style([tint.r, tint.g, tint.b]);
        return out.vertex(x, y, z, nx, ny, nz);
      },
    };
    const modelPalette = hex => { const [r, g, bb] = color(hex); return { r, g, b: bb }; };
    for (const { building, outer, grade } of sites) {
      const { b, p, holes, base, top } = building;
      if (models) {
        const modelTop = models.build(b, { out: modelOut, palette: modelPalette, p, grade, base, detail, hAt });
        if (modelTop) { building.top = modelTop; building.ty = "model"; building.model = !models.find(b)?.storefronts; continue; }
      }
      const seed = hash(String(b.id)), r = k => ((seed >>> k) & 255) / 255;
      const area = areaOf(p), f = frame(p, area);
      const reg = models?.find(b) ? null : regById.get(b.id);
      const metaRaw = metaById.get(b.id), cplx = complexById.get(b.id);
      // 대장 용도가 있으면 Overture class 단서보다 앞선다(동 번호, 단지, 용도 지역 단서는 그대로).
      // 1층에 가게가 있는 단독, 공동주택(다가구 상가주택 등)은 지도의 상가 모양을 그대로 둔다.
      const regCls = reg && !((reg[2] === 1 || reg[2] === 2) && (b.style === "shop" || shops.has(b.id))) ? REG_CLS[reg[2]] : 0;
      const meta = regCls ? [regCls, metaRaw?.[1] || 0, metaRaw?.[2] || 0, metaRaw?.[3] || 0] : metaRaw;
      const [mx, mz] = building.c;
      let ty = classify(b, f, area, meta, mx, mz);
      if (reg && reg[2] === 7 && b.fl >= 4 && ty !== TY.APT) ty = TY.HOTEL;
      const landmark = LANDMARK[b.id];
      if (landmark === "gov") ty = TY.CIVIC;
      // 넓은 바닥의 4~14층 상업 건물은 백화점, 대형 상가(창 없는 판넬 벽)
      const mall = !landmark && (ty === TY.MIXED || ty === TY.OFFICE) && area > 3500 && b.fl >= 4 && b.fl <= 14;
      // 사용승인 1996년 전이면 낡은 외관, 2006년 뒤면 새 외관, 그 사이나 모르면 옛 도심 범위로.
      const year = reg?.[3] || 0;
      const old = year ? year < 1996 || (year < 2006 && oldTown(mx, mz)) : oldTown(mx, mz);
      const appearance = b.appearance || {};
      let floors = Math.min(80, Math.max(1, Math.round(b.fl || b.h / 3.3)));
      const height = top - grade;
      if (height / floors > 4.6 && ty !== TY.FACTORY && ty !== TY.CHURCH && ty !== TY.GREEN && ty !== TY.SHED) floors = Math.max(1, Math.round(height / (ty === TY.APT ? 2.9 : 3.5)));
      if (height / floors < 2.4) floors = Math.max(1, Math.floor(height / 2.6));
      building.ty = ty;
      building.floors = b.fl;

      // 색과 칸 고르기
      const brandSeed = cplx ? hash(cplx[0]) : seed;
      let wallC, accC, roofC, capC, glassI = 0, bay = 3.3;
      let up = { front: CE.blank, back: CE.blank, side: CE.blank }, ground = { front: CE.blank, back: CE.blank, side: CE.blank };
      let roof = "flat", rooftop = null, parapet = .9, slabs = false, numbers = false;
      const slab = f.L / Math.max(1, f.W) >= 1.8;
      switch (ty) {
        case TY.APT: {
          const newer = cplx ? !/크로바|목련|한마루|무궁화|국화|수정|샘머리|엑스포|한빛|둥지|가람|청솔|열매|나래|주공/.test(cplx[0]) && (brandSeed & 3) !== 0 : (seed & 3) !== 0 && !old;
          wallC = color(pick(APT_WALL, brandSeed >>> 2));
          accC = color(cplx && cplx[1] ? BRAND[cplx[1]] : pick(APT_ACCENT, brandSeed >>> 5));
          roofC = color(FLAT_ROOF_GREY); capC = shade(wallC, .93);
          bay = 3.2; glassI = newer ? (brandSeed & 16 ? 6 : 1) : 0;
          const corridor = !newer && slab && f.L > 45 && (brandSeed & 8);
          up = { front: newer ? CE.aptFront : CE.aptFrontOld, back: corridor ? CE.aptCorridor : CE.aptBack, side: CE.blank };
          const pil = newer && (brandSeed & 32);
          ground = { front: pil ? CE.piloti : up.front, back: pil ? CE.piloti : CE.aptLobby, side: CE.blank };
          if (!slab) up.side = up.front, ground.side = ground.front;
          rooftop = newer ? "aptNew" : "aptOld"; slabs = true; numbers = true; parapet = 1.2;
          break;
        }
        case TY.OFFICE: case TY.HOTEL: {
          const kind = ty === TY.HOTEL ? 3 : seed % 5;
          wallC = color(pick(OFFICE_WALL, seed >>> 4)); accC = color(pick(OFFICE_ACCENT, seed >>> 7));
          roofC = color(0x7d807e); capC = shade(wallC, .9); bay = 3.6;
          glassI = [1, 3, 6, 2, 5, 7, 4][(seed >>> 9) % 7];
          const c = [CE.curtain, CE.curtainFin, CE.stoneGrid, CE.ribbon, CE.officetel][kind];
          up = { front: c, back: c, side: kind === 0 && !slab ? c : kind === 4 ? CE.blank : c };
          ground = { front: CE.store2, back: CE.store2, side: CE.store2 };
          if (kind === 2) { wallC = color(pick([0xc9c3b6, 0xb3aea4, 0xd8d2c4, 0x9f9b95], seed >>> 11)); glassI = 3; }
          rooftop = "office"; parapet = 1.3;
          break;
        }
        case TY.MIXED: {
          const tileWall = old ? pick([0xcfc4b0, 0xb9b2a4, 0xa58f7d, 0xc0b8a8, 0x9a8f85, 0xd8cdb8], seed >>> 4) : pick(SHOP_WALL, seed >>> 4);
          wallC = color(tileWall); accC = color(pick(SHOP_ACCENT, seed >>> 8)); roofC = color(r(13) < .5 ? FLAT_ROOF_GREEN : FLAT_ROOF_GREY); capC = shade(wallC, .9);
          bay = 3.6; glassI = [0, 1, 3, 5][seed >>> 11 & 3];
          const c = old ? (r(15) < .55 ? CE.oldUp : CE.shopPair) : [CE.shopRibbon, CE.shopPair, CE.ribbon, CE.officetel, CE.shopRibbon][seed % 5];
          up = { front: c, back: CE.shopPair, side: c };
          ground = { front: old && r(17) < .3 ? CE.shutter : (seed & 64 ? CE.store : CE.store2), back: CE.store2, side: CE.store };
          rooftop = "shop"; parapet = 1;
          break;
        }
        case TY.SHOP: {
          wallC = color(old ? pick([0xd8d0c0, 0xc9bfae, 0xb5aa98, 0xe2dccd], seed >>> 4) : pick(STUCCO.concat(SHOP_WALL), seed >>> 4));
          accC = color(pick(SHOP_ACCENT, seed >>> 8)); roofC = color(r(13) < .55 ? FLAT_ROOF_GREEN : FLAT_ROOF_GREY); capC = shade(wallC, .88);
          bay = 3.6;
          up = { front: old ? CE.oldUp : CE.shopPair, back: CE.houseWin, side: CE.houseWin };
          ground = { front: old && r(17) < .35 ? CE.shutter : (seed & 64 ? CE.store : CE.store2), back: CE.houseDoor, side: CE.store2 };
          rooftop = "villa"; parapet = .8;
          if (floors <= 1 && f.fill > .82 && r(19) < .35) roof = "hip";
          break;
        }
        case TY.VILLA: {
          const light = r(4) < .28;
          wallC = color(light ? pick(VILLA_LIGHT, seed >>> 5) : pick(BRICK, seed >>> 5));
          accC = color(light ? pick([0x8a6f5a, 0x6f7d86, 0xa65b45], seed >>> 9) : pick([0xe6e2d8, 0xd9d2c4, 0x7c4a3a], seed >>> 9));
          roofC = color(r(13) < .65 ? FLAT_ROOF_GREEN : FLAT_ROOF_GREY); capC = color(light ? 0xd9d5cc : 0xe4e0d6);
          bay = 3.4;
          const winC = light ? CE.villaTile : (seed & 16 ? CE.villaWin : CE.villaSmall);
          up = { front: winC, back: CE.villaSmall, side: light ? CE.villaTile : CE.villaSmall };
          const pil = floors >= 4 || r(21) < .5;
          ground = { front: pil ? CE.villaPiloti : CE.villaEntry, back: pil ? CE.villaPiloti : CE.villaSmall, side: CE.villaSmall };
          if (light) for (const k of ["front", "back", "side"]) if (ground[k] === CE.villaSmall) ground[k] = CE.villaTile;
          rooftop = "villa"; parapet = .9;
          if (r(23) < .22 && f.fill > .8) roof = "hip";
          else if (r(23) < .55 && f.W > 7) { roof = "mansard"; roofC = color(pick(PITCH_ROOF, seed >>> 15)); }
          break;
        }
        case TY.HOUSE: {
          wallC = color(r(4) < .3 ? pick(BRICK, seed >>> 5) : pick(STUCCO, seed >>> 5)); accC = color(0x8a7060);
          bay = 3.6; up = { front: CE.houseWin, back: CE.houseWin, side: CE.houseWin };
          ground = { front: seed & 8 ? CE.houseDoor : CE.houseWin, back: CE.houseWin, side: CE.houseWin };
          const pitchedOk = f.fill > .78 && f.W >= 4 && f.W <= 16;
          roof = pitchedOk && r(9) < (old ? .45 : .7) ? (r(11) < .55 ? "hip" : "gable") : "flat";
          roofC = color(roof === "flat" ? (r(13) < .7 ? FLAT_ROOF_GREEN : FLAT_ROOF_GREY) : pick(PITCH_ROOF, seed >>> 15));
          capC = shade(wallC, .9); rooftop = roof === "flat" ? "villa" : null; parapet = .6;
          break;
        }
        case TY.FACTORY: case TY.SHED: case TY.GREEN: {
          wallC = color(pick(METAL, seed >>> 4)); accC = color(pick([0x2f5d8c, 0x5d6468, 0x3f6f5a, 0x9a3b32], seed >>> 7));
          roofC = color(pick([0x4a6f99, 0x8a8f93, 0x5b8a74, 0xa9b0b2, 0x8a4a3a], seed >>> 10)); capC = roofC;
          bay = 5; floors = 1;
          up = { front: CE.metal, back: CE.metal, side: CE.metal }; ground = { front: CE.metalDoor, back: CE.metal, side: CE.metal };
          if (ty === TY.GREEN) { wallC = color(0xffffff); roofC = color(0xdfe6e3); up = ground = { front: CE.greenhouse, back: CE.greenhouse, side: CE.greenhouse }; }
          roof = f.fill > .75 && f.W < 40 ? "gable" : "flat"; parapet = .3;
          break;
        }
        case TY.SCHOOL: {
          wallC = color(r(4) < .45 ? pick([0xa8644c, 0xb36f52, 0x9c5e48], seed >>> 5) : pick([0xe8dfc8, 0xeee8da, 0xdcd3bd], seed >>> 5));
          accC = color(pick([0x3f7f5a, 0xc0763a, 0x3a6a9a, 0x8a5a3a], seed >>> 8)); roofC = color(FLAT_ROOF_GREEN); capC = color(0xe9e6dc);
          bay = 3.8; up = { front: CE.school, back: CE.school, side: CE.blank }; ground = { front: CE.school, back: CE.school, side: CE.blank };
          rooftop = "shop"; parapet = 1;
          break;
        }
        case TY.CHURCH: {
          wallC = color(pick(BRICK, seed >>> 5)); accC = color(0xe4e0d6); roofC = color(pick(PITCH_ROOF, seed >>> 9)); capC = color(0xe4e0d6);
          bay = 3.4; floors = Math.max(1, Math.min(floors, 3));
          up = ground = { front: CE.church, back: CE.church, side: CE.church };
          roof = f.fill > .75 ? "gable" : "flat"; rooftop = "church";
          break;
        }
        case TY.PARK: {
          wallC = color(0xd6d4cf); accC = wallC; roofC = color(0x8d8f8a); capC = wallC; bay = 5;
          up = ground = { front: CE.parking, back: CE.parking, side: CE.parking };
          break;
        }
        default: { // CIVIC
          const stoneWall = r(4) < .55;
          wallC = color(stoneWall ? pick([0xcfc9bc, 0xb9b4aa, 0xddd8cc, 0xa9a49c], seed >>> 5) : pick(STUCCO, seed >>> 5));
          accC = color(pick(OFFICE_ACCENT, seed >>> 8)); roofC = color(r(13) < .5 ? FLAT_ROOF_GREEN : FLAT_ROOF_GREY); capC = shade(wallC, .9);
          bay = 3.8; glassI = 3;
          const c = stoneWall ? CE.stoneGrid : CE.school;
          up = { front: c, back: c, side: c }; ground = { front: CE.store2, back: c, side: c };
          rooftop = "shop"; parapet = 1;
        }
      }
      if (landmark === "gov") {
        wallC = color(0xc9c5bb); accC = color(0x6b7378); capC = color(0xb3afa6); glassI = 3; bay = 3.6;
        up = { front: CE.govGrid, back: CE.govGrid, side: CE.govGrid }; ground = { front: CE.stoneGrid, back: CE.stoneGrid, side: CE.stoneGrid };
        rooftop = "office"; parapet = 2.2;
      } else if (mall) {
        wallC = color(pick([0xe7e1d3, 0xd8d6d0, 0xc9b9a0, 0xe9e7e2, 0xbfc4c6], seed >>> 4)); capC = shade(wallC, .9);
        up = { front: CE.panel, back: CE.panel, side: CE.panel }; ground = { front: CE.store2, back: CE.panel, side: CE.store2 };
        rooftop = "office"; parapet = 1.5;
      }
      if (HEX_COLOR.test(appearance.wallColor)) wallC = color(appearance.wallColor);
      else if (MATERIAL_COLOR[appearance.material]) wallC = color(MATERIAL_COLOR[appearance.material]);
      // 지붕 색: 지도 태그 > 항공사진 표본 > 유형별 팔레트
      const aerial = roofById.get(b.id);
      if (aerial !== undefined && ty !== TY.GREEN) roofC = color(aerial);
      if (HEX_COLOR.test(appearance.roofColor)) roofC = color(appearance.roofColor);
      if (appearance.roofShape === "gabled") roof = "gable";
      if (appearance.roofShape === "hipped") roof = "hip";
      // 박공, 모임 지붕은 거의 직사각형 바닥에만(축에 맞춘 사각형 위)
      if (roof !== "flat" && (holes.length || f.fill < .7 || f.W < 3 || f.L < 4)) roof = "flat";
      const review = building.review;
      if (review) {
        if (review.wall) wallC = color(review.wall);
        roof = "flat";
        parapet = 0;
        window.KaistDaejeonFronts.draw(modelOut, grade, top, review, modelPalette);
      }
      const seedByte = seed >>> 24;
      const fh = height / floors;
      // koreaworld 방식 층 띠: 상가, 사무, 관공서의 1층은 약 4.2 m(가게 천장고 + 간판 띠), 위층은 남은 높이를 나눈다.
      const storeBand = (ty === TY.SHOP || ty === TY.MIXED || ty === TY.OFFICE || ty === TY.HOTEL || ty === TY.CIVIC || mall) && floors >= 2;
      const groundH = storeBand && (height - GROUND_BAND) / (floors - 1) >= 2.7 ? GROUND_BAND : fh;
      building.groundH = groundH;

      // 기단(땅 높이 차)

      // 외벽
      const wallTop = top;
      const parapetH = roof === "flat" ? Math.min(parapet, height * .12) : 0;
      const facadeTop = wallTop - parapetH;
      const longSides = slab || ty === TY.APT;
      const faces = [];
      for (const e of outer.concat(...holes.map(r => edgesOf(r).map(e => ({ ...e, inner: true }))))) {
        if (review && !e.inner && review.faces.some(({edge}) => Math.hypot(edge.x-e.x,edge.z-e.z)<.01)) {
          out.style(wallC);
          wall(out, e, 0, e.length, base, wallTop, 0);
          continue;
        }
        const along = Math.abs(e.ux * f.ux + e.uz * f.uz);
        let role;
        if (ty === TY.APT && !slab) role = e.nz < -.55 ? "back" : "front";
        else if (longSides && f.L / Math.max(1, f.W) > 1.25) role = along > .7 ? (e.nz + e.nx * .35 > 0 ? "front" : "back") : "side";
        else role = e.length >= 6 && (e.nz + e.nx * .35 > -.2) ? "front" : e.length >= 6 ? "back" : "side";
        // 상가는 간판 있는 면과 긴 면이 앞
        if ((ty === TY.MIXED || ty === TY.SHOP) && shops.has(b.id)) role = shops.get(b.id).some(s => Math.abs((s.p[0] - e.x) * e.nx + (s.p[1] - e.z) * e.nz) < .3 && (s.p[0] - e.x) * e.ux + (s.p[1] - e.z) * e.uz > -.2 && (s.p[0] - e.x) * e.ux + (s.p[1] - e.z) * e.uz < e.length + .2) ? "front" : role === "front" ? "side" : role;
        const blind = e.length < 1.8 || party(e, building, grade + fh * .5);
        e.blind = blind;
        // 비탈: 벽마다 그 벽 아래 땅에서 1층을 시작한다(간판 높이와 같은 기준)
        const eg = e.inner ? grade : Math.min(grade, Math.max(base + .15, Math.min(hAt(e.x, e.z), hAt(e.x + e.ux * e.length, e.z + e.uz * e.length), hAt(e.x + e.ux * e.length / 2, e.z + e.uz * e.length / 2))));
        const efh = (facadeTop - eg) / ((facadeTop - grade) / fh);
        // 1층 띠 높이(벽 아래 땅에서), 위층 한 층 높이
        const eG = groundH === fh ? efh : groundH * efh / fh;
        const eU = floors > 1 ? (facadeTop - eg - eG) / (floors - 1) : efh;
        faces.push({ e, eg, efh, role, blind, eG, eU });
        if (eg > base + .01) { out.style(shade(wallC, .62)); wall(out, e, 0, e.length, base, eg, 0); }
        const bays = Math.max(1, Math.round(e.length / bay));
        // Keep the exact projected bay grid, including the slope-adjusted shop level.
        // The shared camera-local pass only decorates unreviewed outer walls.
        if (detail && K.citySurfaces?.details && !review && !blind && !e.inner && e.length >= 3) {
          (building.detailFaces ||= []).push({e,eg,eG,eU,bays,floors,upper:up[role],lower:ground[role],seed,
            signed:upperShops.get(b.id)});
        }
        if (blind) {
          out.style(wallC, accC, [ty === TY.VILLA && wallC[0] > wallC[2] * 1.3 ? CE.blankBrick : CE.blank, 0, seedByte, 2 + glassI * 4]);
          wall(out, e, 0, e.length, eg, facadeTop, 0, 0, Math.max(1, e.length / 3.5), 0, (facadeTop - eg) / efh);
        } else {
          out.style(wallC, accC, [up[role], ground[role], seedByte, 1 + glassI * 4]);
          if (eG !== efh && floors > 1) {
            // 1층 띠(v 0~1)와 위층(v 1~층수)을 따로 깔아 칸 무늬가 층 높이를 따라가게 한다
            wall(out, e, 0, e.length, eg, eg + eG, 0, 0, bays, 0, 1);
            wall(out, e, 0, e.length, eg + eG, facadeTop, 0, 0, bays, 1, floors);
          } else wall(out, e, 0, e.length, eg, facadeTop, 0, 0, bays, 0, (facadeTop - eg) / efh);
        }
        if (parapetH > 0) { out.style(capC); wall(out, e, 0, e.length, facadeTop, wallTop, 0); }
      }

      // 지붕
      if (roof === "mansard") {
        // 다세대 빌라의 경사 지붕띠(망사드): 벽 위에서 안쪽으로 1m 들어가며 1.5m 오르는 기와 띠, 안쪽은 평지붕
        const k = Math.max(.4, 1 - 1.1 / Math.max(2.5, Math.min(f.L, f.W) / 2)), [ccx, ccz] = [f.cx, f.cz];
        const inner = p.map(([x, z]) => [ccx + (x - ccx) * k, ccz + (z - ccz) * k]);
        const rise = 1.5;
        out.style(roofC);
        for (let i = 0; i < p.length; i++) {
          const j = (i + 1) % p.length, a = p[i], b2 = p[j], ia = inner[i], ib = inner[j];
          if (Math.hypot(b2[0] - a[0], b2[1] - a[1]) < .05) continue;
          const nx = b2[1] - a[1], nz = -(b2[0] - a[0]);
          face(out, [[a[0], wallTop, a[1]], [b2[0], wallTop, b2[1]], [ib[0], wallTop + rise, ib[1]], [ia[0], wallTop + rise, ia[1]]], [nx, 1, nz]);
        }
        out.style(aerial !== undefined ? roofC : color(FLAT_ROOF_GREEN));
        if (!addRoof(T, out, inner, [], wallTop + rise)) addRoof(T, out, p, holes, wallTop);
      } else if (roof === "flat") {
        const roofY = parapetH > 0 && near ? wallTop - parapetH + .15 : wallTop;
        out.style(roofC);
        if (!addRoof(T, out, p, holes, roofY)) continue;
        if (parapetH > 0 && near) {
          // 난간벽 안쪽 면과 윗면
          out.style(shade(capC, .85));
          for (const e of outer) {
            const ax = e.x - e.nx * .25, az = e.z - e.nz * .25, bx = e.x + e.ux * e.length - e.nx * .25, bz = e.z + e.uz * e.length - e.nz * .25;
            out.quad([bx, roofY, bz], [bx, wallTop, bz], [ax, wallTop, az], [ax, roofY, az], [-e.nx, 0, -e.nz]);
          }
          out.style(shade(capC, 1.05));
          for (const e of outer) {
            const ax = e.x, az = e.z, bx = e.x + e.ux * e.length, bz = e.z + e.uz * e.length;
            out.quad([ax, wallTop, az], [ax - e.nx * .25, wallTop, az - e.nz * .25], [bx - e.nx * .25, wallTop, bz - e.nz * .25], [bx, wallTop, bz], [0, 1, 0]);
          }
        }
      } else {
        const eave = .45, rise = Math.min(f.W * (roof === "gable" && ty === TY.FACTORY ? .14 : .3), ty === TY.FACTORY ? 3 : 3.2);
        // 지붕 밑 판(처마 아래에서 보이는 면)
        out.style(roofC);
        addRoof(T, out, p, holes, wallTop - .02);
        pitched(out, f.cx, f.cz, f.ux, f.uz, f.L / 2 + eave, f.W / 2 + eave, wallTop, rise, roof === "hip", roofC, wallC);
        if (near && ty === TY.HOUSE) { // 처마 끝 테
          out.style(shade(roofC, .7));
          box(out, f.cx, f.cz, f.ux, f.uz, f.L / 2 + eave, f.W / 2 + eave, wallTop - .12, .12, null);
        }
      }

      // 다른 층(daejeon-street-clutter.js 옥상 살림)이 읽는 지붕 모양과 옥상 바닥 높이
      building.roof = roof;
      building.roofY = roof === "mansard" ? wallTop + 1.5 : wallTop - (parapetH > 0 ? parapetH - .15 : 0);
      building.frame = f;
      if (!near || review) continue;
      const ux = f.ux, uz = f.uz, vx = -uz, vz = ux;
      const along = (a, w) => [f.cx + ux * a + vx * w, f.cz + uz * a + vz * w];
      const inside = (x, z) => contains(x, z, p);

      // 아파트: 층마다 발코니 슬래브 띠(앞, 뒤 긴 면)
      if (slabs && floors >= 4) {
        out.style(shade(wallC, 1.02));
        for (const e of outer) {
          if (e.length < 6 || Math.abs(e.ux * ux + e.uz * uz) < .7 || e.blind) continue;
          const d = .32;
          for (let k = 1; k < floors; k++) {
            const y = grade + k * fh - .02, y2 = y + .16;
            const ax = e.x + e.ux * .2, az = e.z + e.uz * .2, bx = e.x + e.ux * (e.length - .2), bz = e.z + e.uz * (e.length - .2);
            out.quad([ax + e.nx * d, y, az + e.nz * d], [ax + e.nx * d, y2, az + e.nz * d], [bx + e.nx * d, y2, bz + e.nz * d], [bx + e.nx * d, y, bz + e.nz * d], [e.nx, 0, e.nz]);
            out.quad([ax, y2, az], [bx, y2, bz], [bx + e.nx * d, y2, bz + e.nz * d], [ax + e.nx * d, y2, az + e.nz * d], [0, 1, 0]);
            out.quad([ax, y, az], [ax + e.nx * d, y, az + e.nz * d], [bx + e.nx * d, y, bz + e.nz * d], [bx, y, bz], [0, -1, 0]);
          }
        }
      }

      // 아파트 측벽: 동 번호와 상표색 띠
      if (numbers && dongOf.has(building) && floors >= 5) {
        const text = String(dongOf.get(building));
        const glyphs = [...text].map(Number).concat((brandSeed >>> 9) & 1 ? [10] : []);
        for (const e of outer) {
          const sideWall = slab ? Math.abs(e.ux * ux + e.uz * uz) < .5 : true;
          if (!sideWall || e.length < 8 || e.blind) continue;
          if (!slab && e.nz < .3 && e.nx < .3) continue;
          const gh = Math.min(3.4, Math.max(2.2, e.length * .16)), gw = gh * .78, y = top - parapetH - gh - (cplx && wallName(cplx[0]) ? 3.6 : 1.6);
          const total = glyphs.length * gw * .82;
          let s = e.length / 2 + total / 2;
          for (const g of glyphs) {
            out.style(shade(accC, .9), accC, [Kit.CELL.glyph0 + g, 0, 0, 3]);
            wall(out, e, s - gw * .91, s + gw * .09, y, y + gh, .06, 0, 1, 0, 1);
            s -= gw * .82;
          }
          // 단지 이름(번호 위)
          const label = cplx ? wallName(cplx[0]) : "";
          if (label && !e.named) {
            const nh = Math.min(1.9, gh * .62), nw = Math.min(e.length * .8, nh * 4), ink = "#" + new T.Color(...accC).convertLinearToSRGB().getHexString();
            const [u0, u1, v0, v1] = signs.nameSlot(label, ink);
            const ny = y + gh + .5;
            if (ny + nh < top - parapetH - .3) sign.wall(e, e.length / 2 - nw / 2, e.length / 2 + nw / 2, ny, ny + nh, .07, u1, u0, v0, v1);
          }
          // 상표색 세로 띠(측벽 한쪽), 위쪽 가로 띠
          out.style(accC);
          const band = Math.min(1.6, e.length * .1), startS = e.length - band - Math.min(2.2, e.length * .12);
          wall(out, e, startS, startS + band, grade + fh * 2, top - parapetH - .4, .05);
          out.style(shade(accC, 1.1));
          wall(out, e, .3, e.length - .3, top - parapetH - .4, top - parapetH, .05);
        }
      }

      // 옥상 설비
      const roofTop = roof === "mansard" ? wallTop + 1.5 : wallTop - (parapetH > 0 ? parapetH - .15 : 0);
      if (rooftop === "aptNew" || rooftop === "aptOld") {
        const count = Math.max(1, Math.min(4, Math.round(f.L / 28)));
        for (let k = 0; k < count; k++) {
          const a = (k + .5) / count * f.L - f.L / 2;
          const [cx, cz] = along(a, 0);
          if (!inside(cx, cz)) continue;
          const hl = Math.min(4, f.L / count * .3), hw = Math.min(3.5, f.W * .3), h = 4.2;
          out.style(wallC, null, SOLID);
          box(out, cx, cz, ux, uz, hl, hw, roofTop, h, null, shade(wallC, .85));
          if (rooftop === "aptOld" ? (brandSeed & 192) : (brandSeed & 128)) {
            // 1990년대 단지의 옥탑 박공 모자 지붕(포인트색)
            pitched(out, cx, cz, ux, uz, hl + .5, hw + .5, roofTop + h, 2.2, false, rooftop === "aptOld" ? color(pick(PITCH_ROOF, brandSeed >>> 11)) : shade(accC, .95), wallC);
          } else {
            // 옥상 장식 틀(왕관)
            out.style(accC);
            box(out, cx, cz, ux, uz, hl + .2, hw + .2, roofTop + h - .9, .9, null, shade(wallC, .85));
          }
          if (k === 0) { out.style(color(0xa9b5bb)); box(out, ...along(a + hl + 2.2, 0), ux, uz, 1.3, 1.1, roofTop, 2.2, null, color(0x95a3a9)); }
        }
      } else if (rooftop === "office" && f.L > 10 && f.W > 8) {
        out.style(shade(wallC, .82));
        box(out, f.cx, f.cz, ux, uz, f.L * .28, f.W * .28, roofTop, 4, null, color(0x6f7472));
        out.style(color(0xbfc3c4));
        for (let k = -1; k <= 1; k += 2) { const [x, z] = along(f.L * .36 * k, f.W * .25); if (inside(x, z)) box(out, x, z, ux, uz, .9, .7, roofTop, 1.2, null, color(0x9fa4a6)); }
      } else if ((rooftop === "villa" || rooftop === "shop") && area > 40 && f.W > 4) {
        // 계단실(옥탑)과 물탱크, 실외기
        const sh = rooftop === "shop" ? 3 : 2.6;
        const [sx, sz] = along(f.L * (r(25) < .5 ? .28 : -.28), f.W * .15);
        if (inside(sx, sz)) {
          out.style(wallC === color(0xffffff) ? color(0xdddddd) : shade(wallC, .97));
          box(out, sx, sz, ux, uz, Math.min(1.8, f.L * .14), Math.min(1.6, f.W * .18), roofTop, sh, null, roofC);
        }
        const [tx, tz] = along(-f.L * .2 * (r(25) < .5 ? 1 : -1), -f.W * .18);
        if (inside(tx, tz) && r(27) < .8) {
          out.style(color(r(29) < .5 ? 0x5d82a8 : 0xd7d9d4));
          box(out, tx, tz, ux, uz, .8, .8, roofTop + .5, 1.3, null, color(0x6f8fae));
          out.style(color(0x6e7476));
          box(out, tx, tz, ux, uz, .85, .85, roofTop, .5, null);
        }
        if (rooftop === "shop") {
          out.style(color(0xcfd2cf));
          for (let k = 0; k < 3; k++) { const [x, z] = along((k - 1) * 1.4, -f.W * .3); if (inside(x, z)) box(out, x, z, ux, uz, .45, .3, roofTop, .7, null); }
          if (old && floors >= 3 && r(31) < .35 && f.L > 8) {
            // 옥상 광고판 틀
            const [x, z] = along(0, f.W * .3);
            out.style(color(0x4c5154));
            box(out, x, z, ux, uz, Math.min(5, f.L * .35), .15, roofTop, 4, null);
            out.style(color(pick(SHOP_FRONTS, seed >>> 6)));
            box(out, x, z, ux, uz, Math.min(4.8, f.L * .34), .2, roofTop + 1.8, 2.1, null);
          }
        }
      } else if (rooftop === "church" && f.L > 6) {
        // 종탑과 십자가
        const [x, z] = along(f.L * .4, 0);
        out.style(wallC);
        box(out, x, z, ux, uz, 1.3, 1.3, top, 5, null, accC);
        out.style(color(0xd9d9d9));
        box(out, x, z, ux, uz, .12, .12, top + 5 + (roof === "flat" ? 0 : 0), 3.2, null);
        box(out, x, z, ux, uz, .8, .12, top + 6.9, .22, null);
      }

      // 위층 간판(학원, 병원, 노래방 등 흔한 업종 이름). 길 쪽 벽, 층 바닥 바로 위.
      if ((ty === TY.MIXED || ty === TY.HOTEL || (ty === TY.SHOP && floors >= 2) || (ty === TY.OFFICE && floors <= 16)) && floors >= 2) {
        const maxF = Math.min(floors - 1, ty === TY.OFFICE ? 2 : ty === TY.HOTEL ? 1 : 6);
        // 돌출 간판(koreaworld projecting-signs): 앞면 모서리에 세로 간판을 층마다 쌓는다. 층이 많으면 반대쪽 모서리에도.
        let columns = ty === TY.OFFICE || floors < 3 ? 0 : r(20) < (old ? .85 : .6) ? (floors >= 5 && r(24) < .5 ? 2 : 1) : 0;
        faces.forEach((fc, ei) => {
          const e = fc.e;
          if (fc.blind || fc.role === "back" || e.length < 5 || e.inner) return;
          const realUpper = upperShops.get(b.id);
          for (let k = 1; k <= maxF; k++) {
            if (realUpper?.has(k + 1)) continue;
            const rr = hash(b.id + ":" + ei + ":" + k);
            if ((rr & 255) / 255 > (old ? .72 : .5)) continue;
            const hgt = Math.min(fc.eU * .34, 1.25), wdt = Math.min(e.length - .8, hgt * 4 * (1 + ((rr >>> 8) & 3) * .18));
            const s0 = .4 + ((rr >>> 10) & 255) / 255 * Math.max(0, e.length - .8 - wdt), y = fc.eg + fc.eG + (k - 1) * fc.eU + .1;
            const w = (rr >>> 18) % signs.words;
            const u0 = (w % 3) * .25 + .002, u1 = (w % 3 + 1) * .25 - .002, v1 = 1 - Math.floor(w / 3) * .0625 - .001, v0 = v1 - .0605;
            sign.wall(e, s0, s0 + wdt, y, y + hgt, .1, u1, u0, v0, v1);
            if(building.detailFaces)(e.signLevels ||= new Set()).add(k);
          }
          if (!columns || e.length < 6) return;
          const ends = columns >= 2 && e.length >= 10 ? [.7, e.length - .7] : [r(22) < .5 ? .7 : e.length - .7];
          columns = 0;
          ends.forEach((sAt, ci) => {
            const px = e.x + e.ux * sAt, pz = e.z + e.uz * sAt;
            // 두 층에 하나씩, 위층(최대 6층)까지
            for (let k = 0; ; k++) {
              const y0 = fc.eg + fc.eG + fc.eU * (k * 2 + .15), y1 = Math.min(y0 + Math.min(4.6, fc.eU * 1.75), fc.eg + fc.eG + fc.eU * (Math.min(floors, 7) - 1) - .3);
              if (y1 - y0 < 1.8 || k > 2) break;
              const w = hash(b.id + ":v" + ci + ":" + k) % signs.vwords, col = w % 4, row = Math.floor(w / 4);
              const u0 = .75 + col * .0625 + .002, u1 = u0 + .0585, vb = row ? .503 : .753, vt = row ? .747 : .997;
              for (const side of [1, -1]) {
                const ox = e.ux * .06 * side, oz = e.uz * .06 * side;
                const a = [px + ox + e.nx * .15, pz + oz + e.nz * .15], c2 = [px + ox + e.nx * .95, pz + oz + e.nz * .95];
                const [A, C] = side > 0 ? [c2, a] : [a, c2];
                sign.quad([A[0], y0, A[1]], [A[0], y1, A[1]], [C[0], y1, C[1]], [C[0], y0, C[1]], [e.ux * side, 0, e.uz * side], [[u0, vb], [u0, vt], [u1, vt], [u1, vb]]);
              }
            }
          });
        });
      }

      // 1층 가게 간판 띠: 상가 앞면을 가게 칸(약 6 m)으로 나눠 칸마다 색 띠, 절반쯤은 흔한 업종 간판.
      // 실제 상호 자료(daejeon-storefronts.js)가 붙는 면은 그 자료를 따른다(아래).
      const named = shops.get(b.id);
      if (storeBand || ty === TY.SHOP) faces.forEach((fc, ei) => {
        const e = fc.e;
        if (fc.blind || fc.role !== "front" || e.inner || e.length < 4 || fc.eG < 3) return;
        if (named && named.some(shop => Math.abs((shop.p[0] - e.x) * e.nx + (shop.p[1] - e.z) * e.nz) < .3)) return;
        if ((ty === TY.OFFICE || ty === TY.CIVIC) && (hash(b.id + ":g" + ei) & 3)) return;
        const units = Math.max(1, Math.round(e.length / 6)), w = e.length / units;
        const yC = fc.eg + fc.eG * .815, half = Math.min(.45, fc.eG * .1);
        for (let u = 0; u < units; u++) {
          const rr = hash(b.id + ":" + ei + ":u" + u);
          if ((rr & 7) === 0) continue;
          const s0 = u * w + .25, s1 = (u + 1) * w - .25;
          if (s1 - s0 < 1.6) continue;
          out.style(color(SHOP_FRONTS[(rr >>> 3) % SHOP_FRONTS.length]));
          wall(out, e, s0, s1, yC - half, yC + half, .13);
          out.style(color(0x30353a));
          const ax = e.x + e.ux * s0, az = e.z + e.uz * s0, bx = e.x + e.ux * s1, bz = e.z + e.uz * s1, y = yC - half;
          out.quad([ax, y, az], [bx, y, bz], [bx + e.nx * .13, y, bz + e.nz * .13], [ax + e.nx * .13, y, az + e.nz * .13], [0, -1, 0]);
          if ((rr >>> 8) % 5 < 2) {
            const word = GROUND_WORDS[(rr >>> 12) % GROUND_WORDS.length];
            const u0 = (word % 3) * .25 + .002, u1 = (word % 3 + 1) * .25 - .002, v1 = 1 - Math.floor(word / 3) * .0625 - .001, v0 = v1 - .0605;
            const bw = Math.min(s1 - s0 - .2, half * 2 * 4), m = (s0 + s1) / 2;
            sign.wall(e, m - bw / 2, m + bw / 2, yC - half + .04, yC + half - .04, .15, u1, u0, v0, v1);
          }
        }
      });

      // 이름난 가게 간판 띠(daejeon-storefronts.js 간판이 붙는 높이)
      if (named) for (const shop of named) {
        const e = outer.find(e => {
          const dx = shop.p[0] - e.x, dz = shop.p[1] - e.z, s = dx * e.ux + dz * e.uz;
          return s >= 0 && s <= e.length && Math.abs(dx * e.nx + dz * e.nz) < .10;
        });
        if (e) addShopFascia(out, e, hash(shop.id || shop.name || ""), hAt(...shop.p), groundH, color, shop);
      }
    }

    const solids = out.finish(T, material, "daejeon-building-shells");
    if (solids) {
      window.KaistDrawRanges?.(T,solids);
      solids.receiveShadow = detail && !!K.renderer?.shadowMap.enabled;
      solids.castShadow = near && K.tier === "high";
      mesh.add(solids);
    }
    const boards = sign.finish(T, signs.material, "daejeon-upper-signs");
    if (boards) mesh.add(boards);
    function someNear(x,z,r,test) {
      for(let i=Math.floor((x-r)/CELL);i<=Math.floor((x+r)/CELL);i++)
        for(let j=Math.floor((z-r)/CELL);j<=Math.floor((z+r)/CELL);j++)
          if(grid.get(gridKey(i,j))?.some(test))return true;
      return false;
    }
    return { mesh, at, buildings, someNear };
  };
  window.KaistDaejeonBuildings.TYPES = TY;
})();
