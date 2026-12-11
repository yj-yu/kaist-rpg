const assert=require("node:assert/strict");

module.exports=async({browser,base})=>{
  for(const [lang,isMobile,width] of [["ko",false,900],["en",true,390]]){
    const page=await browser.newPage({viewport:{width,height:720},isMobile,hasTouch:isMobile});
    const ready=lang==="ko"?"자판기에서 음료 뽑기":"Buy a drink";
    const remaining=n=>lang==="ko"?"다음 음료까지 "+n+"초":"next drink in "+n+"s";
    const use=()=>isMobile?page.locator("#b-act").tap():page.keyboard.press("e");
    const hint=s=>page.locator("#hint").filter({hasText:s}).waitFor({state:"visible",timeout:12000});
    const health=()=>page.evaluate(()=>__g.combat.hp);
    try{
      await page.addInitScript(()=>{
        localStorage.setItem("kaist.worldLetter.v1","1");
        window.vendingNow=1700000000000;Date.now=()=>window.vendingNow;
      });
      await page.goto(base+"?gfx=low&play=off&lang="+lang,{waitUntil:"commit"});
      const setup=async()=>{
        await page.waitForFunction(()=>window.__g?.cafeTerraces?.list.machines.length>=2,null,{timeout:120000});
        await page.evaluate(()=>{const K=__g;K.renderer.setSize(100,80,false);K.closeCard();K.combat.applyHealth(45);});
      };
      const stand=async i=>{
        await page.evaluate(i=>{
          const K=__g, machines=K.cafeTerraces.list.machines;
          const first=machines[0];
          const m=i===0?first:machines.find(other=>Math.hypot(other.x-first.x,other.z-first.z)>10);
          for(const radius of [1.1,.85,1.35])for(let n=0;n<12;n++){
            const a=m.yaw+n*Math.PI/6,x=m.x+Math.sin(a)*radius,z=m.z+Math.cos(a)*radius;
            if(K.player.blocked(x,z))continue;
            K.player.pos.set(x,K.walkHeightAt(x,z),z);return;
          }
          throw Error("No accessible approach to vending machine");
        },i);
      };
      await setup();await stand(0);await hint(ready);await use();await hint(remaining(40));assert.equal(await health(),70);
      await use();assert.equal(await health(),70);
      await page.reload({waitUntil:"commit"});await setup();await stand(0);
      await hint(remaining(40));await use();assert.equal(await health(),45);
      await stand(1);await hint(ready);await use();await hint(remaining(40));assert.equal(await health(),70);
      await stand(0);await page.evaluate(()=>{window.vendingNow+=39999;});await hint(remaining(1));
      await page.evaluate(()=>{window.vendingNow++;});await hint(ready);await use();await hint(remaining(40));assert.equal(await health(),95);
      console.log(lang,isMobile?"touch":"keyboard","vending cooldown, reload, independent second station and exact expiry passed");
    }finally{await page.close();}
  }
};
