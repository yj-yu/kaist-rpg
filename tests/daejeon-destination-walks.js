// Walk each independent local road across real streamed tiles, starting once per district.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {places} = require("../content/daejeon/destinations.json");

module.exports = async ({browser, base, out, walks = places, expectedCount = 12, entry = null}) => {
  const directory = process.env.DAEJEON_CITY_DATA;
  if (!directory) throw Error("Set DAEJEON_CITY_DATA to the complete imported city directory");
  const manifest = JSON.parse(fs.readFileSync(path.join(directory, "manifest.json")));
  const files = new Map(manifest.regions.flatMap(region => region.chunks.map(row => [row.file, row])));
  const page = await browser.newPage({viewport:{width:960,height:640}});
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  try {
    await page.route("**/content/daejeon/manifest.json*", route =>
      route.fulfill({json:{...manifest,preview:places,licenseFile:"ATTRIBUTION.md"}}));
    await page.route("**/content/daejeon/chunks/*.json*", route => {
      const name="chunks/"+new URL(route.request().url()).pathname.split("/").pop();
      assert(files.has(name), name);
      return route.fulfill({path:path.join(directory,name),contentType:"application/json"});
    });
    await page.addInitScript(() => localStorage.setItem("kaist.worldLetter.v1","1"));
    if(entry){
      await page.goto(base+"daejeon.html?gfx=low&lang=ko");
      const routeLink=page.locator('#walks a').filter({hasText:entry.label});
      await routeLink.click();
    }else{
      await page.goto(base+"?gfx=low&play=off&city=station-market",{waitUntil:"commit"});
    }
    await page.waitForFunction(() => window.__g?.player.inCity, null, {timeout:120000});
    const rows = await page.evaluate(async ({places,entry}) => {
      const K=window.__g,P=K.player,city=K.cityWalk;
      K.closeCard();
      const frame=window.requestAnimationFrame.bind(window), clock=performance.now.bind(performance);
      const render=K.renderer.render;
      let tick, now=clock();
      await new Promise(resolve=>{
        window.requestAnimationFrame=callback=>{
          if(callback.name!=="frame")return frame(callback);
          tick=callback;resolve();return 0;
        };
      });
      K.renderer.render=()=>{};
      performance.now=()=>now;
      const key=type=>{
        const event=new KeyboardEvent(type,{code:"KeyW",bubbles:true});
        Object.defineProperty(event,"timeStamp",{value:now});
        document.body.dispatchEvent(event);
      };
      const rows=[];
      try {
        for(const place of places){
          city.stream.update(place.x,place.z);
          await city.stream.whenIdle();
          if(place.id===entry?.id){
            if(Math.hypot(P.pos.x-place.x,P.pos.z-place.z)>.05)throw Error("Incorrect walking route spawn: "+place.id);
          }else if(!P.enterCity(place.x,place.z))throw Error("Entry blocked: "+place.id);
          let distance=0;
          for(const [x,z] of place.route.points.slice(1)){
            let remaining=Math.hypot(x-P.pos.x,z-P.pos.z);
            const budget=Math.ceil(remaining/.25)+100;
            P.cam.yaw=Math.atan2(P.pos.x-x,P.pos.z-z);key("keydown");
            for(let steps=0;remaining>.1&&steps<budget;steps++){
              const prev=P.pos.clone();
              now+=Math.min(90,1000*remaining/7.5);tick(now);
              if(steps%25===0)await city.stream.whenIdle();
              if(city.blocked(P.pos.x,P.pos.z)||!Number.isFinite(P.pos.y))throw Error("Invalid ground: "+place.id);
              distance+=Math.hypot(P.pos.x-prev.x,P.pos.z-prev.z);
              remaining=Math.hypot(x-P.pos.x,z-P.pos.z);
            }
            key("keyup");now+=20;tick(now);
            if(remaining>.11)throw Error("Did not reach "+place.id+" at "+[x,z]+", stopped at "+[P.pos.x,P.pos.z]);
          }
          const row={id:place.id,metres:distance,failed:city.stream.stats.failed};
          if(place.id===entry?.id){
            render.call(K.renderer,K.scene,K.camera);
            row.image=K.renderer.domElement.toDataURL("image/png").split(",")[1];
          }
          rows.push(row);
        }
      }finally{
        key("keyup");K.renderer.render=render;performance.now=clock;window.requestAnimationFrame=frame;K.start();
      }
      return rows;
    },{places:walks,entry});
    for(const [i,row] of rows.entries()) {
      if(row.image){
        fs.writeFileSync(path.join(out,"daejeon-walk-"+row.id+".png"),Buffer.from(row.image,"base64"));
        delete row.image;
      }
      assert.equal(row.failed,0,row.id);
      assert(Math.abs(row.metres-walks[i].route.lengthM)<.5,JSON.stringify(row));
    }
    assert.equal(rows.length,expectedCount);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify(rows));
  }finally{await page.close();}
};
