// Regression checks on the deployed adapter source. No browser required.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'../gwanak-ui-adapter.js'),'utf8');
const matchesSearch=new Function("return "+src.match(/const matchesSearch=(.+);/)[1])();
const buildings=[{n:'본관',en:'Main Building',d:'E14'},{n:'식당',en:'Cafeteria',d:'N11'},{}];
for(const [q,count] of [['main',1],['본관',1],['e14',1],['none',0]])assert.equal(buildings.filter(b=>matchesSearch(b,q)).length,count);
assert.ok(src.includes('if(!list.childElementCount)'));assert.ok(src.includes('if(hud.hidden)return;'));
console.log('PASS map Korean/English/code search, missing metadata, goal empty state and hidden HUD guard');


 // Exercise the actual map listeners, including input before the first animation frame.
 const mapStart=src.indexOf(' cv.addEventListener("pointerdown"'),mapEnd=src.indexOf(" const matchesSearch=",mapStart);
 assert.ok(mapStart>=0&&mapEnd>mapStart);
 function mapHarness(open=true){
  const handlers={},windowHandlers={},frames=[],captures=[];
  const cv={addEventListener:(n,fn)=>handlers[n]=fn,setPointerCapture:id=>captures.push(id),getBoundingClientRect:()=>({})},map={open};
  const make=new Function("cv","map","addEventListener","requestAnimationFrame",`
   let view=null,drag=null,draws=0;
   const initView=()=>{view={x:100,z:200,s:1};},drawMap=()=>{if(map.open){if(!view)initView();draws++;}};
   ${src.slice(mapStart,mapEnd)}
   return {state:()=>({view,drag,draws})};
  `);
  const h=make(cv,map,(n,fn)=>windowHandlers[n]=fn,fn=>frames.push(fn));
  return {...h,map,frames,captures,resize:()=>windowHandlers.resize?.(),fire:(n,id=1,x=0,y=0,button=0)=>handlers[n]?.({pointerId:id,clientX:x,clientY:y,button,deltaY:-1,preventDefault(){}})};
 }
 {
  const h=mapHarness();h.fire("wheel");assert.ok(h.state().view.s>1);assert.equal(h.state().draws,1);
 }
 {
  const h=mapHarness();h.fire("pointerdown",1,20,30);assert.equal(h.state().drag.id,1);
  h.fire("pointerdown",2,40,40);assert.equal(h.state().drag.id,1);assert.deepEqual(h.captures,[1]);
  h.fire("pointercancel",2);assert.equal(h.state().drag.id,1);
  h.fire("pointermove",1,30,50);assert.deepEqual(h.state().view,{x:90,z:180,s:1});
  h.fire("pointerup",2);assert.equal(h.state().drag.id,1);
  h.fire("lostpointercapture",1);assert.equal(h.state().drag,null);
  h.fire("pointerdown",3);h.fire("pointerup",3);assert.equal(h.state().drag,null);
  h.fire("pointerdown",4,0,0,2);assert.equal(h.state().drag,null);
 }
 {
  const h=mapHarness();h.fire("pointerdown",1);h.fire("pointermove",1,5,8);h.fire("wheel");
  const before={...h.state().view},draws=h.state().draws;h.resize();assert.equal(h.state().drag,null);
  assert.equal(h.frames.length,1);h.frames.shift()();assert.deepEqual(h.state().view,before);assert.equal(h.state().draws,draws+1);
  h.map.open=false;h.resize();h.fire("wheel");h.fire("pointerdown",2);assert.equal(h.frames.length,0);assert.equal(h.state().draws,draws+1);assert.equal(h.state().drag,null);
 }
 console.log("PASS map initial input, primary pointer ownership, lost capture and resize redraw");
