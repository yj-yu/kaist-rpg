// node tests/multiplayer-invite.test.cjs
const fs = require("node:fs"), assert = require("node:assert/strict");
const source = fs.readFileSync(require("node:path").join(__dirname,"..","multiplayer-menu.js"),"utf8");
async function run(source, assert) {
  const setup = (realShare = false, defaultServer = "wss://example.test/ws") => {
    const nodes = new Map(), listeners = [], timers = [];
    class El {
      constructor() { this.children=[]; this.handlers={}; this.value=""; this.classList={toggle(){}}; }
      append(...els){this.children.push(...els);}
      after(){} setAttribute(){} insertBefore(el){if(el.className==="mp-quick")this.quick=el;if(el.className==="mp-code")this.code=el;} closest(){return new El();}
      addEventListener(k,fn){this.handlers[k]=fn;}
      focus(){this.focused=true;} select(){this.selected=true;} click(){return this.onclick?.();}
    }
    const $ = id => { if(!nodes.has(id)) nodes.set(id,new El()); return nodes.get(id); };
    let status={state:"offline",room:"",count:0}, copies=[], invalid=false, rejectJoin=false;
    const clipboard=[];
    const navigator={clipboard:{writeText:url=>new Promise((resolve,reject)=>clipboard.push({url,resolve,reject}))}};
    const emit=(state,room="",endpoint="wss://example.test/ws",reason="",name="")=>{status={state,room,endpoint,count:1,reason,name};for(const fn of listeners)fn(status);};
    const K={on:(event,fn)=>listeners.push(fn),play:{newRoom:()=>"f-abcde",roomLabel:r=>r},
      net:{status:()=>status,cleanName:n=>n||"학생",join:({room})=>{emit("offline");if(rejectJoin){emit("error","","","invalid");return false;}emit("connecting",room);return true;},leave:()=>emit("offline")}};
    const doc={getElementById:$,createElement:()=>new El(),querySelector:()=>null};
    const win={KRPG:{onBuilt:fn=>fn(K)},SCHOOL:{id:"kaist"},KAIST_SERVER:defaultServer};
    $("room-form").requestSubmit=()=>{if(invalid){$("room-form").handlers.invalid?.({target:$("mp-room")});return;} $("room-form").onsubmit({preventDefault(){}});};
    const query=class {get(){return null;}has(){return false;}};
    new Function("window","document","I18N","location","localStorage","URLSearchParams","setTimeout","navigator","URL",source)(win,doc,{L:a=>a},{hostname:"example.github.io",search:"",href:"https://example.github.io/kaist-rpg/"},{getItem:()=>"",setItem(){}},query,fn=>timers.push(fn),navigator,URL);
    if(!realShare) $("mp-share").onclick=()=>copies.push(status.room);
    return {$,emit,copies,timers,clipboard,invalid:v=>{invalid=v;},rejectJoin:v=>{rejectJoin=v;},form:$("room-form")};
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
  // Clipboard completion is asynchronous, including permission prompts on mobile.
  const copy=s=>s.$("mp-share").onclick();
  const denied=c=>c.reject(new Error("Permission denied"));
  s=setup(true);s.emit("online","old");let pending=copy(s);s.$("mp-leave").click();s.clipboard[0].resolve();await pending;
  check(s.$("mp-status").textContent.includes("광장에"),"late copy success must not overwrite offline status");
  s=setup(true);s.emit("online","old");pending=copy(s);s.$("mp-leave").click();denied(s.clipboard[0]);await pending;
  check(s.$("mp-invite").hidden && !s.$("mp-invite").selected,"late denial must not expose an offline room invite");
  s=setup(true);s.emit("online","old");pending=copy(s);s.emit("retrying","old");s.emit("online","old");denied(s.clipboard[0]);await pending;
  check(s.$("mp-invite").hidden,"same room reconnect invalidates previous copy");
  s=setup(true);s.emit("online","old");pending=copy(s);s.$("mp-leave").click();s.emit("online","new");s.clipboard[0].resolve();await pending;
  check(s.$("mp-status").textContent.includes("new"),"old copy success must not overwrite new room status");
  s=setup(true);s.emit("online","old");pending=copy(s);const newer=copy(s);s.clipboard[1].resolve();await newer;denied(s.clipboard[0]);await pending;
  check(s.$("mp-invite").hidden && s.$("mp-status").textContent.includes("복사했습니다"),"earlier denial must not override later successful request");
  s=setup(true);s.emit("online","plaza");pending=copy(s);s.emit("online","plaza");s.clipboard[0].resolve();await pending;
  check(s.$("mp-status").textContent.includes("복사했습니다"),"peer updates must not invalidate a current copy");
  s=setup(true);s.emit("online","plaza");pending=copy(s);denied(s.clipboard[0]);await pending;
  check(!s.$("mp-invite").hidden && s.$("mp-invite").selected && s.$("mp-invite").value.includes("room=plaza"),"current denied copy still offers selectable room invite");
  // The form field is not the source of truth for a connection made elsewhere.
  s=setup(true);s.$("mp-server").value="wss://old.test/ws";s.emit("online","friends","wss://other.test/ws");pending=copy(s);
  let link=new URL(s.clipboard[0].url);
  check(link.searchParams.get("server")==="wss://other.test/ws","invite must use the connected endpoint, not a stale form value");
  check(link.searchParams.get("room")==="friends","invite uses the connected room");s.clipboard[0].resolve();await pending;
  s=setup(true);s.$("mp-server").value="wss://old.test/ws";s.emit("online","plaza");pending=copy(s);
  link=new URL(s.clipboard[0].url);
  check(!link.searchParams.has("server"),"default endpoint invite must not keep a stale override");s.clipboard[0].resolve();await pending;
  s=setup(true);s.emit("online","plaza","wss://other.test/ws");pending=copy(s);denied(s.clipboard[0]);await pending;
  link=new URL(s.$("mp-invite").value);
  check(link.searchParams.get("server")==="wss://other.test/ws","clipboard fallback also uses the connected endpoint");
  // Both details ancestors must be open before native validation or focus.
  s=setup(false,"");
  check(s.form.code.open && s.$("mp-network").open,"missing default server is visible on first open");
  s.form.code.open=false;s.$("mp-network").open=false;quick(s)[0].click();
  check(s.form.code.open && s.$("mp-network").open && s.$("mp-server").focused,"quick plaza join reveals and focuses missing server");
  s=setup();s.form.code.open=false;s.$("mp-network").open=false;s.form.handlers.invalid({target:s.$("mp-server")});
  check(s.form.code.open && s.$("mp-network").open,"invalid server expands both ancestors");
  s=setup();s.form.code.open=false;s.form.handlers.invalid({target:s.$("mp-room")});
  check(s.form.code.open,"invalid room expands its ancestor");
  s=setup();s.form.code.open=false;s.form.handlers.invalid({target:s.$("mp-name")});
  check(!s.form.code.open,"unrelated validation does not expand advanced settings");
  // Native URL validation accepts ws:// on HTTPS, but the network layer rejects it.
  s=setup();s.$("mp-server").value="ws://example.test/ws";s.rejectJoin(true);quick(s)[0].click();
  check(s.form.code.open && s.$("mp-network").open,"network-layer invalid endpoint reveals recovery controls");
  check(!s.$("mp-server").disabled && !s.$("mp-room").disabled,"rejected join restores editable fields");
  s=setup();quick(s)[0].click();s.emit("error","plaza","wss://example.test/ws","full");
  check(s.form.code.open && !s.form.code.hidden && !s.$("mp-room").disabled,"full plaza reveals editable room code");
  check(!s.$("mp-network").open,"full room need not expand server configuration");
  s=setup();quick(s)[0].click();s.emit("error","plaza","wss://example.test/ws","connection");
  check(s.form.code.open && s.$("mp-network").open,"failed connection reveals editable network settings");
  check(!s.$("mp-server").focused && !s.$("mp-room").focused,"async errors must not steal input focus");
  s=setup();quick(s)[0].click();s.emit("online","plaza");
  check(!s.form.code.open && s.form.code.hidden,"successful connection keeps the settings collapsed");
  // A direct join (e.g. a friend invitation) bypasses the menu form.
  s=setup();s.$("mp-room").value="old";s.$("mp-server").value="wss://old.test/ws";
  s.emit("connecting","friend-room","wss://friend.test/ws");
  s.emit("error","friend-room","wss://friend.test/ws","connection");
  check(s.$("mp-room").value==="friend-room","recovery displays the actual attempted room");
  check(s.$("mp-server").value==="wss://friend.test/ws","recovery displays the actual attempted server");
  check(s.form.code.open && s.$("mp-network").open,"direct join failure exposes the attempted settings");
  s.$("mp-room").value="edited";s.$("mp-server").value="wss://edited.test/ws";
  s.emit("error","friend-room","wss://friend.test/ws","connection");
  check(s.$("mp-room").value==="edited" && s.$("mp-server").value==="wss://edited.test/ws","error refresh preserves recovery edits");
  s=setup();s.$("mp-room").value="invalid draft";s.$("mp-server").value="ws://invalid.test/ws";
  s.emit("error","","","invalid");
  check(s.$("mp-room").value==="invalid draft" && s.$("mp-server").value==="ws://invalid.test/ws","invalid join preserves the draft for correction");
  // A join from friends or quick play can bypass the nickname form. The
  // field is disabled during connection and must reflect the accepted name.
  s=setup();s.$("mp-name").value="이전 이름";
  s.emit("connecting","friend-room","wss://friend.test/ws","","새 닉네임");
  check(s.$("mp-name").value==="새 닉네임" && s.$("mp-name").disabled,"direct join shows the actual pending nickname");
  s.emit("online","friend-room","wss://friend.test/ws","","새 닉네임");
  check(s.$("mp-name").value==="새 닉네임" && !s.$("mp-name").disabled,"connected nickname matches the name editor");
  s.$("mp-name").value="편집 중";
  s.emit("online","friend-room","wss://friend.test/ws","","새 닉네임");
  check(s.$("mp-name").value==="편집 중","online peer updates preserve an unfinished nickname edit");
  s.emit("error","","","invalid");
  check(s.$("mp-name").value==="편집 중","invalid join does not replace a draft nickname");
  return n;
}
run(source,assert).then(n=>console.log(n+" multiplayer invite checks passed")).catch(error=>{console.error(error);process.exitCode=1;});
