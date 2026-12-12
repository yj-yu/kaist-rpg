const assert=require("node:assert/strict");
const fs=require("node:fs");

module.exports=async ({browser,base,out})=>{
  const page=await browser.newPage({viewport:{width:760,height:480}});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text()+" "+m.location().url);});
  await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
  await page.route("https://api.open-meteo.com/**",r=>r.fulfill({json:{current:{weather_code:0,temperature_2m:12}}}));
  await page.goto(base+"?gfx=low&area=gung",{waitUntil:"commit"});
  await page.waitForFunction(()=>window.__g?.districtMeshes,null,{timeout:120000});
  const result=await page.evaluate(async()=>{
    const k=__g;await k.ground.userData.ready;
    const materialsLoaded=await k.districtSurfaceReady;
    const town=k.buildings.filter(o=>o.b.district!=null);
    const probe=(name)=>{const b=town.find(o=>o.b.n===name);return !!b&&k.buildingAt(...b.b.c)?.b.n===name;};
    const detailSectors=k.scene.children.filter(o=>o.isLOD && o.name.startsWith("district-buildings-"));
    const storefronts=new Set();
    for(const sector of detailSectors){
      for(const tile of sector.levels[0].object.geometry.getAttribute("tileId").array)if(tile>=44 && tile<52)storefronts.add(tile);
    }
    const farTriangles=detailSectors.reduce((n,o)=>n+o.levels[1].object.geometry.index.count/3,0);
    const patchTerrain=k.ground.children.reduce((n,m)=>n+m.geometry.index.count,0);
    const draw=k.districtMeshes.reduce((n,m)=>n+m.geometry.index.count/3,0);
    const elevations=town.filter(o=>o.b.elevation);
    const checked=elevations.every(({b})=>{
      const e=b.elevation;
      return b.p[e.edge] && e.rows.length===e.sills.length && e.rows.length<=b.fl &&
        e.rows.every(row=>row.length%2===0 && row.every((x,i)=>x>=0 && x<=100 && (!i || x>=row[i-1]))) &&
        e.sills.every(([lo,hi])=>lo>=0 && hi<=100 && lo<hi);
    });
    return {materialsLoaded,storefronts:storefronts.size,scannedFascias:elevations.filter(o=>o.b.elevation.fasciaScan).length,farTriangles,elevations:[0,1].map(d=>elevations.filter(o=>o.b.district===d).length),checked,fullTerrain:patchTerrain===k.ground.geometry.index.count,arrival:[k.player.pos.x,k.player.pos.z],bounds:k.bounds,counts:[0,1].map(d=>town.filter(o=>o.b.district===d).length),
      campus:k.buildings.filter(o=>o.b.in).length,landmarks:["유성구청","101","충남대학교 중앙도서관 (N1)"].map(probe),
      roads:[[-1213.4,833.8],[-1116.7,792.8]].map(([x,z])=>[k.roadAt(x,z)?.type,!!k.buildingAt(x,z)]),
      streetModels:town.filter(o=>o.b.streetModel).map(o=>[o.b.streetModel,o.b.fl]).sort(),
      clearStarts:Object.values(k.D.districtStarts).every(s=>!k.buildingAt(s.x,s.z)),
      signs:k.D.districtSigns.length,triangles:draw};
  });
  console.log(JSON.stringify(result));assert.equal(result.campus,171);assert(Math.hypot(result.arrival[0]+973,result.arrival[1]-791)<18);
  assert(result.clearStarts && result.fullTerrain && result.checked && result.materialsLoaded);
  assert.equal(result.storefronts,8);assert(result.scannedFascias>=200);
  assert(result.elevations[0]>=190 && result.elevations[1]>=580);
  assert(result.farTriangles>0 && result.farTriangles<result.triangles*.55);
  assert.deepEqual(result.streetModels,[["annyeong",2],["eoeun-corner",3],["gym-red",7],["rodeo-corner",5]]);
  assert(result.counts.every(n=>n>300));assert(result.landmarks.every(Boolean));
  assert(result.roads.every(([t,blocked])=>t==="residential"&&!blocked));
  assert(result.signs>40 && result.triangles<150000);
  for(const [name,x,z,tx,tz,eye,look] of [
    ["gung18",-1161.93,795.98,-1161.2,780.9,2.5,5.0],["eoeun58",-330.63,694.85,-320.7,705,2.5,4.2],
    ["hanbit",-458,365,-405,335,3,20],["gung",-973,791,-986,805,2.1,5.3],
    ["gym",-972.8,906.3,-987,894,2.1,5.0],["annyeong",-463,833,-479,798,2.1,5.5],
    ["eoeun-alley",-605,889,-612,878,2.1,4.1],["cnu",-1424,856,-1302,777,5,8]
  ]){
    const jpg=await page.evaluate(([x,z,tx,tz,eye,look])=>{
      const k=__g,r=k.renderer,c=k.camera;k.frameHooks.length=0;
      k.scene.background.set("#c6d8e3");k.scene.fog.color.copy(k.scene.background);
      k.scene.children.find(o=>o.isAmbientLight).intensity=.45;r.toneMappingExposure=1.05;
      k.hemi.intensity=1.2;k.sun.intensity=2.1;k.followShadow(x,z);
      c.position.set(x,k.hAt(x,z)+eye,z);c.lookAt(tx,k.hAt(tx,tz)+look,tz);
      r.render(k.scene,c);return r.domElement.toDataURL("image/jpeg",.84).split(",")[1];
    },[x,z,tx,tz,eye,look]);
    fs.writeFileSync(out+"/"+name+".jpg",Buffer.from(jpg,"base64"));
  }
  assert.deepEqual(errors,[]);await page.close();
};
