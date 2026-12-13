// Real renderer, no simulated render calls. Use tests/run.js or any Chromium Playwright fixture.
const assert=require("node:assert/strict");

module.exports=async({browser,base})=>{
  for(const mode of ["normal","standard","no-float"]){
    const page=await browser.newPage({viewport:{width:640,height:360},deviceScaleFactor:1});
    const errors=[];
    page.on("pageerror",err=>errors.push(err.message));
    page.on("console",m=>{
      if(/WebGLProgram:|GL_INVALID|INVALID_OPERATION|shader error|failed to compile/i.test(m.text())){
        errors.push(m.text());console.error(m.text().slice(0,1200));
      }
    });
    try{
      await page.addInitScript(mode=>{
        localStorage.setItem("kaist.worldLetter.v1","1");
        localStorage.setItem("kaist.worldclock.v1",'{"minute":900,"speed":0}');
        const raf=requestAnimationFrame;
        window.requestAnimationFrame=cb=>cb.name==="frame"?0:raf(cb);
        if(mode==="no-float"){
          const original=WebGL2RenderingContext.prototype.getExtension;
          WebGL2RenderingContext.prototype.getExtension=function(name){
            if(/^EXT_color_buffer_(half_)?float$/i.test(name))return null;
            return original.call(this,name);
          };
        }
      },mode);
      await page.goto(base+"?gfx=high&server=off&avatar=classic&weather=clear&play=off&month=6"+
        (mode==="standard"?"&depth=standard":""),{waitUntil:"commit"});
      await page.waitForFunction(()=>window.__g?.player && window.__g?.citySurfaces,null,{timeout:120000});
      const result=await page.evaluate(async mode=>{
        const k=__g,r=k.renderer,c=k.camera,gl=r.getContext(),draw=k.renderWorld;
        const x=2620,z=1817.7;
        await Promise.all([k.daejeon.prepare(x,z),k.citySurfaces.ready,k.ground.userData.ready]);
        const y=k.walkHeightAt(x,z);
        k.player.pos.set(x,y,z);k.player.mesh.visible=false;
        c.position.set(x,y+1.8,z);c.lookAt(x+50,y-1.7,z-2.6);
        k.weather.wet=1;k.sun.intensity=2.2;k.followShadow(x,z);
        function capture(){
          draw(c);
          const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight/2;
          const pixels=new Uint8Array(w*h*4);
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          if(r.getRenderTarget()!==null || k.citySurfaces.probeSource.uniforms.djTrace.value!==0)
            throw Error("render state leak");
          return pixels;
        }
        const revision=k.T.REVISION;
        capture(); // Compile and prime shadow and depth resources.
        if(mode==="no-float")return {mode,revision,hdr:draw.linearHDR,gl:gl.getError()};
        const info=draw.stats;
        info.ssr=false;const a=capture();
        info.ssr=true;const b=capture(),repeat=capture();
        function difference(a,b){
          let changed=0;
          for(let i=0;i<a.length;i+=4){
            if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>=12)changed++;
          }
          return changed;
        }
        const changed=difference(a,b),noise=difference(b,repeat);
        const initial={...info.probes};
        k.citySurfaces.invalidate();k.followShadow(x,z);
        r.setSize(516,296,false);c.aspect=516/296;c.updateProjectionMatrix();
        capture();
        const env=k.scene.environment;
        const field=k.citySurfaces.probeSource.uniforms.djField.value;
        const details=k.citySurfaces.details.stats;
        const report={mode,revision,hdr:draw.linearHDR,changed,noise,initial,stats:info,
          extension:!!r.capabilities.reversedDepthBuffer,
          volume:field?.isData3DTexture,reflection:env?.name,units:details.detailedUnits};
        draw.dispose();draw.dispose();
        report.cleaned=k.scene.environment!==env && !k.citySurfaces.probeSource.uniforms.djField.value;
        report.gl=gl.getError();
        return report;
      },mode);
      console.log("Optics",result);
      assert.deepEqual(errors,[]);
      assert.equal(result.gl,0);assert.equal(result.revision,"187");
      assert.equal(result.hdr,mode!=="no-float");
      if(mode==="no-float")continue;
      assert(result.volume && result.cleaned && result.units>0);
      assert.equal(result.reflection,"daejeon-local-pmrem");
      assert.equal(result.stats.reversed,result.extension);
      if(mode==="standard")assert(!result.stats.reversed);
      assert.equal(result.initial.updates,1);assert.equal(result.initial.cubemaps,1);
      assert.equal(result.stats.probes.updates,2);assert.equal(result.stats.probes.cubemaps,2);
      assert.equal(result.stats.probes.probes,48*48*10);
      assert.deepEqual([result.stats.width,result.stats.height],[516,296]);
      assert(result.changed>Math.max(100,result.noise*4),"wet road SSR must change the lower frame above the noise floor");
    }finally{await page.close();}
  }
};
