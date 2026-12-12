// Regression: late online vehicle grants must not revive an invalid boarding intent.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const source = fs.readFileSync(require("node:path").join(__dirname,"../vehicles.js"),"utf8");
function between(a,b) {
  const start=source.indexOf(a), end=source.indexOf(b,start+1);
  assert.ok(start>=0 && end>start,"production functions must be present");
  return source.slice(start,end);
}
const run = new Function("K", "P", "L", "special", "car", "other", "log",
  "let active=null, passenger=null, transition=null, nearby=car;"+
  "const nearest=()=>nearby; const beginEntry=v=>{log.entries.push(v);transition={vehicle:v};};"+
  between("    let claimedCar=null","    // The passenger keeps some forward momentum")+
  between("    function releasePlayer() {","    function setSharedCondition")+
  "return {interact, releasePlayer, nearby:v=>nearby=v, passenger:v=>passenger=v, "+
  "state:()=>({pendingClaim,claimedCar,transition})};");
let checks=0;
function eq(actual,expected,msg){assert.equal(actual,expected,msg);checks++;}
function setup(){
  const car={id:"car"}, other={id:"other"}, requests=[], released=[], entries=[], toasts=[];
  const K={on(){},combat:{down:false,recovering:false},waterbirds:{possessed:null},
    vehicles:{networkId:v=>v.id},
    net:{online:true,claimVehicle(key,cb){requests.push({key,cb});},releaseVehicle(key,v){released.push({key,v});}},
    toast:t=>toasts.push(t)};
  const log={entries};
  const player=run(K,{},(ko,en)=>en,{lift:false,boost:false},car,other,log);
  const reply=(granted)=>requests.shift().cb(granted);
  return {K,player,car,other,requests,released,entries,toasts,reply};
}
{
  const s=setup();
  eq(s.player.interact(),true,"boarding request handled");
  eq(s.requests.length,1,"one request");
  s.player.interact();eq(s.requests.length,1,"pending request blocks duplicates");
  s.reply(true);eq(s.entries.length,1,"normal grant boards");
  eq(s.player.state().claimedCar,s.car,"normal grant retains ownership");
  eq(s.released.length,0,"normal grant is not released");
  eq(s.player.state().pendingClaim,false,"normal reply clears pending");
}
{
  const s=setup();s.player.interact();
  s.K.combat.down=true;s.player.releasePlayer(); // combat.applyHealth(0)
  s.K.combat.down=false; // recovery may finish before a delayed server grant
  s.reply(true);
  eq(s.entries.length,0,"pre-death request cannot board after recovery");
  eq(s.released.length,1,"unused granted ownership released");
  eq(s.released[0].key,"car","correct ownership released");
  eq(s.player.state().pendingClaim,false,"cancelled grant settles");
  s.player.interact();eq(s.requests.length,1,"fresh interaction allowed");
  s.reply(true);eq(s.entries.length,1,"fresh grant boards normally");
}
{
  const s=setup();s.player.interact();s.player.releasePlayer();s.reply(false);
  eq(s.toasts.length,0,"cancelled denial does not report unrelated occupied car");
  eq(s.player.state().pendingClaim,false,"cancelled denial settles");
  eq(s.released.length,0,"no grant to release");
}
for(const condition of ["down","recovering","goose","passenger","distance"]){
  const s=setup();s.player.interact();
  if(condition==="down"||condition==="recovering")s.K.combat[condition]=true;
  if(condition==="goose")s.K.waterbirds.possessed={};
  if(condition==="passenger")s.player.passenger(s.other);
  if(condition==="distance")s.player.nearby(s.other);
  s.reply(true);
  eq(s.entries.length,0,condition+" prevents late boarding");
  eq(s.released.length,1,condition+" returns unused ownership");
  eq(s.player.state().pendingClaim,false,condition+" settles pending");
}
{
  const s=setup();s.player.interact();s.reply(false);
  eq(s.entries.length,0,"ordinary denial does not board");
  eq(s.toasts.length,1,"ordinary denial still informs player");
  eq(s.released.length,0,"ordinary denial does not release");
  eq(s.player.state().pendingClaim,false,"ordinary denial settles");
}
console.log(checks+" vehicle claim intent checks passed");
