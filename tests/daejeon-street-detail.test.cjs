const test=require("node:test"),assert=require("node:assert/strict");
const path=require("node:path"),fs=require("node:fs");
global.window={};
global.location={search:""};
// The CPU placement test does not render. Browser tests exercise the actual canvas and shaders.
global.document={createElement(){return {getContext:()=>new Proxy({
  createLinearGradient:()=>({addColorStop(){}}),
  getImageData:()=>({data:new Uint8Array(0)})
},{get:(o,k)=>o[k]||(()=>{})})};}};
const T=require("../three.min.js");
require("../daejeon-city-facades.js");
require("../city-hardware.js");
require("../daejeon-street-detail.js");
const C=window.KaistDaejeonBuildingKit={CELL:{shopPair:0,store:1,store2:2,shutter:3,houseWin:4}};
window.KaistCrownTwigs=()=>({geometry:new T.PlaneGeometry(),material:new T.MeshLambertMaterial()});
function world(tier="high"){
  const K={T,tier,scene:new T.Scene(),walkHeightAt:()=>0,buildingAt:()=>false,roadAt:()=>false};
  const detail=window.KaistStreetDetail(K);
  return {K,detail,meshes:K.scene.children[0].children};
}
function face(changes={}){
  return {e:{x:0,z:0,ux:1,uz:0,nx:0,nz:-1,length:16},
    bays:4,eg:0,eG:4,eU:3,floors:5,seed:0,upper:C.CELL.shopPair,lower:C.CELL.store,...changes};
}
function validate(meshes){
  for(const m of meshes){
    assert(m.count<=m.instanceMatrix.count);
    assert.equal(m.visible,m.count>0);
    if(!m.count)continue;
    assert(m.instanceMatrix.array.subarray(0,m.count*16).every(Number.isFinite),m.name);
    assert(m.instanceColor.array.subarray(0,m.count*3).every(Number.isFinite),m.name);
  }
}
test("sloped bay grid stays deterministic, respects sign levels and clears when the tile leaves",()=>{
  const {meshes,detail}=world();
  const source={detailFaces:[face({eg:-.72,signed:new Set([2,3,4,5])})]};
  function run(x){
    detail.reset(x,-5);detail.collect(source,-1,16);detail.flush();
    validate(meshes);
    return meshes[0].instanceMatrix.array.slice(0,meshes[0].count*16);
  }
  const a=run(8);
  assert(a.length>0);assert.equal(detail.stats.units,0);
  assert.equal(run(500).length,0);
  assert.deepEqual(run(8),a);
});
test("a dense street is bounded and preserves reviewed facades",()=>{
  for(const tier of ["mid","high"]){
    const {detail,meshes}=world(tier);
    detail.reset(0,-8);
    detail.collect({b:{style:"shop"},review:{}},0,20);
    detail.collect({b:{style:"tower"},ty:"model"},0,20);
    detail.flush();
    assert(meshes.every(m=>m.count===0));
    detail.reset(0,-8);
    for(let i=0;i<200;i++)detail.collect({detailFaces:[face({seed:i})]},0,16);
    detail.flush();validate(meshes);
    assert(meshes[0].count>=meshes[0].instanceMatrix.count-25);
  }
});
test("indexed hardware uses separate paint and metal finishes, with a cheaper distance level",()=>{
  const {detail,meshes}=world();
  const fan=meshes.find(m=>m.name==="daejeon-condensers");
  const canopy=meshes.find(m=>m.name==="daejeon-canopies");
  assert.equal(fan.material,canopy.material);
  for(const m of [fan,canopy,meshes.find(m=>m.name==="daejeon-rails")]){
    const g=m.geometry,{position,normal,color,paint}=g.attributes;
    assert(normal.array instanceof Int16Array && normal.normalized);
    assert(color.array instanceof Uint16Array && color.normalized);
    assert(paint.array instanceof Uint8Array && paint.normalized);
    assert(g.index.array.every(i=>i<position.count));
    assert.equal(paint.count,position.count);
    assert(new Set(Array.from({length:paint.count},(_,i)=>paint.getX(i))).size>=2);
    assert(position.array.every(Number.isFinite));
    assert(Number.isFinite(g.boundingSphere.radius));
  }
  const block={detailFaces:[face({bays:8,floors:6,e:{x:0,z:0,ux:1,uz:0,nx:0,nz:-1,length:28}})]};
  function run(z){
    detail.reset(10,z);detail.collect(block,0,20);detail.flush();
    validate(meshes);
    for(const m of meshes)if(m.count)assert(Number.isFinite(m.boundingSphere.radius));
    return {...detail.stats};
  }
  const near=run(-6),middle=run(-45),far=run(-160);
  assert(near.detailedUnits>0 && near.detailedAwnings>0);
  assert(middle.units===near.units && middle.detailedUnits===0 && middle.detailedAwnings===0);
  assert.equal(far.walls,0);
  assert.deepEqual(run(-6),near);
});
test("alternate route skips occupied verges and keeps hardware outside roads",()=>{
  const {K,detail,meshes}=world();
  K.cityWalk={heightAt:()=>0,blocked:(x,z)=>z>0,stream:{
    forNearbyStreets(x,z,cb){cb({ax:0,az:0,dx:80,dz:0,len2:6400,half:4});},
    driveRoadAt:(x,z)=>Math.abs(z)<=4
  }};
  detail.reset(40,0);detail.flush();validate(meshes);
  assert(detail.stats.lamps>0 && detail.stats.streetTrees>0);
  const posts=meshes.find(m=>m.name==="daejeon-hardware");
  for(let i=0;i<posts.count;i++)assert(posts.instanceMatrix.array[i*16+14]<-4);
  K.cityWalk.blocked=()=>true;
  detail.reset(40,0);detail.flush();assert(meshes.every(m=>!m.visible));
});
test("all published chunks produce bounded, finite detail at source footprints",
  {skip:!process.env.DAEJEON_DATA},()=>{
    const root=process.env.DAEJEON_DATA;
    const manifest=JSON.parse(fs.readFileSync(path.join(root,"manifest.json")));
    const {detail,meshes}=world();
    let chunks=0,buildings=0,sites=0;
    for(const region of manifest.regions)for(const row of region.chunks){
      const tile=JSON.parse(fs.readFileSync(path.join(root,row.file)));
      // Sweep each 500 m cell in a grid. Flat datum isolates placement from the
      // separate DEM and draping tests. Every source outline enters the collector.
      const [x,z]=row.bounds,cells=new Map();
      for(const b of tile.b){
        const [a,c]=b.p[0],key=Math.floor((a-x)/100)+","+Math.floor((c-z)/100);
        if(!cells.has(key))cells.set(key,[]);
        cells.get(key).push(b);buildings++;
      }
      for(const [key,list] of cells){
        const [i,j]=key.split(",").map(Number);
        detail.reset(x+i*100+50,z+j*100+50);
        for(const b of list)detail.collect(b,0,b.h);
        detail.flush();validate(meshes);sites++;
      }
      chunks++;
    }
    assert.equal(chunks,manifest.coverage.published);assert.equal(buildings,manifest.coverage.buildings);
    console.log({chunks,buildings,sites});
  });

test("ordinary city tiles retain valid bay grids after building classification",
  {skip:!process.env.DAEJEON_DATA},()=>{
    require("../daejeon-building-kit.js");
    require("../daejeon-buildings.js");
    const root=path.join(__dirname,"../content/daejeon");
    const index=JSON.parse(fs.readFileSync(path.join(root,"index.json")));
    const {K,detail,meshes}=world();
    K.citySurfaces={details:detail};
    let buildings=0,walls=0,tiles=0;
    for(const key of index.keys){
      const {b,s}=JSON.parse(fs.readFileSync(path.join(root,"tiles",key+".json")));
      // A known gentle slope exercises facade grading independently of the DEM.
      const tile=window.KaistDaejeonBuildings(K,b,(x,z)=>x*.013+z*.005,true,s);
      const cells=new Map();
      for(const item of tile.buildings){
        buildings++;
        const [a,c]=item.p[0],cell=Math.floor(a/100)+","+Math.floor(c/100);
        if(!cells.has(cell))cells.set(cell,[]);
        cells.get(cell).push(item);
        for(const f of item.detailFaces||[]){
          if(!Number.isFinite(f.eg+f.eG+f.eU+f.bays+f.floors) || !(f.bays>=1))throw Error(key);
          walls++;
        }
      }
      for(const [cell,list] of cells){
        const [i,j]=cell.split(",").map(Number);
        detail.reset(i*100+50,j*100+50);
        for(const item of list)detail.collect(item,item.y0,item.top);
        detail.flush();validate(meshes);
      }
      tile.mesh.traverse(obj=>obj.geometry?.dispose());
      tiles++;
    }
    assert.equal(tiles,index.keys.length);assert(walls>0);console.log({tiles,buildings,walls});
  });
