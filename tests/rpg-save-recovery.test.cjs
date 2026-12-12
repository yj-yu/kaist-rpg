/* Regression: recover malformed local saves without discarding healthy quest ledgers. */
"use strict";
async function run(source, assert) {
  let n=0;
  const check=(v,m)=>{assert(v,m);n++;};
  const SAVE="kaist.rpg.v1";
  const B={b:{d:"E9",in:true,k:"library"},i:0};
  async function boot(raw, blocked=false, buildings=[B]) {
    let written=null; const hooks=[], events=[], writes=[], eventWrites=[];
    const K={buildings,onBuilt(fn){hooks.push(fn);},emit(type,v){events.push([type,v]);eventWrites.push({type,v,save:written});}};
    const storage={getItem(){if(blocked)throw Error("blocked");return raw;},setItem(key,val){if(blocked)throw Error("blocked");if(key===SAVE){written=JSON.parse(val);writes.push(written);}}};
    const facts={facts:[{t:"first"}],kind:{library:[{t:"library"}],other:[{t:"other"}]}};
    new Function("window","I18N","localStorage","fetch",source)({KRPG:K},{L:a=>a,data:a=>a},storage,()=>Promise.resolve({json:()=>Promise.resolve(facts)}));
    for(const hook of hooks)hook();
    for(let i=0;i<6;i++)await Promise.resolve();
    return {R:K.rpg,events,writes,eventWrites,written:()=>written};
  }
  let a=await boot('{"xp":100,"seen":null,"done":{"campus-arcade:v1":{"day":2},"first":1},"facts":null,"future":{"keep":true}}');
  check(a.R.level()===2,"valid XP preserved");
  check(a.R.current().id==="lib","completed quest and valid ledger preserved");
  check(a.R.visit(B).first,"invalid seen/facts must not break building visit");
  check(a.R.state.done["campus-arcade:v1"].day===2,"nested reward ledger preserved");
  check(a.written().future.keep && a.written().done.first===1,"extension and quest persisted");
  const saved=a.written();
  a=await boot(JSON.stringify(saved));
  check(!a.R.visit(B).first && a.R.state.xp===saved.xp,"restored visit does not duplicate XP");
  a=await boot('{"xp":"100","seen":{"E9":1},"done":[],"facts":[0,null,"1",-1,2.5,2]}');
  check(a.R.state.xp===0 && a.R.level()===1,"non-numeric XP recovered");
  check(!Array.isArray(a.R.state.done) && a.R.current().id==="first","invalid done map recovered");
  check(!a.R.visit(B).first,"healthy seen data preserved");
  check(a.R.state.facts.join(",")==="0,2","invalid fact indices removed");
  for(const raw of [null,"null","[]","{broken",'"abc"','{"xp":-10}','{"xp":1e309}']) {
    a=await boot(raw);
    check(a.R.state.xp===0 && a.R.level()===1,"unusable XP or root recovered");
    check(a.R.visit(B).first,"fresh quest playable after bad save");
  }
  a=await boot(null,true);
  check(a.R.visit(B).first && a.R.level()>=1,"blocked storage still permits play");
  a=await boot('{"xp":123,"seen":{"E9":1},"done":{"first":1},"facts":[0]}');
  check(a.R.state.xp===123 && a.R.state.done.first===1 && a.R.state.facts[0]===0,"valid old save unchanged");
  const R=a.R;
  for(let lv=2;lv<=1000;lv++){
    check(R.levelOf(R.need(lv))===lv,"exact level threshold "+lv);
    check(R.levelOf(R.need(lv)-1)===lv-1,"below level threshold "+lv);
  }
  const huge=Number.MAX_SAFE_INTEGER, lv=R.levelOf(huge);
  check(R.need(lv)<=huge && R.need(lv+1)>huge,"huge finite XP uses correct level");
  a=await boot('{"xp":1e100}');
  check(a.R.state.xp===huge && a.R.level()===lv,"out-of-range finite XP bounded");
  check(R.levelOf(Infinity)===1 && R.levelOf(NaN)===1,"invalid level inputs never stall");
  // Every persisted snapshot must contain both the reward marker and its XP.
  a=await boot(null);
  check(a.R.visit(B).first,"first library visit");
  check(a.R.state.xp===100 && a.R.state.done.first===1 && a.R.state.done.lib===1,"normal discovery and quest reward totals");
  check(a.events.map(e=>e[0]).join(",")==="xp,visit,quest,xp,quest,xp,levelup","notification order unchanged");
  check(a.writes.length===4,"one write per reward plus the fact record");
  for(const snap of a.writes){
    const expected=(snap.seen.E9?20:0)+(snap.done.first?30:0)+(snap.done.lib?50:0);
    check(snap.xp===expected,"saved marker and XP must be consistent at every write");
    const restored=await boot(JSON.stringify(snap));
    const prev=restored.R.state.xp;
    restored.R.visit(B);
    check(restored.R.state.xp===100 && restored.R.state.done.first===1 && restored.R.state.done.lib===1,"resume any interrupted snapshot by revisiting");
    check(restored.R.state.xp>=prev,"no reward lost on resume");
    check(!restored.R.visit(B).first && restored.R.state.xp===100,"repeated visit does not duplicate awards");
  }
  for(const event of a.eventWrites.filter(e=>e.type==="quest")){
    const snap=event.save, q=event.v;
    check(snap.done[q.id]===1,"quest event follows persisted marker");
    check(snap.xp===(q.id==="first"?50:100),"quest event follows persisted XP");
  }
  a=await boot('{"xp":123,"seen":{"E9":1},"done":{"first":1,"campus-arcade:v1":{"day":2}},"facts":[0],"future":{"keep":true}}');
  check(!a.R.visit(B).first && a.R.state.xp===173,"legacy completed quest not awarded again; eligible unfinished quest recovered");
  check(a.written().done["campus-arcade:v1"].day===2 && a.written().future.keep,"extension ledgers preserved during recovery");
  check(!a.R.visit(B).first && a.R.state.xp===173,"legacy recovery idempotent");
  const w={b:{d:"W13",osm:1257679880,in:true,k:"lecture"},i:1},n29={b:{d:"N29",osm:1501660296,in:true,k:"lecture"},i:2};
  a=await boot('{"xp":120,"seen":{"osm1257679880":17,"osm1501660296":19,"N29":21},"done":{"first":1},"facts":[]}',false,[B,w,n29]);
  check(a.R.state.seen.W13===17&&a.R.state.seen.N29===21,"migrate official building keys");
  check(Object.keys(a.R.state.seen).length===2&&!a.R.state.seen.osm1257679880&&!a.R.state.seen.osm1501660296,"no duplicate visits");
  check(a.R.state.xp===120&&a.writes.length===1,"migration preserves XP");
  check(!a.R.visit(w).first&&!a.R.visit(n29).first&&a.R.state.xp===120,"no duplicate discovery XP");
  a=await boot(JSON.stringify(a.R.state),false,[B,w,n29]);check(a.writes.length===0&&a.R.state.seen.W13===17,"idempotent migration");
  return n;
}
if(typeof require==="function"){
  const fs=require("node:fs"),assert=require("node:assert/strict");
  run(fs.readFileSync(require("node:path").join(__dirname,"..","rpg.js"),"utf8"),assert).then(n=>console.log(n+" RPG save recovery checks passed"),e=>{console.error(e);process.exitCode=1;});
}
