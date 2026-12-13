const assert=require("node:assert/strict"), test=require("node:test");
global.window={};
const T=require("../three.min.js");
require("../daejeon-city-facades.js");
const facades=window.KaistCityFacades;

test("signed wall coordinates follow source floors across a sloping foundation; the roof stays plain",()=>{
  const geo=new T.BufferGeometry(), y=[3,13,13,3,13,5], positions=[];
  for(let face=0;face<3;face++)for(const h of y)positions.push(0,h,0);
  positions.push(0,13,0, 0,13,0, 0,13,0);
  geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  facades.attach(T,geo,[{first:0,top:13,building:{p:[[0,0],[8.4,0],[1,1]],h:8,fl:2,style:"shop"}}]);
  const a=geo.getAttribute("cityFacade");
  assert.equal(a.array.byteLength,6*21);
  assert.deepEqual(Array.from(a.array.slice(0,18)),[0,-16,2, 0,64,2, 64,64,2, 0,-16,2, 64,64,2, 64,0,2]);
  assert.equal(a.getZ(6),6,"secondary shop walls have display panes without a repeated entrance");
  assert.ok(a.array.slice(12*3).every(x=>x===0),"short edge and roof remain plain");
});

test("atlas, extra material and mipmaps are owned by the near renderer",()=>{
  const far=new T.MeshLambertMaterial(), near=facades.create(T,far);
  const shader={uniforms:{},vertexShader:T.ShaderLib.lambert.vertexShader,fragmentShader:T.ShaderLib.lambert.fragmentShader};
  near.material.onBeforeCompile(shader);
  const tex=shader.uniforms.cityWindowAtlas.value;
  assert.equal(tex.image.data.byteLength,65536);
  assert.equal(tex.generateMipmaps,true);
  const stride=32*32*4, pixels=tex.image.data;
  assert.notDeepEqual(pixels.slice(2*stride,3*stride),pixels.slice(3*stride,4*stride));
  const disposed=[];
  for(const [obj,label] of [[far,"far"],[tex,"atlas"],[near.material,"near"]])obj.addEventListener("dispose",()=>disposed.push(label));
  near.dispose();
  assert.deepEqual(disposed,["near","atlas"]);
});

test("road metadata uses only the ribbon interval and preserves the roof and bridge deck",()=>{
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(new Float32Array(12*3),3));
  facades.attach(T,geo,[],3,9);
  const a=geo.getAttribute("cityFacade");
  assert.deepEqual(Array.from({length:12},(_,i)=>a.getZ(i)),[0,0,0,-1,-1,-1,-1,-1,-1,0,0,0]);
  assert.equal(a.array.byteLength,12*6);
});

test("near pane mask separates glass and frames without changing the distant material",()=>{
  const far=new T.MeshLambertMaterial({vertexColors:true});
  const near=facades.create(T,far,{tier:"high",citySurfaces:{finish(){}}});
  const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
  near.material.onBeforeCompile(shader);
  const alpha=(x,y)=>shader.uniforms.cityWindowAtlas.value.image.data[(y*32+x)*4+3];
  assert.equal(alpha(5,9),0);
  assert.equal(alpha(4,9),255);
  assert.equal(alpha(13,10),255);
  assert.equal(near.material.isMeshStandardMaterial,true);
  assert.equal(far.isMeshLambertMaterial,true);
  near.dispose();far.dispose();
});
