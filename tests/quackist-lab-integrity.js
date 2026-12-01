// node tests/quackist-lab-integrity.js
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"../campus-waterbirds.js"),"utf8");
const start=src.indexOf("    const followers=new Set()"),end=src.indexOf("    const L=(ko,en)",start);
assert(start>=0&&end>start);
const build=new Function("K","localStorage","lang",`
  let possessed=true;
  const L=(ko,en)=>lang==="en"?en:ko;
  ${src.slice(start,end)}
  return {followers,captured,beginSiege,tickSiege,quizFor,get siege(){return siege;}};
`);
const lab={b:{in:true,d:"W10",k:"lab"}},food={b:{in:true,d:"W2",k:"food"}};
let distance=0,target=lab,xp=0,notices=[];
const K={buildings:[lab,food],player:{pos:{x:0,z:0}},buildingsNear:()=>[target],distToBuilding:()=>distance,rpg:{addXP(n){xp+=n;}},toast(s){notices.push(s);}};
const saved=new Map();
const store={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)};
const add=g=>{for(let i=0;i<2;i++)g.followers.add({mode:"escort",hp:84,position:{distanceToSquared:()=>0}});};
const g=build(K,store,"ko");
g.beginSiege();assert.equal(g.siege,null);
add(g);g.beginSiege();g.tickSiege(5);assert.equal(g.siege.quiz,false);
g.tickSiege(1);assert.equal(g.siege.quiz,true);assert.match(notices.at(-1),/\[사실\]/);
assert.match(g.quizFor(lab).question[0],/\[창작\]/);
g.beginSiege();assert.equal(xp,0);assert.equal(g.captured.size,0);
g.siege.choice=1;g.beginSiege();assert.equal(xp,0);assert.equal(g.captured.size,0);
g.siege.choice=2;distance=11;g.beginSiege();assert.equal(xp,0);
g.tickSiege(.1);assert.equal(g.siege,null);
distance=0;g.beginSiege();g.tickSiege(6);g.siege.choice=2;g.beginSiege();
assert.equal(xp,40);assert.equal(g.captured.has("W10"),true);
g.beginSiege();assert.equal(xp,40);
const reload=build(K,store,"en");add(reload);
assert.equal(reload.captured.has("W10"),true);
reload.beginSiege();assert.equal(xp,40);
assert.match(reload.quizFor(lab).fact[1],/\[Fact\]/);
assert.match(reload.quizFor(lab).question[1],/\[Fiction\]/);
assert.equal(reload.quizFor(lab).choices.filter(c=>c.correct).length,1);
target=food;reload.beginSiege();reload.tickSiege(6);assert.equal(xp,80);
console.log("PASS QUACKIST lab integrity");
