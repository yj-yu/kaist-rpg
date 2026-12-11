// OSM relation 20281131 has a courtyard and crosses two 500 m tile borders.
const assert = require("node:assert/strict");
const path = require("node:path");

module.exports = async ({browser, base, out}) => {
  const page = await browser.newPage({viewport:{width:480,height:320}});
  page.on("console", message => { if (message.text().startsWith("Daejeon ")) console.warn(message.text()); });
  try {
    await page.route("**/minimap-fixture", route => route.fulfill({
      contentType:"text/html",
      body:'<canvas width="320" height="160"></canvas>' +
        ["three.min.js","daejeon-building-kit.js","daejeon-buildings.js","daejeon-roads.js","daejeon-street-kit.js","daejeon-city.js"]
          .map(file => '<script src="'+file+'"></script>').join("")
    }));
    await page.goto(base + "minimap-fixture");
    const result = await page.evaluate(async () => {
      const meta = await fetch("content/daejeon/index.json").then(response => response.json());
      const K = {T:THREE,scene:new THREE.Scene(),renderer:{shadowMap:{enabled:false}},
        buildings:[],bounds:meta.preservedBounds,BASE:0,hAt:()=>0,walkHeightAt:()=>0,
        roadAt:()=>null,buildingAt:()=>null,onFrame:fn=>{K.frame=fn;}};
      KaistDaejeon.install(K);
      const ctx = document.querySelector("canvas").getContext("2d",{willReadFrequently:true});
      const start = {x:-3750,z:3300};
      function sample(x,z) {
        return Array.from(ctx.getImageData(Math.floor((x-start.x)*.32),Math.floor((z-start.z)*.32),1,1).data);
      }
      function draw() { K.daejeon.drawMini(ctx,start,.32,1200); }
      // Warm the eastern neighbor's cache before the building owner loads.
      await K.daejeon.prepare(-2750,3750);
      draw();
      const before = sample(-3474,3538);
      await K.daejeon.prepare(-3750,3750);
      draw();
      const points = [[-3474,3538],[-3545,3490],[-3550,3540],[-3506,3562],[-3490,3562]];
      window.unloadOwner = () => {
        // The eastern neighbor stays resident at the edge of the desktop render radius.
        K.player = {pos:{x:-1750,z:3750}};
        K.frame(0,performance.now()+1000);
        draw();
        return {resident:K.daejeon.active.has("-7_7"),owner:K.daejeon.active.has("-8_7"),
          pixel:sample(-3474,3538),collision:!!K.buildingAt(-3474,3538)};
      };
      return {before, probes:points.map(([x,z]) => ({
        color:sample(x,z), id:K.buildingAt(x,z)?.b.id || null
      }))};
    });
    const shell = [185,185,176,255];
    assert.notDeepEqual(result.before,shell);
    for (const probe of result.probes.slice(0,3)) {
      assert.equal(probe.id,"osm:r20281131:0", JSON.stringify(result));
      assert.deepEqual(probe.color,shell);
    }
    for (const probe of result.probes.slice(3)) {
      assert.equal(probe.id,null);
      assert.notDeepEqual(probe.color,shell);
    }
    await page.locator("canvas").screenshot({path:path.join(out,"city-minimap-courtyard.png")});
    assert.deepEqual(await page.evaluate(() => window.unloadOwner()),
      {resident:true,owner:false,pixel:result.before,collision:false});
  } finally { await page.close(); }
};
