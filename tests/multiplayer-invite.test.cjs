// node tests/multiplayer-invite.test.cjs
const fs = require("node:fs"), assert = require("node:assert/strict");
const source = fs.readFileSync(require("node:path").join(__dirname,"..","multiplayer-menu.js"),"utf8");
function run(source, assert) {
  const setup = () => {
    const nodes = new Map(), listeners = [], timers = [];
    class El {
      constructor() { this.children=[]; this.handlers={}; this.value=""; this.classList={toggle(){}}; }
      append(...els){this.children.push(...els);}
      after(){} setAttribute(){} insertBefore(el){if(el.className==="mp-quick")this.quick=el;} closest(){return new El();}
      addEventListener(k,fn){this.handlers[k]=fn;}
      focus(){} click(){this.onclick?.();}
    }
    const $ = id => { if(!nodes.has(id)) nodes.set(id,new El()); return nodes.get(id); };
    let status={state:"offline",room:"",count:0}, copies=[], invalid=false;
    const emit=(state,room="")=>{status={state,room,count:1};for(const fn of listeners)fn(status);};
    const K={on:(event,fn)=>listeners.push(fn),play:{newRoom:()=>"f-abcde",roomLabel:r=>r},
      net:{status:()=>status,cleanName:n=>n||"학생",join:({room})=>{emit("offline");emit("connecting",room);return true;},leave:()=>emit("offline")}};
    const doc={getElementById:$,createElement:()=>new El(),querySelector:()=>null};
    const win={KRPG:{onBuilt:fn=>fn(K)},SCHOOL:{id:"kaist"},KAIST_SERVER:"wss://example.test/ws"};
    $("room-form").requestSubmit=()=>{if(invalid){$("room-form").handlers.invalid?.();return;} $("room-form").onsubmit({preventDefault(){}});};
    const query=class {get(){return null;}has(){return false;}};
    new Function("window","document","I18N","location","localStorage","URLSearchParams","setTimeout",source)(win,doc,{L:a=>a},{hostname:"example.github.io",search:""},{getItem:()=>"",setItem(){}},query,fn=>timers.push(fn));
    $("mp-share").onclick=()=>copies.push(status.room);
    return {$,emit,copies,timers,invalid:v=>{invalid=v;},form:$("room-form")};
  };
  let n=0; const check=(condition,msg)=>{assert(condition,msg);n++;};
  const quick=s=>s.form.quick.children;
  const flush=s=>{for(const fn of s.timers.splice(0))fn();};
  let s=setup();quick(s)[1].click();s.emit("online","f-abcde");flush(s);
  check(s.copies.join()==="f-abcde","new room copies once");
  s.emit("online","f-abcde");flush(s);check(s.copies.length===1,"peer update does not copy again");
  s=setup();s.invalid(true);quick(s)[1].click();s.invalid(false);s.$("mp-room").value="other";s.form.requestSubmit();s.emit("online","other");flush(s);
  check(!s.copies.length,"invalid friend form must not copy a later room");
  s=setup();s.$("mp-server").value="";quick(s)[1].click();s.$("mp-server").value="wss://example.test/ws";s.$("mp-room").value="other";s.form.requestSubmit();s.emit("online","other");flush(s);
  check(!s.copies.length,"missing server must not leak share intent");
  s=setup();quick(s)[1].click();s.emit("online","f-abcde");s.$("mp-leave").click();s.emit("online","plaza");flush(s);
  check(!s.copies.includes("plaza"),"delayed copy must not target a later room");
  s=setup();quick(s)[1].click();s.$("mp-leave").click();s.emit("online","plaza");flush(s);
  check(!s.copies.length,"cancelled room must not copy");
  s=setup();quick(s)[1].click();s.emit("retrying","f-abcde");s.emit("online","f-abcde");flush(s);
  check(s.copies.join()==="f-abcde","retry same room copies once");
  s=setup();quick(s)[1].click();s.emit("error","f-abcde");s.emit("online","plaza");flush(s);
  check(!s.copies.length,"failed connection does not copy later room");
  // Model the browser's implicit form submission after the keydown handler.
  const enter=(s, flags={}, finish=false)=>{
    let prevented=false;
    const input=s.$("mp-name");
    input.handlers.keydown({key:"Enter",preventDefault(){prevented=true;},...flags});
    if(finish)input.handlers.compositionend();
    if(!prevented)s.form.requestSubmit();
    return prevented;
  };
  s=setup();s.$("mp-name").value="거위";
  check(enter(s,{isComposing:true}),"IME Enter must cancel implicit submission even without compositionstart");
  check(s.$("mp-status").textContent.includes("광장에"),"IME Enter must not join");
  s=setup();s.$("mp-name").handlers.compositionstart();
  check(enter(s,{},true),"compositionend before default submit must not join");
  check(s.$("mp-status").textContent.includes("광장에"),"composition confirmation stays offline");
  s=setup();check(enter(s,{keyCode:229}),"legacy IME Enter must not join");
  s=setup();s.$("mp-name").handlers.compositionstart();s.$("mp-name").handlers.blur();
  check(!enter(s),"blur releases stale composition guard");
  check(s.$("mp-status").textContent.includes("접속 중"),"normal Enter after blur joins");
  s=setup();s.$("mp-name").handlers.compositionstart();s.$("multiplayer").handlers.close();
  check(!enter(s),"dialog close releases stale composition guard");
  check(s.$("mp-status").textContent.includes("접속 중"),"normal Enter after reopen joins");
  return n;
}
console.log(run(source,assert)+" multiplayer invite checks passed");
