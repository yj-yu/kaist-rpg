// The district road batch and close cast covers should expose distinct PBR
// responses without adding meshes for each surface class.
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
    await page.goto(base+"?city=off&play=off&avatar=classic&server=off&gfx=high&still=1&area=eoeunroad",{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.roadCovers?.grates&&__g?.roadCovers?.manholes&&
      __g.scene.children.some(o=>o.name.startsWith("road-surface-district-")),null,{timeout:180000});
    const result=await page.evaluate(()=>{
      const k=__g,roads=k.scene.children.filter(o=>o.name.startsWith("road-surface-district-"));
      const covers=[k.roadCovers.grates,k.roadCovers.manholes];
      const T=k.T,view=new T.OrthographicCamera(-5000,5000,5000,-5000,.1,10000);
      view.position.set(0,4000,0);view.up.set(0,0,-1);view.lookAt(0,0,0);
      const prepare=c=>{
        c.updateMatrixWorld();
        k.scene.onBeforeRender(k.renderer,k.scene,c);
      };
      prepare(view);
      const matrices=m=>Array.from({length:m.count},(_,i)=>Array.from(m.instanceMatrix.array.subarray(16*i,16*i+16)));
      const original=covers.map(matrices);
      if(original[0].length!==k.roadCovers.stats.grates||original[1].length!==k.roadCovers.stats.manholes)
        throw Error("Missing cover in full view");
      const submitted=[];
      for(const [x,z] of [[-688,949],[-261,760],[-688,949]]){
        const c=new T.PerspectiveCamera(52,16/9,.1,2000);
        c.position.set(x,k.hAt(x,z)+2,z);c.lookAt(x+12,c.position.y-2,z);
        prepare(c);
        const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));
        const versions=covers.map(m=>m.instanceMatrix.version);
        prepare(c);
        submitted.push(covers.map((m,i)=>{
          if(m.instanceMatrix.version!==versions[i]||m.count>=original[i].length)throw Error("No stable cover culling");
          const kept=new Set(matrices(m).map(row=>row.join()));
          for(const row of original[i]){
            const sphere=new T.Sphere(new T.Vector3().fromArray(row,12),m.geometry.boundingSphere.radius);
            if(f.intersectsSphere(sphere)&&!kept.has(row.join()))throw Error("Visible cover excluded");
          }
          return m.count;
        }));
      }
      prepare(view);
      return {
        submitted,
        tier:k.tier,roadMeshes:roads.length,
        roadMaterials:[...new Set(roads.map(o=>o.material))].map(m=>({
          standard:m.isMeshStandardMaterial,key:m.customProgramCacheKey(),draws:roads.filter(o=>o.material===m).length
        })),
        covers:covers.map(m=>({name:m.name,count:m.count,standard:m.material.isMeshStandardMaterial,
          roughness:m.material.roughness,metalness:m.material.metalness,bumpScale:m.material.bumpScale,
          bumpDistinct:m.material.bumpMap!==m.material.map,bumpNoColor:m.material.bumpMap?.colorSpace===k.T.NoColorSpace,
          surface:m.material.userData.coverSurface}))
      };
    });
    assert.equal(result.tier,"high");
    assert.deepEqual(result.submitted[0],result.submitted[2]);
    assert(result.roadMeshes>0&&result.roadMaterials.length===1,result);
    assert(result.roadMaterials[0].standard&&result.roadMaterials[0].key==="district-pavement-pbr-v10",result);
    assert(result.covers.every(c=>c.count>0&&c.standard&&c.roughness===.48&&c.metalness===.62&&
      c.bumpScale>0&&c.bumpDistinct&&c.bumpNoColor&&c.surface==="cast-iron-relief"),result);
    assert.deepEqual(errors,[]);
    console.log(result);
  }finally{await page.close();}
};
