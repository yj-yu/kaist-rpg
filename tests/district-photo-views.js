const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const views=[
  ["daehak",-925,1059,-923,1037,1.75,6,45],
  ["daehak-angle",-950,1055,-925,1037,2,5.5,33],
  ["office",-399,908,-422,862,3,14,42],
  ["law",-1496,-704,-1462,-753,7,18,39],
  ["primary",-655,594,-672,548,3,8,31],
  ["middle",-710,482,-724,446,7,7,37]
].map(([name,x,z,tx,tz,eye,h,fov])=>({name,x,z,eye,fov,
  bearing:Math.atan2(tx-x,z-tz)*180/Math.PI,pitch:Math.atan2(h-eye,Math.hypot(tx-x,tz-z))*180/Math.PI}));
module.exports=async ({browser,base,out})=>{
  const gfx=process.env.GFX||"high", only=process.env.ONLY?.split(",");
  const chosen=views.filter(v=>!only||only.includes(v.name));
  assert(chosen.length && (!only||chosen.length===only.length),"Unknown or duplicate view");
  const page=await browser.newPage({viewport:{width:960,height:540}});
  const errors=[], shots=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text()+" "+m.location().url);});
  try {
    await page.addInitScript(()=>{
      localStorage.setItem("kaist.worldLetter.v1","1");
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb);
    });
    await page.route("https://api.open-meteo.com/**",r=>r.fulfill({json:{current:{weather_code:0,temperature_2m:12}}}));
    await page.goto(base+"?city=off&play=off&avatar=classic&server=off&gfx="+gfx,{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.districtMeshes,null,{timeout:180000});
    assert(await page.evaluate(async()=>{
      const k=__g;
      await k.ground.userData.ready;
      await document.fonts.ready;
      if(k.tier!=="low" && !await k.districtSkyReady)throw Error("Sky texture missing");
      if(!k.districtPhotosReady)throw Error("Facade module missing");
      {
        const ready=await k.districtPhotosReady;
        if(ready.length!==window.KaistDistrictPhotos.count||!ready.every(Boolean))throw Error("Missing photo mesh");
        for(const m of k.scene.children.filter(m=>m.name.startsWith("district-photo-"))){
          const {uv,position}=m.geometry.attributes;
          if(!uv.array.every(t=>t>=0&&t<=1)||!position.array.every(Number.isFinite))
            throw Error("Invalid geometry "+m.name);
        }
      }
      return k.districtSurfaceReady;
    }));
    for(const v of chosen){
      const {jpg,...metrics}=await page.evaluate(async v=>{
        const k=__g, {x,z,eye,bearing,pitch,fov}=v;
        k.player.pos.x=x;k.player.pos.z=z;
        for(let i=0;i<2;i++)await new Promise(requestAnimationFrame);
        const c=new k.T.PerspectiveCamera(fov,16/9,.1,2000);
        const h=bearing*Math.PI/180,y=k.hAt(x,z)+eye;
        c.position.set(x,y,z);c.lookAt(x+Math.sin(h),y+Math.tan(pitch*Math.PI/180),z-Math.cos(h));
        k.player.mesh.visible=false;k.followShadow(x,z);
        const r=k.renderer;r.render(k.scene,c);
        return {jpg:r.domElement.toDataURL("image/jpeg",.95).split(",")[1],y,
          insideBuilding:!!k.buildingAt(x,z),calls:r.info.render.calls,triangles:r.info.render.triangles};
      },v);
      assert(Number.isFinite(metrics.y) && metrics.triangles>0 && jpg.length>1000,v.name);
      fs.writeFileSync(path.join(out,v.name+".jpg"),Buffer.from(jpg,"base64"));
      shots.push({...v,...metrics});
      console.log(v.name,metrics.insideBuilding?"check position":"ok");
    }
    fs.writeFileSync(path.join(out,"summary.json"),JSON.stringify({gfx,shots,errors},null,2));
    assert.deepEqual(errors,[]);
    assert.deepEqual(shots.filter(s=>s.insideBuilding).map(s=>s.name),[]);
  } finally { await page.close(); }
};
