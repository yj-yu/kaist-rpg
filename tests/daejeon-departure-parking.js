// At this vertex, two arms share one road ID. Check the real parked vehicle and walking collision.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const {places} = require("../content/daejeon/destinations.json");
const entry = places.find(place => place.id === "junggu-south");

module.exports = async ({browser,base}) => {
  const page = await browser.newPage({viewport:{width:400,height:300}});
  try {
    if (process.env.DAEJEON_CITY_DATA) {
      const directory = process.env.DAEJEON_CITY_DATA;
      await page.route("**/content/daejeon/manifest.json*", async route => {
        const manifest = JSON.parse(await fs.readFile(path.join(directory,"manifest.json")));
        await route.fulfill({json:{...manifest,preview:places,licenseFile:"ATTRIBUTION.md"}});
      });
      await page.route("**/content/daejeon/chunks/*.json*", route => {
        const file = new URL(route.request().url()).pathname.split("/").pop();
        return route.fulfill({path:path.join(directory,"chunks",file),contentType:"application/json"});
      });
    }
    await page.addInitScript(() => {
      localStorage.setItem("kaist.worldLetter.v1","1");
      const raf = requestAnimationFrame.bind(window);
      window.requestAnimationFrame = cb => cb.name === "frame" ? 0 : raf(cb);
    });
    await page.goto(base+"?city="+entry.id+"&gfx=low&server=off",{waitUntil:"commit"});
    await page.waitForFunction(() => window.__g?.player.inCity,null,{timeout:120000});
    const result = await page.evaluate(async ({x,z,route}) => {
      const K=window.__g, city=K.cityWalk, vehicles=K.vehicles;
      await city.stream.whenIdle();
      const car = vehicles.fleet.find(v=>v.city);
      if (!car) throw Error("Expected a parked explorer car at the road entry");
      const [nextX,nextZ]=route.points[1];
      const yaw=Math.atan2(nextX-x,nextZ-z), occupied=[];
      for (let i=0;i<=80;i++) {
        const px=x+Math.sin(yaw)*i/10, pz=z+Math.cos(yaw)*i/10;
        if (!city.readyAt(px,pz) || city.blocked(px,pz) || vehicles.cityOccupiedAt(px,pz)) occupied.push(i/10);
      }
      return {occupied,prompt:vehicles.prompt(),alignment:Math.abs(Math.cos(yaw-car.yaw)),
        parked:[car.x,car.z],spawn:[K.player.pos.x,K.player.pos.z]};
    },entry);
    assert.deepEqual(result.spawn,[entry.x,entry.z]);
    assert.deepEqual(result.occupied,[],"first eight metres must be walkable beside parked car");
    assert.ok(result.alignment>.999,"car must be parallel to outbound road");
    assert.match(result.prompt,/아반떼.*운전|Drive .*Avante/);
    console.log(JSON.stringify(result));
  } finally {
    await page.close();
  }
};
