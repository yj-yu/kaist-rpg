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
    const town=k.buildings.filter(o=>o.b.district!=null);
    const probe=(name)=>{const b=town.find(o=>o.b.n===name);return !!b&&k.buildingAt(...b.b.c)?.b.n===name;};
    const draw=k.districtMeshes.reduce((n,m)=>n+m.geometry.index.count/3,0);
    return {arrival:[k.player.pos.x,k.player.pos.z],bounds:k.bounds,counts:[0,1].map(d=>town.filter(o=>o.b.district===d).length),
      campus:k.buildings.filter(o=>o.b.in).length,landmarks:["유성구청","101","충남대학교 중앙도서관 (N1)"].map(probe),
      roads:[[-1213.4,833.8],[-1116.7,792.8]].map(([x,z])=>[k.roadAt(x,z)?.type,!!k.buildingAt(x,z)]),
      signs:k.D.districtSigns.length,triangles:draw};
  });
  console.log(JSON.stringify(result));assert.equal(result.campus,171);assert(Math.hypot(result.arrival[0]+973,result.arrival[1]-812)<18);
  assert(result.counts.every(n=>n>300));assert(result.landmarks.every(Boolean));
  assert(result.roads.every(([t,blocked])=>t==="residential"&&!blocked));
  assert(result.signs>40 && result.triangles<150000);
  for(const [name,x,z,tx,tz,eye,look] of [
    ["hanbit",-458,365,-405,335,3,20],["gung",-973,815,-973,790,2.2,2.8],["cnu",-1424,856,-1302,777,5,8]
  ]){
    const jpg=await page.evaluate(([x,z,tx,tz,eye,look])=>{
      const k=__g,r=k.renderer,c=k.camera;k.frameHooks.length=0;
      k.scene.background.set("#c6d8e3");k.scene.fog.color.copy(k.scene.background);
      k.hemi.intensity=1.2;k.sun.intensity=2.1;k.followShadow(x,z);
      c.position.set(x,k.hAt(x,z)+eye,z);c.lookAt(tx,k.hAt(tx,tz)+look,tz);
      r.render(k.scene,c);return r.domElement.toDataURL("image/jpeg",.84).split(",")[1];
    },[x,z,tx,tz,eye,look]);
    fs.writeFileSync(out+"/"+name+".jpg",Buffer.from(jpg,"base64"));
  }
  assert.deepEqual(errors,[]);await page.close();
};
