// Regression checks on the deployed adapter source. No browser required.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'../gwanak-ui-adapter.js'),'utf8');
const matchesSearch=new Function("return "+src.match(/const matchesSearch=(.+);/)[1])();
const buildings=[{n:'본관',en:'Main Building',d:'E14'},{n:'식당',en:'Cafeteria',d:'N11'},{}];
for(const [q,count] of [['main',1],['본관',1],['e14',1],['none',0]])assert.equal(buildings.filter(b=>matchesSearch(b,q)).length,count);
assert.ok(src.includes('if(!list.childElementCount)'));assert.ok(src.includes('if(hud.hidden)return;'));
console.log('PASS map Korean/English/code search, missing metadata, goal empty state and hidden HUD guard');
