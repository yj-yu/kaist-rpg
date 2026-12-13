const assert=require("node:assert/strict");
const test=require("node:test");
global.window={};
require("../daejeon-city-paint.js");
const {layout}=window.KaistCityPaint;
function road(ax,az,bx,bz,half=7,extra={}){
  const dx=bx-ax,dz=bz-az;
  return {ax,az,dx,dz,len2:dx*dx+dz*dz,half,type:"secondary",
    a:ax+","+az,b:bx+","+bz,...extra};
}

test("district road paint leaves a measured intersection clear across three tile records",()=>{
  const dunsan=[road(2308.1,1817,2620,1817.7),road(2620,1817.7,3068.9,1820,11),
    road(2617,2575.5,2625,572.7,11)];
  const spans=layout(dunsan);
  assert.equal(spans.length,4);
  assert.equal(spans.filter(s=>s.start||s.end).length,4);
  for(const s of spans){
    assert.equal(s.lanes,s.h===7?2:3);
    const along=(2620-s.x)*s.ux+(1817.7-s.z)*s.uz;
    assert(Math.max(s.from-along,along-s.to)>11);
    assert(s.from>=0 && s.to<=s.len && s.to>s.from);
  }
  assert.equal(layout(dunsan.slice().reverse()).filter(s=>s.start||s.end).length,4);
});

test("bends, grade-separated spans, narrow streets and parallel lanes do not invent crossings",()=>{
  const segments=[road(0,0,0,40),road(0,40,40,40),road(-40,14,40,14,8,{bridge:true}),
    road(-40,28,40,28,10,{type:"motorway"}),road(-40,34,40,34,2.5),road(-20,0,-20,40)];
  const spans=layout(segments);
  assert.equal(spans.length,3);
  assert(spans.every(s=>!s.start && !s.end && s.from===0 && s.to===s.len));
  assert.equal(layout([road(1,2,1,2)]).length,0);
});

test("adjacent junctions merge, leaving no paint in the overlap",()=>{
  const spans=layout([road(0,0,90,0),road(30,-30,30,30),road(40,-30,40,30)]);
  const axis=spans.filter(s=>s.ux===1);
  assert.equal(axis.length,2);
  assert.equal(axis[0].to,22.25);
  assert.equal(axis[1].from,47.75);
  assert(axis[0].end && axis[1].start);
});

test("one local map reuses texels and retires with the district renderer",()=>{
  const T=require("../three.min.js");
  const ctx=new Proxy({},{get:(o,k)=>o[k]||(()=>{})});
  const previous=global.document;
  global.document={createElement:()=>({getContext:()=>ctx})};
  try{
    const p=window.KaistCityPaint.create(T,true);
    const visit=(x,z,add)=>add(road(-160,0,160,0));
    p.update(0,0,visit,1);
    const origin=p.origin.clone();
    p.update(15.5,1,visit,1);
    assert.equal(p.stats.updates,1);
    p.update(16,-10,visit,1);
    assert.equal(p.stats.updates,2);
    assert.equal(p.texture.image.width,1024);
    for(const d of p.origin.clone().sub(origin).toArray())
      assert(Number.isInteger(d*p.texture.image.width/p.span));
    p.update(16,-10,()=>{},2);
    assert.equal(p.stats.updates,3);
    assert.equal(p.stats.spans,0);
    let disposed=false;
    p.texture.addEventListener("dispose",()=>{disposed=true;});
    p.dispose();
    assert(disposed);
  }finally{
    if(previous===undefined)delete global.document;
    else global.document=previous;
  }
});

test("all district road records generate finite, bounded paint intervals",{
  skip:!process.env.DAEJEON_DATA
},()=>{
  const fs=require("node:fs"),path=require("node:path");
  const read=name=>JSON.parse(fs.readFileSync(path.join(process.env.DAEJEON_DATA,name)));
  const manifest=read("manifest.json");
  let records=0,sections=0,painted=0;
  for(const region of manifest.regions)for(const source of region.chunks){
    const {r}=read(source.file),segments=[];
    records+=r.length;
    for(const r0 of r){
      if(r0.sourceFlags!==0)continue;
      for(let i=1;i<r0.p.length;i++){
        const a=r0.p[i-1],b=r0.p[i];
        segments.push(road(a[0],a[1],b[0],b[1],r0.tags.width/2,{type:r0.t}));
      }
    }
    // Source tiles in isolation. The first test covers cross-tile cuts and
    // the WebGL tier test covers the live loader's moving neighbourhood.
    const paths=layout(segments);
    if(paths.length)painted++;
    for(const s of paths){
      sections++;
      assert([s.x,s.z,s.h,s.ux,s.uz,s.len,s.from,s.to].every(Number.isFinite));
      assert(s.from>=0 && s.to<=s.len && s.to-s.from>6.15*(s.start+s.end));
      assert(s.lanes>=1 && s.lanes<=4);
    }
  }
  assert.equal(records,manifest.coverage.roads);
  assert(painted && sections>=painted);
  console.log({records,sections,painted});
});
