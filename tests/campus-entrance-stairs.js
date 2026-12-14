// Walk up and down the lower side of N20's east entrance on the actual campus.
const assert = require("node:assert/strict");

module.exports = async ({ browser, base }) => {
  const reports = [];
  for (const touch of [false, true]) {
    const page = await browser.newPage({
      viewport: touch ? {width: 390, height: 780} : {width: 800, height: 520},
      isMobile: touch, hasTouch: touch,
    });
    try {
      await page.addInitScript(() => {
        localStorage.setItem("kaist.worldLetter.v1", "1");
        const raf = requestAnimationFrame;
        window.requestAnimationFrame = callback => {
          if (callback.name === "frame") { window.stairFrame = callback; return 0; }
          return raf(callback);
        };
      });
      await page.goto(base + "?gfx=low&play=off", {waitUntil: "commit"});
      await page.waitForFunction(() => window.__g?.player && window.stairFrame, null, {timeout: 120000});
      await page.evaluate(() => {
        const K = __g, P = K.player;
        K.closeCard();
        K.renderer.render = () => {};
        let now = performance.now();
        performance.now = () => now;
        const frame = () => window.stairFrame(now += 1000 / 60);
        frame(); frame(); frame();
        const x = -167.15, z = -585.2;
        P.pos.set(x, K.walkHeightAt(x, z), z);
        const walls = K.buildingMeshes.campus.filter(mesh => mesh.name.startsWith("campus-walls-"));
        const ray = new K.T.Raycaster(), down = new K.T.Vector3(0,-1,0);
        const paints = ["#bdb8aa", "#afa99e", "#b9b3a7"].map(c => new K.T.Color(c));
        K.scene.updateMatrixWorld(true);
        window.traceStairs = (direction, count) => {
          const samples = [];
          for (let i = 0; i < count; i++) {
            P.cam.yaw = direction * Math.PI / 2;
            frame();
            const {x, y, z} = P.pos;
            // Keep the same 2.8 m search span around the feet. The fixed 27.2 m
            // origin stopped above the current N20 landing at approximately 23.8 m.
            ray.far = 2.8;
            ray.set(new K.T.Vector3(x, y + ray.far / 2, z), down);
            const hit = ray.intersectObjects(walls, false).find(h => {
              const col = h.object.geometry.attributes.color, j = h.face.a;
              return Math.abs(h.face.normal.y) > .999 && paints.some(p =>
                Math.abs(col.getX(j)-p.r) + Math.abs(col.getY(j)-p.g) + Math.abs(col.getZ(j)-p.b) < .00001);
            });
            samples.push({x, y, gap: hit ? hit.point.y - y : null});
          }
          return samples;
        };
        for (const target of [document.body, document.getElementById("stick")]) {
          for (const type of ["keydown","keyup","pointerdown","pointerup","lostpointercapture"]) {
            target.addEventListener(type, event => Object.defineProperty(event, "timeStamp", {value: now}), true);
          }
        }
      });
      const driver = touch ? await page.context().newCDPSession(page) : null;
      const stick = touch ? await page.locator("#stick").boundingBox() : null;
      if (touch) await driver.send("Input.dispatchTouchEvent", {type:"touchStart",touchPoints:[{x:stick.x+stick.width/2,y:stick.y+1}]});
      else { await page.keyboard.down("Shift"); await page.keyboard.down("w"); }
      const ascent = await page.evaluate(() => traceStairs(1, 16));
      const descent = await page.evaluate(() => traceStairs(-1, 16));
      if (touch) await driver.send("Input.dispatchTouchEvent", {type:"touchEnd",touchPoints:[]});
      else { await page.keyboard.up("w"); await page.keyboard.up("Shift"); }
      const samples = [...ascent, ...descent], faces = samples.filter(s => s.gap !== null);
      reports.push({input:touch?"touch":"keyboard", travel:-167.15-ascent.at(-1).x,
        returned:descent.at(-1).x, faces:faces.length, buried:Math.max(...faces.map(s=>s.gap)),
        maxStep:Math.max(...samples.slice(1).map((s,i)=>Math.abs(s.y-samples[i].y)))});
    } finally { await page.close(); }
  }
  console.log("N20 entrance ascent and descent", reports);
  for (const r of reports) {
    assert(r.travel>3 && Math.abs(r.returned+167.15)<.08, "walk the complete approach in both directions");
    assert(r.faces>=10 && r.buried<.005, "feet stay on each visible tread and landing");
    assert(r.maxStep<.24, "the lowest side of the approach also meets the terrain in ordinary risers");
  }
};
