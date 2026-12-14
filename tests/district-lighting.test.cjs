const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const T=require("../three.min.js");

function load(file,window,document){
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",file),"utf8"),{window,document});
}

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
