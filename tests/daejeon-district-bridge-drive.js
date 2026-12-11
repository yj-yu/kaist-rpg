// Drive from the surveyed eastern approach, over 79:274:8, to the western carriageway.
const assert=require("node:assert/strict");
module.exports=async({browser,base,out})=>{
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
      K.closeCard();const draw=K.renderer.render.bind(K.renderer);K.renderer.render=()=>{};
      let now=performance.now();performance.now=()=>now;
      const frame=()=>window.bridgeFrame(now+=1000/60);
      const key=(type,code)=>{
        const e=new KeyboardEvent(type,{code,bubbles:true});
        Object.defineProperty(e,"timeStamp",{value:now});document.body.dispatchEvent(e);
      };
      const ground=(await window.KaistCityTerrain.load()).bind(K);
      const station=P.pos.clone(),yaw=P.cam.yaw;
      const northwest=await(await fetch("content/daejeon/chunks/79_272.json")).json();
      const longBridge=northwest.r.find(r=>r.id==="kr:r:79:272:36");
      const [a,b]=longBridge.p, length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
      city.stream.update(...a);await city.stream.whenIdle();
      P.pos.set(a[0]-dx*2,ground(a[0]-dx*2,a[1]-dz*2),a[1]-dz*2);
      P.cam.yaw=Math.atan2(-dx,-dz);
      const longSurface=window.KaistDaejeonRoads(K,[longBridge],ground,false);
      let walked=-2,footError=0,clearance=0;
      key("keydown","KeyW");
      for(let i=0;i<3400 && walked<length+2;i++){
        frame();
        walked=(P.pos.x-a[0])*dx+(P.pos.z-a[1])*dz;
        const hit=longSurface.at(P.pos.x,P.pos.z);
        if(hit){footError=Math.max(footError,Math.abs(P.pos.y-hit.surfaceY));clearance=Math.max(clearance,P.pos.y-ground(P.pos.x,P.pos.z));}
        if(i%120===0)await city.stream.whenIdle();
      }
      key("keyup","KeyW");frame();
      longSurface.mesh.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});
      city.stream.update(station.x,station.z);await city.stream.whenIdle();
      P.pos.copy(station);P.cam.yaw=yaw;
      key("keydown","KeyE");key("keyup","KeyE");
      for(let i=0;i<500 && V.active!==car;i++)frame();
      if(V.active!==car)throw Error("Unable to board the district car");
      const chunk=await(await fetch("content/daejeon/chunks/79_274.json")).json();
      const bridge=chunk.r.find(r=>r.id==="kr:r:79:274:8");
      const [west,east]=bridge.p,len=Math.hypot(west[0]-east[0],west[1]-east[1]);
      const ux=(west[0]-east[0])/len,uz=(west[1]-east[1])/len;
      city.stream.update(...east);await city.stream.whenIdle();
      const reference=window.KaistDaejeonRoads(K,[bridge],ground,false);
      // Start clear of the abutment. From here physics advances through ordinary throttle input.
      car.x=east[0]-ux*8; car.z=east[1]-uz*8; car.yaw=Math.atan2(ux,uz);
      car.mesh.position.set(car.x,ground(car.x,car.z)+.035,car.z);car.mesh.rotation.y=car.yaw;
      P.pos.copy(car.mesh.position);
      key("keydown","KeyW");
      const rig=car.mesh.userData, half=(rig.track??(car.spec.width-.2))/2;
      const front=rig.frontAxle??car.spec.length*.24, rear=rig.rearAxle??-car.spec.length*.32;
      let span=-8,samples=0,axleSamples=0,maxAxleError=0,maxError=0;
      for(let i=0;i<1600 && span<len+7;i++){
        frame();span=(car.x-east[0])*ux+(car.z-east[1])*uz;
        const hit=reference.at(car.x,car.z);
        if(hit){
          samples++;maxError=Math.max(maxError,Math.abs(car.mesh.position.y-.035-hit.surfaceY));
          const wheel=(side,along)=>reference.at(car.x+Math.cos(car.yaw)*side+Math.sin(car.yaw)*along,
              car.z-Math.sin(car.yaw)*side+Math.cos(car.yaw)*along)?.surfaceY;
          const wheels=[wheel(-half,front),wheel(half,front),wheel(-half,rear),wheel(half,rear)];
          if(wheels.every(Number.isFinite)){
            const frontY=(wheels[0]+wheels[1])/2,rearY=(wheels[2]+wheels[3])/2;
            const y=rearY+(frontY-rearY)*(-rear/(front-rear));
            axleSamples++;maxAxleError=Math.max(maxAxleError,Math.abs(car.mesh.position.y-.035-y));
          }
        }
      }
      key("keyup","KeyW");
      const id=city.stream.driveRoadAt(car.x,car.z)?.id;
      reference.mesh.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});
      const route=[9,10,11,12,13].map(n=>chunk.r.find(r=>r.id==="kr:r:79:274:"+n));
      // Start eight metres before bridge 10. Follow the survey points with ordinary throttle.
      const [sx,sz]=route[1].p[0], approach=route[0].p[0];
      const approachLength=Math.hypot(approach[0]-sx,approach[1]-sz);
      car.x=sx+8*(approach[0]-sx)/approachLength;
      car.z=sz+8*(approach[1]-sz)/approachLength;
      car.speed=0; car.mesh.position.set(car.x,ground(car.x,car.z)+.035,car.z);
      P.pos.copy(car.mesh.position);
      city.stream.update(car.x,car.z);await city.stream.whenIdle();
      const crossed=[];
      let crossingImage;
      key("keydown","KeyW");
      for(const road of route){
        let [tx,tz]=road.p[1];
        if(road===route.at(-1)){
          const [ax,az]=road.p[0],distance=Math.hypot(tx-ax,tz-az);
          tx=ax+8*(tx-ax)/distance;tz=az+8*(tz-az)/distance;
        }
        let reached=false,frames=0;
        for(;frames<2000;frames++){
          const dx=tx-car.x,dz=tz-car.z;
          if(Math.hypot(dx,dz)<.75){reached=true;break;}
          car.yaw=Math.atan2(dx,dz);
          frame();
          if(road===route[3] && !crossingImage && Math.hypot(dx,dz)<17){
            draw(K.scene,K.camera);
            crossingImage=K.renderer.domElement.toDataURL("image/png").split(",")[1];
          }
        }
        if(!reached)throw Error("Unable to drive through "+road.id);
        crossed.push({id:road.id,frames});
      }
      key("keyup","KeyW");
      return {walked,footError,clearance,length:len,travel:span+8,samples,maxError,axleSamples,maxAxleError,exit:id,crossed,crossingImage};
    });
    assert.ok(result.crossingImage);
    require("node:fs").writeFileSync(require("node:path").join(out,"station-linked-bridges.png"),Buffer.from(result.crossingImage,"base64"));
    delete result.crossingImage;
    console.log("district bridge drive",result);
    assert.ok(result.travel>result.length+14);
    assert.ok(result.samples>20);
    assert.ok(result.walked>343 && result.footError<.01 && result.clearance>2);
    assert.ok(result.maxError<.12 && result.axleSamples>20 && result.maxAxleError<.01);
    assert.equal(result.exit,"kr:r:79:274:25");
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
};
