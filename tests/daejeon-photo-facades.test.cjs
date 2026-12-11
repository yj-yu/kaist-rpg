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
