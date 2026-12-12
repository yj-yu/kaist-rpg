/* daejeon-corridors.js: 대전 간선도로 노선별 단면 소품. K.daejeonCorridors
   - content/daejeon/corridors.json: 노선 단면(네이버 거리뷰로 확인한 중앙분리대, 가로수 수종과 간격, 가로등)
   - content/daejeon/corridor-roads.json: 타일 도로 id → [노선, 차로, 다리/지하 표시] (tools/build_daejeon_corridors.py)
   - 대전 타일(K.daejeon.active)이 바뀔 때 그 타일의 간선 도로에 중앙분리대, 가로수, 가로등 자리를 만들고
     카메라 주변만 InstancedMesh에 채운다. 그리기 호출 최대 11번(나무 4, 분리대 4, 가로등 2), 충돌 없음.
   - 공용 단면(daejeon-street-kit.js의 KaistDaejeonStreet.profile)은 window.KaistDaejeonCorridors.forRoad(id)를 읽는다.
     자료는 KaistDaejeonCorridors.ready(Promise)를 처음 읽을 때 받기 시작한다(대전 타일 열기 전에 기다릴 것).
   - 공용 가로수, 가로등(daejeon-street-trees.js, daejeon-street-props.js)이 있으면 여기서는 중앙분리대 시설물
     (강철 가드레일, 무단횡단 방지 울타리, 탄성봉, 공사 방호벽)만 그린다. 없으면 가로수, 가로등, 화단 분리대도 그린다.
   - ?corridors=0 으로 끈다. */
(function () {
  "use strict";
  if (/[?&]corridors=0/.test(location.search)) return;
  const PAVING = { "gray-block": "grey", "red-block": "rose", asphalt: "charcoal", mixed: "grey" };
  const SPECIES_OUT = { mixed: "broadleaf" };
  let specs = null, roads = null;
  const shared = window.KaistDaejeonCorridors = {
    loaded: false,
    spec: name => specs && specs[name] || null,
    raw(id) {
      const r = roads && roads[id];
      if (!r) return null;
      let spec = specs[r[0]];
      const sec = spec && r.length > 3 && spec.sections && spec.sections[r[3]];
      if (sec) spec = Object.assign({}, spec, sec.set);   // 구간 덮어쓰기
      return { name: r[0], lanes: r[1], flags: r[2], spec };
    },
    // (x,z)에서 가장 가까운 관찰 지점(evidence는 기본 단면, sections는 덮어쓴 단면)
    specAt(name, x, z) {
      const sp = specs && specs[name];
      if (!sp || !sp.sections || !sp.sections.length) return sp || null;
      if (!sp._anchors) {
        const secs = sp.sections.map(c => [c.at, Object.assign({}, sp, c.set)]);
        const far = e => secs.every(([a]) => (e.at[0] - a[0]) ** 2 + (e.at[1] - a[1]) ** 2 > 900);
        Object.defineProperty(sp, "_anchors", { value: (sp.evidence || []).filter(far).map(e => [e.at, sp]).concat(secs) });
      }
      let best = null, bd = Infinity;
      for (const [a, q] of sp._anchors) { const d = (a[0] - x) ** 2 + (a[1] - z) ** 2; if (d < bd) { bd = d; best = q; } }
      return best || sp;
    },
    // 공용 단면 형식: {name, lanes, median:{type,width}, sidewalk:{width,paving}, trees:{species,spacing,side}, lamp, brt, underpass, elevated}
    forRoad(id) {
      const r = shared.raw(id);
      if (!r || !r.spec) return null;
      const sp = r.spec, tr = sp.trees || {};
      const median = sp.median === "paint" || !sp.median ? { type: "none", width: 0 } : { type: sp.median, width: sp.medianWidth || .5 };
      return {
        name: r.name, lanes: sp.lanesEach || r.lanes || 0, median,
        sidewalk: sp.sidewalk ? { width: sp.sidewalk.width, paving: PAVING[sp.sidewalk.paving] || "grey" } : null,
        trees: { species: SPECIES_OUT[tr.species] || tr.species || "none", spacing: tr.spacing || 0,
          side: !tr.species || tr.species === "none" || tr.sides === "none" ? "none" : tr.sides === "one" ? "right" : "both" },
        medianTrees: sp.medianTrees || null,
        lamp: sp.lamps === "double-arm" ? "double" : sp.lamps === "none" ? "none" : "single",
        brt: sp.busLane === "center-red", busLane: sp.busLane || "none", edgeLine: sp.edgeLine || "yellow",
        underpass: !!(r.flags & 2), elevated: !!(r.flags & 1)
      };
    }
  };
  // 첫 화면 내려받기를 늘리지 않게, 누가 처음 ready를 읽을 때(대전 타일 열기) 받기 시작한다.
  let readyPromise = null;
  Object.defineProperty(shared, "ready", { get() {
    return readyPromise || (readyPromise = Promise.all(["content/daejeon/corridors.json", "content/daejeon/corridor-roads.json"]
      .map(u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null)))
      .then(([a, b]) => { specs = a && a.corridors || {}; roads = b && b.roads || {}; shared.loaded = true; return shared; }));
  } });

  window.KRPG.onBuilt(K => {
    const T = K.T || window.THREE, P = window.KaistProps;
    if (!P || !T) return;
    const low = K.tier === "low";
    const RANGE = low ? 110 : 230, MEDIAN_RANGE = low ? 80 : 170;
    const api = K.daejeonCorridors = shared;
    api.counts = {};
    // 공용 거리 모듈이 그리는 것은 여기서 빼고(겹치지 않게) 시설물만 얹는다.
    const own = () => ({ trees: !window.KaistDaejeonTrees, lamps: !window.KaistDaejeonStreetProps,
      planted: !window.KaistDaejeonStreet, kerb: window.KaistDaejeonStreet ? .15 : 0 });
    // ---- 모양 (정점색, 흰 부분은 인스턴스 색) ----
    const geo = {};
    geo.round = P.build(add => {          // 느티나무, 버즘나무, 벚나무, 단풍: 넓은 둥근 수관
      P.bar(add, [0, 0, 0], [0, 3.2, 0], .17, "#5b4a3b", 6);
      P.bar(add, [0, 2.6, 0], [1.1, 4.4, .3], .09, "#5b4a3b", 5);
      P.bar(add, [0, 2.6, 0], [-.9, 4.5, -.4], .09, "#5b4a3b", 5);
      add(new T.IcosahedronGeometry(2.6, 1).scale(1.15, .8, 1.15).translate(0, 5.3, 0), "#ffffff");
      add(new T.IcosahedronGeometry(1.5, 0).translate(1.3, 4.7, .6), "#ffffff");
    });
    geo.cone = P.build(add => {           // 메타세쿼이아: 곧은 줄기, 좁은 원뿔
      P.bar(add, [0, 0, 0], [0, 4, 0], .17, "#6a4733", 6);
      add(new T.ConeGeometry(1.55, 8.6, 8, 1).translate(0, 6.1, 0), "#ffffff");
    });
    geo.oval = P.build(add => {           // 은행나무: 높은 가지 밑, 좁고 긴 타원 수관 덩이
      P.bar(add, [0, 0, 0], [0, 4.6, 0], .15, "#5e4a39", 6);
      for (const [x, y, z, r] of [[0, 3.9, 0, 1.45], [.35, 5.5, -.2, 1.65], [-.3, 7, .25, 1.3], [.1, 8.2, 0, .85]])
        add(new T.IcosahedronGeometry(r, 0).scale(1, 1.15, 1).translate(x, y, z), "#ffffff");
    });
    geo.pine = P.build(add => {           // 소나무: 굽은 줄기, 납작한 잎 덩이
      P.bar(add, [0, 0, 0], [.3, 2.4, 0], .16, "#6b4c38", 6);
      P.bar(add, [.3, 2.4, 0], [-.2, 4.2, .2], .13, "#6b4c38", 6);
      for (const [x, y, z, s] of [[.4, 3.4, .5, 1.2], [-.6, 4.4, -.2, 1.35], [.1, 5.2, .1, 1]])
        add(new T.IcosahedronGeometry(s, 0).scale(1.3, .55, 1.3).translate(x, y, z), "#ffffff");
    });
    geo.planted = P.build(add => {        // 화단 분리대 4m 조각: 경계석 + 흙 + 낮은 회양목
      P.box(add, 1, .22, 4, 0, .11, 0, "#b9b6ab");
      P.box(add, .86, .06, 3.9, 0, .25, 0, "#6c5a45");
      for (let i = 0; i < 4; i++) add(new T.IcosahedronGeometry(.42, 0).scale(1, .7, 1.2).translate(0, .5, -1.5 + i), "#3f6a37");
    });
    geo.guardrail = P.build(add => {      // 강철 W빔 분리대 4m(양면)
      for (const z of [-2, 0]) P.box(add, .12, .8, .12, 0, .4, z, "#8f9498");
      for (const s of [-1, 1]) P.box(add, .05, .32, 4, s * .12, .62, 0, "#c3c8cb");
    });
    geo.fence = P.build(add => {          // 무단횡단 방지 분리대 4m: 검정 기둥에 노란 띠, 가로대 둘
      for (let i = 0; i < 2; i++) {
        P.box(add, .08, .9, .08, 0, .45, -1.5 + i * 2, "#2b2b2b");
        P.box(add, .1, .12, .1, 0, .78, -1.5 + i * 2, "#e8c22a");
      }
      for (const y of [.3, .82]) P.box(add, .05, .05, 4, 0, y, 0, "#2b2b2b");
      for (let i = 0; i < 8; i++) P.box(add, .03, .5, .03, 0, .56, -1.75 + i * .5, "#3a3a3a");
    });
    geo.posts = P.build(add => {          // 탄성 봉 4m에 하나 + 경계 블록
      P.box(add, .3, .1, 4, 0, .05, 0, "#e3b644");
      for (const z of [-1, 1]) {
        P.bar(add, [0, .1, z], [0, .8, z], .045, "#e86a1c", 6);
        P.bar(add, [0, .6, z], [0, .7, z], .05, "#f2f2f2", 6);
      }
    });
    geo.construction = P.build(add => {   // 주황, 흰 물통 방호벽 4m(공사 중)
      for (let i = 0; i < 3; i++) {
        const z = -1.33 + i * 1.33;
        add(new T.BoxGeometry(.5, .85, 1.2).translate(0, .43, z), i % 2 ? "#f1efe9" : "#e9661f");
      }
    });
    geo.lamp1 = P.build(add => {          // 외팔 가로등 9m, 팔은 +x(차도 쪽)
      P.bar(add, [0, 0, 0], [0, 9, 0], .1, "#9ea3a7", 8);
      P.bar(add, [0, 8.7, 0], [2.2, 9.1, 0], .05, "#9ea3a7", 5);
      P.box(add, .7, .14, .3, 2.4, 9.05, 0, "#c9ccd0");
    });
    geo.lamp2 = P.build(add => {          // 쌍팔 가로등 10m(분리대 가운데)
      P.bar(add, [0, 0, 0], [0, 10, 0], .12, "#9ea3a7", 8);
      for (const s of [-1, 1]) {
        P.bar(add, [0, 9.7, 0], [s * 2.4, 10.1, 0], .05, "#9ea3a7", 5);
        P.box(add, .7, .14, .3, s * 2.6, 10.05, 0, "#c9ccd0");
      }
    });

    // 수종별 모양, 키, 철 색(봄, 여름, 가을, 겨울)
    const SPECIES = {
      ginkgo: { g: "oval", s: [.85, 1.05], c: ["#8fb34f", "#5f8f3a", "#e8c12d", "#8b7a5a"] },
      metasequoia: { g: "cone", s: [1.2, 1.5], c: ["#86a95a", "#4f7d3b", "#c1662e", "#8a5a3a"] },
      zelkova: { g: "round", s: [.9, 1.15], c: ["#86ad55", "#4f7f37", "#b9642d", "#7c6a55"] },
      plane: { g: "round", s: [1.05, 1.3], c: ["#8cb25a", "#58873d", "#b48a3c", "#80705a"] },
      cherry: { g: "round", s: [.75, .9], c: ["#f2c4d2", "#5e8a3f", "#c2553a", "#7a6656"] },
      maple: { g: "round", s: [.7, .85], c: ["#9bbd5c", "#5b8a3d", "#c8392b", "#7a6656"] },
      pine: { g: "pine", s: [.9, 1.2], c: ["#3f6a3a", "#3c6436", "#3d6537", "#3a5e35"] }
    };
    const MIXED = ["zelkova", "ginkgo", "maple", "zelkova", "cherry"];
    const seasonIndex = () => ({ spring: 0, summer: 1, autumn: 2, winter: 3 })[P.season(K).season] ?? 1;

    // ---- 인스턴스 묶음 ----
    const kinds = ["round", "cone", "oval", "pine", "planted", "guardrail", "fence", "posts", "construction", "lamp1", "lamp2"];
    const meshes = {};
    for (const k of kinds) {
      const tree = k === "round" || k === "cone" || k === "oval" || k === "pine";
      const m = new T.InstancedMesh(geo[k], tree ? P.tintMaterial(T) : P.material(T), 4096);
      if (tree) m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(4096 * 3), 3);
      m.name = "daejeon-corridor-" + k; m.count = 0; m.frustumCulled = false;
      m.castShadow = !low && (tree || k.startsWith("lamp")); m.receiveShadow = true;
      K.scene.add(m); meshes[k] = m;
    }

    // ---- 타일별 자리 만들기 ----
    const perTile = new Map();   // 타일 이름 → 소품 배열
    const q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
    function item(list, kind, x, y, z, yaw, s, species) {
      const m = new T.Matrix4().compose(v.set(x, y, z), q.setFromEuler(e.set(0, yaw, 0)), sc.set(s, s, s));
      list.push({ kind, x, z, m, species });
    }
    function ends(tile) {   // 다른 길과 만나는 끝점(교차로)
      const pts = [];
      for (const r of tile.data.r) { pts.push(r.p[0], r.p[r.p.length - 1]); }
      return pts;
    }
    function nearEnd(endPts, self, x, z, d) {
      for (const p of endPts) if (p !== self[0] && p !== self[self.length - 1] && (p[0] - x) ** 2 + (p[1] - z) ** 2 < d * d) return true;
      return false;
    }
    function build(name, tile) {
      const list = [], endPts = ends(tile), mine = own();
      for (const r of tile.data.r) {
        const info = api.raw(r.id);
        if (!info || !info.spec) continue;
        const sp = info.spec, width = Math.min(28, Math.max(2.8, r.tags && r.tags.width || 8)), half = width / 2;
        const bridge = info.flags & 1, tunnel = info.flags & 2, main = width >= 9;
        const pts = r.p;
        let total = 0; const segs = [];
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (L > .5) { segs.push({ a, b, L, d: total }); total += L; }
        }
        if (total < 20) continue;
        const startOpen = !nearEnd(endPts, pts, pts[0][0], pts[0][1], 2.5), endOpen = !nearEnd(endPts, pts, pts.at(-1)[0], pts.at(-1)[1], 2.5);
        const trimA = startOpen ? 0 : 14, trimB = endOpen ? 0 : 14;
        const walk = (step, offset, fn) => {
          for (let s = trimA + step * .5; s < total - trimB; s += step) {
            const g = segs.find(g => s >= g.d && s < g.d + g.L) || segs[segs.length - 1];
            const t = (s - g.d) / g.L, dx = (g.b[0] - g.a[0]) / g.L, dz = (g.b[1] - g.a[1]) / g.L;
            fn(g.a[0] + (g.b[0] - g.a[0]) * t, g.a[1] + (g.b[1] - g.a[1]) * t, dx, dz, s);
          }
        };
        const surface = (x, z) => { const h = tile.roads.at(x, z); return h ? h.surfaceY : K.hAt(x, z); };
        const otherRoad = (x, z) => { const h = tile.roads.at(x, z); return h && h.id !== r.id; };
        // 지점마다 가장 가까운 관찰 지점(구간)의 단면을 쓴다.
        const at = (x, z) => api.specAt(info.name, x, z) || sp;
        const anyOf = f => [sp, ...((specs[info.name] || {}).sections || []).map(c => c.set)].some(f);
        const medianKind = q => q.median && q.median !== "paint" && q.median !== "none" && geo[q.median] &&
          (q.median !== "planted" || mine.planted) ? q.median : null;
        // 중앙분리대
        if (main && !tunnel && anyOf(q => medianKind(Object.assign({}, sp, q)))) {
          // 분리대 종류는 공용 도로(KaistDaejeonStreet.profile)가 쓰는 도로 조각 단위 값과 같게 한다.
          const perRoad = mine.kerb ? medianKind(sp) : null;
          // 공용 단면이 연석 분리대(median > 0)를 깔 때만 그 높이만큼 올린다. 울타리, 봉 같은 얇은 분리대는 아스팔트 위.
          const lift = mine.kerb && window.KaistDaejeonStreet.profile(r).median > 0 ? mine.kerb : 0;
          walk(4, 0, (x, z, dx, dz) => {
            const med = mine.kerb ? perRoad : medianKind(at(x, z));
            if (!med || otherRoad(x, z)) return;
            item(list, med, x, surface(x, z) - .02 + lift, z, Math.atan2(dx, dz), 1);
            api.counts[med] = (api.counts[med] || 0) + 1;
          });
          if (mine.trees) walk(10, 0, (x, z) => {
            const q = at(x, z);
            if (q.median !== "planted" || !q.medianTrees || !SPECIES[q.medianTrees] || (q.medianWidth || 0) < 2.5 || otherRoad(x, z)) return;
            const S = SPECIES[q.medianTrees], rnd = P.rng(x, z);
            item(list, S.g, x, surface(x, z) + .2, z, rnd() * 6.28, (S.s[0] + rnd() * (S.s[1] - S.s[0])) * .8, q.medianTrees);
          });
        }
        // 바깥 가드레일: 분리대가 강철 가드레일인 교외 구간(건물이 30m 안에 없는 쪽)에 차도 가장자리 가드레일
        if (main && !tunnel && !bridge) {
          for (const side of [-1, 1]) {
            walk(4, 0, (x, z, dx, dz) => {
              const q = at(x, z);
              if (q.median !== "guardrail") return;
              const ex = half + .35, px = x - dz * ex * side, pz = z + dx * ex * side;
              if (otherRoad(px, pz)) return;
              for (const d of [8, 18, 30]) if (K.buildingAt(x - dz * (half + d) * side, z + dx * (half + d) * side)) return;
              item(list, "guardrail", px, K.hAt(px, pz), pz, Math.atan2(dx, dz), 1);
              api.counts.edge = (api.counts.edge || 0) + 1;
            });
          }
        }
        // 가로등: 쌍팔은 분리대 가운데, 외팔은 양쪽 보도 엇갈려
        if (mine.lamps && main && !tunnel && sp.lamps && sp.lamps !== "none") {
          const step = sp.lampSpacing || 35;
          let k = 0;
          walk(step / 2, 0, (x, z, dx, dz) => {
            const q = at(x, z);
            if (q.lamps === "none") return;
            if (q.lamps === "double-arm" && q.median !== "paint") {
              if (k++ % 2 === 0 && !otherRoad(x, z)) item(list, "lamp2", x, surface(x, z), z, Math.atan2(dx, dz) + Math.PI / 2, 1);
              return;
            }
            const side = (k++ % 2) ? 1 : -1, off = half + .45;
            const px = x - dz * off * side, pz = z + dx * off * side;
            if (otherRoad(px, pz) || K.buildingAt(px, pz)) return;
            item(list, "lamp1", px, K.hAt(px, pz), pz, Math.atan2(dx, dz) + (side > 0 ? -Math.PI / 2 : Math.PI / 2) + Math.PI, 1);
          });
        }
        // 가로수
        const tr0 = sp.trees || {};
        if (mine.trees && !bridge && !tunnel && tr0.spacing > 0) {
          const off = half + Math.min(2.2, Math.max(.9, (sp.sidewalk && sp.sidewalk.width || 3) * .3));
          for (const side of [-1, 1]) {
            walk(tr0.spacing, 0, (x, z, dx, dz, s) => {
              const tr = at(x, z).trees || tr0;
              if (!tr.species || tr.species === "none" || tr.sides === "none" || (tr.sides === "one" && side < 0)) return;
              const px = x - dz * off * side, pz = z + dx * off * side;
              if (tile.roads.at(px, pz) || K.buildingAt(px, pz) || (K.waterAt && K.waterAt(px, pz) !== null)) return;
              const rnd = P.rng(px, pz);
              const kind = tr.species === "mixed" ? MIXED[Math.floor(s / tr0.spacing) % MIXED.length] : tr.species;
              const S = SPECIES[kind] || SPECIES.zelkova;
              item(list, S.g, px, K.hAt(px, pz), pz, rnd() * 6.28, S.s[0] + rnd() * (S.s[1] - S.s[0]), kind);
            });
          }
        }
      }
      perTile.set(name, list);
    }

    // ---- 채우기 ----
    let dirty = true, wait = 0, last = null, season = -1;
    const col = new T.Color();
    function refill() {
      const p = K.camera.position, n = {};
      for (const k of kinds) n[k] = 0;
      const si = seasonIndex();
      for (const list of perTile.values()) for (const it of list) {
        const dx = it.x - p.x, dz = it.z - p.z, d2 = dx * dx + dz * dz;
        const r = it.species || it.kind.startsWith("lamp") ? RANGE : MEDIAN_RANGE;
        if (d2 > r * r) continue;
        const m = meshes[it.kind], i = n[it.kind];
        if (i >= 4096) continue;
        m.setMatrixAt(i, it.m);
        if (it.species) { col.set(SPECIES[it.species].c[si]); m.setColorAt(i, col); }
        n[it.kind] = i + 1;
      }
      for (const k of kinds) {
        const m = meshes[k]; m.count = n[k]; m.visible = n[k] > 0; m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
      season = si;
    }
    api.refill = refill;
    K.onFrame(dt => {
      const D = K.daejeon;
      if (!D || !D.active) return;
      wait -= dt || .016;
      if (wait > 0) return;
      wait = .4;
      if (!api.loaded) { if (D.active.size) void api.ready; return; }
      for (const [name, tile] of D.active) if (!perTile.has(name) && tile.data && tile.roads) { build(name, tile); dirty = true; }
      for (const name of perTile.keys()) if (!D.active.has(name)) { perTile.delete(name); dirty = true; }
      const p = K.camera.position;
      if (!dirty && last && (p.x - last.x) ** 2 + (p.z - last.z) ** 2 < 100 && season === seasonIndex()) return;
      dirty = false; last = { x: p.x, z: p.z }; refill();
    });
  });
})();
