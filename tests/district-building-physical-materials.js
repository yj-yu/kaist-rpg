// The merged district facade keeps one draw material while assigning a
// physical response to masonry, coated metal, service metal and glazing.
const assert=require("node:assert/strict");
module.exports=async({browser,base})=>{
  const errors=[];
  async function inspect(gfx){
    const page=await browser.newPage({viewport:{width:800,height:450}});
    page.on("pageerror",e=>errors.push(e.message));
    page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
    try{
      await page.addInitScript(()=>{
        localStorage.setItem("kaist.worldLetter.v1","1");
        const raf=requestAnimationFrame;
        window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb);
      });
      await page.route("https://api.open-meteo.com/**",r=>r.fulfill({json:{current:{weather_code:0,temperature_2m:12}}}));
      await page.goto(base+`?city=off&play=off&avatar=classic&server=off&gfx=${gfx}&still=1&area=eoeunroad`,{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.scene.children.some(o=>o.name.startsWith("district-buildings-")),null,{timeout:180000});
      return await page.evaluate(()=>{
        const lods=__g.scene.children.filter(o=>o.name.startsWith("district-buildings-")&&o.isLOD);
        const near=lods.map(o=>o.levels[0].object),materials=[...new Set(near.map(o=>o.material))];
        const signs=__g.scene.children.filter(o=>o.name==="district-signs");
        const signRanges=signs.map(mesh=>{
          const ranges=mesh.userData.signRanges;
          mesh.onBeforeRender(null,null,__g.camera);
          const {start,count}=mesh.geometry.drawRange,end=count===Infinity?Infinity:start+count;
          const aligned=count===0||(ranges.some(r=>r[0]===start)&&ranges.some(r=>r[1]===end));
          mesh.onAfterRender();
          return {count:ranges.length,contiguous:ranges[0][0]===0&&ranges.at(-1)[1]===mesh.geometry.index.count&&
            ranges.every((r,i)=>!i||ranges[i-1][1]===r[0]),aligned};
        });
        const signSurfaces=signs.map(mesh=>{
          const a=mesh.geometry.attributes.signFace;
          const h=mesh.geometry.attributes.signHeight;
          if(a){
            for(let i=0;i<a.count;i+=4){
              const bottom=h.getX(i),top=h.getX(i+2);
              if(bottom!==h.getX(i+1)||top!==h.getX(i+3)||
                !(bottom===255&&top===255 || bottom===0&&top===250&&a.getX(i)===1))
                throw Error("Invalid sign profile at "+i);
            }
            if(h.count!==a.count || h.normalized || h.array.BYTES_PER_ELEMENT!==1)
              throw Error("Sign profiles must use one byte per vertex");
          }else if(h)throw Error("Low tier sign profile");
          const {normal,position}=mesh.geometry.attributes;
          if(mesh.material.isMeshStandardMaterial){
            if(normal?.count!==position.count)throw Error("Missing lit sign normals");
            for(let i=0;i<normal.count;i++){
              const n=Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i));
              if(!(Math.abs(n-1)<1e-5))throw Error("Degenerate sign normal at "+i);
            }
          }else if(normal)throw Error("Unlit signs need no normal buffer");
          return {standard:mesh.material.isMeshStandardMaterial,basic:mesh.material.isMeshBasicMaterial,
            key:mesh.material.customProgramCacheKey(),profile:mesh.material.userData.districtSignSurfaceProfile,
            bytes:a?.array.BYTES_PER_ELEMENT||0,normalized:a?.normalized||false,
            front:a?Array.from(a.array).filter(v=>v===255).length:0,
            casing:a?Array.from(a.array).filter(v=>v===0).length:0};
        });
        const tiles=[...new Set(near.flatMap(o=>Array.from(o.geometry.attributes.tileId.array)))].sort((a,b)=>a-b);
        return {tier:__g.tier,lods:lods.length,materials:materials.map(m=>({
          standard:m.isMeshStandardMaterial,lambert:m.isMeshLambertMaterial,
          key:m.customProgramCacheKey(),profile:m.userData.districtSurfaceProfile
        })),tiles,signPages:signs.length,signShells:signs.reduce((n,m)=>n+m.userData.signShells,0),
          signTriangles:signs.reduce((n,m)=>n+m.geometry.index.count/3,0),signRanges,signSurfaces};
      });
    }finally{await page.close();}
  }
  const high=await inspect("high"),low=await inspect("low");
  assert.equal(high.tier,"high");assert.equal(low.tier,"low");
  assert(high.lods>4&&low.lods===high.lods,{high,low});
  assert.equal(high.materials.length,1);assert.equal(low.materials.length,1);
  assert(high.materials[0].standard&&!high.materials[0].lambert,high);
  assert(low.materials[0].lambert&&!low.materials[0].standard,low);
  assert.equal(high.materials[0].key,"district-facade-surfaces-v5-high");
  assert.equal(low.materials[0].key,"district-facade-surfaces-v5-low");
  assert.deepEqual(high.materials[0].profile,{
    brick:[.92,0],stone:[.82,0],stucco:[.87,0],coatedMetal:[.48,.34],
    aluminumFrame:[.43,.28],garage:[.69,.18],condenser:[.54,.52],timber:[.79,0],glass:[.21,0],
    apronSlabs:[.84,0],relief:{brick:.42,stone:.28,stucco:.10,metal:.055,timber:.16,apronSlabs:.24},
    glazingWeather:{edge:.11,foot:.07,storefront:.025,max:.18,roughnessGain:.70},
    facadeWeather:{ground:.12,runoff:.045,max:.20,roughnessGain:.45}
  });
  for(const tile of [17,22,24,25,26,36,40,41,43,52,53])
    assert(high.tiles.includes(tile),JSON.stringify({tile,tiles:high.tiles}));
  // The real grate bars (tile 27) sit above the printed drain only on high.
  assert(high.tiles.includes(27) && !low.tiles.includes(27));
  assert.deepEqual(high.tiles.filter(id=>id!==27),low.tiles);
  assert(high.signPages>0&&high.signShells>100&&high.signTriangles>high.signShells*10,high);
  assert.equal(high.signPages,low.signPages);assert.equal(low.signShells,0);
  assert(low.signTriangles<high.signTriangles,{high,low});
  assert(high.signRanges.every(r=>r.count>0&&r.contiguous&&r.aligned),high);
  assert(low.signRanges.every(r=>r.count>0&&r.contiguous&&r.aligned),low);
  assert(high.signSurfaces.every(s=>s.standard&&!s.basic&&s.key==="district-sign-surfaces-v5"&&
    s.bytes===1&&s.normalized&&s.front>0&&s.casing>0),high);
  assert(high.signSurfaces.every(s=>JSON.stringify(s.profile)===JSON.stringify({
    front:[.61,0],case:[.79,.08],caseTone:[.22,.235,.24],emissive:[0,.66],frontEmissive:true,caseEmissive:false})),high);
  assert(low.signSurfaces.every(s=>!s.standard&&s.basic&&s.bytes===0&&!s.normalized&&
    s.front===0&&s.casing===0),low);
  assert.deepEqual(errors,[]);
  console.log({high,low});
};
