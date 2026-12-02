// Regression checks on the deployed adapter source. No browser required.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'../gwanak-ui-adapter.js'),'utf8');
const filter=src.match(/K\.buildings\.filter\((B=>\[B\.b\.n,B\.b\.en,B\.b\.d\].*?)\)\.slice\(0,12\)/)[1];
const buildings=[{b:{n:'본관',en:'Main Building',d:'E14'}},{b:{n:'식당',en:'Cafeteria',d:'N11'}},{b:{}}];
for(const [q,count] of [['main',1],['본관',1],['e14',1],['none',0]])assert.equal(buildings.filter(new Function('q','return '+filter)(q)).length,count);
assert.ok(src.includes('if(!list.childElementCount)'));assert.ok(src.includes('if(hud.hidden)return;'));
console.log('PASS map Korean/English/code search, missing metadata, goal empty state and hidden HUD guard');
