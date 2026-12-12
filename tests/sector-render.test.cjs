const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const T=require("../three.min.js");

test("shell draws trim invisible ends only and restore the full range for shadows",()=>{
  const window={THREE:T},document={createElement:()=>({getContext:()=>({})})};
  vm.runInNewContext(fs.readFileSync(require.resolve("../campus-realism.js"),"utf8"),{window,document});
  const sector=window.KaistCampusFacades({scene:new T.Scene(),renderer:{shadowMap:{enabled:true}},
    tier:"low",hAt:()=>0,onFrame:()=>{}});
  // Deliberately put the far right building second in the index buffer.
  for(const x of [10,110,60]){
    sector.add({c:[x,10],h:6,fl:1},[[x-3,7],[x+3,7],[x+3,13],[x-3,13]],0,[]);
  }
  const mesh=sector.finish().find(m=>m.name==="campus-walls-0,0");
  const g=mesh.geometry, count=g.index.count/3;
  assert(count>0 && mesh.castShadow);
  function check(x,width,start,visible){
    const camera=new T.OrthographicCamera(-width,width,15,-15,.1,100);
    camera.position.set(x,3,50);
    camera.updateMatrixWorld();
    mesh.onBeforeRender(null,null,camera);
    assert.deepEqual(g.drawRange,{start:count*start,count:count*visible});
    mesh.onAfterRender();
    assert.deepEqual(g.drawRange,{start:0,count:Infinity});
  }
  check(110,6,1,1);
  check(35,32,0,3);
  check(140,6,0,0);
  mesh.position.x=20;
  mesh.updateMatrixWorld();
  check(80,6,2,1);
});
