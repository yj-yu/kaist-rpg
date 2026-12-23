// Run with node --test tests/district-alley-props.test.cjs.
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const THREE=require("../three.min.js");

function build(tier,walkHeightAt,expand=true){
  const hooks=[];
  const window={THREE,KRPG:{tier,onBuilt:fn=>hooks.push(fn)}};
  const context={window,THREE};
  vm.runInNewContext(fs.readFileSync(require.resolve("../campus-props-kit.js"),"utf8"),context);
  const captures=[];
  window.KaistProps.near=(K,geometry,items,opts)=>{
    if(expand&&geometry.index&&!opts.name.endsWith("lenses"))geometry=geometry.toNonIndexed();
    captures.push({geometry,items,opts});
  };
  if(expand==="reference"){
    const assemble=window.KaistProps.build;
    window.KaistProps.build=fn=>assemble(fn,false);
  }
  window.KaistProps.solid=()=>{};
  vm.runInNewContext(fs.readFileSync(require.resolve("../district-alley-props.js"),"utf8"),context);
  const poles=Array.from({length:8},(_,i)=>({x:i*5,z:0,yaw:0}));
  const K={tier,walkHeightAt,D:{r:[],bounds:[-100,-100,100,100]},districtStreetProps:{list:{poles}},
    hAt:()=>0,roadAt:()=>null,buildingAt:()=>null,waterAt:()=>null};
  hooks[0](K);
  return Object.fromEntries(captures.map(c=>[c.opts.name,c]));
}

test("high quality alley basins keep their rolled lip and reinforced foot in one batch",()=>{
  const low=build("low")["district-alley-pots"];
  const high=build("high")["district-alley-pots"];
  assert(low&&high);
  assert.equal(low.items.length,6);
  assert.equal(high.items.length,low.items.length);
  assert.equal(low.geometry.attributes.position.count,312);
  assert.equal(high.geometry.attributes.position.count,1740);
  assert(high.geometry.attributes.position.count>low.geometry.attributes.position.count);
  assert.equal(high.geometry.attributes.surfaceClass.count,high.geometry.attributes.position.count);
  const p=high.geometry.attributes.position;
  let rolled=0,inner=0,foot=0,stems=0,curvedLeaves=0;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),radius=Math.hypot(p.getX(i),p.getZ(i));
    if(y>.345&&y<.39&&radius>.25&&radius<.35)rolled++;
    if(y>.299&&y<.355&&radius>.27&&radius<.31)inner++;
    if(y>=-1e-8&&y<.047&&radius>.27&&radius<.275&&high.geometry.attributes.surfaceClass.getX(i)===2)foot++;
    if(y>.305&&y<.43&&radius<.25)stems++;
    if(y>.39&&y<.53&&radius<.33)curvedLeaves++;
  }
  // Test the material's default front-face culling, not just the
  // presence of vertices behind the lip. Look out from inside each pot.
  for(const {scale} of high.items){
    const mesh=new THREE.Mesh(high.geometry,new THREE.MeshBasicMaterial());
    mesh.scale.setScalar(scale);
    mesh.updateMatrixWorld();
    const r=.32*scale,z=0;
    for(const side of [-1,1]){
      const axis=new THREE.Vector3(side,0,0);
      // The two raised ribs must be part of the taper, not floating
      // sleeves over a second outer wall. Avoid vertices and lug axes.
      for(const height of [.081,.093,.18,.271,.281,.336]){
        const from=new THREE.Vector3(.42*side,height,.014).multiplyScalar(scale);
        const inward=axis.clone().negate();
        const hits=new THREE.Raycaster(from,inward,0,.16*scale).intersectObject(mesh);
        assert.equal(hits.length,1);
        assert(hits[0].face.normal.dot(axis)>.45);
      }
      const ray=new THREE.Raycaster(new THREE.Vector3(0,.327*scale,z),axis,r*.79,r);
      const hit=ray.intersectObject(mesh)[0];
      assert(hit && hit.distance<r-.018 && hit.distance>r*.87);
      assert(hit.face.normal.dot(axis)<-.8);
      assert(hit.normal.dot(axis)<-.8);
    }
  }
  assert(rolled>100,"rolled top lip vertices");
  assert(inner>50,"recessed inner wall vertices");
  assert(foot>50,"reinforced foot vertices");
  assert(stems>100,`soil-connected stem vertices: ${stems}`);
  assert(curvedLeaves>350,`curved leaf vertices: ${curvedLeaves}`);
});

test("high quality refuse bags retain gathered necks, tied loops and ground seams",()=>{
  const low=build("low")["district-alley-bags"];
  const high=build("high")["district-alley-bags"];
  assert(low&&high);
  assert.equal(low.items.length,3);
  assert.equal(high.items.length,low.items.length);
  assert.equal(low.geometry.attributes.position.count,504);
  assert.equal(high.geometry.attributes.position.count,3132);
  assert.equal(high.geometry.attributes.surfaceClass.count,high.geometry.attributes.position.count);
  const p=high.geometry.attributes.position;
  let seam=0,gather=0,loops=0;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),radius=Math.hypot(x,z);
    if(y>.007&&y<.03&&radius>.13&&radius<.17)seam++;
    if(y>.405&&y<.525&&radius<.1)gather++;
    if(y>.5&&y<.64&&Math.abs(x)<.13&&Math.abs(z)<.02)loops++;
  }
  assert(seam>50,"sealed contact seam vertices");
  assert(gather>40,"gathered neck vertices");
  assert(loops>40,"tied loop vertices");
});

test("high quality alley mirrors retain a rain hood, rear stays and capped bolts",()=>{
  const low=build("low")["district-alley-mirrors"];
  const high=build("high")["district-alley-mirrors"];
  const lens=build("high")["district-alley-mirror-lenses"];
  assert(low&&high&&lens);
  assert.equal(low.geometry.attributes.position.count/3,146);
  assert.equal(high.geometry.attributes.position.count/3,816);
  assert.equal(lens.geometry.index.count/3,234);
  assert.equal(high.geometry.attributes.surfaceClass.count,high.geometry.attributes.position.count);
  const p=high.geometry.attributes.position,c=high.geometry.attributes.color;
  const colors={hood:new THREE.Color("#e97c28"),stay:new THREE.Color("#c76422"),bolt:new THREE.Color("#727674")};
  const count=target=>{
    let n=0;
    for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-target.r)<1e-6&&
      Math.abs(c.getY(i)-target.g)<1e-6&&Math.abs(c.getZ(i)-target.b)<1e-6)n++;
    return n;
  };
  assert.equal(count(colors.hood),480);
  assert.equal(count(colors.stay),60);
  assert.equal(count(colors.bolt),144);
  let upperLip=0,rearStay=0;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(y>2.76&&z>.3)upperLip++;
    if(Math.abs(x)>.1&&y>2.4&&y<2.68&&z>0&&z<.31)rearStay++;
  }
  assert(upperLip>180,"upper rain hood vertices");
  assert(rearStay>80,"rear stay and bolt vertices");
});

test("alley bundles follow paved slopes in world space without shifting their anchors",()=>{
  const grade=(x,z)=>.032+.04*x-.065*z;
  for(const tier of ["low","high"]){
    const ground=build(tier),paved=build(tier,grade);
    for(const [name,feet] of [
      ["district-alley-bags",[[0,0],[.42,.1],[.15,.4]]],
      ["district-alley-pots",[[0,0],[.2,0],[0,.2]]]
    ]){
      paved[name].items.forEach((item,index)=>{
        // A tilted row shortens its horizontal projection slightly.
        const anchor=ground[name].items[index];
        assert(Math.hypot(item.x-anchor.x,item.z-anchor.z)<.004);
        for(const k of ["yaw","scale","color"])
          assert.equal(item[k],ground[name].items[index][k]);
        const rotation=new THREE.Euler(item.tilt,item.yaw,item.roll,"YXZ");
        for(const [u,v] of feet){
          const p=new THREE.Vector3(u,0,v).multiplyScalar(item.scale||1).applyEuler(rotation);
          assert(Math.abs(item.y+p.y-grade(item.x+p.x,item.z+p.z))<1e-7);
        }
      });
    }
  }
});

test("indexed alley batches preserve all triangle corners, normals and finishes",()=>{
  const packed=build("high",null,false),plain=build("high",null,"reference");
  for(const kind of ["bags","pots","mirrors"]){
    const name="district-alley-"+kind;
    const g=packed[name].geometry,ref=plain[name].geometry;
    assert(g.index.array instanceof Uint16Array);
    const expanded=g.toNonIndexed();
    for(const key of Object.keys(ref.attributes))
      assert.deepEqual(expanded.attributes[key].array,ref.attributes[key].array);
    const bytes=g=>Object.values(g.attributes).reduce((sum,a)=>sum+a.array.byteLength,0);
    const stored=bytes(g)+g.index.array.byteLength;
    assert(stored<bytes(ref)*.85);
    console.log(kind,bytes(ref),stored);
  }
});

test("the centre planter sits on a lower slab even when neither end does",()=>{
  const grade=(_,z)=>z< -1.99 && z> -2.72 ? .01 : .089;
  for(const tier of ["high","low"]){
    const pots=build(tier,grade)["district-alley-pots"];
    assert.equal(pots.items.length,6);
    assert.deepEqual(Array.from(pots.items.slice(0,3),i=>i.y),[.089,.01,.089]);
    for(const i of pots.items)assert.equal(i.y,grade(i.x,i.z));
  }
});

test("estimated rows clear a kerb under the rim without moving an already supported row",()=>{
  const step=(x,z)=>x>10.2 && x<11 ? .07 : 0;
  for(const tier of ["low","high"]){
    const {items}=build(tier,step)["district-alley-pots"];
    assert.equal(items.length,6);
    for(const [i,p] of items.entries()){
      assert.equal(p.y,0);
      assert(Math.abs(p.tilt)<1e-9 && Math.abs(p.roll)<1e-9);
      if(i<3)assert(p.x+.256*p.scale<10.2 && p.x>=9.54);
      else assert.equal(p.x,30);
    }
  }
});

test("a planar bank permits a steeper foot without treating a step as a bank",()=>{
  const grade=(x,z)=>.32*x-.26*z;
  const pots=build('high',grade)['district-alley-pots'].items;
  for(const item of pots){
    const rotation=new THREE.Euler(item.tilt,item.yaw,item.roll,'YXZ');
    for(const [u,v] of [[.23,0],[0,-.21]]){
      const p=new THREE.Vector3(u,0,v).applyEuler(rotation);
      assert(Math.abs(item.y+p.y-grade(item.x+p.x,item.z+p.z))<1e-7);
    }
  }
  const step=(x,z)=>Math.sin(x*12)>.1?.15:0;
  for(const item of build('high',step)['district-alley-pots'].items){
    const n=new THREE.Vector3(0,1,0).applyEuler(new THREE.Euler(item.tilt,item.yaw,item.roll,'YXZ'));
    assert(Math.hypot(n.x,n.z)/n.y<=.200001);
  }
});
