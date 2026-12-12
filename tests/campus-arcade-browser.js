// Real WebGL room/DOM regression. Run through tests/run.js.
const assert=require("node:assert/strict");
module.exports=async({browser,base,out})=>{
 for(const [lang,viewport,mobile] of [["ko",{width:1000,height:720},false],["en",{width:390,height:844},true]]){
  const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
  try{
   await page.goto(base+"?gfx=low&play=off&lang="+lang,{waitUntil:"commit"});
   await page.waitForFunction(()=>window.__g?.arcade?.list().length===382&&window.__g.campusStories?.status().ready,null,{timeout:90000});
   const fixtures=await page.evaluate(async()=>{
    const K=window.__g;K.renderer.setSize(80,64,false);K.closeCard();
    const games=K.arcade.list();return {games:games.map(g=>({id:g.id,room:g.room,club:g.club||null,lab:g.lab||null,type:g.type,exists:g.exists,point:g.point})),clubs:K.arcade.clubs().map(c=>({id:c.id,site:c.site,precision:c.precision,roomLabel:c.roomLabel,games:c.games.map(g=>g.id)})),entries:K.interiors.entries.map(e=>e.id)};
   });
   assert.equal(fixtures.games.length,382);assert.equal(fixtures.clubs.length,46);assert.equal(fixtures.clubs.filter(c=>c.precision==="fair").length,28);assert.ok(fixtures.games.every(g=>g.exists&&g.point?.every(Number.isFinite)));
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
   for(const room of new Set(fixtures.games.filter(g=>!g.room.startsWith("outdoor:")).map(g=>g.room))){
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
   const startXp=await page.evaluate(()=>{const K=window.__g;window.__arcadeWins=[];K.on("arcadeWin",e=>window.__arcadeWins.push(e));return K.rpg.state.xp;});
   assert.equal(await page.evaluate(()=>window.__g.arcade.openGame("shelf")),true);
   for(let n=0;n<3;n++){
    for(let i=0;i<5;i++){
     const buttons=panel.locator(".ka-grid button:not(:disabled)");
     const labels=await buttons.allTextContents();
     const idx=labels.indexOf(String(Math.min(...labels.map(Number))));
     assert.ok(idx>=0);
     if(!mobile&&n===0&&i===0)await buttons.nth(idx).focus();
     await buttons.nth(idx).click();
     if(!mobile&&n===0&&i===0)assert.equal(await panel.locator("#ka-game-board").evaluate(b=>b.contains(document.activeElement)&&!document.activeElement.disabled),true,"keyboard focus remains on the game board after redraw");
    }
   }
   assert.match(await panel.locator("#ka-result").innerText(),/14 XP/);
   const reward=await page.evaluate(()=>({xp:window.__g.rpg.state.xp,wins:window.__arcadeWins,ledger:window.__g.rpg.state.done["campus-arcade:v1"]}));
   assert.equal(reward.wins.length,1);assert.equal(reward.wins[0].id,"shelf");assert.equal(reward.wins[0].xp,14);assert.equal(reward.ledger.clears.shelf,1);assert.ok(reward.xp>=startXp+14);
   await page.screenshot({path:out+"/arcade-"+lang+".png"});
   await panel.locator("button").last().click();
   await page.evaluate(()=>window.__g.gwanakUI.openMenu("arcade"));
   assert.equal(await page.locator("#gk-menu-body .gm-q").count(),29);
   await page.evaluate(()=>window.__g.gwanakUI.closeMenu());
   // Walkable exterior fixture: no teleport into the building footprint.
   for(const g of fixtures.games.filter(g=>!g.club&&!g.lab&&g.room.startsWith("outdoor:"))){
    await page.evaluate(id=>{
     const K=window.__g,g=K.arcade.game(id),B=g.building;K.closeCard();K.player.clearInput();
     for(const [bx,bz] of B.p){for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2],[3,3],[-3,-3]]){
      const x=bx+dx,z=bz+dz;if(K.player.blocked(x,z)||K.interiors.roomAt(x,z)||K.distToBuilding(B,x,z)>6)continue;
      K.player.pos.set(x,K.walkHeightAt(x,z),z);if(K.arcade.at(id))return;
     }}throw Error("No walkable exterior at "+id);
    },g.id);
    assert.equal(await page.evaluate(id=>window.__g.arcade.at(id),g.id),true);
    await page.evaluate(id=>{const K=window.__g,B=K.arcade.game(id).building;K.openCard(B,K.rpg.visit(B));},g.id);
    await page.locator("#ka-outdoor-card button[data-game-id=\""+g.id+"\"]").click();
    await panel.waitFor({state:"visible"});await panel.locator("#ka-game-board").waitFor({state:"visible"});
    // Memory/order rounds intentionally show only the prompt before input opens.
    await panel.locator("#ka-game-board button:enabled").first().waitFor({state:"visible",timeout:10000});
    assert.equal(await panel.locator("#ka-result").innerText(),"","round must still be active: "+g.id);
    assert.ok(await panel.locator("#ka-game-board button").count());
    await panel.locator("button").last().click();await panel.waitFor({state:"hidden"});
   }
   // Club directory: published room references and unverified fair entries must be distinguishable.
   await page.evaluate(()=>window.__g.gwanakUI.openClub("haje"));
   await page.locator("#ka-menu-club").waitFor({state:"visible"});
   assert.equal(await page.locator("#ka-menu-club option").count(),46);
   assert.match(await page.locator("#gk-menu-body").innerText(),/2106/);
   assert.equal(await page.locator(".ka-club-game").count(),2);
   await page.locator("#ka-club-filter").selectOption("fair");
   assert.equal(await page.locator("#ka-menu-club option").count(),28);
   await page.locator("#ka-club-filter").selectOption("published");
   assert.equal(await page.locator("#ka-menu-club option").count(),18);
   await page.evaluate(()=>window.__g.gwanakUI.closeMenu());
   // One group at each building plus all ten new mechanic types.
   const selected=new Set(),types=new Set(),sites=new Set();
   for(const c of fixtures.clubs){const g=c.games[0];if(!sites.has(c.site)){sites.add(c.site);selected.add(g);}}
   const mechanicGames=await page.evaluate(()=>window.__g.arcade.list().filter(g=>g.club&&g.type.startsWith("club-")).map(g=>({id:g.id,type:g.type})));
   for(const g of mechanicGames){if(!types.has(g.type)){types.add(g.type);selected.add(g.id);}}
   assert.equal(types.size,10);
   for(const id of selected){
    const g=fixtures.games.find(g=>g.id===id);
    await page.evaluate(id=>{
     const K=window.__g,g=K.arcade.game(id),B=g.building;K.closeCard();K.player.clearInput();
     for(const [bx,bz] of B.p){for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2],[3,3],[-3,-3]]){
      const x=bx+dx,z=bz+dz;if(K.player.blocked(x,z)||K.interiors.roomAt(x,z)||K.distToBuilding(B,x,z)>6)continue;
      K.player.pos.set(x,K.walkHeightAt(x,z),z);if(K.arcade.at(id))return;
     }}throw Error("No walkable club exterior at "+id);
    },id);
    assert.equal(await page.evaluate(id=>window.__g.arcade.at(id),id),true);
    await page.evaluate(id=>{const K=window.__g,B=K.arcade.game(id).building;K.openCard(B,K.rpg.visit(B));},id);
    await page.locator("#ka-club-select").selectOption(g.club);
    await page.locator("#ka-club-card button[data-game-id=\""+id+"\"]").click();
    await panel.waitFor({state:"visible"});await panel.locator("#ka-game-board").waitFor({state:"visible"});
    // Memory/order rounds intentionally show only the prompt before input opens.
    await panel.locator("#ka-game-board button:enabled").first().waitFor({state:"visible",timeout:10000});
    assert.equal(await panel.locator("#ka-result").innerText(),"","round must still be active: "+g.id);
    assert.ok(await panel.locator("#ka-game-board button").count());
    await panel.locator("button").last().click();await panel.waitFor({state:"hidden"});
   }
   // Research atlas: all location evidence categories, department search, and each new mechanic.
   await page.evaluate(()=>window.__g.gwanakUI.openLab("ae-fdcl"));
   await page.locator("#ka-menu-lab").waitFor({state:"visible"});
   assert.equal(await page.locator("#ka-menu-lab option").count(),261);
   assert.equal(await page.locator("#ka-lab-dept option").count(),20);
   assert.match(await page.locator("#gk-menu-body").innerText(),/2312/);
   await page.locator("#ka-lab-filter").selectOption("published");
   assert.equal(await page.locator("#ka-menu-lab option").count(),216);
   await page.locator("#ka-lab-filter").selectOption("hub");
   assert.equal(await page.locator("#ka-menu-lab option").count(),45);
   await page.locator("#ka-lab-filter").selectOption("all");
   await page.locator("#ka-lab-search").fill("ae-fdcl");
   assert.equal(await page.locator("#ka-menu-lab option").count(),1);
   assert.equal(await page.locator(".ka-lab-game").count(),1);
   await page.evaluate(()=>window.__g.gwanakUI.closeMenu());
   assert.equal(await page.evaluate(()=>window.__g.arcade.game("lab-bcs-bmi").building.b.d),"W13");
   assert.ok(await page.evaluate(()=>window.__g.buildings.some(B=>B.b.d==="N29")));
   const labGames=fixtures.games.filter(g=>g.lab),newTypes=new Map();
   for(const g of labGames)if(g.type.startsWith("lab-")&&!newTypes.has(g.type))newTypes.set(g.type,g);
   assert.equal(labGames.length,261);assert.equal(newTypes.size,19);
   for(const g of newTypes.values()){
    await page.evaluate(id=>{
     const K=window.__g,g=K.arcade.game(id),B=g.building;K.closeCard();K.player.clearInput();
     for(const [bx,bz] of B.p)for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2],[3,3],[-3,-3],[5,0],[-5,0],[0,5],[0,-5]]){
      const x=bx+dx,z=bz+dz;if(K.player.blocked(x,z)||K.interiors.roomAt(x,z)||K.distToBuilding(B,x,z)>6)continue;
      K.player.pos.set(x,K.walkHeightAt(x,z),z);if(K.arcade.at(id))return;
     }throw Error("No walkable research exterior at "+id);
    },g.id);
    assert.equal(await page.evaluate(id=>window.__g.arcade.at(id),g.id),true);
    await page.evaluate(id=>{const K=window.__g,B=K.arcade.game(id).building;K.openCard(B,K.rpg.visit(B));},g.id);
    await page.locator("#ka-lab-select").selectOption(g.lab);
    await page.locator("#ka-lab-card button[data-game-id=\u0027"+g.id+"\u0027]").click();
    await panel.waitFor({state:"visible"});await panel.locator("#ka-game-board").waitFor({state:"visible"});
    // Memory/order rounds intentionally show only the prompt before input opens.
    await panel.locator("#ka-game-board button:enabled").first().waitFor({state:"visible",timeout:10000});
    assert.equal(await panel.locator("#ka-result").innerText(),"","round must still be active: "+g.id);
    assert.ok(await panel.locator("#ka-game-board button").count());
    await panel.locator("button").last().click();await panel.waitFor({state:"hidden"});
   }
   assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
};
