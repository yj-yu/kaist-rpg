// Exercise day, wet roads, night, resource failure and tier-specific shader paths in actual WebGL.
// DAEJEON_DATA may point to the full, verified Pages archive for an all-district run.
const path=require("node:path"),assert=require("node:assert/strict");

module.exports=async({browser,base})=>{
  const data=process.env.DAEJEON_DATA;
  const starts=data?require("../content/daejeon/destinations.json").places:
    require("../content/daejeon/manifest.json").preview;
  for(const [tier,fallback] of [["mid",false],["low",false],["high",true]]){
    const page=await browser.newPage({viewport:{width:432,height:260},isMobile:tier==="low"});
    const errors=[],files=[];
    page.on("pageerror",err=>errors.push(err.message));
    page.on("console",m=>{
      if(/WebGLProgram:|GL_INVALID|INVALID_OPERATION|shader error/i.test(m.text())){
        errors.push(m.text());console.error(m.text().slice(0,1700));
      }
    });
    page.on("request",r=>{if(r.url().includes("/ground/city/"))files.push(path.basename(r.url()));});
    try{
      if(data)await page.route(/\/content\/daejeon\/(manifest|chunks\/-?\d+_-?\d+)\.json(?:\?|$)/,r=>{
        const file=new URL(r.request().url()).pathname.split("/daejeon/")[1];
        return r.fulfill({path:path.join(data,file),contentType:"application/json"});
      });
      if(fallback)await page.route("**/ground/city/*",r=>r.abort());
      await page.addInitScript(()=>{
        localStorage.setItem("kaist.worldLetter.v1","1");
        const raf=requestAnimationFrame;
        window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb);
      });
      await page.goto(base+"?city=daejeon-station&server=off&avatar=classic&play=off&gfx="+tier,{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.player?.inCity,null,{timeout:120000});
      const results=await page.evaluate(async starts=>{
        const k=__g,c=k.camera,r=k.renderer,stream=k.cityWalk.stream;
        await Promise.all([k.citySurfaces.ready,k.districtSkyReady,k.ground.userData.ready]);
        const sky=k.scene.getObjectByName("daejeon-day-sky");
        const world=k.scene.getObjectByName("daejeon-city-stream");
        const stats=[];
        for(const {id,x,z} of starts){
          stream.update(x,z);await stream.whenIdle();
          if(!stream.readyAt(x,z)||stream.stats.failed)throw Error("Stream failed at "+id);
          const y=k.cityWalk.heightAt(x,z);
          k.player.pos.set(x,y,z);
          c.position.set(x,y+1.8,z);c.lookAt(x+35,y+3,z);
          k.sun.intensity=2.2;k.followShadow(x,z);
          k.renderWorld(c);
          const code=r.getContext().getError();
          if(code)throw Error("WebGL "+code+" at "+id);
          const near=world.children.filter(m=>m.name.endsWith("-near"));
          const roads=near.reduce((n,m)=>{
            const a=m.geometry.getAttribute("cityFacade");
            for(let i=0;i<a.count;i++)if(a.getZ(i)<0)n++;
            return n;
          },0);
          stats.push({id,roads,visible:sky.visible,standard:!!near[0]?.material.isMeshStandardMaterial,
            paint:stream.paintStats && {...stream.paintStats}});
        }
        const x=k.player.pos.x,z=k.player.pos.z;
        function draw(){
          k.followShadow(x,z);k.renderWorld(c);
          return r.domElement.toDataURL();
        }
        const dry=draw();
        k.weather.wet=1;
        const wet=draw();
        k.sun.intensity=.05;
        const night=draw();
        return {stats,nightOff:!sky.visible,wetChanges:dry!==wet,nightChanges:night!==wet,
          loaded:k.citySurfaces.loaded,gl:r.getContext().getError()};
      },tier==="mid"?starts:starts.filter(p=>/station/.test(p.id)));
      assert(results.stats.length>0);
      assert(results.stats.every(s=>s.roads>0 && s.visible===!fallback && s.standard===(tier!=="low")));
      assert(results.stats.every(s=>tier==="low"?!s.paint:s.paint?.updates>0));
      if(tier!=="low"){
        assert(results.stats.some(s=>/station/.test(s.id)&&s.paint.spans>0));
        if(tier==="mid"&&data)assert(results.stats.some(s=>s.id==="dunsan-tanbang"&&s.paint.crossings>=4));
      }
      assert(results.nightOff && results.nightChanges);
      if(tier==="mid")assert(results.wetChanges);
      assert.equal(results.gl,0);
      assert.deepEqual(errors,[]);
      assert.equal(files.length,tier==="low"?1:3);
      assert(Object.values(results.loaded).every(ok=>ok===!fallback));
      console.log(tier,results.stats.length,"entries",results.loaded,"GL",results.gl);
    }finally{await page.close();}
  }
};
