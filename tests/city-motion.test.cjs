const {test}=require("node:test");
const assert=require("node:assert/strict");
const {stride,slide,grip,overlaps,hitsBuilding,radius}=require("../city-motion.js");

test("first-person velocity integrates to the same distance over different frame rates",()=>{
  function walk(rate){
    const motion=stride();
    let travelled=0;
    for(let i=0;i<rate;i++)travelled+=motion.advance(1.69,0,1/rate)[0];
    for(let i=0;i<rate/4;i++)travelled+=motion.advance(0,0,1/rate)[0];
    motion.reset();
    assert.deepEqual(motion.advance(0,0,.1),[0,0]);
    assert.equal(Math.abs(motion.pose(0,.05).up),0);
    return travelled;
  }
  const a=walk(20);
  assert(a>1.6 && a<1.69);
  for(const hz of [24,60,144])assert(Math.abs(a-walk(hz))<1e-10);
});
test("the walking disc follows wall tangents, releases on reversal and preserves openings",()=>{
  const wall={p:[[0,-2],[2,-2],[2,2],[0,2]]};
  const solid=(a,b)=>a>=0 && Math.abs(b)<2 ? wall : null;
  const [x,z]=slide(-.29,0,.095,.068,solid);
  assert(Math.abs(x+radius)<1e-9);
  assert.equal(z,.068);
  assert.deepEqual(slide(x,z,-.084,0,solid),[x-.084,z]);
  assert.deepEqual(slide(-.06,0,.12,0,()=>null),[.06,0]);
  const diagonal={p:[[-2,2],[2,-2],[2,2]]};
  const [a,b]=slide(-.195,-.195,.11,.01,(u,v)=>u+v>0 ? diagonal:null);
  assert(Math.abs((a+b)/Math.SQRT2+radius)<1e-9);
  assert(Math.abs(a-b-.1)<1e-9);
});
test("oriented chassis clips a narrow corner between body probes, including a tile seam",()=>{
  const p=[[.93,1.1],[1.7,.96],[1.7,1.2]];
  assert(overlaps(p,0,0,0,1,2.4));
  assert(!overlaps(p,0,0,Math.PI/2,1,.8));
  const tile={buildings:{someNear:(x,z,r,check)=>check({p,box:[.93,.96,1.7,1.2]})}};
  const K={daejeon:{active:new Map([["adjacent",tile]])}};
  assert(hitsBuilding(K,0,0,0,1,2.4));
  assert(!hitsBuilding(K,-10,0,0,1,2.4));
  K.daejeon.active.clear();
  assert(!hitsBuilding(K,0,0,0,1,2.4));
});
test("a sustained push into a re-entrant corner respects both planes at different step sizes",()=>{
  const room={p:[[-2,0],[0,0],[0,-2],[1,-2],[1,1],[-2,1]]};
  const wall=(a,b)=>a>=0 || b>=0 ? room:null;
  for(const step of [.016,.06,.12]){
    let x=-1,z=-.48;
    for(let i=0;i<420;i++){
      [x,z]=slide(x,z,step*.8,step*.6,wall);
      assert(x<=-radius+1e-7 && z<=-radius+1e-7);
    }
    assert(Math.abs(x+radius)<1e-7 && Math.abs(z+radius)<1e-7);
  }
});
test("rain reduces available braking and high-speed cornering, preserving low-speed manoeuvres",()=>{
  const tyre=(v,wet,s=1)=>grip(v,wet,s,2.8,.46);
  assert(tyre(20,1).brake<tyre(20,0).brake);
  assert(tyre(20,1).curvature<tyre(20,0).curvature);
  assert.equal(tyre(2,1).curvature,tyre(2,0).curvature);
  assert.equal(tyre(-5,1,-1).curvature,-tyre(5,1).curvature);
  assert.deepEqual(tyre(10,5),tyre(10,1));
});
