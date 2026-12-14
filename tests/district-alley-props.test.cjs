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
  return captures.find(c=>c.opts.name==="district-alley-pots");
}

test("high quality alley basins keep their rolled lip and reinforced foot in one batch",()=>{
  const low=build("low"),high=build("high");
  assert(low&&high);
  assert.equal(low.items.length,2);
  assert.equal(high.items.length,low.items.length);
  assert.equal(low.geometry.attributes.position.count,936);
  assert.equal(high.geometry.attributes.position.count,2880);
  assert(high.geometry.attributes.position.count>low.geometry.attributes.position.count);
  assert.equal(high.geometry.attributes.surfaceClass.count,high.geometry.attributes.position.count);
  const p=high.geometry.attributes.position;
  let rolled=0,inner=0,foot=0;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),radius=Math.hypot(p.getX(i),p.getZ(i));
    if(y>.345&&y<.39&&radius>.25&&radius<.35)rolled++;
    if(y>.299&&y<.355&&radius>.27&&radius<.31)inner++;
    if(y>=0&&y<.047&&radius>.2&&radius<.27)foot++;
  }
  assert(rolled>100,"rolled top lip vertices");
  assert(inner>50,"recessed inner wall vertices");
  assert(foot>50,"reinforced foot vertices");
});
