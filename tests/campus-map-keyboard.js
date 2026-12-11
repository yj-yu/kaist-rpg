// Verify the map moves under the player marker without moving the player or taking search input.
const assert=require("node:assert/strict");
module.exports=async({browser,base})=>{
  for(const touch of [false,true]){
    const page=await browser.newPage({viewport:touch?{width:412,height:790}:{width:900,height:600},isMobile:touch,hasTouch:touch});
    try{
      await page.addInitScript(()=>{
        localStorage.setItem("kaist.worldLetter.v1","1");
        const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=cb=>cb.name==="frame" ? 0 : raf(cb);
      });
      await page.goto(base+"?gfx=low&lang=en&server=off",{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.gwanakUI && !document.getElementById("hud").hidden,null,{timeout:120000});
      await page.evaluate(()=>__g.closeCard());
      if(touch)await page.locator("#hx-map").tap();else await page.keyboard.press("m");
      const cv=page.locator("#gk-map-canvas");
      await cv.waitFor();
      await cv.evaluate(canvas=>{
        const ctx=canvas.getContext("2d"),arc=ctx.arc.bind(ctx);
        ctx.arc=(x,y,r,...rest)=>{if(r===6)window.mapMarker=[x,y];arc(x,y,r,...rest);};
        window.dispatchEvent(new Event("resize"));
      });
      await page.waitForFunction(()=>window.mapMarker);
      const playerBefore=await page.evaluate(()=>__g.player.pos.toArray());
      if(touch)await cv.tap();else{
        for(let i=0;i<14 && !await cv.evaluate(node=>node===document.activeElement);i++)await page.keyboard.press("Tab");
      }
      assert(await cv.evaluate(node=>node===document.activeElement),"map canvas reachable by tab or tap");
      const marker=()=>page.evaluate(()=>window.mapMarker);
      const start=await marker();
      for(const key of ["ArrowRight","ArrowDown"])await page.keyboard.press(key);
      await page.waitForFunction(([x,y])=>Math.abs(window.mapMarker[0]-x+64)<.01 && Math.abs(window.mapMarker[1]-y+64)<.01,start);
      for(const key of ["ArrowLeft","ArrowUp"])await page.keyboard.press(key);
      await page.waitForFunction(([x,y])=>Math.abs(window.mapMarker[0]-x)<.01 && Math.abs(window.mapMarker[1]-y)<.01,start);
      const search=page.locator("#gk-map-search");
      await search.fill("N11");await search.press("ArrowLeft");
      assert.equal(await search.evaluate(el=>el.selectionStart),2);
      assert.deepEqual(await marker(),start);
      assert.deepEqual(await page.evaluate(()=>__g.player.pos.toArray()),playerBefore);
    }finally{await page.close();}
  }
};
