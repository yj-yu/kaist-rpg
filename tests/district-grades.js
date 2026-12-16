// Separate fixed inspection poses. Do not pool these with the photo sample
// or regenerate them from the live footprint when an entrance moves.
const assert=require('node:assert/strict');
const render=require('./district-photo-views.js');
module.exports=options=>render({...options,
  views:require('../tools/streetview/entrance-views.cjs'),
  async inspect(page){
    const high=await page.evaluate(()=>__g.tier==='high');
    if(!high)return;
    const result=await page.evaluate(ids=>ids.map(id=>{
      const [x,z]=__g.buildings.find(o=>o.b.osm===id).b.door;
      return __g.trees.points.filter(([a,b])=>Math.abs(a-x)<4 && b<z && z-b<5)
        .map(([a])=>Math.abs(a-x));
    }),[1530567977,1530567981]);
    for(const trees of result){
      assert(trees.length>0,"Expected to retain the canopy");
      assert(trees.every(dx=>dx>=1.25),"Obstructed approach");
    }
  }
});
