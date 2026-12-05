// Regression: browser network loss must not consume the room's retry budget.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync(require("node:path").join(__dirname, "../net.js"), "utf8");

function setup() {
  const timers = new Map(), listeners = new Map(), sockets = [], statuses = [];
  let now = 0, serial = 0;
  const navigator = { onLine: true };
  const document = {hidden:false,addEventListener(name,fn){listeners.set(name,fn);}};
  const K = {
    onBuilt(fn) { fn(); }, onFrame() {},
    emit(name, value) { if (name === "netStatus") statuses.push(value); },
    player: { pos: {x:0,y:0,z:0}, yaw:0, speed:0, mesh:{} },
    vehicles: {fleet: []}, combat: {applyHealth() {}},
    setStudentJacket() { return null; }
  };
  class WS {
    static OPEN = 1; static CLOSING = 2;
    constructor(url) { this.url = new URL(url); this.readyState = 0; sockets.push(this); }
    send() {}
    close() { this.readyState = 3; }
    lose(code = 1006) { this.readyState = 3; this.onclose?.({code}); }
    welcome() {
      this.readyState = 1;
      this.onmessage?.({data: JSON.stringify({t:"welcome",id:"p1",token:"test-resume",players:[],hp:100,host:"p1"})});
    }
  }
  const context = {
    window:{KRPG:K}, navigator, URL, WebSocket:WS, location:{href:"https://example.test/",protocol:"https:"},
    I18N:{L:(ko,en)=>en}, document,
    addEventListener(name,fn){listeners.set(name,fn);},
    setTimeout(fn,ms){const id=++serial;timers.set(id,{fn,at:now+ms});return id;},
    clearTimeout(id){timers.delete(id);}
  };
  vm.runInNewContext(source,context);
  function advance(ms) {
    const end=now+ms;
    while(true){
      const pending=[...timers.entries()].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at);
      if(!pending.length)break;
      const [id,t]=pending[0];timers.delete(id);now=t.at;t.fn();
    }
    now=end;
  }
  const network = online => {navigator.onLine=online;listeners.get(online?"online":"offline")?.();};
  const join = (room="plaza")=>K.net.join({room,name:"한글",endpoint:"wss://example.test/ws"});
  const visible = value => {document.hidden=!value;listeners.get("visibilitychange")?.();};
  return {K,sockets,statuses,navigator,advance,network,join,visible,last:()=>sockets[sockets.length-1]};
}

let checks=0;
const eq=(actual,expected,msg)=>{assert.equal(actual,expected,msg);checks++;};
{
  const s=setup();s.join();s.last().welcome();s.network(false);s.last().lose();
  eq(s.K.net.status().state,"retrying","network loss waits for recovery");
  s.advance(120000);
  eq(s.sockets.length,1,"no repeated connections during long offline period");
  eq(s.K.net.status().state,"retrying","offline does not exhaust retries");
  s.network(true);
  eq(s.sockets.length,2,"network restoration reconnects immediately");
  eq(s.last().url.searchParams.get("resume"),"test-resume","same resume token");
  eq(s.last().url.searchParams.get("room"),"kaist-plaza","same room");
  eq(s.last().url.searchParams.get("name"),"한글","same nickname");
  s.network(true);eq(s.sockets.length,2,"duplicate online event cannot open another socket");
  s.last().welcome();s.advance(120000);eq(s.K.net.status().state,"online","no stale welcome or retry timer");
}
{
  const s=setup();s.join();s.last().lose();
  s.advance(300);s.network(false);s.advance(120000);
  eq(s.sockets.length,1,"scheduled retry also pauses when network drops");
  s.network(true);eq(s.sockets.length,2,"paused timer resumes on online");
}
{
  const s=setup();s.join();s.network(false);s.last().lose();s.K.net.leave();
  s.network(true);s.advance(120000);
  eq(s.sockets.length,1,"cancelled room does not reconnect");
  eq(s.K.net.status().state,"offline","cancel remains offline");
}
{
  const s=setup();s.join();s.last().welcome();s.last().lose();s.join("other");
  s.network(true);s.last().welcome();s.advance(120000);
  eq(s.sockets.length,2,"room switch cancels old retry");
  eq(s.last().url.searchParams.get("room"),"kaist-other","new room preserved");
  eq(s.last().url.searchParams.get("resume"),null,"old resume token not reused");
}
for(const code of [4003,4004]){
  const s=setup();s.join();s.network(false);s.last().lose(code);s.network(true);s.advance(120000);
  eq(s.K.net.status().state,"error","permanent close stays terminal");
  eq(s.sockets.length,1,"permanent close does not retry");
}
{
  const s=setup();s.join();s.last().lose();
  for(const delay of [700,1400,2800,5600,11200,12000]){
    s.advance(delay);s.last().lose();
  }
  eq(s.sockets.length,7,"six ordinary retry attempts");
  eq(s.K.net.status().state,"error","online failures retain retry limit");
  s.network(true);s.advance(120000);
  eq(s.sockets.length,7,"terminal online failure is not silently restarted");
}
{
  const s=setup();s.join();s.last().lose();s.advance(700);
  s.last().lose();s.network(true);
  eq(s.sockets.length,3,"network restoration bypasses pending backoff");
  s.last().welcome();s.advance(120000);
  eq(s.sockets.length,3,"pending retry cancelled after recovery");
}
// Mobile browser can resume with navigator.onLine=true but no online event.
{
  const s=setup();s.join();s.last().welcome();s.visible(false);
  s.network(false);s.last().lose();s.advance(120000);
  s.navigator.onLine=true;s.visible(true);
  eq(s.sockets.length,2,"foreground resumes an offline-paused retry without online event");
  eq(s.last().url.searchParams.get("resume"),"test-resume","foreground preserves resume token");
  eq(s.last().url.searchParams.get("room"),"kaist-plaza","foreground preserves room");
  eq(s.last().url.searchParams.get("name"),"한글","foreground preserves nickname");
  s.visible(false);s.visible(true);s.network(true);
  eq(s.sockets.length,2,"foreground and online do not duplicate sockets");
  s.last().welcome();s.advance(120000);
  eq(s.K.net.status().state,"online","foreground retry reaches online");
}
{
  const s=setup();s.join();s.last().lose();s.visible(false);
  s.navigator.onLine=false;s.advance(700);
  s.visible(true);eq(s.sockets.length,1,"foreground while offline does not connect");
  s.visible(false);s.navigator.onLine=true;s.visible(false);
  eq(s.sockets.length,1,"hidden visibility event does not connect");
  s.visible(true);eq(s.sockets.length,2,"foreground resumes timer that expired offline");
}
{
  const s=setup();s.join();s.last().lose();s.advance(300);
  s.visible(false);s.visible(true);
  eq(s.sockets.length,1,"ordinary server backoff not bypassed by foreground");
  s.advance(400);eq(s.sockets.length,2,"ordinary backoff still fires");
}
{
  const s=setup();s.join();s.network(false);s.last().lose();s.K.net.leave();
  s.navigator.onLine=true;s.visible(true);s.advance(120000);
  eq(s.sockets.length,1,"foreground does not reopen a cancelled room");
  eq(s.K.net.status().state,"offline","cancel stays offline on foreground");
}
{
  const s=setup();s.join();s.network(false);s.last().lose();s.navigator.onLine=true;
  s.join("other");s.visible(true);
  eq(s.sockets.length,2,"foreground does not revive the old room");
  eq(s.last().url.searchParams.get("room"),"kaist-other","new room stays selected");
  s.last().welcome();s.advance(120000);eq(s.sockets.length,2,"no old timer after switching rooms");
}
for(const code of [4003,4004]){
  const s=setup();s.join();s.network(false);s.last().lose(code);
  s.navigator.onLine=true;s.visible(true);
  eq(s.sockets.length,1,"foreground cannot retry permanent failure");
  eq(s.K.net.status().state,"error","permanent failure stays terminal");
}
// A half-open socket may never emit close during a network switch.
{
  const s=setup();s.join();s.last().welcome();
  const stale=s.last(), lateClose=stale.onclose, lateMessage=stale.onmessage;
  s.network(false);s.advance(120000);
  eq(s.sockets.length,1,"offline event does not waste connection attempts");
  s.network(true);
  eq(s.sockets.length,2,"recovery replaces the interrupted socket without waiting for close");
  eq(stale.readyState,3,"interrupted socket is closed");
  eq(s.last().url.searchParams.get("resume"),"test-resume","replacement preserves resume");
  eq(s.last().url.searchParams.get("name"),"한글","replacement preserves nickname");
  eq(s.last().url.searchParams.get("room"),"kaist-plaza","replacement preserves room");
  lateClose({code:1006});
  lateMessage({data:JSON.stringify({t:"welcome",id:"stale",token:"stale",players:[],hp:100})});
  eq(s.K.net.status().state,"retrying","late old socket events are ignored");
  s.last().welcome();eq(s.K.net.id,"p1","replacement welcome owns session");
  s.advance(120000);eq(s.sockets.length,2,"no stale timeout opens another socket");
}
{
  const s=setup();s.join();s.network(false);s.network(true);
  eq(s.sockets.length,2,"network switch replaces an interrupted pending connection");
  eq(s.last().url.searchParams.get("resume"),null,"no invented resume token");
  s.last().welcome();s.advance(9000);
  eq(s.K.net.status().state,"online","old welcome timer cannot interrupt replacement");
}
{
  const s=setup();s.join();s.last().welcome();s.visible(false);
  s.network(false);s.navigator.onLine=true;s.visible(true);
  eq(s.sockets.length,2,"foreground replaces interrupted socket without online event");
  eq(s.last().url.searchParams.get("resume"),"test-resume","foreground preserves resume");
}
{
  const s=setup();s.join();s.last().welcome();
  s.navigator.onLine=false;s.visible(true);
  eq(s.sockets.length,1,"foreground while offline waits");
  s.navigator.onLine=true;s.visible(true);
  eq(s.sockets.length,2,"foreground can observe missed offline event");
}
for(const code of [4003,4004]){
  const s=setup();s.join();s.last().welcome();s.network(false);s.last().lose(code);
  s.network(true);s.advance(120000);
  eq(s.sockets.length,1,"permanent online close is honored during offline interval");
  eq(s.K.net.status().state,"error","permanent online close remains terminal");
}
{
  const s=setup();s.join();s.last().welcome();s.network(true);s.visible(false);s.visible(true);
  s.advance(120000);eq(s.sockets.length,1,"healthy quiet room is not disconnected");
  eq(s.K.net.status().state,"online","healthy room stays online");
}
{
  const s=setup();s.join();s.last().welcome();s.network(false);s.K.net.leave();s.network(true);
  eq(s.sockets.length,1,"cancelled interrupted socket is not reopened");
  eq(s.K.net.status().state,"offline","cancel remains offline");
}
{
  const s=setup();s.join();s.last().welcome();s.network(false);s.navigator.onLine=true;
  s.join("other");s.network(true);s.visible(true);
  eq(s.sockets.length,2,"room switch clears old interrupted socket");
  eq(s.last().url.searchParams.get("room"),"kaist-other","new room stays selected");
}
{
  const s=setup();s.join();s.last().welcome();s.network(false);s.network(false);
  s.network(true);s.network(true);s.visible(true);
  eq(s.sockets.length,2,"duplicate events do not create duplicate sockets");
}
{
  const s=setup();s.join();s.last().welcome();s.network(false);
  s.last().readyState=2;s.network(true);
  eq(s.sockets.length,1,"closing socket can deliver terminal close");
  s.last().lose(4003);s.advance(120000);
  eq(s.K.net.status().state,"error","terminal close is not converted to retry");
}
// Vehicle claim acknowledgement deadline.
{
  const s=setup();s.join();s.last().welcome();
  const old=s.last(), late=old.onmessage, results=[];
  s.K.net.claimVehicle("car-1",ok=>results.push(ok));
  s.advance(8999);eq(results.length,0,"claim waits for normal acknowledgement");
  s.advance(1);eq(results.length,1,"unanswered claim releases interaction");
  eq(results[0],false,"no acknowledgement is not a grant");
  eq(s.K.net.status().state,"retrying","claim timeout starts recovery");
  eq(old.readyState,3,"ambiguous old socket is closed");
  s.advance(700);eq(s.sockets.length,2,"replacement connection starts");
  eq(s.last().url.searchParams.get("resume"),"test-resume","resume preserved");
  eq(s.last().url.searchParams.get("room"),"kaist-plaza","room preserved");
  s.last().welcome();s.K.net.claimVehicle("car-1",ok=>results.push(ok));
  late({data:JSON.stringify({t:"claim",vehicleId:"car-1",ok:true,owner:"p1"})});
  eq(results.length,1,"stale grant cannot satisfy new request");
  s.last().onmessage({data:JSON.stringify({t:"claim",vehicleId:"car-1",ok:true,owner:"p1"})});
  eq(results.length,2,"new grant delivered once");eq(results[1],true,"valid grant accepted");
  s.advance(20000);eq(s.sockets.length,2,"acknowledgement cancels deadline");
}
for(const ok of [true,false]){
  const s=setup();s.join();s.last().welcome();const results=[];
  s.K.net.claimVehicle("car-2",v=>results.push(v));s.advance(500);
  s.last().onmessage({data:JSON.stringify({t:"claim",vehicleId:"car-2",ok,owner:ok?"p1":"p2"})});
  s.advance(20000);eq(results.length,1,"normal response delivered once");
  eq(results[0],ok,"normal grant or denial preserved");
  eq(s.sockets.length,1,"normal response cancels deadline");
  eq(s.K.net.status().state,"online","normal response keeps connection");
}
for(const action of ["leave","switch","close"]){
  const s=setup();s.join();s.last().welcome();const results=[];
  s.K.net.claimVehicle("car-3",ok=>results.push(ok));s.advance(100);
  if(action==="leave")s.K.net.leave();
  if(action==="switch"){s.join("other");s.last().welcome();}
  if(action==="close"){s.last().lose();s.advance(700);s.last().welcome();}
  eq(results.length,1,"session change settles claim once");
  eq(results[0],false,"session change cancels claim");s.advance(20000);
  eq(s.sockets.length,action==="leave"?1:2,"old deadline cannot affect current session");
  eq(s.K.net.status().state,action==="leave"?"offline":"online","current state intact");
}
{
  const s=setup();s.join();s.last().welcome();const results=[];
  s.K.net.claimVehicle("car-4",ok=>results.push(ok));
  s.network(false);s.advance(120000);
  eq(results.length,1,"offline deadline releases interaction");
  eq(results[0],false,"offline timeout does not grant");
  eq(s.sockets.length,1,"offline deadline spends no attempts");
  s.network(true);eq(s.sockets.length,2,"network recovery resumes");
  s.last().welcome();s.advance(20000);eq(s.K.net.status().state,"online","recovery stays online");
}
{
  const s=setup();s.join();s.last().welcome();const results=[];
  s.last().readyState=2;s.K.net.claimVehicle("car-5",ok=>results.push(ok));
  eq(results.length,1,"unsent claim settles immediately");eq(results[0],false,"unsent claim denied");
  s.last().lose(4003);s.advance(20000);eq(s.sockets.length,1,"unsent deadline preserves terminal close");
}
console.log(checks+" network reconnect checks passed");
