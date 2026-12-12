const fs=require("node:fs"),path=require("node:path");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const root={};new Function("window",read("campus-arcade-rules.js"))(root);
function runStoryTests(src,data,campus,ui,html,rules){
 let count=0;const ok=(cond,msg)=>{if(!cond)throw Error(msg);count++;};
 const B=campus.b.filter(b=>b.in&&b.d).map(b=>({b,c:b.c}));
 const bySite=new Map();for(const b of B){if(!bySite.has(b.b.d))bySite.set(b.b.d,b);if(b.b.osm)bySite.set(b.b.d+"@"+b.b.osm,b);}
 const mem=new Map(),store={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};
 function boot(lang="ko",old=null){
  let xp=old?.xp||0;const handlers={},hooks=[];
  const K={buildings:B,player:{pos:{x:0,z:0}},distToBuilding:(b,x,z)=>Math.hypot(b.c[0]-x,b.c[1]-z),onBuilt:f=>hooks.push(f),on:(n,f)=>(handlers[n]??=[]).push(f),emit:(n,a)=>{for(const f of handlers[n]||[])f(a);},rpg:{state:{done:old?.done||{}},addXP(n){xp+=n;K.emit("xp",n);}},vehicles:{active:false},waterbirds:{gooseStatus:()=>({active:false})},arcade:{room:()=>({id:K.testRoom}),labLabel:l=>l.site+" "+(l.room||"hub")},combat:{},toast:()=>{}};
  K.on("xp",()=>K.campusStories.status()); // actual HUD reads status synchronously on XP
  new Function("window","I18N","localStorage","fetch","document",src)({KRPG:K,KaistArcadeRules:rules},{lang,L:(a,b)=>lang==="en"?b:a},store,()=>new Promise(()=>{}),{currentScript:null});
  hooks.forEach(f=>f());K.campusStories.load(data);return {K,Q:K.campusStories,move:b=>{K.player.pos={x:b.c[0],z:b.c[1]}},snapshot:()=>({xp,done:K.rpg.state.done}),get xp(){return xp;}};
 }
 let t=boot(),Q=t.Q;ok(Q.status().total===525,"quest count");ok(Q.status().completed===0,"initial state");ok(Q.list().length===525,"list");
 ok(data.quests.filter(q=>q.category==="clubroom").length===92,"club stories");for(const c of rules.clubs){const qs=data.quests.filter(q=>q.club===c.id);ok(qs.length===2&&qs.every(q=>q.steps[0].site===c.site&&q.steps[1].site===c.site&&rules.byId.get(q.steps[1].game)?.club===c.id),"club location and quests "+c.id);}
 ok(data.quests.filter(q=>q.category==="lab").length===261,"261 lab stories");for(const l of rules.labs){const qs=data.quests.filter(q=>q.lab===l.id);ok(qs.length===1&&qs[0].steps.every(s=>s.site===l.site)&&qs[0].steps[1].game===l.game.id&&bySite.has(l.site),"lab location and quest "+l.id);}
 const covered=new Set(data.quests.flatMap(q=>q.steps.map(s=>bySite.get(s.site))));ok(B.every(b=>covered.has(b)),"every numbered building");
 ok(!Q.start("farewell"),"locked quest");ok(Q.start("arrival"),"start");ok(!Q.start("history"),"single tracked quest");ok(!Q.answer("arrival",0,0,bySite.get("E11")),"wrong building");
 let a=Q.status().active;t.move(a.building);ok(Q.answer(a.id,a.step,0,a.building),"step 1");ok(Q.status().active.step===1,"progress");
 t=boot("en",t.snapshot());Q=t.Q;ok(Q.status().active.step===1,"reload progress");ok(Q.status().active.title===data.quests[0].title[1],"English localization");ok(Q.cancel(),"cancel");ok(!Q.status().active,"clear active");
 t=boot("ko",t.snapshot());Q=t.Q;
 // Upgrade a real v1 single-story save, then keep two independent checkpoints.
 const key="kaist.campus-stories.v1",branch=data.quests.find(q=>q.id==="rainbow-campus");
 mem.set(key,JSON.stringify({active:"rainbow-campus",step:1,decision:null}));
 t=boot("ko");Q=t.Q;a=Q.status().active;t.move(a.building);
 const alternate=Q.choices(a.id,1).indexOf(branch.steps[1].wrong[0]);
 ok(Q.answer(a.id,1,alternate,a.building),"alternate branch chosen");
 ok(Q.pause()&&!Q.pause()&&!Q.status().active,"pause once");
 ok(Q.start("arrival")&&Q.pause(),"bookmark second story");
 const serialized=JSON.parse(mem.get(key));serialized.paused.push({active:"missing",step:0},{active:"math",step:999},null);
 mem.set(key,JSON.stringify(serialized));
 t=boot("en");Q=t.Q;ok(Q.status().paused===2,"discard invalid bookmarks only");
 const archived=Q.list().find(q=>q.id===branch.id);
 ok(archived.pausedStep===2&&archived.building.b.d==="E9"&&archived.decision===branch.steps[1].altEnding[1],"resume destination and translated branch");
 ok(Q.start("arrival")&&!Q.start(branch.id),"one tracked story");ok(Q.cancel()&&Q.status().paused===1,"abandon one, keep the other");
 t=boot("ko");Q=t.Q;ok(Q.start(branch.id)&&Q.status().active.decision===branch.steps[1].altEnding[0],"resume saved alternate outcome");
 a=Q.status().active;t.move(a.building);ok(Q.answer(a.id,2,0,a.building),"finish resumed story");
 ok(t.xp===40+20*branch.steps.length&&!Q.start(branch.id)&&Q.status().paused===0,"one reward after resume");
 mem.delete(key);t=boot();Q=t.Q;
 const pending=new Set(data.quests.map(q=>q.id));let xp=0,steps=0;
 while(pending.size){
  const q=Q.list().find(q=>pending.has(q.id)&&q.unlocked);ok(!!q,"dependency graph");
  ok(Q.start(q.id),"start "+q.id);const raw=data.quests.find(x=>x.id===q.id);
  for(let i=0;i<raw.steps.length;i++){
   a=Q.status().active;ok(a.step===i&&a.building===bySite.get(raw.steps[i].site),"destination "+q.id);t.move(a.building);
   const stage=raw.steps[i];
   if(stage.game){
    const g=rules.byId.get(stage.game);ok(!!g&&g.site===stage.site,"game target");
    ok(!Q.answer(q.id,i,0,a.building),"cannot skip challenge");
    t.K.testRoom=g.room;
    t.K.emit("arcadeWin",{id:"not-a-game",site:g.site,room:g.room});ok(Q.status().active.step===i,"wrong game");
    t.K.emit("arcadeWin",{id:g.id,site:g.site,room:"wrong"});ok(Q.status().active.step===i,"wrong room");
    t.K.testRoom="outside";t.K.emit("arcadeWin",{id:g.id,site:g.site,room:g.room});ok(Q.status().active.step===i,"outside");
    t.K.testRoom=g.room;t.K.emit("arcadeWin",{id:g.id,site:g.site,room:g.room});ok(Q.status().active.step===i+1,"game win");steps++;continue;
   }
   const opts=Q.choices(q.id,i),correct=stage.correct?opts.indexOf(stage.correct[0]):0;
   ok(correct>=0,"correct choice");ok(!Q.answer(q.id,i,99,a.building),"invalid index");
   t.K.vehicles.active=true;ok(!Q.answer(q.id,i,correct,a.building),"vehicle guard");t.K.vehicles.active=false;
   t.K.player.pos={x:1e6,z:1e6};ok(!Q.answer(q.id,i,correct,a.building),"distance guard");t.move(a.building);
   if(stage.correct&&!stage.altEnding)ok(!Q.answer(q.id,i,1-correct,a.building),"wrong answer");
   const chosen=stage.altEnding?1-correct:correct;
   ok(Q.answer(q.id,i,chosen,a.building),"complete stage");steps++;
   if(stage.altEnding)ok(Q.status().active.decision===stage.altEnding[0],"alternate consequence");
  }
  xp+=q.xp;ok(t.xp===xp,"XP once");ok(!Q.start(q.id),"no replay XP");pending.delete(q.id);
 }
 ok(steps===1493,"stage count");ok(Q.status().completed===525&&!Q.status().active,"all complete");ok(Q.list().filter(q=>q.decision).length===22,"saved branching choices");t=boot("ko",t.snapshot());ok(t.Q.status().completed===525&&t.xp===xp,"save persistence");
 ok(html.indexOf('src="campus-stories.js"')>=0&&html.indexOf('src="campus-stories.js"')<html.indexOf('src="gwanak-ui-adapter.js"'),"script order");
 for(const marker of ['stories?.status()','stories.start(q.id)','focusDestination(a.building,a.building.c,a.location)','K.on("campusStory"','story.title'])ok(ui.includes(marker),"UI hook "+marker);
 return {checks:count,quests:525,steps,xp,covered:covered.size};
}

console.log("Campus story regression:",runStoryTests(read("campus-stories.js"),JSON.parse(read("content/campus-stories.json")),JSON.parse(read("campus.json")),read("gwanak-ui-adapter.js"),read("index.html"),root.KaistArcadeRules));
