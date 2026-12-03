// Verify the OSM linear-hedge section layout without requiring WebGL.
const fs=require("node:fs"), assert=require("node:assert/strict"), vm=require("node:vm");
const source=fs.readFileSync("campus-planting.js","utf8");
const start=source.indexOf("  function hedgeSections("), end=source.indexOf("  function linearHedges(",start);
assert.ok(start>=0 && end>start);
const sections=vm.runInNewContext(source.slice(start,end)+"\nhedgeSections");
const sandbox={window:{}};
vm.runInNewContext(fs.readFileSync("campus-road-data.js","utf8"),sandbox);
const lines=sandbox.window.KaistRoadData.hedges.filter(h=>!h.area);
assert.equal(lines.length,2);
const actual=lines.flatMap(h=>sections(h.p,()=>true));
assert.ok(actual.length>0);
for(const h of actual){
  assert.ok(Number.isFinite(h.x)&&Number.isFinite(h.z)&&Number.isFinite(h.angle));
  assert.ok(h.length>0&&h.length<=1.35);
  assert.equal(h.width,.76); assert.equal(h.height,.91);
}
assert.equal(sections([[0,0],[5,0]],()=>false).length,0);
assert.equal(sections([[0,0],[5,0]],(x,z)=>Math.abs(z)<.2).length,0);
const diagonal=sections([[0,0],[3,4]],()=>true);
assert.ok(Math.abs(diagonal.reduce((sum,h)=>sum+h.length,0)-5)<1e-8);
assert.ok(diagonal.every(h=>Math.abs(h.angle+Math.atan2(4,3))<1e-8));
assert.equal(sections([[0,0],[0,0]],()=>true).length,0);
console.log("PASS mapped linear hedge placement:",actual.length,"candidate sections");
