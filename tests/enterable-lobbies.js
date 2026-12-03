// Exercise the actual campus, movement keys, streamed rooms and physical doors in a browser.
// node tests/run.js tests/enterable-lobbies.js
const assert = require("node:assert/strict");

module.exports = async ({browser,base}) => {
  const page=await browser.newPage({viewport:{width:760,height:480}});
  const requests=[],pending=[],errors=[];
  let hold=true;
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/content/interiors/**",async route=>{
    requests.push(new URL(route.request().url()).pathname);
    if(hold)await new Promise(resolve=>pending.push(resolve));
    await route.continue();
  });
  try{
    await page.addInitScript(()=>localStorage.setItem("kaist.worldLetter.v1","1"));
    await page.goto(base+"?gfx=low");
    await page.waitForFunction(()=>window.__g?.interiors?.entries?.length>=2);
    await page.evaluate(async()=>{
      const K=__g, P=K.player;
      await K.ground.userData.ready;
      await new Promise(resolve=>setTimeout(resolve,450));
      K.closeCard();
      // Keep the real simulation and keyboard listeners, advancing each physics step by 1/60 s.
      const hooks=K.frameHooks.splice(0);
      let now=performance.now();
      let entry,opening;
      function position(){
        const dx=P.pos.x-entry.x,dz=P.pos.z-entry.z;
        return {depth:-dx*entry.nx-dz*entry.nz,u:dx*entry.nz-dz*entry.nx,
          angles:opening.door.leaves.map(l=>l.angle),status:entry.status,floor:P.pos.y};
      }
      window.walkLobby={
        select(id){
          entry=K.interiors.entries.find(e=>e.id===id);opening=entry.openings[0];
          return {room:entry.room,cx:opening.x,width:opening.width,status:entry.status};
        },
        place(u,depth){
          P.pos.x=entry.x+u*entry.nz-depth*entry.nx;P.pos.z=entry.z-u*entry.nx-depth*entry.nz;
          P.pos.y=K.walkHeightAt(P.pos.x,P.pos.z);
          P.cam.yaw=Math.atan2(entry.nx,entry.nz);P.yaw=P.cam.yaw+Math.PI;
        },
        step(n){
          const frames=[];
          for(let i=0;i<n;i++){
            now=Math.max(now+1000/60,performance.now());
            for(const hook of hooks)hook(1/60,now,1/60);
            frames.push(position());
          }
          return frames;
        },
        position
      };
    });
    const step=n=>page.evaluate(n=>walkLobby.step(n),n);
    const place=(u,depth)=>page.evaluate(([u,depth])=>walkLobby.place(u,depth),[u,depth]);
    const walk=async(key,frames)=>{
      await page.keyboard.down(key);
      try{return await step(frames);}
      finally{await page.keyboard.up(key);await step(1);}
    };
    const shut=frames=>frames.every(f=>f.angles.every(angle=>Math.abs(angle)<.0001));
    assert.equal(requests.length,0,"starting across campus must not fetch interiors");

    for(const id of ["dasom","museum"]){
      hold=true;
      const {room,cx,width,status}=await page.evaluate(id=>walkLobby.select(id),id);
      assert.equal(status,"cold",id+" must start unloaded");
      const startingCount=requests.length;
      const waiting=page.waitForRequest(r=>r.url().includes("/content/interiors/"),{timeout:10000});
      await place(cx,-2.0);await step(3);
      await waiting;
      const sealed=await walk("w",85);
      assert.ok(sealed.every(f=>f.depth<=.02 && f.status==="loading"),id+" cannot enter an unfinished room");
      assert.ok(shut(sealed),id+" doors must stay shut until the room is ready");
      hold=false;pending.splice(0).forEach(release=>release());
      await page.waitForFunction(()=>walkLobby.position().status==="ready");
      assert.ok(shut(await step(90)),id+" must open only on contact from a moving pedestrian");

      const inward=await walk("w",48),inside=inward.at(-1);
      assert.ok(inside.depth>1.6 && inside.depth<room[2],id+" actual W input must reach its floor: "+inside.depth);
      assert.ok(inward.some(f=>f.angles.some(a=>Math.abs(a)>.3)),id+" door leaves should swing inward");
      assert.ok(shut((await step(300)).slice(-1)),id+" must settle shut after entry");
      const outward=await walk("s",100);
      assert.ok(outward.at(-1).depth<-.8,id+" actual reverse input must get back outside");
      const sign=inward.find(f=>Math.abs(f.angles[0])>.2)?.angles[0];
      assert.ok(outward.some(f=>f.angles[0]*sign<-.04),id+" return trip must push the same leaf the other way");
      assert.ok(shut((await step(300)).slice(-1)),id+" must settle shut after exit");

      // Walk toward a fixed panel beside the doorway, well clear of all moving leaves.
      const solidX=room[0]+.34;
      assert.ok(solidX<cx-width*.5-.22,id+" fixture needs a solid panel at its left");
      await place(solidX,-1.1);
      const beside=await walk("w",55);
      assert.ok(beside.at(-1).depth<=.06 && shut(beside),id+" fixed glazing or wall must block pedestrians");
      assert.equal(requests.length,startingCount+1,id+" should load its room module once");
    }
    assert.deepEqual(errors,[]);
  } finally {
    hold=false;pending.splice(0).forEach(release=>release());await page.close();
  }
};
