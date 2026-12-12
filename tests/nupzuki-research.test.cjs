/* Run from repository root: node tests/nupzuki-research.test.cjs */
"use strict";
const fs=require("node:fs");
const test=source=>{
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++;};
 const store=new Map(),done={},awards=[];let selected="a",day=0;
 const make=()=>{
  const buildings=["E1","E2","N1"].map((d,i)=>({b:{d,in:true,n:d},c:[i*100,0]}));
  const actors=buildings.map((B,i)=>({data:[["a","b","c"][i],B.b.d,"연구자","Researcher"]}));
  const hooks={},frames=[],K={buildings,nupzuki:{actors,status:()=>({companion:selected})},clock:{get day(){return day;}},player:{pos:{x:0,z:0}},distToBuilding:(B,x,z)=>Math.hypot(B.c[0]-x,B.c[1]-z),rpg:{state:{done},addXP:x=>awards.push(x)},onBuilt:f=>f(),on:(e,f)=>hooks[e]=f,onFrame:f=>frames.push(f),emit(){}};
  const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  new Function("window","I18N","localStorage",source)({KRPG:K},{L:(_,en)=>en},localStorage);
  return {K,q:K.nupzukiResearch,go:i=>{K.player.pos.x=i*100;return hooks.visit({B:buildings[i]});},visit:i=>hooks.visit({B:buildings[i]})};
 };
 let a=make();selected=null;ok(!a.q.start(),"companion required");selected="a";ok(a.q.start(),"start");ok(!a.q.start(),"already active");ok(a.q.status().building.b.d==="E2","first target");ok(!a.visit(1),"distance guard");ok(!a.go(2),"wrong building");selected="b";ok(!a.go(1),"partner guard");selected="a";a.K.vehicles={active:true};ok(!a.go(1),"vehicle guard");a.K.vehicles.active=false;ok(a.go(1),"first sample");
 a=make();ok(a.q.status().step===1,"reload");ok(!a.q.answer(1),"premature report");ok(a.go(2),"second sample");ok(a.q.status().canReport,"report ready");ok(!a.q.answer(0),"wrong answer");a.K.player.pos.x=0;ok(!a.q.answer(1),"report distance");a.K.player.pos.x=200;ok(a.q.answer(1),"correct answer");ok(awards.join()==="75","reward");ok(!a.q.answer(1)&&!a.q.start(),"duplicate");
 a=make();ok(a.q.status().claimed,"saved reward");day=1;ok(a.q.start(),"new game day");ok(a.q.status().building.b.d==="N1","rotating route");ok(a.go(2)&&a.go(1),"day two route");ok(a.q.answer(0),"rotating answers");ok(awards.join()==="75,75","day two reward");day=0;ok(!a.q.start(),"clock rollback");
 store.set("kaist.nupzuki-research.v1","{");day=2;a=make();ok(a.q.start(),"corrupt progress recovery");return n;
};
console.log(test(fs.readFileSync("nupzuki-research.js","utf8"))+" research checks passed.");
