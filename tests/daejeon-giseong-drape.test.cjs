const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const zlib = require("node:zlib");
const T = require("../three.min.js");
const root = path.resolve(__dirname,"..");

// Road-name-address centerlines and widths from the published tiles. See content/daejeon/ATTRIBUTION.md.
const sources = [
  {tx:62, bounds:[-2839.2,19183.1,-2331.3,19681.4], points:[
    [-2350.3,19357.4],[-2364.8,19370.9],[-2417.3,19431.5],[-2429.6,19436.5]]},
  {tx:63, bounds:[-2331.3,19183.1,-1823.4,19681.4], points:[
    [-2086.6,19182.4],[-2092.6,19192.6],[-2098,19209.6],[-2103.5,19237.8],
    [-2103.5,19257.2],[-2097.4,19279.6],[-2097.7,19285.4],[-2101.3,19287.8],
    [-2110.2,19286.8],[-2117.4,19284.1],[-2139.5,19252.5],[-2150.4,19248.2],
    [-2186.4,19254.3],[-2212.8,19264.7],[-2254.8,19283.7],[-2283.9,19301.7],[-2350.3,19357.4]]}
];

function inspect(mesh,heightAt){
  const pos=mesh.geometry.getAttribute("position");
  let area=0,min=Infinity,max=-Infinity;
  for(let i=0;i<pos.count;i+=3){
    const [a,b,c]=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(pos,i+j));
    area+=Math.abs((b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z))/2;
    for(let u=0;u<=4;u++)for(let v=0;v<=4-u;v++){
      const p=a.clone().multiplyScalar((4-u-v)/4).addScaledVector(b,u/4).addScaledVector(c,v/4);
      const gap=p.y-heightAt(p.x,p.z);
      min=Math.min(min,gap);max=Math.max(max,gap);
    }
  }
  return {triangles:pos.count/3,area,min,max};
}

test("Giseong-dong road faces follow the DEM without widening the 10.8 m carriageway",async()=>{
  const tiles=sources.map(s=>({tx:s.tx,tz:304,bounds:s.bounds,file:s.tx+".json"}));
  const files=new Map([["manifest.json",{schema:1,regions:[{chunks:tiles}]}]]);
  for(const s of sources)files.set(s.tx+".json",{b:[],r:[
    {id:"kr:r:"+s.tx+":304:0",p:s.points,t:"tertiary",sourceFlags:0,tags:{width:10.8}}]});
  const context={window:{},document:{baseURI:"https://example.invalid/"},URL,performance,
    console,AbortController,requestAnimationFrame:setImmediate,
    fetch:async url=>({ok:true,json:async()=>files.get(url.pathname.slice(1))})};
  for(const script of ["daejeon-terrain.js","daejeon-city-stream.js"]){
    vm.runInNewContext(fs.readFileSync(path.join(root,script),"utf8"),context);
  }
  const bytes=zlib.gunzipSync(fs.readFileSync(path.join(root,"content/city/daejeon-dem.bin.gz")));
  const terrain=context.window.KaistCityTerrain.decode(Uint8Array.from(bytes).buffer);
  const K={T,scene:new T.Scene(),tier:"low",bounds:[-500,-500,500,500],hAt:()=>0,D:{hm:{n:2}},BASE:35};
  const heightAt=terrain.bind(K);
  async function sample(renderer){
    const stream=await context.window.KaistCityStream.create(K,{
      manifestURL:"manifest.json",mask:{filterChunk:c=>c},heightAt,terrain:renderer
    });
    try{
      stream.update(-2331,19357.4);await stream.whenIdle();
      const strips=sources.map(s=>inspect(K.scene.getObjectByName("daejeon-"+s.tx+",304-near"),heightAt));
      return {strips,join:inspect(K.scene.getObjectByName("daejeon-road-joins"),heightAt)};
    }finally{stream.dispose();}
  }
  const previous=await sample({...terrain,drapeTriangle:undefined}), fitted=await sample(terrain);
  fitted.strips.forEach((road,i)=>{
    assert.ok(previous.strips[i].min<-.08,"the source road crosses a DEM crease");
    assert.ok(road.min>.068 && road.max<.072,"all samples stay 7cm above rendered ground");
    assert.ok(Math.abs(road.area-previous.strips[i].area)<.2,"projected road area is conserved to Float32 precision");
    assert.ok(road.triangles<=5*previous.strips[i].triangles,"bounded triangle cost for these two roads");
  });
  assert.ok(previous.join.min<.02,"shared endpoint has a crease under its outside corner");
  assert.ok(fitted.join.min>.068 && fitted.join.max<.072,"the outside corner follows both strips");
  console.log(JSON.stringify({previous,fitted}));
});
