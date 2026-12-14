const assert = require("node:assert/strict");
const cityHall = require("./daejeon/zones/zone-05.json").checkpoints[0];
const station = require("./daejeon/zones/zone-09.json").checkpoints[0];
const cityIndex = require("../content/daejeon/index.json");

const project = ({longitude, latitude}) => [
  (longitude - 127.361) * 111320 * Math.cos(36.37 * Math.PI / 180),
  (36.37 - latitude) * 110574
];

module.exports = async ({browser, base, out}) => {
  let testedNewFootprint = false;
  for (const [name, mobile, fixture] of [["city-hall-desktop", false, cityHall], ["station-mobile", true, station]]) {
    const [x, z] = project(fixture);
    const page = await browser.newPage(mobile
      ? {viewport:{width:390,height:844}, isMobile:true, hasTouch:true}
      : {viewport:{width:1100,height:760}});
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("response", response => {
      if (response.url().includes("/content/daejeon/") && response.status() >= 400)
        errors.push(`${response.status()} ${response.url()}`);
    });
    page.on("console", message => {
      if (["warning", "error"].includes(message.type()) && /Daejeon (map unavailable|tile failed|land cover unavailable)/.test(message.text()))
        errors.push(message.text());
    });

    try {
      await page.addInitScript(position => {
        localStorage.setItem("kaist.worldLetter.v1", "1");
        // An off-campus save is resumed only when it is recent (player.js).
        localStorage.setItem("kaist.pos", JSON.stringify({...position, t:Date.now()}));
      }, {x, z, yaw:1.6});
      await page.route("https://api.open-meteo.com/**", route => route.fulfill({
        json:{current:{weather_code:0,temperature_2m:12}}
      }));
      await page.goto(`${base}?gfx=${mobile ? "low" : "mid"}&lang=en`, {waitUntil:"commit"});
      await page.waitForFunction(([x,z]) => {
        const game = window.__g, player = game?.player;
        return player && Math.hypot(player.pos.x - x, player.pos.z - z) < 260 &&
          game.daejeon?.canEnter(x, z) && game.renderer.info.render.calls > 0;
      }, [x,z], {timeout:90000});
      if (await page.locator("#c-close").isVisible()) await page.locator("#c-close").click();

      const result = await page.evaluate(({x,z,buildingId,roadId}) => {
        const K = window.__g, P = K.player;
        const tiles = [...K.daejeon.active.values()];
        const buildings = tiles.flatMap(tile => tile.data.b);
        const roads = tiles.flatMap(tile => tile.data.r);
        const targetBuilding = buildings.find(b => b.id === buildingId);
        function collision(b) {
          const samples = [b.c, ...b.p.map(p => [(p[0]+b.c[0])/2, (p[1]+b.c[1])/2])];
          return samples.some(p => K.buildingAt(...p)?.b.id === b.id && P.blocked(...p));
        }
        const targetRoads = roads.filter(r => r.id === roadId);
        const distance = ([a,b]) => Math.hypot(x-a,z-b);
        const accessibleRoad = [...targetRoads, ...roads].find(road => road.p.some((b,i) => {
          const a = road.p[i-1];
          if (!a) return false;
          const px = (a[0]+b[0])/2, pz = (a[1]+b[1])/2, surface = K.roadAt(px,pz);
          return distance([px,pz]) < 220 && surface?.id === road.id && Number.isFinite(surface.surfaceY) && !P.blocked(px,pz);
        }));
        const terrain = tiles.find(tile => tile.tx === Math.floor(P.pos.x/500) && tile.tz === Math.floor(P.pos.z/500))
          ?.mesh.getObjectByName("daejeon-ground");
        const colors = terrain?.geometry.getAttribute("color");
        const positions = terrain?.geometry.getAttribute("position");
        return {tiles:tiles.length, buildings:buildings.length, roads:roads.length,
          collision:!!targetBuilding && collision(targetBuilding), sourceRoad:targetRoads.length > 0,
          accessibleRoad:accessibleRoad?.id, player:P.pos.toArray(), height:K.hAt(P.pos.x,P.pos.z),
          ground:!!colors && colors.count === positions.count && colors.array.every(c => Number.isFinite(c) && c >= 0 && c <= 1) &&
            positions.array.every(Number.isFinite)};
      }, {x,z,buildingId:fixture.buildingId,roadId:fixture.roadId});

      assert.ok(result.tiles >= 9 && result.buildings > 50 && result.roads > 30, JSON.stringify(result));
      assert.ok(result.collision && result.sourceRoad && result.accessibleRoad, JSON.stringify(result));
      assert.ok(result.ground && Number.isFinite(result.height) && result.player.every(Number.isFinite), JSON.stringify(result));
      // A full SwiftShader readback can queue behind city tile draws. Allow the
      // same capture budget as startup, without changing any gameplay deadlines.
      const capture = path => page.screenshot({path,timeout:90000});
      await capture(`${out}/${name}.png`);
      if (cityIndex.storefronts) {
        const front = await page.evaluate(() => {
          const K = window.__g, P = K.player;
          const tiles = [...K.daejeon.active.values()];
          const supplemental = tiles.flatMap(tile => tile.buildings.buildings)
            .find(b => /^(?:osm|ov):/.test(b.b.id) && K.buildingAt(...b.c)?.b.id===b.b.id && P.blocked(...b.c));
          const boards = tiles.flatMap(tile => tile.storefronts)
            .sort((a,b) => Math.hypot(a.sign.p[0]-P.pos.x,a.sign.p[1]-P.pos.z) -
              Math.hypot(b.sign.p[0]-P.pos.x,b.sign.p[1]-P.pos.z));
          for (const board of boards) {
            const {p,n,name} = board.sign;
            if (Math.hypot(P.pos.x-p[0],P.pos.z-p[1])>300) break;
            const setback = [9,7,5].find(d => !P.blocked(p[0]+n[0]*d,p[1]+n[1]*d));
            if (!setback) continue;
            const x=p[0]+n[0]*setback, z=p[1]+n[1]*setback;
            const before={x:P.pos.x,y:P.pos.y,z:P.pos.z,yaw:P.cam.yaw,dist:P.cam.dist,pitch:P.cam.pitch};
            P.pos.set(x,K.walkHeightAt(x,z),z);
            P.cam.yaw=Math.atan2(n[0],n[1]);
            P.cam.dist=6.5;
            P.cam.pitch=.16;
            return {name,supplemental:supplemental?.b.id,before};
          }
          return null;
        });
        assert.ok(front,"a storefront is reachable from the street");
        await page.waitForFunction(({name,hasFont}) => {
          const mesh=window.__g.scene.getObjectByName("daejeon-street-signs");
          return mesh?.visible && mesh.userData.names.includes(name) &&
            (!hasFont || [...document.fonts].some(f => f.family==="DaejeonSigns" && f.status==="loaded"));
        }, {name:front.name,hasFont:!!cityIndex.storefronts.font}, {timeout:40000});
        await capture(`${out}/${name}-storefront.png`);
        testedNewFootprint ||= !!front.supplemental;
        console.log(name,"storefront",JSON.stringify({name:front.name,supplemental:front.supplemental}));
        await page.evaluate(before => {
          const P=window.__g.player;
          P.pos.set(before.x,before.y,before.z);
          Object.assign(P.cam,{yaw:before.yaw,dist:before.dist,pitch:before.pitch});
        },front.before);
      }


      if (!mobile) {
        const driven = await page.evaluate(() => {
          const K = window.__g, P = K.player, V = K.vehicles;
          const car = V.fleet.find(v => v.modelId === "ray");
          const roads = [...K.daejeon.active.values()].flatMap(tile => tile.data.r);
          let start;
          for (const road of roads) {
            if (start) break;
            if (road.sourceFlags & 1 || road.tags.width < 5) continue;
            for (let i = 1; i < road.p.length; i++) {
              const [x,z] = road.p[i-1], [ex,ez] = road.p[i];
              const length = Math.hypot(ex-x,ez-z);
              if (length < 25 || Math.hypot(P.pos.x-x,P.pos.z-z) > 200) continue;
              const dx = (ex-x)/length, dz = (ez-z)/length;
              const clear = [3,6,9,12,15].every(d => [-2,0,2].every(lateral => {
                const px = x+dx*d-dz*lateral, pz = z+dz*d+dx*lateral;
                return K.roadAt(px,pz)?.id && !P.blocked(px,pz);
              }));
              if (clear) { start = {x:x+dx*6,z:z+dz*6,yaw:Math.atan2(dx,dz)}; break; }
            }
          }
          if (!car || !start) return {start, car:!!car};
          Object.assign(car, start, {mode:"parked",speed:0,driver:false});
          car.occupant.visible = false;
          car.mesh.position.set(car.x,K.walkHeightAt(car.x,car.z)+.035,car.z);
          car.mesh.rotation.set(0,car.yaw,0);
          car.mesh.updateMatrixWorld(true);
          const {doorSide,handleZ} = car.mesh.userData;
          const door = car.mesh.localToWorld(new K.T.Vector3(doorSide*(car.spec.width/2+.7),0,handleZ));
          P.pos.set(door.x,K.walkHeightAt(door.x,door.z),door.z);
          V.interact();
          for (let i = 0; i < 250 && V.transition; i++) V.animateEntry(1/60);
          if (V.active !== car) return {start, boarded:false};
          for (let i = 0; i < 60; i++) V.drive(1/60,0,1,false);
          return {boarded:true, moved:Math.hypot(car.x-start.x,car.z-start.z), road:K.roadAt(car.x,car.z)?.id};
        });
        assert.ok(driven.boarded && driven.moved > .5 && driven.road, JSON.stringify(driven));
        console.log(name, "vehicle", JSON.stringify(driven));
        const seam = await page.evaluate(async () => {
          const K = window.__g, P = K.player;
          K.vehicles.releasePlayer();
          const edge = K.bounds[2];
          if (!await K.daejeon.prepare(edge+10,565)) return null;
          for (const z of [565.485,504.913,725.974,856.114,388.609]) {
            const clear = [-4,-2,-1,0,1,2,4,8].every(dx => !P.blocked(edge+dx,z));
            if (!clear || !K.roadAt(edge+3,z)) continue;
            P.pos.set(edge-3,K.walkHeightAt(edge-3,z),z);
            P.cam.yaw = -Math.PI/2;
            P.speed = 0;
            return {edge,z};
          }
          return null;
        });
        assert.ok(seam, "an audited city road is reachable across the campus map edge");
        await page.keyboard.down("w");
        try {
          await page.waitForFunction(edge => window.__g.player.pos.x > edge+1,seam.edge,{timeout:25000});
        } finally {
          await page.keyboard.up("w");
        }
        console.log(name, "campus edge", JSON.stringify(seam));
        await require("./daejeon-foundation-seams")(page);

      }

      assert.deepEqual(errors, []);
      console.log(name, JSON.stringify(result));
    } finally {
      await page.close();
    }
  }
  if (cityIndex.buildingCoverage) assert.ok(testedNewFootprint,"a supplemental footprint blocks walking");
};
