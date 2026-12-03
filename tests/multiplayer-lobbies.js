// Two real clients share the relay. Repeat with the pedestrian pose fields understood by the old relay.
const assert=require("node:assert/strict");
const {startServer}=require("./helpers/multiplayer-server.js");

module.exports=async({browser})=>{
  const relay=await startServer(),contexts=[],errors=[];
  try{
    async function client(name) {
      const ctx=await browser.newContext({viewport:{width:640,height:400}});contexts.push(ctx);
      const p=await ctx.newPage();p.on("pageerror",e=>errors.push(e.message));
      await p.addInitScript(()=>{
        localStorage.setItem("kaist.worldLetter.v1","1");
        const send=WebSocket.prototype.send;
        WebSocket.prototype.send=function(data){
          if(window.legacyDoor && typeof data==="string"){
            const m=JSON.parse(data);if(m.t==="pose" && m.door){delete m.door;data=JSON.stringify(m);}
          }
          return send.call(this,data);
        };
      });
      await p.goto(relay.base+"/?gfx=low");await p.locator("#c-close").click({timeout:60000});
      await p.evaluate(async name=>{
        const K=__g,P=K.player,e=K.interiors.entries.find(e=>e.id==="library"),o=e.openings[0];
        await K.ground.userData.ready;
        let clock=performance.now();const hooks=K.frameHooks.splice(0);
        const depth=v=>v?-(v.x-e.x)*e.nx-(v.z-e.z)*e.nz:null;
        window.lobbyNetStep=n=>{
          const crossing=[];
          for(let i=0;i<n;i++){
            const before=[...K.net.peers.values()][0]?.position,oldDepth=depth(before);
            const oldU=before&&(before.x-e.x)*e.nz-(before.z-e.z)*e.nx;
            clock=Math.max(clock+1000/60,performance.now());
            for(const fn of hooks)fn(1/60,clock,1/60);
            const v=[...K.net.peers.values()][0]?.position;
            const d=depth(v);
            if(oldDepth!=null && d!=null && oldDepth*d<=0 && d!==oldDepth && Math.abs(d-oldDepth)<1.2){
              const u=(v.x-e.x)*e.nz-(v.z-e.z)*e.nx;
              const at=oldU+(u-oldU)*oldDepth/(oldDepth-d)-o.x;
              crossing.push({angles:o.door.leaves.map(l=>l.angle),blocked:o.door.blocks(at,0,.08)});
            }
          }
          const peer=[...K.net.peers.values()][0];
          return {depth:depth(P.pos),peer:depth(peer?.position),angles:o.door.leaves.map(l=>l.angle),
            u:(P.pos.x-e.x)*e.nz-(P.pos.z-e.z)*e.nx,
            peerU:peer&&((peer.position.x-e.x)*e.nz-(peer.position.z-e.z)*e.nx),
            crossing,peerSample:!!peer?.pose.door,status:e.status};
        };
        window.placeAtLobby=(u,d)=>{
          u+=o.x;
          P.pos.set(e.x+e.nz*u-e.nx*d,0,e.z-e.nx*u-e.nz*d);
          P.pos.y=K.walkHeightAt(P.pos.x,P.pos.z);P.cam.yaw=Math.atan2(e.nx,e.nz);
        };
        K.net.join({room:"lobby-door",name});
      },name);
      await p.waitForFunction(()=>__g.net.online);return p;
    }
    const a=await client("Host"),b=await client("Visitor");
    const step=n=>Promise.all([a,b].map(p=>p.evaluate(n=>lobbyNetStep(n),n)));
    await a.waitForFunction(()=>__g.net.peers.size===1);await b.waitForFunction(()=>__g.net.peers.size===1);
    async function samples(n) {
      const rows=[];
      for(let i=0;i<n;i++){rows.push(await step(4));await new Promise(r=>setTimeout(r,63));}
      return rows;
    }
    for(const legacy of [false,true]){
      await Promise.all([a,b].map(p=>p.evaluate(legacy=>{window.legacyDoor=legacy;},legacy)));
      await a.evaluate(()=>placeAtLobby(-.33,-1.65));await b.evaluate(()=>placeAtLobby(-2.25,-2.75));
      await step(4);await Promise.all([a,b].map(p=>p.waitForFunction(()=>lobbyNetStep(1).status==="ready")));
      await samples(13); // render the starting remote position before movement
      for(const [key,sign] of [["w",-1],["s",1]]){
        await a.keyboard.down(key);
        const frames=await samples(key==="w"?15:25);
        await a.keyboard.up(key);
        const end=await samples(9);
        assert.ok(key==="w"?end.at(-1)[0].depth>2:end.at(-1)[0].depth<-1);
        const peaks=i=>[0,1].map(j=>Math.max(...frames.map(f=>sign*(j?-1:1)*f[i].angles[j])));
        // Sliding along an oblique frame can put the return trip on a different leaf.
        const actor=peaks(0),seen=peaks(1),leaf=actor.indexOf(Math.max(...actor));
        const diagnostic=JSON.stringify({legacy,key,actor,seen,side:[frames[0][0].u,frames.at(-1)[0].u]});
        assert.ok(actor[leaf]>.5,"the actor must push a leaf clear "+diagnostic);
        assert.ok(seen[leaf]>Math.max(.45,actor[leaf]*(legacy ? .60 : .75)),"the observer must see that leaf swing the same way "+diagnostic);
        const crossing=frames.flatMap(f=>f[1].crossing);
        assert.ok(crossing.length && crossing.every(c=>!c.blocked && sign*(leaf?-1:1)*c.angles[leaf]>.28),"observer saw avatar through a closed door "+diagnostic);
        assert.equal(frames.some(f=>f[1].peerSample),!legacy);
        await samples(35);
        const idle=await step(1);
        assert.ok(idle.every(s=>s.angles.every(v=>Math.abs(v)<.04)),"closing and discarding stale samples");
      }
    }
    assert.deepEqual(errors,[]);
  }finally{
    await Promise.all(contexts.map(c=>c.close()));await relay.stop();
  }
};
