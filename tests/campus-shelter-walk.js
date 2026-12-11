// node tests/run.js tests/campus-shelter-walk.js
const assert=require("node:assert/strict");

module.exports=async({browser,base})=>{
  const results=[];
  for (const touch of [false,true]) {
    const page=await browser.newPage({viewport:touch?{width:390,height:780}:{width:800,height:520},isMobile:touch,hasTouch:touch});
    try {
      await page.addInitScript(()=>{
        localStorage.setItem("kaist.worldLetter.v1","1");
        const raf=window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=cb=>{
          if(cb.name==="frame"){window.shelterFrame=cb;return 0;}
          return raf(cb);
        };
      });
      await page.goto(base+"?gfx=low&play=off",{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.player && window.shelterFrame,null,{timeout:120000});
      await page.evaluate(()=>{
        const K=__g,P=K.player;K.closeCard();K.renderer.render=()=>{};
        let now=performance.now();performance.now=()=>now;
        const frame=ms=>window.shelterFrame(now+=ms);
        frame(20);frame(20);frame(20);
        const local=(b,u,v)=>[b.x+Math.cos(b.yaw)*u+Math.sin(b.yaw)*v,b.z-Math.sin(b.yaw)*u+Math.cos(b.yaw)*v];
        const blocked=(b,u,v)=>{const [x,z]=local(b,u,v);return P.blocked(x,z)||K.vehicles.occupiedAt(x,z);};
        const b=K.busShelters.sites.find(b=>blocked(b,0,-.63) && [-.9,-.74,-.52,-.1,.3,.7,1.1].every(v=>!blocked(b,0,v)));
        if(!b)throw Error("Expected an accessible glass-backed campus shelter");
        const pos=()=>{const dx=P.pos.x-b.x,dz=P.pos.z-b.z;return dx*Math.sin(b.yaw)+dz*Math.cos(b.yaw);};
        for(const target of [document.getElementById("stick"),document.body]){
          for(const type of ["keydown","keyup","pointerdown","pointermove","pointerup","lostpointercapture"])
            target.addEventListener(type,e=>Object.defineProperty(e,"timeStamp",{value:now,configurable:true}),true);
        }
        window.shelterTest={
          place(v,direction){P.clearInput();const [x,z]=local(b,0,v);P.pos.set(x,K.walkHeightAt(x,z),z);P.cam.yaw=b.yaw+(direction>0?Math.PI:0);},
          walk(ms){frame(ms);return pos();},
          geometry(){
            // Cross a rotated box on both axes; slide along its exterior and leave a stale embedded save.
            const crosses=(a,c)=>K.propBlocksStep(...local(b,...a),...local(b,...c));
            return [crosses([-.3,-.85],[.3,-.4]),crosses([-.4,-.75],[.4,-.75]),crosses([0,-.63],[0,-.88])];
          },
          site:[b.x,b.z]
        };
      });
      const client=touch?await page.context().newCDPSession(page):null;
      const stick=touch?await page.locator("#stick").boundingBox():null;
      async function run(start,direction,ms){
        await page.evaluate(([v,d])=>shelterTest.place(v,d),[start,direction]);
        if(touch)await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:stick.x+stick.width/2,y:stick.y+1}]});
        else{await page.keyboard.down("Shift");await page.keyboard.down("w");}
        const end=await page.evaluate(t=>shelterTest.walk(t),ms);
        if(touch)await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
        else{await page.keyboard.up("w");await page.keyboard.up("Shift");}
        return end;
      }
      const rear60=await run(-.74,1,1000/60),rear20=await run(-.74,1,50),front=await run(.8,-1,50);
      results.push({input:touch?"touch":"keyboard",site:await page.evaluate(()=>shelterTest.site),geometry:await page.evaluate(()=>shelterTest.geometry()),rear60,rear20,front});
    }finally{await page.close();}
  }
  console.log("Campus shelter pedestrian collision",results);
  for(const r of results){
    assert.deepEqual(r.geometry,[true,false,false]);
    assert(r.rear60<-.69 && r.rear20<-.69,"sprinting must stop outside the rear glass at both frame rates");
    assert(r.front<.35 && r.front>-.3,"the shelter still admits a runner through its open side");
  }
};
