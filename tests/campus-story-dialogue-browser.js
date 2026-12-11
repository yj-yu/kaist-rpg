// Exercise the NPC and arcade cards with the same controls players see.
const assert=require("node:assert/strict");

module.exports=async({browser,base})=>{
 for(const [lang,width,height] of [["ko",960,640],["en",390,780]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:lang==="en",hasTouch:lang==="en"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  try{
   await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
   await page.goto(base+"?gfx=low&play=off&lang="+lang,{waitUntil:"commit"});
   await page.waitForFunction(()=>window.__g?.campusStories?.status().ready,null,{timeout:120000});
   await page.evaluate(()=>{window.__g.renderer.setSize(80,64,false);window.__g.closeCard();});

   async function visitStory(id,resumeLabel){
    await page.evaluate(id=>{
     const K=window.__g,B=K.campusStories.list().find(q=>q.id===id).building;
     for(const [bx,bz] of B.p)for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2],[3,3],[-3,-3],[5,0],[0,5]]){
      const x=bx+dx,z=bz+dz;
      if(K.player.blocked(x,z)||K.interiors.roomAt(x,z)||K.distToBuilding(B,x,z)>6)continue;
      K.player.pos.set(x,K.walkHeightAt(x,z),z);
      K.openCard(B,K.rpg.visit(B));return;
     }
     throw Error("No accessible exterior for "+id);
    },id);
    await page.locator("#campus-story-card select").selectOption(id);
    const action=page.locator("#campus-story-card button");
    if(resumeLabel)assert.equal(await action.innerText(),resumeLabel);
    await action.click();
   }
   const story=page.locator("#campus-story-card"),board=page.locator("#ka-game-board");
   const report=board.getByRole("button",{name:/결과 보고|Report back/});
   const game="lab-ae-mai";
   async function playInspection(){
    const reference=await board.locator(".ka-maze span").allTextContents();
    const tiles=board.locator(".ka-grid button");
    const labels=await tiles.allTextContents();
    assert.equal(labels.length,16);
    const changes=labels.flatMap((value,i)=>value===reference[i]?[]:[i]);
    assert.equal(changes.length,4);
    for(const i of changes)await tiles.nth(i).click();
    await board.locator(".ka-celebrate").waitFor();
   }
   await visitStory(game);
   await story.getByRole("button",{name:lang==="ko"?"이야기 계속":"Continue the story"}).click();
   await story.getByRole("button",{name:lang==="ko"?"챌린지 시작":"Start challenge"}).click();
   await playInspection();
   assert.equal(await report.count(),1);
   await report.click();
   await story.getByRole("button",{name:lang==="ko"?"이야기 마무리":"Finish the story"}).click();
   assert.equal(await page.evaluate(()=>__g.campusStories.status().active),null);
   assert.equal(await page.evaluate(()=>__g.campusStories.status().completed),1);

   // Replaying the same arcade outside the quest must keep the ordinary result controls.
   await page.locator("#c-close").click();
   assert.equal(await page.evaluate(id=>__g.arcade.openGame(id),game),true);
   await playInspection();
   assert.equal(await report.count(),0);
   await page.locator("#ka-arcade button").last().click();
   await visitStory("arrival");
   await story.getByRole("button",{name:lang==="ko"?"이야기 계속":"Continue the story"}).click();
   assert.match(await story.innerText(),/E11/);
   const pauseLabel=lang==="ko"?"진행 저장하고 보류":"Save and pause",resumeLabel=lang==="ko"?"이어서 하기":"Resume story";
   await page.locator("#c-close").click();
   await page.locator("#hx-quest").click();
   await page.getByRole("button",{name:pauseLabel}).click();
   const rows=page.locator("#gk-story-results");
   const filter=page.getByRole("combobox",{name:lang==="ko"?"퀘스트 상태":"Quest status"});
   await filter.selectOption("paused");
   assert.equal(await rows.locator("article").count(),1);
   assert.match(await rows.innerText(),/E11/);
   await filter.selectOption("available");
   const another=await page.evaluate(()=>__g.campusStories.list().find(q=>q.id==="math").title);
   await page.locator("#gk-story-search").fill(another);
   await rows.getByRole("button",{name:lang==="ko"?"퀘스트 수락":"Accept quest",exact:true}).first().click();
   await page.getByRole("button",{name:pauseLabel}).click();
   await page.reload({waitUntil:"commit"});
   await page.waitForFunction(()=>window.__g?.campusStories?.status().ready,null,{timeout:120000});
   await page.evaluate(()=>{__g.renderer.setSize(80,64,false);__g.closeCard();});
   await page.locator("#hx-quest").click();
   await filter.selectOption("paused");assert.equal(await rows.locator("article").count(),2);
   const arrival=rows.locator("article").filter({hasText:"E11"});
   await arrival.getByRole("button",{name:resumeLabel}).click();
   assert.deepEqual(await page.evaluate(()=>{const a=__g.campusStories.status().active;return [a.id,a.step,a.building.b.d];}),["arrival",1,"E11"]);
   await page.getByRole("button",{name:pauseLabel}).click();
   await page.locator("#gk-menu-close").click();
   await visitStory("arrival",resumeLabel);
   assert.match(await story.innerText(),/2\/3/);
   assert.equal(await page.evaluate(()=>__g.campusStories.status().paused),1);
   assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
};
