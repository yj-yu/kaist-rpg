// Playwright/WebGL; DAEJEON_DATA can point to an audited station pilot export.
const fs = require("fs");
const path = require("path");
const assert = require("node:assert/strict");

module.exports = async ({browser,base,out}) => {
  const page=await browser.newPage({viewport:{width:800,height:500}});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const dir=process.env.DAEJEON_DATA || path.join(__dirname,"../content/daejeon");
  const actual=fs.existsSync(path.join(dir,"manifest.json"));
  const blobs={},records=[];
  if(!actual){
    for(let tz=272;tz<=274;tz++)for(let tx=79;tx<=81;tx++){
      const x=tx*500,z=tz*500,file="chunks/"+tx+"_"+tz+".json";
      records.push({tx,tz,file,bounds:[x,z,x+500,z+500]});
      blobs[file]={b:[{id:"b"+tx+tz,h:8,p:[[x+20,z+20],[x+38,z+20],[x+38,z+40],[x+20,z+40]],c:[x+29,z+30]}],
        r:[{t:"primary",p:[[x,z+55],[x+500,z+55]],tags:{width:7}}],signs:[]};
    }
    blobs["manifest.json"]={schema:1,regions:[{chunks:records}]};
  }
  const read=file=>actual?fs.readFileSync(path.join(dir,file),"utf8"):JSON.stringify(blobs[file]);
  // Route only the pilot's nine records, even when a staging directory covers all Daejeon.
  const manifest=JSON.parse(read("manifest.json"));
  const pilot=manifest.regions.flatMap(r=>r.chunks).filter(r=>Math.abs(r.tx-80)<=1 && Math.abs(r.tz-273)<=1);
  assert.equal(pilot.length,9,"station pilot 3x3");
  const center=pilot.find(r=>r.tx===80 && r.tz===273);
  const chunk=JSON.parse(read(center.file)), b=center.bounds;
  const [cx,cz]=[(b[0]+b[2])/2,(b[1]+b[3])/2];
  await page.route("**/stream-test/**",async route=>{
    const name=new URL(route.request().url()).pathname.split("/stream-test/")[1];
    const body=name==="manifest.json"?JSON.stringify({...manifest,regions:[{chunks:pilot}]}):read(name);
    await route.fulfill({contentType:"application/json",body});
  });
  await page.goto(base+"index.html?gfx=low",{waitUntil:"commit"});
  await page.waitForFunction(()=>window.__g?.player,null,{timeout:90000});
  await page.addScriptTag({url:base+"daejeon-city-stream.js"});
  const maskPath=process.env.DAEJEON_MASK || path.join(__dirname,"../daejeon-city-mask.js");
  if(fs.existsSync(maskPath))await page.addScriptTag({path:maskPath});
  const demPath=process.env.DAEJEON_DEM_SCRIPT || path.join(__dirname,"../daejeon-terrain.js");
  const demData=process.env.DAEJEON_DEM_DATA || path.join(__dirname,"../content/city/daejeon-dem.bin.gz");
  const haveDem=fs.existsSync(demPath) && fs.existsSync(demData);
  if(haveDem){
    await page.route(/\/content\/city\/daejeon-dem\.bin\.gz(?:\?|$)/,r=>r.fulfill({path:demData,contentType:"application/octet-stream"}));
    await page.addScriptTag({path:demPath});
  }
  const result=await page.evaluate(async ({cx,cz,b,buildings,haveDem,actual})=>{
    const game=window.__g,T=game.T;
    const scene=new T.Scene();
    scene.background=new T.Color(0xc9deeb);
    scene.add(new T.HemisphereLight(0xf1f4ff,0xb0a290,1.2));
    const sun=new T.DirectionalLight(0xfff4e0,1.4);sun.position.set(300,550,100);scene.add(sun);
    const terrain=haveDem?await KaistCityTerrain.load():null;
    const heightAt=terrain?terrain.bind(game):()=>0;
    const cpu=[];
    const stream=await KaistCityStream.create({...game,scene,tier:"low"},{
      manifestURL:"stream-test/manifest.json",terrain,heightAt,mask:window.KaistCityMask || {filterChunk:chunk=>chunk}
    });
    const start=performance.now();
    stream.update(cx,cz);
    await stream.whenIdle();
    const warmupMs=performance.now()-start;
    const ready=stream.readyAt(cx,cz);
    const resident=stream.stats;
    let stationWedge;
    if(actual){
      // Centroid of the outside gap between road 80:273:0 and 80:274:2,
      // derived from their source end vertex, incident directions and 17.3 m widths.
      scene.updateMatrixWorld(true);
      const x=6661.8572,z=4197.3611;
      const ray=new T.Raycaster(new T.Vector3(x,2000,z),new T.Vector3(0,-1,0));
      const hits=ray.intersectObjects(scene.children,true);
      const top=hits[0];
      stationWedge={name:top?.object.name,clearance:top?.point.y-heightAt(x,z)};
    }
    // Source building kr:80:273:178 is a 20.5 m shop with SKRB roof index 1.
    function roofSample() {
      scene.updateMatrixWorld(true);
      const ray=new T.Raycaster(new T.Vector3(6342.3,2000,3988.5),new T.Vector3(0,-1,0));
      const [hit]=ray.intersectObjects(scene.children,true);
      return new T.Color().fromBufferAttribute(hit.object.geometry.getAttribute("color"),hit.face.a).getHex();
    }
    const nearRoof=actual?roofSample():null;
    const hit=buildings.some(row=>stream.buildingAt(...row.c)?.id===row.id);
    const camera=new T.PerspectiveCamera(55,800/500,1,3000);
    const y=heightAt(cx,cz);
    camera.position.set(cx+255,y+230,cz+280);camera.lookAt(cx,y+2,cz);
    for(let i=0;i<5;i++){
      const t=performance.now();game.renderer.render(scene,camera);cpu.push(performance.now()-t);
    }
    const calls=game.renderer.info.render.calls,triangles=game.renderer.info.render.triangles;
    const canvas=game.renderer.domElement;
    const picture=canvas.toDataURL("image/png").split(",")[1];
    // Approach a shared edge; neighbours are promoted without downloading another copy.
    stream.update(b[2]-10,cz);await stream.whenIdle();
    const edge=stream.stats,edgeReady=stream.readyAt(b[2]+1,cz);
    // Both points exceed the 20 m input throttle. Passing the promotion
    // distance back and forth should retain the near mesh until 220 m away.
    stream.update(b[2]-165,cz);await stream.whenIdle();
    const beforeTurns=stream.stats;
    for(let i=0;i<5;i++){
      stream.update(b[2]-195,cz);await stream.whenIdle();
      stream.update(b[2]-165,cz);await stream.whenIdle();
    }
    const afterTurns=stream.stats;
    stream.update(b[2]-230,cz);await stream.whenIdle();
    const demoted=!stream.readyAt(b[2]+1,cz),afterDeparture=stream.stats;
    let farRoof;
    if(actual){
      stream.update(b[2]+240,cz);await stream.whenIdle();
      farRoof=roofSample();
    }
    stream.update(-1e6,-1e6);await stream.whenIdle();
    const evicted=stream.stats,empty=!stream.buildingAt(...buildings[0].c);
    stream.update(cx,cz);stream.update(-1e6,-1e6);stream.update(cx,cz);
    await stream.whenIdle();
    const restored=stream.stats,again=stream.readyAt(cx,cz);
    stream.dispose();await stream.whenIdle();
    return {ready,resident,nearRoof,farRoof,stationWedge,hit,calls,triangles,picture,edge,edgeReady,beforeTurns,afterTurns,demoted,afterDeparture,evicted,empty,restored,again,
      final:stream.stats,groupReleased:!scene.getObjectByName("daejeon-city-stream"),warmupMs,cpu};
  },{cx,cz,b,buildings:chunk.b,haveDem,actual});
  fs.writeFileSync(path.join(out,"daejeon-station-stream.png"),Buffer.from(result.picture,"base64"));
  delete result.picture;
  console.log(JSON.stringify({actual,haveDem,actualMask:fs.existsSync(maskPath),...result}));
  assert.deepEqual(errors,[]);
  if(actual){
    assert.equal(result.nearRoof,0x4a7866);
    assert.equal(result.farRoof,result.nearRoof);
    assert.equal(result.stationWedge.name,"daejeon-road-joins");
    assert.ok(result.stationWedge.clearance>0);
    assert.ok(result.resident.junctionTriangles>0);
  }
  assert.equal(result.evicted.junctionTriangles,0);
  assert.equal(result.ready,true);
  assert.equal(result.hit,true);
  assert.equal(result.resident.resident,9);
  assert.equal(result.resident.near,1);
  assert.ok(result.calls>0 && result.calls<=(haveDem?19:10));
  assert.ok(result.triangles>0);
  assert.ok(result.edge.near>result.resident.near && result.edge.downloads===result.resident.downloads);
  assert.equal(result.edgeReady,true);
  assert.equal(result.afterTurns.builds,result.beforeTurns.builds);
  assert.equal(result.afterTurns.releases,result.beforeTurns.releases);
  assert.equal(result.afterTurns.downloads,result.beforeTurns.downloads);
  assert.equal(result.demoted,true);
  assert.ok(result.afterDeparture.releases>result.afterTurns.releases);
  assert.equal(result.evicted.geometry,0);
  assert.equal(result.empty,true);
  assert.equal(result.again,true);
  assert.equal(result.restored.resident,9);
  assert.equal(result.final.resident,0);
  assert.equal(result.groupReleased,true);
  await page.close();
};
