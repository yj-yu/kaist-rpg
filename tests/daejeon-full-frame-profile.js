// Optional software-GPU comparison; run once per FRAME_LAYOUT (pc or touch).
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
module.exports=async({browser,base,out})=>{
 const touch=process.env.FRAME_LAYOUT==="touch",label=touch?"touch":"pc",width=touch?390:800,height=touch?700:500;
 const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1});
 try{
  await page.addInitScript(()=>localStorage.setItem('kaist.worldLetter.v1','1'));
  await page.goto(base+"?city=daejeon-station&gfx=low&avatar=classic&server=off",{waitUntil:"commit"});
  await page.waitForFunction(()=>window.__g?.player.inCity,null,{timeout:150000});
  await page.evaluate(()=>__g.closeCard());
  const result=await page.evaluate(async()=>{
   const K=__g,P=K.player,city=K.cityWalk,R=K.renderer;
   await city.stream.whenIdle();P.cam.yaw=Math.atan2(P.pos.x-6701,P.pos.z-4194);P.cam.pitch=.12;
   const sourceFPS=K.mobile?30:60;
   const g=R.getContext(),buf=new Uint8Array(4);
   const nativeRAF=window.requestAnimationFrame.bind(window),setRatio=R.setPixelRatio.bind(R);
   const levels=[.7,.6,.6,.7],records=[],pics={};let i=0,done=false;
   // Hold the 3D presentation scale for each block; the real frame still
   // executes all gameplay hooks, draws K.scene and submits work to WebGL.
   const samples=await new Promise(resolve=>{
    R.setPixelRatio=()=>{};
    window.requestAnimationFrame=cb=>cb.name!=="frame"?nativeRAF(cb):nativeRAF(now=>{
      if(done){cb(now);return;}
      const block=Math.floor(i/20),index=i%20,ratio=levels[block];
      if(index===0)setRatio(ratio);
      const start=performance.now();cb(now);
      g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,buf);
      if(index>=5)records.push({block,ratio,ms:performance.now()-start,
        w:R.domElement.width,h:R.domElement.height,calls:R.info.render.calls,tris:R.info.render.triangles});
      if(index===19 && !pics[ratio])pics[ratio]=R.domElement.toDataURL("image/png").split(",")[1];
      if(++i===80){done=true;window.requestAnimationFrame=nativeRAF;R.setPixelRatio=setRatio;resolve({sourceFPS,records,pics,mobile:K.mobile});}
    });
   });
   return samples;
  });
  assert.equal(result.mobile,touch);
  for(const [k,v] of Object.entries(result.pics))fs.writeFileSync(path.join(out,label+"-"+k+".png"),Buffer.from(v,'base64'));
  delete result.pics;fs.writeFileSync(path.join(out,label+".json"),JSON.stringify(result));
  function quantile(values,p){
    const sorted=values.slice().sort((a,b)=>a-b),k=(sorted.length-1)*p,lo=Math.floor(k);
    return +(sorted[lo]+(sorted[Math.ceil(k)]-sorted[lo])*(k-lo)).toFixed(2);
  }
  console.log(label,result.sourceFPS,[.7,.6].map(r=>{const rows=result.records.filter(x=>x.ratio===r),times=rows.map(x=>x.ms);
   return {r,buffer:[rows[0].w,rows[0].h],median:quantile([...times],.5),p90:quantile([...times],.9),calls:quantile(rows.map(x=>x.calls),.5),tris:quantile(rows.map(x=>x.tris),.5)};}));
 }finally{await page.close();}
};
