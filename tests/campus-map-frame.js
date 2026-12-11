// Exercise clustered map input inside one browser frame.
// node tests/run.js tests/campus-map-frame.js
const assert=require("node:assert/strict");

module.exports=async({browser,base})=>{
  for(const touch of [false,true]){
    const page=await browser.newPage({viewport:touch?{width:390,height:780}:{width:900,height:640},hasTouch:touch,isMobile:touch});
    try{
      await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
      await page.goto(base+"?gfx=low",{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.gwanakUI,null,{timeout:120000});
      await page.evaluate(()=>{
        const K=__g;K.closeCard();K.renderer.render=()=>{};
        const create=window.KaistMapLayer,screen=window.mapPaints={count:0,active:[]};
        window.KaistMapLayer=(...args)=>{
          const paint=create(...args);
          return (ctx,view,w,h)=>{screen.count++;screen.view={...view};paint(ctx,view,w,h);};
        };
        const cv=document.getElementById("gk-map-canvas");
        cv.addEventListener("pointerdown",e=>screen.active.push([e.pointerId,e.clientX,e.clientY]));
        K.gwanakUI.openMap();
      });
      await page.waitForFunction(()=>window.mapPaints.view);
      const box=await page.locator("#gk-map-canvas").boundingBox();
      const x=Math.floor(box.x+box.width/2),y=Math.floor(box.y+box.height/2);
      let client;
      if(touch){
        client=await page.context().newCDPSession(page);
        await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,x:x-20,y},{id:2,x:x+20,y}]});
      }else{
        await page.mouse.move(x,y);await page.mouse.down();
      }
      const sample=await page.evaluate(async(touch)=>{
        const cv=document.getElementById("gk-map-canvas"),s=window.mapPaints;
        const r=cv.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
        const [id,sx,sy]=s.active[touch ? 1 : 0];
        const expected={...s.view},before=s.count;
        const dispatch=(type,px,py)=>cv.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerType:touch?"touch":"mouse",pointerId:id,clientX:px,clientY:py}));
        // In one task, keep every gesture update and release before the scheduled paint.
        for(let i=1;i<=12;i++)dispatch("pointermove",sx+i*2,sy+i);
        dispatch("pointerup",sx+24,sy+12);
        if(touch){
          const [,fx,fy]=s.active[0];
          const ratio=Math.hypot(sx+24-fx,sy+12-fy)/Math.hypot(sx-fx,sy-fy);
          const old=expected.s;expected.s*=ratio;
          expected.x+=((fx+sx)/2-cx)/old-((fx+sx+24)/2-cx)/expected.s;
          expected.z+=((fy+sy)/2-cy)/old-((fy+sy+12)/2-cy)/expected.s;
        }else{
          expected.x-=24/expected.s;expected.z-=12/expected.s;
          const px=Math.floor(cx+45),py=Math.floor(cy-32);
          for(let i=0;i<6;i++){
            cv.dispatchEvent(new WheelEvent("wheel",{bubbles:true,cancelable:true,deltaY:-1,clientX:px,clientY:py}));
            const old=expected.s;expected.s=Math.min(8,old*1.16);
            expected.x+=(px-cx)/old-(px-cx)/expected.s;
            expected.z+=(py-cy)/old-(py-cy)/expected.s;
          }
        }
        const immediate=s.count-before;
        await new Promise(resolve=>requestAnimationFrame(resolve));
        return {immediate,paints:s.count-before,expected,actual:s.view};
      },touch);
      if(touch)await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      else await page.mouse.up();
      console.log(touch?"pinch":"drag and wheel",sample);
      for(const key of ["x","z","s"])assert(Math.abs(sample.expected[key]-sample.actual[key])<.00001,key+" changed after burst");
      assert.equal(sample.immediate,0);assert.equal(sample.paints,1);
      if(touch){
        const view=await page.evaluate(()=>mapPaints.view);
        await page.touchscreen.tap(x,y);
        const after=await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(mapPaints.view))));
        assert.deepEqual(after,view,"a short tap leaves the view in place");
      }else{
        await page.mouse.wheel(0,40);
        await page.waitForFunction(scale=>Math.abs(mapPaints.view.s-scale)<1e-6,sample.actual.s*.86);
      }
    }finally{await page.close();}
  }
};
