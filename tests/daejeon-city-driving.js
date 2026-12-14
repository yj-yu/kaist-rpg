// Station road 80:274:2, projected source vertices in game metres.
// DAEJEON_DATA may point to the full Pages export for the same station trip.
const assert=require("node:assert/strict");
const fs=require("node:fs/promises"),path=require("node:path");
module.exports=async({browser,base})=>{
  const page=await browser.newPage({viewport:{width:640,height:430}});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  try{
    if(process.env.DAEJEON_DATA){
      await page.route("**/content/daejeon/**",async route=>{
        const name=new URL(route.request().url()).pathname.split("/content/daejeon/")[1];
        try{await route.fulfill({contentType:"application/json",body:await fs.readFile(path.join(process.env.DAEJEON_DATA,name))});}
        catch{await route.fulfill({status:404});}
      });
    }
    await page.addInitScript(()=>{
      localStorage.setItem("kaist.worldLetter.v1","1");
      localStorage.setItem("kaist.pos",'{"x":20,"z":30,"yaw":0.4}');
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>{if(cb.name==="frame"){window.cityDriveFrame=cb;return 0;}return raf(cb);};
    });
    await page.goto(base+"?city=daejeon-station&gfx=low&play=off",{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.player?.inCity,null,{timeout:120000});
    const result=await page.evaluate(async()=>{
      const K=__g,V=K.vehicles,P=K.player,city=K.cityWalk,car=V.fleet.find(v=>v.city);
      if(!car)throw Error("No explorer car beside the station entry");
      let now=performance.now();
      performance.now=()=>now;K.closeCard();K.renderer.render=()=>{};
      const frame=()=>window.cityDriveFrame(now+=1000/60);
      function key(type,code){
        const e=new KeyboardEvent(type,{code,bubbles:true});
        Object.defineProperty(e,"timeStamp",{value:now});document.body.dispatchEvent(e);
      }
      const interact=()=>{key("keydown","KeyE");key("keyup","KeyE");};
      const initialSave=localStorage.getItem("kaist.pos"),start=[car.x,car.z],prompt=V.prompt();
      const overlapping=V.cityOccupiedAt(P.pos.x,P.pos.z);
      interact();
      for(let i=0;i<600 && V.active!==car;i++)frame();
      if(V.active!==car)throw Error("Station car did not board");
      const wetness=K.weather.wet;
      function stop(wet){
        K.weather.wet=wet;
        car.x=start[0];car.z=start[1];car.speed=10;
        let peakPitch=0,mountError=0;
        for(let i=0;i<120 && car.speed;i++){
          V.drive(1/60,0,0,true);
          peakPitch=Math.max(peakPitch,Math.abs(car.bodyPitch));
          for(const {wheel,mount} of car.suspension){
            mountError=Math.max(mountError,Math.abs(wheel.position.length()-mount.length()));
          }
        }
        return {distance:Math.hypot(car.x-start[0],car.z-start[1]),speed:car.speed,peakPitch,mountError};
      }
      const dry=stop(0),wet=stop(1);
      K.weather.wet=wetness;
      car.x=start[0];car.z=start[1];car.bodyPitch=0;
      V.drive(0,0,0,false);
      const startTile=city.stream.manifest.regions.flatMap(r=>r.chunks).find(c=>start[0]>=c.bounds[0] && start[0]<c.bounds[2] && start[1]>=c.bounds[1] && start[1]<c.bounds[3]);
      // Follow the two actual centreline vertices with only the normal driving keys.
      const missed=[];let steer=0,peak=0,maxGroundError=0;
      key("keydown","KeyW");
      for(const [gx,gz] of [[6441.3,4283.7],[6401,4297.9]]){
        let i=0;
        for(;i<2400 && Math.hypot(gx-car.x,gz-car.z)>2.5;i++){
          const delta=Math.atan2(gx-car.x,gz-car.z)-car.yaw,error=Math.atan2(Math.sin(delta),Math.cos(delta));
          const next=Math.abs(error)<.02 ? 0 : Math.sign(error);
          if(next!==steer){
            if(steer)key("keyup",steer>0?"KeyA":"KeyD");
            if(next)key("keydown",next>0?"KeyA":"KeyD");
            steer=next;
          }
          frame();peak=Math.max(peak,car.speed);
          maxGroundError=Math.max(maxGroundError,Math.abs(car.mesh.position.y-.035-city.heightAt(car.x,car.z)));
          if(i%60===0)await city.stream.whenIdle();
          if(i>240 && !car.speed)break;
        }
        missed.push(Math.hypot(gx-car.x,gz-car.z));
      }
      key("keyup","KeyW");if(steer)key("keyup",steer>0?"KeyA":"KeyD");
      interact();const movingExitBlocked=V.active===car;
      key("keydown","Space");for(let i=0;i<180;i++)frame();key("keyup","Space");
      const distance=Math.hypot(car.x-start[0],car.z-start[1]),crossedTile=car.z>=startTile.bounds[3];
      // An unloaded boundary at the front bumper must stop the entire car intact.
      const actualReady=city.readyAt,bx=car.x,bz=car.z,initialHP=car.hp;
      const forward=(x,z)=>Math.sin(car.yaw)*(x-bx)+Math.cos(car.yaw)*(z-bz);
      city.readyAt=(x,z)=>actualReady(x,z) && forward(x,z)<6;
      key("keydown","KeyW");for(let i=0;i<180;i++)frame();key("keyup","KeyW");
      const boundary={distance:forward(car.x,car.z),speed:car.speed,hp:car.hp-initialHP,length:car.spec.length};
      city.readyAt=actualReady;
      // Both doors must remain closed if the surrounding ground is temporarily blocked.
      const actualBlocked=city.blocked;city.blocked=()=>true;interact();
      const noLanding=V.active===car;city.blocked=actualBlocked;interact();
      const exited=!V.active && !V.cityOccupiedAt(P.pos.x,P.pos.z) && !city.blocked(P.pos.x,P.pos.z);
      const exitError=Math.abs(P.pos.y-city.heightAt(P.pos.x,P.pos.z));
      const legacyHeightError=Math.abs(car.mesh.position.y-.035-K.walkHeightAt(car.x,car.z));
      // Face across the same surveyed carriageway to exercise its actual edge.
      interact();for(let i=0;i<600 && !V.active;i++)frame();
      if(V.active!==car)throw Error("Could not reboard the parked vehicle");
      car.yaw+=Math.PI/2;
      const ox=car.x,oz=car.z;
      key("keydown","KeyW");for(let i=0;i<240;i++)frame();key("keyup","KeyW");
      const offroad={distance:Math.hypot(car.x-ox,car.z-oz),speed:car.speed};
      // Find a real footprint corner missed by the old nine body probes.
      const record=city.stream.manifest.regions.flatMap(r=>r.chunks).find(c=>c.tx===80 && c.tz===274);
      const data=await (await fetch("content/daejeon/"+record.file)).json();
      let corner;
      for(const b of data.b){
        const [edgeX,edgeZ]=b.p.reduce((best,p)=>p[0]<best[0]?p:best);
        const x=edgeX-1,z=edgeZ+.86;
        if(!city.readyAt(x,z) || city.stream.footprintBuildingAt(x,z,0,1.05,2.4)?.id!==b.id)continue;
        if([-1.05,0,1.05].every(dx=>[-2.4,0,2.4].every(dz=>!city.stream.buildingAt(x+dx,z+dz)))){
          corner=b.id;break;
        }
      }
      dispatchEvent(new Event("pagehide"));
      return {prompt,overlapping,dry,wet,missed,peak,maxGroundError,distance,crossedTile,movingExitBlocked,boundary,
        noLanding,exited,exitError,legacyHeightError,offroad,corner,savePreserved:initialSave===localStorage.getItem("kaist.pos")};
    });
    console.log("Station drive",result);
    assert.match(result.prompt,/아반떼|Avante/i);assert(!result.overlapping);
    assert.equal(result.dry.speed,0);assert.equal(result.wet.speed,0);
    assert(result.dry.distance>3 && result.wet.distance>1.30*result.dry.distance);
    assert(result.dry.peakPitch>.01 && result.dry.peakPitch<.03 && result.dry.mountError<1e-6);
    assert(result.missed.every(d=>d<2.5));assert(result.crossedTile && result.distance>275 && result.peak>10);
    assert(result.maxGroundError<.12 && result.legacyHeightError>2);
    assert(result.movingExitBlocked && result.noLanding && result.exited && result.exitError<.05 && result.savePreserved);
    assert(result.boundary.distance>2 && result.boundary.distance+result.boundary.length*.49<6.04);
    assert.equal(result.boundary.speed,0);assert.equal(result.boundary.hp,0);
    assert(result.offroad.distance>1 && result.offroad.distance<20 && result.offroad.speed===0);
    assert(result.corner,"a surveyed building corner must intersect the car between point probes");
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
};
