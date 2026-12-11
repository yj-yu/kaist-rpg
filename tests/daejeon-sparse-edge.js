// Real full-data runs use the empty cell east of 69,260. The checked-in
// station pilot exercises the same boundary by omitting its centre record.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
module.exports=async ({browser,base,out})=>{
  const dir=process.env.DAEJEON_DATA || path.join(__dirname,"../content/daejeon");
  const manifest=JSON.parse(fs.readFileSync(path.join(dir,"manifest.json")));
  const all=manifest.regions.flatMap(region=>region.chunks);
  const full=all.some(row=>row.tx===69 && row.tz===260);
  const [tx,tz]=full?[70,260]:[80,273];
  if(full)assert(!all.some(r=>r.tx===tx && r.tz===tz));
  const records=all.filter(r=>r.tx!==tx || r.tz!==tz);
  const west=records.find(r=>r.tx===tx-1 && r.tz===tz);
  const x=west.bounds[2], z=(west.bounds[1]+west.bounds[3])/2;
  const page=await browser.newPage();
  try{
    await page.route("**/sparse/**",route=>{
      const file=new URL(route.request().url()).pathname.split("/sparse/")[1];
      return route.fulfill({contentType:"application/json",body:file==="manifest.json"?
        JSON.stringify({...manifest,regions:[{chunks:records}]}):fs.readFileSync(path.join(dir,file))});
    });
    await page.goto(base+"three.min.js",{waitUntil:"commit"});
    await page.setContent("<canvas></canvas>");
    await page.addScriptTag({url:base+"three.min.js"});
    await page.addScriptTag({url:base+"daejeon-city-stream.js"});
    const result=await page.evaluate(async ({x,z,base})=>{
      const T=window.THREE, scene=new T.Scene();
      const stream=await KaistCityStream.create({T,scene,tier:"low"},{
        manifestURL:base+"sparse/manifest.json",heightAt:()=>0,mask:{filterChunk:c=>c}});
      stream.update(x-2,z);await stream.whenIdle();
      const before=stream.readyAt(x-2,z);
      stream.update(x+2,z);await stream.whenIdle();
      const after=stream.readyAt(x-2,z),empty=stream.readyAt(x+2,z);
      const stats=stream.stats;
      const canvas=document.querySelector("canvas"),renderer=new T.WebGLRenderer({canvas});
      renderer.setSize(640,360);scene.background=new T.Color(0xdceafa);
      scene.add(new T.HemisphereLight(0xffffff,0xb5b7ad,2));
      const cam=new T.PerspectiveCamera(60,640/360,1,2000);
      cam.position.set(x+90,160,z+60);cam.lookAt(x-130,0,z);
      renderer.render(scene,cam);
      const image=canvas.toDataURL().split(",")[1];
      stream.dispose();renderer.dispose();
      return {before,after,empty,stats,image};
    },{x,z,base});
    fs.writeFileSync(path.join(out,"sparse-boundary.png"),Buffer.from(result.image,"base64"));
    delete result.image; console.log({tx,tz,x,z,...result});
    assert(result.before && result.after);
    assert.equal(result.empty,false);
    assert.equal(result.stats.failed,0);
    assert(result.stats.resident>0 && result.stats.resident<=9);
  }finally{await page.close();}
};
