// node tests/chat-room-sync.test.cjs
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
function run(chat, bridge, assert) {
  function setup(initial) {
    const handlers = {}, built = [], sockets = [];
    class El {
      constructor() { this.children = []; this.value = ""; this.classList = { toggle() {} }; }
      append(...children) { this.children.push(...children); }
      setAttribute() {} addEventListener() {}
    }
    const name = new El(); name.value = "처음이름";
    const document = { getElementById: id => id === "mp-name" ? name : null,
      createElement: () => new El(), createTextNode: t => t, body: new El() };
    const storage = { getItem: () => null, setItem() {} };
    class Params {
      constructor() { this.values = {}; }
      get(k) { return this.values[k] ?? null; }
      set(k,v) { this.values[k] = String(v); }
    }
    class Url {
      constructor() { this.protocol = "wss:"; this.pathname = "/ws"; this.searchParams = new Params(); }
    }
    class Socket {
      constructor(url) {
        this.readyState = 0; this.remote = { name: url.searchParams.get("name"), room: url.searchParams.get("room") };
        this.messages = []; sockets.push(this);
      }
      send(raw) {
        if (this.readyState !== 1) throw Error("socket not open");
        const m = JSON.parse(raw); this.messages.push(m);
        if (m.t === "hello") {
          if (typeof m.name === "string" && m.name) this.remote.name = m.name;
          if (typeof m.room === "string") this.remote.room = m.room;
        }
      }
      open() { this.readyState = 1; this.onopen(); }
      disconnect() { this.readyState = 3; this.onclose(); }
    }
    let state = initial || { state: "offline", name: "", room: "" };
    const K = {
      on: (e,f) => (handlers[e] ||= []).push(f),
      emit: (e,v) => (handlers[e] || []).forEach(f => f(v)),
      onBuilt: f => built.push(f), addButton: () => new El(), audio: {},
      net: { get online() { return state.state === "online"; }, status: () => state }
    };
    const win = { KRPG: K, KAIST_SERVER: "wss://example.test/ws" };
    const location = { hostname: "example.test", href: "https://example.test/", search: "" };
    const runScript = source => new Function("window","document","I18N","location","localStorage","navigator",
      "URLSearchParams","URL","WebSocket","addEventListener","setTimeout","clearTimeout","setInterval",source)(
      win,document,{ L:a=>a },location,storage,{webdriver:false},Params,Url,Socket,()=>{},()=>{},()=>{},()=>{});
    runScript(bridge); runScript(chat); built.forEach(f => f());
    const status = (stateName, room="", name="") => { state = { state: stateName, room, name }; K.emit("netStatus", state); };
    return { K, sockets, status };
  }
  const online = (room,name) => ({state:"online",room,name});
  let count = 0;
  const check = (actual, expected, label) => { assert.deepEqual(actual,expected,label); count++; };
  let s = setup();
  s.status("online","plaza","새닉네임"); s.sockets[0].open();
  check(s.sockets[0].remote,{room:"plaza",name:"새닉네임"},"room joins while chat connects");
  s = setup(online("plaza","이전이름"));
  s.status("connecting","plaza","새이름"); s.status("online","plaza","새이름"); s.sockets[0].open();
  check(s.sockets[0].remote,{room:"plaza",name:"새이름"},"rename while chat connects");
  s = setup(online("f-abcde","친구"));
  s.status("offline"); s.sockets[0].open();
  check(s.sockets[0].remote,{room:"",name:"친구"},"leave before chat opens");
  s = setup(online("plaza","학생"));
  s.sockets[0].open(); s.sockets[0].disconnect(); s.K.chat.connect();
  s.status("online","f-new","New Name"); s.sockets[1].open();
  check(s.sockets[1].remote,{room:"f-new",name:"New Name"},"room switch while chat reconnects");
  s.status("online","plaza","다시입장");
  check(s.sockets[1].remote,{room:"plaza",name:"다시입장"},"existing online updates still work");
  s.status("retrying","plaza","다시입장");
  check(s.sockets[1].remote.room,"","existing reconnect clears room");
  s = setup(); s.sockets[0].open();
  check(s.sockets[0].remote,{room:"",name:"처음이름"},"solo chat keeps nickname");
  return count;
}
const read = name => fs.readFileSync(path.join(__dirname,"..",name),"utf8");
console.log(run(read("campus-chat.js"),read("kaist-campus-link.js"),assert)+" chat room sync checks passed");
