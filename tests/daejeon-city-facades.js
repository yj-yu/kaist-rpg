const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");

module.exports=async({browser,base,out})=>{
  for(const [label,width,height,isMobile] of [["pc",800,500,false],["touch",390,700,true]]) {
    const page=await browser.newPage({viewport:{width:320,height:240},isMobile,hasTouch:isMobile});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("console",msg=>{if(msg.type()==="error" && /shader|GL_INVALID/i.test(msg.text()))errors.push(msg.text());});
    try {
      await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
      await page.goto(base+"?city=daejeon-station&gfx=low&avatar=classic&play=off",{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.player?.inCity,null,{timeout:120000});
      await page.setViewportSize({width,height});
      const result=await page.evaluate(async()=>{
        const K=window.__g,T=K.T,city=K.cityWalk,renderer=K.renderer;
        await city.stream.whenIdle();
        const group=K.scene.getObjectByName("daejeon-city-stream");
        const near=group.children.filter(m=>m.name.endsWith("-near"));
        const far=group.children.filter(m=>m.name.endsWith("-far"));
        const baseline=far[0].material;
        const bytes=near.reduce((n,m)=>n+m.geometry.getAttribute("cityFacade").array.byteLength,0);
        const original=near.map(m=>m.material);
        const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,innerWidth/innerHeight,.4,600);
        scene.background=new T.Color(0xcbdfe9);
        scene.add(new T.HemisphereLight(0xf4f8ff,0xb8a48f,1.6));
        const sun=new T.DirectionalLight(0xfff0d6,1.65);
        sun.position.set(-100,180,75);scene.add(sun);
        const cx=6659.5,cz=4192.1;
        camera.position.set(cx,city.heightAt(cx,cz)+2.6,cz);
        camera.lookAt(6701,city.heightAt(6701,4194)+6.3,4194);
        const gl=renderer.getContext(), canvas=renderer.domElement;
        const stats={}, images={}, durations={plain:[],detail:[]};
        const pixel=new Uint8Array(4);
        function draw(mode) {
          near.forEach((m,i)=>{m.material=mode==="plain"?baseline:original[i];});
          const t=performance.now();
          renderer.render(scene,camera);
          // Readback synchronizes submitted GPU commands for each mode.
          gl.readPixels(canvas.width>>1,canvas.height>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
          return performance.now()-t;
        }
        scene.add(group);
        try {
          for(const mode of ["plain","detail"]) {
            draw(mode);draw(mode);
            stats[mode]={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};
            images[mode]=canvas.toDataURL("image/png").split(",")[1];
          }
          for(let i=0;i<12;i++)for(const mode of i%2?["detail","plain"]:["plain","detail"])durations[mode].push(draw(mode));
          const timing={};
          for(const [k,arr] of Object.entries(durations)){
            arr.sort((a,b)=>a-b);timing[k]={medianMs:+((arr[5]+arr[6])/2).toFixed(2),p90Ms:+arr[10].toFixed(2)};
          }
          return {stats,images,timing,bytes,resident:city.stream.stats,near:near.length,far:far.length,
            farExtra:far.some(m=>m.geometry.hasAttribute("cityFacade")),canvas:[canvas.width,canvas.height]};
        } finally {
          near.forEach((m,i)=>{m.material=original[i];});K.scene.add(group);
        }
      });
      assert.ok(result.near>0 && result.far>0 && result.bytes>0);
      assert.equal(result.farExtra,false);
      assert.deepEqual(result.stats.plain,result.stats.detail);
      assert.ok(result.stats.detail.calls>0 && result.stats.detail.triangles>0);
      assert.notEqual(result.images.detail,result.images.plain,"same station view changes with inferred facades");
      for(const [mode,image] of Object.entries(result.images)){
        fs.writeFileSync(path.join(out,`daejeon-facades-${label}-${mode}.png`),Buffer.from(image,"base64"));
      }
      delete result.images;
      console.log(label,JSON.stringify(result));
      assert.deepEqual(errors,[]);
    } finally { await page.close(); }
  }
};
