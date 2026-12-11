const assert = require("node:assert/strict");

module.exports = async ({browser, base}) => {
  for (const touch of [false, true]) {
    const page = await browser.newPage({viewport:{width:touch?390:800,height:680},hasTouch:touch,isMobile:touch});
    try {
      await page.addInitScript(()=>{
        localStorage.setItem("kaist.worldLetter.v1","1");
        const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=cb=>{
          if(cb.name==="frame"){window.truckFrame=cb;return 0;}
          return raf(cb);
        };
      });
      await page.goto(base+"?gfx=low&play=off&avatar=classic&lang="+(touch?"en":"ko"),{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.foodTrucks?.trucks.length && window.truckFrame,null,{timeout:120000});
      const host=await page.evaluate(()=>{
        const K=__g;K.closeCard();K.renderer.render=()=>{};
        K.clock.setTime(13,55);K.clock.pause();K.combat.applyHealth(45);
        let now=performance.now();performance.now=()=>now;
        window.stepTruck=n=>{for(let i=0;i<n;i++)window.truckFrame(now+=1000/60);};
        for(const t of K.foodTrucks.trucks){
          const x=t.x+Math.sin(t.yaw)*2.3,z=t.z+Math.cos(t.yaw)*2.3;
          if(K.player.blocked(x,z))continue;
          K.player.pos.set(x,K.walkHeightAt(x,z),z);
          stepTruck(70);
          if(/푸드트럭에서|Buy from the food truck/.test(document.getElementById("hint").textContent))return t.host;
        }
        throw Error("Could not reach an open lunch counter");
      });
      const use=()=>touch?page.locator("#b-act").tap():page.keyboard.press("e");
      const sample=()=>page.evaluate(()=>({time:__g.clock.label,open:__g.foodTrucks.open,hp:__g.combat.hp}));
      await use();await page.evaluate(()=>stepTruck(70));
      const paused=await sample();
      console.log(host,touch?"touch":"keyboard","paused order",paused);
      assert.deepEqual(paused,{time:"13:55",open:true,hp:65});
      assert.doesNotMatch(await page.locator("#toasts").innerText(),/10분|Ten minutes/);
      // Let the cooking cooldown expire with the world clock still paused.
      await page.evaluate(()=>{stepTruck(900);__g.clock.resume();});
      await use();await page.evaluate(()=>stepTruck(70));
      assert.deepEqual(await sample(),{time:"14:05",open:false,hp:85});
    } finally {await page.close();}
  }
};
