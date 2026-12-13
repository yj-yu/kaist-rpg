/* Street furniture for the streamed Daejeon tiles: street lights, traffic and pedestrian
   signals, bus shelters with stop names, guard fences, bollards, hydrants, bins, utility
   poles with overhead lines, road name plates, overhead guide signs, centre-line fences or
   delineator posts, and Line 1 subway entrance canopies.
   Positions come from content/daejeon/street (Overture base points, © OpenStreetMap
   contributors) and from the shared road cross-section (KaistDaejeonStreet.profile).
   Pole spacing, mast arm reach and sign layout follow common Korean practice
   (가로등 30~36 m 간격, 원거리 신호등, 도로명판, 교차로 안내 이정표) and are estimates.
   Each tile draws: one merged vertex-colour body, one instanced light mesh (signal lamps,
   luminaires), and on near tiles one sign atlas, one glass mesh and one overhead-wire mesh.
   Night halos and light pools only draw at night.
   Registers the "street" tile layer: other layers read tile.layerData.street. */
(function () {
  "use strict";
  const scriptURL = new URL(document.currentScript.src);
  const NAME = "street";
  const TAU = Math.PI * 2;
  let indexPromise = null, keys = null, version = "";
  let shared = null, night = false, lastPaint = 0;

  // Landmarks for overhead guide signs (lon, lat, Korean, English).
  const PLACES = [
    [127.4345, 36.3326, "대전역", "Daejeon Sta."], [127.3849, 36.3504, "시청", "City Hall"],
    [127.3418, 36.3537, "유성", "Yuseong"], [127.4050, 36.3220, "서대전", "Seodaejeon"],
    [127.3870, 36.3740, "엑스포과학공원", "Expo Park"], [127.3880, 36.3580, "정부청사", "Gov. Complex"],
    [127.4380, 36.3500, "복합터미널", "Bus Terminal"], [127.3600, 36.3720, "KAIST", "KAIST"],
    [127.3450, 36.3680, "충남대", "Chungnam Nat'l Univ."], [127.3250, 36.3650, "월드컵경기장", "World Cup Stadium"],
    [127.4210, 36.3260, "중구청", "Jung-gu Office"], [127.4545, 36.3120, "동구청", "Dong-gu Office"],
    [127.4150, 36.4450, "신탄진", "Sintanjin"], [127.2890, 36.4800, "세종", "Sejong"],
    [127.1190, 36.4560, "공주", "Gongju"], [127.0990, 36.1870, "논산", "Nonsan"],
    [127.5710, 36.3060, "옥천", "Okcheon"], [127.4900, 36.6400, "청주", "Cheongju"],
    [127.4880, 36.1080, "금산", "Geumsan"], [127.3540, 36.3040, "가수원", "Gasuwon"],
    [127.4340, 36.3590, "대전IC", "Daejeon IC"], [127.4100, 36.3590, "갑천", "Gapcheon"],
  ].map(([lon, lat, ko, en]) => ({ x: (lon - 127.361) * 111320 * Math.cos(36.37 * Math.PI / 180), z: (36.37 - lat) * 110574, ko, en }));

  // 대전 도시철도 1호선 역(Overture base/infrastructure subway_station 점, © OpenStreetMap contributors).
  // 출입구 자리는 자료에 없어서 역 점에서 가장 가까운 큰 교차로의 모퉁이 보도에 둔다(추정).
  const STATIONS = [
    [127.45869, 36.31699, "판암", "Panam"], [127.44895, 36.31958, "신흥", "Sinheung"], [127.44289, 36.32941, "대동", "Daedong"],
    [127.43336, 36.33135, "대전역", "Daejeon Station"], [127.4259, 36.32859, "중앙로", "Jungang-ro"], [127.41956, 36.32478, "중구청", "Jung-gu Office"],
    [127.41251, 36.32238, "서대전네거리", "Seodaejeon Negeori"], [127.40506, 36.3284, "오룡", "Oryong"], [127.39326, 36.3382, "용문", "Yongmun"],
    [127.38466, 36.34595, "탄방", "Tanbang"], [127.38658, 36.35144, "시청", "City Hall"], [127.38161, 36.3576, "정부청사", "Government Complex"],
    [127.37278, 36.35765, "갈마", "Galma"], [127.36446, 36.35834, "월평", "Wolpyeong"], [127.35455, 36.35455, "갑천", "Gapcheon"],
    [127.34164, 36.3537, "유성온천", "Yuseong Spa"], [127.33071, 36.35663, "구암", "Guam"], [127.32149, 36.35941, "현충원", "National Cemetery"],
    [127.3179, 36.36683, "월드컵경기장", "World Cup Stadium"], [127.31789, 36.37411, "노은", "Noeun"], [127.31953, 36.38411, "지족", "Jijok"],
    [127.3148, 36.39194, "반석", "Banseok"],
  ].map(([lon, lat, ko, en]) => ({ x: (lon - 127.361) * 111320 * Math.cos(36.37 * Math.PI / 180), z: (36.37 - lat) * 110574, ko, en }));

  // ---------- data loader ----------
  function getIndex(root) {
    if (!indexPromise) indexPromise = fetch(new URL("street/index.json" + scriptURL.search, root))
      .then(r => { if (!r.ok) throw Error(r.status + " " + r.url); return r.json(); })
      .then(j => { keys = new Set(j.keys || []); version = j.version || ""; return j; })
      .catch(e => { console.warn("Daejeon street index", e); indexPromise = null; keys = null; return null; });
    return indexPromise;
  }
  async function load({ root, key }) {
    const index = await getIndex(root);
    if (!index || !keys.has(key)) return null;
    const r = await fetch(new URL("street/" + key + ".json?v=" + version, root));
    if (!r.ok) throw Error(r.status + " " + r.url);
    return r.json();
  }

  // ---------- geometry writer (merged vertex-colour mesh, local frame: +z faces the road) ----------
  function colorCache(T) {
    const memo = new Map(), c = new T.Color();
    return hex => { let v = memo.get(hex); if (!v) { c.set(hex); v = [c.r, c.g, c.b]; memo.set(hex, v); } return v; };
  }
  function writer(rgb) {
    const pos = [], nor = [], col = [];
    let ox = 0, oy = 0, oz = 0, c = 1, s = 0;
    const W = { pos, nor, col };
    W.at = (x, y, z, yaw = 0) => { ox = x; oy = y; oz = z; c = Math.cos(yaw); s = Math.sin(yaw); return W; };
    const px = (x, y, z) => pos.push(ox + c * x + s * z, oy + y, oz - s * x + c * z);
    const pn = (x, y, z) => nor.push(c * x + s * z, y, -s * x + c * z);
    // Quad a,b,c,d counter-clockwise seen from the front, flat normal n.
    W.quad = (a, b, cc, d, n, hex) => {
      const k = rgb(hex);
      for (const p of [a, b, cc, a, cc, d]) { px(p[0], p[1], p[2]); pn(n[0], n[1], n[2]); col.push(k[0], k[1], k[2]); }
    };
    W.tri = (a, b, cc, n, hex) => {
      const k = rgb(hex);
      for (const p of [a, b, cc]) { px(p[0], p[1], p[2]); pn(n[0], n[1], n[2]); col.push(k[0], k[1], k[2]); }
    };
    const FACES = [[[1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 1, 0]], [[0, 0, 1], [0, 1, 0]], [[0, 0, -1], [0, 1, 0]], [[0, 1, 0], [0, 0, -1]], [[0, -1, 0], [0, 0, 1]]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    // Axis-aligned (local) box centred at (x,y,z), size w (x), h (y), d (z).
    W.lo = false;
    W.box = (x, y, z, w, h, d, hex, bottom = false) => {
      if (W.lo && Math.max(w, h, d) < .3) return W;
      const half = [w / 2, h / 2, d / 2];
      for (let f = 0; f < 6; f++) {
        if (f === 5 && !bottom) continue;
        const [n, u] = FACES[f], r = cross(u, n);
        const hn = Math.abs(n[0]) * half[0] + Math.abs(n[1]) * half[1] + Math.abs(n[2]) * half[2];
        const hr = Math.abs(r[0]) * half[0] + Math.abs(r[1]) * half[1] + Math.abs(r[2]) * half[2];
        const hu = Math.abs(u[0]) * half[0] + Math.abs(u[1]) * half[1] + Math.abs(u[2]) * half[2];
        const P = (a, b) => [x + n[0] * hn + r[0] * a * hr + u[0] * b * hu, y + n[1] * hn + r[1] * a * hr + u[1] * b * hu, z + n[2] * hn + r[2] * a * hr + u[2] * b * hu];
        W.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), n, hex);
      }
      return W;
    };
    // Vertical tapered cylinder from y0 to y0+h.
    W.cyl = (x, y0, z, r0, r1, h, seg, hex, top = true) => {
      if (W.lo) { if (h < .3) return W; seg = Math.min(seg, 4); top = false; }
      const k = rgb(hex), slope = (r0 - r1) / h;
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * TAU, a1 = (i + 1) / seg * TAU;
        const c0 = Math.cos(a0), s0 = -Math.sin(a0), c1 = Math.cos(a1), s1 = -Math.sin(a1);
        const v = [[x + c0 * r0, y0, z + s0 * r0, c0, s0], [x + c1 * r0, y0, z + s1 * r0, c1, s1], [x + c1 * r1, y0 + h, z + s1 * r1, c1, s1], [x + c0 * r1, y0 + h, z + s0 * r1, c0, s0]];
        for (const j of [0, 1, 2, 0, 2, 3]) { const p = v[j]; px(p[0], p[1], p[2]); const l = Math.hypot(1, slope); pn(p[3] / l, slope / l, p[4] / l); col.push(k[0], k[1], k[2]); }
        if (top) { px(x, y0 + h, z); px(x + c0 * r1, y0 + h, z + s0 * r1); px(x + c1 * r1, y0 + h, z + s1 * r1); for (let j = 0; j < 3; j++) { pn(0, 1, 0); col.push(k[0], k[1], k[2]); } }
      }
      return W;
    };
    // Prism between two local points.
    W.bar = (a, b, r, hex, seg = 5) => {
      if (W.lo) seg = 3;
      const k = rgb(hex), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
      if (L < 1e-4) return W;
      d[0] /= L; d[1] /= L; d[2] /= L;
      let e1 = Math.abs(d[1]) < .9 ? cross([0, 1, 0], d) : cross([1, 0, 0], d);
      const l1 = Math.hypot(...e1); e1 = e1.map(v => v / l1);
      const e2 = cross(d, e1);
      const ring = t => { const q = Math.cos(t), w = Math.sin(t); return [e1[0] * q + e2[0] * w, e1[1] * q + e2[1] * w, e1[2] * q + e2[2] * w]; };
      for (let i = 0; i < seg; i++) {
        const n0 = ring(i / seg * TAU), n1 = ring((i + 1) / seg * TAU);
        const v = [[a, n0], [a, n1], [b, n1], [b, n0]];
        for (const j of [0, 1, 2, 0, 2, 3]) { const [p, n] = v[j]; px(p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r); pn(n[0], n[1], n[2]); col.push(k[0], k[1], k[2]); }
      }
      return W;
    };
    W.empty = () => !pos.length;
    return W;
  }

  // ---------- sign atlas (Hangul drawn on a canvas, one texture per near tile) ----------
  const FONT = "'DaejeonSigns', 'Noto Sans CJK KR', 'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', 'WenQuanYi Zen Hei', sans-serif";
  function atlas() {
    const items = [], memo = new Map();
    let x = 0, y = 0, row = 0;
    const W = 1024;
    return {
      add(w, h, draw, key) {
        if (key && memo.has(key)) return memo.get(key);
        if (x + w > W) { x = 0; y += row; row = 0; }
        const cell = { x, y, w, h, draw };
        items.push(cell); x += w; row = Math.max(row, h);
        if (key) memo.set(key, cell);
        return cell;
      },
      finish(T) {
        if (!items.length) return null;
        const H = Math.min(1024, 1 << Math.ceil(Math.log2(Math.max(64, y + row))));
        const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
        const ctx = canvas.getContext("2d");
        for (const c of items) {
          if (c.y + c.h > H) { c.dead = true; continue; }
          ctx.save(); ctx.translate(c.x, c.y); ctx.beginPath(); ctx.rect(0, 0, c.w, c.h); ctx.clip(); c.draw(ctx, c.w, c.h); ctx.restore();
          c.u0 = (c.x + .5) / W; c.u1 = (c.x + c.w - .5) / W; c.v1 = 1 - (c.y + .5) / H; c.v0 = 1 - (c.y + c.h - .5) / H;
        }
        const tex = new T.CanvasTexture(canvas);
        tex.colorSpace = T.SRGBColorSpace;
        tex.anisotropy = 4;
        return tex;
      },
    };
  }
  function fit(ctx, text, size, maxW, weight = "bold") {
    let s = size;
    ctx.font = `${weight} ${s}px ${FONT}`;
    while (s > 8 && ctx.measureText(text).width > maxW) { s -= 2; ctx.font = `${weight} ${s}px ${FONT}`; }
    return s;
  }
  function arrow(ctx, x, y, len, angle, width) {
    // Arrow from (x,y) pointing at angle (0 = up), shaft len px.
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    ctx.fillRect(-width / 2, -len * .55, width, len);
    ctx.beginPath(); ctx.moveTo(0, -len * .55 - width * 1.6); ctx.lineTo(width * 1.5, -len * .55 + width * .4); ctx.lineTo(-width * 1.5, -len * .55 + width * .4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // 공공데이터 소품을 지금까지 몇 개 세웠는지(검사용)
  const PUB = { ph: 0, ps: 0, pu: 0, pk: 0 };
  const painters = {
    parking: spaces => (ctx, w, h) => {
      ctx.fillStyle = "#1d5fae"; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      fit(ctx, "P", h * .55, w * .8); ctx.fillText("P", w / 2, h * .4);
      const t = spaces > 0 ? "공영 " + spaces + "면" : "공영주차장";
      fit(ctx, t, h * .16, w * .84, "600"); ctx.fillText(t, w / 2, h * .8);
    },
    stopName: name => (ctx, w, h) => {
      ctx.fillStyle = "#1554a8"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#f4c21a"; ctx.fillRect(0, h - 7, w, 7);
      ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.beginPath(); ctx.arc(h * .55, h * .45, h * .32, 0, TAU); ctx.fill();
      ctx.fillStyle = "#1554a8"; ctx.fillRect(h * .38, h * .3, h * .34, h * .22); ctx.fillRect(h * .4, h * .55, h * .08, h * .1); ctx.fillRect(h * .62, h * .55, h * .08, h * .1);
      ctx.fillStyle = "#fff"; fit(ctx, name, h * .58, w - h * 1.3); ctx.fillText(name, h * 1.05, h * .47);
    },
    stopPlate: name => (ctx, w, h) => {
      ctx.fillStyle = "#f2f3f4"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#1554a8"; ctx.fillRect(0, 0, w, h * .42);
      ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      fit(ctx, "버스 BUS", h * .2, w * .9); ctx.fillText("버스 BUS", w / 2, h * .21);
      ctx.fillStyle = "#14243a"; fit(ctx, name, h * .2, w * .9); ctx.fillText(name, w / 2, h * .6);
      ctx.fillStyle = "#4b5560"; fit(ctx, "정류장", h * .13, w * .8, "600"); ctx.fillText("정류장", w / 2, h * .82);
    },
    bis: name => (ctx, w, h) => {
      ctx.fillStyle = "#08090b"; ctx.fillRect(0, 0, w, h);
      ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffb21e"; fit(ctx, name, h * .26, w * .92); ctx.fillText(name, w * .04, h * .2);
      ctx.fillStyle = "#6ef06a"; fit(ctx, "버스 도착 정보", h * .22, w * .92, "600"); ctx.fillText("버스 도착 정보", w * .04, h * .52);
      ctx.fillStyle = "#ffb21e"; fit(ctx, "곧 도착  잠시 후 도착", h * .2, w * .92, "600"); ctx.fillText("곧 도착  잠시 후 도착", w * .04, h * .8);
    },
    metro: (no, ko, en) => (ctx, w, h) => {
      // 대전 도시철도 출입구 간판: 짙은 남색 바탕, 왼쪽 번호 원, 지하철과 역 이름.
      ctx.fillStyle = "#123c7a"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(h * .5, h * .5, h * .36, 0, TAU); ctx.fill();
      ctx.fillStyle = "#123c7a"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      fit(ctx, String(no), h * .5, h * .6); ctx.fillText(String(no), h * .5, h * .53);
      ctx.fillStyle = "#fff"; ctx.textAlign = "left";
      const label = "지하철 " + ko + (ko.endsWith("역") ? "" : "역");
      fit(ctx, label, h * .42, w - h * 1.15); ctx.fillText(label, h * 1.02, h * .36);
      ctx.fillStyle = "#cfe0f5"; fit(ctx, "Metro " + en, h * .24, w - h * 1.15, "600"); ctx.fillText("Metro " + en, h * 1.02, h * .76);
    },
    roadName: (ko, en) => (ctx, w, h) => {
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#1b4ea3"; ctx.fillRect(4, 4, w - 8, h - 8);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      fit(ctx, ko, h * .44, w * .8); ctx.fillText(ko, w / 2, h * .4);
      fit(ctx, en, h * .2, w * .8, "600"); ctx.fillText(en, w / 2, h * .76);
    },
    guide: (left, ahead, right, road) => (ctx, w, h) => {
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#0b7a45"; ctx.fillRect(4, 4, w - 8, h - 8);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const cx = w / 2, aw = h * .07;
      arrow(ctx, cx, h * .62, h * .5, 0, aw);
      if (left) arrow(ctx, cx - aw * .2, h * .66, h * .34, -Math.PI / 2, aw);
      if (right) arrow(ctx, cx + aw * .2, h * .66, h * .34, Math.PI / 2, aw);
      const label = (p, x, y, maxW) => {
        fit(ctx, p.ko, h * .2, maxW); ctx.fillText(p.ko, x, y);
        fit(ctx, p.en, h * .085, maxW, "600"); ctx.fillText(p.en, x, y + h * .15);
      };
      if (ahead) label(ahead, cx, h * .16, w * .5);
      if (left) label(left, w * .2, h * .52, w * .3);
      if (right) label(right, w * .8, h * .52, w * .3);
      if (road) {
        ctx.fillStyle = "#1b4ea3"; const rw = Math.min(w * .36, 30 + road.length * h * .11);
        ctx.fillRect(cx - rw / 2, h * .82, rw, h * .13); ctx.fillStyle = "#fff"; fit(ctx, road, h * .1, rw - 10); ctx.fillText(road, cx, h * .885);
      }
    },
  };

  // ---------- shared materials ----------
  function setup(T, K) {
    if (shared) return shared;
    const mark = KaistDaejeonStreet.shared;
    const body = mark(new T.MeshLambertMaterial({ vertexColors: true }));
    const lights = mark(new T.MeshBasicMaterial({ toneMapped: false }));
    const glass = mark(new T.MeshStandardMaterial({ color: 0xb9d3dd, transparent: true, opacity: .26, roughness: .08, metalness: .2, depthWrite: false, side: T.DoubleSide }));
    const wires = mark(new T.LineBasicMaterial({ color: 0x23272b, transparent: true, opacity: .85 }));
    const disc = new T.CircleGeometry(1, 12); disc.userData.shared = true;
    const canvas = Object.assign(document.createElement("canvas"), { width: 64, height: 64 });
    const ctx = canvas.getContext("2d"), grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,250,235,1)"); grad.addColorStop(.25, "rgba(255,240,210,.6)"); grad.addColorStop(.6, "rgba(255,228,190,.18)"); grad.addColorStop(1, "rgba(255,226,181,0)");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 64, 64);
    const glowTex = new T.CanvasTexture(canvas);
    const halo = mark(new T.PointsMaterial({ map: glowTex, size: 4.2, transparent: true, depthWrite: false, toneMapped: false, vertexColors: true }));
    const pool = mark(new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    const rgb = colorCache(T);
    const C = {
      // Lamp colours: off (day), and night on.
      lampOff: new T.Color(.62, .64, .66), lampOn: new T.Color(2.6, 2.45, 2.1), lampWarm: new T.Color(2.7, 1.9, 1.0),
      red: new T.Color(3, .22, .12), yellow: new T.Color(3, 1.8, .15), green: new T.Color(.15, 2.6, 1.3),
      redOff: new T.Color("#3a1513"), yellowOff: new T.Color("#3a2f12"), greenOff: new T.Color("#10301f"),
      dark: new T.Color("#15181b"),
    };
    shared = { body, lights, glass, wires, disc, halo, pool, rgb, C };
    return shared;
  }

  // ---------- small helpers ----------
  const yawOf = (fx, fz) => Math.atan2(fx, fz);
  function occupancy() {
    const grid = new Map(), cell = 4, key = (i, j) => i * 100003 + j;
    return {
      hits(x, z, r) {
        for (let i = Math.floor((x - r - 2) / cell); i <= Math.floor((x + r + 2) / cell); i++)
          for (let j = Math.floor((z - r - 2) / cell); j <= Math.floor((z + r + 2) / cell); j++)
            for (const c of grid.get(key(i, j)) || []) if (Math.hypot(c[0] - x, c[1] - z) < r + c[2]) return true;
        return false;
      },
      add(x, z, r) {
        const k = key(Math.floor(x / cell), Math.floor(z / cell));
        if (!grid.has(k)) grid.set(k, []);
        grid.get(k).push([x, z, Math.min(r, 2)]);
      },
    };
  }
  // Point on a street at arc length d (tile-local), with direction.
  function pointAt(s, d) {
    let walked = 0;
    for (const run of s.runs) {
      if (d <= walked + run.length || run === s.runs.at(-1)) {
        const t = Math.max(0, Math.min(1, (d - walked) / run.length));
        return { x: run.a[0] + (run.b[0] - run.a[0]) * t, z: run.a[1] + (run.b[1] - run.a[1]) * t, dx: run.dx, dz: run.dz };
      }
      walked += run.length;
    }
    return null;
  }
  function nearestOn(s, x, z) {
    let best = null, walked = 0;
    for (const run of s.runs) {
      const q = KaistDaejeonStreet.segment(x, z, run.a, run.b);
      if (!best || q.d < best.d) best = { d: q.d, at: walked + q.t * run.length, run, side: Math.sign((x - run.a[0]) * run.nx + (z - run.a[1]) * run.nz) || 1 };
      walked += run.length;
    }
    if (best) best.total = walked;
    return best;
  }

  // ---------- prop builders (W positioned with at(); local +z faces the road) ----------
  const GALV = "#aeb4b8", GALV_DARK = "#7c8388", HOUSING = "#1d2124", CONCRETE = "#b9b6ae";
  function streetLight(W, h, reach, double, lights, x, y, z, yaw, color) {
    W.at(x, y, z, yaw);
    W.box(0, .1, 0, .46, .8, .46, "#6b7075");
    W.cyl(0, .5, 0, .13, .075, h - .5, 8, color || GALV, false);
    for (const side of double ? [1, -1] : [1]) {
      const r = reach * side;
      W.bar([0, h - .7, 0], [0, h - .2, r * .35], .05, color || GALV, 4);
      W.bar([0, h - .2, r * .35], [0, h, r * .95], .05, color || GALV, 4);
      W.box(0, h - .02, r, .38, .14, .82, "#8b9298");
      lights.push({ x, y, z, yaw, lx: 0, ly: h - .1, lz: r, kind: "lamp", sx: .15, sy: .34, down: true });
    }
  }
  function pedestrianLight(W, lights, x, y, z, yaw) {
    W.at(x, y, z, yaw);
    W.box(0, .1, 0, .3, .5, .3, "#55595d");
    W.cyl(0, .35, 0, .07, .06, 4.2, 6, "#4a4f55", false);
    W.box(0, 4.6, 0, .42, .3, .42, "#3a3f44");
    W.box(0, 4.78, 0, .5, .06, .5, "#3a3f44");
    lights.push({ x, y, z, yaw, lx: 0, ly: 4.44, lz: 0, kind: "lamp", sx: .18, sy: .18, down: true, warm: true });
  }
  function signalHead(W, lights, site, axis, kind, x, y, z, yaw, lamps = 4) {
    // Horizontal Korean head: red, yellow, (left arrow), green from the driver's left.
    W.at(x, y, z, yaw);
    const sp = .36, width = sp * lamps + .12;
    W.box(0, 0, 0, width, .42, .26, HOUSING, true);
    W.box(0, .26, -.05, .06, .12, .06, HOUSING);
    const names = lamps === 4 ? ["red", "yellow", "left", "green"] : ["red", "yellow", "green"];
    for (let i = 0; i < lamps; i++) {
      const u = (i - (lamps - 1) / 2) * sp;
      W.box(u, .2, .2, .3, .03, .16, HOUSING);
      lights.push({ x, y, z, yaw, lx: u, ly: 0, lz: .135, kind: "signal", light: names[i], site, axis, sx: .13, sy: .13 });
    }
  }
  function pedSignal(W, lights, site, axis, x, y, z, yaw, withPole) {
    W.at(x, y, z, yaw);
    if (withPole) { W.box(0, .1, 0, .34, .4, .34, "#6b7075"); W.cyl(0, .3, 0, .085, .075, 3.3, 7, GALV); }
    W.box(0, 2.55, .16, .36, .78, .22, HOUSING, true);
    W.box(0, 2.98, .28, .36, .04, .14, HOUSING); W.box(0, 2.58, .28, .36, .04, .14, HOUSING);
    lights.push({ x, y, z, yaw, lx: 0, ly: 2.75, lz: .275, kind: "ped", light: "red", site, axis, sx: .13, sy: .16 });
    lights.push({ x, y, z, yaw, lx: 0, ly: 2.36, lz: .275, kind: "ped", light: "green", site, axis, sx: .13, sy: .16 });
    // Push button box and crossing sign.
    W.box(0, 1.15, .1, .16, .24, .1, "#e8c21c");
    W.box(0, 3.35, .08, .6, .6, .04, "#1f5fbf");
    W.at(x, y, z, yaw);
    W.tri([-.21, 3.17, .105], [.21, 3.17, .105], [0, 3.52, .105], [0, 0, 1], "#f5f6f7");
  }
  function mastPole(W, h, reach, x, y, z, yaw) {
    // Pole with a cantilever arm along local +z.
    W.at(x, y, z, yaw);
    W.box(0, .1, 0, .55, .5, .55, "#6b7075");
    W.cyl(0, .35, 0, .17, .13, h, 8, GALV);
    W.bar([0, h - .3, 0], [0, h - .15, reach], .085, GALV, 6);
    W.bar([0, h - 1.4, 0], [0, h - .25, reach * .38], .045, GALV, 4);
  }
  function bollard(W, x, y, z, kind) {
    W.at(x, y, z, 0);
    if (kind) { W.cyl(0, -.1, 0, .13, .13, .9, 7, "#c7c9c8"); W.cyl(0, .55, 0, .135, .135, .08, 7, "#d49a1c"); }
    else { W.cyl(0, -.1, 0, .19, .17, .55, 8, "#a9a59c"); W.cyl(0, .45, 0, .17, .02, .2, 8, "#a9a59c"); }
  }
  function hydrant(W, x, y, z, yaw) {
    W.at(x, y, z, yaw);
    W.cyl(0, -.1, 0, .17, .17, .2, 8, "#b8261f");
    W.cyl(0, .1, 0, .13, .12, .62, 8, "#cf2b22");
    W.cyl(0, .72, 0, .15, .03, .16, 8, "#cf2b22");
    W.bar([-.22, .5, 0], [.22, .5, 0], .055, "#cf2b22", 5);
    W.box(0, .45, .14, .09, .09, .08, "#d8d4c8");
  }
  function safetySign(W, x, y, z, kind, face) {
    // 교통안전표지 한 장(로컬 좌표, W.at 뒤에 부른다). 둥근 판은 두 상자를 겹쳐 모서리를 깎은 모양으로 낸다.
    // 규제 빨간 테 흰 판, 지시 파란 판, 주의 노란 판에 검은 속, 보조 흰 직사각형.
    const disc = (r, hex, dz) => W.box(x, y, z + dz, r * 2, r * 1.4, .04, hex).box(x, y, z + dz, r * 1.4, r * 2, .04, hex);
    if (kind === 1) { disc(.3, "#d22a26", 0); disc(.23, "#f4f4f2", .025); }
    else if (kind === 2) disc(.3, face, 0);
    else if (kind === 3) W.box(x, y, z, .5, .44, .04, face).box(x, y, z + .025, .3, .26, .02, "#1b1b1b");
    else W.box(x, y, z, .6, .26, .04, face);
  }
  function bin(W, x, y, z, yaw) {
    // Two-slot street bin (일반, 재활용).
    W.at(x, y, z, yaw);
    W.box(0, .45, 0, .9, 1, .5, "#55606a");
    W.box(0, 1.0, 0, .96, .1, .56, "#3c444b");
    W.box(-.22, .78, .26, .34, .12, .02, "#1a1d20"); W.box(.22, .78, .26, .34, .12, .02, "#1a1d20");
    W.box(-.22, .55, .26, .36, .2, .02, "#2a6fbf"); W.box(.22, .55, .26, .36, .2, .02, "#3b9a4a");
  }
  function bench(W, x, y, z, yaw) {
    W.at(x, y, z, yaw);
    W.box(0, .44, 0, 1.7, .06, .44, "#9a6a40");
    W.box(0, .78, -.22, 1.7, .32, .05, "#9a6a40");
    for (const u of [-.7, .7]) { W.box(u, .2, 0, .07, .5, .44, "#4a4f54"); W.box(u, .62, -.22, .07, .4, .06, "#4a4f54"); }
  }
  function fencePanel(W, x0, z0, x1, z1, y0, y1) {
    // Korean guard fence: posts every ~2 m, top and bottom rails, vertical bar infill.
    const L = Math.hypot(x1 - x0, z1 - z0); if (L < .5) return;
    const yaw = yawOf((z1 - z0) / L, -(x1 - x0) / L);
    W.at(x0, y0, z0, yaw);
    // local x runs along the fence (from x0 to x1) because +z is the facing normal.
    const ux = Math.cos(yaw), uz = -Math.sin(yaw);
    const sign = ((x1 - x0) * ux + (z1 - z0) * uz) >= 0 ? 1 : -1;
    const n = Math.max(1, Math.round(L / 2));
    for (let i = 0; i <= n; i++) W.box(sign * L * i / n, .5, 0, .07, 1.2, .07, "#e3e5e6");
    W.box(sign * L / 2, 1.02, 0, L, .07, .05, "#e3e5e6");
    W.box(sign * L / 2, .32, 0, L, .05, .04, "#e3e5e6");
    W.box(sign * L / 2, .67, 0, L, .6, .015, "#c9ced2");
    W.box(sign * L / 2, .88, 0, L, .1, .02, "#f0c419");
  }
  function utilityPole(W, lights, x, y, z, yaw, transformer, lamp) {
    W.at(x, y, z, yaw);
    W.cyl(0, -.2, 0, .19, .12, 12.2, 8, CONCRETE, true);
    W.cyl(0, .4, 0, .195, .19, 1.4, 8, "#e1bf22", false);
    W.cyl(0, .7, 0, .197, .195, .25, 8, "#24262a", false); W.cyl(0, 1.2, 0, .192, .19, .25, 8, "#24262a", false);
    W.box(0, 10.9, 0, .12, .12, 2.1, "#8a8f93");
    for (const u of [-.9, 0, .9]) W.cyl(0, 10.96, u, .05, .04, .22, 5, "#f1f1ee");
    W.box(0, 9.7, 0, .1, .1, 1.3, "#8a8f93");
    for (const u of [-.55, .55]) W.cyl(0, 9.76, u, .045, .035, .18, 5, "#f1f1ee");
    if (transformer) { W.cyl(-.42, 7.7, 0, .27, .27, 1.05, 8, "#9aa1a5"); W.box(-.25, 8.0, 0, .2, .1, .1, "#6f7579"); }
    W.box(.2, 6.4, 0, .22, .3, .18, "#4b5054");
    if (lamp) {
      W.bar([0, 7.1, 0], [0, 7.45, 1.25], .035, "#8a8f93", 4);
      W.box(0, 7.42, 1.35, .2, .1, .42, "#7d858a");
      lights.push({ x, y, z, yaw, lx: 0, ly: 7.36, lz: 1.35, kind: "lamp", sx: .08, sy: .18, down: true, warm: true });
    }
  }
  function busShelter(W, glass, sign, lights, x, y, z, yaw, name, fine) {
    W.at(x, y, z, yaw);
    const frame = "#3b4249";
    W.box(0, -.08, 0, 5, .2, 2.0, "#9c9a93");
    for (const u of [-2.25, 0, 2.25]) W.box(u, 1.3, -.72, .12, 2.65, .12, frame);
    for (const u of [-2.25, 2.25]) W.box(u, 2.5, -.1, .1, .1, 1.2, frame);
    W.box(0, 2.68, .02, 4.9, .1, 1.95, "#dfe3e6");
    W.box(0, 2.76, .02, 4.96, .06, 2.0, "#6d757c");
    W.box(0, 2.78, .98, 4.96, .36, .08, "#1554a8");
    W.box(0, .45, -.45, 2.8, .07, .4, "#9b6b3f");
    for (const u of [-1.25, 1.25]) W.box(u, .22, -.45, .06, .44, .32, "#4a5056");
    W.box(-2.25, 1.2, -.15, .16, 1.9, 1.05, "#f1efe6");
    W.box(1.15, 2.3, .55, .95, .4, .12, "#121416");
    W.box(1.15, 2.55, .55, .04, .12, .04, frame);
    // Stop pole by the curb.
    W.box(3.1, .05, .8, .3, .3, .3, "#6b7075");
    W.cyl(3.1, .1, .8, .05, .05, 2.75, 6, "#c9cdd0");
    W.box(3.1, 2.6, .8, .06, .78, .56, "#e7e9eb");
    if (glass) {
      glass.panel(x, y, z, yaw, [-2.2, .25, -.72], [2.2, .25, -.72], 2.25);
      glass.panel(x, y, z, yaw, [2.25, .25, -.66], [2.25, .25, .45], 2.25);
    }
    if (sign && name) {
      const face = painters.stopName(name), plate = painters.stopPlate(name), bis = painters.bis(name);
      sign.quad(x, y, z, yaw, [0, 2.78, 1.03], [0, 0, 1], 4.7, .34, sign.cell(512, 38, face, "n" + name));
      const p = sign.cell(160, 190, plate, "p" + name);
      sign.quad(x, y, z, yaw, [3.135, 2.6, .8], [1, 0, 0], .54, .74, p);
      sign.quad(x, y, z, yaw, [3.065, 2.6, .8], [-1, 0, 0], .54, .74, p);
      const b = sign.cell(256, 108, bis, "b" + name);
      sign.quad(x, y, z, yaw, [1.15, 2.3, .615], [0, 0, 1], .9, .37, b);
      sign.quad(x, y, z, yaw, [1.15, 2.3, .485], [0, 0, -1], .9, .37, b);
    }
    lights.push({ x, y, z, yaw, lx: 0, ly: 2.62, lz: .1, kind: "lamp", sx: 1.8, sy: .12, down: true, dim: true });
  }
  function busPole(W, sign, x, y, z, yaw, name) {
    W.at(x, y, z, yaw);
    W.box(0, .05, 0, .3, .3, .3, "#6b7075");
    W.cyl(0, .1, 0, .05, .05, 2.75, 6, "#c9cdd0");
    W.box(0, 2.6, 0, .06, .78, .56, "#e7e9eb");
    if (sign && name) {
      const p = sign.cell(160, 190, painters.stopPlate(name), "p" + name);
      sign.quad(x, y, z, yaw, [.035, 2.6, 0], [1, 0, 0], .54, .74, p);
      sign.quad(x, y, z, yaw, [-.035, 2.6, 0], [-1, 0, 0], .54, .74, p);
    }
    bench(W, x - Math.cos(yaw) * 1.6, y, z + Math.sin(yaw) * 1.6, yaw + Math.PI);
  }
  function tashu(W, x, y, z, yaw) {
    // 타슈 public bike station: kiosk and a row of docks with bikes.
    W.at(x, y, z, yaw);
    W.box(-2.4, .9, 0, .5, 1.8, .4, "#e9ecee"); W.box(-2.4, 1.35, .21, .36, .36, .02, "#16202a");
    W.box(-2.4, 1.85, 0, .55, .12, .45, "#2a9c5c");
    for (let i = 0; i < 6; i++) {
      const u = -1.6 + i * .7;
      W.box(u, .45, -.2, .14, .9, .14, "#3d4348");
      W.box(u, .55, .35, .05, .05, 1.5, "#f0c23a");
      W.cyl(u, .03, -.25, .3, .3, .04, 8, "#1d1f22", false);
      W.cyl(u, .03, .95, .3, .3, .04, 8, "#1d1f22", false);
      W.box(u, .85, .78, .06, .06, .4, "#30353a");
    }
  }
  function postBox(W, x, y, z, yaw) {
    W.at(x, y, z, yaw);
    W.box(0, .55, 0, .52, 1.1, .45, "#d6262b"); W.box(0, 1.14, 0, .58, .08, .5, "#b51f24");
    W.box(0, .88, .23, .34, .05, .02, "#2a2a2a"); W.box(0, .55, .23, .2, .2, .01, "#f3f0e6");
  }
  function bikeRack(W, x, y, z, yaw) {
    W.at(x, y, z, yaw);
    for (let i = 0; i < 5; i++) W.bar([-1.2 + i * .6, 0, -.3], [-1.2 + i * .6, .75, -.3], .03, "#b9bfc3", 4).bar([-1.2 + i * .6, .75, -.3], [-1.2 + i * .6, .75, .3], .03, "#b9bfc3", 4).bar([-1.2 + i * .6, .75, .3], [-1.2 + i * .6, 0, .3], .03, "#b9bfc3", 4);
  }
  function infoBoard(W, x, y, z, yaw) {
    W.at(x, y, z, yaw);
    for (const u of [-.6, .6]) W.box(u, .9, 0, .08, 1.8, .08, "#40464c");
    W.box(0, 1.45, 0, 1.4, .95, .1, "#2c5a8c"); W.box(0, 1.45, .055, 1.25, .8, .01, "#e7e2d4");
  }
  function charger(W, x, y, z, yaw) {
    W.at(x, y, z, yaw);
    W.box(0, .75, 0, .55, 1.5, .35, "#eef0f1"); W.box(0, 1.15, .18, .36, .3, .01, "#142a3a"); W.box(0, 1.52, 0, .58, .06, .38, "#2b8fd6");
  }
  function planter(W, x, y, z, yaw) {
    W.at(x, y, z, yaw);
    W.box(0, .3, 0, 1.4, .6, .7, "#8c8a84"); W.box(0, .63, 0, 1.3, .1, .6, "#4f7a3a");
  }
  function guideGantry(W, x, y, z, yaw, reach, signW, signH) {
    // Cantilever overhead sign over the approach lanes (local +z points across the road).
    W.at(x, y, z, yaw);
    W.box(0, .15, 0, .8, .6, .8, "#6b7075");
    W.cyl(0, .45, 0, .26, .2, 7.6, 8, GALV);
    W.bar([0, 7.4, 0], [0, 7.4, reach + signW / 2], .12, GALV, 6);
    W.bar([0, 6.0, 0], [0, 6.0, reach + signW / 2], .1, GALV, 6);
    W.box(.1, 6.7, reach, .12, signH + .1, signW + .1, "#d3d6d8");
  }
  function nameSign(W, x, y, z, yaw) {
    W.at(x, y, z, yaw);
    W.box(0, .05, 0, .3, .3, .3, "#6b7075");
    W.cyl(0, .1, 0, .055, .05, 3.3, 6, GALV);
  }

  function metroEntrance(W, glass, sign, x, y, z, yaw, no, station) {
    // 지하철 출입구 덮개: 화강석 난간 위에 흰 철골, 둥근 유리 지붕. local -z 쪽이 열린 입구.
    W.at(x, y, z, yaw);
    const L = 6.4, hw = 1.3, eave = 2.45, apex = 2.95, white = "#eceeee", granite = "#a3a19b";
    W.box(0, .04, 0, hw * 2 + .3, .12, L + .3, granite);
    W.box(0, .11, .2, hw * 2 - .3, .02, L - .6, "#2c2d2f");
    for (const sx of [-1, 1]) {
      W.box(sx * hw, .5, .1, .22, .9, L - .2, granite);
      W.box(sx * hw, .97, .1, .26, .06, L - .1, "#8f8d87");
      for (let k = 0; k <= 4; k++) W.cyl(sx * hw, .95, -L / 2 + .15 + k * (L - .3) / 4, .055, .055, eave - .95, 6, white, false);
      W.box(sx * hw, eave, 0, .1, .1, L, white);
    }
    W.box(0, 1.05, L / 2 - .05, hw * 2, .1, .1, white);
    for (let k = 0; k <= 4; k++) {
      const zz = -L / 2 + .15 + k * (L - .3) / 4;
      W.bar([-hw, eave, zz], [-hw * .55, apex - .1, zz], .04, white, 4).bar([-hw * .55, apex - .1, zz], [0, apex, zz], .04, white, 4)
        .bar([0, apex, zz], [hw * .55, apex - .1, zz], .04, white, 4).bar([hw * .55, apex - .1, zz], [hw, eave, zz], .04, white, 4);
    }
    W.box(0, apex + .02, 0, .08, .06, L, white);
    // 입구 간판 받침.
    W.box(0, eave - .22, -L / 2 + .02, hw * 2 + .1, .5, .08, "#123c7a");
    if (glass) {
      const r = [[-hw, eave], [-hw * .55, apex - .1], [0, apex], [hw * .55, apex - .1], [hw, eave]];
      for (let i = 1; i < r.length; i++) glass.quad(x, y, z, yaw, [[r[i - 1][0], r[i - 1][1], -L / 2], [r[i][0], r[i][1], -L / 2], [r[i][0], r[i][1], L / 2], [r[i - 1][0], r[i - 1][1], L / 2]]);
      for (const sx of [-1, 1]) glass.panel(x, y, z, yaw, [sx * hw, 1.0, -L / 2 + .1], [sx * hw, 1.0, L / 2], eave - 1.05);
      glass.panel(x, y, z, yaw, [-hw, 1.1, L / 2], [hw, 1.1, L / 2], eave - 1.1);
    }
    if (sign) {
      const cell = sign.cell(512, 96, painters.metro(no, station.ko, station.en), "m" + no + station.ko);
      sign.quad(x, y, z, yaw, [0, eave - .22, -L / 2 - .025], [0, 0, -1], hw * 2, .45, cell);
    }
  }

  // Glass and sign quad writers.
  function glassWriter() {
    const pos = [];
    return {
      pos,
      // Any local quad (four corners).
      quad(x, y, z, yaw, q) {
        const c = Math.cos(yaw), s = Math.sin(yaw);
        const p = q.map(([lx, ly, lz]) => [x + c * lx + s * lz, y + ly, z - s * lx + c * lz]);
        for (const i of [0, 1, 2, 0, 2, 3]) pos.push(...p[i]);
      },
      panel(x, y, z, yaw, a, b, h) {
        const c = Math.cos(yaw), s = Math.sin(yaw);
        const P = (lx, ly, lz) => [x + c * lx + s * lz, y + ly, z - s * lx + c * lz];
        const p = [P(a[0], a[1], a[2]), P(b[0], b[1], b[2]), P(b[0], b[1] + h, b[2]), P(a[0], a[1] + h, a[2])];
        for (const i of [0, 1, 2, 0, 2, 3]) pos.push(...p[i]);
      },
    };
  }
  function signWriter(at) {
    const pos = [], uv = [], cells = [];
    return {
      pos, uv,
      cell: (w, h, draw, key) => at.add(w, h, draw, key),
      // Quad centred at local c facing local normal n (horizontal), w x h metres.
      quad(x, y, z, yaw, c, n, w, h, cell) {
        const cy = Math.cos(yaw), sy = Math.sin(yaw);
        const nx = cy * n[0] + sy * n[2], nz = -sy * n[0] + cy * n[2];
        const rx = nz, rz = -nx;
        const cx = x + cy * c[0] + sy * c[2], cz = z - sy * c[0] + cy * c[2], yy = y + c[1];
        const p = [[cx - rx * w / 2, yy - h / 2, cz - rz * w / 2], [cx + rx * w / 2, yy - h / 2, cz + rz * w / 2], [cx + rx * w / 2, yy + h / 2, cz + rz * w / 2], [cx - rx * w / 2, yy + h / 2, cz - rz * w / 2]];
        cells.push({ p, cell });
      },
      finish() {
        for (const { p, cell } of cells) {
          if (cell.dead || cell.u0 === undefined) continue;
          const t = [[cell.u0, cell.v0], [cell.u1, cell.v0], [cell.u1, cell.v1], [cell.u0, cell.v1]];
          for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...p[i]); uv.push(...t[i]); }
        }
      },
    };
  }

  // ---------- tile build ----------
  function build({ K, T, tile, tx, tz, data, detail, hAt, roads, buildings, extra, size, outside }) {
    const KS = window.KaistDaejeonStreet;
    if (!KS || !data?.r) return null;
    const started = performance.now();
    const S = setup(T, K), st = KS.streets(data, tx, tz, size);
    const fine = !!detail && !K.mobile;
    const W = writer(S.rgb);
    W.lo = !fine;
    const debug = { signals: [], shelters: [], poles: [], guides: [], names: [], stops: [], metro: [] };
    const lights = [], taken = occupancy(), poolSpots = [];
    const at = fine ? atlas() : null, sign = at ? signWriter(at) : null, glass = fine ? glassWriter() : null;
    const wirePos = [];
    const x0 = tx * size, z0 = tz * size;
    const inTile = (x, z) => x >= x0 && z >= z0 && x < x0 + size && z < z0 + size;
    // Approach embankments to raised bridges lift the sidewalk (daejeon-roads.js liftAt).
    const ground = (x, z) => hAt(x, z) + (roads?.liftAt?.(x, z) || 0);
    const blocked = (x, z, r = .4) => !inTile(x, z) || !outside(x, z) || buildings.at(x, z) ||
      buildings.at(x + r, z) || buildings.at(x - r, z) || buildings.at(x, z + r) || buildings.at(x, z - r);
    const street = extra || {};
    const stats = { lamps: 0, signals: 0, peds: 0, stops: 0, shelters: 0, poles: 0, fences: 0, misc: 0, guides: 0, names: 0 };
    const roadNames = street.n || {};

    // Crossing points with road attachment.
    // 대전시 공공데이터 덧붙임(tools/merge_daejeon_public_street.py): px 횡단보도, pg 신호 교차로, pb 정류장, pl 가로등, pc 단속 카메라.
    const crossings = (street.x || []).concat(street.px || []).map(([x, z, signal]) => ({ x, z, signal, used: false }));
    const nearCrossing = (x, z, r) => crossings.some(c => Math.hypot(c.x - x, c.z - z) < r);
    // 2차 덧붙임: ph 소화전, ps 도로표지, pu 타슈 대여소, pk 공영주차장.
    const realGuides = (street.ps || []).filter(q => q[2] === 0 && q[3] === 0);

    // ----- junction arms -----
    function arms(j) {
      const out = [];
      for (const s of j.roads) {
        const q = nearestOn(s, j.x, j.z);
        if (!q) continue;
        for (const dir of [1, -1]) {
          const d = q.at + dir * (j.radius + 6);
          if (d < 0 || d > q.total) continue;
          const p = pointAt(s, d);
          const ax = p.x - j.x, az = p.z - j.z, L = Math.hypot(ax, az);
          if (L < 1) continue;
          const dx = ax / L, dz = az / L;
          if (out.some(a => a.dx * dx + a.dz * dz > .9)) continue;
          out.push({ s, dx, dz, along: q.at, dir });
        }
      }
      return out;
    }
    // Arm-relative point: along the arm d metres, lateral offset l (+ = right of outward direction).
    const armPoint = (j, a, d, l) => [j.x + a.dx * d - a.dz * l, j.z + a.dz * d + a.dx * l];

    // ----- subway entrances (지하철 출입구) at the junction nearest each Line 1 station -----
    for (const stn of STATIONS) {
      if (stn.x < x0 - 160 || stn.x > x0 + size + 160 || stn.z < z0 - 160 || stn.z > z0 + size + 160) continue;
      let best = null, bd = 150;
      for (const j of st.junctions) {
        if (j.roads.filter(r => r.prof.rank >= 2 && r.prof.sidewalk >= 2.5).length < 2) continue;
        const d = Math.hypot(j.x - stn.x, j.z - stn.z);
        if (d < bd) { bd = d; best = j; }
      }
      if (!best) continue;
      let no = 1;
      for (const a of arms(best).slice(0, 4)) {
        // Right of each outward arm: the four arms give the four corners. Clear of the tree line
        // (curb + 0.7~1.1 m) and back from the curb like the real canopies.
        const p = a.s.prof, side = 1;
        if (p.sidewalk < 3.5) { no++; continue; }
        const lat = p.half + 2.75;
        const [ex, ez] = armPoint(best, a, best.radius + 13, side * lat);
        no++;
        if (blocked(ex, ez, 1.6) || st.onCarriageway(ex, ez, 1.2) || taken.hits(ex, ez, 3.5)) continue;
        const [fx, fz] = armPoint(best, a, best.radius + 16, side * lat);
        if (blocked(fx, fz, 1.4) || st.onCarriageway(fx, fz, 1.2)) continue;
        metroEntrance(W, glass, sign, ex, ground(ex, ez) + .2, ez, yawOf(a.dx, a.dz), no - 1, stn);
        for (const u of [-2.5, 0, 2.5]) taken.add(ex + a.dx * u, ez + a.dz * u, 1.8);
        stats.metro = (stats.metro || 0) + 1; debug.metro.push([+ex.toFixed(1), +ez.toFixed(1), +yawOf(a.dx, a.dz).toFixed(2), stn.ko]);
      }
    }

    // ----- signals at junctions -----
    const signalJunctions = [];
    const gPoints = (street.g || []).concat(street.pg || []).map(([x, z]) => ({ x, z, used: false }));
    for (const j of st.junctions) {
      const ranks = j.roads.map(s => s.prof.rank).sort((a, b) => b - a);
      const g = gPoints.find(p => Math.hypot(p.x - j.x, p.z - j.z) < j.radius + 18);
      const sigX = crossings.some(c => c.signal && Math.hypot(c.x - j.x, c.z - j.z) < j.radius + 16);
      const big = ranks[0] >= 3 && ranks[1] >= 3 && j.roads.filter(s => s.prof.width >= 10).length >= 2;
      if (!(g || sigX || big) || ranks[1] < 2) continue;
      if (!outside(j.x, j.z)) continue;
      if (g) g.used = true;
      if (signalJunctions.some(o => Math.hypot(o.x - j.x, o.z - j.z) < 25)) continue;
      signalJunctions.push(j);
    }
    for (const c of crossings) if (signalJunctions.some(j => Math.hypot(c.x - j.x, c.z - j.z) < j.radius + 16)) c.used = true;

    const sites = [];
    for (const j of signalJunctions) {
      const list = arms(j);
      if (list.length < 2) continue;
      const site = { off: Math.floor(KS.hash(j.x, j.z, 3) * 60), axisDir: [list[0].dx, list[0].dz] };
      sites.push(site);
      const axisOf = a => Math.abs(a.dx * site.axisDir[0] + a.dz * site.axisDir[1]) > .7 ? 0 : 1;
      list.forEach((a, ai) => {
        const p = a.s.prof, ax = axisOf(a);
        if (p.rank < 1) return;
        const cw = j.radius + 3;
        const side = p.half + Math.max(.6, Math.min(1.2, p.sidewalk * .3));
        const y0 = ground(j.x, j.z);
        // Vehicle signal on the far side: right of the outward direction, arm over the outgoing lanes.
        let [px, pz] = armPoint(j, a, cw + 2.5, side);
        if (!blocked(px, pz, .3) && !st.onCarriageway(px, pz, .2)) {
          const reach = Math.min(10.5, Math.max(3, side - (p.half + (p.median || 0) / 2) / 2));
          const yaw = yawOf(a.dz, -a.dx); // local +z points left of outward = toward the road centre
          const y = ground(px, pz);
          mastPole(W, 6.6, reach, px, y, pz, yaw);
          const hx = px + Math.sin(yaw) * (reach - .6), hz = pz + Math.cos(yaw) * (reach - .6);
          signalHead(W, lights, site, ax, "v", hx, y + 6.0, hz, yawOf(-a.dx, -a.dz), p.lanes >= 4 ? 4 : 3);
          if (p.lanes >= 6) {
            const h2x = px + Math.sin(yaw) * reach * .45, h2z = pz + Math.cos(yaw) * reach * .45;
            signalHead(W, lights, site, ax, "v", h2x, y + 6.0, h2z, yawOf(-a.dx, -a.dz), 4);
          }
          if (fine) pedSignal(W, lights, site, ax, px, y, pz, yawOf(a.dz, -a.dx), false);
          // Road name plate of the cross street on the mast arm (도로명판), facing the approaching driver.
          const cross = list.find(b => axisOf(b) !== ax && roadNames[b.s.road.id]);
          const crossName = cross && roadNames[cross.s.road.id];
          if (sign && crossName && reach > 4.2) {
            const u = Math.min(reach - 2.4, 3.2);
            const nx = px + Math.sin(yaw) * u, nz = pz + Math.cos(yaw) * u, ny = y + 6.05, py = yawOf(-a.dx, -a.dz);
            W.at(nx, ny, nz, py).box(0, 0, -.05, 2.3, .62, .06, "#1b4ea3").box(0, .38, -.05, .05, .2, .05, GALV);
            sign.quad(nx, ny, nz, py, [0, 0, -.015], [0, 0, 1], 2.2, .55, sign.cell(320, 80, painters.roadName(crossName, roadNames["@" + crossName] || ""), "m" + crossName));
          }
          taken.add(px, pz, 1); stats.signals++; debug.signals.push([px, pz]);
          if (fine && ai === 0) {
            // Signal controller cabinet behind the first mast.
            const [cx, cz] = armPoint(j, a, cw + 4.3, side + .9);
            if (!blocked(cx, cz, .5) && !st.onCarriageway(cx, cz, .3) && !taken.hits(cx, cz, .6)) {
              W.at(cx, ground(cx, cz), cz, yaw).box(0, .1, 0, .9, .3, .6, "#8f948f").box(0, .85, 0, .8, 1.2, .5, "#b9beb8").box(0, 1.48, 0, .86, .06, .56, "#a3a8a2");
              taken.add(cx, cz, .7);
            }
          }
        }
        // Pedestrian signal on the other end of the crosswalk.
        [px, pz] = armPoint(j, a, cw + 2.5, -side);
        if (fine && !blocked(px, pz, .3) && !st.onCarriageway(px, pz, .2)) {
          pedSignal(W, lights, site, ax, px, ground(px, pz), pz, yawOf(-a.dz, a.dx), true);
          taken.add(px, pz, .8); stats.peds++;
        }
        if (fine && ai === 1) {
          // Crime prevention CCTV pole (방범 CCTV) on one corner.
          const [cx, cz] = armPoint(j, a, cw + 5, -side - .1);
          if (!blocked(cx, cz, .4) && !st.onCarriageway(cx, cz, .3) && !taken.hits(cx, cz, .8)) {
            const cy = ground(cx, cz), yaw = yawOf(-a.dx, -a.dz);
            W.at(cx, cy, cz, yaw).box(0, .05, 0, .4, .3, .4, "#6b7075").cyl(0, .2, 0, .1, .08, 6.2, 6, "#c9cdd0")
              .box(0, 6.3, .45, .08, .08, .9, "#c9cdd0").cyl(0, 6.05, .9, .13, .13, .22, 6, "#e9ebec").cyl(0, 5.95, .9, .1, .02, .12, 6, "#2a2e32")
              .box(0, 3.4, .12, .55, .7, .06, "#f0c419").box(0, 3.4, .155, .48, .26, .01, "#1d2a3a").box(0, 1.4, .14, .36, .5, .22, "#e4e6e3");
            taken.add(cx, cz, .8);
          }
        }
        if (fine && p.sidewalk >= 2) {
          // Bollards at the crosswalk mouth and guard fence back from the corner.
          for (const l of [side - .2, -(side - .2)]) for (const d of [cw + .6, cw + 4.6]) {
            const [bx, bz] = armPoint(j, a, d, Math.sign(l) * (p.half + .35));
            if (!blocked(bx, bz, .2) && !st.onCarriageway(bx, bz, .1) && !taken.hits(bx, bz, .3)) { bollard(W, bx, ground(bx, bz), bz, p.rank >= 3); taken.add(bx, bz, .3); }
          }
          if (p.rank >= 3) for (const l of [1, -1]) {
            let prev = null;
            for (let d = cw + 6; d <= cw + 22; d += 2) {
              const [fx, fz] = armPoint(j, a, d, l * (p.half + .3));
              const ok = !blocked(fx, fz, .15) && !st.onCarriageway(fx, fz, .05) && !taken.hits(fx, fz, .35);
              if (ok && prev) { fencePanel(W, prev[0], prev[1], fx, fz, ground(fx, fz)); stats.fences++; }
              prev = ok ? [fx, fz] : null;
            }
          }
        }
      });
    }

    // Mid-block signalled crossings and unsignalled crossing signs.
    const crossSeen = [];
    for (const c of crossings) {
      if (c.used) continue;
      if (crossSeen.some(o => Math.hypot(o.x - c.x, o.z - c.z) < 14)) continue;
      let best = null;
      for (const { s, run } of st.near(c.x, c.z)) {
        const q = KS.segment(c.x, c.z, run.a, run.b);
        if (q.d < s.prof.half + 1 && (!best || q.d < best.d)) best = { s, run, d: q.d };
      }
      if (!best || best.s.prof.rank < 2 || best.s.prof.bridge) continue;
      crossSeen.push(c);
      const { s, run } = best, p = s.prof;
      const t = KS.segment(c.x, c.z, run.a, run.b).t;
      const cx = run.a[0] + (run.b[0] - run.a[0]) * t, cz = run.a[1] + (run.b[1] - run.a[1]) * t;
      const side = p.half + Math.max(.6, Math.min(1.2, p.sidewalk * .3));
      const j = { x: cx, z: cz };
      if (c.signal) {
        const site = { off: Math.floor(KS.hash(cx, cz, 5) * 60), axisDir: [run.dx, run.dz], mid: true };
        sites.push(site);
        for (const dir of [1, -1]) {
          const a = { dx: run.dx * dir, dz: run.dz * dir };
          let [px, pz] = armPoint(j, a, 3.5, side);
          if (!blocked(px, pz, .3) && !st.onCarriageway(px, pz, .2)) {
            const reach = Math.min(8, Math.max(2.5, side - p.half * .5));
            const yaw = yawOf(a.dz, -a.dx), y = ground(px, pz);
            mastPole(W, 6.4, reach, px, y, pz, yaw);
            const hx = px + Math.sin(yaw) * (reach - .5), hz = pz + Math.cos(yaw) * (reach - .5);
            signalHead(W, lights, site, 0, "v", hx, y + 5.8, hz, yawOf(-a.dx, -a.dz), 3);
            taken.add(px, pz, 1); stats.signals++; debug.signals.push([px, pz]);
          }
          [px, pz] = armPoint(j, a, -.5, side);
          if (fine && !blocked(px, pz, .3) && !st.onCarriageway(px, pz, .2) && !taken.hits(px, pz, .5)) {
            pedSignal(W, lights, site, 1, px, ground(px, pz), pz, yawOf(a.dz, -a.dx), true);
            taken.add(px, pz, .8); stats.peds++;
          }
        }
        if (fine && p.sidewalk >= 2.5) for (const e of [1, -1]) for (const l of [1, -1]) {
          let prev = null;
          for (let d = 4.5; d <= 16.5; d += 2) {
            const [fx, fz] = armPoint(j, { dx: run.dx * e, dz: run.dz * e }, d, l * (p.half + .3));
            const ok = !blocked(fx, fz, .15) && !st.onCarriageway(fx, fz, .05) && !taken.hits(fx, fz, .35);
            if (ok && prev) { fencePanel(W, prev[0], prev[1], fx, fz, ground(fx, fz)); stats.fences++; }
            prev = ok ? [fx, fz] : null;
          }
        }
      } else if (fine) {
        // Crossing sign (blue square, white triangle) on both kerbs.
        for (const dir of [1, -1]) {
          const a = { dx: run.dx * dir, dz: run.dz * dir };
          const [px, pz] = armPoint(j, a, 3, side);
          if (blocked(px, pz, .3) || st.onCarriageway(px, pz, .2) || taken.hits(px, pz, .6)) continue;
          const y = ground(px, pz), yaw = yawOf(-a.dx, -a.dz);
          W.at(px, y, pz, yaw).box(0, .05, 0, .25, .3, .25, "#6b7075").cyl(0, .1, 0, .045, .045, 2.9, 6, GALV)
            .box(0, 2.75, .06, .62, .62, .04, "#1f5fbf");
          W.tri([-.22, 2.56, .085], [.22, 2.56, .085], [0, 2.93, .085], [0, 0, 1], "#f5f6f7");
          taken.add(px, pz, .6);
          if (p.sidewalk >= 2) for (const d of [-2.4, 2.4]) {
            const [bx, bz] = armPoint(j, { dx: run.dx, dz: run.dz }, d, dir * (p.half + .35));
            if (!blocked(bx, bz, .2) && !st.onCarriageway(bx, bz, .1) && !taken.hits(bx, bz, .3)) { bollard(W, bx, ground(bx, bz), bz, false); taken.add(bx, bz, .3); }
          }
        }
      }
    }
    // Signal points with no junction or crossing nearby: a pair of masts on the nearest road.
    for (const g of gPoints) {
      if (g.used || sites.some(s => s.x !== undefined && Math.hypot(s.x - g.x, s.z - g.z) < 30)) continue;
      if (crossSeen.some(c => Math.hypot(c.x - g.x, c.z - g.z) < 30)) continue;
      // Leave to the crossing logic when no road is close.
    }

    // ----- bus stops -----
    const stops = [];
    for (const [bx, bz, rawName] of (street.bs || []).concat(street.pb || [])) {
      let best = null;
      for (const { s, run } of st.near(bx, bz)) {
        if (s.prof.bridge || s.prof.motorway) continue;
        const q = KS.segment(bx, bz, run.a, run.b);
        if (q.d < s.prof.half + 12 && (!best || q.d < best.d)) best = { s, run, ...q };
      }
      if (!best) continue;
      const { s, run, t } = best, p = s.prof;
      let side = Math.sign((bx - run.a[0]) * run.nx + (bz - run.a[1]) * run.nz);
      if (!side || best.d < p.half * .5) side = KS.hash(bx, bz, 9) < .5 ? 1 : -1;
      const cx = run.a[0] + (run.b[0] - run.a[0]) * t, cz = run.a[1] + (run.b[1] - run.a[1]) * t;
      if (stops.some(o => Math.hypot(o.x - cx, o.z - cz) < 18 && o.side === side && o.s === s)) continue;
      const name = String(rawName || "").trim();
      const shelter = p.sidewalk >= 3;
      const off = p.half + Math.max(1.45, Math.min(p.sidewalk - 1.05, 2.6));
      let sx = cx + run.nx * side * off, sz = cz + run.nz * side * off;
      const yaw = yawOf(-run.nx * side, -run.nz * side);
      stops.push({ x: cx, z: cz, side, s });
      const ux = Math.cos(yaw), uz = -Math.sin(yaw);
      const bxk = -Math.sin(yaw), bzk = -Math.cos(yaw); // toward the back of the shelter
      const clear = shelter && [-2.5, 0, 2.5, 3.2].every(u => !blocked(sx + ux * u + bxk * .8, sz + uz * u + bzk * .8, .25)) &&
        !st.onCarriageway(sx, sz, .9) && !taken.hits(sx, sz, 2);
      if (clear) {
        busShelter(W, glass, sign, lights, sx, ground(sx, sz), sz, yaw, name, fine);
        taken.add(sx, sz, 2.4); taken.add(sx + ux * 1.8, sz + uz * 1.8, 1.4); taken.add(sx - ux * 1.8, sz - uz * 1.8, 1.4);
        stats.shelters++; debug.shelters.push([sx, sz, yaw]);
        if (fine) { const qx = sx - ux * 3.4, qz = sz - uz * 3.4; if (!blocked(qx, qz, .5)) { bin(W, qx, ground(qx, qz), qz, yaw); taken.add(qx, qz, .6); } }
      } else {
        sx = cx + run.nx * side * (p.half + Math.min(.6, Math.max(.35, p.sidewalk * .25)));
        sz = cz + run.nz * side * (p.half + Math.min(.6, Math.max(.35, p.sidewalk * .25)));
        if (blocked(sx, sz, .2) || st.onCarriageway(sx, sz, .1)) continue;
        busPole(W, sign, sx, ground(sx, sz), sz, yaw, name); debug.stops.push([sx, sz, yaw]);
        taken.add(sx, sz, 1);
      }
      stats.stops++;
    }

    // ----- overhead guide signs before big junctions -----
    if (at || true) {
      for (const j of signalJunctions) {
        for (const a of arms(j)) {
          const p = a.s.prof;
          if (p.rank < 4 || p.width < 14) continue;
          const dist = j.radius + 70;
          const d = a.along + a.dir * dist;
          const q = nearestOn(a.s, j.x, j.z);
          if (!q || d < 0 || d > q.total) continue;
          const pt = pointAt(a.s, d);
          if (!pt || !inTile(pt.x, pt.z)) continue;
          if (st.junctions.some(o => o !== j && Math.hypot(o.x - pt.x, o.z - pt.z) < o.radius + 25)) continue;
          // Traffic approaching the junction travels -a; its right side is -(right of a).
          const sgn = Math.sign(pt.dx * a.dx + pt.dz * a.dz) || 1;
          const rx = -(-a.dz), rz = -(a.dx); // right of travel direction (-a)
          const off = p.half + Math.min(1.2, p.sidewalk * .35 + .4);
          const px = pt.x + rx * off, pz = pt.z + rz * off;
          if (blocked(px, pz, .6) || st.onCarriageway(px, pz, .3) || taken.hits(px, pz, 2)) continue;
          if (realGuides.some(([gx, gz]) => Math.hypot(gx - px, gz - pz) < 80)) continue;
          const reach = Math.min(p.half * .5 + off - p.half + 2.8, 8), signW = 6, signH = 2.6;
          const yaw = yawOf(-rx, -rz); // local +z toward the road centre
          const y = ground(px, pz);
          guideGantry(W, px, y, pz, yaw, reach, signW, signH);
          taken.add(px, pz, 2); stats.guides++; debug.guides.push([px, pz, yaw]);
          if (sign) {
            const hx = -a.dx, hz = -a.dz; // heading of approaching traffic
            const pick = (fx, fz) => {
              let bestP = null, score = Infinity;
              for (const pl of PLACES) {
                const vx = pl.x - j.x, vz = pl.z - j.z, L = Math.hypot(vx, vz);
                if (L < 900) continue;
                const cos = (vx * fx + vz * fz) / L;
                if (cos < .72) continue;
                const sc = (1 - cos) * 6 + Math.log(L);
                if (sc < score) { score = sc; bestP = pl; }
              }
              return bestP;
            };
            const ahead = pick(hx, hz), left = pick(hz, -hx), right = pick(-hz, hx);
            const road = roadNames[a.s.road.id] || "";
            const cell = sign.cell(512, 224, painters.guide(left, ahead, right, road));
            // Board faces the approaching traffic (+a direction).
            sign.quad(px, y, pz, yaw, [.17, 6.7, reach], [1, 0, 0], signW, signH, cell);
          }
        }
      }
    }

    // ----- street lights -----
    const spacingOf = p => p.motorway ? 42 : p.rank >= 4 ? 30 : p.rank === 3 ? 33 : 36;
    // 실제 가로등 자리(pl, 대전시 가로등 현황). 좌표는 몇 m 어긋나므로 가까운 길의 연석 줄로 옮기고 길을 보게 한다.
    // 길에서 먼 등은 보행등 모양. 실제 등이 가까이 있으면 아래 간격 배치는 그 자리를 건너뛴다.
    const realLamps = [];
    for (const [lx, lz, lh] of street.pl || []) {
      if (!inTile(lx, lz) || !outside(lx, lz)) continue;
      let best = null;
      for (const { s, run } of st.near(lx, lz)) {
        if (s.prof.motorway && s.prof.bridge) continue;
        const q = KS.segment(lx, lz, run.a, run.b);
        if (!best || q.d < best.q.d) best = { s, run, q };
      }
      realLamps.push([lx, lz]);
      if (best && best.q.d < best.s.prof.half + 9) {
        const p = best.s.prof, run = best.run, t = Math.max(0, Math.min(1, best.q.t));
        const cx = run.a[0] + (run.b[0] - run.a[0]) * t, cz = run.a[1] + (run.b[1] - run.a[1]) * t;
        const side = Math.sign((lx - cx) * run.nx + (lz - cz) * run.nz) || 1;
        const median = p.median >= 1.5 && !p.bridge && best.q.d < Math.max(1.6, p.median);
        const off = median ? 0 : p.bridge ? p.half - .25 : p.half + (p.sidewalk ? Math.min(.7, p.sidewalk * .3) : .7);
        const x = cx + run.nx * side * off, z = cz + run.nz * side * off;
        if (blocked(x, z, .3) || taken.hits(x, z, 1.2) || st.junctions.some(j => Math.hypot(j.x - x, j.z - z) < j.radius + 2)) continue;
        if (!median && st.onCarriageway(x, z, .2)) continue;
        const h = lh || (p.motorway ? 12 : p.rank >= 3 ? 10 : 8), reach = median ? Math.min(3, p.half * .45) : p.motorway ? 3 : p.rank >= 3 ? 2.4 : 1.6;
        let y = ground(x, z);
        if (p.bridge) { const r = roads.at(x + run.nx * side * 1.2, z + run.nz * side * 1.2); if (r?.surfaceY) y = r.surfaceY; }
        streetLight(W, h, reach, median, lights, x, y, z, median ? yawOf(run.nx, run.nz) : yawOf(-run.nx * side, -run.nz * side));
        taken.add(x, z, 1.2); stats.lamps++;
        if (median) poolSpots.push([x + run.nx * 2.8, z + run.nz * 2.8, 0, h], [x - run.nx * 2.8, z - run.nz * 2.8, 0, h]);
        else poolSpots.push([x - run.nx * side * reach, z - run.nz * side * reach, y + h, h, false]);
      } else if (fine && !blocked(lx, lz, .3) && !taken.hits(lx, lz, 1)) {
        pedestrianLight(W, lights, lx, ground(lx, lz), lz, 0); taken.add(lx, lz, .8); stats.lamps++;
      }
    }
    const lampCells = new Map();
    for (const [lx, lz] of realLamps) {
      const k = Math.floor(lx / 40) * 65536 + Math.floor(lz / 40);
      if (!lampCells.has(k)) lampCells.set(k, []);
      lampCells.get(k).push([lx, lz]);
    }
    const realLampNear = (x, z, r) => {
      if (!realLamps.length) return false;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++)
        for (const q of lampCells.get((Math.floor(x / 40) + a) * 65536 + Math.floor(z / 40) + b) || []) if (Math.hypot(q[0] - x, q[1] - z) < r) return true;
      return false;
    };
    for (const s of st.list) {
      const p = s.prof;
      // Narrow tertiary streets without a sidewalk get 보안등 on utility poles instead.
      if (!p.lit || (p.rank === 2 && !p.sidewalk && !p.bridge)) continue;
      const spacing = spacingOf(p), base = s.road.offset || 0;
      const phase = ((spacing - (base % spacing)) % spacing + spacing) % spacing;
      const nearJunction = (x, z) => st.junctions.some(j => Math.hypot(j.x - x, j.z - z) < j.radius + 5);
      const place = (x, z, fx, fz, h, reach, double, color) => {
        if (blocked(x, z, .3) || nearJunction(x, z) || nearCrossing(x, z, p.half + 2.5) || taken.hits(x, z, 1.2)) return false;
        if (realLampNear(x, z, Math.min(40, spacing * 1.1) + p.half)) return false;
        if (!double && st.onCarriageway(x, z, .25)) return false;
        let y = ground(x, z);
        if (p.bridge) { const r = roads.at(x - fx * 1.2, z - fz * 1.2); if (r?.surfaceY) y = r.surfaceY; }
        streetLight(W, h, reach, double, lights, x, y, z, yawOf(fx, fz), color);
        taken.add(x, z, 1.2); stats.lamps++;
        poolSpots.push([x + fx * reach, z + fz * reach, y + h, h, double]);
        return true;
      };
      if (p.median >= 1.5 && !p.bridge) {
        KS.along(s, 0, spacing, (x, z, dx, dz, run) => {
          if (blocked(x, z, .2) || nearJunction(x, z) || nearCrossing(x, z, p.half + 2) || taken.hits(x, z, 1.2)) return;
          if (realLampNear(x, z, Math.min(40, spacing * 1.1) + p.half)) return;
          streetLight(W, 10.5, Math.min(3, p.half * .45), true, lights, x, ground(x, z), z, yawOf(run.nx, run.nz));
          taken.add(x, z, 1.2); stats.lamps++;
          poolSpots.push([x + run.nx * 2.8, z + run.nz * 2.8, 0, 10.5], [x - run.nx * 2.8, z - run.nz * 2.8, 0, 10.5]);
        }, { phase });
        // Lower pedestrian lights on wide sidewalks.
        if (fine && p.sidewalk >= 3.5) for (const side of [1, -1]) KS.along(s, side * (p.half + p.sidewalk - .7), 25, (x, z, dx, dz, run) => {
          if (blocked(x, z, .3) || st.onCarriageway(x, z, .3) || taken.hits(x, z, 1) || nearJunction(x, z)) return;
          pedestrianLight(W, lights, x, ground(x, z), z, 0); taken.add(x, z, .8);
        }, { phase: (phase + 12) % 25 });
      } else {
        const h = p.motorway ? 12 : p.rank >= 3 ? 10 : 8, reach = p.motorway ? 3 : p.rank >= 3 ? 2.4 : 1.6;
        const both = p.width >= 14 || p.motorway;
        const first = KS.hash(s.runs[0]?.a[0] || 0, s.runs[0]?.a[1] || 0, 1) < .5 ? 1 : -1;
        for (const side of both ? [1, -1] : [first]) {
          const off = p.bridge ? p.half - .25 : p.half + (p.sidewalk ? Math.min(.7, p.sidewalk * .3) : .7);
          KS.along(s, side * off, spacing, (x, z, dx, dz, run) => {
            place(x, z, -run.nx * side, -run.nz * side, h, reach, false);
          }, { phase: side === 1 || !both ? phase : (phase + spacing / 2) % spacing });
        }
      }
    }

    // ----- centre-line pedestrian barrier (무단횡단 방지 울타리) or delineator posts (시선유도봉)
    // on undivided 4+ lane roads. Street view (둔산로, 문예로, 중앙로): black posts with yellow
    // reflective bands and dark rails about 1 m tall; posts are orange with white bands, ~2.5 m apart.
    const CORRIDOR_DRAWN = { fence: 1, guardrail: 1, posts: 1, construction: 1 };
    for (const s of st.list) {
      const p = s.prof, kind = p.centre || (p.rank >= 3 && p.lanes >= 4 && !p.median && !p.bridge && !p.motorway ? "fence" : "none");
      if (kind === "none" || p.median > 0 || p.bridge || p.motorway) continue;
      // 조사된 구간 분리대(daejeon-corridors.js가 직접 그린다)와 겹치지 않게 한다.
      if (CORRIDOR_DRAWN[p.corridor?.median?.type]) continue;
      if (kind === "posts" && !fine) continue;
      const step = kind === "posts" ? 2.5 : fine ? 2 : 6;
      let prev = null;
      KS.along(s, 0, step, (x, z) => {
        const ok = inTile(x, z) && outside(x, z) && !nearCrossing(x, z, p.half + 4) &&
          !st.junctions.some(j => Math.hypot(j.x - x, j.z - z) < j.radius + 7) && !buildings.at(x, z);
        if (kind === "posts") {
          if (!ok) return;
          const y0 = ground(x, z);
          W.at(x, y0, z, 0).cyl(0, 0, 0, .09, .09, .06, 6, "#2a2b2d")
            .cyl(0, .04, 0, .05, .04, .72, 6, "#e0571f")
            .cyl(0, .5, 0, .052, .052, .07, 6, "#eef0ee").cyl(0, .64, 0, .049, .049, .07, 6, "#eef0ee");
          return;
        }
        if (ok && prev) {
          const y0 = ground(x, z);
          const L = Math.hypot(x - prev[0], z - prev[1]), yaw = yawOf((z - prev[1]) / L, -(x - prev[0]) / L);
          const mx = (x + prev[0]) / 2, mz = (z + prev[1]) / 2;
          W.at(mx, y0, mz, yaw).box(0, .95, 0, L, .06, .06, "#2b2d30").box(0, .3, 0, L, .05, .05, "#2b2d30")
            .box(L / 2, .5, 0, .08, 1.02, .08, "#26282b").box(L / 2, .84, 0, .085, .12, .085, "#f2c21a")
            .box(L / 2, .62, 0, .085, .07, .085, "#f2c21a");
          if (fine) W.box(0, .62, 0, L, .035, .035, "#3a3d41");
        }
        prev = ok ? [x, z] : null;
      });
    }

    // ----- hydrants and bins on sidewalks (near tiles); 실제 소화전 자료가 있는 타일은 아래에서 그 자리에 둔다 -----
    if (fine && !street.ph?.length) for (const s of st.list) {
      const p = s.prof;
      if (p.sidewalk < 2.5 || p.bridge) continue;
      for (const side of [1, -1]) {
        const base = s.road.offset || 0, hs = 130;
        KS.along(s, side * (p.half + .55), hs, (x, z, dx, dz, run) => {
          if (blocked(x, z, .3) || taken.hits(x, z, .8) || st.onCarriageway(x, z, .2)) return;
          hydrant(W, x, ground(x, z), z, yawOf(-run.nx * side, -run.nz * side)); taken.add(x, z, .6); stats.misc++;
        }, { phase: ((hs - base % hs) % hs + KS.hash(side, base, 4) * 60) % hs });
      }
    }

    // ----- utility poles and overhead lines on smaller roads -----
    const ringPoles = [];
    for (const s of st.list) {
      const p = s.prof;
      if (!fine || p.motorway || p.bridge || p.rank > 2 || (p.rank === 2 && p.sidewalk >= 2.5)) continue;
      const spacing = 32, base = s.road.offset || 0;
      const phase = ((spacing - (base % spacing)) % spacing + spacing) % spacing;
      const side = KS.hash(s.runs[0]?.a[0] || 0, s.runs[0]?.a[1] || 0, 7) < .5 ? 1 : -1;
      let prev = null, n = 0;
      KS.along(s, side * (p.half + .4), spacing, (x, z, dx, dz, run, dist) => {
        const ok = !blocked(x, z, .25) && !taken.hits(x, z, 1) && !st.onCarriageway(x, z, .2) &&
          !st.junctions.some(j => Math.hypot(j.x - x, j.z - z) < j.radius + 1.5);
        if (!ok) { prev = null; return; }
        const yaw = yawOf(-run.nx * side, -run.nz * side), y = ground(x, z);
        const h1 = KS.hash(x, z, 11);
        const lamp = h1 < .55;
        utilityPole(W, lights, x, y, z, yaw, h1 > .7, lamp);
        if (lamp) poolSpots.push([x - run.nx * side * 1.35, z - run.nz * side * 1.35, y + 7.4, 7.4, false, true]);
        taken.add(x, z, 1); stats.poles++; n++; debug.poles.push([x, z]);
        const pole = { x, y, z, rx: -run.nx * side, rz: -run.nz * side };
        if (fine && prev && Math.hypot(prev.x - x, prev.z - z) < spacing * 1.6) {
          // Three power conductors on the cross arm, two communication bundles below.
          for (const [lz, ly, sag] of [[-.9, 11.15, .5], [0, 11.15, .5], [.9, 11.15, .5], [-.55, 9.95, .6], [.55, 9.95, .6], [.25, 6.3, .9], [.32, 5.9, 1.1]]) {
            const ax = prev.x + prev.rx * lz, az = prev.z + prev.rz * lz, bx = x + pole.rx * lz, bz = z + pole.rz * lz;
            const ay = prev.y + ly, by = y + ly, seg = 6;
            for (let i = 0; i < seg; i++) {
              const t0 = i / seg, t1 = (i + 1) / seg, s0 = 4 * t0 * (1 - t0) * sag, s1 = 4 * t1 * (1 - t1) * sag;
              wirePos.push(ax + (bx - ax) * t0, ay + (by - ay) * t0 - s0, az + (bz - az) * t0, ax + (bx - ax) * t1, ay + (by - ay) * t1 - s1, az + (bz - az) * t1);
            }
          }
        }
        if (fine) {
          // Service drops to the nearest building behind the pole.
          for (const k of [1, 2]) {
            const ang = (KS.hash(x, z, 20 + k) - .5) * 1.6, back = -1;
            const ca = Math.cos(ang), sa = Math.sin(ang);
            const ddx = (pole.rx * ca - pole.rz * sa) * back, ddz = (pole.rz * ca + pole.rx * sa) * back;
            for (let L = 2; L <= 9; L += 1) {
              const qx = x + ddx * L, qz = z + ddz * L;
              if (buildings.at(qx, qz)) {
                const qy = ground(qx, qz) + 3.6 + KS.hash(qx, qz, k) * 1.5;
                for (let i = 0; i < 4; i++) {
                  const t0 = i / 4, t1 = (i + 1) / 4;
                  const ly0 = y + 6.1 + (qy - y - 6.1) * t0 - Math.sin(Math.PI * t0) * .25, ly1 = y + 6.1 + (qy - y - 6.1) * t1 - Math.sin(Math.PI * t1) * .25;
                  wirePos.push(x + ddx * L * t0, ly0, z + ddz * L * t0, x + ddx * L * t1, ly1, z + ddz * L * t1);
                }
                break;
              }
            }
          }
        }
        prev = pole;
      }, { phase });
    }

    // ----- 무인 교통단속 카메라(pc): 길가 기둥, 차로 위로 내민 팔 끝에 카메라 함 -----
    for (const [cx, cz] of street.pc || []) {
      if (!inTile(cx, cz) || !outside(cx, cz)) continue;
      let best = null;
      for (const { s, run } of st.near(cx, cz)) { const q = KS.segment(cx, cz, run.a, run.b); if (!best || q.d < best.q.d) best = { s, run, q }; }
      if (!best || best.q.d > best.s.prof.half + 12) continue;
      const p = best.s.prof, run = best.run, t = Math.max(0, Math.min(1, best.q.t));
      const ax = run.a[0] + (run.b[0] - run.a[0]) * t, az = run.a[1] + (run.b[1] - run.a[1]) * t;
      const side = Math.sign((cx - ax) * run.nx + (cz - az) * run.nz) || 1, off = p.half + .6;
      const x = ax + run.nx * side * off, z = az + run.nz * side * off;
      if (blocked(x, z, .3) || taken.hits(x, z, 1) || st.onCarriageway(x, z, .2)) continue;
      const reach = Math.min(4.5, p.half * .6);
      W.at(x, ground(x, z), z, yawOf(-run.nx * side, -run.nz * side));
      W.box(0, .1, 0, .5, .6, .5, "#8a8f93");
      W.cyl(0, .4, 0, .16, .12, 6.2, 8, GALV, false);
      W.bar([0, 6.3, 0], [0, 6.3, reach], .07, GALV, 4);
      W.box(0, 5.95, reach, .5, .5, .8, "#e9eaea");
      W.box(0, 5.95, reach + .43, .36, .26, .06, "#202428");
      taken.add(x, z, 1); stats.misc++;
    }

    // ----- 공공데이터 소품: 가장 가까운 도로 가장자리로 옮겨 세운다 -----
    const kerbSpot = (cx, cz, extra, maxOut) => {
      let best = null;
      for (const { s, run } of st.near(cx, cz)) { const q = KS.segment(cx, cz, run.a, run.b); if (!best || q.d < best.q.d) best = { s, run, q }; }
      if (!best || best.q.d > best.s.prof.half + maxOut) return null;
      const p = best.s.prof, run = best.run, t = Math.max(0, Math.min(1, best.q.t));
      const ax = run.a[0] + (run.b[0] - run.a[0]) * t, az = run.a[1] + (run.b[1] - run.a[1]) * t;
      const side = Math.sign((cx - ax) * run.nx + (cz - az) * run.nz) || 1, off = p.half + extra(p);
      const x = ax + run.nx * side * off, z = az + run.nz * side * off;
      return { x, z, p, run, side, yaw: yawOf(-run.nx * side, -run.nz * side) };
    };
    if (fine) for (const [cx, cz] of street.ph || []) {
      if (!inTile(cx, cz) || !outside(cx, cz)) continue;
      const k = kerbSpot(cx, cz, () => .55, 10);
      if (!k || blocked(k.x, k.z, .3) || taken.hits(k.x, k.z, .6) || st.onCarriageway(k.x, k.z, .2)) continue;
      hydrant(W, k.x, ground(k.x, k.z), k.z, k.yaw); taken.add(k.x, k.z, .6); stats.misc++; PUB.ph++;
    }
    const SIGN_FACE = ["#1d5fae", "#f4f4f2", "#1d5fae", "#f2c21a", "#f4f4f2", "#1d4ea3", "#7a4a26"];
    for (const [cx, cz, kind, post] of street.ps || []) {
      if (!inTile(cx, cz) || !outside(cx, cz)) continue;
      if (!fine && !(kind === 0 && post === 0)) continue;
      const k = kerbSpot(cx, cz, p => post === 0 ? Math.min(1.2, p.sidewalk * .35 + .4) : .45, 14);
      if (!k || blocked(k.x, k.z, .4) || st.onCarriageway(k.x, k.z, .2) || taken.hits(k.x, k.z, post === 0 ? 2 : .5)) continue;
      const { x, z, p, yaw } = k, y = ground(x, z), face = SIGN_FACE[kind] || SIGN_FACE[6];
      if (post === 0 && (kind === 0 || kind === 5 || kind === 6)) {
        // 도로 위로 내민 방향 안내판: 기둥, 팔, 차로 위 판. 판 앞뒤에 글자 줄 느낌의 흰 띠.
        const reach = Math.min(p.half * .5 + 2, 8), w = kind === 0 ? 5 : 3, h = kind === 0 ? 2.4 : 1.2;
        guideGantry(W, x, y, z, yaw, reach, w, h);
        W.box(.17, 6.7, reach, .03, h, w, face).box(-.03, 6.7, reach, .03, h, w, face);
        if (fine) for (let i = 0; i < 3; i++) W.box(.19, 6.7 + h * (.28 - i * .28), reach + (i - 1) * .3, .02, .14, w * .55, "#eef1f2");
        taken.add(x, z, 2); stats.guides++; PUB.ps++;
      } else if (post === 0) {
        // 내민 팔 끝 교통안전표지
        const reach = Math.min(p.half * .5 + 1, 6);
        W.at(x, y, z, yaw).cyl(0, 0, 0, .1, .08, 5.6, 8, GALV).bar([0, 5.4, 0], [0, 5.4, reach], .06, GALV, 4);
        safetySign(W, 0, 5.0, reach, kind, face);
        taken.add(x, z, 1); stats.misc++; PUB.ps++;
      } else if (kind === 0 || kind === 6) {
        // 길가 두 기둥 안내판
        W.at(x, y, z, yaw).cyl(-1.1, 0, 0, .07, .07, 3.4, 8, GALV).cyl(1.1, 0, 0, .07, .07, 3.4, 8, GALV)
          .box(0, 2.9, .09, 2.8, 1.2, .06, face).box(0, 3.05, .13, 1.6, .12, .02, "#eef1f2").box(0, 2.75, .13, 2.0, .12, .02, "#eef1f2");
        taken.add(x, z, 1.4); stats.misc++; PUB.ps++;
      } else {
        // 기둥 하나에 표지 한 장(부착식은 낮게)
        const hh = post === 2 ? 2.4 : 2.6;
        W.at(x, y, z, yaw).cyl(0, 0, 0, .045, .045, hh + .5, 6, GALV);
        if (kind === 5) W.box(0, hh, .05, 1.1, .3, .05, face);
        else safetySign(W, 0, hh, .05, kind, face);
        taken.add(x, z, .5); stats.misc++; PUB.ps++;
      }
    }
    if (fine) for (const [cx, cz] of street.pu || []) {
      if (!inTile(cx, cz) || !outside(cx, cz)) continue;
      const k = kerbSpot(cx, cz, p => Math.max(1.6, Math.min(3, p.sidewalk * .6)), 16);
      if (!k || k.p.sidewalk < 2 || blocked(k.x, k.z, 1.5) || taken.hits(k.x, k.z, 2.5) || st.onCarriageway(k.x, k.z, .5)) continue;
      // 대여소는 길과 나란히 선다(tashu()는 +z 쪽으로 자전거가 나온다).
      tashu(W, k.x, ground(k.x, k.z), k.z, k.yaw + Math.PI); taken.add(k.x, k.z, 3); stats.misc++; PUB.pu++;
    }
    for (const [cx, cz, spaces] of street.pk || []) {
      if (!inTile(cx, cz) || !outside(cx, cz)) continue;
      const k = kerbSpot(cx, cz, p => .5, 40);
      if (!k || blocked(k.x, k.z, .3) || taken.hits(k.x, k.z, .8) || st.onCarriageway(k.x, k.z, .2)) continue;
      const y = ground(k.x, k.z);
      W.at(k.x, y, k.z, k.yaw).cyl(0, 0, 0, .06, .06, 3.2, 8, GALV).box(0, 2.85, .06, .9, .9, .06, "#1d5fae");
      if (sign) {
        const cell = sign.cell(128, 128, painters.parking(spaces), "pk" + Math.min(999, spaces));
        sign.quad(k.x, y, k.z, k.yaw, [0, 2.85, .1], [0, 0, 1], .84, .84, cell);
      }
      taken.add(k.x, k.z, .8); stats.misc++; PUB.pk++;
    }

    // ----- miscellaneous mapped points -----
    if (fine) for (const [mx, mz, kind] of street.p || []) {
      if (kind === "kerb" || kind === "toilets" || kind === "atm" || kind === "fountain") continue;
      if (blocked(mx, mz, .2) || st.onCarriageway(mx, mz, .15) || taken.hits(mx, mz, .5)) continue;
      // Face the nearest road.
      let best = null;
      for (const { s, run } of st.near(mx, mz)) { const q = KS.segment(mx, mz, run.a, run.b); if (!best || q.d < best.d) best = { run, d: q.d }; }
      let yaw = KS.hash(mx, mz, 2) * TAU;
      if (best) { const sd = Math.sign((mx - best.run.a[0]) * best.run.nx + (mz - best.run.a[1]) * best.run.nz) || 1; yaw = yawOf(-best.run.nx * sd, -best.run.nz * sd); }
      const y = ground(mx, mz);
      switch (kind) {
        case "bollard": bollard(W, mx, y, mz, KS.hash(mx, mz) < .5); break;
        case "bench": bench(W, mx, y, mz, yaw + Math.PI); break;
        case "waste_basket": case "recycling": bin(W, mx, y, mz, yaw); break;
        case "bicycle_rental": if ((street.pu || []).some(([ux, uz]) => Math.hypot(ux - mx, uz - mz) < 40)) continue; tashu(W, mx, y, mz, yaw); break;
        case "post_box": postBox(W, mx, y, mz, yaw); break;
        case "bicycle_parking": bikeRack(W, mx, y, mz, yaw); break;
        case "information": infoBoard(W, mx, y, mz, yaw); break;
        case "charging_station": charger(W, mx, y, mz, yaw); break;
        case "planter": planter(W, mx, y, mz, yaw); break;
        case "street_lamp": pedestrianLight(W, lights, mx, y, mz, 0); break;
        case "drinking_water": W.at(mx, y, mz, yaw).cyl(0, 0, 0, .18, .14, .9, 8, "#9aa2a8").cyl(0, .9, 0, .2, .2, .06, 8, "#c2c8cc"); break;
        default: continue;
      }
      taken.add(mx, mz, kind === "bicycle_rental" ? 3 : .7); stats.misc++;
    }

    // ----- road name plates at junction corners (needs road names) -----
    if (sign && Object.keys(roadNames).length) {
      for (const j of st.junctions) {
        if (!outside(j.x, j.z)) continue;
        for (const a of arms(j)) {
          const name = roadNames[a.s.road.id];
          if (!name || a.s.prof.rank < 2) continue;
          const p = a.s.prof, l = p.half + Math.max(.5, Math.min(1, p.sidewalk * .3));
          const [px, pz] = armPoint(j, a, j.radius + 6, l);
          if (blocked(px, pz, .3) || st.onCarriageway(px, pz, .2) || taken.hits(px, pz, .9)) continue;
          const y = ground(px, pz);
          const yaw = yawOf(-a.dz, a.dx); // plate parallel to the arm, readable from the junction side road
          nameSign(W, px, y, pz, yaw);
          const en = roadNames["@" + name] || "";
          const cell = sign.cell(256, 90, painters.roadName(name, en), "r" + name);
          sign.quad(px, y, pz, yaw, [0, 3.05, .07], [0, 0, 1], 1.15, .4, cell);
          sign.quad(px, y, pz, yaw, [0, 3.05, -.07], [0, 0, -1], 1.15, .4, cell);
          W.at(px, y, pz, yaw).box(0, 3.05, 0, 1.2, .45, .12, "#1b4ea3");
          taken.add(px, pz, .9); stats.names++; debug.names.push([px, pz, yaw]);
        }
      }
    }

    // ---------- meshes ----------
    const group = new T.Group();
    group.name = "daejeon-street-props";
    const disposables = [];
    if (!W.empty()) {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(W.pos, 3));
      g.setAttribute("normal", new T.Float32BufferAttribute(W.nor, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(W.col, 3));
      g.computeBoundingSphere();
      const body = new T.Mesh(g, S.body);
      body.name = "daejeon-street-props-body";
      window.KaistDrawRanges?.(T,body);
      body.castShadow = fine && K.tier === "high" && !!K.renderer?.shadowMap?.enabled;
      group.add(body);
    }
    let inst = null;
    const signals = [], lampIdx = [];
    if (lights.length) {
      inst = new T.InstancedMesh(S.disc, S.lights, lights.length);
      inst.name = "daejeon-street-lights";
      const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
      lights.forEach((l, i) => {
        const c = Math.cos(l.yaw), s = Math.sin(l.yaw);
        v.set(l.x + c * l.lx + s * l.lz, l.y + l.ly, l.z - s * l.lx + c * l.lz);
        e.set(l.down ? Math.PI / 2 : 0, l.yaw, 0, "YXZ");
        q.setFromEuler(e);
        m.compose(v, q, sc.set(l.sx, l.sy, 1));
        inst.setMatrixAt(i, m);
        if (l.kind === "signal" || l.kind === "ped") signals.push(i);
        else lampIdx.push(i);
        inst.setColorAt(i, S.C.dark);
      });
      inst.computeBoundingSphere();
      group.add(inst);
    }
    const nightParts = [];
    if (fine && poolSpots.length) {
      // Halo sprites at the luminaires and soft pools on the ground.
      const hp = [], hc = [], pp = [], pc = [], pi = [];
      const seg = 14, rings = 5;
      for (const [x, z, , h, , warm] of poolSpots) {
        const r = h * .85, y0 = ground(x, z);
        hp.push(x, y0 + h - .15, z); warm ? hc.push(1, .78, .5) : hc.push(1, .95, .85);
        const base = pp.length / 3;
        for (let j = 0; j <= rings; j++) for (let i = 0; i <= seg; i++) {
          const a = i / seg * TAU, u = j / rings, wx = x + Math.cos(a) * r * u, wz = z + Math.sin(a) * r * u;
          const ry = roads.at(wx, wz)?.surfaceY;
          pp.push(wx, Math.max(ground(wx, wz), Number.isFinite(ry) ? ry : -Infinity) + .09, wz);
          const k = (1 - u) ** 2.2 * .3 * (warm ? .8 : 1);
          warm ? pc.push(k, k * .72, k * .42) : pc.push(k * .95, k * .92, k * .82);
          if (i < seg && j < rings) { const t0 = base + j * (seg + 1) + i, t1 = t0 + seg + 1; pi.push(t0, t1, t0 + 1, t0 + 1, t1, t1 + 1); }
        }
      }
      const hg = new T.BufferGeometry();
      hg.setAttribute("position", new T.Float32BufferAttribute(hp, 3)); hg.setAttribute("color", new T.Float32BufferAttribute(hc, 3));
      const halo = new T.Points(hg, S.halo); halo.name = "daejeon-street-halo";
      const pg = new T.BufferGeometry();
      pg.setAttribute("position", new T.Float32BufferAttribute(pp, 3)); pg.setAttribute("color", new T.Float32BufferAttribute(pc, 3)); pg.setIndex(pi);
      pg.computeBoundingSphere();
      const pool = new T.Mesh(pg, S.pool); pool.name = "daejeon-street-pools"; pool.renderOrder = 2;
      halo.visible = pool.visible = night;
      group.add(halo, pool); nightParts.push(halo, pool);
    }
    if (glass && glass.pos.length) {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(glass.pos, 3));
      g.computeVertexNormals();
      const mesh = new T.Mesh(g, S.glass); mesh.name = "daejeon-street-glass"; mesh.renderOrder = 3;
      group.add(mesh);
    }
    if (fine && wirePos.length) {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(wirePos, 3));
      const lines = new T.LineSegments(g, S.wires); lines.name = "daejeon-street-wires";
      group.add(lines);
    }
    let texture = null;
    if (sign) {
      texture = at.finish(T);
      sign.finish();
      if (texture && sign.pos.length) {
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(sign.pos, 3));
        g.setAttribute("uv", new T.Float32BufferAttribute(sign.uv, 2));
        const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ map: texture, color: 0xe6e6e6 }));
        mesh.name = "daejeon-street-signs";
        group.add(mesh);
      }
    }
    const result = {
      mesh: group, stats, debug, fine, inst, signals, lampIdx, lights, sites, nightParts, night: null,
      dispose() { texture?.dispose(); inst?.dispose(); },
    };
    stats.ms = Math.round(performance.now() - started);
    paintLamps(result, S, true);
    paintSignals(result, S, performance.now());
    return result;
  }

  function paintLamps(r, S, force) {
    if (!r.inst || (!force && r.night === night)) return;
    r.night = night;
    for (const i of r.lampIdx) {
      const l = r.lights[i];
      r.inst.setColorAt(i, night ? (l.warm ? S.C.lampWarm : l.dim ? S.C.lampOn : S.C.lampOn) : S.C.lampOff);
    }
    r.inst.instanceColor.needsUpdate = true;
    r.inst.visible = night || r.fine;
    for (const p of r.nightParts) p.visible = night;
  }
  const GREEN = 26, YELLOW = 3, CLEAR = 2, HALF = GREEN + YELLOW + CLEAR;
  function phaseOf(site, axis, now) {
    // Two-phase plan: axis 0 runs, then axis 1. Pedestrians cross with the parallel traffic.
    const t = (now / 1000 + site.off) % (HALF * 2), mine = axis === 0 ? t : (t + HALF) % (HALF * 2);
    if (mine < GREEN) return { v: "green", left: mine > GREEN - 9, walk: mine < GREEN - 6 ? "green" : (mine % 1 < .5 ? "green" : "off") };
    if (mine < GREEN + YELLOW) return { v: "yellow", walk: "red" };
    return { v: "red", walk: "red" };
  }
  function paintSignals(r, S, now) {
    if (!r.inst || !r.signals.length) return;
    const C = S.C;
    for (const i of r.signals) {
      const l = r.lights[i];
      let on;
      if (l.kind === "ped") {
        // Pedestrians walk with the other axis (parallel traffic).
        const ph = phaseOf(l.site, 1 - l.axis, now);
        on = ph.v === "green" ? ph.walk === l.light : l.light === "red";
      } else {
        const ph = phaseOf(l.site, l.axis, now);
        on = l.light === "left" ? ph.v === "green" && ph.left : ph.v === l.light;
      }
      const lit = l.light === "red" ? C.red : l.light === "yellow" ? C.yellow : C.green;
      const off = l.light === "red" ? C.redOff : l.light === "yellow" ? C.yellowOff : C.greenOff;
      r.inst.setColorAt(i, on ? lit : off);
    }
    r.inst.instanceColor.needsUpdate = true;
  }

  function update({ K, active, now }) {
    if (!shared) return;
    const env = K.liveEnvironment;
    const isNight = !!(env && env.night);
    const changed = isNight !== night;
    night = isNight;
    const paint = now - lastPaint > 250;
    if (paint) lastPaint = now;
    if (!changed && !paint) return;
    const P = K.player?.pos;
    const far = (K.tier === "low" || K.mobile ? 650 : 850) ** 2;
    for (const tile of active.values()) {
      const r = tile.extras?.[NAME];
      if (!r) continue;
      if (P && !r.fine) {
        // Far tiles: hide the whole layer beyond sight of small street furniture.
        const dx = Math.max(0, Math.abs((tile.tx + .5) * 500 - P.x) - 250), dz = Math.max(0, Math.abs((tile.tz + .5) * 500 - P.z) - 250);
        r.mesh.visible = dx * dx + dz * dz < far;
      }
      if (changed) paintLamps(r, shared, false);
      if (paint && r.signals.length && P) {
        const size = 500, cx = (tile.tx + .5) * size, cz = (tile.tz + .5) * size;
        if (Math.hypot(cx - P.x, cz - P.z) < 900) paintSignals(r, shared, now);
      }
    }
  }

  window.KaistDaejeonLayers = window.KaistDaejeonLayers || [];
  // ?streetprops=0 keeps the street data (other layers read it) but draws no furniture.
  const off = new URLSearchParams(location.search).get("streetprops") === "0";
  window.KaistDaejeonLayers.push({ name: NAME, load, build: off ? () => null : build, update });
  window.KaistDaejeonStreetProps = { PLACES, painters, placed: PUB };
})();
