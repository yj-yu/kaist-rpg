const assert = require("node:assert/strict");

module.exports = async ({browser,base}) => {
  for (const touch of [false,true]) {
    const page=await browser.newPage({viewport:{width:touch?390:840,height:680},isMobile:touch,hasTouch:touch});
    try {
      await page.addInitScript(()=>{
        localStorage.setItem("kaist.worldLetter.v1","1");
        const raf=requestAnimationFrame.bind(window);
        window.requestAnimationFrame=cb=>{
          if(cb.name==="frame"){window.gymFrame=cb;return 0;}
          return raf(cb);
        };
      });
      await page.goto(base+"?gfx=low&play=off&avatar=classic&lang="+(touch?"en":"ko"),{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.outdoorGym?.spots.length && window.gymFrame,null,{timeout:120000});
      const target=await page.evaluate(()=>{
        const K=__g; K.closeCard();K.renderer.render=()=>{};
        let now=performance.now();performance.now=()=>now;
        function stand(x,z) {
          K.player.pos.set(x,K.walkHeightAt(x,z),z);
          for(let i=0;i<12;i++)window.gymFrame(now+=1000/60);
          return document.getElementById("hint").textContent;
        }
        // The twister and walker stand 2.6 m apart. Both points are within reach of both.
        const spots=K.outdoorGym.spots;
        for(let i=1;i<spots.length;i++){
          const a=spots[i-1],b=spots[i];
          if(a.kind!=="twist" || b.kind!=="walker")continue;
          const sample=t=>[a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t];
          const left=sample(.4),right=sample(.6);
          if(K.player.blocked(...left)||K.player.blocked(...right))continue;
          const first=stand(...left),second=stand(...right);
          if(!/허리 돌리기|waist twister/.test(first) || !/허리 돌리기|하늘 걷기|waist twister|air walker/.test(second))continue;
          const near=K.buildings.filter(v=>v.b.n).reduce((u,v)=>Math.hypot(v.c[0]-b.x,v.c[1]-b.z)<Math.hypot(u.c[0]-b.x,u.c[1]-b.z)?v:u);
          return {first,second,point:right,landmark:near.b.n};
        }
        throw Error("No accessible pair of exercise machines");
      });
      if(touch)await page.locator("#b-act").tap();else await page.keyboard.press("e");
      const message=await page.locator("#toasts").innerText();
      console.log(touch?"touch":"keyboard",target,message);
      assert.match(target.second,/하늘 걷기|air walker/);
      assert.match(message,/하늘을 걷듯|stride through the air/);
    } finally {await page.close();}
  }
};
