const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname,"..");
const window = {};
for (const name of ["daejeon-photo-facades.js","daejeon-storefronts.js"])
  vm.runInNewContext(fs.readFileSync(path.join(root,name),"utf8"),{window});
const station = require("../content/daejeon/tiles/13_8.json").b.find(b => b.id === "kr:80:273:229");
const profile = window.KaistDaejeonPhotoFacades[station.id];
const front = window.KaistDaejeonPhotoFront(station.p,profile);
assert.ok(front.nx < -.9 && front.nz > .35,"station fascia faces the west plaza");
const reverse = window.KaistDaejeonPhotoFront([...station.p].reverse(),profile);
assert.ok(Math.abs(reverse.x-front.x)<.01 && Math.abs(reverse.z-front.z)<.01,"ring winding preserves the sign anchor");
const [board] = window.KaistDaejeonStorefronts.attach([], [{b:station,top:20,floors:4}],()=>5.5);
assert.equal(board.sign.name,"대전역");
assert.ok(board.y>14 && board.y<20);
assert.ok(Math.abs((board.sign.p[0]-front.x)*front.nx+(board.sign.p[1]-front.z)*front.nz)<.01);
console.log("West plaza facade edge and reviewed station sign verified");

const T = require("../three.min.js");
vm.runInNewContext(fs.readFileSync(path.join(root,"daejeon-buildings.js"),"utf8"),{window});
const render = (tile,id) => {
  const b = require("../content/daejeon/tiles/"+tile+".json").b.find(building=>building.id===id);
  const rendered = window.KaistDaejeonBuildings({T},[b],()=>2,true);
  return {b, rendered, building:rendered.buildings[0]};
};
const hall = render("4_4","kr:71:269:71");
const hallMesh = hall.rendered.mesh.getObjectByName("daejeon-building-facades");
hallMesh.geometry.computeBoundingBox();
assert.equal(hall.building.top,25,"city hall podium reaches 23 m above ground");
assert.equal(hallMesh.geometry.boundingBox.max.y,100,"city hall tower reaches 98 m above ground");

const dcc = render("5_-2","kr:73:264:7");
const [dccBoard] = window.KaistDaejeonStorefronts.attach([],[dcc.building],()=>2);
assert.equal(dccBoard.sign.name,"DCC 대전컨벤션센터");
assert.ok(dccBoard.sign.p[0]>2767.7 && dccBoard.sign.n[1]>.99,"lettering faces Expo-ro from the east exhibition hall");
assert.equal(dcc.building.floors,4);

const museum = render("-5_7","kr:63:272:49");
const museumTile = require("../content/daejeon/tiles/-5_7.json");
const museumBoards = window.KaistDaejeonStorefronts.attach(museumTile.s,[museum.building],()=>2);
assert.deepEqual(Array.from(museumBoards,board=>board.sign.name),["대전시립박물관"]);

const hanbat = render("12_7","kr:79:272:274");
assert.ok(hanbat.rendered.mesh.getObjectByName("daejeon-building-facades").geometry.index.count>600,
  "both museum wings and the center portal receive observed geometry");
assert.equal(hanbat.building.floors,2);

const municipalTiles = require("../content/daejeon/index.json").keys;
const observed = new Map();
for (const key of municipalTiles) {
  const tile = require("../content/daejeon/tiles/"+key+".json");
  for (const b of tile.b) {
    if (window.KaistDaejeonPhotoFacades[b.id]?.panels) observed.set(b.id,{b,tile});
  }
}
for (const [id,profile] of Object.entries(window.KaistDaejeonPhotoFacades)) {
  if (!profile.panels) continue;
  assert.ok(observed.has(id),id+" belongs to an installed map tile");
  const {b,tile}=observed.get(id);
  const edge=window.KaistDaejeonPhotoFront(b.p,profile);
  assert.ok(edge,id+" matches the reviewed face");
  if (!profile.sign) continue;
  const boards=window.KaistDaejeonStorefronts.attach(tile.s,[{b,grade:2,top:2+b.h}],()=>2);
  const board=boards.find(({sign})=>sign.id===profile.sign.id);
  assert.equal(board?.sign.label,profile.sign.label,id+" receives the reviewed sign");
  assert.ok(Math.abs(board.sign.n[0]*edge.nx+board.sign.n[1]*edge.nz-1)<1e-6,
    id+" places the sign on the reviewed face");
}
