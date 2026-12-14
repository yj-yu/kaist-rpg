/* Stream the surveyed city around the player in the campus coordinate system. */
(function () {
  "use strict";
  const scriptURL = new URL(document.currentScript.src);
  const root = new URL("content/daejeon/", scriptURL);
  const scriptVersion = scriptURL.search;
  const disabled = Boolean(new URLSearchParams(location.search).get("city"));
  const within = (x, z, [x0, z0, x1, z1], margin = 0) =>
    x >= x0 + margin && z >= z0 + margin && x < x1 - margin && z < z1 - margin;
  const limit = (value, lo, hi) => Math.min(hi, Math.max(lo, value));
  const key = (x, z) => x + "_" + z;
  const respond = r => { if (!r.ok) throw Error(r.status + " " + r.url); return r; };
  const getJson = url => fetch(url).then(respond).then(r => r.json());

  async function raster(url, width, height) {
    const blob = await fetch(url).then(respond).then(r => r.blob());
    const image = await createImageBitmap(blob, {colorSpaceConversion:"none"});
    try {
      if (image.width !== width || image.height !== height) throw Error("Daejeon raster dimensions");
      const canvas = Object.assign(document.createElement("canvas"), {width, height});
      const ctx = canvas.getContext("2d", {willReadFrequently:true});
      ctx.drawImage(image, 0, 0);
      return ctx.getImageData(0, 0, width, height).data;
    } finally { image.close(); }
  }

  function install(K) {
    if (disabled) return;
    const {T, scene, BASE, bounds: campus} = K;
    const campusGround = K.hAt, campusWalk = K.walkHeightAt;
    const campusRoad = K.roadAt, campusBuilding = K.buildingAt;
    const group = new T.Group();
    group.name = "daejeon-city";
    scene.add(group);
    const active = new Map(), jobs = new Map(), failures = new Map(), preloading = new Set();
    let index, dataKeys, elevation, cover, footprintMask, storefronts, opening, retryIndex = 0;
    let nextUpdate = 0, nextMesh = Promise.resolve();
    const asset = file => new URL(file + "?v=" + index.version, root);
    const outside = (x, z) => !within(x, z, campus);
    const tileOf = value => Math.floor(value / index.tileSize);
    const choose = (x, z, dx = 0, dz = 0) => key(tileOf(x) + dx, tileOf(z) + dz);
    const eligible = (x, z) => index && within(x, z, index.bounds, 2);

    async function open() {
      if (elevation) return true;
      if (opening) return opening;
      if (performance.now() < retryIndex) return false;
      opening = (async () => {
        [index] = await Promise.all([
          getJson(new URL("index.json" + scriptVersion, root)),
          import(new URL("daejeon-city-mask.js" + scriptVersion, scriptURL).href),
        ]);
        footprintMask = window.KaistCityMask.withLegacyBuildings(K.buildings);
        const {terrain} = index;
        if (index.schema !== 1 || index.tileSize !== 500 || terrain.step !== 25 ||
            campus.some((edge, i) => Math.abs(edge - index.preservedBounds[i]) > .001))
          throw Error("Daejeon index and campus map disagree");
        // terrain.rev changes when the grid is re-flattened without repacking tiles.
        const pixels = await raster(new URL(terrain.file + "?v=" + index.version + (terrain.rev ? "-" + terrain.rev : ""), root),
          terrain.cols, terrain.rows);
        if (index.cover) cover = await raster(asset(index.cover), terrain.cols, terrain.rows)
          .catch(e => { console.warn("Daejeon land cover unavailable", e); return null; });
        if (index.storefronts) {
          try {
            await import(new URL("daejeon-storefronts.js" + scriptVersion, scriptURL).href);
            const font = index.storefronts.font;
            const fontURL = font ? new URL(font.file+"?v="+font.sha256.slice(0,12),root).href : null;
            storefronts = window.KaistDaejeonStorefronts.create(K,group,fontURL);
          } catch (e) { console.warn("Daejeon storefronts unavailable", e); }
        }
        // 거리뷰 구간 자료(daejeon-corridors.js)가 있으면 도로 단면을 짓기 전에 기다린다.
        await Promise.resolve(window.KaistDaejeonCorridors?.ready).catch(e => console.warn("Daejeon corridors unavailable", e));
        dataKeys = new Set(index.keys);
        elevation = Float32Array.from({length:terrain.cols * terrain.rows}, (_, i) =>
          ((pixels[i * 4] * 256 + pixels[i * 4 + 1]) - 32768) / 10 - BASE);
        return true;
      })().catch(e => {
        console.warn("Daejeon map unavailable", e);
        retryIndex = performance.now() + 15000;
        return false;
      }).finally(() => { opening = null; });
      return opening;
    }

    function rawHeight(x, z) {
      const {step, cols, rows} = index.terrain;
      const tx = limit((x - index.bounds[0]) / step, 0, cols - 1);
      const tz = limit((z - index.bounds[1]) / step, 0, rows - 1);
      const ix = Math.min(Math.floor(tx), cols - 2), iz = Math.min(Math.floor(tz), rows - 2);
      const u = tx - ix, v = tz - iz, i = iz * cols + ix;
      const a = elevation[i], b = elevation[i + 1], c = elevation[i + cols], d = elevation[i + cols + 1];
      return u + v <= 1 ? a + u * (b - a) + v * (c - a) : d + (1 - u) * (c - d) + (1 - v) * (b - d);
    }

    function hAt(x, z) {
      if (!elevation || !outside(x, z)) return campusGround(x, z);
      const natural = rawHeight(x, z);
      const cx = limit(x, campus[0], campus[2]), cz = limit(z, campus[1], campus[3]);
      const t = Math.min(1, Math.hypot(x - cx, z - cz) / 90);
      if (t === 1) return natural;
      const mix = t * t * (3 - 2 * t);
      return campusGround(cx, cz) * (1 - mix) + natural * mix;
    }

    function coverAt(x, z) {
      if (!cover) return 0;
      const {cols, rows, step} = index.terrain;
      const u = limit(Math.round((x - index.bounds[0]) / step), 0, cols - 1);
      const v = limit(Math.round((z - index.bounds[1]) / step), 0, rows - 1);
      return cover[(v * cols + u) * 4];
    }

    // Underpass trenches and tunnel approaches (index.sunk, tools/build_daejeon_sunk_roads.py): the
    // terrain cells they cross are re-gridded at 2.5 m and vertices inside the open trench are pushed
    // out to its walls, so the lowered road (daejeon-roads.js) shows. Tunnels stay covered where the
    // road lies SUNK_COVER below the ground.
    const SUNK_COVER = 8;
    let sunk = null;
    function sunkStrips() {
      if (sunk) return sunk;
      sunk = [];
      for (const e of index.sunk || []) {
        const prof = window.KaistDaejeonStreet?.profile?.({id:e.id,t:e.t,tags:e.tags,sunkKind:e.kind,p:e.p});
        const W = (prof?.half ?? 4) + .45, [a, b] = e.ends;
        const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz, dy = e.dy?.length > 1 ? e.dy : [0, 0];
        const first = hAt(a[0], a[1]), last = hAt(b[0], b[1]);
        const road = (x, z) => {
          const t = l2 < 1 ? 0 : limit(((x - a[0]) * dx + (z - a[1]) * dz) / l2, 0, 1);
          const f = t * (dy.length - 1), i = Math.min(dy.length - 2, Math.floor(f));
          return first + (last - first) * t + dy[i] + (dy[i + 1] - dy[i]) * (f - i);
        };
        const segs = [];
        for (let i = 1; i < e.p.length; i++) {
          const [ax, az] = e.p[i - 1], [bx, bz] = e.p[i], L = Math.hypot(bx - ax, bz - az);
          if (L > .01) segs.push({ax, az, ux:(bx - ax) / L, uz:(bz - az) / L, L});
        }
        const xs = e.p.map(q => q[0]), zs = e.p.map(q => q[1]), m = W + 6;
        sunk.push({W, road, segs, tunnel:e.kind === "tunnel",
          box:[Math.min(...xs) - m, Math.min(...zs) - m, Math.max(...xs) + m, Math.max(...zs) + m]});
      }
      return sunk;
    }
    // Nearest trench side for (x, z): {k: strip index, side: ±1, inside, px, pz (pushed point)}.
    function trench(x, z, list) {
      let best = null;
      for (const k of list) {
        const st = sunk[k];
        for (const g of st.segs) {
          const t = (x - g.ax) * g.ux + (z - g.az) * g.uz;
          if (t < -.5 || t > g.L + .5) continue;
          const d = (x - g.ax) * -g.uz + (z - g.az) * g.ux;
          if (Math.abs(d) > st.W + 4 || (best && Math.abs(d) >= Math.abs(best.d))) continue;
          const fx = g.ax + g.ux * t, fz = g.az + g.uz * t, side = d < 0 ? -1 : 1;
          const depth = hAt(fx, fz) - st.road(fx, fz);
          const open = depth > .15 && !(st.tunnel && depth >= SUNK_COVER);
          best = {k, d, side, open, inside:open && Math.abs(d) < st.W,
            px:fx - g.uz * side * st.W, pz:fz + g.ux * side * st.W};
        }
      }
      return best;
    }

    function ground(tx, tz) {
      const size = index.tileSize, step = index.terrain.step;
      function axis(origin, a, b) {
        const coords = Array.from({length:size / step + 1}, (_, i) => origin + i * step);
        for (const p of [a,b]) if (p > origin && p < origin + size && !coords.includes(p)) coords.push(p);
        return coords.sort((x,y) => x - y);
      }
      const xs = axis(tx * size, campus[0], campus[2]), zs = axis(tz * size, campus[1], campus[3]);
      const xyz = [], colors = [], faces = [], color = new T.Color();
      // ESA WorldCover classes. Built-up (50) is the asphalt, concrete and roof mix seen between Daejeon
      // buildings, not bare beige; daejeon-ground-layer.js draws mapped lawns, lots and fields on top.
      const colorsByCover = {10:0x557a45,20:0x7d8c5a,30:0x8f9866,40:0x958c68,60:0xa0957c,80:0x4d6f80,90:0x6f8a6c};
      const builtUp = [0x85847f,0x7a7a77,0x8e8c86,0x807e78];
      for (const z of zs) for (const x of xs) {
        const y = hAt(x,z), land = coverAt(x,z);
        xyz.push(x,y,z);
        const v = Math.sin(x*12.9898+z*78.233)*43758.5453, r = v - Math.floor(v);
        color.setHex(land === 50 ? builtUp[Math.floor(r*builtUp.length)] :
          colorsByCover[land] ?? (y + BASE > 210 ? 0x6c8650 : 0x8f9a6c));
        if (land !== 50) color.multiplyScalar(.95 + .1*r);
        colors.push(color.r,color.g,color.b);
      }
      const strips = sunkStrips();
      for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
        if (!outside((xs[i]+xs[i+1])/2, (zs[j]+zs[j+1])/2)) continue;
        const a = j * xs.length + i, c = a + xs.length;
        const x0 = xs[i], x1 = xs[i+1], z0 = zs[j], z1 = zs[j+1];
        const near = [];
        strips.forEach((st, k) => { if (st.box[0] < x1 && st.box[2] > x0 && st.box[1] < z1 && st.box[3] > z0) near.push(k); });
        const sub = near.length ? Math.max(1, Math.round((x1 - x0) / 2.5)) : 0, subz = sub && Math.max(1, Math.round((z1 - z0) / 2.5));
        const hits = sub ? [] : null;
        if (sub) {
          // Probe the sub-grid; leave the cell whole if no vertex lies in an open trench.
          for (let v = 0; v <= subz; v++) for (let u = 0; u <= sub; u++) {
            const x = x0 + (x1 - x0) * u / sub, z = z0 + (z1 - z0) * v / subz;
            hits.push([x, z, trench(x, z, near)]);
          }
        }
        if (!sub || !hits.some(h => h[2]?.inside)) { faces.push(a,c,a+1,a+1,c,c+1); continue; }
        const base = xyz.length / 3, rgb = colors.slice(a * 3, a * 3 + 3);
        for (const [x, z, h] of hits) {
          const px = h?.inside ? h.px : x, pz = h?.inside ? h.pz : z;
          xyz.push(px, hAt(px, pz), pz);
          colors.push(...rgb);
        }
        const row = sub + 1, tag = h => h ? h.k * 2 + (h.side > 0 ? 1 : 0) : -1;
        const ok = (...q) => {
          const hs = q.map(n => hits[n][2]);
          if (hs.every(h => h?.inside)) return false;
          // Drop triangles that would bridge the trench (vertices on opposite walls of one strip).
          for (const h of hs) for (const o of hs) if (h && o && h.k === o.k && tag(h) !== tag(o)) return false;
          return true;
        };
        for (let v = 0; v < subz; v++) for (let u = 0; u < sub; u++) {
          const p = v * row + u, q = p + row;
          if (ok(p, q, p + 1)) faces.push(base + p, base + q, base + p + 1);
          if (ok(p + 1, q, q + 1)) faces.push(base + p + 1, base + q, base + q + 1);
        }
      }
      if (!faces.length) return null;
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(xyz,3));
      geo.setAttribute("color", new T.Float32BufferAttribute(colors,3));
      geo.setIndex(faces);
      geo.computeVertexNormals();
      // One shared material for every tile; world-space grain breaks up the 25 m colour grid.
      if (!ground.material) {
        const m = ground.material = new T.MeshStandardMaterial({vertexColors:true,roughness:1});
        m.userData.shared = true;
        m.onBeforeCompile = sh => {
          sh.vertexShader = "varying vec2 vGroundW;\n" + sh.vertexShader.replace("#include <begin_vertex>",
            "#include <begin_vertex>\nvGroundW=(modelMatrix*vec4(position,1.)).xz;");
          sh.fragmentShader = "varying vec2 vGroundW;\n" +
            "float dgh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n" +
            "float dgn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dgh(i),dgh(i+vec2(1,0)),f.x),mix(dgh(i+vec2(0,1)),dgh(i+vec2(1,1)),f.x),f.y);}\n" +
            sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
            float nearG=1.-smoothstep(60.,240.,length(vViewPosition));
            diffuseColor.rgb*=.88+.2*dgn(vGroundW*.07)+.1*dgn(vGroundW*.45)*nearG+.06*(dgn(vGroundW*3.1)-.5)*nearG;`);
          K.citySurfaces?.finish(sh,{stone:"(1.-smoothstep(.01,.06,vColor.g-vColor.r))*.7",contact:true});
        };
      }
      const mesh = new T.Mesh(geo, ground.material);
      mesh.name = "daejeon-ground";
      mesh.receiveShadow = !!K.renderer.shadowMap.enabled;
      return mesh;
    }

    function dispose(tile) {
      group.remove(tile.mesh);
      for (const extra of Object.values(tile.extras || {})) {
        try { extra?.dispose?.(); } catch (e) { console.warn("Daejeon tile layer dispose", e); }
      }
      // Layers mark shared geometry and materials with userData.shared.
      tile.mesh.traverse(mesh => {
        if (!mesh.geometry?.userData?.shared) mesh.geometry?.dispose();
        for (const m of [].concat(mesh.material || [])) if (!m.userData?.shared) m.dispose();
      });
    }

    // Geometry belongs to one source tile, but its surveyed outline can extend
    // onto neighboring minimap canvases. Index just those extra pieces once.
    function minimapSpill(tx,tz,buildings) {
      const spill = new Map();
      for (const building of buildings) {
        const [x0,z0,x1,z1] = building.box;
        for (let z=tileOf(z0); z<=tileOf(z1); z++) for (let x=tileOf(x0); x<=tileOf(x1); x++) {
          if (x === tx && z === tz) continue;
          const target = key(x,z);
          if (!spill.has(target)) spill.set(target,[]);
          spill.get(target).push(building);
        }
      }
      return spill;
    }

    function invalidateSpill(spill) {
      for (const target of spill.keys()) {
        const neighbor = active.get(target);
        if (neighbor) neighbor.mini = null;
      }
    }

    function miniTile(tile) {
      const {tx,tz,data} = tile, size = index.tileSize;
      const canvas = Object.assign(document.createElement("canvas"), {width:160,height:160});
      const ctx = canvas.getContext("2d"), scale = canvas.width / size;
      const x0 = tx * size, z0 = tz * size;
      ctx.scale(scale,scale);
      ctx.translate(-x0,-z0);
      ctx.beginPath();
      ctx.rect(x0,z0,size,size);
      const a = Math.max(x0,campus[0]), b = Math.max(z0,campus[1]);
      const c = Math.min(x0+size,campus[2]), d = Math.min(z0+size,campus[3]);
      if (c > a && d > b) ctx.rect(a,b,c-a,d-b);
      ctx.clip("evenodd");
      const step = index.terrain.step;
      for (let z=z0; z<z0+size; z+=step) for (let x=x0; x<x0+size; x+=step) {
        const land = coverAt(x+step/2,z+step/2);
        ctx.fillStyle = land === 80 ? "#84b5c0" : land === 10 ? "#dbe8d1" : "#e8efe0";
        ctx.fillRect(x,z,step,step);
      }
      ctx.lineJoin = ctx.lineCap = "round";
      for (const road of data.r) {
        ctx.beginPath();
        road.p.forEach(([x,z],i) => i ? ctx.lineTo(x,z) : ctx.moveTo(x,z));
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = Math.max(4,road.tags.width);
        ctx.stroke();
      }
      ctx.fillStyle = "#b9b9b0";
      ctx.beginPath();
      function ring(points) {
        points.forEach(([x,z],i) => i ? ctx.lineTo(x,z) : ctx.moveTo(x,z));
        ctx.closePath();
      }
      function drawBuilding(building) {
        // The shell builder normalizes exterior and courtyard winding.
        ring(building.p);
        for (const hole of building.holes) ring(hole);
      }
      tile.buildings.buildings.forEach(drawBuilding);
      const here = key(tx,tz);
      for (const neighbor of active.values()) neighbor.spill.get(here)?.forEach(drawBuilding);
      ctx.fill();
      return canvas;
    }

    function load(tx, tz, detail) {
      const name = key(tx,tz);
      const current = active.get(name);
      if (current && (current.detail || !detail)) return Promise.resolve(current);
      if (jobs.has(name)) return jobs.get(name);
      if ((failures.get(name) || 0) > performance.now()) return Promise.resolve(null);
      const job = (async () => {
        let data = current?.data;
        if (!data) {
          const raw = dataKeys.has(name) ? await getJson(asset("tiles/" + name + ".json")) : {b:[],r:[]};
          data = {...raw,b:raw.b.filter(building => !footprintMask.overlapsBuilding(building.p) && !window.KaistDaejeonModels?.cleared?.(building))};
          // Buildings the source map lacks, surveyed by an area file (daejeon-models.js extras).
          const extra = window.KaistDaejeonModels?.extras?.(tx,tz,index.tileSize) || [];
          if (extra.length) data.b = data.b.concat(extra.filter(building => !footprintMask.overlapsBuilding(building.p)));
        }
        // Extra tile layers (KaistDaejeonLayers) may fetch their own per-tile data.
        const layers = window.KaistDaejeonLayers || [];
        const layerData = current?.layerData || {};
        await Promise.all(layers.filter(l => l.load && !(l.name in layerData)).map(l =>
          Promise.resolve().then(() => l.load({K,tx,tz,key:name,root,detail})).catch(e => {
            console.warn("Daejeon layer data", l.name, name, e); return null;
          }).then(v => { layerData[l.name] = v; })));
        // 타일 하나를 한 프레임에 다 지으면 80~200 ms 멈칫한다(건물, 거리 소품, 나무 층이 각각 수십 ms).
        // 단계 사이에 12 ms를 넘으면 작업 줄에 양보하고, 다음 타일은 이 타일이 끝난 뒤에 시작한다.
        let finished;
        const turn = nextMesh.then(() => new Promise(resolve => requestAnimationFrame(resolve)));
        nextMesh = turn.then(() => new Promise(resolve => { finished = resolve; }));
        await turn;
        try {
        let slice = performance.now();
        const breathe = async () => {
          if (performance.now() - slice < 12) return;
          // 프레임을 통째로 기다리지 않고 작업 줄에 양보만 한다(그릴 때가 되면 브라우저가 먼저 그린다).
          // rAF를 기다리면 느린 기기에서 단계마다 한 프레임씩 늘어 타일이 늦게 뜬다.
          await (globalThis.scheduler?.yield ? globalThis.scheduler.yield() : new Promise(resolve => setTimeout(resolve, 0)));
          slice = performance.now();
        };
        const mesh = new T.Group();
        mesh.name = "daejeon-tile-" + name;
        const land = ground(tx,tz);
        // 상가정보 전체판(shops 레이어, daejeon-storefronts.js)이 있으면 타일 안 옛 간판 목록 대신 쓴다.
        const signs = layerData.shops?.s || data.s;
        const buildings = window.KaistDaejeonBuildings(K,data.b,hAt,detail,signs,index.terrain.step);
        await breathe();
        const roads = (window.KaistDaejeonStreetRoads || window.KaistDaejeonRoads)(K,data.r,hAt,detail);
        if (land) mesh.add(land);
        mesh.add(buildings.mesh,roads.mesh);
        const boards = storefronts
          ? window.KaistDaejeonStorefronts.attach(signs || [],buildings.buildings,hAt) : [];
        const spill = current?.spill ?? minimapSpill(tx,tz,buildings.buildings);
        const tile = {tx,tz,data,detail,mesh,buildings,roads,storefronts:boards,mini:current?.mini,spill,layerData,extras:{}};
        for (const layer of layers) {
          if (!layer.build) continue; // e.g. place signs only have a per-frame update
          await breathe();
          try {
            const built = layer.build({K,T,tile,tx,tz,data,detail,hAt,roads,buildings,extra:layerData[layer.name],
              size:index.tileSize,campus,outside});
            if (!built) continue;
            if (built.mesh) mesh.add(built.mesh);
            tile.extras[layer.name] = built;
          } catch (e) { console.warn("Daejeon layer failed", layer.name, name, e); }
        }
        // 옛 타일(상세가 아니던 것)은 새 타일이 다 지어질 때까지 보이게 둔다.
        if (active.has(name)) dispose(active.get(name));
        active.set(name,tile);
        if(detail)K.citySurfaces?.invalidate();
        if (!current) invalidateSpill(spill);
        failures.delete(name);
        group.add(mesh);
        return tile;
        } finally { finished(); }
      })().catch(e => {
        console.warn("Daejeon tile failed", name, e);
        failures.set(name, performance.now() + 5000);
        return null;
      }).finally(() => jobs.delete(name));
      jobs.set(name,job);
      return job;
    }

    function nearby(x,z,r) {
      const tx = tileOf(x), tz = tileOf(z), result = [];
      for (let dz=-r; dz<=r; dz++) for (let dx=-r; dx<=r; dx++) {
        const nx = tx+dx, nz = tz+dz, size = index.tileSize;
        if (!within(nx*size+size/2,nz*size+size/2,index.bounds)) continue;
        if (nx*size >= campus[0] && (nx+1)*size <= campus[2] &&
            nz*size >= campus[1] && (nz+1)*size <= campus[3]) continue;
        result.push({tx:nx,tz:nz,key:key(nx,nz),distance:dx*dx+dz*dz});
      }
      return result.sort((a,b) => a.distance-b.distance);
    }

    function ready(x,z) {
      return !!elevation && eligible(x,z) && nearby(x,z,1).every(tile => active.has(tile.key));
    }

    function look(x,z,layer,ref) {
      const center = active.get(choose(x,z))?.[layer].at(x,z,ref);
      if (center) return center;
      for (let dz=-1; dz<=1; dz++) for (let dx=-1; dx<=1; dx++) {
        if (!dx && !dz) continue;
        const hit = active.get(choose(x,z,dx,dz))?.[layer].at(x,z,ref);
        if (hit) return hit;
      }
      return null;
    }

    K.daejeon = {
      // Is (x, z) over an open underpass trench or tunnel approach (terrain cut there)?
      inTrench(x, z) {
        if (!elevation) return false;
        const strips = sunkStrips(), near = [];
        strips.forEach((st, k) => { if (x > st.box[0] && x < st.box[2] && z > st.box[1] && z < st.box[3]) near.push(k); });
        const h = near.length ? trench(x, z, near) : null;
        return !!h && Math.abs(h.d) < sunk[h.k].W + 1 && h.open;
      },
      canEnter(x,z) {
        if (within(x,z,campus,2)) return true;
        if (!ready(x,z)) return false;
        return eligible(x,z);
      },
      async prepare(x,z) {
        if (!(await open()) || !eligible(x,z)) return false;
        // Neighbors can own buildings or wide carriageways spanning a tile edge.
        const requested = nearby(x,z,1);
        for (const tile of requested) preloading.add(tile.key);
        try {
          await Promise.all(requested.map(tile => load(tile.tx,tile.tz,tile.distance<=1)));
          return ready(x,z);
        } finally {
          for (const tile of requested) preloading.delete(tile.key);
        }
      },
      drawMini(ctx,pos,scale,radius) {
        if (!elevation) return;
        const size = index.tileSize;
        for (const tile of active.values()) {
          const dx = tile.tx * size - pos.x, dz = tile.tz * size - pos.z;
          if (dx > radius || dz > radius || dx+size < -radius || dz+size < -radius) continue;
          tile.mini ??= miniTile(tile);
          ctx.drawImage(tile.mini,dx*scale,dz*scale,size*scale,size*scale);
        }
      },
      active,
    };
    K.hAt = hAt;
    K.roadAt = (x,z,...rest) => !elevation || !outside(x,z)
      ? campusRoad(x,z,...rest) : look(x,z,"roads",rest[0]);
    K.walkHeightAt = (x,z,previous) => {
      if (!elevation || !outside(x,z)) return campusWalk(x,z,previous);
      const road = look(x,z,"roads",previous);
      const groundHeight = hAt(x,z);
      return window.KaistDaejeonRoads.walkHeight(groundHeight, road?.bridge ? road.surfaceY : null, previous);
    };
    K.buildingAt = (x,z,...rest) => campusBuilding(x,z,...rest) ||
      (elevation && outside(x,z) ? look(x,z,"buildings") : null);
    const credit = document.getElementById('daejeon-attribution');
    K.onFrame((_, now) => {
      if (now < nextUpdate || !K.player) return;
      nextUpdate = now + 120;
      const {x,z} = K.player.pos;
      if (!elevation) {
        if (!within(x,z,campus,K.mobile ? 650 : 800)) void open();
        return;
      }
      if (credit) credit.hidden = !outside(x,z);
      for (const layer of window.KaistDaejeonLayers || []) {
        if (layer.update) try { layer.update({K,active,now,player:K.player}); } catch (e) { console.warn("Daejeon layer update", layer.name, e); }
      }
      storefronts?.update(K.player.pos,active,now);
      const wanted = nearby(x,z,K.mobile ? 2 : 3);
      const keep = new Set(wanted.map(tile => tile.key));
      for (const [name,tile] of active) if (!keep.has(name) && !preloading.has(name)) {
        dispose(tile);
        if(tile.detail)K.citySurfaces?.invalidate();
        active.delete(name);
        invalidateSpill(tile.spill);
      }
      for (const tile of wanted) {
        if (jobs.size >= 4) break;
        void load(tile.tx,tile.tz,!K.mobile && tile.distance <= 1);
      }
    });
  }
  window.KaistDaejeon = {install};
})();
