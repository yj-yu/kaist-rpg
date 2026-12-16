const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const T=require("../three.min.js");

function load(file,window,document){
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",file),"utf8"),{window,document});
}

test("glass follows sky load, weather at rest and district borders on the first frame",async()=>{
  const window={THREE:T};
  const ctx={fillRect(){},translate(){},moveTo(){},lineTo(){},closePath(){},beginPath(){},stroke(){}};
  const document={createElement:()=>({getContext:()=>ctx})};
  load("district-daylight.js",window,document);
  load("campus-realism.js",window,document);
  const k={T:{...T,TextureLoader:class{async loadAsync(){return new T.Texture();}}},
    D:{districtStarts:[0]},tier:"high",scene:new T.Scene(),sun:{intensity:2},hAt:()=>0,
    liveEnvironment:{weather:{cloud_cover:36}},renderer:{shadowMap:{enabled:false},capabilities:{getMaxAnisotropy:()=>4}},
    buildings:[{b:{district:0},p:[[-710,800],[-700,800],[-700,810]],holes:[],box:[-710,800,-700,810],y0:0,top:10}],onFrame(){}};
  window.KaistCampusFacades(k).finish();
  window.KaistDistrictDaylight(k);
  const shader={uniforms:{},fragmentShader:"#include <opaque_fragment>"};
  k.glazeDistrictWall(shader);
  const u=shader.uniforms,camera=new T.PerspectiveCamera();
  camera.position.set(-706,2,802);
  k.refreshDistrictProbe(camera);
  assert.equal(u.districtAmount.value,0);
  assert(await k.districtSkyReady);
  const sky=k.scene.getObjectByName("district-day-sky");
  assert.equal(u.districtClouds,sky.material.uniforms.districtClouds);
  const version=u.campusReflection.value.version;
  k.refreshDistrictProbe(camera);
  assert.equal(u.districtAmount.value,1);
  assert.equal(u.districtOvercast.value,.36);
  k.sun.intensity=0;
  k.refreshDistrictProbe(camera);
  assert.equal(u.districtAmount.value,0);
  assert.equal(u.campusReflection.value.version,version);
  k.sun.intensity=2;
  camera.position.x=0;
  k.refreshDistrictProbe(camera);
  assert.equal(u.districtAmount.value,0);
});

test("district sky shelter respects range boundaries, height, neighbour tint and LOD",()=>{
  const window={};
  load("district-daylight.js",window);
  function shade({x=5,h=10,ground=0,tint="#ff0000",tier="high",reverse=false}={}){
    const b={district:0}, other={district:1,elevation:{wallTint:tint}};
    const ring=x=>[[x,-10],[x+3,-10],[x+3,10],[x,10]];
    const buildings=[{b,p:ring(-3),top:ground+10},
      {b:other,p:reverse?ring(x).reverse():ring(x),top:ground+h}];
    const pos=[-1,ground,0, 0,ground,0, 0,ground+6,0, 0,ground+12,0, 0,ground,0, 0,ground,0];
    const norm=Array(pos.length).fill(0);
    norm[13]=1;
    const col=pos.map(()=>1),far=[1,1,1];
    window.KaistBakeStreetLight({T,tier,buildings},[
      {b,pos,col,norm,start:3,end:15,ground},
      {b,pos:pos.slice(3,6),col:far,start:0,end:3,ground}
    ]);
    assert.deepEqual(col.slice(3,6),far);
    assert(col.slice(0,3).concat(col.slice(9)).every(v=>v===1));
    return col.slice(3,9);
  }
  const red=shade(),blue=shade({tint:"#0000ff"});
  assert(red[0]>blue[0] && red[2]<blue[2]);
  assert(red[0]>0 && red[0]<red[3] && red[3]<1);
  assert(shade({h:4})[0]>red[0]);
  assert.deepEqual(red,shade({ground:70,reverse:true}));
  for(const setting of [{x:40},{h:1},{tier:"low"},{tier:"mid"}])
    assert(shade(setting).every(v=>v===1));
});

test("apron strips inherit the final wall grade and share its sky shelter across a slope",()=>{
  const window={};
  load("district-daylight.js",window);
  const b={district:1},other={district:0},col=Array(12).fill(1),wall=[1,1,1];
  const buildings=[{b,p:[[-5,0],[0,0],[0,9],[-5,9]],top:48},
    {b:other,p:[[4,-8],[6,-8],[6,12],[4,12]],top:39}];
  window.KaistBakeStreetLight({T,tier:"high",buildings},[
    {b,pos:[0,30,0,0,28,0,0,31,0,0,30,0],col,start:3,end:9,apron:true},
    {b,pos:[0,30,0],col:wall,start:0,end:3,ground:30}
  ]);
  assert(wall.every(c=>c>0 && c<1));
  assert.deepEqual(col,[1,1,1,...wall,...wall,1,1,1]);
});

test("the panorama-backed lamp prefix remains explicit in both neighborhoods",()=>{
  const window={};
  load("district-lamps.js",window);
  const observed=window.KaistDistrictLamps.slice(0,window.KaistObservedDistrictLampCount);
  assert.equal(observed.length,29);
  assert.deepEqual([
    observed.filter(([x])=>x< -700).length,
    observed.filter(([x])=>x>=-700).length
  ],[13,16]);
  assert(observed.every(([,z,,height,kind])=>Number.isFinite(z)&&height>=4.1&&height<=7.5&&
    ["avenue","lane","utility","plaza"].includes(kind)));
  const lighting=fs.readFileSync(path.join(__dirname,"..","campus-night-lighting.js"),"utf8");
  assert.match(lighting,/surveyed:index<observedLampCount/);
});

test("close lamp details reuse the existing fixture batches and low tier stays lean",()=>{
  const pen={createRadialGradient:()=>({addColorStop(){}}),fillRect(){}};
  const document={createElement:()=>({width:0,height:0,getContext:()=>pen})};
  const window={};
  load("street-lamps.js",window,document);
  const kinds=["campus","avenue","lane","utility","plaza"];
  const sites=kinds.map((kind,i)=>({x:i*20,z:0,y:0,yaw:0,height:6,kind}));
  function build(tier){
    const scene=new T.Scene();
    window.KaistStreetLamps({T,tier,scene,hAt:()=>0,roadAt:()=>null},sites,[]);
    const fixtureGroup=scene.children[0];
    const meshes=[];
    fixtureGroup.traverse(o=>{if(o.isInstancedMesh)meshes.push(o);});
    return {scene,meshes,
      vertices:meshes.reduce((n,m)=>n+m.geometry.attributes.position.count,0),
      triangles:meshes.reduce((n,m)=>n+m.geometry.index.array.length/3,0)};
  }
  const low=build("low"),high=build("high");
  assert.equal(low.meshes.length,kinds.length);
  assert.equal(high.meshes.length,kinds.length);
  assert.equal(low.scene.children.length,3);
  assert.equal(high.scene.children.length,3);
  assert.deepEqual([low.vertices,low.triangles],[932,536]);
  assert.deepEqual([high.vertices,high.triangles],[1712,992]);
  assert.equal(new Set(high.meshes.map(m=>m.material)).size,1);
  assert.equal(new Set(low.meshes.map(m=>m.material)).size,1);
});

test("still signals ignore load time while live lamps advance in phase",()=>{
  const source=fs.readFileSync(path.join(__dirname,"..","traffic-lights.js"),"utf8");
  for(const still of [true,false]){
    let now=0,frame;
    const k={onBuilt:f=>f(),onFrame:f=>{frame=f;},scene:new T.Scene(),
      roadAt:(x,z)=>Math.abs(z)<3?{type:"residential"}:null,hAt:()=>0};
    const kit={rgb:s=>s,writer:()=>({pos:[],nor:[],col:[],at(){},box(){},cyl(){}})};
    vm.runInNewContext(source,{URLSearchParams,location:{search:still?"?still=1":""},
      setTimeout:f=>f(),performance:{now:()=>now},window:{THREE:T,KRPG:k,KaistBuildKit:kit,
        KaistRoadData:{crossings:[{x:0,z:0,crossing:"traffic_signals"}]}}});
    const signal=k.trafficLights,lamps=signal.group.getObjectByName("traffic-lights-lamps");
    const initial=lamps.instanceColor.array.slice();
    assert.equal(signal.phase(0).v,"vg");
    now=23500;frame?.(.3);
    assert.equal(signal.phase(0).v,still?"vg":"vy");
    assert.equal(initial.every((v,i)=>v===lamps.instanceColor.array[i]),still);
    now=30000;
    assert.equal(signal.phase(0).p,still?"pr":"pg");
  }
});
