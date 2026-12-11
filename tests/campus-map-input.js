// Keyboard shortcuts and touch map entry use the actual HUD and native search input.
const assert = require("node:assert/strict");
module.exports = async ({browser, base}) => {
  for (const mobile of [false,true]) {
    const page = await browser.newPage({
      viewport: mobile ? {width:412,height:790} : {width:1000,height:700},
      isMobile:mobile, hasTouch:mobile
    });
    try {
      await page.addInitScript(() => localStorage.setItem("kaist.worldLetter.v1","1"));
      await page.goto(base+"?gfx=low&play=off&server=off", {waitUntil:"commit"});
      await page.waitForFunction(() => window.__g?.gwanakUI && !document.getElementById("hud").hidden);
      await page.evaluate(() => { __g.renderer.setSize(80,64,false); __g.closeCard(); });
      const map = page.locator("#kaist-map"), search = page.locator("#gk-map-search");
      const close = page.locator("#gk-map-close");
      const open = () => mobile ? page.locator("#hx-map").tap() : page.keyboard.press("m");
      await open();
      assert(await close.evaluate(el => el===document.activeElement));
      await page.keyboard.press("m");
      assert.equal(await map.evaluate(el => el.open),false);
      await open();
      if (mobile) await search.tap(); else await search.click();
      await page.keyboard.type("museum");
      assert.equal(await search.inputValue(),"museum");
      assert(await map.evaluate(el => el.open));
      if (mobile) await close.tap(); else await page.keyboard.press("Escape");
      assert.equal(await map.evaluate(el => el.open),false);
    } finally { await page.close(); }
  }
};
