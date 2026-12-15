// Run with node --test tests/district-alley-props.test.cjs.
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const THREE=require("../three.min.js");

function build(tier){
  const hooks=[];
  const window={THREE,KRPG:{tier,onBuilt:fn=>hooks.push(fn)}};
  const context={window,THREE};
  vm.runInNewContext(fs.readFileSync(require.resolve("../campus-props-kit.js"),"utf8"),context);
  const captures=[];
  window.KaistProps.near=(K,geometry,items,opts)=>captures.push({geometry,items,opts});
  window.KaistProps.solid=()=>{};
  vm.runInNewContext(fs.readFileSync(require.resolve("../district-alley-props.js"),"utf8"),context);
  const poles=Array.from({length:8},(_,i)=>({x:i*5,z:0,yaw:0}));
  const K={tier,D:{r:[],bounds:[-100,-100,100,100]},districtStreetProps:{list:{poles}},
    hAt:()=>0,roadAt:()=>null,buildingAt:()=>null,waterAt:()=>null};
  hooks[0](K);
  return Object.fromEntries(captures.map(c=>[c.opts.name,c]));
}

test("high quality alley basins keep their rolled lip and reinforced foot in one batch",()=>{
  const low=build("low")["district-alley-pots"];
  const high=build("high")["district-alley-pots"];
  assert(low&&high);
  assert.equal(low.items.length,2);
  assert.equal(high.items.length,low.items.length);
  assert.equal(low.geometry.attributes.position.count,936);
  assert.equal(high.geometry.attributes.position.count,4680);
  assert(high.geometry.attributes.position.count>low.geometry.attributes.position.count);
  assert.equal(high.geometry.attributes.surfaceClass.count,high.geometry.attributes.position.count);
  const p=high.geometry.attributes.position;
  let rolled=0,inner=0,foot=0,stems=0,curvedLeaves=0;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),radius=Math.hypot(p.getX(i),p.getZ(i));
    if(y>.345&&y<.39&&radius>.25&&radius<.35)rolled++;
    if(y>.299&&y<.355&&radius>.27&&radius<.31)inner++;
    if(y>=0&&y<.047&&radius>.2&&radius<.27)foot++;
    if(y>.305&&y<.43&&radius<.25)stems++;
    if(y>.39&&y<.53&&radius<.33)curvedLeaves++;
  }
  assert(rolled>100,"rolled top lip vertices");
  assert(inner>50,"recessed inner wall vertices");
  assert(foot>50,"reinforced foot vertices");
  assert(stems>100,`soil-connected stem vertices: ${stems}`);
  assert(curvedLeaves>350,`curved leaf vertices: ${curvedLeaves}`);
});

test("high quality refuse bags retain gathered necks, tied loops and ground seams",()=>{
  const low=build("low")["district-alley-bags"];
  const high=build("high")["district-alley-bags"];
  assert(low&&high);
  assert.equal(low.items.length,3);
  assert.equal(high.items.length,low.items.length);
  assert.equal(low.geometry.attributes.position.count,504);
  assert.equal(high.geometry.attributes.position.count,3132);
  assert.equal(high.geometry.attributes.surfaceClass.count,high.geometry.attributes.position.count);
  const p=high.geometry.attributes.position;
  let seam=0,gather=0,loops=0;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),radius=Math.hypot(x,z);
    if(y>.007&&y<.03&&radius>.13&&radius<.17)seam++;
    if(y>.405&&y<.525&&radius<.1)gather++;
    if(y>.5&&y<.64&&Math.abs(x)<.13&&Math.abs(z)<.02)loops++;
  }
  assert(seam>50,"sealed contact seam vertices");
  assert(gather>40,"gathered neck vertices");
  assert(loops>40,"tied loop vertices");
});

test("high quality alley mirrors retain a rain hood, rear stays and capped bolts",()=>{
  const low=build("low")["district-alley-mirrors"];
  const high=build("high")["district-alley-mirrors"];
  const lens=build("high")["district-alley-mirror-lenses"];
  assert(low&&high&&lens);
  assert.equal(low.geometry.attributes.position.count/3,146);
  assert.equal(high.geometry.attributes.position.count/3,688);
  assert.equal(lens.geometry.index.count/3,234);
  assert.equal(high.geometry.attributes.surfaceClass.count,high.geometry.attributes.position.count);
  const p=high.geometry.attributes.position,c=high.geometry.attributes.color;
  const colors={hood:new THREE.Color("#e97c28"),stay:new THREE.Color("#c76422"),bolt:new THREE.Color("#727674")};
  const count=target=>{
    let n=0;
    for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-target.r)<1e-6&&
      Math.abs(c.getY(i)-target.g)<1e-6&&Math.abs(c.getZ(i)-target.b)<1e-6)n++;
    return n;
  };
  assert.equal(count(colors.hood),480);
  assert.equal(count(colors.stay),60);
  assert.equal(count(colors.bolt),144);
  let upperLip=0,rearStay=0;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(y>2.76&&z>.3)upperLip++;
    if(Math.abs(x)>.1&&y>2.4&&y<2.68&&z>0&&z<.31)rearStay++;
  }
  assert(upperLip>180,"upper rain hood vertices");
  assert(rearStay>80,"rear stay and bolt vertices");
});
