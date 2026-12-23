// Fixed oblique inspection of one generated shop sign. This exposes the
// front, return and back in one frame so face-only emission cannot regress.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
module.exports=async({browser,base,out})=>{
  const page=await browser.newPage({viewport:{width:960,height:540}});
  const errors=[];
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
    await page.waitForFunction(()=>window.__g?.scene.children.some(o=>o.name==="district-signs"),null,{timeout:180000});
    const result=await page.evaluate(async baseline=>{
      const k=__g,T=k.T;
      await k.ground.userData.ready;await document.fonts.ready;
      if(!await k.districtSurfaceReady)throw Error("Street material missing");
      const signs=k.scene.children.filter(o=>o.name==="district-signs");
      let mesh,range,best=-1;
      for(const candidate of signs){
        const index=candidate.geometry.index.array,uv=candidate.geometry.attributes.uv,pos=candidate.geometry.attributes.position,map=candidate.material.map.image;
        const ctx=map.getContext("2d");
        for(const r of candidate.userData.signRanges){
          if(r[1]-r[0]<=12)continue;
          const id=index[r[0]],next=index[r[0]+2];
          const width=Math.hypot(pos.getX(next)-pos.getX(id),pos.getY(next)-pos.getY(id),pos.getZ(next)-pos.getZ(id));
          if(width<.35||width>3.2)continue;
          const x=Math.max(0,Math.min(map.width-1,Math.round(uv.getX(id)*map.width)));
          const y=Math.max(0,Math.min(map.height-1,Math.round((1-uv.getY(id))*map.height)));
          const c=ctx.getImageData(x,y,1,1).data,lum=.2126*c[0]+.7152*c[1]+.0722*c[2];
          if(lum>best){best=lum;mesh=candidate;range=r;}
        }
      }
      if(!mesh)throw Error("No sign casing");
      const index=mesh.geometry.index.array;
      const ids=[...new Set(Array.from(index.slice(range[0],range[1])))].sort((a,b)=>a-b),p=mesh.geometry.attributes.position;
      const point=i=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
      const a=point(ids[0]),b=point(ids[2]),c=point(ids[1]),centre=new T.Vector3();
      ids.slice(0,4).forEach(i=>centre.add(point(i)));centre.multiplyScalar(.25);
      const normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      const tangent=point(ids[1]).sub(point(ids[0])).normalize();
      const width=point(ids[1]).distanceTo(point(ids[0])),height=point(ids[3]).distanceTo(point(ids[0]));
      const camera=new T.PerspectiveCamera(38,16/9,.05,450);
      // Inspect the rear and one return. These surfaces used to inherit the
      // illuminated painted face, which is most obvious after sunset.
      camera.position.copy(centre).addScaledVector(normal,Math.max(4.2,width*2.4,height*3.2))
        .addScaledVector(tangent,width*.18).add(new T.Vector3(0,.10*height,0));
      camera.lookAt(centre);k.player.mesh.visible=false;k.followShadow(camera.position.x,camera.position.z);
      k.sun.intensity=.045;
      const r=k.renderer;r.render(k.scene,camera);
      const attr=mesh.geometry.attributes.signFace,profile=mesh.material.userData.districtSignSurfaceProfile;
      if(!baseline){
        if(!attr||attr.array.BYTES_PER_ELEMENT!==1||!attr.normalized)throw Error("Missing compact face mask");
        if(!profile||profile.caseEmissive!==false||profile.frontEmissive!==true||profile.caseTone?.[0]!==.22||profile.emissive?.[1]!==.66)
          throw Error("Wrong sign surface profile");
      }
      return {jpg:r.domElement.toDataURL("image/jpeg",.95).split(",")[1],
        camera:{x:camera.position.x,y:camera.position.y,z:camera.position.z,fov:camera.fov,
          q:camera.quaternion.toArray()},range,triangles:r.info.render.triangles,calls:r.info.render.calls,
        masked:!!attr,profile:profile||null};
    },process.env.BASELINE==="1");
    fs.writeFileSync(path.join(out,"sign-oblique.jpg"),Buffer.from(result.jpg,"base64"));
    delete result.jpg;fs.writeFileSync(path.join(out,"summary.json"),JSON.stringify(result,null,2));
    assert.deepEqual(errors,[]);console.log(result);
  }finally{await page.close();}
};
