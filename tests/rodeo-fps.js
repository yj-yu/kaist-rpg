// Software smoke test: node tests/run.js tests/rodeo-fps.js /tmp/rodeo
// On the target PC, serve the repository and run in a foreground Chromium window:
// node tests/rodeo-fps.js http://localhost:8080/ ./rodeo-results
// RODEO_SECONDS=5 shortens the run for diagnostics only. A PASS from run.js
// means the benchmark completed. Inspect the separate target status in the JSON.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

// Same intersection and direction as rodeo-cameras.cjs. Interpolate
// surveyed street positions and stop after 200 m of polyline travel.
const route = [[-972.3,796.4],[-972.3,803.2],[-972.5,818],[-972.3,828],
  [-971.4,838],[-971.7,862.7],[-973,887.3],[-973.7,892.3],[-974.1,907.1],
  [-973.2,921.8],[-972.6,941.5],[-972.3,946.5],[-972.1,951.4],[-971.5,961.4],
  [-971.2,976.2],[-971.5,1015.8]];
const duration = Number(process.env.RODEO_SECONDS || 30);
const warmup = 5, warmupFrames = 10;
const distance = 200;
const viewport = {width:1920,height:1080};

function summarize(samples,renderer,errors){
  const times = samples.map(f=>f.ms).sort((a,b)=>a-b);
  const percentile = q=>times[Math.ceil(times.length*q)-1];
  const totalMs = times.reduce((a,b)=>a+b,0);
  const fps = times.length*1000/totalMs;
  const resolutions = {};
  let belowFhdFrames = 0;
  for(const {width,height} of samples){
    const key = width+"x"+height;
    resolutions[key] = (resolutions[key] || 0)+1;
    if(width!==viewport.width || height!==viewport.height) belowFhdFrames++;
  }
  const software = /swiftshader|llvmpipe|softpipe|software|basic render driver|lavapipe/i.test(renderer);
  const targetDevice = !software && /RTX\s*5080\b/i.test(renderer) && !/laptop/i.test(renderer);
  const traversed = samples.at(-1).z-samples[0].z;
  const eligible = targetDevice && duration===30 && errors.length===0 && traversed>=198;
  return {renderer,software,targetDevice,traversedZ:traversed,frames:times.length,totalMs,fps,medianMs:percentile(.5),
    p95Ms:percentile(.95),worstMs:times.at(-1),resolutions,belowFhdFrames,
    target:eligible ? (!belowFhdFrames && fps>=60 ? "met" : "missed") : "unverified",
    criterion:"Desktop RTX 5080, high tier, 30 s over 200 m, all measured frames at 1920x1080 and mean >=60 FPS"};
}

async function benchmark({browser,base,out}){
  assert(Number.isFinite(duration) && duration>=1 && duration<=120);
  const page=await browser.newPage({viewport,deviceScaleFactor:1});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text()+" "+m.location().url);});
  try{
    await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
    await page.route("https://api.open-meteo.com/**",r=>r.fulfill({
      json:{current:{weather_code:0,temperature_2m:12,cloud_cover:0}}}));
    await page.goto(base+"?area=gung&gfx=high&server=off",{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.districtMeshes && window.__g.player?.mesh,null,{timeout:180000});
    const result=await page.evaluate(async ({route,duration,warmup,warmupFrames,distance})=>{
      const k=window.__g,r=k.renderer,gl=r.getContext(),p=k.player;
      await Promise.all([document.fonts.ready,k.ground.userData.ready]);
      const materials=await k.districtSurfaceReady,photos=await k.districtPhotosReady,sky=await k.districtSkyReady;
      if(k.tier!=="high" || !materials || photos?.length!==window.KaistDistrictPhotos.count || !photos.every(Boolean) || !sky || !await k.districtPaneReady)throw Error("High-quality assets not ready");
      const ext=gl.getExtension("WEBGL_debug_renderer_info");
      const renderer=gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
      let length=0;
      const segments=route.slice(1).map(([u,v],i)=>{
        const [x,z]=route[i],len=Math.hypot(u-x,v-z),start=length;
        length+=len;
        return {x,z,start,end:length,dx:(u-x)/len,dz:(v-z)/len};
      });
      if(length<distance)throw Error("Route shorter than requested distance");
      // The normal game camera, simulation, streaming, render loop and adaptive
      // resolution remain active. Only the player's trajectory is prescribed.
      return new Promise((resolve,reject)=>{
        const samples=[];
        // Shader compilation can overrun the warm-up on software devices.
        // Start the timer only on a frame boundary at the first station.
        const earliest=performance.now()+warmup*1000;
        let origin,preFrames=0;
        let previous,done=false;
        const fail=message=>{done=true;reject(Error(message));};
        const timer=setTimeout(()=>fail("Timed out waiting for frames"),(duration+warmup+200)*1000);
        document.addEventListener("visibilitychange",()=>{if(document.hidden)fail("Keep the tab visible");});
        k.frameHooks.unshift(()=>{
          if(done)return;
          const now=performance.now();
          if(origin===undefined && now>=earliest && preFrames>=warmupFrames)origin=now;
          const d=origin===undefined?0:Math.min(distance,(now-origin)*distance/(duration*1000));
          const s=segments.find(seg=>seg.end>=d);
          p.pos.x=s.x+s.dx*(d-s.start);p.pos.z=s.z+s.dz*(d-s.start);
          p.yaw=Math.atan2(s.dx,s.dz);p.cam.yaw=p.yaw+Math.PI;
          p.cam.dist=4.5;p.cam.pitch=.17;
        });
        k.onFrame((_dt,_end,_wall,finalStep)=>{
          if(!finalStep || done)return;
          if(gl.isContextLost() || document.hidden)return fail("Context lost or tab hidden");
          // Count one interval per actual game render, never one per physics substep.
          const now=performance.now();
          if(origin===undefined){preFrames++;return;}
          if(previous)samples.push({...previous,ms:now-previous.time});
          if(now-origin>=duration*1000 && previous){
            clearTimeout(timer);done=true;
            resolve({renderer,samples,night:k.liveEnvironment?.night,tier:k.tier});
            return;
          }
          previous={time:now,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,
            ratio:r.getPixelRatio(),x:p.pos.x,z:p.pos.z};
        });
      });
    },{route,duration,warmup,warmupFrames,distance});
    const summary=summarize(result.samples,result.renderer,errors);
    fs.mkdirSync(out,{recursive:true});
    fs.writeFileSync(path.join(out,"rodeo-fps.json"),JSON.stringify({
      summary,viewport,duration,warmup,warmupFrames,distance,route,browser:browser.version(),errors,...result},null,2));
    console.log(summary);
    assert.deepEqual(errors,[]);
    assert.ok(result.samples.length>=2,"Insufficient frames. Increase RODEO_SECONDS.");
  }finally{await page.close();}
}
module.exports=benchmark;

if(require.main===module){
  (async()=>{
    const [, ,base,out="./rodeo-results"]=process.argv;
    if(!base)throw Error("Provide the running game URL and an optional output directory.");
    const {chromium}=require("playwright");
    const browser=await chromium.launch({headless:false,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH});
    try{await benchmark({browser,base,out});}finally{await browser.close();}
  })().catch(error=>{console.error(error);process.exitCode=1;});
}
