// node tests/run.js tests/district-survey-views.js /tmp/neighborhoods
// GFX=low for a quick rendering pass. ONLY=gung-01,eoeun-01 for selected views.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = {window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../district-road-survey.js"),"utf8"),source);
const streets = source.window.KaistDistrictRoadSurvey.streets;
const picks = {
  gung: {"대학로151번길":[1,4,11,15,18],"궁동로":[2,9],"궁동로18번길":[0,10,20],"대학로155번길":[2,11],"농대로":[3,12],"궁동로14번길":[1]},
  eoeun: {"어은로51번길":[2,9,15,17],"어은로57번길":[0],"어은로42번길":[0,8,15],"어은로48번길":[1,7,13],"어은로52번길":[1,8],"어은로58번길":[2,7]}
};
const views = process.env.NAVER_VIEWS?JSON.parse(fs.readFileSync(process.env.NAVER_VIEWS)).shots:process.env.RODEO==="1"?require("./rodeo-cameras.cjs"):[];
const circuit=process.env.CIRCUIT==="1";
// Optional night diagnostics are never part of the reference panel.
// STILL=1 NIGHT_SHOPS=1 node tests/run.js tests/district-survey-views.js /tmp/night-shops
const nightShops=process.env.NIGHT_SHOPS==="1";
if(nightShops){
  assert(!circuit && !process.env.NAVER_VIEWS && process.env.RODEO!=="1" &&
    !process.env.ONLY && process.env.STILL==="1","Use the complete night shop set with STILL=1");
  const {panel}=require("../tools/streetview/paired-views.cjs");
  const {shops}=require("../tools/streetview/cap.js");
  const day=panel(shops(true),new Map(),true).shots;
  for(const osm of ["99e0ecdc-239d-46f2-9a00-85344c6da5b3",1531059559,484476107]){
    const camera=day.find(v=>v.osm===osm);
    assert(camera?.excludeFromVerifiedComparison && camera.kind==="map-estimate");
    views.push({...camera,name:"night-front-"+osm,road:camera.road+" 22시",hour:22});
  }
}else if(circuit){
  assert(!process.env.NAVER_VIEWS && process.env.RODEO!=="1","Use one camera set");
  for(const [road,points] of Object.entries(streets)){
    for(const [x,z,bearing,profile,pano,date] of points){
      views.push({name:"walk-"+String(views.length+1).padStart(3,"0"),road,x,z,bearing,
        profile,pano,date,eye:1.65,pitch:2,fov:58});
    }
  }
}else if(!process.env.NAVER_VIEWS && process.env.RODEO!=="1"){
  for(const [district,roads] of Object.entries(picks)){
    let i=0;
    for(const [road,indices] of Object.entries(roads)) for(const index of indices){
      const [x,z,bearing,profile,pano,date]=streets[road][index];
      const name=district+"-"+String(++i).padStart(2,"0");
      views.push({name,road,x,z,bearing,profile,pano,date,eye:1.75,pitch:Math.atan(.06)*180/Math.PI,fov:51});
    }
  }
  assert.equal(new Set(views.map(v=>v.pano)).size,30);
}
module.exports=async ({browser,base,out})=>{
  const gfx=process.env.GFX||"high", only=process.env.ONLY?.split(",");
  const chosen=views.filter(v=>!only||only.includes(v.name));
  assert(chosen.length && (!only||chosen.length===only.length),"Unknown or duplicate view");
  assert(chosen.every(v=>/^[A-Za-z0-9_-]+$/.test(v.name)));
  const wallAudit=chosen.every(v=>v.kind==="synthetic-wall");
  const preview=(circuit||wallAudit) && gfx==="low";
  const page=await browser.newPage({viewport:preview?{width:384,height:216}:{width:960,height:540}});
  const errors=[], shots=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text()+" "+m.location().url);});
  try {
    await page.addInitScript(night=>{
      if(night)localStorage.setItem("kaist.worldclock.v1",JSON.stringify({minute:1320,speed:0}));
      localStorage.setItem("kaist.worldLetter.v1","1");
      if(!location.search.includes("still=1"))return;
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb);
    },nightShops);
    await page.route("https://api.open-meteo.com/**",r=>r.fulfill({json:{current:{weather_code:0,temperature_2m:12}}}));
    await page.goto(base+"?city=off&play=off&avatar=classic&server=off&gfx="+gfx+(process.env.STILL==="1"?"&still=1":""),{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.districtMeshes,null,{timeout:180000});
    assert(await page.evaluate(async()=>{
      const k=__g;
      await k.ground.userData.ready;
      await document.fonts.ready;
      if(!await k.prepareMasonry())throw Error("Facade masonry missing");
      if(k.tier!=="low" && (!await k.districtPaneReady||!await k.districtSkyReady))throw Error("Street textures missing");
      if(!(await k.districtPhotosReady).every(Boolean))throw Error("Landmark textures missing");
      return k.districtSurfaceReady;
    }));
    if(process.env.REVIEW_WALLS)await require("./preview-street.cjs")(page,process.env.REVIEW_WALLS,chosen);
    if(wallAudit){
      const picks=await page.evaluate(rows=>rows.map(v=>v.options.findIndex(p=>
        !__g.buildingAt(p.x,p.z) && __g.waterAt(p.x,p.z)===null)),chosen);
      chosen.forEach((v,i)=>{
        assert(picks[i]>=0,"No accessible camera for "+v.name);
        Object.assign(v,v.options[picks[i]]);
        delete v.options;
      });
    }
    if(circuit||wallAudit)fs.writeFileSync(path.join(out,"frames.jsonl"),"");
    for(const v of chosen){
      const {jpg,...metrics}=await page.evaluate(async ({v,preview,nightShops})=>{
        const k=__g, {x,z,eye,bearing,pitch,fov}=v;
        k.player.pos.x=x;k.player.pos.z=z;
        for(let i=0;i<2;i++)await new Promise(requestAnimationFrame);
        const c=new k.T.PerspectiveCamera(fov,16/9,.1,preview?230:2000);
        const h=bearing*Math.PI/180,y=k.hAt(x,z)+eye;
        c.position.set(x,y,z);c.lookAt(x+Math.sin(h),y+Math.tan(pitch*Math.PI/180),z-Math.cos(h));
        if(nightShops){
          k.camera.position.copy(c.position);
          k.clock.setTime(v.hour);
          for(const name of ["updateWorldClock","updateStreetTables","updateNightLighting"]){
            const hook=k.frameHooks.find(h=>h.name===name);
            if(!hook)throw Error("Missing "+name);
            hook(.3,1000,.3);
          }
          if(!k.clock.night || k.sun.intensity>.06 || k.clock.hour!==22)
            throw Error("Night lighting was not applied");
        }
        k.player.mesh.visible=false;k.followShadow(x,z);
        let nearbyProps=0;
        k.scene.traverse(o=>{
          if(o.userData.refreshForCamera){
            o.userData.refreshForCamera(c);
            if(o.name.startsWith("district-"))nearbyProps+=o.count;
          }
        });
        const r=k.renderer;k.renderWorld(c);
        return {jpg:r.domElement.toDataURL("image/jpeg",.95).split(",")[1],y,
          nearbyProps,insideBuilding:!!k.buildingAt(x,z),calls:r.info.render.calls,triangles:r.info.render.triangles};
      },{v,preview,nightShops});
      assert(Number.isFinite(metrics.y) && metrics.triangles>0 && jpg.length>1000,v.name);
      fs.writeFileSync(path.join(out,v.name+".jpg"),Buffer.from(jpg,"base64"));
      shots.push({...v,...metrics});
      // A GPU process may exit during a long circuit. Keep completed
      // camera metadata apart from the final report until checks pass.
      if(circuit||wallAudit)fs.appendFileSync(path.join(out,"frames.jsonl"),JSON.stringify(shots.at(-1))+"\n");
      console.log(v.name,v.road,metrics.insideBuilding?"check position":"ok");
    }
    fs.writeFileSync(path.join(out,"summary.json"),JSON.stringify({gfx,shots,errors},null,2));
    assert.deepEqual(errors,[]);
    assert.deepEqual(shots.filter(s=>s.insideBuilding).map(s=>s.name),[]);
  } finally { await page.close(); }
};
