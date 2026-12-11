// Check the actual destinations and their published walking routes, using the game frame hooks.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

async function walk(route) {
  const K=window.__g, P=K.player, city=K.cityWalk, S=city.stream;
  const start=P.pos.toArray();
  const records=S.manifest.regions.flatMap(region=>region.chunks);
  const relevant=records.filter(tile=>route.tiles.some(([x,z])=>x===tile.tx && z===tile.tz));
  const originalRAF=window.requestAnimationFrame.bind(window), render=K.renderer.render;
  let tick;
  await new Promise(resolve=>{
    window.requestAnimationFrame=cb=>{
      if(cb.name!=="frame")return originalRAF(cb);
      tick=cb;resolve();return 0;
    };
  });
  const time=performance.now.bind(performance);
  let now=time(),travel=0,steps=0,residentPeak=S.stats.resident;
  const tiles=[],surfaceRange=[Infinity,-Infinity];
  function sample(){
    const {x,y,z}=P.pos;
    const t=relevant.find(({bounds:[l,n,r,b]})=>l<=x && x<r && n<=z && z<b);
    if(!t || !city.readyAt(x,z) || !Number.isFinite(y) || city.blocked(x,z))throw Error("Unplayable route sample at "+[x,y,z]);
    const key=t.tx+","+t.tz;
    if(tiles.at(-1)!==key)tiles.push(key);
    surfaceRange[0]=Math.min(surfaceRange[0],y);surfaceRange[1]=Math.max(surfaceRange[1],y);
    residentPeak=Math.max(residentPeak,S.stats.resident);
  }
  const key=type=>{
    const e=new KeyboardEvent(type,{code:"KeyW",bubbles:true});
    Object.defineProperty(e,"timeStamp",{value:now});document.body.dispatchEvent(e);
  };
  try{
    // Rendered entry is checked by the caller. Accelerate time, leaving walking,
    // height, collision and streaming logic intact for every sampled frame.
    performance.now=()=>now;K.renderer.render=()=>{};sample();
    for(const [x,z] of route.points.slice(1)){
      let remaining=Math.hypot(x-P.pos.x,z-P.pos.z),stalled=0;
      P.cam.yaw=Math.atan2(P.pos.x-x,P.pos.z-z);key("keydown");
      while(remaining>.11){
        const old=P.pos.clone();now+=Math.min(90,1000*remaining/7.5);tick(now);
        const moved=Math.hypot(P.pos.x-old.x,P.pos.z-old.z);
        travel+=moved;steps++;stalled=moved<.001?stalled+1:0;
        if(steps%20===0 || stalled)await S.whenIdle();
        sample();remaining=Math.hypot(x-P.pos.x,z-P.pos.z);
        if(stalled>4 || steps>route.lengthM*6+100)throw Error("Movement stopped at "+P.pos.toArray()+" toward "+[x,z]);
      }
      key("keyup");now+=20;tick(now);
    }
    return {start,end:P.pos.toArray(),travel,steps,tiles,surfaceRange,residentPeak,stats:S.stats};
  }finally{
    key("keyup");P.clearInput();performance.now=time;K.renderer.render=render;window.requestAnimationFrame=originalRAF;K.start();
  }
}

module.exports=async({browser,base,out})=>{
  const selector=await browser.newPage({viewport:{width:640,height:420}});
  const origin=process.env.DAEJEON_PUBLIC_URL || base;
  const limit=(process.env.DAEJEON_DISTRICT || "").split(",").map(id=>id.trim()).filter(Boolean);
  const results=[],errors=[],retries=[];
  try{
    const directory=new URL("daejeon.html?gfx=low&lang=ko",origin).href;
    await selector.goto(directory,{waitUntil:"commit"});
    await selector.waitForFunction(()=>document.querySelectorAll("#places li a").length>=12,null,{timeout:30000});
    const entries=await selector.evaluate(async()=>{
      const response=await fetch("content/daejeon/destinations.json",{cache:"no-cache"});
      if(!response.ok)throw Error("No published route data");
      const {places,localWalks=[]}=await response.json();
      const routes=[...places,...localWalks];
      return Array.from(document.querySelectorAll("#places li a"),a=>{
        const id=new URL(a.href).searchParams.get("city");
        return {href:a.href,id,label:a.textContent,place:routes.find(p=>p.id===id)};
      });
    });
    const campusSave=JSON.stringify({x:24.5,z:-20.4,yaw:3.14});
    await selector.close();
    assert.equal(new Set(entries.map(e=>e.id)).size,entries.length);
    for(const entry of entries){
      const url=new URL(entry.href);
      assert.ok(/^[a-z0-9-]+$/.test(entry.id),"invalid district identifier");
      assert.equal(url.origin,new URL(origin).origin);
      assert.equal(url.searchParams.get("server"),"off");
    }
    assert.ok(entries.every(e=>e.place?.route),"each published district needs a source route");
    assert.ok(limit.every(id=>entries.some(e=>e.id===id)),"unknown district");
    for(const {id,label,href,place} of entries.filter(e=>!limit.length || limit.includes(e.id))){
      for(let attempt=0;attempt<2;attempt++){
        const page=await browser.newPage({viewport:{width:640,height:420}});
        const requests=[];
        page.on("response",r=>{if(/\/content\/daejeon\/chunks\//.test(r.url()))requests.push(r.status());});
        try{
          await page.addInitScript(save=>{
            localStorage.setItem("kaist.worldLetter.v1","1");
            localStorage.setItem("kaist.pos",save);
          },campusSave);
          await page.goto(href,{waitUntil:"commit",timeout:60000});
          await page.waitForFunction(()=>window.__g?.player.inCity,null,{timeout:150000});
          await page.waitForTimeout(450);
          const entry=await page.evaluate(async()=>{
            const K=window.__g;await K.cityWalk.stream.whenIdle();K.closeCard();
            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
            return {label:document.querySelector("#city-district strong").textContent,
              build:new URL(document.querySelector('script[src*="main.js"]').src).searchParams.get("v"),
              calls:K.renderer.info.render.calls,triangles:K.renderer.info.render.triangles,
              legacyEngine:!!K.daejeon,save:localStorage.getItem("kaist.pos")};
          });
          assert.equal(entry.label,label);assert.equal(entry.save,campusSave);assert.equal(entry.legacyEngine,false);
          assert.ok(entry.calls>0 && entry.triangles>0,"empty graphics frame");
          await page.screenshot({path:path.join(out,id+".png")});
          const result=await page.evaluate(walk,place.route);
          assert.ok(Math.hypot(result.start[0]-place.x,result.start[2]-place.z)<.1,"wrong spawn");
          assert.ok(Math.abs(result.travel-place.route.lengthM)<.6,"route distance changed");
          assert.deepEqual(result.tiles,place.route.tiles.map(t=>t.join(",")));
          assert.equal(result.stats.failed,0);assert.ok(result.residentPeak<=result.stats.limit);
          assert.ok(requests.length>0 && requests.every(s=>s>=200 && s<400),"missing or failed city responses");
          assert.equal(await page.evaluate(()=>localStorage.getItem("kaist.pos")),campusSave);
          results.push({id,entry,...result});console.log(id,JSON.stringify({metres:result.travel,tiles:result.tiles,build:entry.build}));
          break;
        }catch(err){
          // One GPU process failure must not poison all later district tests.
          if(attempt===0 && /crash(?:ed)?/i.test(err.message)){retries.push({id,reason:err.message});continue;}
          errors.push({id,error:err.message});console.error(id,err.message);break;
        }finally{await page.close().catch(()=>{});}
      }
      fs.writeFileSync(path.join(out,"routes.json"),JSON.stringify({origin,results,errors,retries},null,2)+"\n");
    }
    assert.deepEqual(errors,[]);
  }finally{await selector.close().catch(()=>{});}
};
