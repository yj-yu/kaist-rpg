const assert=require("node:assert/strict");

module.exports=async({browser,base})=>{
  for(const [label,width,height,mobile,city] of [
    ["touch city",390,700,true,true],["desktop city",800,500,false,true],["touch campus",390,700,true,false]
  ]){
    const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
    try{
      await page.goto(base+"?gfx=low&server=off&avatar=classic"+(city?"&city=daejeon-station":""),{waitUntil:"commit"});
      await page.waitForFunction(want=>window.__g?.player && __g.player.inCity===want,city,{timeout:150000});
      const sample=await page.evaluate(async()=>{
        const K=__g,R=K.renderer,raf=window.requestAnimationFrame.bind(window);
        let frame;
        await new Promise(resolve=>{
          window.requestAnimationFrame=cb=>{
            if(cb.name!=="frame")return raf(cb);
            frame=cb;resolve();return 0;
          };
        });
        // The scheduler sees real game frames with deterministic presentation times.
        // Other tests render the city; this one controls the load signal itself.
        R.render=()=>{};
        let now=performance.now();
        function advance(count,ms){for(let i=0;i<count;i++){now+=ms;frame(now);}}
        advance(150,60);
        const slow=R.getPixelRatio(),css=R.domElement.getBoundingClientRect();
        advance(2400,15);
        return {slow,restored:R.getPixelRatio(),css:[css.width,css.height],mobile:K.mobile};
      });
      assert.equal(sample.mobile,mobile);
      assert.ok(Math.abs(sample.slow-((mobile && city) ? .6 : .7))<1e-5,JSON.stringify({label,sample}));
      assert.equal(sample.restored,1,label);
      assert.deepEqual(sample.css,[width,height],label);
      console.log(label,sample);
    }finally{await page.close();}
  }
};
