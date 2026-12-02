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
  return {followers,captured,beginSiege,tickSiege,researchProgress,peaceComplete,unlockPeaceLore,recruitFollower,refillRations,unlockSupplyLore,supplyClue,get rations(){return rations;},get siege(){return siege;}};
`);
const B={b:{in:true,d:"E-test",k:"lecture"}},other={b:{in:true,d:"W-test",k:"food"}};
const library={b:{in:true,d:"E-library",k:"library"}};
const admin={b:{in:true,d:"E14",k:"admin"}};
let distance=0,target=B,xp=0;
const K={buildings:[B,other,library,admin],player:{pos:{x:0,z:0}},buildingsNear:()=>[target],distToBuilding:()=>distance,rpg:{addXP(n){xp+=n;}},toast(){}};
const store={v:null,peace:null,getItem(k){return k==="kaist.quackist.peace.v1"?this.peace:this.v;},setItem(k,v){if(k==="kaist.quackist.peace.v1")this.peace=v;else this.v=v;}};
function addFollowers(game){
  for(let i=0;i<2;i++)game.followers.add({mode:"escort",hp:84,position:{distanceToSquared:()=>0}});
}
let loreAwards=0,loreReady=false;
K.lore={state:{got:{}},find(id){if(!loreReady||this.state.got[id])return false;this.state.got[id]=1;loreAwards++;return true;}};
const g=build(K,store);
assert.deepEqual(g.researchProgress().degreeMissing,["food","lecture","library"]);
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
assert.equal(loaded.researchProgress().supplies,1);
assert.equal(loaded.researchProgress().degree,false);
assert.deepEqual(loaded.researchProgress().degreeMissing,["library"]);
target=library;loaded.beginSiege();loaded.tickSiege(6);
assert.equal(loaded.siege.quiz,true);
loaded.beginSiege();assert.equal(xp,80,"library wrong answer no reward");
loaded.siege.choice=1;loaded.beginSiege();assert.equal(xp,120);
assert.equal(loaded.researchProgress().degree,true);
assert.deepEqual(build(K,store).researchProgress(),{supplies:1,degree:true,degreeMissing:[]});
target=admin;loaded.beginSiege();loaded.tickSiege(6);assert.equal(xp,160);
distance=9;loaded.beginSiege();assert.equal(xp,160,"peace requires close approach");
distance=0;loaded.followers.clear();loaded.beginSiege();assert.equal(xp,160,"peace requires flock");
addFollowers(loaded);loaded.beginSiege();assert.equal(xp,240);assert.equal(loaded.peaceComplete(),true);
assert.equal(loreAwards,0,"late lore load does not block ending");loreReady=true;loaded.unlockPeaceLore();loaded.unlockPeaceLore();assert.equal(loreAwards,1,"peace lore awarded once");
loaded.beginSiege();assert.equal(xp,240,"peace reward once");
const endingReload=build(K,store);assert.equal(endingReload.peaceComplete(),true);endingReload.unlockPeaceLore();assert.equal(loreAwards,1,"peace lore cannot repeat after reload");
addFollowers(endingReload);endingReload.beginSiege();assert.equal(xp,240);
store.v='["bogus","E-test",3]';assert.equal(build(K,store).peaceComplete(),false);assert.deepEqual([...build(K,store).captured],["E-test"]);
console.log("PASS QUACKIST: prerequisites, timing, wrong/correct answer, range, duplicate prevention, reload, regular mission, invalid save");

 // Supply economy: no ration cost for the first three, and no XP farming.
const cafeteria={b:{in:true,d:"W2",k:"food"}};
const messages=[];
const memory=new Map();
const rationStore={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
let rationXP=0,rationTarget=cafeteria,rationDistance=0;
let supplyLoreAwards=0,supplyLoreReady=false;
const supplyLore={state:{got:{}},find(id){if(!supplyLoreReady||this.state.got[id])return false;this.state.got[id]=1;supplyLoreAwards++;return true;}};
const RK={...K,lore:supplyLore,buildings:[cafeteria,B],buildingsNear:()=>[rationTarget],distToBuilding:()=>rationDistance,
  rpg:{addXP(n){rationXP+=n;}},toast(s){messages.push(s);}};
const supplyGame=build(RK,rationStore);
const bird=()=>({mode:"patrol",hp:84,trail:[],position:{distanceToSquared:()=>0}});
const squad=Array.from({length:7},bird);
assert.equal(supplyGame.rations,0);
assert.equal(supplyGame.refillRations(cafeteria),false,"uncaptured cafeteria cannot refill");
for(let i=0;i<3;i++)assert.equal(supplyGame.recruitFollower(squad[i]),true);
assert.equal(supplyGame.recruitFollower(squad[0]),false,"duplicate recruit");
assert.equal(supplyGame.recruitFollower(squad[3]),false,"fourth requires ration");
supplyGame.beginSiege();supplyGame.tickSiege(6);
assert.equal(rationXP,40);
assert.equal(supplyGame.rations,3);
assert.equal(supplyLoreAwards,0,"capture succeeds while lore loads");
supplyLoreReady=true;supplyGame.unlockSupplyLore();supplyGame.unlockSupplyLore();
assert.equal(supplyLoreAwards,1,"first documented station unlocks factual lore once");
assert.ok(messages.some(m=>m.includes("W2")&&m.includes("[사실]")),"documented cafeteria fact");
assert.equal(supplyGame.recruitFollower(squad[3]),true);
assert.equal(supplyGame.rations,2);
assert.equal(supplyGame.recruitFollower(squad[4]),true);
assert.equal(supplyGame.rations,1);
assert.equal(supplyGame.recruitFollower(squad[5]),false,"five escort maximum");
assert.equal(supplyGame.rations,1,"failed recruitment costs nothing");
rationDistance=9;supplyGame.beginSiege();assert.equal(supplyGame.rations,1,"refill requires proximity");
rationDistance=0;supplyGame.beginSiege();assert.equal(supplyGame.rations,3);
supplyGame.beginSiege();assert.equal(supplyGame.rations,3,"stock is capped");
assert.equal(rationXP,40,"refill gives no additional XP");
const supplyReload=build(RK,rationStore);
assert.equal(supplyReload.rations,0,"rations are session-only");
assert.equal(supplyReload.researchProgress().supplies,1,"station persists");
supplyReload.unlockSupplyLore();assert.equal(supplyLoreAwards,1,"lore cannot repeat after reload");
supplyReload.beginSiege();
assert.equal(supplyReload.rations,3,"refill on later visit");
assert.equal(rationXP,40);
console.log("PASS QUACKIST rations: free escorts, paid expansion, max cap, proximity, source fact, no repeat XP, reload");


// Supply guidance uses the same eligible map buildings and never changes rewards.
const north={b:{in:true,d:"N11",k:"food",n:"학생식당"}};
const east={b:{in:true,d:"E5",k:"food",n:"교직원회관"}};
const nearOutside={b:{in:false,d:"outside",k:"food"}};
const distances=new Map([[cafeteria,15],[north,40],[east,20],[nearOutside,1],[B,1]]);
const hintK={...RK,buildings:[cafeteria,north,east,nearOutside,B],distToBuilding:b=>distances.get(b)};
const hint=build(hintK,{getItem:()=>null});
assert.match(hint.supplyClue(),/W2 서맛골 \(15m\)/);
assert.match(hint.supplyClue(),/인증하면/);
hint.captured.add("W2");
assert.match(hint.supplyClue(),/재보급/);
assert.match(hint.supplyClue(),/행동\(E\)/);
distances.set(east,10);
assert.match(hint.supplyClue(),/E5 동맛골 \(10m\)/);
hintK.buildings=[nearOutside,B];
assert.match(hint.supplyClue(),/5마리/);
assert.equal(hint.rations,0);
assert.equal(rationXP,40);
console.log("PASS QUACKIST supply directions: closest eligible site, certification, refill, fallback, no reward mutation");
