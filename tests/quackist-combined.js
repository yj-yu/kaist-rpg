// Regression of the combined rations, laboratory quiz and OTL lore on the actual mission code.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"../campus-waterbirds.js"),"utf8");
const start=src.indexOf("    const followers=new Set()"),end=src.indexOf("    const L=(ko,en)",start);
assert(start>=0&&end>start);
const build=new Function("K","localStorage",`
  let possessed=true;
  const L=(ko,en)=>ko;
  ${src.slice(start,end)}
  return {followers,captured,beginSiege,tickSiege,recruitFollower,unlockSupplyLore,unlockLabLore,unlockOtlLore,get rations(){return rations},get siege(){return siege}};
`);
const lecture={b:{in:true,d:"E11",k:"lecture"}},food={b:{in:true,d:"W2",k:"food"}},lab={b:{in:true,d:"W10",k:"lab"}};
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
let xp=0,target=lecture,ready=false;
const got={},K={buildings:[lecture,food,lab],player:{pos:{x:0,z:0}},buildingsNear:()=>[target],distToBuilding:()=>0,toast(){},rpg:{addXP(n){xp+=n}},lore:{state:{got},find(id){if(!ready||got[id])return false;got[id]=true;xp+=15;return true;}}};
const g=build(K,storage);
const unlock=game=>{game.unlockSupplyLore();game.unlockLabLore();game.unlockOtlLore()};
const bird=()=>({mode:"patrol",hp:84,trail:[],position:{distanceToSquared:()=>0}});
for(let i=0;i<3;i++)assert.equal(g.recruitFollower(bird()),true);
unlock(g);assert.equal(xp,0);
g.beginSiege();g.tickSiege(6);g.beginSiege();unlock(g);assert.equal(xp,0,"incorrect timetable cannot unlock");
g.siege.choice=1;g.beginSiege();assert.equal(xp,40);
unlock(g);assert.equal(xp,40,"late lore data does not block certification");
target=food;g.beginSiege();g.tickSiege(6);assert.equal(g.rations,3);
assert.equal(g.recruitFollower(bird()),true);assert.equal(g.rations,2);
target=lab;g.beginSiege();g.tickSiege(6);assert.equal(g.siege.quiz,true);
g.siege.choice=1;g.beginSiege();assert.equal(xp,80,"lab wrong answer has no reward");
g.siege.choice=2;g.beginSiege();assert.equal(xp,120);
ready=true;unlock(g);assert.equal(xp,165,"three distinct discoveries earn 15 XP each");
assert.deepEqual(Object.keys(got).sort(),["f_quackist_cafeterias","f_quackist_otl","quackist_research_ethics"].sort());
unlock(g);assert.equal(xp,165);
const loaded=build(K,storage);unlock(loaded);assert.equal(xp,165,"reload cannot duplicate discoveries");
assert.equal(loaded.rations,0);assert.equal(loaded.captured.size,3);
for(let i=0;i<2;i++)loaded.recruitFollower(bird());
target=lab;loaded.beginSiege();assert.equal(loaded.siege,null);
target=food;loaded.beginSiege();assert.equal(loaded.rations,3);assert.equal(xp,165);
console.log("PASS QUACKIST combined: timetable, rations, lab quiz, late lore and reload");
