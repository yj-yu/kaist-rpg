// The normal frame path must bound headlight projections and preserve day/night visibility.
const assert=require("node:assert/strict");
module.exports=async({browser,base})=>{
  const page=await browser.newPage({viewport:{width:800,height:480}});
  try {
    await page.addInitScript(()=>{
      const raf=requestAnimationFrame;
      window.requestAnimationFrame=cb=>{if(cb.name==="frame"){window.testFrame=cb;return 0;}return raf(cb);};
      localStorage.setItem("kaist.worldLetter.v1","1");
    });
    await page.goto(base+"?area=gungroad&gfx=low",{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.nightLights,null,{timeout:90000});
    const result=await page.evaluate(()=>{
      const k=__g,lights=k.nightLights,player=k.player;
      const realFleet=k.vehicles.fleet,car=realFleet.find(v=>v.modelId==="avante")||realFleet[0];
      const update=k.frameHooks.find(hook=>hook.name==="updateNightLighting");
      const target=lights.headGround.geometry;
      let now=performance.now();k.clock.setTime(22);
      const saved=realFleet.slice();
      const traffic=Array.from({length:40},(_,i)=>{
        const x=player.pos.x+i+3,z=player.pos.z;
        const mesh=new k.T.Object3D();mesh.position.set(x,player.pos.y,z);
        return {...car,x,z,mesh,mode:"traffic",hp:100,exploded:false,yaw:0};
      });
      realFleet.splice(0,realFleet.length,...traffic);
      const road=k.roadAt;let lookups=0;k.roadAt=(...args)=>{lookups++;return road(...args);};
      update(.06,now,.06);
      const initial=lookups, version=target.attributes.position.version;
      update(.06,now,.06);
      const idle=lookups-initial, idleVersion=target.attributes.position.version;
      traffic[0].yaw+=.25;update(.06,now,.06);
      const turn=lookups-initial-idle;
      traffic[0].x+=.3;traffic[0].mesh.position.x=traffic[0].x;update(.06,now,.06);
      const move=lookups-initial-idle-turn;k.roadAt=road;
      const count=target.drawRange.count, fixtures=lights.districtSites.length;
      const lit=lights.groundGlow.visible&&lights.beams.every(b=>b.visible);
      k.clock.setTime(12);update(.06,now,.06);
      const dark=!lights.groundGlow.visible&&!lights.headGround.visible&&lights.beams.every(b=>!b.visible);
      realFleet.splice(0,realFleet.length,...saved);
      k.renderer.render=()=>{};
      const startRatio=k.renderer.getPixelRatio();
      for(let i=0;i<65;i++)window.testFrame(now+=80);
      const slowRatio=k.renderer.getPixelRatio();
      for(let i=0;i<1500;i++)window.testFrame(now+=1000/60);
      return {fixtures,count,initial,idle,turn,move,version,idleVersion,lit,dark,startRatio,slowRatio,recovered:k.renderer.getPixelRatio()};
    });
    assert.ok(result.fixtures>=190);
    assert.equal(result.count,3*6*4*6);assert.equal(result.initial,3*7*5);
    assert.equal(result.idle,0);assert.equal(result.idleVersion,result.version);
    assert.equal(result.turn,7*5);assert.equal(result.move,7*5);
    assert.ok(result.lit&&result.dark);assert.ok(result.slowRatio<result.startRatio);
    assert.equal(result.recovered,result.startRatio);
  }finally{await page.close();}
};
