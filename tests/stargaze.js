// Exercise the amphitheater telescope through the game controls and canvas.
const assert = require("node:assert/strict");
const path = require("node:path");

module.exports = async ({browser, base, out}) => {
  const failures = [];
  for (const [mode, width, touch] of [["pc",780,false],["touch",390,true]]) {
    const page = await browser.newPage({viewport:{width:320,height:240},isMobile:touch,hasTouch:touch});
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    try {
      await page.addInitScript(() => localStorage.setItem("kaist.worldLetter.v1","1"));
      await page.goto(base+"?gfx=low&avatar=classic&play=off&lang=ko&daily=0",{waitUntil:"commit"});
      await page.waitForFunction(() => window.__g?.stargaze?.site(), null, {timeout:120000});
      await page.evaluate(() => {
        const K=__g,s=K.stargaze.site();
        K.renderer.setSize(120,90,false);
        K.closeCard(); K.clock.setTime(13,0);
        K.player.pos.set(s.x+1.5,K.walkHeightAt(s.x+1.5,s.z),s.z);
      });
      await page.setViewportSize({width,height:740});
      await page.evaluate(() => __g.renderer.setSize(120,90,false));
      const act = () => touch ? page.locator("#b-act").tap() : page.keyboard.press("e");
      const select = locator => touch ? locator.tap() : locator.click();
      const dialog = page.locator("#stargaze");
      await page.waitForFunction(() => document.querySelector("#hint")?.textContent.includes("망원경"));
      await act();
      await dialog.waitFor({state:"visible"});
      assert.ok(await dialog.locator(".grid button").first().isDisabled());
      await select(dialog.getByRole("button",{name:"닫기"}));
      await page.evaluate(() => __g.clock.setTime(22,0));
      await act();
      // The Dipper closes its bowl by returning to an earlier, already lit star.
      await select(dialog.getByRole("button",{name:/북두칠성/}));
      await page.waitForFunction(() => __g.stargaze.game?.show === false);
      const start = await page.evaluate(() => ({
        points:__g.stargaze.game.uniq,order:__g.stargaze.game.order,xp:__g.rpg.state.xp
      }));
      const box = await dialog.locator("canvas").boundingBox();
      const tap = i => {
        const x=box.x+box.width*start.points[i][0], y=box.y+box.height*start.points[i][1];
        return touch ? page.touchscreen.tap(x,y) : page.mouse.click(x,y);
      };
      const progress = () => page.evaluate(() => ({step:__g.stargaze.game.k,miss:__g.stargaze.game.miss}));
      await tap(start.order[0]);
      assert.deepEqual(await progress(), {step:1,miss:0}, "the highlighted starting star accepts a tap");
      await tap(start.order[1]); await tap(start.order[1]);
      assert.deepEqual(await progress(), {step:2,miss:0}, "a double tap at the trail endpoint is harmless");
      await tap(start.order[3]);
      assert.deepEqual(await progress(), {step:2,miss:1}, "another incorrect star still counts");
      await tap(start.order[2]);
      assert.match(await dialog.locator(".sub").textContent(), /다음 별/);
      for (let k=3;k<start.order.length;k++) await tap(start.order[k]);
      const end = await page.evaluate(() => ({seen:__g.stargaze.state.seen.dipper,xp:__g.rpg.state.xp}));
      assert.equal(end.seen,1); assert.equal(end.xp-start.xp,40);
      await dialog.screenshot({path:path.join(out,"stargaze-"+mode+".png")});
      assert.deepEqual(errors,[]);
      console.log(mode, "first star, double tap, miss, return path, logbook and 40 XP passed");
    } catch (error) { failures.push(mode+" "+error.message); }
    finally { await page.close(); }
  }
  assert.deepEqual(failures,[]);
};
