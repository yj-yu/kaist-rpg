const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs"), vm = require("node:vm"), path = require("node:path");
const T = require("../three.min.js");
const window = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../campus-push-doors.js"),"utf8"), {window});

function doorway(leaves=2,hinge="left") {
  return window.KaistPushDoors.create(T,new T.Group(),{width:1.03*leaves,height:2.18,leaves,hinge});
}

test("proximity is inert, and walking or sprinting through a closed panel is blocked",()=>{
  const door=doorway();
  for(let i=0;i<500;i++)door.tick(1/60,.4,.4);
  assert.deepEqual(Array.from(door.leaves,l=>l.angle),[0,0]);
  assert.ok(door.blocksMove(.4,.38,.4,-.32));
  assert.ok(door.blocksMove(.4,-.32,.4,.38));
  assert.ok(door.blocksMove(0,.3,0,-.3)); // The small manufacturing gap does not admit a pedestrian.
  assert.ok(!door.blocksMove(.4,.3,.4,.35));
  door.push(.4,.3,.4,.35,1/60);
  assert.equal(door.leaves[1].omega,0);
  door.dispose();
});

function pass({hz,side,speed,leaves=2,x=.38,hinge="left"}) {
  const door=doorway(leaves,hinge);
  let z=side*1.45,maxAngle=0,elapsed=0;
  const dt=1/hz;
  for(;elapsed<5 && side*z>-.65;elapsed+=dt){
    const travel=-side*speed*dt;
    const slices=Math.ceil(Math.abs(travel)/.13);
    for(let i=0;i<slices;i++){
      const dest=z+travel/slices;
      door.push(x,z,x,dest,dt/slices);
      if(!door.blocksMove(x,z,x,dest))z=dest;
    }
    door.tick(dt,x,z);
    assert.ok(!door.blocks(x,z,.205),"moving panel intersects pedestrian");
    maxAngle=Math.max(maxAngle,...door.leaves.map(l=>Math.abs(l.angle)));
  }
  assert.ok(side*z<=-.65,"pedestrian did not cross the threshold");
  return {door,elapsed,maxAngle};
}

test("both approach directions and hinge sides admit actual movement",()=>{
  for(const side of [-1,1])for(const hinge of ["left","right"]){
    const {door,maxAngle}=pass({hz:60,side,speed:7.5,leaves:1,x:0,hinge});
    const l=door.leaves[0];
    assert.equal(Math.sign(l.angle),-side*l.side);
    assert.equal(l.mesh.rotation.y,-l.angle);
    assert.ok(maxAngle>1 && maxAngle<Math.PI/2);
    door.dispose();
  }
});

test("slow walking, a sprint, and meeting at the centre of the paired leaves",()=>{
  for(const speed of [1.4,7.5,14]){
    const times=[];
    for(const hz of [20,60,120]){
      const {door,elapsed}=pass({hz,side:1,speed,x:0});
      assert.ok(door.leaves[0].angle<0 && door.leaves[1].angle>0);
      times.push(elapsed);door.dispose();
    }
    assert.ok(Math.max(...times)-Math.min(...times)<.30,"frame rate altered walking time");
  }
});

test("leverage, closing on an occupied threshold, and returning to a closed stop",()=>{
  const atHinge=doorway(1),atHandle=doorway(1);
  const nudge=(d,x)=>d.push(x,.28,x,.18,.02);
  nudge(atHinge,-.46);nudge(atHandle,.37);
  assert.ok(Math.abs(atHandle.leaves[0].omega)>10*Math.abs(atHinge.leaves[0].omega));
  atHinge.dispose();atHandle.dispose();

  const d=doorway(1),l=d.leaves[0];l.angle=1.2;
  for(let i=0;i<600;i++)d.tick(1/120,.32,.08);
  assert.ok(l.angle>.1 && !d.blocks(.32,.08,.215),"closing panel must wait for the pedestrian");
  for(let i=0;i<900;i++)d.tick(1/120,.32,2);
  assert.equal(l.angle,0);assert.equal(l.omega,0);assert.ok(l.mesh.rotation.y===0);
  const parent=d.group.parent;d.dispose();assert.equal(parent.children.length,0);
});
