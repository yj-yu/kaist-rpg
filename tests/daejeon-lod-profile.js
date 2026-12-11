// Run through tests/run.js. Optional DAEJEON_DATA points at a complete audited import;
// DAEJEON_DESTINATIONS points at its vetted entry list and DAEJEON_PLACE selects one.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");

module.exports=async({browser,base,out})=>{
  const page=await browser.newPage({viewport:{width:800,height:500}});
  const id=process.env.DAEJEON_PLACE || "daejeon-station";
  const data=process.env.DAEJEON_DATA;
  try{
    if(data){
      const manifest=JSON.parse(fs.readFileSync(path.join(data,"manifest.json")));
      if(process.env.DAEJEON_DESTINATIONS){
        manifest.preview=JSON.parse(fs.readFileSync(process.env.DAEJEON_DESTINATIONS)).places;
      }
      assert.ok(manifest.preview.some(p=>p.id===id),"unknown staged entry");
      manifest.licenseFile ??= "ATTRIBUTION.md";
      await page.route(/\/content\/daejeon\/manifest\.json(?:\?|$)/,r=>
        r.fulfill({body:JSON.stringify(manifest),contentType:"application/json"}));
      await page.route(/\/content\/daejeon\/chunks\/[0-9-]+_[0-9-]+\.json(?:\?|$)/,r=>
        r.fulfill({path:path.join(data,"chunks",path.basename(new URL(r.request().url()).pathname)),contentType:"application/json"}));
    }
    await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
    await page.goto(base+"?gfx=low&server=off&city="+encodeURIComponent(id),{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.player.inCity,null,{timeout:120000});
    await page.waitForTimeout(500);
    await page.evaluate(()=>__g.closeCard());
    await page.screenshot({path:path.join(out,id+".png")});
    const result=await page.evaluate(async()=>{
      const K=__g,P=K.player,city=K.cityWalk,S=city.stream,[x,,z]=P.pos.toArray();
      const tile=S.manifest.regions.flatMap(r=>r.chunks).find(t=>{
        const b=t.bounds;return x>=b[0] && x<b[2] && z>=b[1] && z<b[3];
      });
      const [,,east]=tile.bounds,middle=(tile.bounds[1]+tile.bounds[3])/2;
      const snapshot=()=>{
        let bytes=0;
        K.scene.getObjectByName("daejeon-city-stream").traverse(object=>{
          const g=object.geometry;if(!g)return;
          for(const attribute of Object.values(g.attributes))bytes+=attribute.array.byteLength;
          bytes+=g.index?.array.byteLength||0;
        });
        return {bytes,...S.stats};
      };
      const move=async(x,z)=>{
        P.pos.set(x,city.heightAt(x,z)??0,z);S.update(x,z);await S.whenIdle();
      };
      const start=snapshot(),t=performance.now();
      for(let i=0;i<5;i++){await move(east-165,middle);await move(east-195,middle);}
      const boundaryMs=performance.now()-t,boundary=snapshot();
      await move(east-230,middle);const departed=snapshot();
      await move(-1e6,-1e6);const empty=snapshot();
      await move(x,z);const restored=snapshot();
      return {position:[x,z],boundaryMs,start,boundary,departed,empty,restored};
    });
    assert.equal(result.start.failed,0);
    assert.equal(result.empty.bytes,0);assert.equal(result.empty.resident,0);
    assert.equal(result.restored.bytes,result.start.bytes);
    fs.writeFileSync(path.join(out,id+".json"),JSON.stringify(result,null,2)+"\n");
    console.log(JSON.stringify(result));
  }finally{await page.close();}
};
