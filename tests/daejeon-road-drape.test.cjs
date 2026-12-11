const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const T = require("../three.min.js");
const manifest = require("../content/daejeon/manifest.json");
const station = require("../content/daejeon/chunks/80_273.json");

test("station road samples each cross-section once at both detail levels", async () => {
  const tiles = manifest.regions.flatMap(region => region.chunks);
  const records = [80, 81].map(x => tiles.find(tile => tile.tx === x && tile.tz === 273));
  const road = station.r.find(r => r.id === "kr:r:80:273:0");
  const responses = new Map([
    ["manifest.json", {schema: 1, regions: [{chunks: records}]}],
    [records[0].file, {b: [], r: [road], signs: []}],
    [records[1].file, {b: [], r: [], signs: []}]
  ]);
  const context = {
    window: {}, document: {baseURI: "https://fixture.invalid/"}, URL, AbortController,
    performance, console, requestAnimationFrame: setImmediate,
    fetch: async url => ({ok: true, json: async () => responses.get(url.pathname.slice(1))})
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../daejeon-city-stream.js"),"utf8"),context);
  const scene = new T.Scene();
  const elevation = (x,z) => .1*x - .2*z;
  let queries = 0;
  const stream = await context.window.KaistCityStream.create({T, scene, tier:"low"}, {
    manifestURL:"manifest.json", mask:{filterChunk: c => c},
    heightAt(x,z) { queries++; return elevation(x,z); }
  });
  try {
    for (const [i, spacing] of [12,36].entries()) {
      const [x,z,u,v] = records[i].bounds;
      const sections = road.p.slice(1).reduce((n,[bx,bz],j) =>
        n + Math.ceil(Math.hypot(bx-road.p[j][0],bz-road.p[j][1])/spacing), 0);
      queries = 0;
      stream.update((x+u)/2,(z+v)/2);
      await stream.whenIdle();
      const lod = i === 0 ? "near" : "far";
      const positions = scene.getObjectByName("daejeon-80,273-"+lod).geometry.getAttribute("position");
      assert.equal(positions.count, sections*6);
      assert.equal(queries, (sections+1)*2);
      for (let j=0;j<positions.count;j++) {
        const expected = elevation(positions.getX(j),positions.getZ(j))+.07;
        assert.ok(Math.abs(positions.getY(j)-expected)<.001,"both edges follow terrain within 1 mm");
      }
    }
  } finally { stream.dispose(); }
});
