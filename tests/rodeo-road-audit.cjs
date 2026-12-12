// node --test tests/rodeo-road-audit.cjs
// Checks map-to-survey registration, not pixel similarity or measured kerb width.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {r:roads} = require("../campus.json");
const context = {window:{}};
vm.runInNewContext(fs.readFileSync(require.resolve("../district-road-survey.js"),"utf8"),context);
const {streets,adjustments,junctions,marks}=context.window.KaistDistrictRoadSurvey;
const main="대학로151번길", start=796.4, end=start+200;
const ways=name=>roads.filter(r=>r.n===name && !r.tu);
const nodes=name=>ways(name).flatMap(r=>r.p);
const shifted=([x,z])=>{
  const [dx,dz]=adjustments[[x,z]] || [0,0];
  return [x+dx,z+dz];
};
const segments=ways(main).flatMap(({p})=>p.slice(1).map((b,i)=>[shifted(p[i]),shifted(b)]));
const samples=streets[main].filter(([,z])=>z>=start && z<=end).sort((a,b)=>a[1]-b[1]);

test("both Gung Rodeo junction inlays cover their corrected shared road nodes",()=>{
  const sources=new Set(Object.values(streets).flat().map(r=>r[4]));
  for(const [road,pattern] of [["궁동로18번길","medallion"],["농대로15번길","rings"]]){
    const other=new Set(nodes(road).map(String));
    const shared=nodes(main).find(p=>other.has(String(p)));
    assert.ok(shared,road);
    const [x,z]=shifted(shared);
    const inlay=junctions.find(([type,u,v])=>type===pattern && Math.hypot(x-u,z-v)<10);
    assert.ok(inlay,pattern);
    const [,cx,cz,radius,id]=inlay;
    assert.ok(sources.has(id) && radius>0);
    assert.ok(Math.hypot(cx-x,cz-z)<=Math.min(.5,radius),pattern+" no longer centred");
  }
  const stones=marks.filter(([type,x,z])=>type==="stone" && Math.abs(x+973)<20 && Math.abs(z-start)<4);
  for(const side of [-1,1]){
    assert.ok(stones.some(([,x,,,id])=>(x+973)*side>0 && sources.has(id)));
  }
});

test("200 m of road have nearby same-axis observations, with the yellow edge to central stripe transition",t=>{
  assert.ok(new Set(samples.map(r=>r[4])).size>=14);
  const runs=[];
  let farthest=0;
  // Sample every metre, matching campus-roads.js distance, bearing and lateral gates.
  for(let station=0;station<=200;station++){
    const z=start+station;
    const segment=segments.find(([[,a],[,b]])=>z>=Math.min(a,b)&&z<=Math.max(a,b));
    assert.ok(segment,"missing road at "+station);
    const [[ax,az],[bx,bz]]=segment;
    const len=Math.hypot(bx-ax,bz-az),tx=(bx-ax)/len,tz=(bz-az)/len;
    const x=ax+(z-az)*tx/tz;
    let best=Infinity,profile;
    for(const [u,v,h,kind] of samples){
      const angle=h*Math.PI/180,dx=u-x,dz=v-z;
      if(Math.abs(dx*tz-dz*tx)>7 || Math.abs(Math.sin(angle)*tx-Math.cos(angle)*tz)<.79)continue;
      const distance=Math.hypot(dx,dz);
      if(distance<best){best=distance;profile=kind;}
    }
    assert.ok(best<=29,"unsurveyed at "+station+" m");
    farthest=Math.max(farthest,best);
    if(runs.at(-1)?.profile!==profile)runs.push({profile,station});
  }
  assert.deepEqual(runs.map(r=>r.profile),["gold","pale"]);
  assert.ok(start+runs[1].station>=907.1 && start+runs[1].station<=921.8);
  t.diagnostic(JSON.stringify({stations:201,maxDistanceToReferenceM:+farthest.toFixed(2),runs}));
});
