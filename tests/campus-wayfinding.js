// Playwright through the same quest book, map and shuttle route controls used in game.
const assert=require("node:assert/strict");
module.exports=async({browser,base})=>{
 for(const [lang,width,height] of [["ko",900,600],["en",390,780]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:lang==="en",hasTouch:lang==="en"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  try{
   await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
   await page.goto(base+"?gfx=low&lang="+lang,{waitUntil:"commit"});
   await page.waitForFunction(()=>window.__g?.campusStories?.status().ready,null,{timeout:120000});
   await page.evaluate(()=>__g.closeCard());
   await page.locator("#hx-quest").click();
   const q=await page.evaluate(()=>__g.campusStories.list().find(q=>q.unlocked&&!q.done));
   await page.locator("#gk-story-search").fill(q.npc);
   const result=page.locator("#gk-story-results article").filter({hasText:q.title}).first();
   assert.ok((await result.innerText()).includes(q.npc));
   await result.getByRole("button",{name:lang==="ko"?"퀘스트 수락":"Accept quest"}).click();
   await page.locator("#gk-menu-close").click();
   await page.waitForFunction(()=>!document.getElementById("gk-guide-info").hidden);
   const storyLabel=await page.locator("#gk-guide-info").innerText();
   await page.locator("#hx-map").click();
   await page.getByRole("button",{name:lang==="ko"?"지도 확대":"Zoom in",exact:true}).click();
   await page.getByRole("button",{name:lang==="ko"?"지도 축소":"Zoom out",exact:true}).click();
   await page.locator("#gk-map-search").fill("N11");
   await page.locator("#gk-map-results button").first().click();
   const mapStatus=await page.locator("#gk-map-status").innerText();
   assert.match(mapStatus,/N11/);
   await page.locator("#gk-guide-start").click();
   assert.ok((await page.locator("#gk-guide-info").innerText()).includes(mapStatus));
   await page.locator("#gk-guide-info").click();await page.locator("#gk-guide-clear").click();
   await page.locator("#gk-map-close").click();
   assert.equal(await page.locator("#gk-guide-info").innerText(),storyLabel);
   await page.evaluate(()=>document.getElementById("b-shuttle-map").click());
   assert.equal(await page.locator("[data-platform]").count(),11);
   await page.locator('[data-platform="10"]').click();
   assert.match(await page.locator("#gk-guide-info").innerText(),/외국인교수아파트|International Faculty Apartments/);
   assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
};
