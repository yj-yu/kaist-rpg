// node tests/run.js tests/goose-mobile-follow.js
const assert = require("node:assert/strict");

module.exports = async ({ browser, base }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce"
  });
  try {
    // Keep the normal frame loop and touch controls; skip only the unrelated invitation.
    await page.addInitScript(() => localStorage.setItem("kaist.worldLetter.v1", "1"));
    await page.goto(base + "?gfx=low&lang=ko", { waitUntil: "commit" });
    await page.waitForFunction(() => window.__g?.waterbirds, null, { timeout: 120000 });
    await page.evaluate(() => { window.__g.closeCard?.(); window.__g.renderer.setSize(64,48,false); });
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
    await page.getByRole("button", { name: "주먹", exact: true }).tap();
    await page.getByRole("button", { name: "건너뛰기", exact: true }).tap();
    const ids = await page.evaluate(() => window.__g.waterbirds.flock
      .flatMap((bird, i) => bird.mode === "escort" ? [i] : []));
    assert.ok(ids.length >= 2 && ids.length <= 3, "two or three free escorts; no supplies yet");
    // Let recruitment settle so initial convergence cannot count as following the drag.
    await page.waitForFunction(ids => {
      const K = window.__g;
      return ids.every(i => K.waterbirds.flock[i].position.distanceTo(K.player.pos) < 4);
    }, ids, { timeout: 90000 });
    const snapshot = () => page.evaluate(ids => {
      const K = window.__g;
      return [K.player.pos, ...ids.map(i => K.waterbirds.flock[i].position)].map(p => ({ x: p.x, z: p.z }));
    }, ids);
    const start = await snapshot();
    const stick = await page.locator("#stick").boundingBox();
    assert.ok(stick);
    const x = stick.x + stick.width / 2, y = stick.y + stick.height / 2;
    const input = await page.context().newCDPSession(page);
    const touch = (type, points) => input.send("Input.dispatchTouchEvent", { type, touchPoints: points });
    await touch("touchStart", [{ x, y }]);
    let end;
    try {
      await touch("touchMove", [{ x, y: y - stick.height * 0.4 }]);
      await page.waitForFunction(origin => {
        const p = window.__g.player.pos;
        return Math.hypot(p.x - origin.x, p.z - origin.z) >= 8;
      }, start[0], { timeout: 90000 });
      end = await snapshot();
    } finally {
      await touch("touchEnd", []);
    }
    const dx = end[0].x - start[0].x, dz = end[0].z - start[0].z;
    const travel = Math.hypot(dx, dz);
    for (let i = 1; i < end.length; i++) {
      const forward = ((end[i].x - start[i].x) * dx + (end[i].z - start[i].z) * dz) / travel;
      const gap = Math.hypot(end[i].x - end[0].x, end[i].z - end[0].z);
      assert.ok(forward > travel / 2 && gap < 4, "escort follows in the direction of joystick travel");
      console.log("leader, escort forward, gap (m)", travel.toFixed(2), forward.toFixed(2), gap.toFixed(2));
    }
    await toggle.tap();
    const released = await page.evaluate(ids => {
      const birds = window.__g.waterbirds;
      return [!!birds.possessed, birds.gooseStatus().followers, ...ids.map(i => birds.flock[i].mode)];
    }, ids);
    assert.deepEqual(released, [false, 0, ...ids.map(() => "patrol")]);
  } finally {
    await page.close();
  }
};
