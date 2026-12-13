// Run against either tree with tests/run.js. DAEJEON_DATA points to the audited Pages build.
// Use ONLY=... (comma-separated names) to select cameras. No simulation, UI or post-capture edits.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const places = require("../content/daejeon/destinations.json").places;
const views = places.map(({id,x,z,route})=>{
  const [tx,tz]=route.points[1];
  return {id,x,z,bearing:Math.atan2(tx-x,z-tz)*180/Math.PI,street:process.env.STREET==="1"};
});
views.push({id:"dunsan-street",x:2620,z:1817.7,bearing:87,street:true},
  {id:"daeheung-street",x:5522.7,z:5231.8,bearing:-48,street:true},
  {id:"gung",x:-1162,z:796,bearing:89,campus:true},
  {id:"eoeun",x:-468,z:834,bearing:66,campus:true},
  {id:"station-entry",x:6659.5,z:4192.1,bearing:91,city:"daejeon-station"},
  {id:"dunsan-entry",x:2620,z:1817.7,bearing:90.29,city:"dunsan-tanbang"});
if(process.env.ENGINE_VIEWS)views.push(
  {id:"pond",x:110.4,z:230.8,bearing:103,campus:true,pitch:-4},
  {id:"dunsan-wet",x:2620,z:1817.7,bearing:87,street:true,wet:1,pitch:-4},
  {id:"daeheung-night",x:5522.7,z:5231.8,bearing:-48,street:true,wet:1,hour:21,pitch:0},
  {id:"gung-close",x:-1162,z:796,bearing:46,campus:true,pitch:18,fov:52});
module.exports=async({browser,base,out})=>{
  const {DAEJEON_DATA,ONLY,GFX="high",WIDTH="1280",HOUR="15",WEATHER="clear"}=process.env;
  const selected=views.filter(v=>ONLY?ONLY.split(",").includes(v.id):!v.city||v.city==="daejeon-station"||DAEJEON_DATA);
  assert(selected.length && (!ONLY||selected.length===ONLY.split(",").length));
  const errors=[];
  for(const v of selected){
    const page=await browser.newPage({viewport:{width:+WIDTH,height:Math.round(+WIDTH*9/16)},deviceScaleFactor:1});
    if(process.env.DEBUG_CITY){console.log(v.id,"start");page.on("console",m=>{if(m.type()!=="log")console.log(m.text().slice(0,330))});page.on("pageerror",e=>console.log(e.message));}
    page.on("pageerror",e=>errors.push(e.message));
    page.on("console",m=>{
      if(/shader error|GL_INVALID|invalid_operation|Daejeon tile failed|WebGLProgram:|Failed to compile|city model failed|Daejeon layer failed/i.test(m.text())){
        errors.push(m.text()); console.error(m.text().slice(0,1100));
      }
    });
    try{
      if(v.city&&DAEJEON_DATA)await page.route(/\/content\/daejeon\/(manifest|chunks\/-?\d+_-?\d+)\.json(?:\?|$)/,r=>{
        const file=new URL(r.request().url()).pathname.split("/daejeon/")[1];
        return r.fulfill({path:path.join(DAEJEON_DATA,file),contentType:"application/json"});
      });
      await page.addInitScript(hour=>{
        localStorage.setItem("kaist.worldLetter.v1","1");
        localStorage.setItem("kaist.worldclock.v1",JSON.stringify({minute:hour*60,speed:0}));
        let seed=9151;
        Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
        const raf=requestAnimationFrame;
        window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb);
      },v.hour??+HOUR);
      const month=v.street?"&month=6":"";
      await page.goto(base+"?server=off&avatar=classic&play=off&weather="+WEATHER+"&gfx="+GFX+month+(v.city?"&city="+v.city:""),{waitUntil:"commit"});
      if(process.env.DEBUG_CITY)console.log("navigated",await page.title());
      await page.waitForFunction(city=>window.__g?.player&&(!city||__g.player.inCity),v.city||null,{timeout:120000});
      const shot=await page.evaluate(async v=>{
        const k=__g,c=k.camera,r=k.renderer,p=k.player,{x,z}=v;
        if(v.city)await k.cityWalk.stream.whenIdle();
        else if(!v.campus&&!await k.daejeon.prepare(x,z))throw Error("City tile missing");
        await Promise.all([document.fonts.ready,k.ground.userData.ready,k.districtSurfaceReady,k.districtPaneReady,k.districtPhotosReady,k.districtSkyReady,k.citySurfaces?.ready]);
        const ground=v.city?k.cityWalk.heightAt(x,z):k.walkHeightAt(x,z);
        if(!Number.isFinite(ground))throw Error("Invalid ground");
        const y=ground+(v.eye??1.8),a=v.bearing*Math.PI/180;
        p.pos.set(x,ground,z);
        if(p.mesh)p.mesh.visible=false;
        c.position.set(x,y,z); c.fov=v.fov||58; c.updateProjectionMatrix();
        c.lookAt(x+Math.sin(a)*50,y+50*Math.tan((v.pitch??4)*Math.PI/180),z-Math.cos(a)*50);
        // Advance the game clock's lighting once while keeping NPCs and vehicles stationary.
        const light=k.frameHooks.find(fn=>String(fn).includes("duskFactor"));
        if(!light)throw Error("Missing daylight hook");
        light(.3,1000,.3);
        // Hold the same residual water film after rain in both builds.
        if(v.wet!==undefined)k.weather.wet=v.wet;
        k.followShadow(x,z);
        k.streamTick?.();
        if(v.street){
          // Update the same fixed seasonal layers in both runs. Avoid time-varying traffic.
          for(const layer of window.KaistDaejeonLayers){
            if(["ground","trees","street"].includes(layer.name)){
              layer.update?.({K:k,active:k.daejeon.active,now:1000,player:p});
            }
          }
        }
        for(const fn of k.frameHooks)if(fn.name==="updateNightLighting")fn(.016,1000,.016);
        if(k.renderWorld)k.renderWorld(c);else r.render(k.scene,c);
        const png=r.domElement.toDataURL("image/png").split(",")[1];
        return {png,view:{...v,position:c.position.toArray(),rotation:c.quaternion.toArray(),fov:c.fov,
          width:r.domElement.width,height:r.domElement.height,hour:k.clock.hour,gfx:k.tier,
          calls:r.info.render.calls,triangles:r.info.render.triangles,tiles:v.city?k.cityWalk.stream.stats:k.daejeon.active.size,
          textures:r.info.memory.textures,loaded:k.citySurfaces?.loaded,
          paint:k.cityWalk?.stream.paintStats,
          detail:k.citySurfaces?.details?.stats,sprays:window.KaistDaejeonTrees?.meshes?.twigs?.count,
          engine:k.T.REVISION,optics:k.renderWorld?.stats,weather:k.weather?.kind,wet:k.weather?.wet,
          pond:k.scene.getObjectByName("water-오리연못")?.material.uniforms.hasReflection.value,
          gl:r.getContext().getError()}};
      },v);
      assert.deepEqual(errors,[]);
      assert.equal(shot.view.gl,0);
      if(shot.view.loaded){
        assert.equal(shot.view.loaded.daylight,true);
        if(GFX!=="low")assert(shot.view.loaded.asphalt && shot.view.loaded.concrete);
      }
      if(v.city)assert.equal(shot.view.tiles.failed,0);
      fs.writeFileSync(path.join(out,v.id+".png"),Buffer.from(shot.png,"base64"));
      fs.writeFileSync(path.join(out,v.id+".json"),JSON.stringify(shot.view,null,2));
      console.log(v.id,shot.view.position,shot.view.calls,shot.view.triangles,shot.view.loaded);
    }finally{await page.close();}
  }
};
