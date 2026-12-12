// Run after generating the review page with tools/rodeo-board.cjs.
const assert=require("node:assert/strict");
module.exports=async({browser,base})=>{
  const page=await browser.newPage();
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  try{
    await page.goto(base+"docs/realism/neighborhoods/rodeo.html");
    assert.equal(await page.locator("#rail button").count(),30);
    await page.locator("#next").click();
    assert.match(await page.locator("#label").innerText(),/rodeo-02/);
    await page.locator("#prev").click();
    const buffer=Buffer.from(await page.locator("#render").evaluate(img=>img.src.split(",")[1]),"base64");
    await page.locator("#choose").setInputFiles({name:"fixture.webp",mimeType:"image/webp",buffer});
    await page.waitForFunction(()=>!document.getElementById("split").disabled);
    assert(await page.locator("#photo").isVisible());
    await page.locator("#prev").click();
    assert.match(await page.locator("#label").innerText(),/rodeo-30/);
    assert(await page.locator("#photo").isHidden());
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
};
