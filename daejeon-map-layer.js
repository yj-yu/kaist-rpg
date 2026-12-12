/* daejeon-map-layer.js: M 키 큰 지도를 대전 시내 전체로 넓힌다.
   - 바탕: content/daejeon/map/<단계>/<열>_<행>.jpg(tools/build_daejeon_mapraster.py). 단계 0은 16 m/px, 1은 4 m/px.
     보이는 칸만 그때그때 받는다. 더 가까이(약 2.2 m/px 안쪽) 확대하면 시내 타일 JSON(tiles/*.json, 3D 시내와 같은 주소라
     캐시를 같이 쓴다)의 도로와 건물 윤곽을 직접 그린다.
   - 이름: 구, 동네(destinations.json), 도시철도역(KRPG.metroTimes), 명소(placesigns.json). 겹치면 뒤의 것을 뺀다.
   - 검색: content/daejeon/map/search.json(동네, 명소, 버스 정류장, 건축물대장 건물 이름, 상가 이름)을 검색창에 처음 칠 때 받는다.
   gwanak-ui-adapter.js가 window.KaistCityMap(K, redraw)로 만들어 drawBase, drawLabels, search를 부른다. ?citymap=off로 끈다. */
(function () {
  "use strict";
  if (new URLSearchParams(location.search).get("citymap") === "off") return;
  const ROOT = new URL("content/daejeon/", document.currentScript.src);
  const L = (a, b) => (window.I18N ? I18N.L(a, b) : a);
  const en = () => window.I18N && I18N.lang === "en";
  // 위경도 -> 게임 좌표(daejeon-metro.js와 같은 식).
  const XY = (lon, lat) => [(lon - 127.361) * 111320 * Math.cos(36.37 * Math.PI / 180), (36.37 - lat) * 110574];
  // 구 이름은 구 땅의 대략 가운데(시가지와 산을 함께 본 위치)에 크게 쓴다.
  const GU = [["유성구", "Yuseong-gu", 127.318, 36.392], ["대덕구", "Daedeok-gu", 127.432, 36.398], ["동구", "Dong-gu", 127.476, 36.306],
    ["중구", "Jung-gu", 127.398, 36.287], ["서구", "Seo-gu", 127.348, 36.287]].map(([k, e, lon, lat]) => ({ k, e, p: XY(lon, lat) }));
  const ROAD = { motorway: ["#c49654", "#f2c879", 20], primary: ["#c6aa70", "#f6dc9c", 18], secondary: ["#b8b0a0", "#fffaec", 14],
    tertiary: ["#b8b2a6", "#ffffff", 8], residential: ["#c4bfb5", "#fbfaf7", 5] };
  const ORDER = ["residential", "tertiary", "secondary", "primary", "motorway"];
  const KIND = { area: [L("동네", "Area"), 0], place: [L("명소", "Landmark"), 1], metro: [L("도시철도역", "Metro"), 2], building: [L("건물", "Building"), 3], bus: [L("버스 정류장", "Bus stop"), 4], shop: [L("가게", "Shop"), 5] };

  window.KaistCityMap = function (K, redraw) {
    let meta = null, index = null, places = [], signs = [], stations = [], searchList = null, searchLoading = null;
    const images = new Map(), vectors = new Map();
    let pending = 0;
    const getJson = url => fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null);
    getJson(new URL("map/index.json", ROOT)).then(d => { meta = d; redraw(); });
    getJson(new URL("index.json", ROOT)).then(d => { index = d && { version: d.version, size: d.tileSize, keys: new Set(d.keys) }; redraw(); });
    getJson(new URL("destinations.json", ROOT)).then(d => { places = (d?.places || []).map(p => ({ k: p.label, e: p.en, p: [p.x, p.z] })); redraw(); });
    getJson(new URL("placesigns.json", ROOT)).then(d => { signs = (d?.t || []).map(t => ({ k: t[1], e: t[2], p: [t[3], t[4]] })); redraw(); });
    const metro = () => {
      if (stations.length) return stations;
      const m = K.metroTimes, st = m?.stations;
      if (!st) { m?.load?.().then(() => redraw()); return stations; }
      stations = st.map((s, i) => ({ k: s[0] + "역", e: s[1] + " Stn.", p: [m.points[i].x, m.points[i].z] }));
      return stations;
    };

    function image(level, c, r) {
      const key = level + "/" + c + "_" + r;
      let im = images.get(key);
      if (!im) {
        im = new Image();
        im.decoding = "async";
        im.onload = () => { pending--; redraw(); };
        im.onerror = () => { pending--; im.failed = true; };
        pending++;
        im.src = new URL("map/" + key + ".jpg", ROOT).href;
        images.set(key, im);
      }
      return im.complete && !im.failed && im.naturalWidth ? im : null;
    }

    function drawRaster(ctx, view, w, h) {
      if (!meta) return;
      const x0 = meta.bounds[0], z0 = meta.bounds[1];
      const want = 1 / view.s > 7 ? 0 : 1;
      const left = view.x - w / 2 / view.s, right = view.x + w / 2 / view.s, top = view.z - h / 2 / view.s, bottom = view.z + h / 2 / view.s;
      for (const level of want ? [0, 1] : [0]) {
        const lv = meta.levels.find(l => l.level === level);
        if (!lv) continue;
        const span = meta.px * lv.mpp;
        const c0 = Math.max(0, Math.floor((left - x0) / span)), c1 = Math.min(lv.cols - 1, Math.floor((right - x0) / span));
        const r0 = Math.max(0, Math.floor((top - z0) / span)), r1 = Math.min(lv.rows - 1, Math.floor((bottom - z0) / span));
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
          const im = image(level, c, r);
          if (!im) continue;
          // 칸 사이 틈이 보이지 않게 반 픽셀 넓힌다.
          const sx = (x0 + c * span - view.x) * view.s + w / 2, sy = (z0 + r * span - view.z) * view.s + h / 2, sz = span * view.s;
          ctx.drawImage(im, sx - .3, sy - .3, sz + .6, sz + .6);
        }
      }
    }

    function vectorTile(tx, tz) {
      const key = tx + "_" + tz;
      let v = vectors.get(key);
      if (v) { vectors.delete(key); vectors.set(key, v); return v.ready ? v : null; }
      v = { ready: false };
      vectors.set(key, v);
      if (vectors.size > 160) vectors.delete(vectors.keys().next().value);
      if (!index.keys.has(key)) return null;
      getJson(new URL("tiles/" + key + ".json?v=" + index.version, ROOT)).then(t => {
        if (!t) return;
        v.roads = {};
        for (const type of ORDER) v.roads[type] = [];
        for (const r of t.r || []) {
          if (!v.roads[r.t]) continue;
          const p = new Path2D();
          r.p.forEach(([x, z], i) => (i ? p.lineTo(x, z) : p.moveTo(x, z)));
          v.roads[r.t].push({ p, w: r.tags?.width || ROAD[r.t][2] });
        }
        v.b = new Path2D();
        for (const b of t.b || []) {
          b.p.forEach(([x, z], i) => (i ? v.b.lineTo(x, z) : v.b.moveTo(x, z)));
          v.b.closePath();
        }
        v.ready = true;
        redraw();
      });
      return null;
    }

    function drawVectors(ctx, view, w, h) {
      if (!index || view.s < .45) return;
      const size = index.size, mx = w / 2 / view.s, mz = h / 2 / view.s;
      const tx0 = Math.floor((view.x - mx) / size), tx1 = Math.floor((view.x + mx) / size);
      const tz0 = Math.floor((view.z - mz) / size), tz1 = Math.floor((view.z + mz) / size);
      if ((tx1 - tx0 + 1) * (tz1 - tz0 + 1) > 120) return;
      const list = [];
      for (let tz = tz0; tz <= tz1; tz++) for (let tx = tx0; tx <= tx1; tx++) { const v = vectorTile(tx, tz); if (v) list.push(v); }
      if (!list.length) return;
      ctx.save();
      ctx.translate(w / 2, h / 2); ctx.scale(view.s, view.s); ctx.translate(-view.x, -view.z);
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      const px = 1 / view.s;
      for (const casing of [true, false]) for (const type of ORDER) {
        ctx.strokeStyle = ROAD[type][casing ? 0 : 1];
        for (const v of list) for (const r of v.roads[type]) {
          ctx.lineWidth = Math.max(r.w, 2.4 * px) + (casing ? 1.6 * px : 0);
          ctx.stroke(r.p);
        }
      }
      ctx.fillStyle = "#cfc4b2"; ctx.strokeStyle = "#a0968a"; ctx.lineWidth = .8 * px;
      for (const v of list) { ctx.fill(v.b); if (view.s > .9) ctx.stroke(v.b); }
      ctx.restore();
    }

    function drawBase(ctx, view, w, h) {
      drawRaster(ctx, view, w, h);
      drawVectors(ctx, view, w, h);
    }

    function drawLabels(ctx, view, w, h) {
      const X = x => (x - view.x) * view.s + w / 2, Z = z => (z - view.z) * view.s + h / 2;
      const boxes = [], s = view.s;
      const free = b => !boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
      ctx.save();
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
      function text(item, font, fill, halo, dy = 0, dot) {
        const x = X(item.p[0]), y = Z(item.p[1]) + dy;
        if (x < -80 || y < -30 || x > w + 80 || y > h + 30) return;
        const name = (en() && item.e) || item.k;
        ctx.font = font;
        const tw = ctx.measureText(name).width, th = parseFloat(font.match(/(\d+)px/)[1]);
        const b = [x - tw / 2 - 3, y - th / 2 - 2, x + tw / 2 + 3, y + th / 2 + 2];
        if (dot) { b[0] = Math.min(b[0], x - 8); b[1] = Math.min(b[1], y - dy - 8); }
        if (!free(b)) return;
        boxes.push(b);
        if (dot) dot(X(item.p[0]), Z(item.p[1]));
        ctx.font = font;
        ctx.lineWidth = 3.5; ctx.strokeStyle = halo; ctx.strokeText(name, x, y);
        ctx.fillStyle = fill; ctx.fillText(name, x, y);
      }
      const metroDot = (x, y) => {
        ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fillStyle = "#1f8a4c"; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; ctx.stroke();
        ctx.font = "800 8px system-ui,sans-serif"; ctx.fillStyle = "#fff"; ctx.fillText("M", x, y + .5);
      };
      const placeDot = (x, y) => { ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fillStyle = "#8a5a2b"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#fff"; ctx.stroke(); };
      if (s >= .03) for (const st of metro()) text(st, "700 12px system-ui,sans-serif", "#17643a", "rgba(255,255,255,.9)", 15, metroDot);
      if (s < .2) for (const g of GU) text(g, "800 " + (s < .05 ? 20 : 24) + "px system-ui,sans-serif", "rgba(70,62,52,.82)", "rgba(250,248,240,.8)");
      if (s >= .025 && s < 1.2) for (const p of places) text(p, "700 14px system-ui,sans-serif", "#5b4636", "rgba(250,248,240,.9)");
      if (s >= .12) for (const p of signs) text(p, "600 11.5px system-ui,sans-serif", "#6b4a26", "rgba(255,255,255,.9)", 12, placeDot);
      // 출처 표기
      ctx.font = "10px system-ui,sans-serif"; ctx.textAlign = "right"; ctx.textBaseline = "bottom";
      const credit = w < 560 ? "© OSM contributors, Overture, ESA, Copernicus" : "© OpenStreetMap contributors, Overture Maps, ESA WorldCover, Copernicus DEM";
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.strokeText(credit, w - 6, h - 4);
      ctx.fillStyle = "#555"; ctx.fillText(credit, w - 6, h - 4);
      ctx.restore();
    }

    const norm = v => String(v || "").toLowerCase().replace(/\s+/g, "");
    function loadSearch() {
      if (searchList || searchLoading) return searchLoading;
      searchLoading = getJson(new URL("map/search.json", ROOT)).then(d => {
        const list = (d?.p || []).map(([k, e, x, z, kind]) => ({ k, e, p: [x, z], kind, n: norm(k), ne: norm(e) }));
        for (const st of metro()) list.push({ ...st, kind: "metro", n: norm(st.k), ne: norm(st.e) });
        for (const g of GU) list.push({ ...g, kind: "area", n: norm(g.k), ne: norm(g.e) });
        searchList = list;
        return list;
      });
      return searchLoading;
    }

    // 정확히 같은 이름, 이름 앞부분, 이름 안 순서. 같으면 동네, 명소, 역, 건물, 정류장, 가게 순. 지금 위치에서 가까운 것 먼저.
    function search(query, limit, from) {
      const q = norm(query);
      if (!q) return [];
      if (!searchList) { loadSearch(); return null; }
      const hits = [];
      for (const it of searchList) {
        let rank = it.n === q || it.ne === q ? 0 : it.n.startsWith(q) || it.ne.startsWith(q) ? 1 : it.n.includes(q) || it.ne.includes(q) ? 2 : -1;
        if (rank < 0) continue;
        const d = from ? Math.hypot(it.p[0] - from.x, it.p[1] - from.z) : 0;
        hits.push({ it, score: rank * 10 + KIND[it.kind][1] + Math.min(d / 20000, .99) });
      }
      hits.sort((a, b) => a.score - b.score);
      // 방향마다 따로 있는 정류장처럼 이름과 종류가 같은 것은 가장 가까운 하나만.
      const seen = new Set(), unique = [];
      for (const h of hits) {
        const key = h.it.k + "|" + h.it.kind;
        if (seen.has(key)) continue;
        seen.add(key); unique.push(h);
        if (unique.length >= limit) break;
      }
      return unique.map(h => ({ name: (en() && h.it.e) || h.it.k, kind: KIND[h.it.kind][0], point: h.it.p }));
    }

    return { drawBase, drawLabels, search, loadSearch, get busy() { return pending > 0; } };
  };
})();
