const assert = require("node:assert/strict");

module.exports = async ({browser,base}) => {
  for (const [lang,touch] of [["ko",false],["en",true]]) {
    const page = await browser.newPage({viewport:{width:touch?390:900,height:700},isMobile:touch,hasTouch:touch});
    try {
      await page.addInitScript(() => {
        localStorage.setItem("kaist.worldLetter.v1","1");
        window.benchNow = Date.now();
        Date.now = () => window.benchNow;
        const raf = requestAnimationFrame.bind(window);
        window.requestAnimationFrame = cb => {
          if (cb.name === "frame") {window.benchFrame=cb;return 0;}
          return raf(cb);
        };
      });
      await page.goto(base+"?gfx=low&play=off&avatar=classic&lang="+lang,{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.streetFurniture && window.benchFrame,null,{timeout:120000});
      const site = await page.evaluate(() => {
        const K=__g;
        K.closeCard(); K.renderer.render=()=>{}; K.clock.pause(); K.combat.applyHealth(40);
        let now=performance.now(); performance.now=()=>now;
        window.refreshBench=()=>{for(let i=0;i<12;i++)window.benchFrame(now+=1000/60);};
        for(const bench of K.streetFurniture.list.benches){
          const x=bench.x+Math.sin(bench.yaw),z=bench.z+Math.cos(bench.yaw);
          if(K.player.blocked(x,z))continue;
          K.player.pos.set(x,K.walkHeightAt(x,z),z); refreshBench();
          if(/앉아 쉬기|Sit and rest/.test(document.querySelector("#hint").textContent)){
            const closest=K.buildings.reduce((a,b)=>Math.hypot(b.c[0]-x,b.c[1]-z)<Math.hypot(a.c[0]-x,a.c[1]-z)?b:a);
            return {x,z,building:closest.b.d};
          }
        }
        throw Error("No reachable campus bench");
      });
      const use=()=>touch?page.locator("#b-act").tap():page.keyboard.press("e");
      const state=()=>page.evaluate(()=>({hp:__g.combat.hp,minutes:__g.clock.minutes,hint:document.querySelector("#hint").textContent}));
      const before=await state();
      await use(); await page.evaluate(()=>refreshBench());
      const rested=await state();
      assert.equal(rested.hp,55); assert.equal(rested.minutes,before.minutes);
      assert.doesNotMatch(await page.locator("#toasts").innerText(),/10분 쉬었다|ten minutes/);
      console.log(lang,site,rested);
      assert.match(rested.hint,/20초|20s/);
      await use(); assert.equal((await state()).hp,55);
      await page.evaluate(()=>{window.benchNow+=19999;refreshBench();});
      assert.match((await state()).hint,/1초|1s/);
      await page.evaluate(()=>{window.benchNow++;refreshBench();__g.clock.resume();});
      assert.match((await state()).hint,/앉아 쉬기|Sit and rest/);
      await use(); const second=await state();
      assert.equal(second.hp,70); assert.equal(second.minutes,rested.minutes+10);
    }finally{await page.close();}
  }
};
