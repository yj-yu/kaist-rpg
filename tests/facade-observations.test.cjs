const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const code = fs.readFileSync(path.join(__dirname,"../facade-observations.js"),"utf8");
const base = {wall:"#aaaaaa",height:10};
function load(rows) {
  const window = {};
  vm.runInNewContext(code.replace("window.KAIST_FACADE_OBSERVATIONS = [];","window.KAIST_FACADE_OBSERVATIONS = "+JSON.stringify(rows)+";"),{window});
  return window.KaistFacadeObservation;
}
const row={key:"osm:123",source:"https://www.openstreetmap.org/way/123",license:"ODbL-1.0",approved:true,patch:{wall:"#123456",height:100}};
test("approved color only",()=>{const result=load([row])({in:true,osm:123},base);assert.equal(result.wall,"#123456");assert.equal(result.height,10);assert.equal(base.wall,"#aaaaaa")});
test("reject unapproved and unsupported license",()=>{for(const r of [{...row,approved:false},{...row,license:"unknown"}]) assert.equal(load([r])({in:true,osm:123},base),base)});
test("protect custom models and other buildings",()=>{const apply=load([row]);const custom={...base,detail:()=>{}};assert.equal(apply({in:true,osm:123},custom),custom);assert.equal(apply({in:false,osm:123},base),base);assert.equal(apply({in:true,osm:456},base),base)});
