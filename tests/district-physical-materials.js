// High-quality street details should use lit surfaces while low quality keeps
// its cheaper fallbacks. This inspects the actual built scene, not source text.
const assert=require("node:assert/strict");
module.exports=async({browser,base})=>{
  const page=await browser.newPage({viewport:{width:800,height:450}}),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  try{
    await page.addInitScript(()=>{
      localStorage.setItem("kaist.worldLetter.v1","1");
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb);
    });
    await page.route("https://api.open-meteo.com/**",r=>r.fulfill({json:{current:{weather_code:0,temperature_2m:12}}}));
    await page.goto(base+"?city=off&play=off&avatar=classic&server=off&gfx=high&still=1",{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.districtAlleyProps&&__g?.districtStreetProps&&__g?.trees,null,{timeout:180000});
    const result=await page.evaluate(()=>{
      const k=__g,wire=k.scene.getObjectByName("district-wires");
      const housing=k.scene.getObjectByName("district-alley-mirrors");
      const lens=k.scene.getObjectByName("district-alley-mirror-lenses");
      const mirror=k.districtAlleyProps.mirrors[0];
      if(mirror){
        const camera={position:{x:mirror.x,z:mirror.z}};
        housing.userData.refreshForCamera(camera);
        lens.userData.refreshForCamera(camera);
      }
      const reed=k.scene.getObjectByName("gapcheon-reed-grass");
      return {
        tier:k.tier,wireMesh:wire?.isMesh,wireLit:wire?.material?.isMeshStandardMaterial,
        wireNormals:wire?.geometry?.attributes?.normal?.count||0,wireVertices:wire?.geometry?.attributes?.position?.count||0,
        wireShadow:wire?.castShadow,
        leafLit:k.trees.leaf.material.isMeshStandardMaterial,
        leafKey:k.trees.leaf.material.customProgramCacheKey(),
        reedLit:reed?.material?.isMeshStandardMaterial,reedRoughness:reed?.material?.roughness,
        lensPhysical:lens?.material?.isMeshPhysicalMaterial,lensClearcoat:lens?.material?.clearcoat,
        housingCount:housing?.count,lensCount:lens?.count,mirrorCount:k.districtAlleyProps.mirrors.length
      };
    });
    assert.equal(result.tier,"high");
    assert(result.wireMesh&&result.wireLit&&result.wireNormals===result.wireVertices&&
      result.wireVertices>1000&&result.wireVertices<100000&&!result.wireShadow,result);
    assert(result.leafLit&&result.leafKey==="foliage-transmission-v1",result);
    assert(result.reedLit&&result.reedRoughness===1,result);
    assert(result.lensPhysical&&result.lensClearcoat===1,result);
    assert(result.mirrorCount>0&&result.housingCount===result.lensCount&&result.lensCount>0,result);
    assert.deepEqual(errors,[]);
    console.log(result);
  }finally{await page.close();}
};
