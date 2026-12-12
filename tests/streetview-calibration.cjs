const assert=require("node:assert/strict");
const {shops,gps,world,gameView}=require("../tools/streetview/cap.js");
const propose=require("../tools/streetview/project.cjs");
const targets=shops();
{
  const fs=require("node:fs"),path=require("node:path");
  const {remaining}=require("../tools/streetview/cap.js");
  const folder=fs.mkdtempSync(path.join(require("node:os").tmpdir(),"district-cameras-"));
  try{
    const file=path.join(folder,"summary.json"),sample=targets[0];
    fs.writeFileSync(file,JSON.stringify({shots:[{...sample,panoId:"fixture"}]}));
    const all=remaining(file);
    assert.equal(all.length,require("../content/districts/map.json").b.length);
    assert.equal(new Set(all.map(v=>v.name)).size,all.length);
    assert(all.every(t=>t.width>0&&t.height>0&&Number.isFinite(t.x+t.z+t.bearing)));
    fs.writeFileSync(path.join(folder,sample.name+".jpg"),"fixture");
    const rest=remaining(file);
    assert.equal(rest.length,all.length-1);
    assert(!rest.some(t=>t.osm===sample.osm));
    assert.notEqual(rest[0].district,rest[1].district);
  }finally{fs.rmSync(folder,{recursive:true});}
}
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

// Both facades have enough visible area only with an off-centre crop.
// These are map estimates, not evidence of a usable or unobstructed photo.
const all=shops(true);
for(const osm of ["addr-3020012200104200008010455",683038366]){
  const target=all.find(t=>t.osm===osm),camera=gameView({...target,panoId:"test"});
  const job=propose(camera);
  assert(job);
  const [u,v,w,h]=job.estimated.rect;
  assert(Math.abs(u+w-1)>.01);
  assert(w-u>=.4-1e-10 && h-v>=.2-1e-10 && job.estimated.wallFraction>=.25);
  assert.equal(job.estimated.occlusionChecked,false);
  for(const [i,[x,y]] of job.corners.entries()){
    assert(x>=3 && x<=1277 && y>=3 && y<=690);
    const pos=wallPoint(camera,x,y);
    assert(Math.abs(pos.offset-[u,w,w,u][i]*target.width)<1e-6);
    assert(Math.abs(pos.height-[h,h,v,v][i]*target.height)<1e-6);
  }
}
console.log("PASS clipped facade crops on both sides of the district boundary");

const {frameWall}=require('../tools/streetview/cap.js');
const centered={mid:[3,-10],height:5,eye:2.5,width:4};
const pov=frameWall(centered,3,0);
assert.equal(pov.pan,0);
assert.equal(pov.tilt,0);
assert(pov.fov>55&&pov.fov<120);
assert.equal(frameWall(centered,-2,-10).pan,90);
assert.equal(frameWall(centered,3,-9).fov,120);
