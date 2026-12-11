// Exercise the actual campus, movement keys, streamed rooms and physical doors in a browser.
// node tests/run.js tests/enterable-lobbies.js
const assert = require("node:assert/strict");

const fs = require("node:fs");
const path = require("node:path");
const expected = fs.readdirSync(path.join(__dirname,"../content/interiors"))
  .filter(file=>file.endsWith(".js")).map(file=>file.slice(0,-3)).sort();

module.exports = async ({browser,base}) => {
  const page=await browser.newPage({viewport:{width:760,height:480}});
  const requests=[],pending=[],errors=[];
  let hold=true;
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",message=>{if(/shader error|validate_status|GL_INVALID/i.test(message.text()))errors.push(message.text());});
  await page.route("**/content/interiors/**",async route=>{
    requests.push(new URL(route.request().url()).pathname);
    if(hold)await new Promise(resolve=>pending.push(resolve));
    await route.continue();
  });
  try{
    await page.addInitScript(()=>{
      localStorage.setItem("kaist.worldLetter.v1","1");
      // The game saves its position on pagehide, after the test has written one.
      // A position queued in sessionStorage is applied before the next page starts.
      const queued=sessionStorage.getItem("lobbyTest.pos");
      if(queued){localStorage.setItem("kaist.pos",queued);sessionStorage.removeItem("lobbyTest.pos");}
      if(!localStorage.getItem("kaist.pos"))localStorage.setItem("kaist.pos",JSON.stringify({x:-385,z:320,yaw:0}));
    });
    await page.goto(base+"?gfx=low");
    await page.waitForFunction(()=>window.__g?.player && !document.getElementById("hud").hidden);
    const sites=await page.evaluate(()=>__g.interiors.entries.map(e=>e.id).sort());
    assert.deepEqual(sites,expected,"every room module must have exactly one entrance in the campus");
    // The collision footprint and visible façade are separate meshes. A walkable
    // entrance must also have a real opening through the former exterior wall.
    const occlusions=await page.evaluate(()=>{
      const K=__g,hits=[];
      const exterior=K.buildingMeshes.campus.filter(m=>/^campus-(walls|windows)-/.test(m.name));
      K.scene.updateMatrixWorld(true);
      for(const e of K.interiors.entries)for(const o of e.openings){
        const forward=new THREE.Vector3(-e.nx,0,-e.nz);
        for(const shoulder of [-.26,.26])for(const h of [.60,1.55]){
          const u=o.x+shoulder,start=new THREE.Vector3(
            e.x+e.nz*u+.75*e.nx,e.group.position.y+h,e.z-e.nx*u+.75*e.nz);
          const ray=new THREE.Raycaster(start,forward,0,.75+Math.min(e.room[2]-.8,5.1));
          const hit=ray.intersectObjects(exterior,false)[0];
          if(hit)hits.push([e.id,o.x,hit.object.name,hit.distance]);
        }
      }
      return hits;
    });
    assert.deepEqual(occlusions,[],"static façade crossing a pedestrian sight line");
    await page.evaluate(()=>__g.closeCard());
    await page.locator("#hx-map").click();
    await page.locator("#gk-map-interiors").click();
    const mapResults=page.locator("#gk-map-results button");
    assert.equal(await mapResults.count(),sites.length);
    await page.locator("#gk-map-search").fill("E9-1");
    assert.match(await mapResults.innerText(),/미술관|museum/i);
    for(const term of ["N11","Kaimaru","카이마루"]){
      await page.locator("#gk-map-search").fill(term);
      assert.equal(await mapResults.count(),1);
    }
    await mapResults.click();
    assert.match(await page.locator("#gk-map-status").innerText(),/현관|entrance/i);
    await page.locator("#gk-map-close").click();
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
        select(id,index=0){
          entry=K.interiors.entries.find(e=>e.id===id);opening=entry.openings[index];
          return {room:entry.room,cx:opening.x,width:opening.width,pairs:entry.openings.length,status:entry.status};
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
        position,
        inside(){
          return {room:K.interiors.roomAt(P.pos.x,P.pos.z)?.id,eye:K.interiors.eyeWeight(P.pos.x,P.pos.z),
            feet:P.pos.y, floor:entry.group.position.y,visible:entry.view.visible};
        }
      };
    });
    const step=n=>page.evaluate(n=>walkLobby.step(n),n);
    const place=(u,depth)=>page.evaluate(([u,depth])=>walkLobby.place(u,depth),[u,depth]);
    const walk=async(key,frames)=>{
      await page.keyboard.down(key);
      try{return await step(frames);}
      finally{await page.keyboard.up(key);await step(1);}
    };
    // Cross the old back wall and visit a specific destination with the same
    // player movement used above. Some halls turn behind the entrance lobby.
    const destinations={
      admin:[[0,16.2]],library:[[0,20.6]],museum:[[0,17.8]],
      dasom:[[-.91,14.3],[1.8,14.3]],
      "student-center":[[2.4,3.7],[2.4,17.1],[8.5,17.1]],
      "international-center":[[0,11.6],[-2.6,11.6]],
      sports:[[0,5.0],[3.9,5.0],[3.9,11.5],[3.9,15.95],[-10.8,15.95],[-10.8,24.8]],
      kaimaru:[[-.96,10.7],[8.43,10.7],[8.43,29.7]]
    };
    async function waypoint(id,u,d){
      // Move along one axis at a time; each waypoint describes a clear aisle.
      for(const [axis,target,positive,negative] of [["u",u,"d","a"],["depth",d,"w","s"]]){
        let pos=await page.evaluate(()=>walkLobby.position());
        for(let i=0;i<6 && Math.abs(target-pos[axis])>.18;i++){
          const diff=target-pos[axis],key=diff>0?positive:negative;
          pos=(await walk(key,Math.max(1,Math.round(Math.abs(diff)*8)))).at(-1);
        }
        assert.ok(Math.abs(target-pos[axis])<.3,id+" blocked on the way to "+[u,d]+" at "+[pos.u,pos.depth]);
      }
    }
    const shut=frames=>frames.every(f=>f.angles.every(angle=>Math.abs(angle)<.0001));
    assert.equal(requests.length,0,"starting across campus must not fetch interiors");

    for(const id of sites){
      hold=true;
      const {room,cx,width,pairs,status}=await page.evaluate(id=>walkLobby.select(id),id);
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

      for(let i=1;i<pairs;i++){
        const extra=await page.evaluate(([id,i])=>walkLobby.select(id,i),[id,i]);
        await place(extra.cx,-1.2);
        const enter=await walk("w",48);
        assert.ok(enter.at(-1).depth>1.6 && !shut(enter),id+" second doorway must admit a pedestrian");
        await step(300);
        const exit=await walk("s",100);
        assert.ok(exit.at(-1).depth<-.8 && !shut(exit),id+" second doorway must open on exit");
        await step(300);
      }
      // Walk toward a fixed panel beside the doorway, well clear of all moving leaves.
      const solidX=room[0]+.34;
      assert.ok(solidX<cx-width*.5-.22,id+" fixture needs a solid panel at its left");
      await place(solidX,-1.1);
      const beside=await walk("w",55);
      assert.ok(beside.at(-1).depth<=.06 && shut(beside),id+" fixed glazing or wall must block pedestrians");
      await page.evaluate(id=>walkLobby.select(id),id);
      await place(cx,-1.7);
      const path=[[cx,3.7],...destinations[id]];
      for(const [u,d] of path)await waypoint(id,u,d);
      const rear=await page.evaluate(()=>walkLobby.inside());
      assert.equal(rear.room,id);
      assert.equal(rear.eye,1,id+" must keep the indoor camera at its far end");
      assert.equal(rear.visible,true);
      assert.ok(Math.abs(rear.feet-rear.floor)<.035,id+" feet must stay on the finished floor");
      for(const [u,d] of path.slice(0,-1).reverse())await waypoint(id,u,d);
      await waypoint(id,cx,-1.8);
      assert.equal(requests.length,startingCount+1,id+" should load its room module once");
    }
    // Cold reload at the far side of the court, then from a formerly clear
    // point in the International Center now occupied by the reception desk.
    for(const [id,u,d,reach] of [["sports",-10.8,24.8,.1],["international-center",-4.4,3.85,2.1]]){
      const saved=await page.evaluate(([id,u,d])=>{
        const e=__g.interiors.entries.find(v=>v.id===id),x=e.x+e.nz*u-e.nx*d,z=e.z-e.nx*u-e.nz*d;
        sessionStorage.setItem("lobbyTest.pos",JSON.stringify({x,z,yaw:0}));
        return {x,z};
      },[id,u,d]);
      await page.reload();
      await page.waitForFunction(({id,saved,reach})=>{
        const K=window.__g, p=K?.player?.pos;
        return p && K.interiors.roomAt(p.x,p.z)?.id===id && !K.player.blocked(p.x,p.z) &&
          Math.hypot(p.x-saved.x,p.z-saved.z)<reach && K.interiors.eyeWeight(p.x,p.z)===1;
      },{id,saved,reach});
    }
    assert.deepEqual(errors,[]);
  } finally {
    hold=false;pending.splice(0).forEach(release=>release());await page.close();
  }
};
