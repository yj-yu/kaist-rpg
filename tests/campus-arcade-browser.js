// Real WebGL room/DOM regression. Run through tests/run.js.
const assert=require("node:assert/strict");
module.exports=async({browser,base,out})=>{
 for(const [lang,viewport,mobile] of [["ko",{width:1000,height:720},false],["en",{width:390,height:844},true]]){
  const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
  try{
   await page.goto(base+"?gfx=low&play=off&lang="+lang,{waitUntil:"commit"});
   await page.waitForFunction(()=>window.__g?.arcade?.list().length===13&&window.__g.campusStories?.status().ready,null,{timeout:90000});
   const fixtures=await page.evaluate(async()=>{
    const K=window.__g;K.renderer.setSize(80,64,false);K.closeCard();
    const games=K.arcade.list();return {games:games.map(g=>({id:g.id,room:g.room,exists:g.exists,point:g.point})),entries:K.interiors.entries.map(e=>e.id)};
   });
   assert.equal(fixtures.games.length,13);assert.ok(fixtures.games.every(g=>g.exists&&g.point?.every(Number.isFinite)));
   const place=async id=>page.evaluate(async id=>{
    const K=window.__g,e=K.interiors.entries.find(e=>e.id===id);if(!e||!(await K.interiors.load(e)))throw Error("Room unavailable: "+id);
    K.closeCard();K.player.clearInput();
    for(let depth=1.2;depth<e.room[2]-.4;depth+=.35){
     for(let u=e.room[0]+.45;u<e.room[1]-.45;u+=.35){
      const x=e.x+e.nz*u-e.nx*depth,z=e.z-e.nx*u-e.nz*depth;
      if(K.interiors.roomAt(x,z)!==e||K.player.blocked(x,z))continue;
      K.player.pos.set(x,K.walkHeightAt(x,z),z);return;
     }
    }
    throw Error("No walkable station in "+id);
   },id);
   const panel=page.locator("#ka-arcade");
   for(const room of new Set(fixtures.games.map(g=>g.room))){
    await place(room);
    await page.evaluate(()=>window.__g.emit("act"));
    await panel.waitFor({state:"visible",timeout:10000});
    assert.equal(await panel.locator(".ka-game-row").count(),fixtures.games.filter(g=>g.room===room).length);
    await panel.locator(".ka-game-row button").first().click();
    await panel.locator("#ka-game-board").waitFor({state:"visible"});
    assert.ok(await panel.locator("#ka-time").innerText());
    await panel.locator("button").last().click();
    await panel.waitFor({state:"hidden"});
   }
   await place("library");
   const startXp=await page.evaluate(()=>window.__g.rpg.state.xp);
   assert.equal(await page.evaluate(()=>window.__g.arcade.openGame("shelf")),true);
   for(let n=0;n<3;n++){
    for(let i=0;i<5;i++){
     const buttons=panel.locator(".ka-grid button:not(:disabled)");
     const labels=await buttons.allTextContents();
     const idx=labels.indexOf(String(Math.min(...labels.map(Number))));
     assert.ok(idx>=0);await buttons.nth(idx).click();
    }
   }
   assert.match(await panel.locator("#ka-result").innerText(),/14 XP/);
   assert.equal(await page.evaluate(()=>window.__g.rpg.state.xp),startXp+14);
   await page.screenshot({path:out+"/arcade-"+lang+".png"});
   await panel.locator("button").last().click();
   await page.evaluate(()=>window.__g.gwanakUI.openMenu("arcade"));
   assert.equal(await page.locator("#gk-menu-body .gm-q").count(),13);
   assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
};
