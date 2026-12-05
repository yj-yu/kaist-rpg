/* Regression: actual HUD panel layout persistence and malformed-save recovery. */
"use strict";
function run(source,assert){
  let n=0;const check=(v,m)=>{assert(v,m);n++;};
  const start=source.indexOf('const KEY="kaist.panels.v1"'),end=source.indexOf("const P=new Map()",start);
  check(start>=0&&end>start,"actual panel persistence block");
  function boot(raw,blocked=false){
    const timers=new Map(),win={},doc={},writes=[];
    let phone=false,seq=0;
    const document={hidden:false,addEventListener:(k,f)=>doc[k]=f};
    const storage={getItem(){if(blocked)throw Error("blocked");return raw;},setItem(k,v){if(blocked)throw Error("blocked");writes.push([k,JSON.parse(v)]);}};
    const api=new Function("localStorage","matchMedia","setTimeout","clearTimeout","addEventListener","document",source.slice(start,end)+"\nreturn {st,save,data};")(
      storage,()=>({get matches(){return phone;}}),fn=>{timers.set(++seq,fn);return seq;},id=>timers.delete(id),(k,f)=>win[k]=f,document);
    return {...api,timers,writes,phone:v=>{phone=v;},fire:k=>win[k]?.(),visible:v=>{document.hidden=!v;doc.visibilitychange?.();},
      tick:()=>{for(const [id,fn] of [...timers]){timers.delete(id);fn();}},last:()=>writes.at(-1)?.[1]};
  }
  let a=boot(null);
  a.st("tracker").closed=true;a.save();
  check(a.writes.length===0&&a.timers.size===1,"normal edits remain debounced");
  a.fire("pagehide");
  check(a.writes.length===1&&a.last().desk.tracker.closed===true,"immediate navigation must persist the last HUD edit");
  check(a.writes[0][0]==="kaist.panels.v1","same storage key");
  check(a.timers.size===0,"pagehide cancels pending timer");
  a.tick();a.fire("pagehide");a.visible(false);
  check(a.writes.length===1,"no duplicate writes after exit");
  a=boot(JSON.stringify(a.last()));
  check(a.st("tracker").closed===true,"closed panel restored on reload");
  a.st("tracker").closed=false;a.save();a.st("tracker").min=true;a.save();
  check(a.timers.size===1,"rapid edits share one timer");
  a.visible(true);check(a.writes.length===0,"visible event does not flush");
  a.visible(false);check(a.last().desk.tracker.closed===false&&a.last().desk.tracker.min===true,"mobile background persists newest edits");
  a.fire("pagehide");check(a.writes.length===1&&a.timers.size===0,"background and pagehide do not duplicate");
  a.st("tracker").min=false;a.save();a.tick();
  check(a.writes.length===2&&a.last().desk.tracker.min===false,"normal timer works after foreground");
  a.phone(true);a.st("tracker").min=true;a.save();a.tick();
  check(a.last().phone.tracker.min===true&&a.last().desk.tracker.min===false,"device layouts remain independent");
  for(const bad of [true,42,"broken",[],null]){
    a=boot(JSON.stringify({desk:bad,phone:{tracker:{fx:.2,fy:.3,min:true}},future:7}));
    a.st("tracker").closed=true;a.save();a.fire("pagehide");
    check(a.last().desk.tracker.closed===true,"malformed device map repaired "+JSON.stringify(bad));
    check(a.last().phone.tracker.fx===.2&&a.last().phone.tracker.min&&a.last().future===7,"healthy device and extension retained");
  }
  for(const bad of [true,42,"broken",[],null]){
    a=boot(JSON.stringify({desk:{tracker:bad,other:{min:true}},phone:{}}));
    a.st("tracker").min=true;a.save();a.tick();
    check(a.last().desk.tracker.min===true&&a.last().desk.other.min===true,"malformed panel repaired without losing sibling");
  }
  a=boot('{"desk":{"tracker":{"fx":"invalid","fy":0.3,"closed":true,"extra":7},"other":{"fx":0,"fy":1}}}');
  const b=a.st("tracker");
  check(!Object.hasOwn(b,"fx")&&!Object.hasOwn(b,"fy")&&b.closed&&b.extra===7,"invalid coordinates fall back to default, other fields retained");
  check(a.st("other").fx===0&&a.st("other").fy===1,"valid position boundary retained");
  a=boot('{"desk":{},"phone":{}}');a.st("tracker").min=true;a.save();a.visible(false);
  check(a.last().desk.tracker.min===true,"second background flush works");
  a=boot(null,true);a.st("tracker").min=true;a.save();a.fire("pagehide");
  check(a.st("tracker").min===true&&a.timers.size===0,"blocked storage keeps current in-memory UI usable");
  a=boot("{broken");check(!a.st("tracker").closed,"invalid JSON defaults");
  a=boot("[]");check(!a.st("tracker").closed,"invalid root defaults");
  return n;
}
if(typeof require==="function"){
  const fs=require("node:fs"),assert=require("node:assert/strict"),path=require("node:path");
  console.log(run(fs.readFileSync(path.join(__dirname,"..","gwanak-panels.js"),"utf8"),assert)+" panel save recovery checks passed");
}
