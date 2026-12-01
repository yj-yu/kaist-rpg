// node tests/run.js tests/goose-mobile-honk.js
const assert = require("node:assert/strict");

module.exports = async ({ browser, base }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true
  });
  try {
    await page.goto(base + "?gfx=low&lang=ko", { waitUntil: "domcontentloaded" });
    await page.locator("#c-close").tap({ timeout: 90000 });
    const toggle = page.getByRole("button", { name: "거위 (G)", exact: true });
    // Approach an existing group; the birds and the game loop keep running normally.
    await page.evaluate(() => {
      const K = window.__g;
      const birds = K.waterbirds.flock.filter(b => ["goose", "grey"].includes(b.kind) && b.mode === "patrol");
      const leader = birds.find(b => birds.filter(other => other.position.distanceToSquared(b.position) < 64).length >= 3);
      if (!leader) throw Error("No group of three patrolling geese");
      K.player.pos.copy(leader.position);
    });
    await toggle.tap();
    const hud = page.locator("#overview [role=status]");
    await hud.waitFor({ state: "visible" });
    assert.match(await hud.innerText(), /거위 군단 0\/5/);
    await page.getByRole("button", { name: "주먹", exact: true }).tap();
    const feedback = page.locator("#toasts .toast").filter({ hasText: /^꽥! 거위 군단/ });
    await feedback.waitFor({ state: "visible" });
    const message = await feedback.innerText();
    const escorts = await page.evaluate(() => window.__g.waterbirds.flock
      .flatMap((bird, index) => bird.mode === "escort" ? [index] : []));
    assert.ok(escorts.length >= 2, "nearby geese joined as escorts");
    assert.equal(message, "꽥! 거위 군단 " + escorts.length + "/5");
    await hud.filter({ hasText: "거위 군단 " + escorts.length + "/5" }).waitFor();
    await toggle.tap();
    await hud.waitFor({ state: "hidden" });
    const released = await page.evaluate(indices => {
      const birds = window.__g.waterbirds;
      return {
        active: !!birds.possessed, followers: birds.gooseStatus().followers,
        modes: indices.map(i => birds.flock[i].mode)
      };
    }, escorts);
    assert.equal(released.active, false);
    assert.equal(released.followers, 0);
    assert.ok(released.modes.every(mode => mode === "patrol"), "each recruited bird resumed patrol");
    console.log(message, "→ 인간 복귀, 순찰 복귀", escorts.length);
  } finally {
    await page.close();
  }
};
