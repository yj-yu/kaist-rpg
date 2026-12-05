// Actual game boot and authored GLB locomotion/wardrobe smoke, not a joint-only test.
const assert=require("node:assert/strict");
module.exports=async({browser,base,out})=>{
 for(const mobile of [false,true]){
  const name=mobile?"mobile":"desktop";
  const page=await browser.newPage(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:800}});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  try{
   await page.addInitScript(()=>{localStorage.setItem("kaist.worldLetter.v1","1");localStorage.removeItem("etaverse.avatar.v1");});
   await page.goto(base+"?gfx=low&server=off&weather=off", {waitUntil:"commit"});
   await page.waitForFunction(()=>window.__g?.avatar?.status==="ready"&&!document.getElementById("hud").hidden,null,{timeout:150000});
   const info=await page.evaluate(()=>{const k=__g,a=k.avatar,p=k.player;return {skinCount:a.skinCount,clip:a.clip,hidden:!p.mesh.userData.figure.visible,attached:a.model.parent.parent===p.mesh,profile:a.profile};});
   assert(info.skinCount>=4&&info.clip==="Idle"&&info.hidden&&info.attached,JSON.stringify(info));
   await page.evaluate(()=>{__g.closeCard?.();for(const d of document.querySelectorAll("dialog[open]"))d.close();document.activeElement?.blur();__g.player.cam.dist=5;});
   await page.waitForTimeout(700);
   await page.evaluate(()=>{__g.closeCard?.();document.activeElement?.blur();});
   if(mobile){
    const b=await page.locator("#stick").boundingBox();assert(b,"mobile joystick");
    const cdp=await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height*.17),id:1}]});
    try{await page.waitForFunction(()=>["Walk","Run"].includes(__g.avatar.clip),null,{timeout:30000});await page.screenshot({path:out+"/avatar-"+name+"-move.png"});}
    finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
   }else{
    await page.keyboard.down("w");try{await page.waitForFunction(()=>__g.avatar.clip==="Walk",null,{timeout:30000});await page.screenshot({path:out+"/avatar-walk.png"});await page.keyboard.down("Shift");try{await page.waitForFunction(()=>__g.avatar.clip==="Run",null,{timeout:30000});await page.screenshot({path:out+"/avatar-run.png"});}finally{await page.keyboard.up("Shift");}}finally{await page.keyboard.up("w");}
   }
   await page.evaluate(()=>{__g.player.clearInput();__g.avatar.open();});
   await page.locator("#avatar-wardrobe").waitFor({state:"visible"});
   await page.locator("#avatar-outfit").selectOption("casual-f");
   await page.locator("#avatar-top").fill("#26965a");
   await page.locator("#avatar-wardrobe").getByRole("button",{name:"적용",exact:true}).click();
   await page.waitForFunction(()=>__g.avatar.status==="ready"&&__g.avatar.profile.outfit==="casual-f",null,{timeout:90000});
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("etaverse.avatar.v1")));assert.equal(saved.outfit,"casual-f");assert.equal(saved.colors.top,"#26965a");
   await page.screenshot({path:out+"/avatar-"+name+"-custom.png"});
   assert.deepEqual(errors,[]);
   console.log(name,JSON.stringify(info),"wardrobe persisted");
  }catch(e){await page.screenshot({path:out+"/avatar-"+name+"-failure.png"}).catch(()=>{});throw e;}finally{await page.close();}
 }
};
