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
    I18N:{L:(ko,en)=>en}, document:{hidden:false,addEventListener(){}},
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
  return {K,sockets,statuses,navigator,advance,network,join,last:()=>sockets[sockets.length-1]};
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
console.log(checks+" network reconnect checks passed");
