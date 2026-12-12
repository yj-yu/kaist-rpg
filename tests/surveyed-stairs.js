// Check the painted tread edges on the same meshes the player sees.
const assert = require("node:assert/strict");
module.exports = async ({browser,base}) => {
  const page = await browser.newPage({viewport:{width:740,height:460}});
  try {
    await page.addInitScript(()=>{
      localStorage.setItem("kaist.worldLetter.v1","1");
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>{
        if(cb.name==="frame"){window.advanceStairFrame=cb;return 0;}
        return raf(cb);
      };
    });
    await page.goto(base+"?gfx=low&play=off",{waitUntil:"commit"});
    await page.waitForFunction(()=>window.__g?.campusStories?.status().ready,null,{timeout:120000});
    const flights = await page.evaluate(()=>{
      const K=window.__g, geometry=K.scene.children.filter(m=>m.name.startsWith("road-surface-"));
      const down=new K.T.Vector3(0,-1,0), ray=new K.T.Raycaster();
      const stairs=K.D.r.filter(r=>r.t==="steps" && !r.tu && window.KaistRoadData.forRoad(r).stepCount>0);
      return stairs.map(road=>{
        const n=window.KaistRoadData.forRoad(road).stepCount;
        const lengths=road.p.slice(1).map(([x,z],i)=>Math.hypot(x-road.p[i][0],z-road.p[i][1]));
        const total=lengths.reduce((sum,d)=>sum+d,0);
        function sample(fraction){
          let d=total*fraction, i=0;
          while(i<lengths.length-1 && d>lengths[i])d-=lengths[i++];
          const [ax,az]=road.p[i],[bx,bz]=road.p[i+1],u=d/lengths[i];
          const x=ax+(bx-ax)*u,z=az+(bz-az)*u;
          ray.set(new K.T.Vector3(x,200,z),down);
          const materials=ray.intersectObjects(geometry,false).map(hit=>hit.object.geometry.attributes.pavement.getX(hit.face.a));
          return materials;
        }
        let painted=0, clear=0;
        for(let i=1;i<n;i++)if(sample(i/n).includes(3))painted++;
        for(let i=0;i<n;i++)if(!sample((i+.5)/n).includes(3))clear++;
        return {count:n,painted,clear};
      });
    });
    const walk=await page.evaluate(()=>{
      const K=window.__g, P=K.player, start=[-168.1,-350.6],end=[-157.1,-375.7];
      const dx=end[0]-start[0], dz=end[1]-start[1], length=Math.hypot(dx,dz);
      const yaw=Math.atan2(-dx,-dz);
      K.closeCard();K.renderer.render=()=>{};
      let now=performance.now();
      performance.now=()=>now;
      const frame=()=>window.advanceStairFrame(now+=1000/60);
      frame();P.pos.set(start[0],K.walkHeightAt(...start),start[1]);P.cam.yaw=yaw;
      const base=P.pos.y;
      function key(type){
        const e=new KeyboardEvent(type,{code:"KeyW",bubbles:true});
        Object.defineProperty(e,"timeStamp",{value:now});document.body.dispatchEvent(e);
      }
      key("keydown");
      for(let i=0;i<220;i++){P.cam.yaw=yaw;frame();}
      key("keyup");frame();
      const landing=K.walkHeightAt(...end);
      const inside=K.walkHeightAt(end[0]-.001*dx/length,end[1]-.001*dz/length);
      return {travel:Math.hypot(P.pos.x-start[0],P.pos.z-start[1]),rise:P.pos.y-base,landing,inside};
    });
    console.log("Surveyed stair flight paints:",flights,"walking:",walk);
    assert(walk.travel>25 && walk.rise>4, JSON.stringify(walk));
    assert(Math.abs(walk.landing-walk.inside)<.005, JSON.stringify(walk));
    assert.equal(flights.length,6);
    for(const f of flights){assert.equal(f.painted,f.count-1);assert.equal(f.clear,f.count);}
  } finally {await page.close();}
};
