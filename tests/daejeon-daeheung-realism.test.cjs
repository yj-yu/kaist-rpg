const assert = require("node:assert/strict");
const test = require("node:test");

global.window={};
const T=require("../three.min.js");
require("../realism-daejeon-station.js");
require("../realism-daejeon-daeheung.js");
require("../daejeon-buildings.js");

test("Daeheung Cathedral models the 40 m tower on the marked entrance edge",()=>{
  const b=require("../content/daejeon/tiles/11_9.json").b.find(b=>b.id==="kr:79:275:58");
  const profile=window.KaistDaejeonRealism[b.id];
  const [entrance,nave]=profile.faces.map(face=>window.KaistDaejeonRealismFront(b.p,face));
  assert.ok(entrance.nx>.89 && entrance.nz<-.4);
  assert.ok(nave.nx>.4 && nave.nz>.9);
  const grade=6;
  const rendered=window.KaistDaejeonBuildings({T},[b],()=>grade,true);
  const details=rendered.mesh.getObjectByName("daejeon-building-facades");
  assert.ok(details);
  details.geometry.computeBoundingBox();
  assert.equal(details.geometry.boundingBox.max.y,grade+40);
  assert.ok(details.geometry.attributes.position.array.every(Number.isFinite));
  assert.ok(details.geometry.attributes.normal.array.every(Number.isFinite));
  assert.equal(rendered.at(...b.c).i,b.id);
});
