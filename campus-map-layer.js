// The campus survey is static. Keep its paths in world coordinates while the map pans.
window.KaistMapLayer = function (data, buildings, options) {
  "use strict";
  const features = [];
  const areas = {water:"#a9cde0", pond:"#a9cde0", grass:"#cfe0b6", park:"#c9dbb0", forest:"#bccca6", wood:"#bccca6", garden:"#cfe0b6", parking:"#d6d3cc"};
  const widths = {primary:10, secondary:8, tertiary:6, residential:5, service:4, footway:2.2, pedestrian:3};
  const paths = new Set(["footway", "pedestrian", "path"]);
  function add(points, {fill, stroke, width, roadType, holes}) {
    if (!points?.length) return;
    const shape = new Path2D();
    let left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity;
    for (const [x,z] of points) {
      if (left === Infinity) shape.moveTo(x,z);
      else shape.lineTo(x,z);
      left=Math.min(left,x); right=Math.max(right,x);
      top=Math.min(top,z); bottom=Math.max(bottom,z);
    }
    if (fill) shape.closePath();
    for (const ring of holes || []) {
      if (ring.length < 3) continue;
      shape.moveTo(...ring[0]);
      for (let i=1; i<ring.length; i++) shape.lineTo(...ring[i]);
      shape.closePath();
    }
    features.push({shape, fill, stroke, width, roadType, left, right, top, bottom});
  }
  for (const a of data.a || []) {
    if (areas[a.t]) add(a.p, {fill:areas[a.t]});
  }
  for (const r of data.r || []) {
    if (r.tu) continue;
    const color = paths.has(r.t) ? "#f7f3e9" : ({cycleway:"#498877", steps:"#956e4e", waterway:"#7caec6"})[r.t] || "#c8c3b7";
    add(r.p, {stroke:color, width:widths[r.t] || 2, roadType:r.t});
  }
  for (const b of buildings || data.b || []) add(b.p, {fill:"#c9bfae", stroke:"#918778", holes:b.holes});

  // Labels (options.labels): KAIST building numbers, then names when zoomed in, and named ponds, parks and fields.
  // Each label sits at a point inside the footprint (not in a courtyard) and is skipped if it would overlap another.
  const labels = [], roads = [], places = [], overview = [];
  const inside = (x, z, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  function anchor(p, holes) {
    let sx = 0, sz = 0; for (const q of p) { sx += q[0]; sz += q[1]; }
    const cx = sx / p.length, cz = sz / p.length;
    const ok = (x, z) => inside(x, z, p) && !(holes || []).some(r => r.length > 2 && inside(x, z, r));
    if (ok(cx, cz)) return [cx, cz];
    // Fall back to the midpoint between the centre and each vertex.
    let best = null, bd = Infinity;
    for (const q of p) for (const t of [.5, .7, .3]) { const x = cx + (q[0] - cx) * t, z = cz + (q[1] - cz) * t; if (!ok(x, z)) continue; const d = Math.hypot(x - cx, z - cz); if (d < bd) { bd = d; best = [x, z]; } }
    return best;
  }
  const area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; } return Math.abs(a) / 2; };
  if (options && options.labels) {
    const en = () => window.I18N && I18N.lang === "en";
    for (const B of buildings || []) {
      const b = B.b || B;
      if (!b.in || !b.d || !B.p || B.p.length < 3) continue;
      const at = anchor(B.p, B.holes); if (!at) continue;
      labels.push({ at, code: b.d, name: () => (en() && b.en ? b.en.replace(/\s*\([^)]*\)\s*$/, "") : b.n) || "", size: area(B.p), kind: "b" });
    }
    const named = {water: "#2f6f93", pond: "#2f6f93", park: "#4f6d3a", sports_centre: "#5d6a3e"};
    for (const a of data.a || []) {
      if (!a.n || !named[a.t] || !a.p || a.p.length < 3 || /충남대/.test(a.n)) continue;
      const at = anchor(a.p); if (!at) continue;
      labels.push({ at, code: "", name: () => a.n.replace(/\s*\([^)]*\)$/, ""), size: area(a.p) * 2, kind: "a", color: named[a.t] });
    }
    labels.sort((x, y) => y.size - x.size);
    // Road names: one label per name, on the longest straight piece of that road.
    const roadKinds = new Set(["primary", "secondary", "tertiary", "residential", "unclassified", "living_street", "cycleway", "waterway"]);
    const best = new Map();
    for (const r of data.r || []) {
      if (!r.n || r.tu || !roadKinds.has(r.t) || !r.p) continue;
      for (let i = 0; i + 1 < r.p.length; i++) {
        const a = r.p[i], b = r.p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L > (best.get(r.n)?.L || 0)) best.set(r.n, { L, a, b, cycle: r.t === "cycleway", water: r.t === "waterway" });
      }
    }
    for (const [name, v] of best) if (v.L > 25) roads.push({ name, ...v });
    roads.sort((x, y) => y.L - x.L);
    // Overview names: campuses, institutes, apartment blocks and parks, shown before building labels appear.
    const big = new Set(["university", "research_institute", "industrial", "residential", "park", "school", "college"]);
    for (const a of data.a || []) {
      if (!a.n || !big.has(a.t) || !a.p || a.p.length < 3) continue;
      const size = area(a.p); if (size < 20000) continue;
      const at = anchor(a.p); if (!at) continue;
      overview.push({ at, size, uni: a.t === "university", name: () => (en() && a.en ? a.en : a.n).replace(/\s*\([^)]*\)$/, "") });
    }
    for (const r of data.r || []) {
      if (r.t !== "waterway" || !r.n || !r.p || r.p.length < 2) continue;
      // Candidate points every ~250m; the one nearest the view centre is used.
      const pts = []; let run = 250;
      for (let i = 1; i < r.p.length; i++) { run += Math.hypot(r.p[i][0] - r.p[i - 1][0], r.p[i][1] - r.p[i - 1][1]); if (run >= 250) { pts.push(r.p[i]); run = 0; } }
      overview.push({ at: pts[0], pts, size: 1e9, river: true, name: () => r.n });
    }
    const towns = data.districtStarts || {};
    for (const [id, ko, enName] of [["eoeun", "어은동", "Eoeun-dong"], ["gung", "궁동", "Gung-dong"]]) {
      const t = towns[id]; if (t) overview.push({ at: [t.x, t.z], size: 4e5, town: true, name: () => en() ? enName : ko });
    }
    overview.sort((x, y) => y.size - x.size);
    // Places: bus stops from the first zoom step, shops and services when zoomed in.
    const icons = { bus_stop: ["🚌", .45], convenience: ["🏪", 1], supermarket: ["🛒", 1], cafe: ["☕", 1], restaurant: ["🍴", 1.2], fast_food: ["🍔", 1.2], bakery: ["🥐", 1.2],
      atm: ["🏧", 1.2], bank: ["🏦", 1.2], toilets: ["🚻", 1], pharmacy: ["💊", 1.2], library: ["📚", 1], post_office: ["📮", 1.2], taxi: ["🚕", 1], bicycle_rental: ["🚲", 1.2], charging_station: ["🔌", 1.2] };
    for (const q of data.poi || []) {
      const ic = icons[q.t]; if (!ic || !q.c) continue;
      // OSM에 영어 이름만 있는 셔틀 정류장은 한국어 화면에서 한국어로
      const ko = q.t === "bus_stop" && q.n && !/[가-힣]/.test(q.n) && /shuttle/i.test(q.n) ? "KAIST 셔틀버스 정류장" : q.n;
      places.push({ at: q.c, icon: ic[0], min: ic[1], name: () => (en() ? q.en || q.n : ko) || "", bus: q.t === "bus_stop" });
    }
    // 주차장 면(600m² 넘는 곳)은 가운데에 P 표시
    for (const a of data.a || []) {
      if (a.t !== "parking" || !a.p || a.p.length < 3 || area(a.p) < 600) continue;
      const at = anchor(a.p); if (at) places.push({ at, icon: "P", min: 1, name: () => "", park: true });
    }
  }
  function drawLabels(ctx, view, w, h) {
    const boxes = [], hit = r => boxes.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]);
    if (overview.length && view.s < .45) {
      ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
      for (const o of overview) {
        if (!o.uni && !o.town && !o.river && o.size * view.s * view.s < 1200) continue;
        let at = o.at;
        if (o.pts) { let bd = Infinity; for (const q of o.pts) { const dd = Math.hypot(q[0] - view.x, q[1] - view.z); if (dd < bd) { bd = dd; at = q; } } }
        const x = (at[0] - view.x) * view.s + w / 2, y = (at[1] - view.z) * view.s + h / 2;
        if (x < 0 || x > w || y < 0 || y > h) continue;
        const name = o.name();
        ctx.font = o.uni ? "800 15px system-ui,sans-serif" : o.town ? "700 14px system-ui,sans-serif" : o.river ? "italic 700 13px system-ui,sans-serif" : "600 11px system-ui,sans-serif";
        const tw = ctx.measureText(name).width, r = [x - tw / 2 - 3, y - 9, x + tw / 2 + 3, y + 9];
        if (hit(r)) continue;
        boxes.push(r);
        ctx.lineWidth = 3.5; ctx.strokeStyle = "rgba(246,243,236,.92)"; ctx.strokeText(name, x, y);
        ctx.fillStyle = o.uni ? "#1f4f86" : o.town ? "#5b4636" : o.river ? "#2f6f93" : "#5a5f55"; ctx.fillText(name, x, y);
      }
      ctx.restore();
    }
    if ((!labels.length && !roads.length && !places.length) || view.s < .3) return;
    ctx.save();
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    for (const l of labels) {
      const x = (l.at[0] - view.x) * view.s + w / 2, y = (l.at[1] - view.z) * view.s + h / 2;
      if (x < -60 || x > w + 60 || y < -20 || y > h + 20) continue;
      // Small buildings get a label only when they are big enough on screen.
      if (l.kind === "b" && (view.s < .45 || l.size * view.s * view.s < 90)) continue;
      if (l.kind === "a" && (view.s < .45 || l.size * view.s * view.s < 1500)) continue;
      const name = l.name(), showName = l.kind === "a" || (view.s >= 1.2 && name && name.length <= 14);
      const lines = l.kind === "a" ? [name] : showName ? [l.code, name] : [l.code];
      ctx.font = l.kind === "a" ? "italic 600 12px system-ui,sans-serif" : "700 11px system-ui,sans-serif";
      const tw = Math.max(...lines.map(t => ctx.measureText(t).width)) + 6, th = lines.length * 13 + 2;
      const r = [x - tw / 2, y - th / 2, x + tw / 2, y + th / 2];
      if (hit(r)) continue;
      boxes.push(r);
      lines.forEach((t, i) => {
        const ty = y + (i - (lines.length - 1) / 2) * 13;
        if (i === 1) ctx.font = "500 10px system-ui,sans-serif";
        ctx.lineWidth = 3; ctx.strokeStyle = "rgba(246,243,236,.9)"; ctx.strokeText(t, x, ty);
        ctx.fillStyle = l.kind === "a" ? l.color : i ? "#3f3a33" : "#1f4f86"; ctx.fillText(t, x, ty);
      });
    }
    // Road names after buildings, rotated along the road, skipped where they would cover a building label.
    if (view.s >= .3) for (const r of roads) {
      const ax = (r.a[0] - view.x) * view.s + w / 2, ay = (r.a[1] - view.z) * view.s + h / 2;
      const bx = (r.b[0] - view.x) * view.s + w / 2, by = (r.b[1] - view.z) * view.s + h / 2;
      const len = Math.hypot(bx - ax, by - ay), x = (ax + bx) / 2, y = (ay + by) / 2;
      if (x < 0 || x > w || y < 0 || y > h) continue;
      ctx.font = r.water ? "italic 600 12px system-ui,sans-serif" : "600 11px system-ui,sans-serif";
      const tw = ctx.measureText(r.name).width;
      if (tw + 10 > len) continue;
      let ang = Math.atan2(by - ay, bx - ax); if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
      const ex = Math.abs(Math.cos(ang)) * tw / 2 + 7, ey = Math.abs(Math.sin(ang)) * tw / 2 + 7, box = [x - ex, y - ey, x + ex, y + ey];
      if (hit(box)) continue;
      boxes.push(box);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(246,243,236,.92)"; ctx.strokeText(r.name, 0, 0);
      ctx.fillStyle = r.water ? "#2f6f93" : r.cycle ? "#2f6b5c" : "#6b5a43"; ctx.fillText(r.name, 0, 0);
      ctx.restore();
    }
    // Place icons last, in a white disc, with the name beside bus stops when there is room.
    for (const q of places) {
      if (view.s < q.min) continue;
      const x = (q.at[0] - view.x) * view.s + w / 2, y = (q.at[1] - view.z) * view.s + h / 2;
      if (x < 0 || x > w || y < 0 || y > h) continue;
      const r = [x - 9, y - 9, x + 9, y + 9];
      if (hit(r)) continue;
      boxes.push(r);
      ctx.beginPath(); ctx.arc(x, y, 8.5, 0, Math.PI * 2); ctx.fillStyle = q.bus || q.park ? (q.park ? "#1e56a8" : "#2f6db5") : "rgba(255,255,255,.95)"; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = "rgba(60,60,60,.35)"; ctx.stroke();
      if (q.park) { ctx.font = "800 11px system-ui,sans-serif"; ctx.fillStyle = "#fff"; ctx.fillText("P", x, y + .5); }
      else { ctx.font = "12px system-ui,'Apple Color Emoji','Segoe UI Emoji',sans-serif"; ctx.fillStyle = "#000"; ctx.fillText(q.icon, x, y + .5); }
      const name = q.bus && view.s >= .9 ? q.name() : "";
      if (name) {
        ctx.font = "600 10px system-ui,sans-serif"; ctx.textAlign = "left";
        const tw = ctx.measureText(name).width, nr = [x + 11, y - 7, x + 15 + tw, y + 7];
        if (!hit(nr)) { boxes.push(nr); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(246,243,236,.92)"; ctx.strokeText(name, x + 12, y); ctx.fillStyle = "#1f4f86"; ctx.fillText(name, x + 12, y); }
        ctx.textAlign = "center";
      }
    }
    ctx.restore();
  }

  const campusEdge = (data.campus || []).filter(r => r && r.length > 2).map(r => { const e = new Path2D(); r.forEach(([x, z], i) => i ? e.lineTo(x, z) : e.moveTo(x, z)); e.closePath(); return e; });

  return function draw(ctx, view, w, h) {
    // Keep strokes touching the edge, even at the smallest supported zoom.
    const mx=w/(2*view.s)+6+1/view.s, mz=h/(2*view.s)+6+1/view.s;
    const left=view.x-mx, right=view.x+mx, top=view.z-mz, bottom=view.z+mz;
    ctx.save();
    ctx.translate(w/2,h/2);
    ctx.scale(view.s,view.s);
    ctx.translate(-view.x,-view.z);
    ctx.lineCap="round";
    for (const f of features) {
      if (f.left>right || f.right<left || f.top>bottom || f.bottom<top) continue;
      if (f.fill) { ctx.fillStyle=f.fill; ctx.fill(f.shape, "evenodd"); }
      if (!f.stroke) continue;
      ctx.strokeStyle=f.stroke;
      ctx.lineWidth=f.width ? Math.max(.8/view.s,f.width) : .65/view.s;
      const steps=f.roadType==="steps" && view.s>=.7;
      if (steps) { ctx.lineCap="butt"; ctx.setLineDash([1.2,1.1]); }
      ctx.stroke(f.shape);
      if (steps) { ctx.setLineDash([]); ctx.lineCap="round"; }
    }
    // KAIST 캠퍼스 경계(campus.json campus): 화면에서 2px 굵기 파란 점선
    if (campusEdge.length) {
      ctx.strokeStyle="rgba(27,63,139,.75)"; ctx.lineWidth=2/view.s; ctx.lineJoin="round";
      ctx.setLineDash([7/view.s,5/view.s]);
      for (const e of campusEdge) ctx.stroke(e);
      ctx.setLineDash([]);
    }
    ctx.restore();
    drawLabels(ctx, view, w, h);
  };
};
