const assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const zlib=require("node:zlib"),crypto=require("node:crypto"),T=require("../three.min.js");
const root=path.resolve(__dirname,"..");
const file=f=>fs.readFileSync(path.join(root,f));
const info=JSON.parse(file("content/city/daejeon-dem-sources.json"));
const packed=file("content/city/daejeon-dem.bin.gz"),raw=zlib.gunzipSync(packed);
assert.equal(crypto.createHash("sha256").update(raw).digest("hex"),info.uncompressedSha256);
const url="https://unit.test/game/daejeon-terrain.js?v=test";
let loads=0;
const ctx={window:{},document:{currentScript:{src:url}},URL,Response,Blob,DecompressionStream,fetch:async u=>{
  assert.equal(u.href,"https://unit.test/game/content/city/daejeon-dem.bin.gz?v=test");
  loads++;return loads===1?new Response(null,{status:503}):new Response(packed);
}};
vm.runInNewContext(file("daejeon-terrain.js").toString(),ctx);
const api=ctx.window.KaistCityTerrain;
const approx=(a,b,eps=2e-3)=>assert.ok(Math.abs(a-b)<=eps,JSON.stringify({a,b,eps}));
(async()=>{
  await assert.rejects(api.load(),/503/);
  const [dem,again]=await Promise.all([api.load(),api.load()]);
  assert.equal(dem,again);assert.equal(loads,2);assert.equal(dem.spacing,48);
  assert.deepEqual([...dem.origin],[127.361,36.37]);assert.deepEqual([...dem.bounds],info.bounds);
  assert.throws(()=>api.decode(new ArrayBuffer(10)),/header/);
  assert.equal(dem.elevation(info.bounds[2]+1,info.bounds[3]),null);
  const campus=JSON.parse(file("campus.json")), {grid}=JSON.parse(file("content/districts/map.json"));
  const [west,north,east,south]=grid.bounds,base=campus.hm.base ?? Math.floor(Math.min(...campus.hm.v));
  assert.equal(base,35);
  const campusHeight=(x,z)=>10+.0002*x+.002*z;
  const K={T,BASE:base,bounds:grid.bounds,D:{hm:{n:grid.cols,rows:grid.rows}},hAt:campusHeight};
  const heightAt=dem.bind(K);
  K.hAt=heightAt; // Binding captures the previous sampler even if the world replaces its function.
  for(const [x,z] of [[west,north],[east,south],[0,0],[west,22],[200,south]])assert.equal(heightAt(x,z),campusHeight(x,z));
  assert.equal(dem.createGround(K,[west+1,north+1,east-1,south-1],heightAt),null);
  // The edge collar must start at the existing terrain on both straight edges and corners.
  for(const [x,z] of [[west,0],[east,south],[30,north],[east,140]])
    approx(heightAt(x+(x===west?-.001:x===east?.001:0),z+(z===north?-.001:z===south?.001:0)),campusHeight(x,z),.01);

  const station=[6303.4,3735.6,6811.3,4233.9], adjacent=[6811.3,3735.6,7319.2,4233.9];
  approx(dem.elevation(6557.35,3984.75),55.0140625,1e-5);approx(heightAt(6557.35,3984.75),55.0140625-base);
  // Southern tile 86_305 has 236 source buildings and was entirely beyond the old DEM.
  const southern=[9350.9,19681.4,9858.8,20179.7];
  const manifest=JSON.parse(file("content/daejeon/manifest.json"));
  for(const region of manifest.regions) for(const tile of region.chunks){
    const [l,t,r,b]=tile.bounds;
    assert.ok(dem.contains(l,t) && dem.contains(r,b), "DEM does not cover "+tile.file);
    const chunk=JSON.parse(file("content/daejeon/"+tile.file));
    for (const feature of [...chunk.r,...chunk.b]) {
      assert.ok(feature.p.every(([x,z])=>dem.contains(x,z)), "Feature outside DEM: "+feature.id);
    }
  }
  assert.ok(dem.contains(southern[0],southern[1]) && dem.contains(southern[2],southern[3]));
  const masks=[station,adjacent,southern,[east-35,south-25,east+108,south+103]];
  let triangles=0;
  function validate(bounds) {
    const mesh=dem.createGround(K,bounds,heightAt);
    assert.ok(mesh);const a=mesh.geometry.attributes.position,idx=mesh.geometry.index.array;
    const seam=[];
    for(let i=0;i<a.count;i++)if(Math.abs(a.getX(i)-station[2])<.0005)seam.push([a.getZ(i),a.getY(i)]);
    for(let i=0;i<idx.length;i+=3){
      let x=0,y=0,z=0;
      for(const id of [idx[i],idx[i+1],idx[i+2]]){x+=a.getX(id)/3;y+=a.getY(id)/3;z+=a.getZ(id)/3;}
      assert.ok(!(x>west&&x<east&&z>north&&z<south));
      assert.ok(x>bounds[0]-.001&&x<bounds[2]+.001&&z>bounds[1]-.001&&z<bounds[3]+.001);
      approx(y,heightAt(x,z));triangles++;
    }
    const scene=new T.Scene();scene.add(mesh);
    let freed=0;mesh.geometry.addEventListener("dispose",()=>freed++);mesh.material.addEventListener("dispose",()=>freed++);
    dem.disposeGround(mesh);assert.equal(freed,2);assert.equal(scene.children.length,0);
    return seam.sort((a,b)=>a[0]-b[0]);
  }
  const [left,right]=masks.map(validate);assert.ok(left.length>10);assert.deepEqual(left,right);
  console.log("DEM verified:",Object.keys(info.tileSha256).length,"source tiles,",info.cols*info.rows,"posts,",triangles,"triangle centroids and",left.length,"shared edge vertices");
})().catch(e=>{console.error(e);process.exitCode=1;});
