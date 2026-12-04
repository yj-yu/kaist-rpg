// node tests/run.js tests/goose-cinema-controls.js
const assert = require("node:assert/strict");

module.exports = async ({ browser, base }) => {
  for (const ending of ["completion", "skip"]) {
    // First assembly plays once per session, so each path starts a fresh game.
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
      reducedMotion: "no-preference"
    });
    try {
      await page.goto(base + "?gfx=low&lang=ko", { waitUntil: "domcontentloaded" });
      await page.locator("#c-close").tap({ timeout: 90000 });
      await page.evaluate(() => {
        const K = window.__g;
        const birds = K.waterbirds.flock.filter(b => ["grey","goose"].includes(b.kind) && b.mode === "patrol");
        const leader = birds.find(b => birds.filter(other => other.position.distanceToSquared(b.position) < 64).length >= 3);
        if (!leader) throw Error("Missing patrol group");
        K.player.pos.copy(leader.position);
      });
      const goose = page.getByRole("button", { name: "거위 (G)", exact: true });
      await goose.tap();
      await page.getByRole("button", { name: "주먹", exact: true }).tap();
      const skip = page.getByRole("button", { name: "건너뛰기", exact: true });
      await skip.waitFor({ state: "visible" });
      assert.ok(await page.evaluate(() => window.__g.gooseCinema.active));
      if (ending === "skip") {
        await skip.tap();
      } else {
        await page.getByText("나는 군단이다!", { exact: true }).waitFor({ timeout: 90000 });
      }
      await skip.waitFor({ state: "hidden", timeout: 90000 });
      const state = await page.evaluate(() => ({
        active: window.__g.gooseCinema.active, possessed: !!window.__g.waterbirds.possessed
      }));
      assert.deepEqual(state, { active: false, possessed: true });
      await goose.tap();
      assert.equal(await page.evaluate(() => !!window.__g.waterbirds.possessed), false);
      console.log("PASS cinema", ending, "and return button");
    } finally {
      await page.close();
    }
  }
};
