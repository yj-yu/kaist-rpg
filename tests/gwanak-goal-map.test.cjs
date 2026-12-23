// Regression checks on the deployed adapter source. No browser required.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'../gwanak-ui-adapter.js'),'utf8');
{
 const start=src.indexOf(' const syncTracker='),end=src.indexOf(' // Legacy controls',start);
 assert(start>=0 && end>start);
 let notify,bottom=160;
 const frames=[],writes=[],mini={getBoundingClientRect:()=>({right:960,width:190,bottom})};
 class Observer{
  constructor(callback){notify=callback;}
  observe(el){assert.equal(el,mini);}
 }
 const bind=new Function('window','document','miniPanel','hud','innerWidth','ResizeObserver',
   'requestAnimationFrame','addEventListener',src.slice(start,end));
 bind({ResizeObserver:Observer},{documentElement:{style:{setProperty:(k,v)=>writes.push([k,v])}}},
   mini,{hidden:false},960,Observer,cb=>frames.push(cb),()=>{});
 assert.deepEqual(writes.pop(),['--gk-map-bottom','168px']);
 notify();bottom=290;notify();bottom=320;
 assert.equal(writes.length,0);
 assert.equal(frames.length,1);
 frames.shift()();
 assert.deepEqual(writes.pop(),['--gk-map-bottom','328px']);
 notify();assert.equal(frames.length,1);
}
const searchStart=src.indexOf(' function mapSearchText('),searchEnd=src.indexOf(' search.addEventListener("input",showMapResults);',searchStart);
function mapSearch(buildings,query){
 const rows=[];
 const results={replaceChildren:()=>{rows.length=0;},append:value=>rows.push(value)};
 const run=new Function('K','search','results','entrances','interiorsButton','I18N','button',src.slice(searchStart,searchEnd)+';showMapResults();');
 run({buildings:buildings.map(b=>({b}))},{value:query},results,new Map(),{getAttribute:()=>"false"},{lang:"ko"},label=>label);
 return rows;
}
const buildings=[{n:'본관',en:'Main Building',d:'E14'},{n:'식당',en:'Cafeteria',d:'N11'},{}];
for(const [q,count] of [['main',1],['본관',1],['e14',1],['none',0]])assert.equal(mapSearch(buildings,q).length,count);
const district=require('../content/districts/map.json').b;
const rows=mapSearch(district,'대전광역시 유성구 어은로57번길 5');
assert.equal(rows[0],'어은로57번길 5');
assert.ok(rows.every(Boolean) && rows.length<=12);
assert.ok(mapSearch(district,'농대로2번길3')[0].includes('청룡바베큐 / 농대로2번길 3'));
const similar=Array.from({length:22},(_,i)=>({address:'테스트길 '+(200+i)}));
assert.equal(mapSearch([...similar,{address:'테스트길 2'}],'테스트길 2')[0],'테스트길 2');
assert.ok(src.includes('if(!list.childElementCount)'));assert.ok(src.includes('if(hud.hidden)return;'));
console.log('PASS map Korean/English/code search, missing metadata, goal empty state and hidden HUD guard');


 // Exercise the actual map listeners, including input before the first animation frame.
 const mapStart=src.indexOf(' cv.addEventListener("pointerdown"'),mapEnd=searchStart;
 assert.ok(mapStart>=0&&mapEnd>mapStart);
 function mapHarness(open=true){
  const handlers={},windowHandlers={},frames=[],captures=[];
  const cv={addEventListener:(n,fn)=>handlers[n]=fn,setPointerCapture:id=>captures.push(id),getBoundingClientRect:()=>({left:0,top:0,width:200,height:200})},map={open};
  const make=new Function("cv","map","addEventListener","requestAnimationFrame",`
   let view=null,drag=null,draws=0;
   const initView=()=>{view={x:100,z:200,s:1};},drawMap=()=>{if(map.open){if(!view)initView();draws++;}};
   ${src.slice(src.indexOf(" let mapDrawQueued="),src.indexOf(" function initView()"))}
   ${src.slice(mapStart,mapEnd)}
   return {state:()=>({view,drag,draws})};
  `);
  const h=make(cv,map,(n,fn)=>windowHandlers[n]=fn,fn=>frames.push(fn));
  return {...h,map,frames,captures,resize:()=>windowHandlers.resize?.(),fire:(n,id=1,x=0,y=0,button=0,pointerType="mouse")=>handlers[n]?.({pointerType,pointerId:id,clientX:x,clientY:y,button,deltaY:-1,preventDefault(){}})};
 }
 {
  const h=mapHarness();h.fire("wheel");assert.ok(h.state().view.s>1);assert.equal(h.state().draws,0);
  assert.equal(h.frames.length,1);h.frames.shift()();assert.equal(h.state().draws,1);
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
 {
  const h=mapHarness();
  const touch=(event,id,x,y)=>h.fire(event,id,x,y,0,"touch");
  touch("pointerdown",1,80,100);touch("pointerdown",2,120,100);
  touch("pointerdown",3,150,100);
  assert.deepEqual(h.captures,[1,2]);
  touch("pointermove",2,160,100);
  assert.deepEqual(h.state().view,{x:90,z:200,s:2});
  // The original world point at the midpoint stays under the moved midpoint.
  assert.equal(h.state().view.x+(120-100)/h.state().view.s,100);
  touch("pointercancel",1,80,100);touch("pointermove",2,150,110);
  assert.deepEqual(h.state().view,{x:95,z:195,s:2});
  touch("lostpointercapture",1);touch("pointerup",2);assert.equal(h.state().drag,null);
  h.fire("wheel",1,140,150);
  const v=h.state().view;
  assert.ok(Math.abs(v.x+40/v.s-115)<1e-8 && Math.abs(v.z+50/v.s-220)<1e-8);
 }
 console.log("PASS map initial input, primary pointer ownership, lost capture and resize redraw");

// The real minimap tracker follows story changes, even while a manual pin masks them.
{
 const moduleWindow={};
 const source=fs.readFileSync(require('node:path').join(__dirname,'../campus-wayfinding.js'),'utf8');
 new Function('window',source)(moduleWindow);
 const a={b:{},c:[50,20]}, b={b:{},c:[100,300]};
 let active={building:a,location:'A'},onChange;
 const K={campusStories:{status:()=>({active})},on:(name,handler)=>{assert.equal(name,'campusStory');onChange=handler;},
  distToBuilding:()=>7,arcade:{game:()=>({building:b,point:[90,200],location:'Game'})}};
 const guide=moduleWindow.KaistWayfinding(K,new Map([[a.b,{x:12,z:23,nx:1,nz:0,openings:[{x:3}]}]]));
 assert.deepEqual(guide.current().point,[12,20]);
 assert.equal(guide.distance(guide.current(),{x:9,z:16}),5);
 const stop=guide.destination(null,[0,900],'Stop');guide.pin(stop);
 active={building:b,location:'B'};onChange();
 assert.equal(guide.current(),stop);
 const placements=[];
 const g=new Proxy({translate:(x,z)=>placements.push([x,z])},{get:(ctx,key)=>ctx[key]||(()=>{})});
 K.miniHooks[0](g,{x:0,z:0},.5,240);
 assert.deepEqual(placements.pop(),[0,110]);
 guide.clear();
 assert.equal(guide.current().label,'B');
 assert.equal(guide.distance(guide.current(),{x:80,z:290}),7);
 active.game='test';onChange();
 assert.deepEqual(guide.current().point,[90,200]);
 K.miniHooks[0](g,{x:86,z:200},.5,240);
 assert.deepEqual(placements.pop(),[2,0]);
 active=null;onChange();assert.equal(guide.current(),null);
 console.log('PASS door, footprint, active step, arcade, manual override, near and distant minimap markers');
}

// A long road crosses the viewport even though both its endpoints are outside it.
{
 const mapWindow={};
 class Shape {
  constructor(){this.points=[];}
  moveTo(x,z){this.points.push([x,z]);}
  lineTo(x,z){this.points.push([x,z]);}
  closePath(){}
 }
 const file=require('node:path').join(__dirname,'../campus-map-layer.js');
 new Function('window','Path2D',fs.readFileSync(file,'utf8'))(mapWindow,Shape);
 const render=mapWindow.KaistMapLayer({r:[
  {t:'cycleway',p:[[-600,0],[600,0]]}, {t:'steps',p:[[590,590],[610,610]]},
  {t:'primary',tu:1,p:[[0,0],[5,0]]}
 ]});
 const shapes=[],dashes=[];
 const ctx={save(){},restore(){},translate(){},scale(){},stroke:p=>shapes.push(p),setLineDash:a=>dashes.push(a)};
 render(ctx,{x:0,z:0,s:1},100,100);
 assert.equal(shapes.length,1);
 const crossing=shapes.pop();
 render(ctx,{x:20,z:0,s:1},100,100);
 assert.equal(shapes.pop(),crossing);
 render(ctx,{x:600,z:600,s:1},100,100);
 assert.equal(shapes.length,1);assert.notEqual(shapes[0],crossing);
 assert.deepEqual(dashes,[[1.2,1.1],[]]);
 console.log('PASS map path reuse, edge-crossing features, tunnel visibility and stair marking');
}
