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
  return {followers,captured,beginSiege,tickSiege,researchProgress,peaceComplete,unlockPeaceLore,cancelSiege,explorationClue,recruitFollower,refillRations,get rations(){return rations;},get siege(){return siege;}};
`);
const B={b:{in:true,d:"E-test",k:"lecture"}},other={b:{in:true,d:"W-test",k:"food"}};
const library={b:{in:true,d:"E-library",k:"library"}};
const admin={b:{in:true,d:"E14",k:"admin"}};
const lab={b:{in:true,d:"E-lab",k:"lab"}};
let distance=0,target=B,xp=0,messages=[];
const K={buildings:[B,other,library,admin,lab],player:{pos:{x:0,z:0}},buildingsNear:()=>[target],distToBuilding:()=>distance,rpg:{addXP(n){xp+=n;}},toast(m){messages.push(m);}};
const store={v:null,peace:null,getItem(k){return k==="kaist.quackist.peace.v1"?this.peace:this.v;},setItem(k,v){if(k==="kaist.quackist.peace.v1")this.peace=v;else this.v=v;}};
function addFollowers(game){
  for(let i=0;i<2;i++)game.followers.add({mode:"escort",hp:84,position:{distanceToSquared:()=>0}});
}
let loreAwards=0,loreReady=false;
K.lore={state:{got:{}},find(id){if(!loreReady||this.state.got[id])return false;this.state.got[id]=1;loreAwards++;return true;}};
const g=build(K,store);
g.beginSiege();assert.equal(g.siege,null,"requires two escorts");
assert.match(g.explorationClue(),/동료 두 마리/);
addFollowers(g);
assert.match(g.explorationClue(),/E-test/);
g.beginSiege();g.tickSiege(6);assert.equal(g.siege.quiz,true);
assert.equal(g.cancelSiege(),true);assert.equal(g.siege,null);assert.equal(g.cancelSiege(),false);assert.equal(xp,0);
g.beginSiege();g.tickSiege(5);assert.equal(g.siege.quiz,false);
g.tickSiege(1);assert.equal(g.siege.quiz,true);
g.beginSiege();assert.equal(xp,0,"wrong answer earns no XP");assert.match(messages.at(-1),/9시 꽥역학/);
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
target=library;loaded.beginSiege();loaded.tickSiege(6);
assert.equal(loaded.siege.quiz,true);
loaded.beginSiege();assert.equal(xp,80,"library wrong answer no reward");
loaded.siege.choice=1;loaded.beginSiege();assert.equal(xp,120);
assert.equal(loaded.researchProgress().degree,true);assert.match(loaded.explorationClue(),/E14/);
assert.deepEqual(build(K,store).researchProgress(),{supplies:1,degree:true});
target=admin;loaded.beginSiege();loaded.tickSiege(6);assert.equal(xp,160);
distance=9;loaded.beginSiege();assert.equal(xp,160,"peace requires close approach");
distance=0;loaded.followers.clear();loaded.beginSiege();assert.equal(xp,160,"peace requires flock");
addFollowers(loaded);loaded.beginSiege();assert.equal(xp,240);assert.equal(loaded.peaceComplete(),true);
assert.equal(loreAwards,0,"late lore load does not block ending");loreReady=true;loaded.unlockPeaceLore();loaded.unlockPeaceLore();assert.equal(loreAwards,1,"peace lore awarded once");
loaded.beginSiege();assert.equal(xp,240,"peace reward once");
const endingReload=build(K,store);assert.equal(endingReload.peaceComplete(),true);endingReload.unlockPeaceLore();assert.equal(loreAwards,1,"peace lore cannot repeat after reload");
addFollowers(endingReload);endingReload.beginSiege();assert.equal(xp,240);
target=lab;endingReload.beginSiege();endingReload.tickSiege(6);
assert.equal(endingReload.siege.quiz,true);
endingReload.beginSiege();assert.equal(xp,240);assert.match(messages.at(-1),/실패한 2회/);
endingReload.siege.choice=2;endingReload.beginSiege();assert.equal(xp,240);assert.match(messages.at(-1),/60%/);
endingReload.siege.choice=1;endingReload.beginSiege();assert.equal(xp,280);
assert.equal(build(K,store).captured.has("E-lab"),true);
endingReload.beginSiege();assert.equal(xp,280);
store.v='["bogus","E-test",3]';assert.equal(build(K,store).peaceComplete(),false);assert.deepEqual([...build(K,store).captured],["E-test"]);
console.log("PASS QUACKIST: prerequisites, timing, wrong/correct answer, range, duplicate prevention, reload, regular mission, invalid save");

 // PR #30: supplies are session-only; certified cafeterias refill without XP.
const rationStore={v:null,getItem(){return this.v;},setItem(k,v){this.v=v;}};
let rationXP=0;target=other;distance=0;
const supplyGame=build({...K,rpg:{addXP(n){rationXP+=n;}}},rationStore);
const bird=()=>({mode:"patrol",hp:84,trail:[],position:{distanceToSquared:()=>0}});
const squad=Array.from({length:7},bird);
assert.equal(supplyGame.rations,0);
assert.equal(supplyGame.refillRations(other),false);
for(let i=0;i<3;i++)assert.equal(supplyGame.recruitFollower(squad[i]),true);
assert.equal(supplyGame.recruitFollower(squad[0]),false);
assert.equal(supplyGame.recruitFollower(squad[3]),false);
supplyGame.beginSiege();supplyGame.tickSiege(6);
assert.equal(rationXP,40);assert.equal(supplyGame.rations,3);
assert.equal(supplyGame.recruitFollower(squad[3]),true);
assert.equal(supplyGame.recruitFollower(squad[4]),true);
assert.equal(supplyGame.rations,1);
assert.equal(supplyGame.recruitFollower(squad[5]),false);
assert.equal(supplyGame.rations,1);
distance=9;assert.equal(supplyGame.refillRations(other),false);
supplyGame.beginSiege();assert.equal(supplyGame.rations,1);
distance=0;supplyGame.beginSiege();assert.equal(supplyGame.rations,3);
supplyGame.beginSiege();assert.equal(rationXP,40);
const rationReload=build({...K,rpg:{addXP(n){rationXP+=n;}}},rationStore);
assert.equal(rationReload.rations,0);assert.equal(rationReload.captured.has("W-test"),true);
rationReload.beginSiege();assert.equal(rationReload.rations,3);assert.equal(rationXP,40);
console.log("PASS QUACKIST supplies");

// Possession uses horizontal distance and returns a distinct reason for blocked states.
{
 const a=src.indexOf("    function gooseDistanceSquared"),b=src.indexOf("    function possessionMessage",a);
 assert(a>=0&&b>a);
 const P={pos:{x:0,y:0,z:0}},bird={kind:"goose",hp:10,mode:"patrol",position:{x:12,y:100,z:0}};
 const K={player:P,combat:{},vehicles:{},net:{status:()=>({state:"offline"})}};
 const status=new Function("K","flock","possessed",src.slice(a,b)+";return possessionStatus;")(K,[bird],null);
 assert.equal(status().ready,true);assert.equal(status().distance,12);
 bird.position.x=12.01;assert.equal(status().reason,"far");assert.equal(status().bird,bird);
 bird.position.x=4;bird.mode="return";assert.equal(status().ready,true);
 bird.mode="rest";assert.equal(status().reason,"busy");bird.mode="patrol";
 K.net.status=()=>({state:"online"});assert.equal(status().reason,"online");K.net.status=()=>({state:"offline"});
 K.vehicles.active={};assert.equal(status().reason,"vehicle");K.vehicles.active=null;
 P.jumping=true;assert.equal(status().reason,"jumping");P.jumping=false;
 K.combat.down=true;assert.equal(status().reason,"recovering");K.combat.down=false;
 bird.kind="duck";assert.equal(status().ready,false);bird.kind="grey";assert.equal(status().ready,true);
}
