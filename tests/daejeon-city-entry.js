const assert=require("node:assert/strict");
const path=require("path");

module.exports=async({browser,base,out})=>{
  const page=await browser.newPage({viewport:{width:1050,height:650}});
  const errors=[],cityRequests=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{if(r.url().includes("/content/daejeon/") || r.url().includes("daejeon-dem.bin"))cityRequests.push(r.url())});
  try{
    await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
    const url=new URL("?gfx=low&lang=ko",base);
    const boot=()=>page.waitForFunction(()=>window.__g?.player,null,{timeout:120000});
    await page.goto(url.href,{waitUntil:"commit"});await boot();
    assert.equal(cityRequests.length,0,"ordinary campus should not request the city "+cityRequests.join(", "));
    // The game stamps its own saves with t (when it was saved); compare the place only.
    const place=s=>s&&{x:s.x,z:s.z,yaw:s.yaw};
    const saved=await page.evaluate(()=>{
      const P=__g.player, saved={x:+P.pos.x.toFixed(1),z:+P.pos.z.toFixed(1),yaw:+P.yaw.toFixed(2)};
      localStorage.setItem("kaist.pos",JSON.stringify(saved));return saved;
    });
    url.searchParams.set("city","daejeon-station");
    await page.goto(url.href,{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.player.inCity,null,{timeout:120000});
    const initial=await page.evaluate(()=>{
      const K=__g,P=K.player,entry=K.cityWalk.stream.manifest.preview.find(x=>x.id==="daejeon-station");
      K.closeCard();P.cam.yaw=0;
      return {pos:P.pos.toArray(),entry,ready:K.cityWalk.readyAt(P.pos.x,P.pos.z),stats:K.cityWalk.stream.stats,
        elevationY:K.cityWalk.heightAt(P.pos.x,P.pos.z),save:JSON.parse(localStorage.getItem("kaist.pos"))};
    });
    assert.deepEqual(place(initial.save),saved);assert.equal(initial.ready,true);
    assert.ok(Math.abs(initial.pos[0]-initial.entry.x)<.05 && Math.abs(initial.pos[2]-initial.entry.z)<.05);
    assert.ok(Math.abs(initial.pos[1]-initial.elevationY)<.05);
    const district=page.locator("#city-district");
    assert.ok((await district.innerText()).includes(initial.entry.label));
    const credit=await district.locator("a").first().getAttribute("href");
    assert.equal((await page.request.get(credit)).status(),200);
    // Wall-clock animation intervals include game logic, rendering and GPU scheduling.
    const frames=await page.evaluate(async()=>{
      const d=[];let last;
      await new Promise(resolve=>{
        const sample=now=>{
          if(last!==undefined)d.push(now-last);last=now;
          if(d.length<31)requestAnimationFrame(sample);else resolve();
        };
        requestAnimationFrame(sample);
      });
      d.sort((a,b)=>a-b);
      return {count:d.length,medianMs:d[15],p95Ms:d[29],maxMs:d[30]};
    });
    await page.screenshot({path:path.join(out,"daejeon-station-player.png")});
    await page.keyboard.down("w");
    await page.waitForFunction(z=>Math.abs(__g.player.pos.z-z)>1,initial.pos[2],{timeout:30000});
    await page.keyboard.up("w");
    const walked=await page.evaluate(()=>__g.player.pos.toArray());
    // Position the player immediately west of one real footprint for a repeatable wall approach.
    const wall=await page.evaluate(async()=>{
      const K=__g, city=K.cityWalk, entry=city.stream.manifest.preview.find(p=>p.id==="daejeon-station");
      const rec=city.stream.manifest.regions.flatMap(r=>r.chunks).find(c=>entry.x>=c.bounds[0] && entry.x<c.bounds[2] && entry.z>=c.bounds[1] && entry.z<c.bounds[3]);
      const data=await (await fetch("content/daejeon/"+rec.file)).json();
      for(const b of data.b){
        const z=b.c[1],target=b.c[0];
        if(city.stream.buildingAt(target,z)?.id!==b.id)continue;
        const edge=Math.min(...b.p.map(p=>p[0]));
        for(let x=edge-1;x<target;x+=.1){
          if(!city.blocked(x,z) && city.stream.buildingAt(x+.1,z)?.id===b.id && !city.blocked(x-1,z) && K.player.enterCity(x-1,z)){
            K.player.cam.yaw=0;
            return {id:b.id,z,boundary:x+.05,start:x-1,outline:b.p};
          }
        }
      }
      throw Error("No accessible west-facing station footprint");
    });
    await page.keyboard.down("d");
    await page.waitForFunction(x=>__g.player.pos.x>x+.45,wall.start,{timeout:30000});
    await page.waitForTimeout(1400);
    await page.keyboard.up("d");
    const blocked=await page.evaluate(()=>{
      const K=__g,p=K.player.pos;
      return {x:p.x,z:p.z,inside:K.cityWalk.blocked(p.x,p.z),saved:JSON.parse(localStorage.getItem("kaist.pos")),
        calls:K.renderer.info.render.calls,triangles:K.renderer.info.render.triangles};
    });
    assert.equal(blocked.inside,false);
    // This approach meets a slanted wall. Check the actual body clearance after
    // sliding into its corner, including when the centre is outside both walls.
    const clearance=Math.min(...wall.outline.map(([x,z],i,p)=>{
      const [a,b]=p[(i+1)%p.length],dx=a-x,dz=b-z;
      const t=Math.max(0,Math.min(1,((blocked.x-x)*dx+(blocked.z-z)*dz)/(dx*dx+dz*dz||1)));
      return Math.hypot(blocked.x-x-dx*t,blocked.z-z-dz*t);
    }));
    assert.ok(Math.abs(clearance-.248)<.008,JSON.stringify({clearance,blocked}));
    assert.ok(Math.abs(blocked.z-wall.z)<.5);
    assert.ok(Math.abs(blocked.x-wall.boundary)<.26,JSON.stringify({blocked,wall}));
    assert.deepEqual(place(blocked.saved),saved);
    // Exercise the source road across a 500 m boundary with the real player hooks.
    // Keep the physics clock deterministic so the distance does not depend on runner GPU speed.
    const traversal=await page.evaluate(async()=>{
      const K=__g,P=K.player,city=K.cityWalk,waypoints=[[6659.5,4192.1],[6441.3,4283.7],[6401,4297.9]];
      const frame=window.requestAnimationFrame.bind(window),getTime=performance.now.bind(performance),render=K.renderer.render;
      let tick,now=getTime();
      await new Promise(resolve=>{
        window.requestAnimationFrame=cb=>{
          if(cb.name!=="frame")return frame(cb);
          tick=cb;resolve();return 0;
        };
      });
      K.renderer.render=()=>{};
      performance.now=()=>now;
      const key=type=>{
        const event=new KeyboardEvent(type,{code:"KeyW",bubbles:true});
        Object.defineProperty(event,"timeStamp",{value:now});document.body.dispatchEvent(event);
      };
      try{
        if(!P.enterCity(...waypoints[0]))throw Error("Failed to return to the station road");
        let distance=0,steps=0;
        for(const [x,z] of waypoints.slice(1)){
          let remaining=Math.hypot(x-P.pos.x,z-P.pos.z);
          P.cam.yaw=Math.atan2(P.pos.x-x,P.pos.z-z);key("keydown");
          while(remaining>.1 && steps++<800){
            const last=P.pos.clone();
            now+=Math.min(90,1000*remaining/7.5);tick(now);
            distance+=Math.hypot(P.pos.x-last.x,P.pos.z-last.z);
            if(steps%25===0)await city.stream.whenIdle();
            if(city.blocked(P.pos.x,P.pos.z) || !Number.isFinite(P.pos.y))throw Error("Invalid road sample");
            remaining=Math.hypot(x-P.pos.x,z-P.pos.z);
          }
          key("keyup");now+=20;tick(now);
          if(remaining>.11)throw Error("Road traversal stopped at "+[P.pos.x,P.pos.z]);
        }
        return {distance,steps,end:P.pos.toArray(),save:JSON.parse(localStorage.getItem("kaist.pos"))};
      }finally{
        K.renderer.render=render;performance.now=getTime;window.requestAnimationFrame=frame;K.start();
      }
    });
    assert.ok(traversal.distance>279 && traversal.distance<280);
    assert.deepEqual(place(traversal.save),saved);
    await require("./daejeon-neighborhood-storefronts")(page);
    const requests=cityRequests.length;
    await Promise.all([page.waitForURL(u=>!u.searchParams.has("city"),{waitUntil:"commit"}) ,district.locator("a").last().click()]);
    await boot();
    const returned=await page.evaluate(()=>({pos:__g.player.pos.toArray(),city:__g.player.inCity}));
    assert.equal(returned.city,false);
    assert.ok(Math.hypot(returned.pos[0]-saved.x,returned.pos[2]-saved.z)<.5);
    assert.equal(cityRequests.length,requests,"return path requested the city again");
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({initial,walked,wall,blocked,traversal,returned,requests,frames}));
  }finally{await page.close();}
};
