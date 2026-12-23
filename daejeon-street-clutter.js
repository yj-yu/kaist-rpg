/* 대전 골목과 가게 앞 살림살이(koreaworld sidewalk-boards, alley-pots, roof-life 방식).
   - 입간판: 상가정보 가게(타일 data.s) 앞 보도에 A자 입간판(가게 넷 중 하나 꼴, 차도에 걸리면 뺀다).
   - 골목 화분: 단독, 다세대 주택이 좁은 길(주거, 기타 도로)에 붙은 벽 앞에 고무 화분, 스티로폼 상자 무더기.
     고품질 스티로폼 텃밭은 흰 윗테, 안쪽 흙, 개별 줄기와 잎 군집으로 나눈다.
   - 옥상 살림: 평지붕 단독, 다세대 주택 옥상에 빨래 건조대와 장독대(장독 3~6개).
     고품질에서는 건조대의 네 지지점과 발, 빨래집게, 화분 및 장독의 윗테와 뚜껑 손잡이를 더한다.
   - 골목 주차: 폭 5 m 넘는 주거 도로 한쪽에 줄지어 선 차(교차로, 건물 앞 입구 자리는 비운다).
     고품질에서는 네 바퀴와 허브, 유리, 문 경계와 손잡이, 범퍼, 등화류, 번호판, 거울과 배기구를 같은 배치 메시지에 넣는다.
   개수와 자리는 거리뷰에서 흔히 보이는 모습을 흉내 낸 추정이다. 가까운 타일만, 타일당 정점색 메시 하나(그리기 호출 1).
   ?clutter=off로 끈다. */
(function () {
  "use strict";
  const S = window.KaistDaejeonStreet;
  if (!S) return;
  if (new URLSearchParams(location.search).get("clutter") === "off") return;

  const BOARD = [0xc62828, 0x1f4e9c, 0x2e7d32, 0xf6c026, 0x202020, 0xe65100, 0xfbfbf7, 0x00838f];
  const POT = [0x6b4a3a, 0x3d6b3a, 0x2f4f7a, 0x8a3a2a, 0xe8e8e2, 0x7a6a55];
  const PLANT = [0x4d7a3a, 0x3f6a30, 0x5d8a40, 0x6a8a3a];
  const CLOTH = [0xf2f2ee, 0x3b5f8a, 0xc94a4a, 0xe0c060, 0x6a8a5a, 0x2a2a2a, 0xd8a0b0, 0x9ab0c8];
  const CAR = [0xf2f2f0, 0xf2f2f0, 0xe9e9e6, 0x1d1f22, 0x9a9da1, 0xb8bbbe, 0x5a5e63, 0x23324d, 0x7a1f22, 0x2f4a3a];
  let shared = null;

  function batch(T) {
    const pos = [], nor = [], col = [], idx = [];
    let color = [1, 1, 1];
    const set = hex => { const c = new T.Color(hex); color = [c.r, c.g, c.b]; };
    const quad = (a, b, c, d, n) => {
      const i = pos.length / 3;
      for (const p of [a, b, c, d]) { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); col.push(color[0], color[1], color[2]); }
      idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
    };
    // 축(ux,uz)에 맞춘 상자(아랫면 없음). top이 있으면 윗면 색.
    function box(cx, cz, ux, uz, hl, hw, y0, h, top) {
      const vx = -uz, vz = ux, y1 = y0 + h, P = (a, b, y) => [cx + ux * a + vx * b, y, cz + uz * a + vz * b];
      for (const [[a0, b0], [a1, b1], n] of [[[-hl, -hw], [hl, -hw], [-vx, 0, -vz]], [[hl, -hw], [hl, hw], [ux, 0, uz]],
        [[hl, hw], [-hl, hw], [vx, 0, vz]], [[-hl, hw], [-hl, -hw], [-ux, 0, -uz]]]) quad(P(a0, b0, y0), P(a0, b0, y1), P(a1, b1, y1), P(a1, b1, y0), n);
      if (top !== undefined) set(top);
      quad(P(-hl, -hw, y1), P(-hl, hw, y1), P(hl, hw, y1), P(hl, -hw, y1), [0, 1, 0]);
    }
    // 위가 좁은 팔각 단지(장독, 화분)
    function jar(cx, cz, y0, r, h, lid) {
      const n = 8, mid = y0 + h * .55;
      for (let i = 0; i < n; i++) {
        const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        const cm = Math.cos((a0 + a1) / 2), sm = Math.sin((a0 + a1) / 2);
        quad([cx + c0 * r * .7, y0, cz + s0 * r * .7], [cx + c0 * r, mid, cz + s0 * r], [cx + c1 * r, mid, cz + s1 * r], [cx + c1 * r * .7, y0, cz + s1 * r * .7], [cm, -.2, sm]);
        quad([cx + c0 * r, mid, cz + s0 * r], [cx + c0 * r * .62, y0 + h, cz + s0 * r * .62], [cx + c1 * r * .62, y0 + h, cz + s1 * r * .62], [cx + c1 * r, mid, cz + s1 * r], [cm, .45, sm]);
      }
      if (lid !== undefined) set(lid);
      const top = y0 + h;
      for (let i = 0; i < n; i += 2) {
        const P = k => [cx + Math.cos(k / n * Math.PI * 2) * r * .62, top, cz + Math.sin(k / n * Math.PI * 2) * r * .62];
        quad([cx, top, cz], P(i + 2), P(i + 1), P(i), [0, 1, 0]);
      }
    }
    // 화분과 장독의 말린 윗테. 바깥면, 안쪽면과 윗면을 한 메시로 닫는다.
    function ring(cx, cz, y0, outer, inner, h) {
      const n = 8, y1 = y0 + h;
      for (let i = 0; i < n; i++) {
        const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        const cm = Math.cos((a0 + a1) / 2), sm = Math.sin((a0 + a1) / 2);
        quad([cx+c0*outer,y0,cz+s0*outer],[cx+c0*outer,y1,cz+s0*outer],
          [cx+c1*outer,y1,cz+s1*outer],[cx+c1*outer,y0,cz+s1*outer],[cm,0,sm]);
        quad([cx+c1*inner,y0,cz+s1*inner],[cx+c1*inner,y1,cz+s1*inner],
          [cx+c0*inner,y1,cz+s0*inner],[cx+c0*inner,y0,cz+s0*inner],[-cm,0,-sm]);
        quad([cx+c0*inner,y1,cz+s0*inner],[cx+c1*inner,y1,cz+s1*inner],
          [cx+c1*outer,y1,cz+s1*outer],[cx+c0*outer,y1,cz+s0*outer],[0,1,0]);
      }
    }
    function finish(T, material, name) {
      if (!idx.length) return null;
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      g.setIndex(pos.length / 3 > 65535 ? new T.Uint32BufferAttribute(idx, 1) : new T.Uint16BufferAttribute(idx, 1));
      g.computeBoundingSphere();
      const m = new T.Mesh(g, material);
      m.name = name;
      return m;
    }
    return { set, quad, box, jar, ring, finish };
  }

  function edges(ring) {
    const out = [];
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i], [ex, ez] = ring[(i + 1) % ring.length], dx = ex - x, dz = ez - z, length = Math.hypot(dx, dz);
      if (length >= 3) out.push({ x, z, length, ux: dx / length, uz: dz / length, nx: dz / length, nz: -dx / length });
    }
    return out;
  }

  (window.KaistDaejeonLayers = window.KaistDaejeonLayers || []).push({
    name: "clutter",
    build({ K, T, tx, tz, data, detail, hAt, buildings, size, outside }) {
      if (!detail || K.mobile && K.tier === "low") return null;
      const TY = window.KaistDaejeonBuildings?.TYPES || {};
      const st = data.r?.length ? S.streets(data, tx, tz, size) : null;
      const x0 = tx * size, z0 = tz * size;
      const inTile = (x, z) => x >= x0 && z >= z0 && x < x0 + size && z < z0 + size;
      const out = batch(T);
      const hash = (x, z, k) => S.hash(x, z, k);
      const onRoad = (x, z, pad) => st && st.onCarriageway(x, z, pad);
      const highDetail = K.tier === "high";
      let n = 0;

      // 1) 입간판
      for (const shop of data.s || []) {
        const [sx, sz] = shop.p, [nx, nz] = shop.n || [0, 0];
        if (!nx && !nz) continue;
        const r = hash(sx, sz, 41);
        if (r > .27) continue;
        const d = 1.1 + r * 2.5, x = sx + nx * d, z = sz + nz * d;
        if (!inTile(x, z) || !outside(x, z) || onRoad(x, z, .6) || buildings.at(x, z)) continue;
        const y = hAt(x, z) + .14, ux = -nz, uz = nx;
        out.set(BOARD[Math.floor(hash(sx, sz, 42) * BOARD.length)]);
        // A자: 앞뒤 두 판을 조금씩 기울여 세운다
        for (const s of [1, -1]) {
          const bx = x + nx * .16 * s, bz = z + nz * .16 * s, tx2 = x + nx * .03 * s, tz2 = z + nz * .03 * s;
          const a = [bx - ux * .3, y, bz - uz * .3], b = [tx2 - ux * .3, y + .95, tz2 - uz * .3], c = [tx2 + ux * .3, y + .95, tz2 + uz * .3], e = [bx + ux * .3, y, bz + uz * .3];
          out.quad(s > 0 ? a : e, s > 0 ? b : c, s > 0 ? c : b, s > 0 ? e : a, [nx * s, .17, nz * s]);
        }
        n++;
      }

      // 2) 골목 화분, 3) 옥상 살림
      const homes = new Set([TY.HOUSE, TY.VILLA, TY.SHOP]);
      for (const bd of buildings.buildings) {
        if (!homes.has(bd.ty) || !bd.p) continue;
        const [cx, cz] = bd.c || bd.p[0];
        if (!inTile(cx, cz) || !outside(cx, cz)) continue;
        if (st && bd.ty !== TY.SHOP) for (const e of edges(bd.p)) {
          const mx = e.x + e.ux * e.length / 2, mz = e.z + e.uz * e.length / 2;
          const r = hash(mx, mz, 43);
          if (r > .3) continue;
          // 벽 앞 1 m는 비고 4 m 안에 좁은 길이 있어야 골목 쪽 벽
          if (buildings.at(mx + e.nx, mz + e.nz)) continue;
          const road = st.onCarriageway(mx + e.nx * 3.5, mz + e.nz * 3.5, .5);
          if (!road || road.prof.rank > 1 || onRoad(mx + e.nx * .7, mz + e.nz * .7, 0)) continue;
          const count = 2 + Math.floor(r * 12) % 4;
          for (let k = 0; k < count; k++) {
            const s = e.length * (.2 + .6 * hash(mx + k, mz, 44)), x = e.x + e.ux * s + e.nx * .45, z = e.z + e.uz * s + e.nz * .45;
            const y = hAt(x, z), q = hash(x, z, 45);
            if (q < .3) { // 스티로폼 상자 텃밭
              out.set(0xeeeeea); out.box(x, z, e.ux, e.uz, .32, .22, y, .28, 0x6a5a40);
              if (highDetail) {
                const vx = -e.uz, vz = e.ux;
                // 네 개의 흰 테와 안쪽 흙을 분리해 꽉 찬 흰 상자로 보이지 않게 한다.
                out.set(0xf3f3ee);
                for (const side of [-1, 1]) {
                  out.box(x + vx * .2 * side, z + vz * .2 * side, e.ux, e.uz, .32, .035, y + .27, .07);
                  out.box(x + e.ux * .285 * side, z + e.uz * .285 * side, vx, vz, .145, .035, y + .27, .07);
                }
                out.set(0x5c4930); out.box(x, z, e.ux, e.uz, .27, .16, y + .282, .025, 0x5c4930);
                // 한 덩어리 녹색 블록 대신 세 포기의 줄기와 팔각 잎 군집을 둔다.
                for (let j = -1; j <= 1; j++) {
                  const px = x + e.ux * j * .17 + vx * (j ? .035 : -.025);
                  const pz = z + e.uz * j * .17 + vz * (j ? .035 : -.025);
                  const ph = .13 + .035 * (j + 1), col = PLANT[(k + j + PLANT.length) % PLANT.length];
                  out.set(0x456c32); out.box(px, pz, e.ux, e.uz, .018, .018, y + .3, ph);
                  out.set(col); out.jar(px, pz, y + .3 + ph * .72, .075 + .012 * (j + 1), .16 + .025 * (1 - Math.abs(j)), PLANT[(k + j + 2 + PLANT.length) % PLANT.length]);
                }
              } else {
                out.set(PLANT[k % PLANT.length]); out.box(x, z, e.ux, e.uz, .26, .16, y + .28, .18, PLANT[(k + 1) % PLANT.length]);
              }
            } else { // 고무, 플라스틱 화분과 화초
              const rr = .18 + q * .14;
              out.set(POT[Math.floor(q * 97) % POT.length]); out.jar(x, z, y, rr, .4 + q * .2, 0x4a3a2c);
              if (highDetail) {
                out.set(POT[Math.floor(q * 97) % POT.length]);
                out.ring(x, z, y + .34 + q * .2, rr * .76, rr * .55, .09);
              }
              out.set(PLANT[k % PLANT.length]); out.jar(x, z, y + .45 + q * .2, rr * 1.15, .35 + q * .4, PLANT[(k + 2) % PLANT.length]);
            }
            n++;
          }
        }
        if (bd.roof !== "flat" || !Number.isFinite(bd.roofY) || !bd.frame || bd.ty === TY.SHOP) continue;
        const f = bd.frame;
        if (f.L < 6 || f.W < 5) continue;
        const r = hash(cx, cz, 46), vx = -f.uz, vz = f.ux;
        const at = (a, b) => [f.cx + f.ux * a + vx * b, f.cz + f.uz * a + vz * b];
        const inside = (x, z) => buildings.at(x, z) === bd;
        const y = bd.roofY;
        if (r < .4) { // 빨래 건조대: 기둥 둘, 줄 둘, 널린 빨래
          const a0 = -Math.min(1.6, f.L * .2), a1 = -a0, b = f.W * .22 * (r < .2 ? 1 : -1);
          const [px0, pz0] = at(a0, b), [px1, pz1] = at(a1, b);
          if (inside(px0, pz0) && inside(px1, pz1)) {
            out.set(0xb8bcc0);
            if (highDetail) {
              for (const a of [a0, a1]) for (const off of [-.18, .18]) {
                const [px, pz] = at(a, b + off);
                out.box(px, pz, f.ux, f.uz, .03, .03, y, 1.7);
              }
              // 바닥의 짧은 가로발은 건조대가 옥상 위에 떠 보이지 않게 한다.
              for (const a of [a0, a1]) {
                const [fx, fz] = at(a, b);
                out.box(fx, fz, vx, vz, .31, .035, y, .055);
              }
            } else {
              out.box(px0, pz0, f.ux, f.uz, .03, .03, y, 1.7); out.box(px1, pz1, f.ux, f.uz, .03, .03, y, 1.7);
            }
            const len = a1 - a0;
            for (const off of [-.18, .18]) {
              const [lx, lz] = at(0, b + off);
              out.set(0x8a8e92); out.box(lx, lz, f.ux, f.uz, len / 2, .01, y + 1.62, .015);
              let s = a0 + .2;
              while (s < a1 - .4) {
                const w = .35 + hash(lx + s, lz, 47) * .5, h = .45 + hash(lx, lz + s, 48) * .55;
                const [qx, qz] = at(s + w / 2, b + off);
                out.set(CLOTH[Math.floor(hash(qx, qz, 49) * CLOTH.length)]);
                out.box(qx, qz, f.ux, f.uz, w / 2 - .02, .015, y + 1.62 - h, h);
                if (highDetail) {
                  out.set(0xd7d3c6);
                  for (const pin of [s + .11, s + w - .11]) {
                    const [cx, cz] = at(pin, b + off);
                    out.box(cx, cz, f.ux, f.uz, .025, .025, y + 1.58, .1);
                  }
                }
                s += w + .08;
              }
            }
            n++;
          }
        }
        if (r > .55) { // 장독대: 벽돌 단 위 장독
          const [jx, jz] = at(-f.L * .25, -f.W * .2 * (r > .8 ? 1 : -1));
          if (inside(jx, jz)) {
            out.set(0x9a8f84); out.box(jx, jz, f.ux, f.uz, 1, .6, y, .2, 0xa59a8e);
            const count = 3 + Math.floor(r * 40) % 4;
            for (let k = 0; k < count; k++) {
              const a = -.7 + (k % 3) * .7, bb = k < 3 ? -.25 : .25;
              const [kx, kz] = [jx + f.ux * a + vx * bb, jz + f.uz * a + vz * bb];
              const big = hash(kx, kz, 50);
              out.set(0x4a2f22); out.jar(kx, kz, y + .2, .2 + big * .1, .45 + big * .2, 0x3a241a);
              if (highDetail) {
                const rr = .2 + big * .1, top = y + .65 + big * .2;
                out.set(0x3a241a); out.ring(kx, kz, top - .035, rr * .72, rr * .48, .07);
                out.box(kx, kz, f.ux, f.uz, .055, .055, top + .035, .07);
              }
            }
            n++;
          }
        }
      }

      // 4) 골목 주차
      if (st) for (const s of st.list) {
        const p = s.prof;
        if (p.rank > 1 || p.bridge || p.width < 5 || !s.runs.length) continue;
        const side = hash(s.road.p[0][0], s.road.p[0][1], 51) < .5 ? -1 : 1;
        S.along(s, side * (p.half - 1.05), 6.4, (x, z, dx, dz) => {
          if (!inTile(x, z) || !outside(x, z) || hash(x, z, 52) > .38) return;
          for (const j of st.junctions) if (Math.hypot(j.x - x, j.z - z) < j.radius + 7) return;
          if (buildings.at(x, z) || buildings.at(x + dx * 2.3, z + dz * 2.3) || buildings.at(x - dx * 2.3, z - dz * 2.3)) return;
          if (st.onCarriageway(x, z, 0, s.road)) return; // 다른 길 위
          const y = hAt(x, z);
          const vx = -dz, vz = dx;
          const at = (a, b) => [x + dx * a + vx * b, z + dz * a + vz * b];
          const paint = CAR[Math.floor(hash(x, z, 53) * CAR.length)];
          out.set(paint);
          out.box(x, z, dx, dz, 2.2, .86, y + .25, .7);
          out.box(x - dx * .2, z - dz * .2, dx, dz, 1.15, .78, y + .95, .52);
          if (!highDetail) {
            out.set(0x2a3138); out.box(x - dx * .2, z - dz * .2, dx, dz, 1.0, .8, y + 1.0, .38);
            out.set(0x1a1a1a);
            for (const a of [-1.45, 1.45]) out.box(x + dx * a, z + dz * a, dx, dz, .32, .9, y, .4);
          } else {
            // 차폭 전체를 가로지르던 두 바퀴 블록 대신 네 개의 독립 타이어를 둔다.
            out.set(0x17191b);
            for (const a of [-1.45, 1.45]) for (const b of [-.86, .86]) {
              const [wx, wz] = at(a, b);
              out.box(wx, wz, dx, dz, .34, .13, y + .05, .42);
            }
            // 바깥쪽 허브와 차체 하부 사이드실이 타이어 및 차체의 접점을 읽히게 한다.
            out.set(0xa8adb0);
            for (const a of [-1.45, 1.45]) for (const b of [-.995, .995]) {
              const [hx, hz] = at(a, b);
              out.box(hx, hz, dx, dz, .18, .025, y + .16, .18);
            }
            out.set(0x34383a);
            for (const b of [-.875, .875]) {
              let [sx, sz] = at(0, b);
              out.box(sx, sz, dx, dz, 1.16, .035, y + .28, .12);
              // 앞문과 뒷문의 얇은 수직 틈 및 별도 손잡이.
              for (const a of [-.92, 0, .92]) {
                [sx, sz] = at(a, b); out.box(sx, sz, dx, dz, .018, .025, y + .43, .48);
              }
              for (const a of [-.52, .52]) {
                [sx, sz] = at(a, b * 1.025); out.box(sx, sz, dx, dz, .12, .025, y + .76, .055);
              }
            }

            // 낮은 캐빈 몸체 위에 실제 창 위치만 어둡게 남겨 상자형 검은 지붕을 없앤다.
            out.set(0x26333a);
            for (const a of [-1.1, .72]) {
              const [gx, gz] = at(a, 0);
              out.box(gx, gz, dx, dz, .055, .7, y + 1.02, .34);
            }
            for (const b of [-.785, .785]) {
              const [gx, gz] = at(-.2, b);
              out.box(gx, gz, dx, dz, .83, .025, y + 1.03, .31);
            }

            out.set(0x35383a);
            for (const a of [-2.2, 2.2]) {
              const [bx, bz] = at(a, 0);
              out.box(bx, bz, dx, dz, .06, .78, y + .27, .16);
            }
            // 앞 흰 전조등, 뒤 붉은 후미등과 중앙 번호판.
            for (const b of [-.55, .55]) {
              let [lx, lz] = at(2.21, b); out.set(0xe8e1c1); out.box(lx, lz, dx, dz, .035, .17, y + .53, .18);
              [lx, lz] = at(-2.21, b); out.set(0xa82220); out.box(lx, lz, dx, dz, .035, .16, y + .51, .2);
            }
            out.set(0xf2f1e8);
            for (const a of [-2.23, 2.23]) {
              const [px, pz] = at(a, 0); out.box(px, pz, dx, dz, .025, .2, y + .36, .13);
            }
            // 문 옆 거울은 차체색 스테이와 검은 거울면을 한 덩어리로 단순화한다.
            out.set(0x202426);
            for (const b of [-.96, .96]) {
              const [mx, mz] = at(.63, b); out.box(mx, mz, dx, dz, .16, .09, y + .92, .18);
            }
            const [ex, ez] = at(-2.12, -.62);
            out.set(0x222527); out.box(ex, ez, dx, dz, .19, .055, y + .2, .075);
          }
          n++;
        }, { phase: 3 });
      }

      if (!n) return null;
      if (!shared) { shared = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 }); shared.name = "daejeon-clutter"; shared.userData.shared = true; }
      const mesh = out.finish(T, shared, "daejeon-clutter");
      if (mesh) { mesh.receiveShadow = true; mesh.castShadow = K.tier === "high"; }
      return mesh ? { mesh } : null;
    },
  });
})();
