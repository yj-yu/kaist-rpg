// Exercise the published station road records with the real DEM and production tile mesh.
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm"), zlib = require("node:zlib");
const test = require("node:test"), T = require("../three.min.js");
const root = path.resolve(__dirname,".."), local = p => fs.readFileSync(path.join(root,p));
const host = "https://map.test/";
const ctx = {window:{}, document:{baseURI:host,currentScript:{src:host+"daejeon-terrain.js"}}, URL,performance,
  AbortController, console,requestAnimationFrame:setImmediate,
  fetch: async u => new Response(local(new URL(u).pathname.slice(1)))};
for(const p of ["daejeon-terrain.js","daejeon-roads.js","daejeon-city-mask.js","daejeon-city-stream.js"]){
  vm.runInNewContext(local(p).toString(),ctx,{filename:p});
}
const raw=zlib.gunzipSync(local("content/city/daejeon-dem.bin.gz"));
const dem=ctx.window.KaistCityTerrain.decode(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length));
const {grid}=JSON.parse(local("content/districts/map.json"));
const K={T,BASE:35,bounds:grid.bounds,D:{hm:{n:grid.cols,rows:grid.rows}},hAt:()=>0,tier:"low",scene:new T.Scene()};
const ground=dem.bind(K);

test("cars can follow both short bridges and their connecting road in either direction",async()=>{
  const roads=JSON.parse(local("content/daejeon/chunks/79_274.json")).r;
  const chain=[9,10,11,12,13].map(n=>roads.find(r=>r.id==="kr:r:79:274:"+n));
  assert.deepEqual(chain.map(r=>r.sourceFlags),[0,1,0,1,0]);
  for(let i=1;i<chain.length;i++)assert.deepEqual(chain[i-1].p.at(-1),chain[i].p[0]);
  const stream=await ctx.window.KaistCityStream.create(K,{
    manifestURL:host+"content/daejeon/manifest.json",mask:ctx.window.KaistCityMask,heightAt:ground
  });
  try{
    for(const reverse of [false,true]){
      let previous;
      for(const road of (reverse?[...chain].reverse():chain)){
        const ends=reverse?[...road.p].reverse():road.p;
        for(let k=1;k<ends.length;k++){
          const a=ends[k-1],b=ends[k],dx=b[0]-a[0],dz=b[1]-a[1];
          const n=Math.ceil(Math.hypot(dx,dz));
          for(let i=0;i<=n;i++){
            const x=a[0]+dx*i/n,z=a[1]+dz*i/n;
            stream.update(x,z);
            if(!stream.readyAt(x,z))await stream.whenIdle();
            previous=stream.walkHeightAt(x,z,previous);
            const hit=stream.driveRoadAt(x,z,road.id,previous);
            assert.equal(hit?.id,road.id,`missing drivable surface at ${x},${z}`);
            assert.equal(stream.footprintBuildingAt(x,z,Math.atan2(dx,dz),.92,2.15),null);
          }
        }
      }
    }
  }finally{stream.dispose();}
});

test("lane paint follows the drivable deck on both halves of each station bridge",()=>{
  for(const [tile,id] of [[272,36],[274,8]]){
    const road=JSON.parse(local("content/daejeon/chunks/79_"+tile+".json")).r.find(r=>r.id==="kr:r:79:"+tile+":"+id);
    const deck=ctx.window.KaistDaejeonRoads.roadData(T,[road],ground,true);
    const paint=[new T.Color("#e3b644"),new T.Color("#e5e2d9")];
    let samples=0,maxError=0;
    for(let i=0;i<deck.positions.length;i+=9){
      if(!paint.some(c=>c.r===deck.colors[i] && c.g===deck.colors[i+1]))continue;
      for(const weights of [[1,0,0],[0,1,0],[0,0,1],[1/3,1/3,1/3]]){
        const [x,y,z]=[0,1,2].map(axis=>weights.reduce((v,w,k)=>v+w*deck.positions[i+3*k+axis],0));
        const hit=deck.at(x,z);
        assert.ok(hit,"every marking lies on the bridge");
        maxError=Math.max(maxError,Math.abs(y-hit.surfaceY-.027));
        samples++;
      }
    }
    console.log(road.id,"paint samples",samples,"max offset error",maxError.toFixed(6),"m");
    assert.ok(samples>100 && maxError<.001);
  }
});

test("two surveyed spans have one rendered asphalt surface shared with walking and driving",async()=>{
  const stream=await ctx.window.KaistCityStream.create(K,{
    manifestURL:host+"content/daejeon/manifest.json",mask:ctx.window.KaistCityMask,heightAt:ground
  });
  try {
    for(const [tz,id,t] of [[272,36,.35],[274,8,.57]]) {
      const r=JSON.parse(local("content/daejeon/chunks/79_"+tz+".json")).r.find(r=>r.id==="kr:r:79:"+tz+":"+id);
      assert.equal(r.sourceFlags,1);assert.equal(r.p.length,2);
      const [a,b]=r.p, dx=b[0]-a[0], dz=b[1]-a[1], len=Math.hypot(dx,dz);
      const x=a[0]+dx*t-dz/len*1.5, z=a[1]+dz*t+dx/len*1.5;
      stream.update(x,z);await stream.whenIdle();
      assert.equal(stream.readyAt(x,z),true);
      const basic=ctx.window.KaistDaejeonRoads(K,[r],ground,false),deck=basic.at(x,z).surfaceY;
      const floor=ground(x,z);
      assert.ok(Math.abs(stream.walkHeightAt(x,z,deck)-deck)<1e-6);
      assert.equal(stream.driveRoadAt(x,z,r.id,deck)?.id,r.id);
      const mesh=K.scene.getObjectByName("daejeon-79,"+tz+"-near");
      const ray=new T.Raycaster(new T.Vector3(x,1000,z),new T.Vector3(0,-1,0));
      const heights=ray.intersectObject(mesh,false).map(hit=>hit.point.y);
      const matches=heights.filter(y=>Math.abs(y-deck)<.01);
      assert.equal(matches.length,1,"one deck triangle at an off-centre sample, outside the markings");
      const exteriorX=x-dz/len*(r.tags.width+1), exteriorZ=z+dx/len*(r.tags.width+1);
      assert.equal(stream.walkHeightAt(exteriorX,exteriorZ,deck),ground(exteriorX,exteriorZ));
      for(let step=0,previous=ground(...a);step<=80;step++){
        const px=a[0]+dx*step/80,pz=a[1]+dz*step/80;
        const road=basic.at(px,pz);
        assert.ok(road);
        const h=stream.walkHeightAt(px,pz,previous);
        assert.ok(Math.abs(h-road.surfaceY)<.01,JSON.stringify({id,step,px,pz,previous,ground:ground(px,pz),h,deck:road.surfaceY}));
        previous=h;
      }
      if(id===36){
        assert.ok(deck-floor>2);
        assert.equal(stream.walkHeightAt(x,z,floor),floor,"retain the lower level from underneath");
        assert.notEqual(stream.driveRoadAt(x,z,r.id,floor)?.id,r.id,"the deck cannot authorize driving under it");
        assert.ok(!heights.some(y=>Math.abs(y-floor)<.3),"the former draped road has been removed");
      }
      console.log(r.id,"length",len.toFixed(2),"deck minus DEM",(deck-floor).toFixed(2),"m");
      basic.mesh.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});
    }
    stream.update(-1e6,-1e6);await stream.whenIdle();
    assert.equal(stream.walkHeightAt(6046.03,3434.04),ground(6046.03,3434.04));
  } finally {stream.dispose();}
});
