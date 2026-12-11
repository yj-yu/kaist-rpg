const assert = require("node:assert/strict");

// Surveyed wall segments where regular 12 m probes missed an intervening DEM valley.
module.exports = async function checkFoundationSeams(page) {
  const worst = await page.evaluate(async () => {
    const K = window.__g;
    const gaps = [];
    for (const [tile,id,x,z] of [
      ["-20_36","kr:48:301:5",-9775,18140.266037735848],
      ["6_1","kr:74:266:23",3475,640.5651933701657],
      ["6_-4","kr:73:261:12",3025,-1884.308547008547]
    ]) {
      if (!await K.daejeon.prepare(x,z)) throw Error("City tiles unavailable at "+id);
      const building = K.daejeon.active.get(tile).buildings.buildings.find(b=>b.i===id);
      gaps.push(building.base-K.hAt(x,z));
    }
    return Math.max(...gaps);
  });
  assert.ok(worst <= -.149, "the shell extends at least 0.149 m below each terrain trough; gap="+worst);
};
