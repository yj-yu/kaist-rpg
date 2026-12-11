const assert=require("node:assert/strict");
const path=require("node:path");

module.exports=async({browser,base,out})=>{
  for(const [mode,touch] of [["pc",false],["touch",true]]){
    const page=await browser.newPage({viewport:touch?{width:390,height:780}:{width:800,height:520},hasTouch:touch,isMobile:touch});
    const errors=[];page.on("pageerror",error=>errors.push(error.message));
    try{
      await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
      await page.goto(base+"?gfx=low&server=off&weather=off",{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.vehicles?.fleet?.length,{timeout:120000});
      await page.evaluate(()=>__g.closeCard());
      const dispatched=await page.evaluate(async()=>{
        const K=__g;
        K.renderer.setPixelRatio(.35);K.renderer.setSize(280,180,false);
        await K.ground.userData.ready;
        const hooks=K.frameHooks.splice(0);let now=performance.now();
        window.policeFrames=n=>{for(let i=0;i<n;i++){now+=1000/60;for(const hook of hooks)hook(1/60,now,1/60);}};
        const random=Math.random;
        try{Math.random=()=>0;K.wanted.report("theft",0);}finally{Math.random=random;}
        for(let i=0;i<240&&!K.wanted.units.length;i++)policeFrames(1);
        const unit=K.wanted.units[0],car=unit?.car;
        if(!car)return null;
        Object.assign(car,{x:168,z:-671,yaw:Math.atan2(123.7,31.9),mode:"patrol",speed:0,driver:true});
        car.occupant.visible=true;car.mesh.position.set(car.x,K.walkHeightAt(car.x,car.z)+.035,car.z);
        car.mesh.rotation.set(0,car.yaw,0);car.mesh.updateMatrixWorld(true);
        const side=car.mesh.userData.doorSide,handle=car.mesh.userData.handleZ;
        const c=Math.cos(car.yaw),s=Math.sin(car.yaw),across=side*(car.spec.width/2+.70);
        K.player.pos.set(car.x+c*across+s*handle,K.walkHeightAt(car.x+c*across+s*handle,car.z-s*across+c*handle),car.z-s*across+c*handle);
        policeFrames(2);
        return {model:car.modelId,driver:car.driver,unit:!!unit};
      });
      assert.deepEqual(dispatched,{model:"ioniq5police",driver:true,unit:true});
      if(touch)await page.locator("#b-act").tap();else await page.keyboard.press("e");
      await page.evaluate(()=>{for(let i=0;i<600&&__g.vehicles.active?.modelId!=="ioniq5police";i++)policeFrames(1);});
      const result=await page.evaluate(()=>({
        active:__g.vehicles.active?.modelId,
        officer:!!__g.wanted.units[0]?.officer,
        detached:__g.wanted.units[0]?.car===null,
        wanted:__g.wanted.level>0,
        driver:__g.vehicles.active?.driver
      }));
      // `driver` tracks the displaced NPC. The player-controlled vehicle is identified by `active`.
      assert.deepEqual(result,{active:"ioniq5police",officer:true,detached:true,wanted:true,driver:false});
      assert.deepEqual(errors,[]);
      await page.screenshot({path:path.join(out,"police-theft-"+mode+".png")});
    }finally{await page.close();}
  }
};
