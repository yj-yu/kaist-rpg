// node tests/run.js tests/district-roads.js
const assert = require("node:assert/strict");

module.exports = async ({ browser, base }) => {
  const page = await browser.newPage({viewport:{width:740,height:460}});
  try {
    await page.addInitScript(() => localStorage.setItem("kaist.worldLetter.v1","1"));
    await page.goto(base+"?gfx=low&area=eoeunroad",{waitUntil:"commit"});
    await page.waitForFunction(() => window.__g?.districtMeshes,null,{timeout:120000});
    const result = await page.evaluate(async () => {
      const k=__g, s=window.KaistDistrictRoadSurvey, rows=Object.values(s.streets).flat();
      const ready=await k.ground.userData.ready;
      const meshes=k.scene.children.filter(o=>o.name.startsWith("road-surface-"));
      const ray=new k.T.Raycaster(), down=new k.T.Vector3(0,-1,0);
      const probe=(x,z)=>{
        ray.set(new k.T.Vector3(x,200,z),down);
        const hit=ray.intersectObjects(meshes,false)[0];
        return hit?.object.geometry.attributes.pavement.getX(hit.face.a);
      };
      const samples=[[-1162,796],[-1122,796],[-973,796],[-468,834],[-583,881],[-331,695],[-847.44,943.85]];
      // Nongdae-ro 2beon-gil is marked by paving stones right across the driving lane.
      const x=-648.3,z=1005.5;
      const pavers=[-2,-1,0,1,2].map(d=>probe(x+.45*d,z+.89*d));
      const side=[-3,3].map(d=>probe(x+d,z-.4*d));
      // The E1 main gate crossing is marked as two parallel rows at the shared OSM node.
      const doubleBars=[-1.84,1.84].map(along=>[-.55,0,.55].map(across=>
        probe(256.7+along*.545+across*.838,503.2+along*.838-across*.545)));
      const crossingRoad=k.roadAt(x,z)?.type;
      // Check the three gaps between Nongdae-ro and its west sidewalk.
      // Sampling either side also catches a shoulder painted over the path.
      const verges=[[-696.55,923.65],[-688.95,943.45],[-681.2,960.35]].map(([u,v])=>
        [3,3.8,4.2,4.6,5.3].map(d=>{
          const a=u-.91*d,b=v+.414*d;
          return [probe(a,b),k.roadAt(a,b)?.type??null];
        }));
      const sources=new Set(rows.map(r=>r[4]));
      return {pavers,side,crossingRoad,doubleBars,verges,ready:ready.every(r=>r.status==="fulfilled"),surfaces:samples.map(p=>probe(...p)),
        open:samples.every(p=>k.roadAt(...p) && !k.buildingAt(...p)),
        sources:rows.every(([x,z,h,style,id,date])=>Number.isFinite(x+z+h) && h>=0 && h<=180 &&
          !!style && id.length===22 && /^\d{4}-\d\d-\d\d$/.test(date)) &&
          [...s.marks,...s.junctions].every(r=>sources.has(r.at(-1))),
        start:[k.player.pos.x,k.player.pos.z]};
    });
    assert(result.ready && result.sources && result.open, JSON.stringify(result));
    assert.deepEqual(result.surfaces,[29,29,37,33,33,35,38]);
    assert.deepEqual(result.pavers,[1,1,1,1,1]);
    assert.deepEqual(result.doubleBars,[[8,26,8],[8,26,8]]);
    assert.deepEqual(result.side,[35,35]);
    for(const section of result.verges)
      assert.deepEqual(section,[[35,"tertiary"],[35,null],[35,null],[35,null],[1,"footway"]]);
    assert.equal(result.crossingRoad,"living_street");
    assert(Math.hypot(result.start[0]+468,result.start[1]-834)<8);
  } finally { await page.close(); }
};
