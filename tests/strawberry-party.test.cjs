/* Strawberry Party regression checks without WebGL. */
"use strict";
const fs=require("node:fs");
const test=function(source){
 let checks=0;const ok=(x,m)=>{if(!x)throw Error(m);checks++;};
 const store=new Map(),done={},awards=[];
 function make(){
  const hooks={},frames=[],els={};const mock=tag=>({tag,open:false,append(){},setAttribute(){},addEventListener(e,f){this[e]=f},showModal(){this.open=true},close(){this.open=false}});
  const document={createElement:tag=>{const e=mock(tag);(els[tag]??=[]).push(e);return e;},body:{append(){}},querySelector:()=>els.dialog?.find(x=>x.open)||null};
  const buildings=["N11","E13","N3"].map((d,i)=>({b:{d,in:true},c:[i*100,0]}));
  const K={buildings,player:{pos:{x:0,z:0},blocked:()=>false},buildingAt:()=>null,waterAt:()=>null,walkHeightAt:()=>1,distToBuilding:(B,x,z)=>Math.hypot(x-B.c[0],z-B.c[1]),rpg:{state:{done},key:B=>B.b.d,addXP:n=>awards.push(n)},onBuilt:f=>f(),on:(e,f)=>hooks[e]=f,emit(){},onFrame:f=>frames.push(f)};
  const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
  new Function("window","I18N","document","localStorage",source)({KRPG:K},{L:(_,en)=>en},document,localStorage);
  return {K,party:K.strawberryParty,visit:i=>hooks.visit({B:buildings[i]}),frame:t=>frames.forEach(f=>f(t)),els};
 }
 let a=make();ok(!a.party.status().active,"inactive initially");ok(a.party.start(),"start");a.visit(1);ok(a.party.status().step===0,"wrong stop rejected");a.visit(0);ok(a.party.status().step===1,"first stop");
 a=make();ok(a.party.status().active&&a.party.status().step===1,"reload");a.K.player.pos.x=100;a.K.vehicles={active:true};a.visit(1);ok(a.party.status().step===1,"vehicle guard");a.K.vehicles.active=false;a.visit(1);a.K.player.pos.x=200;a.visit(2);ok(a.party.status().step===3,"third stop");
 ok(!a.party.advance(),"far picnic rejected");a.K.player.pos={x:80,z:85};ok(a.party.advance(),"picnic");ok(a.party.status().done&&awards.join()==="120","reward");ok(!a.party.advance(),"no duplicate");ok(a.party.openContest(),"contest open");
 const hit=a.els.button[0];hit.onclick();ok(a.els.p[1].textContent==="0/5","early tap rejected");for(let i=0;i<5;i++){a.frame(1.1);hit.onclick();}ok(a.party.status().champion&&awards.join()==="120,60","champion");
 a.els.dialog[0].close();a=make();a.K.player.pos={x:80,z:85};ok(a.party.openContest(),"replay");for(let i=0;i<5;i++){a.frame(1.1);a.els.button[0].onclick();}ok(awards.join()==="120,60","replay no reward");a.els.button[0].onclick();a.frame(15);ok(a.els.p[1].textContent==="Try again!","timeout");return checks;
};
console.log(test(fs.readFileSync("strawberry-party.js","utf8"))+" strawberry party checks passed.");
