// Exercise the browser's real touch event stream on the mobile map.
const assert = require("node:assert/strict");
module.exports = async ({browser, base}) => {
  const page = await browser.newPage({viewport:{width:390,height:780}, isMobile:true, hasTouch:true});
  try {
    await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
    await page.goto(base+"?gfx=low&lang=en",{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.gwanakUI);
    await page.evaluate(()=>{__g.renderer.setSize(80,64,false);__g.closeCard();});
    await page.locator("#hx-map").click();
    const canvas=page.locator("#gk-map-canvas");
    await canvas.evaluate(cv=>{
      const ctx=cv.getContext("2d"), scale=ctx.scale.bind(ctx);
      ctx.scale=(x,y)=>{ cv.dataset.zoom=String(x); return scale(x,y); };
    });
    await page.locator("#gk-map-search").fill("N11");
    await page.locator("#gk-map-results button").first().click();
    const rect=await canvas.boundingBox(), x=rect.x+rect.width/2, y=rect.y+rect.height/2;
    const client=await page.context().newCDPSession(page);
    const finger=(id,dx)=>({id,x:x+dx,y});
    const touch=(type,touchPoints)=>client.send("Input.dispatchTouchEvent",{type,touchPoints});
    const zoom=()=>canvas.evaluate(c=>Number(c.dataset.zoom));
    // Selecting a result raises the scale to at least 1 on the next paint.
    await page.waitForFunction(()=>Number(document.getElementById("gk-map-canvas").dataset.zoom)>=1);
    const start=await zoom();
    await touch("touchStart",[finger(1,-20),finger(2,20)]);
    await touch("touchMove",[finger(1,-40),finger(2,40)]);
    const waitForScale=target=>page.waitForFunction(expected=>{
      const actual=Number(document.getElementById("gk-map-canvas").dataset.zoom);
      return Math.abs(actual/expected-1)<.02;
    },target,{timeout:7000});
    await waitForScale(start*2);
    await touch("touchMove",[finger(1,-20),finger(2,20)]);
    await waitForScale(start);
    await touch("touchEnd",[]);
    assert.match(await page.locator("#gk-map-status").innerText(),/N11/);
    await page.locator("#gk-map-close").click();
    assert.equal(await page.locator("#kaist-map").evaluate(m=>m.open),false);
  } finally {
    await page.close();
  }
};
