// Distinct campus buildings count once per task and local day, including across a reload.
const assert = require("node:assert/strict");

module.exports = async ({browser, base}) => {
  for (const lang of ["ko", "en"]) {
    const touch = lang === "en";
    const context = await browser.newContext({viewport:{width:touch?390:960,height:720},hasTouch:touch,isMobile:touch,timezoneId:"Asia/Seoul"});
    const errors=[];
    context.on("page",p=>p.on("pageerror",e=>errors.push(e.message)));
    let page = await context.newPage();
    try {
      await page.clock.setFixedTime(new Date("2026-12-11T12:00:00+09:00"));
      await context.addInitScript(touch=>{
        if (!/^https?:$/.test(location.protocol)) return;
        localStorage.setItem("kaist.worldLetter.v1","1");
        if(touch && !localStorage.getItem("kaist.daily.v1")){
          // A same-day pre-upgrade save had a counter but no building identities.
          const d=new Date(),day=Math.floor((+d-d.getTimezoneOffset()*60000)/864e5);
          localStorage.setItem("kaist.daily.v1",JSON.stringify({day,prog:{lecture:1},done:{},streak:2,last:day-1,best:4}));
        }
        function reduceDraw(){
          if(!window.KRPG?.renderer)return requestAnimationFrame(reduceDraw);
          KRPG.renderer.setSize(80,64,false);KRPG.renderer.render=()=>{};
        }
        requestAnimationFrame(reduceDraw);
      },touch);
      const boot=async()=>{
        await page.waitForFunction(()=>window.__g?.daily,null,{timeout:120000});
        await page.evaluate(()=>KRPG.closeCard());
      };
      await page.goto(base+"?gfx=low&play=off&dailyTasks=lecture,zoneE,zoneN&lang="+lang,{waitUntil:"commit"});await boot();
      async function inspect(code){
        await page.evaluate(async code=>{
          const K=KRPG, B=K.buildings.find(B=>B.b.in&&B.b.d===code);
          K.closeCard();
          const name=(I18N.lang==="en"&&B.b.en)||B.b.n;
          for (const [bx,bz] of B.p)for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2],[3,3],[-3,-3]]){
            const x=bx+dx,z=bz+dz;
            if(K.player.blocked(x,z)||K.interiors.roomAt(x,z)||K.distToBuilding(B,x,z)>=6)continue;
            K.player.pos.set(x,K.walkHeightAt(x,z),z);
            for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);
            if(document.getElementById("hint").textContent.includes(name))return;
          }
          throw Error("Could not reach building "+code);
        },code);
        if(touch)await page.locator("#b-act").tap();else await page.keyboard.press("e");
        await page.waitForFunction(()=>!document.getElementById("card").hidden);
      }
      const progress=()=>page.evaluate(()=>Object.fromEntries(KRPG.daily.today().map(q=>[q.id,q.prog])));
      await inspect("E11");
      const first=await progress();
      assert.equal(first.lecture,touch?2:1);assert.equal(first.zoneE,1);
      await page.close(); // Release the first 3D world before re-entering the same browser save.
      page = await context.newPage();
      await page.goto(base+"?gfx=low&play=off&dailyTasks=lecture,zoneE,zoneN&lang="+lang,{waitUntil:"commit"});
      await boot();await inspect("E11");
      const again=await progress();
      assert.equal(again.lecture,first.lecture,"same lecture hall counted again after reopening");
      if(touch)assert.deepEqual(await page.evaluate(()=>[KRPG.daily.state.streak,KRPG.daily.state.best]),[2,4]);
      assert.equal(again.zoneE,1,"same East-zone building counted again after reopening");
      await inspect("E14");
      assert.equal((await progress()).zoneE,2);
      // Keep the session open while the device date passes into a new task list.
      await page.clock.setFixedTime(new Date("2026-12-15T00:01:00+09:00"));
      await inspect("N11");
      assert.equal((await progress()).zoneN,1,"first visit of the new day should count immediately");
      await inspect("N11");
      assert.equal((await progress()).zoneN,1);
      assert.deepEqual(errors,[]);
    }finally{await context.close();}
  }
};
