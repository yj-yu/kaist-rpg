// Drive from the surveyed eastern approach, over 79:274:8, to the western carriageway.
const assert=require("node:assert/strict");
module.exports=async({browser,base})=>{
  const page=await browser.newPage({viewport:{width:520,height:390}});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  try{
    await page.addInitScript(()=>{
      localStorage.setItem("kaist.worldLetter.v1","1");
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>{if(cb.name==="frame"){window.bridgeFrame=cb;return 0;}return raf(cb);};
    });
    await page.goto(base+"?city=daejeon-station&gfx=low&avatar=classic&play=off",{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.player?.inCity,null,{timeout:120000});
    const result=await page.evaluate(async()=>{
      const K=__g,V=K.vehicles,P=K.player,city=K.cityWalk;
      const car=V.fleet.find(v=>v.city);
      if(!car)throw Error("Station car failed to spawn");
      K.closeCard();K.renderer.render=()=>{};
      let now=performance.now();performance.now=()=>now;
      const frame=()=>window.bridgeFrame(now+=1000/60);
      const key=(type,code)=>{
        const e=new KeyboardEvent(type,{code,bubbles:true});
        Object.defineProperty(e,"timeStamp",{value:now});document.body.dispatchEvent(e);
      };
      key("keydown","KeyE");key("keyup","KeyE");
      for(let i=0;i<500 && V.active!==car;i++)frame();
      if(V.active!==car)throw Error("Unable to board the district car");
      const chunk=await(await fetch("content/daejeon/chunks/79_274.json")).json();
      const bridge=chunk.r.find(r=>r.id==="kr:r:79:274:8");
      const [west,east]=bridge.p,len=Math.hypot(west[0]-east[0],west[1]-east[1]);
      const ux=(west[0]-east[0])/len,uz=(west[1]-east[1])/len;
      city.stream.update(...east);await city.stream.whenIdle();
      const ground=(await window.KaistCityTerrain.load()).bind(K);
      const reference=window.KaistDaejeonRoads(K,[bridge],ground,false);
      // Start clear of the abutment. From here physics advances through ordinary throttle input.
      car.x=east[0]-ux*8; car.z=east[1]-uz*8; car.yaw=Math.atan2(ux,uz);
      car.mesh.position.set(car.x,ground(car.x,car.z)+.035,car.z);car.mesh.rotation.y=car.yaw;
      P.pos.copy(car.mesh.position);
      key("keydown","KeyW");
      let span=-8,samples=0,maxError=0;
      for(let i=0;i<1600 && span<len+7;i++){
        frame();span=(car.x-east[0])*ux+(car.z-east[1])*uz;
        const hit=reference.at(car.x,car.z);
        if(hit){samples++;maxError=Math.max(maxError,Math.abs(car.mesh.position.y-.035-hit.surfaceY));}
      }
      key("keyup","KeyW");
      const id=city.stream.driveRoadAt(car.x,car.z)?.id;
      reference.mesh.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});
      return {length:len,travel:span+8,samples,maxError,exit:id};
    });
    console.log("district bridge drive",result);
    assert.ok(result.travel>result.length+14);
    assert.ok(result.samples>20);
    assert.ok(result.maxError<.02);
    assert.equal(result.exit,"kr:r:79:274:25");
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
};
