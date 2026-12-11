/* Regression: persist the actual player position on page exit without overwriting transient states. */
"use strict";
function run(source, assert) {
  let n = 0;
  const check = (ok, msg) => { assert(ok, msg); n++; };
  const start = source.indexOf("    let walkT = 0, gaitAmount = 0, saveT = 0,");
  const end = source.indexOf("    const footBlocked =", start);
  const frameStart = source.indexOf("      if(pendingIndoorRestore && !canRestoreIndoor(pendingIndoorRestore))");
  const frameEnd = source.indexOf("\n    });", frameStart);
  check(start >= 0 && end > start && frameStart >= 0 && frameEnd > frameStart, "actual save hooks and frame tail exist");
  function boot(blocked = false) {
    const win = {}, doc = {}, writes = [];
    const P = {pos:{x:12.34,z:56.78},yaw:1.234};
    const K = {vehicles:{transition:null,active:null},combat:{down:false},waterbirds:{possessed:false}};
    const document = {hidden:false,addEventListener:(name,fn)=>doc[name]=fn};
    const localStorage = {setItem(key,value){if(blocked)throw Error("storage denied"); writes.push([key,JSON.parse(value)]);}};
    const api = new Function("P","K","document","localStorage","addEventListener",
      "let checkSpawn = true, pendingIndoorRestore = null, pendingCityRestore = null; const canRestoreIndoor = () => true;\n"+
      source.slice(start,end)+"\nreturn {frame(dt,entry=K.vehicles.transition){"+
      source.slice(frameStart,frameEnd)+"},spawn(v){checkSpawn=v;},indoor(v){pendingIndoorRestore=v;},city(v){pendingCityRestore=v;}};")(
      P,K,document,localStorage,(name,fn)=>win[name]=fn);
    return {...api,P,K,writes,exit:()=>win.pagehide?.(),hidden:v=>{document.hidden=v;doc.visibilitychange?.();},
      move:(x,z,yaw)=>{P.pos.x=x;P.pos.z=z;P.yaw=yaw;},last:()=>writes.at(-1)?.[1]};
  }
  let a=boot();
  a.exit();a.hidden(true);
  check(a.writes.length===0,"no overwrite before the first frame");
  a.spawn(false);a.frame(.25);a.move(23.46,67.89,2.345);a.frame(.25);
  check(a.writes.length===0,"normal movement still uses periodic save");
  a.exit();
  check(a.writes.length===1,"leaving before three seconds saves the latest position");
  check(a.writes[0][0]==="kaist.pos","existing storage key");
  check(a.last().x===23.5&&a.last().z===67.9&&a.last().yaw===2.35,"existing position schema and rounding");
  a.hidden(true);a.exit();
  check(a.writes.length===1,"pagehide plus visibilitychange do not duplicate the save");
  a.hidden(false);a.move(24,68,0);a.frame(.2);
  a.hidden(false);check(a.writes.length===1,"foreground event does not flush");
  a.hidden(true);check(a.writes.length===2&&a.last().x===24,"mobile background saves new movement");
  a.hidden(false);a.move(25,69,0);a.frame(3);
  check(a.writes.length===2,"existing strict three-second threshold");
  a.frame(.01);check(a.writes.length===3&&a.last().x===25,"normal periodic save still works");
  a.exit();check(a.writes.length===3,"no duplicate directly after periodic save");
  for(const mode of ["indoor","city","spawn","entry","down","goose"]){
    a=boot();a.spawn(false);a.frame(.25);
    if(mode==="indoor")a.indoor({});
    if(mode==="city")a.city({});
    if(mode==="spawn")a.spawn(true);
    if(mode==="entry")a.K.vehicles.transition={};
    if(mode==="down")a.K.combat.down=true;
    if(mode==="goose")a.K.waterbirds.possessed=true;
    a.hidden(true);a.exit();
    check(a.writes.length===0,"skip transient state on exit: "+mode);
    a.hidden(false);a.spawn(false);a.indoor(null);a.city(null);a.K.vehicles.transition=null;
    a.K.combat.down=false;a.K.waterbirds.possessed=false;
    a.move(30,70,1);a.frame(.25);a.exit();
    check(a.writes.length===1&&a.last().x===30,"save resumes after transient state: "+mode);
  }
  a=boot();a.spawn(false);a.indoor({});a.frame(4);a.hidden(true);
  check(a.writes.length===0,"pending indoor restore is not overwritten by periodic save or hide");
  a.indoor(null);a.hidden(false);a.move(45,80,0);a.frame(.01);a.exit();
  check(a.writes.length===1&&a.last().x===45,"restored indoor location can be saved");
  a=boot();a.spawn(false);a.K.vehicles.active={};a.frame(.1);a.exit();
  check(a.writes.length===1,"normal driving keeps existing position save policy");
  a=boot(true);a.spawn(false);a.frame(.1);a.exit();a.hidden(true);a.frame(3.1);
  check(a.writes.length===0,"blocked storage is harmless");
  return n;
}
const fs = require("node:fs"), assert = require("node:assert/strict");
console.log(run(fs.readFileSync(require("node:path").join(__dirname,"..","player.js"),"utf8"),assert)+" position save checks passed");
