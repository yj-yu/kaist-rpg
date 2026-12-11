// node tests/run.js tests/city-player.js
const assert = require("node:assert/strict");

module.exports = async ({browser, base}) => {
  const page = await browser.newPage({viewport:{width:740,height:460}});
  const errors = [];
  page.on("pageerror",error=>errors.push(error.message));
  let releaseRoom;
  try {
    await page.addInitScript(()=>{
      localStorage.setItem("kaist.worldLetter.v1","1");
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = cb=>{
        if (cb.name==="frame") { window.cityFrame=cb; return 0; }
        return raf(cb);
      };
    });
    const ready = ()=>page.waitForFunction(()=>window.__g?.campusStories?.status().ready && window.cityFrame,null,{timeout:120000});
    await page.goto(base+"?gfx=low&play=off",{waitUntil:"commit"});
    await ready();
    // Save a position inside a real campus room, then delay its module on reload.
    const saved = await page.evaluate(()=>{
      const K=__g;
      const room=K.interiors.entries[0],u=room.openings[0].x,depth=2;
      const x=room.x+u*room.nz-depth*room.nx,z=room.z-u*room.nx-depth*room.nz;
      if(K.interiors.roomAt(x,z,true)!==room) throw Error("Expected an indoor save");
      const raw=JSON.stringify({x,z,yaw:1.25});
      localStorage.setItem("kaist.pos",raw);
      return {raw,id:room.id};
    });
    const roomRequest = new Promise(resolve=>{
      page.route("**/content/interiors/"+saved.id+".js",async route=>{
        await new Promise(release=>{releaseRoom=release;resolve();});
        await route.continue();
      });
    });
    await page.reload({waitUntil:"commit"});
    await Promise.all([ready(),roomRequest]);
    const r=await page.evaluate(()=>{
      const K=__g,P=K.player,x=K.bounds[2]+100,z=K.bounds[3]+100;
      let now=performance.now();
      performance.now=()=>now;
      K.closeCard();K.renderer.render=()=>{};
      function frames(n){for(let i=0;i<n;i++)window.cityFrame(now+=1000/60);}
      function key(type,code){
        const e=new KeyboardEvent(type,{code,bubbles:true});
        Object.defineProperty(e,"timeStamp",{value:now});document.body.dispatchEvent(e);
      }
      const start=P.pos.clone();
      P.setCityEntryPending(true);
      const noProvider=P.enterCity(x,z);
      K.cityWalk={
        readyAt:(px,pz)=>px>=x && px<x+16 && Math.abs(pz-z)<6,
        blocked:(px,pz)=>px>=x+5 && px<=x+5.3 && Math.abs(pz-z)<1,
        heightAt:(px,pz)=>px>=x+15.9 ? NaN : 42+.1*(px-x)
      };
      const refused=[P.enterCity(x-1,z),P.enterCity(x+5.1,z),P.enterCity(x+15.95,z)];
      const untouched=start.equals(P.pos);
      dispatchEvent(new Event("pagehide"));
      const pendingSave=localStorage.getItem("kaist.pos");
      const entered=P.enterCity(x,z);
      // Enter before the first frame while the indoor restore is still pending.
      frames(1);
      P.cam.yaw=-Math.PI/2;key("keydown","KeyW");key("keydown","ShiftLeft");frames(60);
      const wall=P.pos.x-x;
      P.cam.yaw=Math.PI;frames(13);
      P.cam.yaw=-Math.PI/2;frames(120);
      key("keyup","ShiftLeft");key("keyup","KeyW");frames(10);
      const edge=P.pos.x-x,offset=P.pos.z-z,height=P.pos.y;
      const finiteCamera=K.camera.position.toArray().every(Number.isFinite);
      dispatchEvent(new Event("pagehide"));
      P.respawn();frames(1);
      return {noProvider,refused,untouched,pendingSave,entered,inCity:P.inCity,
        pending:P.cityEntryPending,wall,edge,offset,height,finiteCamera,
        respawn:[P.pos.x-x,P.pos.y,P.pos.z-z],campusSave:localStorage.getItem("kaist.pos")};
    });
    assert.equal(r.noProvider,false);
    assert.deepEqual(r.refused,[false,false,false]);assert(r.untouched);
    assert.equal(r.pendingSave,saved.raw);assert(r.entered && r.inCity && !r.pending);
    assert(r.wall>4.7 && r.wall<5);assert(r.offset>1);
    assert(r.edge>15.6 && r.edge<16);assert(Math.abs(r.height-(42+.1*r.edge))<.03);
    assert(r.finiteCamera);assert.deepEqual(r.respawn,[0,42,0]);assert.equal(r.campusSave,saved.raw);
    const finished = page.waitForResponse(response=>response.url().includes("/content/interiors/"+saved.id+".js"));
    releaseRoom();releaseRoom=null;
    await finished;
    await page.waitForFunction(id=>__g.interiors.entries.find(e=>e.id===id).status==="ready",saved.id);
    assert(await page.evaluate(()=>__g.player.pos.x===__g.bounds[2]+100 && __g.player.pos.y===42));
    await page.unrouteAll({behavior:"wait"});
    // The next campus visit restores the room and its facing from the pre-city save.
    await page.reload({waitUntil:"commit"});await ready();
    await page.waitForFunction(({raw,id})=>{
      const s=JSON.parse(raw),p=__g.player;
      return !p.inCity && __g.interiors.roomAt(p.pos.x,p.pos.z)?.id===id &&
        Math.hypot(p.pos.x-s.x,p.pos.z-s.z)<.03 && p.cam.yaw===s.yaw;
    },saved);
    assert.deepEqual(errors,[]);
    console.log("City player", {wall:r.wall,streamEdge:r.edge,ground:r.height,restoredRoom:saved.id});
  } finally {
    if(releaseRoom)releaseRoom();
    await page.close();
  }
};
