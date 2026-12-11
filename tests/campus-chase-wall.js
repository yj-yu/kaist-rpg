const assert=require("node:assert/strict");
module.exports=async({browser,base})=>{
  for(const touch of [false,true]){
    const page=await browser.newPage({viewport:{width:touch?390:800,height:720},isMobile:touch,hasTouch:touch});
    try{
      await page.addInitScript(()=>{
        localStorage.setItem("kaist.worldLetter.v1","1");localStorage.setItem("kaist.rpg.v1",'{"xp":1}');
        const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=f=>{if(f.name==="frame"){window.wallFrame=f;return 0;}return raf(f);};
      });
      await page.goto(base+"?gfx=low&avatar=classic&play=off",{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.player && window.wallFrame,null,{timeout:120000});
      const wallYaw=await page.evaluate(()=>{
        const K=__g,P=K.player; K.closeCard();K.renderer.render=()=>{};
        let t=performance.now();performance.now=()=>t;window.stepWall=()=>window.wallFrame(t+=1000/60);
        stepWall();stepWall();
        const B=K.buildings.find(b=>b.b.d==="E14");
        for(let i=0;i<B.p.length;i++){
          const a=B.p[i],b=B.p[(i+1)%B.p.length],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);
          if(d<12)continue;
          for(const side of [1,-1]){
            const nx=side*dz/d,nz=-side*dx/d,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
            const x=mx+nx*4,z=mz+nz*4;
            if(P.blocked(x,z)||K.interiors.eyeWeight(x,z)>0||K.buildingAt(mx-8*nx,mz-8*nz,true)!==B)continue;
            const yaw=Math.atan2(-nx,-nz);
            P.pos.set(x,K.walkHeightAt(x,z),z);P.cam.pitch=.22;P.cam.dist=14;P.cam.yaw=yaw+.6;
            stepWall();return yaw;
          }
        }
        throw Error("No exterior wall on E14");
      });
      const canvas=await page.locator("canvas").first().boundingBox();
      const x=canvas.x+canvas.width*.33,y=canvas.y+canvas.height*.6;
      if(touch){
        const d=await page.context().newCDPSession(page);
        for(const [type,points] of [["touchStart",[{x,y,id:1}]],["touchMove",[{x:x+100,y,id:1}]],["touchEnd",[]]]){
          await d.send("Input.dispatchTouchEvent",{type,touchPoints:points});
        }
      }else{
        await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+120,y);await page.mouse.up();
      }
      const state=await page.evaluate(()=>{
        stepWall();const K=__g,P=K.player,c=K.camera.position;
        return {inside:K.buildingAt(c.x,c.z,true)?.b.d||null,yaw:P.cam.yaw,
          distance:Math.hypot(c.x-P.pos.x,c.z-P.pos.z),prefs:P.cam.dist,x:P.pos.x,z:P.pos.z};
      });
      console.log(touch?"touch":"mouse",state);
      assert.ok(Math.abs(state.yaw-wallYaw)<.04);
      assert.equal(state.inside,null,"camera must stay on the street side of the E14 wall");
      assert.ok(state.distance>2.5 && state.distance<4);
      const repeated=await page.evaluate(()=>{
        const K=__g,original=K.buildingAt;
        let touches=0;
        K.buildingAt=(x,z,...args)=>{
          if(Math.hypot(x-K.player.pos.x,z-K.player.pos.z)>3.99 && Math.hypot(x-K.player.pos.x,z-K.player.pos.z)<4.03)touches++;
          return original(x,z,...args);
        };
        try{for(let i=0;i<30;i++)stepWall();return touches;}finally{K.buildingAt=original;}
      });
      assert.equal(repeated,0,"stationary camera does not retest wall edges");
      const restored=await page.evaluate(()=>{const K=__g,P=K.player;P.cam.yaw+=Math.PI;stepWall();return Math.hypot(K.camera.position.x-P.pos.x,K.camera.position.z-P.pos.z);});
      assert.equal(state.prefs,14);assert.ok(restored>13,"requested zoom restored on clear side");
      const above=await page.evaluate(()=>{const K=__g,P=K.player;P.cam.yaw-=Math.PI;P.cam.pitch=1.35;P.cam.dist=120;stepWall();return Math.hypot(K.camera.position.x-P.pos.x,K.camera.position.z-P.pos.z);});
      assert.ok(Math.abs(above-Math.cos(1.35)*120)<.01,"view above the roof remains clear");
    }finally{await page.close();}
  }
};
