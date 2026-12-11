// Track a real three-building errand and preserve player-selected destinations.
const assert=require("node:assert/strict");

module.exports=async({browser,base})=>{
 for(const [lang,width,height] of [["ko",900,600],["en",390,780]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:lang==="en",hasTouch:lang==="en"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  try{
   await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
   const openGame=async(reload=false)=>{
    if(reload)await page.reload({waitUntil:"commit"});
    else await page.goto(base+"?gfx=low&play=off&lang="+lang,{waitUntil:"commit"});
    await page.waitForFunction(()=>window.KRPG?.specials?.ready&&KRPG.campusStories?.status().ready,null,{timeout:120000});
    await page.evaluate(()=>{KRPG.renderer.setSize(80,64,false);KRPG.closeCard();KRPG.clock.setTime(12);});
   };
   await openGame();
   await page.evaluate(()=>{
    const K=KRPG,s=K.specials.spot("oracle")[0];
    K.player.pos.set(s.x,K.walkHeightAt(s.x,s.z),s.z);
    K.campusStories.start("food"); // Same first destination as the errand.
   });
   await page.waitForFunction(()=>KRPG.specials.near()==="oracle");
   await page.evaluate(()=>KRPG.emit("act"));
   const dialog=page.locator("#specials"),guide=page.locator("#gk-guide-info");
   const track=dialog.getByRole("button",{name:/부탁 목적지 안내|Track request stops/});
   await dialog.getByRole("button",{name:/부탁 들어 보기|Hear the request/}).click();
   await dialog.getByRole("button",{name:/맡을게요|I'm on it/}).click();
   assert.match(await dialog.innerText(),/0\/3.*N11/);
   assert.match(await dialog.innerText(),lang==="ko"?/E 키를 누르세요/:/Tap the on-screen E/);
   assert.match(await track.getAttribute("aria-label"),/N11/);
   await track.click();
   const label=lang==="ko"?"학식 메뉴 예언가":"The Cafeteria Oracle";
   async function expectPin(site){
    await page.waitForFunction(({site,label})=>{
     const text=document.getElementById("gk-guide-info").textContent;
     return text.includes(site)&&text.includes(label);
    },{site,label});
   }
   const visit=code=>page.evaluate(code=>{
    const K=KRPG,B=K.buildings.find(B=>B.b.in&&B.b.d===code);
    K.openCard(B,K.rpg.visit(B));K.closeCard();
   },code);
   await expectPin("N11");
   await page.evaluate(()=>KRPG.emit("act"));
   await dialog.getByRole("button",{name:/부탁 그만두기|Drop request/}).click();
   assert.equal(await page.evaluate(()=>KRPG.wayfinding.manual),null);
   await dialog.getByRole("button",{name:/부탁 들어 보기|Hear the request/}).click();
   await dialog.getByRole("button",{name:/맡을게요|I'm on it/}).click();
   await track.click();
   await visit("E5");await expectPin("N11");
   await visit("N11");await expectPin("W2");
   await openGame(true); // Request and current target survive reloading the existing save.
   assert.equal(await page.evaluate(()=>KRPG.wayfinding.manual),null);
   await page.evaluate(()=>KRPG.specials.book());
   const entry=dialog.locator("li").filter({hasText:label});
   assert.match(await entry.innerText(),/1\/3.*W2/);
   await track.click();await expectPin("W2");
   // Choose another destination via the shuttle route control. Errand visits must leave it alone.
   await page.evaluate(()=>document.getElementById("b-shuttle-map").click());
   await page.locator('[data-platform="10"]').click();
   const shuttleName=/외국인교수아파트|International Faculty Apartments/;
   assert.match(await guide.innerText(),shuttleName);
   await visit("W2");assert.match(await guide.innerText(),shuttleName);
   await page.evaluate(()=>KRPG.specials.book());
   assert.match(await entry.innerText(),/2\/3.*E5/);
   await track.click();await expectPin("E5");
   await visit("E5");
   await page.waitForFunction(()=>!KRPG.wayfinding.manual&&KRPG.wayfinding.current()?.building?.b.d==="N11");
   assert.equal(await page.evaluate(()=>KRPG.specials.list().find(n=>n.id==="oracle").done),true);
   await page.evaluate(()=>KRPG.specials.book());
   assert.equal(await track.count(),0);assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
};
