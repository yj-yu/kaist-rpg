// The campus survey is static. Keep its paths in world coordinates while the map pans.
window.KaistMapLayer = function (data, buildings) {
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
    ctx.restore();
  };
};
