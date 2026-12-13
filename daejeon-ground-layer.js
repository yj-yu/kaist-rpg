/* 대전 타일 바닥 면: 아파트 단지, 주차장, 공원, 학교 흙운동장, 경기장, 광장, 하천 물, 경작지, 숲 바닥.
   자료는 content/daejeon/green/<tx>_<tz>.json (tools/build_daejeon_green.py, Overture base land_use/land/water,
   © OpenStreetMap contributors). 면은 지형 위에 12.5 m(단지와 공원은 6.25 m) 격자로 잘라 얹고, 우선순위에 따라
   몇 cm씩 띄워 넓은 단지 위에 주차장, 경기장이 겹친다. 도로(daejeon-roads.js, +7 cm)보다는 낮다.
   타일당 그리기 호출 1번(공유 재질 하나, 무늬는 셰이더가 gk 속성으로 고른다).
   잔디 색은 게임 달(K.clock.month)을 따른다: 한국 들잔디는 11~3월에 누렇게 쉬고 4월부터 푸르다.
   다른 층(daejeon-street-trees.js)은 tile.extras.ground의 cls(x,z), lawn(x,z), poly(x,z)로 면 종류를 읽는다. */
(function () {
  "use strict";
  const S = window.KaistDaejeonStreet;
  if (!S) return;
  if (new URLSearchParams(location.search).get("green") === "off") return; // 성능 비교용
  const ROOT = new URL("content/daejeon/green/", document.currentScript.src);
  let indexJob = null;
  const index = () => indexJob ||= fetch(ROOT + "index.json").then(r => r.ok ? r.json() : null).catch(() => null);

  // 무늬: 0 없음, 1 주차 칸, 2 보도블록, 3 흙, 4 물, 5 밭고랑, 6 트랙, 7 코트, 8 콘크리트 줄눈, 9 인조잔디 줄무늬
  // [색, 무늬, 잔디 비율(혼합 단지는 아래 lawnOf가 정한다), 격자 m]
  const STYLE = {
    apartments: ["#8b8b86", 8, -1, 6.25], residential: ["#8d8a84", 8, -1, 6.25], campus: ["#93918a", 2, -1, 6.25],
    industrial: ["#9a9893", 8, 0, 12.5], school: ["#b39c79", 3, -1, 6.25], park: ["#8f8a7e", 2, -1, 6.25],
    cemetery: ["#8d8a66", 0, .85, 12.5], farmland: ["#8a7b5a", 5, 0, 12.5], wood: ["#4a5634", 0, 0, 12.5],
    scrub: ["#6c7347", 0, .55, 12.5], grass: ["#000000", 0, 1, 12.5], garden: ["#55703c", 0, .6, 6.25],
    golf: ["#6f9a45", 0, .4, 12.5], construction: ["#a38c6b", 3, 0, 12.5], sand: ["#c3b18c", 3, 0, 12.5],
    water: ["#3d5d69", 4, 0, 12.5], plaza: ["#a3a19b", 2, 0, 12.5], parking: ["#5a5b5d", 1, 0, 12.5],
    playground: ["#9a6e56", 0, 0, 12.5], turf: ["#4b8a40", 9, 0, 12.5], dirt: ["#b39a75", 3, 0, 12.5],
    court: ["#4e7a6b", 7, 0, 12.5], clay: ["#ad6a47", 7, 0, 12.5], track: ["#a14b3b", 6, 0, 12.5],
    railway: ["#76716a", 0, 0, 12.5],
  };
  const PRIORITY = { wood: 0, scrub: 1, farmland: 1, industrial: 2, residential: 2, apartments: 3, campus: 3, cemetery: 3,
    school: 4, park: 4, golf: 4, construction: 4, grass: 5, garden: 6, sand: 6, water: 7, railway: 7, plaza: 8, parking: 8,
    playground: 9, turf: 9, dirt: 9, court: 10, clay: 10, track: 10 };
  // 잔디 색: 1~12월(sRGB). 들잔디의 휴면색과 여름 녹색.
  const LAWN = ["#928c69", "#928c69", "#8e8b66", "#829357", "#6f9145", "#628a40", "#5e863e", "#5f853f", "#678a42",
    "#7d8d4c", "#918d62", "#928c69"];
  const FARM = ["#8c7a58", "#8c7a58", "#86795a", "#7f7c55", "#7c9a52", "#6f9a44", "#5f9a3c", "#68983e", "#a5a050",
    "#b19a5c", "#937f5a", "#8c7a58"];

  // 값 잡음(셰이더의 vn과 같은 꼴).
  function h2(x, z) { const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return v - Math.floor(v); }
  function vn(x, z) {
    const ix = Math.floor(x), iz = Math.floor(z);
    let fx = x - ix, fz = z - iz;
    fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
    const a = h2(ix, iz), b = h2(ix + 1, iz), c = h2(ix, iz + 1), d = h2(ix + 1, iz + 1);
    return (a + (b - a) * fx) * (1 - fz) + (c + (d - c) * fx) * fz;
  }
  const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

  let mat = null;
  const stats = { ms: 0, tiles: 0 };
  const uniforms = { uLawn: { value: null }, uFarm: { value: null }, uTime: { value: 0 } };
  function material(K) {
    if (mat) return mat;
    const T = K.T;
    uniforms.uLawn.value = new T.Color(LAWN[2]);
    uniforms.uFarm.value = new T.Color(FARM[2]);
    // 물결이 흐르게 한다(하천 물 면, daejeon-rivers.js의 둔치와 짝).
    K.onFrame?.((dt) => { uniforms.uTime.value = (uniforms.uTime.value + (dt || 0)) % 1000; });
    mat = S.shared(new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, polygonOffset: true,
      polygonOffsetFactor: -.5, polygonOffsetUnits: -1 }));
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = "attribute float gk; attribute float lawn; attribute vec2 guv;\n" +
        "varying float vGk; varying float vLawn; varying vec2 vGuv; varying vec3 vW;\n" +
        sh.vertexShader.replace("#include <begin_vertex>",
          "#include <begin_vertex>\nvGk=gk; vLawn=lawn; vGuv=guv; vW=(modelMatrix*vec4(position,1.)).xyz;");
      sh.fragmentShader = "uniform vec3 uLawn; uniform vec3 uFarm; uniform float uTime;\n" +
        "varying float vGk; varying float vLawn; varying vec2 vGuv; varying vec3 vW;\n" +
        "float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n" +
        "float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}\n" +
        "float gline(float d,float w){float a=fwidth(d)*1.2+.001;return 1.-smoothstep(w,w+a,abs(d));}\n" +
        sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
        {
          vec2 w=vW.xz; float dist=length(vViewPosition);
          float nearF=1.-smoothstep(70.,220.,dist);
          int k=int(vGk+.5);
          vec3 c=diffuseColor.rgb;
          float big=gn(w*.045), mid=gn(w*.31), fine=gn(w*2.3);
          vec3 lawnC=uLawn*(.8+.32*big)*(.9+.2*mid);
          // 그늘진 풀, 맨땅 얼룩
          lawnC=mix(lawnC,lawnC*vec3(1.05,.95,.8),smoothstep(.62,.85,gn(w*.11+3.1))*.6);
          // 늘푸른 관목 화단(회양목, 철쭉)과 나무 밑 그늘이 잔디 사이에 얼룩진다.
          float bed=smoothstep(.66,.72,gn(w*.21+7.3))*smoothstep(.3,.9,vLawn);
          lawnC=mix(lawnC,vec3(.16,.22,.11)*(.8+.4*fine),bed);
          c=mix(c,lawnC,clamp(vLawn,0.,1.));
          c*=.9+.16*mid+(.12*fine-.06)*nearF;
          if(k==1){ // 주차 칸: 2.5 m 폭, 5 m 깊이, 6 m 통로
            float u=vGuv.x, v=mod(vGuv.y,16.);
            float inStall=step(v,5.)+step(11.,v);
            float l=gline(mod(u+1.25,2.5)-1.25,.06)*inStall*step(.15,abs(v-5.))*step(.15,abs(v-11.));
            l=max(l,gline(v-5.,.06)); l=max(l,gline(v-11.,.06));
            c*=.92+.16*fine; c=mix(c,vec3(.7,.7,.66),l*(1.-smoothstep(90.,260.,dist)));
            c*=1.-.12*smoothstep(.55,.8,gn(w*.25+9.));
          } else if(k==2){ // 보도블록 20x20 cm, 이음매
            vec2 b=w/vec2(.4,.2); b.x+=step(1.,mod(floor(b.y),2.))*.5;
            vec2 f=fract(b)-.5;
            float j=max(gline(f.x-.5,.03),gline(f.y-.5,.05));
            float pv=nearF*(1.-clamp(vLawn,0.,1.));
            c*=1.-.18*j*pv; c*=1.+(.1*gh(floor(b))-.05)*pv;
          } else if(k==3){ // 흙
            c=mix(c,c*(.86+.22*gn(w*.6)+.1*(fine-.5)*nearF),1.-clamp(vLawn,0.,1.));
            c=mix(c,c*vec3(1.08,1.04,.96),smoothstep(.6,.9,gn(w*.08+5.)));
          } else if(k==4){ // 물: 하늘 반사와 잔물결
            vec3 vd=normalize(vViewPosition);
            float fr=pow(1.-clamp(abs(dot(normalize(vNormal),vd)),0.,1.),3.);
            float rip=gn(w*vec2(.8,2.2)+vec2(uTime*.4,gn(w*.05)*6.))*.6+gn(w*vec2(1.9,.9)-vec2(0.,uTime*.55))*.4;
            float deep=gn(w*.03);
            c=mix(c*vec3(.78,.9,.86)*(.8+.3*deep),c*(.85+.3*rip),.6);
            c=mix(c,vec3(.46,.56,.62),fr*.38);
            c+=vec3(.9,.88,.8)*smoothstep(.86,.97,rip)*nearF*.25;
          } else if(k==5){ // 밭: 계절 색, 이랑
            c=uFarm*(.85+.25*big)*(.92+.16*mid);
            c*=.88+.14*sin(vGuv.y*5.2)*nearF+.12;
          } else if(k==6){ // 우레탄 트랙
            c*=.95+.1*fine*nearF;
          } else if(k==7){ // 코트 바닥
            c*=.97+.06*fine;
          } else if(k==8){ // 콘크리트, 아스팔트 마당: 3 m 줄눈
            vec2 f=fract(w/3.)-.5;
            c*=1.-.1*max(gline(f.x-.5,.02),gline(f.y-.5,.02))*nearF*(1.-vLawn);
          } else if(k==9){ // 인조잔디 깎은 줄무늬
            c*=.92+.1*step(.5,fract(vGuv.x/5.))+.05*fine;
          }
          diffuseColor.rgb=c;
        }`).replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nif(vGk>3.5&&vGk<4.5)roughnessFactor=.62;");
      K.citySurfaces?.finish(sh,{
        road:"1.-step(.5,abs(vGk-1.))",
        stone:"(1.-vLawn)*(1.-step(.5,min(abs(vGk-2.),abs(vGk-8.))))",
        contact:true,water:true,river:"1.-step(.5,abs(vGk-4.))"
      });
    };
    return mat;
  }

  // ?month=1~12 로 철 모양을 확인할 수 있다(개발용).
  const forced = +new URLSearchParams(location.search).get("month") || 0;
  function month(K) {
    if (forced >= 1 && forced <= 12) return forced;
    return K.clock?.month || (new Date(2026, 2, 2 + (K.clock?.day || 0)).getMonth() + 1);
  }

  // 점과 선분 거리.
  function edgeDistance(x, z, ring) {
    let best = Infinity;
    for (let i = 0, n = ring.length / 2; i < n; i++) {
      const j = (i + 1) % n;
      const ax = ring[i * 2], az = ring[i * 2 + 1], bx = ring[j * 2], bz = ring[j * 2 + 1];
      const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
      const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)) : 0;
      const d = Math.hypot(x - ax - t * dx, z - az - t * dz);
      if (d < best) best = d;
    }
    return best;
  }

  // 혼합 단지의 잔디 비율(0~1). 경계 녹지 띠, 건물 둘레 화단, 단지 안 녹지 얼룩.
  function lawnOf(name, poly, x, z, nearBuilding) {
    const st = STYLE[name];
    if (st[2] >= 0) return st[2];
    const e = edgeDistance(x, z, poly.ring);
    const n = vn(x / 23 + poly.seed, z / 23) * .7 + vn(x / 9, z / 9 + poly.seed) * .3;
    if (name === "apartments") return Math.max(1 - smooth(6, 9, e), nearBuilding ? .9 : 0, smooth(.46, .56, n));
    if (name === "campus") return Math.max(1 - smooth(5, 8, e), smooth(.35, .45, n));
    if (name === "park") return Math.max(1 - smooth(3, 5, e) * .2, smooth(.22, .3, n));
    if (name === "school") return Math.max(1 - smooth(5, 7, e), nearBuilding ? .8 : 0);
    if (name === "residential") return Math.max(1 - smooth(1.5, 3, e), smooth(.62, .7, n) * .8);
    return 0;
  }

  // 삼각형을 격자 칸으로 잘라 볼록 다각형 조각을 낸다(이웃 삼각형과 같은 점에서 잘려 틈이 없다).
  function clipTriangle(tri, step, emit) {
    const xs = tri.map(p => p[0]), zs = tri.map(p => p[1]);
    const i0 = Math.floor(Math.min(...xs) / step), i1 = Math.floor(Math.max(...xs) / step);
    const j0 = Math.floor(Math.min(...zs) / step), j1 = Math.floor(Math.max(...zs) / step);
    if (i0 === i1 && j0 === j1) { emit(tri); return; }
    const clip = (poly, axis, value, keepBelow) => {
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        const ina = keepBelow ? a[axis] <= value : a[axis] >= value, inb = keepBelow ? b[axis] <= value : b[axis] >= value;
        if (ina) out.push(a);
        if (ina !== inb) {
          const t = (value - a[axis]) / (b[axis] - a[axis]);
          out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
      }
      return out;
    };
    for (let i = i0; i <= i1; i++) {
      let col = tri;
      if (i > i0) col = clip(col, 0, i * step, false);
      if (i < i1) col = clip(col, 0, (i + 1) * step, true);
      if (col.length < 3) continue;
      for (let j = j0; j <= j1; j++) {
        let cell = col;
        if (j > j0) cell = clip(cell, 1, j * step, false);
        if (j < j1) cell = clip(cell, 1, (j + 1) * step, true);
        if (cell.length >= 3) emit(cell);
      }
    }
  }

  window.KaistDaejeonLayers.push({
    name: "ground",
    async load({ key }) {
      const idx = await index();
      if (!idx) return null;
      idx.keySet ||= new Set(idx.keys);
      if (!idx.keySet.has(key)) return null;
      const data = await fetch(ROOT + key + ".json?v=" + idx.version).then(r => r.ok ? r.json() : null);
      if (data) { data.classes = idx.classes; data.species = idx.species; data.northGinkgo = idx.northGinkgo; }
      return data;
    },
    build({ K, T, tx, tz, extra, detail, hAt, buildings, size, outside }) {
      const t0 = performance.now();
      try { return buildGround(); } finally { stats.ms += performance.now() - t0; stats.tiles++; }
      function buildGround() {
      if (!extra || !extra.a) return extra ? { data: extra, cls: () => null, lawn: () => 0, poly: () => null } : null;
      const names = extra.classes;
      const x0 = tx * size, z0 = tz * size, RES = 2, N = size / RES;
      // 2 m 칸마다 맨 위 면 번호(+1). 나무 층이 쓴다.
      const owner = new Uint16Array(N * N);
      const polys = extra.a.map((a, i) => {
        const name = names[a[0]];
        const rings = a.slice(2);
        return { i, name, ang: a[1] * Math.PI / 180, ring: rings[0], rings, seed: (i * 7.31) % 13 };
      });
      for (const p of polys) {
        // 짝홀 주사선 채우기(구멍 포함).
        for (let j = 0; j < N; j++) {
          const z = z0 + (j + .5) * RES, xs = [];
          for (const r of p.rings) for (let i = 0, n = r.length / 2; i < n; i++) {
            const k = (i + 1) % n, az = r[i * 2 + 1], bz = r[k * 2 + 1];
            if ((az > z) !== (bz > z)) xs.push(r[i * 2] + (z - az) / (bz - az) * (r[k * 2] - r[i * 2]));
          }
          if (xs.length < 2) continue;
          xs.sort((a, b) => a - b);
          for (let q = 0; q + 1 < xs.length; q += 2) {
            const a = Math.max(0, Math.ceil((xs[q] - x0) / RES - .5)), b = Math.min(N - 1, Math.floor((xs[q + 1] - x0) / RES - .5));
            for (let i = a; i <= b; i++) owner[j * N + i] = p.i + 1;
          }
        }
      }
      const polyAt = (x, z) => {
        const i = Math.floor((x - x0) / RES), j = Math.floor((z - z0) / RES);
        if (i < 0 || j < 0 || i >= N || j >= N) return null;
        const o = owner[j * N + i];
        return o ? polys[o - 1] : null;
      };
      const nearBuilding = (x, z) => !!buildings && (buildings.at(x + 3, z) || buildings.at(x - 3, z) ||
        buildings.at(x, z + 3) || buildings.at(x, z - 3));
      const lawnAt = (x, z) => {
        const p = polyAt(x, z);
        return p ? lawnOf(p.name, p, x, z, STYLE[p.name][2] < 0 && nearBuilding(x, z)) : 0;
      };
      const result = { data: extra, polys, poly: polyAt, cls: (x, z) => polyAt(x, z)?.name || null, lawn: lawnAt };

      const pos = [], col = [], gk = [], lawn = [], guv = [], color = new T.Color();
      const m = month(K);
      for (const p of polys) {
        const st = STYLE[p.name];
        if (!st) continue;
        const lift = .02 + PRIORITY[p.name] * .0035;
        const step = detail ? st[3] : 25;
        const contour = [], holes = [];
        p.rings.forEach((r, k) => {
          const pts = [];
          for (let i = 0; i < r.length; i += 2) pts.push(new T.Vector2(r[i], r[i + 1]));
          (k ? holes : contour).push(...(k ? [pts] : pts));
        });
        let tris;
        try { tris = T.ShapeUtils.triangulateShape(contour, holes); } catch (e) { continue; }
        const all = contour.concat(...holes);
        const ca = Math.cos(p.ang), sa = Math.sin(p.ang), mixed = st[2] < 0;
        const base = new T.Color(st[0]);
        const vertex = (x, z) => {
          pos.push(x, hAt(x, z) + lift, z);
          const v = .94 + .12 * h2(Math.round(x), Math.round(z));
          color.copy(base).multiplyScalar(v);
          col.push(color.r, color.g, color.b);
          gk.push(st[1]);
          lawn.push(mixed ? lawnOf(p.name, p, x, z, detail && nearBuilding(x, z)) : st[2]);
          guv.push(x * ca + z * sa, -x * sa + z * ca);
        };
        for (const [a, b, c] of tris) {
          const tri = [[all[a].x, all[a].y], [all[b].x, all[b].y], [all[c].x, all[c].y]];
          clipTriangle(tri, step, poly => {
            const cx = poly.reduce((s, q) => s + q[0], 0) / poly.length, cz = poly.reduce((s, q) => s + q[1], 0) / poly.length;
            if (!outside(cx, cz)) return;
            // 지하차도 홈 위(지형을 판 자리)에는 깔지 않는다.
            if (K.daejeon?.inTrench && (K.daejeon.inTrench(cx, cz) || poly.some(q => K.daejeon.inTrench(q[0], q[1])))) return;
            for (let i = 1; i + 1 < poly.length; i++) {
              // 지형 면과 같은 쪽으로 감기게(위를 보게) 한다.
              const A = poly[0], B = poly[i], C = poly[i + 1];
              const cross = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
              const order = cross > 0 ? [A, C, B] : [A, B, C];
              for (const q of order) vertex(q[0], q[1]);
            }
          });
        }
      }
      if (!pos.length) return result;
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      geo.setAttribute("gk", new T.Float32BufferAttribute(gk, 1));
      geo.setAttribute("lawn", new T.Float32BufferAttribute(lawn, 1));
      geo.setAttribute("guv", new T.Float32BufferAttribute(guv, 2));
      geo.computeVertexNormals();
      const mesh = new T.Mesh(geo, material(K));
      mesh.name = "daejeon-ground-cover";
      mesh.receiveShadow = !!K.renderer.shadowMap.enabled;
      mesh.renderOrder = -1;
      result.mesh = mesh;
      result.dispose = () => geo.dispose();
      return result;
      }
    },
    update({ K }) {
      if (!mat) return;
      const m = month(K);
      if (uniforms.uLawn.month === m) return;
      uniforms.uLawn.month = m;
      uniforms.uLawn.value.set(LAWN[m - 1]);
      uniforms.uFarm.value.set(FARM[m - 1]);
    },
  });
  window.KaistDaejeonGround = { LAWN, month, vn, stats };
})();
