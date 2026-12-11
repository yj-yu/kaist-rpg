// The measured station-market road crosses the 80,273 / 80,274 tile boundary.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const station = require("../content/daejeon/destinations.json").places.find(p=>p.id==="station-market");

module.exports = async ({browser,base,out}) => {
  const page = await browser.newPage({viewport:{width:640,height:420}});
  try {
    const directory=process.env.DAEJEON_CITY_DATA;
    if(directory) {
      const manifest=JSON.parse(fs.readFileSync(path.join(directory,"manifest.json")));
      await page.route("**/content/daejeon/manifest.json*",r=>r.fulfill({json:{...manifest,preview:[station],licenseFile:"ATTRIBUTION.md"}}));
      await page.route("**/content/daejeon/chunks/*.json*",r=>r.fulfill({
        path:path.join(directory,"chunks",path.basename(new URL(r.request().url()).pathname)),contentType:"application/json"
      }));
    }
    await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
    await page.goto(base+"?city=station-market&server=off&gfx=low",{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.player.inCity,null,{timeout:120000});
    const result=await page.evaluate(async entry=>{
      const K=window.__g,P=K.player,city=K.cityWalk,S=city.stream;
      K.closeCard();
      const tiles=S.manifest.regions.flatMap(r=>r.chunks);
      const origin=tiles.find(r=>r.tx===80 && r.tz===273);
      const boundary=origin.bounds[3];
      const [[x,z],[u,v]]=entry.route.points;
      const crossX=x+(u-x)*(boundary-z)/(v-z), slope=(u-x)/(v-z);
      const current=()=>({downloads:S.stats.downloads,builds:S.stats.builds,releases:S.stats.releases});
      const start=current(),times=[];
      async function move(dz) {
        const px=crossX+slope*dz,pz=boundary+dz;
        P.pos.set(px,city.heightAt(px,pz),pz);
        const began=performance.now();
        S.update(px,pz);await S.whenIdle();
        times.push(performance.now()-began);
        await new Promise(resolve=>requestAnimationFrame(resolve));
        if(!city.readyAt(px,pz) || city.blocked(px,pz) || S.stats.resident>S.stats.limit)
          throw Error("Unplayable surveyed road or excessive resident tiles at "+[px,pz]);
      }
      await move(-1);
      const before=current(),intervals=[];
      let frameId,previous;
      function watch(time){
        if(previous!==undefined)intervals.push(time-previous);
        previous=time;frameId=requestAnimationFrame(watch);
      }
      frameId=requestAnimationFrame(watch);
      for(let i=0;i<5;i++){await move(1);await move(-1);}
      cancelAnimationFrame(frameId);
      const oscillation=current(),settleMs=times.slice(1).reduce((a,b)=>a+b,0);
      // Walk far enough down the published outbound segment to advance the window normally.
      await move(36);
      const crossed=current();
      return {start,before,oscillation,crossed,settleMs,frameIntervals:intervals.length,peakFrameMs:Math.max(...intervals),peakSettleMs:Math.max(...times.slice(1,-1)),stats:S.stats};
    },station);
    console.log(JSON.stringify(result));
    fs.writeFileSync(path.join(out,"station-window-boundary.json"),JSON.stringify(result,null,2)+"\n");
    await page.screenshot({path:path.join(out,"station-window-boundary.png")});
    assert.deepEqual(result.oscillation,result.before,"small reversals must reuse the ready tile window");
    assert.ok(result.crossed.releases>result.oscillation.releases,"a committed crossing must retire tiles");
    assert.equal(result.stats.failed,0);
  } finally {await page.close();}
};
