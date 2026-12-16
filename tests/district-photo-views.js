const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const landmarks=require("../tools/streetview/landmark-views.cjs");
module.exports=async ({browser,base,out,views=landmarks,inspect})=>{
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
      // Request the optional wall scan before rendering the first camera.
      // Its idle callback used to race the second (oblique) shot.
      if(!await k.prepareMasonry())throw Error("Missing masonry");
      if(k.tier!=="low" && !await k.districtPaneReady)throw Error("Missing pane swatches");
      if(k.tier!=="low" && !await k.districtSkyReady)throw Error("Sky texture missing");
      if(!k.districtPhotosReady)throw Error("Facade module missing");
      {
        const ready=await k.districtPhotosReady;
        if(ready.length!==window.KaistDistrictPhotos.count||!ready.every(Boolean))throw Error("Missing photo mesh");
        // A 3-storey residential fallback once buried the middle school
        // entry by about 5 m despite its four photographed rows of windows.
        const school=k.buildings.find(o=>o.b.osm===663389323);
        const [a,b]=[school.p[3],school.p[2]],w=Math.hypot(b[0]-a[0],b[1]-a[1]);
        const x=(a[0]+b[0])/2-(b[1]-a[1])/w,z=(a[1]+b[1])/2+(b[0]-a[0])/w;
        const delta=school.top-14.4-k.hAt(x,z);
        if(school.floors!==4 || !Number.isFinite(delta) || Math.abs(delta)>.1)
          throw Error("Middle school entry level mismatch "+delta);
        for(const m of k.scene.children.filter(m=>m.name.startsWith("district-photo-"))){
          const {uv,position}=m.geometry.attributes;
          const mask=m.geometry.attributes.photoGlass;
          const panes=k.tier==="high"?({"district-photo-daehak":22,"district-photo-primary":88,
            "district-photo-middle":104,"district-photo-office":48,"district-photo-law":86}[m.name]||0):0;
          const edges=m.geometry.attributes.photoEdges;
          if(panes){
            if(!mask || mask.count!==position.count || mask.array.BYTES_PER_ELEMENT!==1 ||
              mask.array.reduce((n,v)=>n+v,0)!==panes*4 ||
              !edges || edges.count!==position.count || edges.itemSize!==4 ||
              m.material.customProgramCacheKey()!=="district-photo-glass-v2")
              throw Error("Missing photo glass "+m.name);
            for(let i=0;i<mask.count;i++)
              if(mask.getX(i)!==mask.getX(i-i%4))throw Error("Partial glass face "+m.name);
            for(let i=0;i<mask.count;i+=4){
              const p=j=>new k.T.Vector3().fromBufferAttribute(position,i+j);
              const w=mask.getX(i)*1000*p(0).distanceTo(p(1)),h=mask.getX(i)*1000*p(1).distanceTo(p(2));
              if([0,0,w,h, w,0,0,h, w,h,0,0, 0,h,w,0].some((v,j)=>Math.abs(edges.array[i*4+j]-v)>1))
                throw Error("Incorrect photo pane bounds "+m.name);
            }
          }else if(mask||edges)throw Error("Unexpected glass mask "+m.name);
          if(!uv.array.every(t=>t>=0&&t<=1)||!position.array.every(Number.isFinite))
            throw Error("Invalid geometry "+m.name);
        }
      }
      return k.districtSurfaceReady;
    }));
    if(inspect)await inspect(page);
    for(const v of chosen){
      const {jpg,...metrics}=await page.evaluate(async v=>{
        const k=__g, {x,z,eye,bearing,pitch,fov}=v;
        k.player.pos.x=x;k.player.pos.z=z;
        for(let i=0;i<2;i++)await new Promise(requestAnimationFrame);
        const c=new k.T.PerspectiveCamera(fov,16/9,.1,2000);
        const h=bearing*Math.PI/180,y=k.hAt(x,z)+eye;
        c.position.set(x,y,z);c.lookAt(x+Math.sin(h),y+Math.tan(pitch*Math.PI/180),z-Math.cos(h));
        k.player.mesh.visible=false;k.followShadow(x,z);
        const r=k.renderer;k.renderWorld(c);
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
