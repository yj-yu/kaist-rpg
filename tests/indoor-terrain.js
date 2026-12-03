// Render the surveyed ground on its own to verify the opened floor outline on the GPU.
const assert=require("node:assert/strict");

module.exports=async({browser,base})=>{
  for(const tier of ["low","high"]){
    const page=await browser.newPage({viewport:{width:680,height:440}});
    try{
      await page.goto(base+"?gfx="+tier);
      await page.waitForFunction(()=>window.__g?.player);
      const result=await page.evaluate(async()=>{
        const K=__g,T=K.T,entry=K.interiors.entries.find(e=>e.id==="kaimaru");
        await K.ground.userData.ready;
        const world=(u,d)=>[entry.x+entry.nz*u-entry.nx*d,entry.z-entry.nx*u-entry.nz*d];
        const [x,z]=world(8.4,29.7);
        const camera=new T.OrthographicCamera(-.18,.18,.18,-.18,.05,120);
        const rt=new T.WebGLRenderTarget(1,1);
        const bytes=new Uint8Array(4);
        camera.layers.set(30);camera.up.set(0,0,-1);
        const objects=[...K.ground.children,K.scene.getObjectByName("ground-parcels")];
        if(K.ground.layers.mask)objects.push(K.ground);
        const masks=objects.map(m=>m.layers.mask);
        const background=K.scene.background;
        for(const m of objects)m.layers.enable(30);
        function pixel(px,pz){
          K.scene.background=new T.Color(0xff00ff);
          camera.position.set(px,K.hAt(px,pz)+32,pz);camera.lookAt(px,K.hAt(px,pz),pz);
          K.renderer.setRenderTarget(rt);K.renderer.render(K.scene,camera);
          K.renderer.readRenderTargetPixels(rt,0,0,1,1,bytes);
          K.renderer.setRenderTarget(null);
          return Array.from(bytes);
        }
        try{
          const cold=pixel(x,z);
          K.player.pos.set(x,entry.group.position.y,z);
          if(!await K.interiors.load(entry))throw Error("dining hall failed to load");
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          // The rear hall starts to the right of the entrance wing. The ground
          // immediately beside the rear hall, inside its bounding box, must survive.
          return {cold,floor:pixel(x,z),notch:pixel(...world(-2,25)),approach:pixel(...world(0,-4))};
        }finally{
          K.renderer.setRenderTarget(null);rt.dispose();K.scene.background=background;
          objects.forEach((m,i)=>m.layers.mask=masks[i]);
        }
      });
      const clear=color=>color[0]>225 && color[1]<15 && color[2]>225;
      assert.ok(clear(result.floor),tier+" terrain still covers the loaded dining floor "+JSON.stringify(result));
      for(const name of ["cold","notch","approach"])
        assert.ok(!clear(result[name]),tier+" incorrectly removed ground at "+name);
    }finally{await page.close();}
  }
};
