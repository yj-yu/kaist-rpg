// Local road paint for the district selector. Markings are visual estimates.
// Only ordinary grade-zero carriageways participate. The road mesh and drive
// index retain the original widths, elevations, intersections and edge rules.
(() => {
  "use strict";
  const span=160;
  function layout(segments) {
    const roads=[],degree=new Map();
    for(const s of segments){
      if(s.bridge || !(s.half>=3 && s.half<=14 && s.len2>0) ||
          !["primary","secondary","tertiary","residential"].includes(s.type))continue;
      const len=Math.sqrt(s.len2);
      for(const k of [s.a,s.b])degree.set(k,(degree.get(k)||0)+1);
      roads.push({a:s.a,b:s.b,x:s.ax,z:s.az,ux:s.dx/len,uz:s.dz/len,len,h:s.half,cuts:[]});
    }
    function cut(a,s,b,sin,cos){
      // Include the acute corner of both carriageways, even on a skew approach.
      const margin=(b.h+cos*a.h)/sin+.75;
      a.cuts.push([s-margin,s+margin]);
    }
    for(let i=0;i<roads.length;i++){
      const a=roads[i];
      for(let j=0;j<i;j++){
        const b=roads[j],det=a.ux*b.uz-a.uz*b.ux,sin=Math.abs(det);
        if(sin<.55)continue; // parallel lanes or a shallow change of heading
        const dx=b.x-a.x,dz=b.z-a.z;
        const s=(dx*b.uz-dz*b.ux)/det,t=(dx*a.uz-dz*a.ux)/det;
        if(s<-.3 || t<-.3 || s>a.len+.3 || t>b.len+.3)continue;
        if(Math.min(s,a.len-s)<.3 && Math.min(t,b.len-t)<.3 &&
            degree.get(s<.3?a.a:a.b)<3 && degree.get(t<.3?b.a:b.b)<3)continue;
        const cos=Math.abs(a.ux*b.ux+a.uz*b.uz);
        cut(a,s,b,sin,cos);cut(b,t,a,sin,cos);
      }
    }
    const spans=[];
    for(const road of roads){
      const {cuts,len,h}=road;
      if(h<3.35)continue;
      const lanes=Math.max(1,Math.floor((2*h-.55)/6.25));
      function add(from,to,start,end) {
        const clearance=to-from;
        if(clearance<3)return;
        const zebra=h>=4.1 && clearance>(start && end?21:13);
        spans.push({x:road.x,z:road.z,ux:road.ux,uz:road.uz,h,len,from,to,lanes,start:start && zebra,end:end && zebra});
      }
      let last=0;
      for(const [a,b] of cuts.sort((u,v)=>u[0]-v[0])){
        add(last,a,last>0,true);
        last=Math.max(last,b);
      }
      add(last,len,last>0,false);
    }
    return spans;
  }

  // Common asphalt UVs avoid raised coplanar strips, including on terrain
  // triangles that slope in two directions. White and ochre have separate masks.
  function draw(ctx,s) {
    const {x,z,ux,uz,h,lanes,from,to,start,end}=s;
    const near=from+(start?6.15:0),far=to-(end?6.15:0);
    const centre=h>=6.5 ? .24 : .09,edge=h-.30;
    const pitch=(edge-centre)/lanes;
    ctx.save();ctx.transform(ux,uz,-uz,ux,x,z);
    ctx.fillStyle="#00ff00";
    if(h>=6.5){
      ctx.fillRect(near,-.24,far-near,.15);
      ctx.fillRect(near,.09,far-near,.15);
    }else ctx.fillRect(near,-.085,far-near,.17);
    ctx.fillStyle="#ff0000";
    ctx.strokeStyle="#ff0000";ctx.lineWidth=.14;ctx.setLineDash([3,5]);
    for(const side of [-1,1]){
      ctx.fillRect(near,side*edge-.073,far-near,.146);
      for(let i=1;i<lanes;i++){
        const d=side*(centre+i*pitch);
        ctx.beginPath();ctx.moveTo(near,d);ctx.lineTo(far,d);ctx.stroke();
      }
    }
    function approach(at,sign){
      const count=Math.floor(2*edge);
      for(let i=0;i<count;i++)ctx.fillRect(at,(i-count/2)+.24,sign*4,.52);
      // Korea uses right-hand traffic. Put the stop bar on the approaching half.
      ctx.fillRect(at+sign*5.63,-sign*centre,sign*.42,-sign*(edge-centre));
    }
    if(start)approach(from,1);
    if(end)approach(to,-1);
    ctx.restore();
  }

  function create(T,high){
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=1024;
    const ctx=canvas.getContext("2d",{alpha:false}),scale=canvas.width/span;
    const texture=new T.CanvasTexture(canvas);
    texture.name="district-road-paint";
    texture.flipY=false;texture.anisotropy=high?4:2;
    const origin=new T.Vector2();
    const stats={spans:0,crossings:0,updates:0};
    let lastVersion=-1;
    function update(x,z,nearby,version){
      // 5 m is exactly 32 texels. Refresh before the 63 m fade can reach an edge.
      if(lastVersion===version && Math.abs(x-origin.x-span/2)<16 && Math.abs(z-origin.y-span/2)<16)return;
      lastVersion=version;
      const ox=Math.round(x/5)*5-span/2,oz=Math.round(z/5)*5-span/2;
      const segments=[];
      nearby(x,z,s=>segments.push(s));
      origin.set(ox,oz);
      ctx.setTransform(scale,0,0,scale,-ox*scale,-oz*scale);
      ctx.fillStyle="#000";ctx.fillRect(ox,oz,span,span);
      const pieces=layout(segments);
      stats.spans=pieces.length;stats.crossings=0;stats.updates++;
      for(const p of pieces){
        draw(ctx,p);
        stats.crossings+=Number(p.start)+Number(p.end);
      }
      texture.needsUpdate=true;
    }
    return {update,texture,origin,span,stats,dispose(){texture.dispose();canvas.width=canvas.height=1;}};
  }
  window.KaistCityPaint={layout,create};
})();
