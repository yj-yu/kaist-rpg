const assert=require("node:assert/strict");
const {shops,gps,world,gameView}=require("../tools/streetview/cap.js");
const propose=require("../tools/streetview/project.cjs");
const targets=shops();
assert.equal(new Set(targets.map(t=>t.name)).size,targets.length);
for(const t of targets){
  const [x,z]=world(gps(t.x,t.z));
  assert(Math.hypot(x-t.x,z-t.z)<1e-7);
  assert(t.width>0&&t.height>0&&Number.isFinite(t.bearing));
}
const t=targets.find(t=>t.osm===476612781);
const r=gameView({...t,fov:80,panoId:"test"});
assert.equal(r.pano,"test");
assert(Math.abs(r.fov-50.534)<.001);
assert(Math.abs(360*Math.tan(Math.PI/12)/Math.tan(r.fov*Math.PI/360)-204)<1);
assert(propose(r).corners.every(([x,y])=>x>0&&x<1280&&y>0&&y<720));
assert.equal(propose({...r,bearing:r.bearing+180}),null);
assert.equal(propose({...r,fovAxis:"horizontal"}),null);
console.log("PASS",targets.length,"shop targets, projection, FOV, back-facing wall");

const wallPoint=require("../tools/streetview/wall-point.cjs");
for(const target of targets){
  const camera=gameView({...target,fov:105,panoId:"test"});
  const job=propose(camera);
  if(!job)continue;
  const [u,v,w,h]=job.estimated.rect;
  for(const [index,[px,py]] of job.corners.entries()){
    const measured=wallPoint(camera,px,py);
    assert(Math.abs(measured.offset-([u,w,w,u][index]*target.width))<1e-6);
    assert(Math.abs(measured.height-([h,h,v,v][index]*target.height))<1e-6);
  }
}
assert.equal(wallPoint({...r,bearing:r.bearing+180},640,360),null);
assert.equal(wallPoint(r,1281,0),null);
console.log("PASS inverse wall coordinates");
