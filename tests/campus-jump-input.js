const assert = require("node:assert/strict");

module.exports = async ({ browser, base }) => {
  for (const touch of [false,true]) {
    const page = await browser.newPage({viewport:{width:touch?390:800,height:720},hasTouch:touch,isMobile:touch});
    try {
      await page.addInitScript(() => {
        localStorage.setItem("kaist.worldLetter.v1","1");
        const raf = requestAnimationFrame.bind(window);
        window.requestAnimationFrame = fn => {
          if (fn.name === "frame") { window.jumpFrame = fn; return 0; }
          return raf(fn);
        };
      });
      await page.goto(base + "?gfx=low&play=off&avatar=classic&lang=" + (touch?"en":"ko"),{waitUntil:"commit"});
      await page.waitForFunction(() => window.__g?.player && window.jumpFrame,null,{timeout:120000});
      await page.evaluate(() => {
        const K=__g; K.closeCard(); K.renderer.render=()=>{};
        let now=performance.now(); performance.now=()=>now;
        window.jumpStep=()=>window.jumpFrame(now+=1000/60);
        for(let i=0;i<10;i++) window.jumpStep();
      });
      const start=await page.evaluate(()=>__g.player.pos.y);
      const button=page.getByRole("button",{name:"Jump",exact:true});
      if(touch) await button.tap({timeout:5000});
      else {assert.equal(await page.locator("#b-jump").isVisible(),false);await page.keyboard.press("Space");}
      const peak=await page.evaluate(()=>{for(let i=0;i<25;i++)jumpStep();return __g.player.pos.y;});
      if(touch)await button.tap(); else await page.keyboard.press("Space");
      const landed=await page.evaluate(()=>{for(let i=0;i<32;i++)jumpStep();return [__g.player.pos.y,__g.player.jumping];});
      assert.ok(peak-start>1 && peak-start<1.2);
      assert.ok(Math.abs(landed[0]-start)<.002 && !landed[1],"lands despite second input in mid-air");
      console.log(touch?"touch":"keyboard","jump height (m)",peak-start);
      if (touch) {
        const cdp=await page.context().newCDPSession(page);
        const stick=await page.locator("#stick").boundingBox(), jump=await button.boundingBox();
        const move={id:1,x:stick.x+stick.width/2,y:stick.y+2};
        const tap={id:2,x:jump.x+jump.width/2,y:jump.y+jump.height/2};
        const input=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
        await input("touchStart",[move]);await input("touchStart",[move,tap]);
        assert.ok(await page.evaluate(()=>__g.player.jumping),"tap Jump with the second finger while holding the stick");
        await input("touchEnd",[]);
      }
    } finally {await page.close();}
  }
};
