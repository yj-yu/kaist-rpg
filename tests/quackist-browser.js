// node tests/run.js tests/quackist-browser.js
const assert = require("node:assert/strict");

module.exports = async ({ browser, base }) => {
  const page = await browser.newPage({ viewport: { width: 800, height: 400 } });
  page.on("pageerror", error => console.error(error));
  page.on("console", message => { if (message.type() === "error") console.error(message.text()); });
  const press = key => page.keyboard.press(key);
  const hud = page.locator("#overview [role=status]");
  const state = () => page.evaluate(() => {
    const K = window.__g;
    return {
      ...K.waterbirds.gooseStatus(), xp: K.rpg.state.xp,
      x: K.player.pos.x, z: K.player.pos.z,
      captures: JSON.parse(localStorage.getItem("kaist.quackist.v1") || "[]")
    };
  });
  async function freezeFrames() {
    await page.waitForFunction(() => window.__g?.waterbirds, null, { timeout: 90000 });
    await page.evaluate(() => {
      // The test reads the DOM HUD and game state. Keep software rendering cheap.
      window.__g.renderer.setSize(64, 48, false);
      const hooks = window.__g.frameHooks.splice(0);
      window.advance = frames => {
        for (let i = 0; i < frames; i++) for (const hook of hooks) hook(1 / 30);
      };
    });
  }
  const advance = frames => page.evaluate(n => window.advance(n), frames);
  try {
    await page.goto(base + "?gfx=low&lang=en", { waitUntil: "commit" });
    await freezeFrames();
    await page.locator("#c-close").click();
    const site = await page.evaluate(() => {
      const K = window.__g;
      for (const B of K.buildings.filter(B => B.b.in && B.b.k === "lecture" && B.b.d)) {
        for (const [bx, bz] of B.p) {
          for (const [dx, dz] of [[3,0], [-3,0], [0,3], [0,-3]]) {
            const x = bx + dx, z = bz + dz;
            if (K.player.blocked(x,z) || K.vehicles.occupiedAt(x,z) || K.distToBuilding(B,x,z) < 1) continue;
            if (K.buildingsNear(x,z,12).some(other => other !== B && K.distToBuilding(other,x,z) < 8)) continue;
            return { x, z, key: B.b.d };
          }
        }
      }
      throw Error("Missing walkable lecture hall fixture");
    });
    // Place three actual birds near the hall. All mission actions use the game controls.
    const stageBirds = () => page.evaluate(({ x, z }) => {
      const K = window.__g;
      const birds = K.waterbirds.flock.filter(b => ["goose","grey"].includes(b.kind) && b.mode === "patrol");
      if (birds.length < 3) throw Error("Missing goose flock");
      birds.slice(0,3).forEach((bird,i) => bird.position.set(x + i, K.walkHeightAt(x,z), z));
    }, site);
    const departure = await state();
    await stageBirds();
    // Start with the human on walkable ground a few metres from the nearest goose.
    await page.evaluate(({ x, z }) => {
      const K = window.__g;
      for (const [dx,dz] of [[5,0],[-5,0],[0,5],[0,-5]]) {
        if (K.player.blocked(x+dx,z+dz) || K.vehicles.occupiedAt(x+dx,z+dz)) continue;
        K.player.pos.set(x+dx,K.walkHeightAt(x+dx,z+dz),z+dz);
        return;
      }
      throw Error("Missing human departure fixture");
    }, site);
    const human = await state();
    await press("g");
    assert.equal((await state()).active, true);
    await press("g");
    const returned = await state();
    assert.deepEqual([returned.active, returned.x, returned.z], [false, human.x, human.z]);
    await stageBirds();
    await press("g");
    await press("f");
    assert.ok((await state()).followers >= 2);
    await press("e");
    await advance(190);
    assert.match(await hud.innerText(), /Goose timetable/);
    await press("e");
    assert.equal((await state()).xp, departure.xp);
    await press("f");
    await advance(1);
    assert.match(await hud.innerText(), /Flock Research/);
    await press("e");
    const captured = await state();
    assert.deepEqual(captured.captures, [site.key]);
    assert.equal(captured.xp, departure.xp + 40);
    assert.ok(Math.hypot(captured.x-human.x, captured.z-human.z) > 1);
    await page.reload({ waitUntil: "commit", timeout: 90000 });
    await freezeFrames();
    const loaded = await state();
    assert.deepEqual([loaded.active, loaded.followers, loaded.progress], [false, 0, null]);
    assert.ok(Math.hypot(loaded.x-human.x, loaded.z-human.z) < .2, "reload restores the human departure");
    assert.deepEqual(loaded.captures, [site.key]);
    assert.equal(loaded.captured, 1);
    assert.equal(loaded.xp, captured.xp);
    await stageBirds();
    await press("g");
    await press("f");
    assert.ok((await state()).followers >= 2);
    await press("e");
    const repeat = await state();
    assert.equal(repeat.progress, null);
    assert.equal(repeat.xp, captured.xp);
  } finally {
    await page.close();
  }
};
