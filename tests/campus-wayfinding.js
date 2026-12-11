// Playwright through the same quest book, map and shuttle route controls used in game.
const assert=require("node:assert/strict");
module.exports=async({browser,base})=>{
 for(const [lang,width,height] of [["ko",900,600],["en",390,780]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:lang==="en",hasTouch:lang==="en"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  try{
   await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
   await page.goto(base+"?gfx=low&lang="+lang,{waitUntil:"commit"});
   await page.waitForFunction(()=>window.__g?.campusStories?.status().ready,null,{timeout:120000});
   await page.evaluate(()=>__g.closeCard());
   if(lang==="ko"){
    const samples=await page.evaluate(async()=>{
     const K=window.__g, panel=window.Panels.get("mini");
     let paints=0;
     const countPaint=()=>paints++;
     K.miniHooks.push(countPaint);
     function sample(){
      paints=0;
      return new Promise((resolve,reject)=>{
       const timeout=setTimeout(()=>reject(Error("Minimap frame sampling timed out")),20000);
       let frames=0;
       const afterUI=(_dt,_now,_wall,finalStep)=>{
        if(!finalStep || ++frames<5)return;
        K.frameHooks.splice(K.frameHooks.indexOf(afterUI),1);
        clearTimeout(timeout);resolve(paints);
       };
       K.frameHooks.push(afterUI);
      });
     }
     try{
      panel.minimize(false);const visible=await sample();
      panel.minimize(true);const hidden=await sample();
      panel.minimize(false);return [visible,hidden,await sample()];
     }finally{K.miniHooks.splice(K.miniHooks.indexOf(countPaint),1);}
    });
    assert.deepEqual(samples,[5,0,5]);
    const courtyards=await page.evaluate(()=>{
     const K=window.__g, found=K.buildings.filter(b=>b.holes.length);
     for(const building of found){
      const canvas=document.createElement("canvas"), size=128;
      canvas.width=canvas.height=size;
      const ctx=canvas.getContext("2d"), [l,t,r,b]=building.box;
      const s=120/Math.max(r-l,b-t), x=(l+r)/2, z=(t+b)/2;
      window.KaistMapLayer({},[building])(ctx,{s,x,z},size,size);
      const pixels=ctx.getImageData(0,0,size,size).data;
      for(const ring of building.holes){
       const shape=new Path2D();
       ring.forEach(([px,pz],i)=>shape[i?"lineTo":"moveTo"]((px-x)*s+64,(pz-z)*s+64));shape.closePath();
       let clear=false;
       for(let j=0;j<size && !clear;j++)for(let i=0;i<size;i++){
        if(!pixels[(j*size+i)*4+3] && ctx.isPointInPath(shape,i+.5,j+.5)){clear=true;break;}
       }
       if(!clear)throw Error("Courtyard filled: "+(building.b.d||building.b.osm));
      }
     }
     return found.length;
    });
    assert.ok(courtyards>0);
    console.log("Courtyard footprints verified:",courtyards,"/ five-frame minimap paints:",samples);
   }
   const platform=await page.evaluate(()=>{
    const K=window.__g, job=K.shuttleJob, stop=job.stops[0], pos=K.player.pos.clone();
    const buses=K.vehicles.shuttles, saved=buses.map(b=>({s:b.s,wait:b.wait,mode:b.mode}));
    try{
     K.player.pos.x=stop.x;K.player.pos.z=stop.z;
     for(const b of buses)b.mode="parked";
     const none=job.status();
     Object.assign(buses[0],{mode:"traffic",wait:0,s:(stop.s-135+job.route.length)%job.route.length});
     const approaching=job.status();
     Object.assign(buses[1],{mode:"traffic",s:stop.s,wait:3});
     return [none,approaching,job.status()];
    }finally{
     K.player.pos.copy(pos);buses.forEach((bus,i)=>Object.assign(bus,saved[i]));
    }
   });
   assert.match(platform[0][1],/운행 중인 순환 셔틀이 없습니다|No shuttle currently in service/);
   assert.match(platform[1][1],/135 m$/);
   assert.match(platform[2][1],/셔틀 정차 중|Shuttle at this stop/);
   const original=await page.evaluate(()=>{
    const K=window.__g,pos=K.player.pos,previous=pos.toArray(),stop=K.shuttleJob.stops[10];
    pos.set(stop.x,K.walkHeightAt(stop.x,stop.z),stop.z);return previous;
   });
   await page.locator("#shuttle-shift strong").filter({hasText:/외국인교수아파트|International Faculty Apartments/}).waitFor();
   await page.evaluate(previous=>window.__g.player.pos.fromArray(previous),original);
   await page.locator("#hx-quest").click();
   const q=await page.evaluate(()=>__g.campusStories.list().find(q=>q.unlocked&&!q.done));
   await page.locator("#gk-story-search").fill(q.npc);
   const result=page.locator("#gk-story-results article").filter({hasText:q.title}).first();
   assert.ok((await result.innerText()).includes(q.npc));
   await result.getByRole("button",{name:lang==="ko"?"퀘스트 수락":"Accept quest"}).click();
   await page.locator("#gk-menu-close").click();
   await page.waitForFunction(()=>!document.getElementById("gk-guide-info").hidden);
   const storyLabel=await page.locator("#gk-guide-info").innerText();
   await page.locator("#hx-map").click();
   await page.getByRole("button",{name:lang==="ko"?"지도 확대":"Zoom in",exact:true}).click();
   await page.getByRole("button",{name:lang==="ko"?"지도 축소":"Zoom out",exact:true}).click();
   await page.locator("#gk-map-search").fill("N11");
   await page.locator("#gk-map-results button").first().click();
   const mapStatus=await page.locator("#gk-map-status").innerText();
   assert.match(mapStatus,/N11/);
   await page.locator("#gk-guide-start").click();
   assert.ok((await page.locator("#gk-guide-info").innerText()).includes(mapStatus));
   await page.locator("#gk-guide-info").click();await page.locator("#gk-guide-clear").click();
   await page.locator("#gk-map-close").click();
   assert.equal(await page.locator("#gk-guide-info").innerText(),storyLabel);
   await page.evaluate(()=>document.getElementById("b-shuttle-map").click());
   assert.equal(await page.locator("[data-platform]").count(),11);
   await page.locator('[data-platform="10"]').click();
   assert.match(await page.locator("#gk-guide-info").innerText(),/외국인교수아파트|International Faculty Apartments/);
   // A street address with no building name remains navigable in either locale.
   await page.locator("#hx-map").click();
   const wanted="어은로57번길 5";
   await page.locator("#gk-map-search").fill("대전광역시 유성구 "+wanted);
   const first=page.locator("#gk-map-results button").first();
   assert.equal(await first.innerText(),wanted);
   await first.click();await page.locator("#gk-guide-start").click();
   const location=await page.evaluate(()=>({label:__g.wayfinding.current()?.label,address:__g.wayfinding.current()?.building?.b.address}));
   assert.deepEqual(location,{label:wanted,address:wanted});
   assert.ok((await page.locator("#gk-guide-info").innerText()).includes(wanted));
   assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
};
