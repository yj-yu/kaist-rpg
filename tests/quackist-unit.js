// Node-only regression test of the actual QUACKIST mission functions, no WebGL required.
// node tests/quackist-unit.js
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"../campus-waterbirds.js"),"utf8");
const start=src.indexOf("    const followers=new Set()"),end=src.indexOf("    const L=(ko,en)",start);
assert(start>=0&&end>start,"mission section not found");
const build=new Function("K","localStorage",`
  let possessed=true;
  const L=(ko,en)=>ko;
  ${src.slice(start,end)}
  return {followers,captured,beginSiege,tickSiege,get siege(){return siege;}};
`);
const B={b:{in:true,d:"E-test",k:"lecture"}},other={b:{in:true,d:"W-test",k:"food"}};
let distance=0,target=B,xp=0;
const K={buildings:[B,other],player:{pos:{x:0,z:0}},buildingsNear:()=>[target],distToBuilding:()=>distance,rpg:{addXP(n){xp+=n;}},toast(){}};
const store={v:null,getItem(){return this.v;},setItem(k,v){this.v=v;}};
function addFollowers(game){
  for(let i=0;i<2;i++)game.followers.add({mode:"escort",hp:84,position:{distanceToSquared:()=>0}});
}
const g=build(K,store);
g.beginSiege();assert.equal(g.siege,null,"requires two escorts");
addFollowers(g);
g.beginSiege();g.tickSiege(5);assert.equal(g.siege.quiz,false);
g.tickSiege(1);assert.equal(g.siege.quiz,true);
g.beginSiege();assert.equal(xp,0,"wrong answer earns no XP");
g.siege.choice=1;distance=11;g.beginSiege();assert.equal(xp,0,"out-of-range submission earns no XP");
g.tickSiege(.1);assert.equal(g.siege,null,"leaving cancels");
distance=0;g.beginSiege();g.tickSiege(6);g.siege.choice=1;g.beginSiege();
assert.equal(xp,40);assert.equal(g.captured.has("E-test"),true);
g.beginSiege();assert.equal(g.siege,null);assert.equal(xp,40);
const loaded=build(K,store);assert.equal(loaded.captured.has("E-test"),true);
addFollowers(loaded);loaded.beginSiege();assert.equal(loaded.siege,null,"reload cannot repeat capture");
target=other;loaded.beginSiege();loaded.tickSiege(6);assert.equal(xp,80,"non-lecture mission unchanged");
store.v='["bogus","E-test",3]';assert.deepEqual([...build(K,store).captured],["E-test"]);
console.log("PASS QUACKIST: prerequisites, timing, wrong/correct answer, range, duplicate prevention, reload, regular mission, invalid save");
