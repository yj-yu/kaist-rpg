const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

module.exports = async ({browser, base, out}) => {
  for (const [tier, width] of [["low",390], ["mid",700]]) {
    const page = await browser.newPage({viewport:{width,height:420}, hasTouch:tier==="low"});
    try {
      await page.addInitScript(() => localStorage.setItem("kaist.worldLetter.v1", "1"));
      await page.goto(base+"?gfx="+tier,{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.n10Forecourt?.mesh && __g.clock, null, {timeout:120000});
      await page.evaluate(()=>{
        const k=window.__g; k.clock.pause();
        k.on("worldtime", ({night})=>{window.courtyardNight=night;});
        k.clock.setTime(12);
        window.snapLamp=()=>{
          const {renderer,scene,T,n10Forecourt} = k;
          const height=420, width=innerWidth, x=-56, z=-435.2, y=k.hAt(x,z);
          const camera=k.camera.clone();
          camera.aspect=width/height; camera.updateProjectionMatrix();
          camera.position.set(x+.15,y+3.25,z+3.5);camera.lookAt(x,y+4.15,z);camera.updateMatrixWorld();
          renderer.setSize(width,height,false);
          const mesh=n10Forecourt.mesh;
          let draws=0;mesh.onBeforeRender=()=>draws++;
          renderer.render(scene,camera);
          const cv=document.createElement("canvas");cv.width=width;cv.height=height;
          const ctx=cv.getContext("2d");ctx.drawImage(renderer.domElement,0,0,width,height);
          const sample=(dx,dy)=>{
            const pos=new T.Vector3(x+dx,y+dy,z).project(camera);
            const px=Math.floor((pos.x+1)*width/2),py=Math.floor((1-pos.y)*height/2);
            return Array.from(ctx.getImageData(px,py,1,1).data).slice(0,3);
          };
          return {glass:[sample(-.55,4.32),sample(0,4.55),sample(.55,4.32)],pole:sample(0,3.6),draws,
            image:cv.toDataURL(), vertices:mesh.geometry.attributes.position.count};
        };
      });
      // Drive the public clock in both directions so the actual HUD/lighting event fires.
      await page.evaluate(()=>__g.clock.setTime(22));
      await page.waitForFunction(()=>window.courtyardNight===true);
      const {lit,dark,relit}=await page.evaluate(()=>{
        const lit=window.snapLamp();
        // Hold camera and scene lighting fixed to isolate the contribution of the three bulbs.
        __g.emit("worldtime",{night:false});const dark=window.snapLamp();
        __g.emit("worldtime",{night:true});return {lit,dark,relit:window.snapLamp()};
      });
      for (let i=0;i<3;i++) {
        assert.ok(lit.glass[i][0]>dark.glass[i][0]+70,JSON.stringify([tier,i,lit.glass,dark.glass]));
        assert.deepEqual(relit.glass[i],lit.glass[i]);
      }
      assert.deepEqual(lit.pole,dark.pole);
      assert.equal(lit.draws,1);
      await page.evaluate(()=>__g.clock.setTime(12));
      await page.waitForFunction(()=>window.courtyardNight===false);
      const day=await page.evaluate(()=>window.snapLamp());
      assert.equal(day.draws,1);
      if (out) for(const [name,snap] of [["night",lit],["day",day]]) {
        fs.writeFileSync(path.join(out,"courtyard-lamp-"+tier+"-"+name+".png"),Buffer.from(snap.image.split(",")[1],"base64"));
      }
      console.log(tier, "globe red-channel levels lit/dark",lit.glass.map(a=>a[0]),dark.glass.map(a=>a[0]),"forecourt draws",lit.draws);
    } finally { await page.close(); }
  }
};
