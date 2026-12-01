// node tests/run.js tests/dorm-respawn.js /tmp/kaist-dorm
const assert = require("node:assert/strict");
module.exports = async ({ browser, base }) => {
  for (const mobile of [false, true]) {
    const page = await browser.newPage(mobile
      ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }
      : { viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    try {
      await page.goto(base + (mobile ? "?gfx=low&lang=en" : "?gfx=mid"));
      const choice = page.locator("#character-choice");
      await choice.waitFor({ state: "visible", timeout: 90000 });
      await page.keyboard.press("Escape"); assert.ok(await choice.isVisible());
      for (const gender of ["female", "male"]) {
        if (!(await choice.isVisible())) {
          await page.locator("#b-help").click();
          await page.locator("#c-character").click();
        }
        await choice.locator(`[data-gender="${gender}"]`).click();
        await page.evaluate(() => {
          const K = __g;
          K.closeCard(); K.wanted.report = () => false;
          K.combat.applyHealth(0);
          // Advance the actual recovery handler without depending on frame rate.
          for (let i = 0; i < 90; i++) for (const hook of K.frameHooks) hook(1 / 30);
        });
        const result = await page.evaluate(() => {
          const K = __g, P = K.player;
          const codes = K.dormRespawn.gender === "female" ? ["N19"] : ["N16", "N14"];
          return { hp: K.combat.hp, blocked: P.blocked(P.pos.x, P.pos.z),
            near: K.buildings.some(B => codes.includes(B.b.d) && K.distToBuilding(B, P.pos.x, P.pos.z) < 12) };
        });
        assert.equal(result.hp, 100); assert.equal(result.blocked, false); assert.ok(result.near);
      }
      await page.reload();
      await page.waitForFunction(() => window.__g?.player, null, { timeout: 90000 });
      assert.equal(await choice.isVisible(), false);
      assert.equal(await page.evaluate(() => __g.dormRespawn.gender), "male");
      assert.deepEqual(errors, []);
    } finally { await page.close(); }
  }
};
