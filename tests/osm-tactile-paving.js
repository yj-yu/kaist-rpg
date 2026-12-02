// Geometry regression for OSM-tagged tactile warning strips. No WebGL needed.
"use strict";
const fs = require("fs"), vm = require("vm"), assert = require("assert/strict");
const source = fs.readFileSync("campus-roads.js", "utf8");
const ctx = {window:{}};
vm.runInNewContext(fs.readFileSync("campus-surface-mesh.js","utf8"),ctx);
vm.runInNewContext(fs.readFileSync("campus-road-data.js","utf8"),ctx);
const take = (a,b) => {
  const i=source.indexOf(a), j=source.indexOf(b,i);
  assert(i>=0 && j>i, "expected source section");
  return source.slice(i,j);
};
const core=take("  const dot =","  function spatial(")+take("  function ccw(","  function intervals(")+
  take("    function band(","    function paint(")+take("    function tactileFootprint(","    for (const node of tactiles)");
const footprint=new Function("clip",core+"return tactileFootprint;")(ctx.window.KaistSurfaceMesh.clip);
const node={x:0,z:0}, feat={drive:false,bridge:false,crossing:false,type:"footway",lift:.15,layer:0,tag:{}};
const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
const host=(p,f=feat)=>({p,feat:f,left:[],ramps:[node],axis:[1,0],uv:p=>[p[1],p[0]]});
const a=host(rect(-1,0,0,.8)), b=host(rect(0,0,1,.8)), duplicate=host(rect(-.25,0,.25,.8)),
  decoy=host(rect(-1,.7,1,1.2),{...feat});
const road={p:rect(-.2,-.5,.2,.05),feat:{drive:true,layer:0,tag:{}}};
const area=p=>Math.abs(p.reduce((s,v,i)=>{const q=p[(i+1)%p.length];return s+v[0]*q[1]-q[0]*v[1]},0))/2;
const patches=footprint(node,[a,b,duplicate,decoy,road]);
assert(Math.abs(patches.reduce((s,q)=>s+area(q.poly),0)-.422)<1e-7,"split strip area minus roadway");
assert(patches.every(q=>q.poly.every(v=>v[1]>=-1e-7&&v[1]<=.2600001)),"stay within sidewalk");
assert.equal(footprint(node,[decoy]).length,0,"no false bounding-box host");
assert.equal(footprint(node,[host(rect(-1,0,1,.8),{...feat,bridge:true})]).length,0,"exclude bridge");
assert.equal(footprint(node,[host(rect(-1,0,1,.8),{...feat,type:"steps"})]).length,0,"exclude steps");
const mapped=ctx.window.KaistRoadData.kerbNodes.filter(n=>n.tactile==="yes"&&n.kerb!=="raised");
assert(mapped.length>0,"mapped tactile sites exist");
for(const n of mapped) assert(Number.isFinite(n.x)&&Number.isFinite(n.z),"mapped coordinates");
console.log("PASS tactile warning strip clipping, overlap, road exclusion and mapped sites:",mapped.length);
