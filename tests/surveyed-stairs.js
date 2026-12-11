// Check the painted tread edges on the same meshes the player sees.
const assert = require("node:assert/strict");
module.exports = async ({browser,base}) => {
  const page = await browser.newPage({viewport:{width:740,height:460}});
  try {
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
    console.log("Surveyed stair flight paints:",flights);
    assert.equal(flights.length,6);
    for(const f of flights){assert.equal(f.painted,f.count-1);assert.equal(f.clear,f.count);}
  } finally {await page.close();}
};
