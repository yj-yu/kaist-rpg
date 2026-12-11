// Exercise the district renderer with a real supplemental footprint and its published sign.
const assert = require("node:assert/strict");

module.exports = async function checkDistrictStorefront(page) {
  const result = await page.evaluate(async () => {
    const K = window.__g, city = K.cityWalk;
    const asset = file => new URL(file, document.baseURI).href;
    const index = await (await fetch(asset("content/daejeon/index.json"))).json();
    const tile = await (await fetch(asset("content/daejeon/tiles/13_7.json?v=" + index.version))).json();
    const building = tile.b.find(b => b.id === "osm:w1365668699:0");
    const sign = tile.s.find(s => s.b === building.id);
    const pos = {x:sign.p[0], z:sign.p[1]};
    // Simulate a later survey extending the preserved geometry over this same real footprint.
    const withSurvey = window.KaistCityMask.withLegacyBuildings([{p:building.p}]);
    async function sample(overlapsLegacyBuilding) {
      const scene = new K.T.Scene();
      const layer = await window.KaistDaejeonNeighborhoodCoverage.create(
        {...K,scene}, {...city,stream:{overlapsLegacyBuilding}}, asset);
      try {
        await layer.ready(pos.x,pos.z);
        layer.update(pos,performance.now());
        const boards = scene.getObjectByName("daejeon-street-signs");
        return {collision:layer.blocked(...building.c), visible:boards.userData.names.includes(sign.name),
                otherBoards:boards.userData.names.filter(name => name !== sign.name)};
      } finally {
        layer.dispose();
      }
    }
    return {name:sign.name, normal:await sample(city.stream.overlapsLegacyBuilding),
            protected:await sample(withSurvey.overlapsBuilding)};
  });
  assert(result.normal.collision && result.normal.visible, result.name + " should have a wall and a sign");
  assert(!result.protected.collision && !result.protected.visible, result.name + " should yield to its legacy host");
  assert(result.normal.otherBoards.some(name => result.protected.otherBoards.includes(name)),
    "nearby signs outside the protected footprint remain visible");
  console.log("District supplemental storefront", result.name);
};
