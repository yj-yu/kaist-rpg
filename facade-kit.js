/* facade-kit.js: 어은동, 궁동 다세대 주택과 상가 건물 옆벽의 실외기와 노란 가스관.
   한국 골목 건물에서 흔한 벽걸이 실외기(받침 쇠틀 위)와 층마다 이어지는 노란 도시가스 배관을 단다.
   관악 RPG의 거리 디테일(real-details.js, streetscape.js)처럼 규칙으로 놓고 흩뿌리지 않는다.
   - 대상: 구역(district) 건물 중 housing, shop. 가게 앞면(front)에는 달지 않는다(간판 자리).
   - 벽 바깥 1m에 다른 건물이 있으면(맞벽) 그 벽은 건너뛴다. 실외기는 창 칸(3m 베이) 가운데, 층 바닥 쯤.
   - 도형은 rooftop-kit.js의 KaistBuildKit.writer. 250m 칸마다 메시 하나, 카메라에서 380m(mid 260m) 넘는 칸은 숨긴다.
     정점색 한 재질. 낮은 단계(휴대폰)는 끈다.
   - 충돌 없음. ?facadekit=0 끄기.  API: KRPG.facadeKit = { group, stats } */
(function () {
  "use strict";
  const K = window.KRPG;
  K.onBuilt(function () {
    const Kit = window.KaistBuildKit;
    if (!Kit || K.tier === "low" || /[?&]facadekit=0\b/.test(location.search)) return;
    const T = K.T, C = {
      ac: Kit.rgb("#d4d6d2"), acTop: Kit.rgb("#c3c6c2"), fan: Kit.rgb("#4a4f52"), rack: Kit.rgb("#5d6264"),
      gas: Kit.rgb("#e2b52f"), meter: Kit.rgb("#9aa0a0")
    };
    const mid = K.tier === "mid";
    const tiles = new Map(), TILE = 250, SHOW = mid ? 260 : 380;
    const stats = { buildings: 0, ac: 0, pipes: 0, sample: [] };
    for (const B of K.buildings) {
      const b = B.b;
      if (b.district == null || (b.style !== "housing" && b.style !== "shop")) continue;
      if (window.KaistRealismProfile?.(b)) continue; // 건물별 기록으로 따로 그린 건물
      const p = B.p, floors = Math.max(1, b.fl | 0);
      if (!p || p.length < 3 || floors < 2) continue;
      const rand = Kit.rng((typeof b.osm === "string" ? [...b.osm].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) : (b.osm || B.i)) >>> 0);
      // 구역 건물은 가장 높은 땅(gmax)에서 층을 쌓는다(world.js). 그 아래는 기단.
      let gmax = -Infinity; for (const q of p) gmax = Math.max(gmax, K.hAt(q[0], q[1]));
      const fh = (B.top - gmax) / floors;
      if (!(fh > 2.4 && fh < 5)) continue;
      const tk = Math.floor(B.c[0] / TILE) + "," + Math.floor(B.c[1] / TILE);
      if (!tiles.has(tk)) tiles.set(tk, Kit.writer());
      const w = tiles.get(tk);
      // 옆벽 후보: 길이 6m 이상, 가게 앞면 아님, 바깥에 다른 건물이 붙어 있지 않음
      const edges = [];
      for (let i = 0; i < p.length; i++) {
        if (b.style === "shop" && i === b.front) continue;
        const a = p[i], c = p[(i + 1) % p.length], len = Math.hypot(c[0] - a[0], c[1] - a[1]);
        if (len < 6) continue;
        const tx = (c[0] - a[0]) / len, tz = (c[1] - a[1]) / len;
        let nx = tz, nz = -tx;
        const mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2;
        if (Kit.inPoly(mx + nx * .5, mz + nz * .5, p)) { nx = -nx; nz = -nz; }
        const free = s => { const x = a[0] + tx * s + nx * 1.1, z = a[1] + tz * s + nz * 1.1; return !K.buildingAt(x, z) && !K.buildingAt(x + nx * 1.2, z + nz * 1.2); };
        if (!free(len * .5)) continue;
        edges.push({ a, len, tx, tz, nx, nz, free, front: i === b.front });
      }
      if (!edges.length) continue;
      // 긴 벽부터 최대 두 면
      edges.sort((x, y) => y.len - x.len);
      let any = false;
      const ground = gmax;
      for (const e of edges.slice(0, 2)) {
        const yaw = Math.atan2(e.nx, e.nz);
        const bays = Math.max(1, Math.round(e.len / 3));
        const bay = e.len / bays;
        // 실외기: 몇 개 베이, 2층 이상
        let n = Math.min(bays, 1 + Math.floor(rand() * (mid ? 2 : 3)));
        const used = new Set();
        for (let tries = 0; n > 0 && tries < 12; tries++) {
          const k = Math.floor(rand() * bays), f = 1 + Math.floor(rand() * (floors - 1));
          if (used.has(k + ":" + f)) continue;
          const s = (k + .5) * bay;
          if (!e.free(s)) continue;
          used.add(k + ":" + f);
          const y = ground + f * fh + .05;
          const x = e.a[0] + e.tx * s + e.nx * .38, z = e.a[1] + e.tz * s + e.nz * .38;
          w.at(x, y, z, yaw);
          // 쇠 받침(벽에서 나온 두 팔과 바닥 띠) 위에 실외기. 앞이 +z(벽 바깥)
          w.box(0, -.06, 0, .9, .05, .62, C.rack);
          if (!mid) for (const sx of [-.38, .38]) w.box(sx, -.3, -.28, .04, .3, .04, C.rack);
          w.box(0, 0, 0, .82, .6, .3, C.ac, C.acTop);
          w.vdisc(-.08, .3, .152, .22, 8, C.fan);
          if (stats.sample.length < 40 && f >= 1) stats.sample.push([+x.toFixed(1), +y.toFixed(1), +z.toFixed(1), +e.nx.toFixed(2), +e.nz.toFixed(2)]);
          stats.ac++; n--; any = true;
        }
        // 노란 가스관: 벽 끝 가까이 세로관, 층마다 짧은 가로관과 계량기
        if (e === edges[0] && rand() < .7) {
          const s = rand() < .5 ? .55 : e.len - .55;
          if (e.free(s)) {
            const x = e.a[0] + e.tx * s + e.nx * .08, z = e.a[1] + e.tz * s + e.nz * .08;
            const h = floors * fh - .6;
            w.at(x, ground, z, yaw);
            w.box(0, .4, 0, .06, h - .4, .06, C.gas);
            const dir = s < e.len / 2 ? 1 : -1;
            for (let f = 1; f < floors; f++) {
              const y = f * fh + .9;
              w.box(dir * .6, y, 0, 1.2, .05, .05, C.gas);
              w.box(dir * 1.25, y - .35, .02, .22, .3, .12, C.meter);
            }
            stats.pipes++; any = true;
          }
        }
      }
      if (any) stats.buildings++;
    }
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: .1 });
    const group = new T.Group(); group.name = "facade-kit"; group.matrixAutoUpdate = false;
    let triangles = 0;
    for (const [k, tw] of tiles) {
      if (!tw.pos.length) continue;
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(tw.pos, 3));
      g.setAttribute("normal", new T.Float32BufferAttribute(tw.nor, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(tw.col, 3));
      g.computeBoundingSphere();
      const mesh = new T.Mesh(g, mat); mesh.name = "facade-kit-" + k; mesh.matrixAutoUpdate = false;
      mesh.receiveShadow = true;
      group.add(mesh); triangles += tw.pos.length / 9;
    }
    if (!group.children.length) return;
    K.scene.add(group);
    stats.triangles = triangles;
    // 작은 설비라 멀면 안 보인다. 0.5초마다 칸 중심 거리로 켜고 끈다.
    const cull = () => {
      const c = (K.player && K.player.pos) || K.camera.position;
      for (const m of group.children) { const b = m.geometry.boundingSphere; m.visible = Math.hypot(b.center.x - c.x, b.center.z - c.z) < SHOW + b.radius; }
    };
    cull();
    let t = 0;
    K.onFrame(dt => { t += dt; if (t < .5) return; t = 0; cull(); });
    K.facadeKit = { group, stats };
  });
})();
