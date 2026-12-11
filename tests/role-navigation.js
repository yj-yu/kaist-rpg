// Exercise player-owned and role-owned destinations through desktop and touch controls.
const assert = require("node:assert/strict");

module.exports = async ({browser,base}) => {
  for (const lang of ["ko","en"]) {
    const touch = lang === "en";
    const page = await browser.newPage({viewport:{width:touch?390:960,height:740},hasTouch:touch,isMobile:touch});
    const errors = [];
    page.on("pageerror",e=>errors.push(e.message));
    try {
      await page.addInitScript(()=>{
        localStorage.setItem("kaist.worldLetter.v1","1");
        // Keep real input, collision, quests and HUD updates running. The test only reads the DOM.
        function skipDrawing(){
          if(!window.KRPG?.renderer){requestAnimationFrame(skipDrawing);return;}
          KRPG.renderer.setSize(80,64,false);
          KRPG.renderer.render=()=>{};
        }
        requestAnimationFrame(skipDrawing);
      });
      const boot=async()=>{
        await page.waitForFunction(()=>window.__g?.role && __g.wayfinding,null,{timeout:120000});
        await page.evaluate(()=>{KRPG.renderer.setSize(80,64,false);KRPG.closeCard();});
      };
      await page.goto(base+"?gfx=low&play=off&lang="+lang,{waitUntil:"commit"});await boot();
      const action=async control=>{
        await control.waitFor({state:"visible"});
        if(touch)await control.tap();
        else{await control.focus();await page.keyboard.press("Enter");}
      };
      const selectRole=async index=>{
        const entry=page.locator("#hx-role");
        if(!await entry.isVisible())await action(page.locator("#hx-cat-me"));
        await action(entry);
        await page.waitForFunction(()=>document.getElementById("role-pick")?.open);
        await action(page.locator("#role-pick .roles button").nth(index));
      };
      const close=()=>action(page.locator("#role-pick .row button").last());
      const track=()=>action(page.locator("#role-pick .row button").first());
      const pin=()=>page.evaluate(()=>KRPG.wayfinding.manual?.label || null);
      const shuttle=async()=>{
        await page.evaluate(()=>document.getElementById("b-shuttle-map").click());
        await action(page.locator('[data-platform="10"]'));
        return pin();
      };
      const visit=code=>page.evaluate(code=>{
        const K=KRPG;K.closeCard();K.rpg.visit(K.buildings.find(B=>B.b.in&&B.b.d===code));
      },code);
      await selectRole(0);await close();
      assert.match(await pin(),/E11/);
      const selected=await shuttle();
      assert.match(selected,/외국인교수아파트|International Faculty Apartments/);
      // Stand at a clear side of the building, then use the same E control shown by the game.
      await page.evaluate(async()=>{
        const K=KRPG,B=K.buildings.find(B=>B.b.in&&B.b.d==="E11");
        const name=I18N.lang==="en"?B.b.en:B.b.n;
        K.closeCard();
        for(const [bx,bz] of B.p)for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2],[3,3],[-3,-3]]){
          const x=bx+dx,z=bz+dz;
          if(K.player.blocked(x,z)||K.interiors.roomAt(x,z)||K.distToBuilding(B,x,z)>=6)continue;
          K.player.pos.set(x,K.walkHeightAt(x,z),z);
          for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);
          if(document.getElementById("hint").textContent.includes(name))return;
        }
        throw Error("Could not reach the E11 interaction prompt");
      });
      if(touch)await page.locator("#b-act").tap();
      else await page.keyboard.press("e");
      await page.waitForFunction(()=>KRPG.role.step()===1);
      assert.equal(await pin(),selected);
      await page.evaluate(()=>KRPG.closeCard());
      await selectRole(1);assert.equal(await pin(),selected);
      await close();await selectRole(0);assert.equal(await pin(),selected);
      await track();assert.match(await pin(),/N11/);
      const sites=await page.evaluate(()=>KRPG.role.stories.find(s=>s.id==="ug").sites);
      for(let i=1;i<sites.length;i++){
        await visit(sites[i]);
        if(i+1<sites.length)assert((await pin()).includes(sites[i+1]));
      }
      assert.equal(await pin(),null);
      await page.reload({waitUntil:"commit"});await boot();
      assert.equal(await page.evaluate(()=>KRPG.role.state.done.ug),1);
      const afterReload=await shuttle();
      await selectRole(0);await close();assert.equal(await pin(),afterReload);
      // A second completed role must retain a separate destination, even when it was
      // pinned independently at exactly the same building as the final role target.
      await selectRole(1);await track();
      const grad=await page.evaluate(()=>KRPG.role.stories.find(s=>s.id==="grad").sites);
      for(const code of grad.slice(0,-1))await visit(code);
      await page.evaluate(()=>{
        const nav=KRPG.wayfinding,p=nav.manual;
        nav.pin({...p,label:"User waypoint"},{resumeStory:false});
      });
      await visit(grad.at(-1));
      assert.equal(await pin(),"User waypoint");
      assert.deepEqual(errors,[]);
    }finally{await page.close();}
  }
};
