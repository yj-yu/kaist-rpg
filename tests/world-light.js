// node tests/run.js tests/world-light.js
// An independent radiometric check, without city geometry, fog or sunlight.
const fs=require("node:fs"),assert=require("node:assert/strict");
module.exports=async({browser})=>{
  const page=await browser.newPage();
  try{
    await page.addScriptTag({path:require.resolve("../three.min.js")});
    const src=fs.readFileSync(require.resolve("../world.js"),"utf8");
    await page.addScriptTag({content:src.replace("  K.buildWorld = function","  K.makePass=worldPass; K.buildWorld = function")});
    const result=await page.evaluate(()=>{
      const T=THREE, renderer=new T.WebGLRenderer(),scene=new T.Scene();
      const camera=new T.OrthographicCamera(-1,1,1,-1,.1,10);
      camera.position.z=2;
      renderer.setSize(16,16);
      renderer.toneMapping=T.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.05;
      const surface=(color,opacity,z)=>{
        const mat=new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1});
        const plane=new T.Mesh(new T.PlaneGeometry(2,2),mat);
        plane.position.z=z;scene.add(plane);return plane;
      };
      const back=surface(0x000000,1,0),front=surface(0xffffff,.5,.1);
      const draw=KRPG.makePass(renderer,scene,"high");
      const gl=renderer.getContext();
      function sample(){
        draw(camera);
        const p=new Uint8Array(4);
        gl.readPixels(6,6,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);
        return [...p];
      }
      const mixed=sample(),calls=renderer.info.render.calls;
      front.visible=false;
      back.material.color.setScalar(.5);
      const half=sample();
      renderer.setSize(31,23);
      const resized=sample();
      back.material.color.setScalar(4);
      const bright=sample();
      renderer.render(scene,camera);
      const direct=new Uint8Array(4);
      gl.readPixels(6,6,1,1,gl.RGBA,gl.UNSIGNED_BYTE,direct);
      const off=new T.WebGLRenderTarget(12,12);
      renderer.setRenderTarget(off);draw(camera);
      const kept=renderer.getRenderTarget()===off;
      renderer.setRenderTarget(null);
      off.dispose();draw.dispose?.();
      const fallback=KRPG.makePass(renderer,scene,"low");
      fallback(camera);
      const output={hdr:draw.linearHDR,low:fallback.linearHDR,mixed,half,resized,bright,direct:[...direct],
        calls,kept,reset:renderer.info.autoReset,error:gl.getError()};
      renderer.dispose();
      return output;
    });
    console.log(result);
    assert(result.hdr && !result.low && result.kept && result.reset);
    assert.equal(result.error,0);
    assert.equal(result.calls,3);
    assert(result.half[0]>100 && result.bright[0]>result.half[0]);
    for(const [a,b] of [['mixed','half'],['half','resized'],['bright','direct']])
      assert(result[a].every((v,i)=>Math.abs(v-result[b][i])<=1),a+' vs '+b);
  }finally{await page.close();}
};
