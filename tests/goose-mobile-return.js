// node tests/run.js tests/goose-mobile-return.js
const assert = require("node:assert/strict");

module.exports = async ({ browser, base }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true
  });
  try {
    await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
    await page.goto(base + "?gfx=low&lang=ko", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(()=>window.__g?.waterbirds, null,{timeout:90000});
    await page.evaluate(()=>window.__g.closeCard?.());
    const button = page.getByRole("button", { name: "거위 (G)", exact: true });
    const hud = page.locator("#hint.gk-goose-hint");
    // Start on walkable ground near a real patrolling goose.
    const start = await page.evaluate(() => {
      const K = window.__g, P = K.player;
      for (const bird of K.waterbirds.flock) {
        if (!["goose", "grey"].includes(bird.kind) || bird.mode !== "patrol") continue;
        for (const [dx, dz] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) {
          const x = bird.position.x + dx, z = bird.position.z + dz;
          if (P.blocked(x, z) || K.vehicles.occupiedAt(x, z)) continue;
          P.pos.set(x, K.walkHeightAt(x, z), z);
          return { x, z };
        }
      }
      throw Error("No walkable approach to a patrolling goose");
    });
    const read = () => page.evaluate(() => {
      const K = window.__g, P = K.player;
      return { goose: !!K.waterbirds.possessed, humanVisible: P.mesh.visible, x: P.pos.x, z: P.pos.z };
    });

    await button.tap();
    await hud.waitFor({ state: "visible" });
    const goose = await read();
    assert.ok(goose.goose && !goose.humanVisible, "first tap possesses the goose");
    assert.ok(Math.hypot(goose.x - start.x, goose.z - start.z) > 1, "possession moves the player");
    await button.tap();
    await hud.waitFor({ state: "hidden" });
    const human = await read();
    assert.ok(!human.goose && human.humanVisible, "second tap restores the human");
    assert.ok(Math.hypot(human.x - start.x, human.z - start.z) < 0.1, "return to within 10 cm of departure");
    console.log("Mobile goose return", { start, goose, human });
  } finally {
    await page.close();
  }
};
