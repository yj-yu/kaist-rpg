// Run with tests/run.js. Validate the actual game scene, including inferred positions.
const assert=require("node:assert/strict");
module.exports=async({browser,base})=>{
  const page=await browser.newPage({viewport:{width:600,height:340}});
  try{
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.addInitScript(()=>{
      localStorage.setItem("kaist.worldLetter.v1","1");
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb);
    });
    await page.goto(base+"?gfx=low&city=off&play=off&avatar=classic&server=off",{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.districtShopfronts,null,{timeout:150000});
    const result=await page.evaluate(()=>{
      const k=__g,roads=window.KaistDistrictRoadSurvey.streets;
      const {poles,boards}=k.districtStreetProps.list;
      const {bags,pots,mirrors}=k.districtAlleyProps;
      const {bikes,tables}=k.districtShopfronts;
      const lanes=new Set(["primary","secondary","tertiary","residential","unclassified","living_street","primary_link","secondary_link","tertiary_link"]);
      const invalid=[];
      for(const [kind,items] of Object.entries({boards,bikes,mirrors,pots,bags,tables})){
        items.forEach(({x,y,z},index)=>{
          if(!Number.isFinite(x+y+z)||k.buildingAt(x,z)||k.waterAt(x,z)!==null||lanes.has(k.roadAt(x,z)?.type))
            invalid.push({kind,index,x,z});
        });
      }
      const samples=Object.values(roads).flat();
      const probe=k.scene.getObjectByName("district-utility-poles");
      const counts=samples.map(([x,z])=>{
        probe.userData.refreshForCamera({position:{x,z}});
        return probe.count;
      });
      const placed=boards.filter(b=>b.estimatedFor!=null);
      return {
        roads:Object.keys(roads).length,points:samples.length,
        inside:samples.filter(([x,z])=>k.buildingAt(x,z)).length,
        buildings:[0,1].map(id=>k.buildings.filter(o=>o.b.district===id).length),
        counts:[poles,boards,bikes,mirrors,pots,bags,tables].map(group=>group.length),
        estimates:placed.length,invalid:invalid.length,conflicts:invalid,
        minPoles:Math.min(...counts),maxPoles:Math.max(...counts)
      };
    });
    console.log(JSON.stringify(result));
    assert.deepEqual(errors,[]);
    assert(result.roads>=30 && result.points>=341);
    assert(result.buildings.every(n=>n>0));
    assert.equal(result.inside,0);
    assert.deepEqual(result.conflicts,[]);
    assert(result.maxPoles>result.minPoles);
    assert(result.estimates>0 && result.counts.slice(0,5).every(n=>n>0));
  }finally{await page.close();}
};
