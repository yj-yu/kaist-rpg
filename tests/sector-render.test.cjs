const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const T=require("../three.min.js");

test("the Yuseong entrance roof excludes only the crown peak over the lobby approach",()=>{
  const window={THREE:T};
  for(const file of ["realism-district-kit","realism-eoeun","campus-realism","content/ground/canopy"])
    vm.runInNewContext(fs.readFileSync(require.resolve("../"+file+".js"),"utf8"),{window});
  const k={scene:new T.Scene(),renderer:{shadowMap:{enabled:false}},tier:"high",hAt:()=>0,onFrame:()=>{}};
  const b=require("../content/districts/map.json").b.find(b=>b.osm===481320999);
  const sector=window.KaistCampusFacades(k);
  sector.add(b,b.p,0,[]);
  assert.equal(k.coveredEntries.length,1);
  const [inside]=k.coveredEntries;
  const blocked=window.KaistCanopy.filter(([x,z])=>inside(x,z));
  assert.equal(blocked.length,1);
  assert.deepEqual(Array.from(blocked[0]),[-424,864,4,6]);
  assert(!inside(-430,867));
  assert(!inside(-399,908));
});

test("off-campus roofs refresh the shared glass probe without a visible campus mesh",()=>{
  const window={THREE:T},document={createElement:()=>({getContext:()=>({})})};
  vm.runInNewContext(fs.readFileSync(require.resolve("../campus-realism.js"),"utf8"),{window,document});
  for(const district of [0,1]){
    const x=district?-1400:-300,z=970;
    const site={b:{district},box:[x-10,z-10,x+10,z+14],top:12,y0:0};
    const roof={pos:[x-8,12,z+6,x+8,12,z+6,x+8,12,z+14,x-8,12,z+14],
      idx:[0,1,2,0,2,3],col:Array(12).fill(.6),start:0,end:6};
    const k={buildings:[site],districtRoofRanges:[roof],scene:new T.Scene(),hAt:()=>0,
      renderer:{shadowMap:{enabled:false}},tier:"high",onFrame:()=>{}};
    window.KaistCampusFacades(k).finish();
    const shader={fragmentShader:"#include <opaque_fragment>",uniforms:{}};
    k.glazeDistrictWall(shader);
    const tex=shader.uniforms.campusReflection.value,camera=new T.PerspectiveCamera();
    camera.position.set(x,2,z);
    k.refreshDistrictProbe(camera);
    const alpha=i=>tex.image.data[4*(64*256+i)+3];
    assert(alpha(0)>0 && alpha(128)===0);
    const version=tex.version;
    camera.position.x+=3;
    k.refreshDistrictProbe(camera);
    assert.equal(tex.version,version);
    camera.position.x+=1;
    k.refreshDistrictProbe(camera);
    assert.equal(tex.version,version+1);
  }
});

test("district metal stays opaque even in the exact tint of neighbouring glass",()=>{
  const spec={style:"stone",front:"N",custom:true,glass:"#486371",detail(c){
    for(const [i,finish] of ["metal","glass","corrugated","paint","diffuser"].entries())
      c.face([[i,0,0],[i+1,0,0],[i+1,1,0],[i,1,0]],"#486371",finish);
  }};
  const window={THREE:T,KAIST_REALISM:{test:{"osm:1":spec}}};
  vm.runInNewContext(fs.readFileSync(require.resolve("../campus-realism.js"),"utf8"),
    {window,document:{createElement:()=>({getContext:()=>({})})}});
  for(const district of [0,1]){
    const sector=window.KaistCampusFacades({scene:new T.Scene(),renderer:{shadowMap:{enabled:false}},
      tier:"high",hAt:()=>0,onFrame:()=>{}});
    const p=[[0,0],[10,0],[10,8],[0,8]];
    sector.add({osm:1,p,c:[5,4],h:7,fl:2,district},p,0,[]);
    const mesh=sector.finish().find(m=>m.name.startsWith("campus-walls"));
    assert.deepEqual(Array.from(mesh.geometry.attributes.surfaceKind.array),[6,4,5,0,7].flatMap(k=>[k,k,k,k]));
    const shader={...T.ShaderLib.standard,uniforms:{}};
    mesh.material.onBeforeCompile(shader);
    assert.match(shader.fragmentShader,/finish > 6\.5\) metalnessFactor = 0/);
    assert.match(shader.fragmentShader,/kaistWallNight \* \.82/);
    assert.match(shader.fragmentShader,/finish > 5\.5\) metalnessFactor = \.22/);
    assert.match(shader.fragmentShader,/finish > 4\.5 && finish < 5\.5/);
  }
});

test("district stones use entrance-relative courses without changing horizontal pavement",()=>{
  const spec={style:"stone",custom:true,front:"N",anchor:[0,0],detail(c){
    c.face([[0,0,0],[2,0,0],[2,2,0],[0,2,0]],"#999999","stone");
    c.face([[0,0,0],[0,0,2],[2,0,2],[2,0,0]],"#999999","stone");
  }};
  const window={THREE:T,KAIST_REALISM:{test:{"osm:1":spec}}};
  vm.runInNewContext(fs.readFileSync(require.resolve("../campus-realism.js"),"utf8"),
    {window,document:{createElement:()=>({getContext:()=>({})})}});
  for(const district of [0,1]){
    const sector=window.KaistCampusFacades({scene:new T.Scene(),renderer:{shadowMap:{enabled:false}},
      tier:"high",hAt:()=>17.34,onFrame:()=>{}});
    const p=[[0,0],[10,0],[10,8],[0,8]];
    sector.add({osm:1,p,c:[5,4],h:7,fl:2,district},p,17.34,[]);
    const {uv,surfaceKind}=sector.finish().find(m=>m.name.startsWith("campus-walls")).geometry.attributes;
    assert.deepEqual(Array.from(surfaceKind.array),[2.125,2.125,2.125,2.125,2,2,2,2]);
    assert.deepEqual([0,1,2,3].map(i=>uv.getY(i)),[0,0,2,2]);
  }
});

test("street glass class only tints the surveyed upper facade in either winding",()=>{
  const spec={style:"stone",front:"N",custom:true,detail(c){
    c.face([[-5,0,0],[5,0,0],[5,7,0],[-5,7,0]],"#eee","paint");
    const add=(x,y,z,n=[0,-1])=>c.glazing(x,y,z,1,1,"#486371","single",n);
    add(0,5,.14);
    add(0,1.5,0); // Shop
    add(0,5,1);  // Setback
    add(0,5,0,[1,0]);
    add(5,5,0);   // Extends beyond the scan
  }};
  const window={THREE:T,KAIST_REALISM:{test:{"osm:1":spec}}};
  for(const file of ["campus-realism","district-buildings"])
    vm.runInNewContext(fs.readFileSync(require.resolve("../"+file+".js"),"utf8"),{window,document:{createElement:()=>({getContext:()=>({})})}});
  const sector=window.KaistCampusFacades({scene:new T.Scene(),renderer:{shadowMap:{enabled:false}},
    tier:"high",hAt:()=>0,onFrame:()=>{}});
  const p=[[0,0],[10,0],[10,8],[0,8]];
  for(const [ring,edge,glazing] of [[p,0,3],[p.slice().reverse(),2,3],[p,0,99]])
    sector.add({osm:1,p:ring,c:[5,4],h:7,fl:2,district:0,elevation:{edge,glazing}},p,0,[]);
  const mesh=sector.finish().find(m=>m.name.startsWith("campus-windows"));
  const read=i=>new T.Color().fromBufferAttribute(mesh.instanceColor,i).getHex();
  assert.equal(mesh.count,15);
  assert.equal(read(0),new T.Color("#486371").lerp(new T.Color("#9f908c"),.35).getHex());
  assert.equal(read(5),read(0));
  assert.notEqual(read(0),read(10));
  for(let i=1;i<5;i++)assert.equal(read(i),read(i+10));
  const camera=new T.PerspectiveCamera(60,1,.1,500);
  const g=mesh.geometry,view={domElement:{height:540}};
  const {mullionStart,revealStart,glassStart}=g.userData;
  assert.equal(mullionStart,24);
  for(const [distance,start] of [[4,0],[14,mullionStart],[40,revealStart],[160,glassStart],[4,0]]){
    camera.position.set(5,5,-distance);
    camera.lookAt(5,5,0);
    camera.updateMatrixWorld();
    mesh.onBeforeRender(view,null,camera);
    assert.deepEqual(g.drawRange,{start,count:g.index.count-start});
    mesh.onAfterRender();
    assert.deepEqual(g.drawRange,{start:0,count:Infinity});
  }
  const z=i=>g.attributes.position.getZ(g.index.getX(i));
  for(let i=0;i<24;i+=6){
    assert.equal(z(i+2),z(glassStart));
    assert.equal(z(revealStart+i+2),z(glassStart));
  }
});

test("shell draws trim invisible ends only and restore the full range for shadows",()=>{
  const window={THREE:T},document={createElement:()=>({getContext:()=>({})})};
  vm.runInNewContext(fs.readFileSync(require.resolve("../campus-realism.js"),"utf8"),{window,document});
  const sector=window.KaistCampusFacades({scene:new T.Scene(),renderer:{shadowMap:{enabled:true}},
    tier:"low",hAt:()=>0,onFrame:()=>{}});
  // Deliberately put the far right building second in the index buffer.
  for(const x of [10,110,60]){
    sector.add({c:[x,10],h:6,fl:1},[[x-3,7],[x+3,7],[x+3,13],[x-3,13]],0,[]);
  }
  const mesh=sector.finish().find(m=>m.name==="campus-walls-0,0");
  const g=mesh.geometry, count=g.index.count/3;
  assert(count>0 && mesh.castShadow);
  function check(x,width,start,visible){
    const camera=new T.OrthographicCamera(-width,width,15,-15,.1,100);
    camera.position.set(x,3,50);
    camera.updateMatrixWorld();
    mesh.onBeforeRender(null,null,camera);
    assert.deepEqual(g.drawRange,{start:count*start,count:count*visible});
    mesh.onAfterRender();
    assert.deepEqual(g.drawRange,{start:0,count:Infinity});
  }
  check(110,6,1,1);
  check(35,32,0,3);
  check(140,6,0,0);
  mesh.position.x=20;
  mesh.updateMatrixWorld();
  check(80,6,2,1);
});

test("window suffix clipping retains every visible pane and resets between cameras",()=>{
  const window={THREE:T},document={createElement:()=>({getContext:()=>({})})};
  vm.runInNewContext(fs.readFileSync(require.resolve("../campus-realism.js"),"utf8"),{window,document});
  const sector=window.KaistCampusFacades({scene:new T.Scene(),renderer:{shadowMap:{enabled:true}},
    tier:"low",hAt:()=>0,onFrame:()=>{}});
  for(const x of [10,110,60,150]){
    sector.add({c:[x,10],h:14,fl:4,hs:"levels"},[[x-6,4],[x+6,4],[x+6,16],[x-6,16]],0,[]);
  }
  const panes=sector.finish().find(m=>m.name==="campus-windows-0,0");
  const total=panes.count,g=panes.geometry;
  assert(total>32);
  const camera=new T.OrthographicCamera(-8,8,20,-20,.1,100);
  let cuts=0;
  for(const x of [10,60,150,110,83,220,10]){
    camera.position.set(x,6,50);
    camera.updateMatrixWorld();
    const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4()
      .multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    panes.onBeforeRender({domElement:{height:540}},null,camera);
    const drawn=g.drawRange.count===0?0:panes.count;
    if(drawn>0 && drawn<total)cuts++;
    const m=new T.Matrix4();
    for(let i=drawn;i<total;i++){
      panes.getMatrixAt(i,m);
      assert(!frustum.intersectsBox(g.boundingBox.clone().applyMatrix4(m)));
    }
    panes.onAfterRender();
    assert.equal(panes.count,total);
    assert.deepEqual(g.drawRange,{start:0,count:Infinity});
  }
  assert(cuts>=3);
});

test("an off-screen pane in the last visible batch cannot force close profiles",()=>{
  const spec={style:"stone",front:"N",custom:true,detail(c){
    c.face([[-1,0,0],[1,0,0],[1,3,0],[-1,3,0]],"#eee","paint");
    c.glazing(0,2,0,1,1);
    c.glazing(-5,2,38,1,1);
  }};
  const window={THREE:T,KAIST_REALISM:{test:{"osm:1":spec}}};
  const document={createElement:()=>({getContext:()=>({})})};
  vm.runInNewContext(fs.readFileSync(require.resolve("../campus-realism.js"),"utf8"),{window,document});
  const sector=window.KaistCampusFacades({scene:new T.Scene(),renderer:{shadowMap:{enabled:false}},
    tier:"high",hAt:()=>0,onFrame:()=>{}});
  sector.add({osm:1,c:[0,0],h:5,fl:1,district:0},[[-7,0],[7,0],[7,40],[-7,40]],0,[]);
  const mesh=sector.finish().find(m=>m.name.startsWith("campus-windows"));
  const camera=new T.OrthographicCamera(-1,1,3,-3,.1,80);
  const g=mesh.geometry;
  for(const [x,n,start] of [[0,1,g.userData.revealStart],[5,2,0],[2.5,0,0],[0,1,g.userData.revealStart]]){
    camera.position.set(x,2,40);
    camera.updateMatrixWorld();
    mesh.onBeforeRender({domElement:{height:540}},null,camera);
    assert.equal(mesh.count,n);
    assert.equal(g.drawRange.start,start);
    mesh.onAfterRender();
    assert.equal(mesh.count,2);
    assert.deepEqual(g.drawRange,{start:0,count:Infinity});
  }
});

test('sill index LOD retains walls, near returns and the original shadow range',()=>{
  const document={createElement:()=>({getContext:()=>({})})};
  const spec={style:'stone',custom:true,detail(c){
    c.face([[-1,0,0],[1,0,0],[1,3,0],[-1,3,0]],'#eee','paint');
    c.sillReturn([[-1,1,0],[1,1,0],[1,1,.07],[-1,1,.07]],'#888','paint');
  }};
  const window={THREE:T,KAIST_REALISM:{test:{'osm:1':spec}}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../campus-realism.js'),'utf8'),{window,document});
  const renderer={shadowMap:{enabled:true},domElement:{height:540}};
  const sector=window.KaistCampusFacades({scene:new T.Scene(),renderer,tier:'low',hAt:()=>0,onFrame:()=>{}});
  for(const x of [10,140])sector.add({osm:1,c:[x,10],h:6,fl:1},[[x-3,7],[x+3,7],[x+3,13],[x-3,13]],0,[]);
  const mesh=sector.finish().find(m=>m.name==='campus-walls-0,0');
  const g=mesh.geometry,camera=new T.PerspectiveCamera(40,1,.1,300);
  const check=(x,z,height,indices)=>{
    camera.position.set(x,2,z);
    camera.updateMatrixWorld();
    renderer.domElement.height=height;
    mesh.updateMatrixWorld();
    mesh.onBeforeRender(renderer,null,camera);
    const {start,count}=g.drawRange;
    assert.deepEqual(Array.from(g.index.array.slice(start,start+count)),indices);
    mesh.onAfterRender();
    assert.deepEqual(g.drawRange,{start:0,count:24});
  };
  const full=Array.from(g.index.array.slice(0,24));
  check(10,20,540,full.slice(0,12));
  check(140,125,540,full.slice(12,18));
  check(10,125,2160,full.slice(0,12));
  check(75,20,540,[]);
  check(75,230,540,[...full.slice(0,6),...full.slice(12,18)]);
  mesh.position.z=110;
  check(10,125,540,full.slice(0,12));
});

test('dense windows split once without losing panes or duplicating facade draws',()=>{
  const document={createElement:()=>({getContext:()=>({})})};
  const spec={style:'stone',custom:true,detail(c){
    c.face([[-1,0,0],[1,0,0],[1,3,0],[-1,3,0]],'#eee','paint');
    c.sillReturn([[-1,1,0],[1,1,0],[1,1,.07],[-1,1,.07]],'#888','paint');
    for(let j=0;j<257;j++)c.glazing(0,j+1,0,1,.8,'#555','single',[0,-1],true);
  }};
  const window={THREE:T,KAIST_REALISM:{test:{'osm:1':spec}}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../campus-realism.js'),'utf8'),{window,document});
  const sector=window.KaistCampusFacades({scene:new T.Scene(),renderer:{shadowMap:{enabled:false}},
    tier:'low',hAt:()=>0,onFrame:()=>{}});
  for(const x of [10,140])for(const z of [10,140]){
    sector.add({osm:1,c:[x,z],h:260,fl:60},[[x-3,z-3],[x+3,z-3],[x+3,z+3],[x-3,z+3]],0,[]);
  }
  const meshes=sector.finish(),panes=meshes.filter(m=>m.name.startsWith('campus-windows-'));
  assert.equal(meshes.filter(m=>m.name.startsWith('campus-walls-')).length,1);
  assert.equal(panes.length,4);
  for(const mesh of panes.slice(1)){
    const a=panes[0].geometry,b=mesh.geometry;
    assert.equal(a.index,b.index);
    assert.equal(a.attributes.position,b.attributes.position);
    assert.notEqual(a.attributes.sash,b.attributes.sash);
    assert.notEqual(a.attributes.roomState,b.attributes.roomState);
    assert.notEqual(a.drawRange,b.drawRange);
  }
  const unique=new Set(),matrix=new T.Matrix4();
  for(const mesh of panes){
    assert.equal(mesh.count,257);
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);
      unique.add(matrix.elements.slice(12,15).join(','));
    }
  }
  assert.equal(unique.size,1028);
});

test('sign sheets cluster nearby shops and restore the range for the next camera',()=>{
  const labels=[];
  const document={createElement:()=>({getContext:()=>({
    measureText:()=>({width:520}),fillText:t=>labels.push(t),fillRect(){}
  })})};
  const spec={style:'stone',custom:true,detail(c){
    c.face([[-1,0,0],[1,0,0],[1,3,0],[-1,3,0]],'#eee','paint');
    for(let j=0;j<8;j++)c.sign('text'+j,0,1+j*.2,0,2,.18);
  }};
  const window={THREE:T,KAIST_REALISM:{test:{'osm:1':spec}}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../campus-realism.js'),'utf8'),{window,document});
  const sector=window.KaistCampusFacades({scene:new T.Scene(),renderer:{shadowMap:{enabled:false}},
    tier:'low',hAt:()=>0,onFrame:()=>{}});
  // Each sheet fits 17 rows. Alternate east and west in the input.
  for(const x of [-300,300,-290,290,-280,280]){
    sector.add({osm:1,c:[x,10],h:5,fl:1},[[x-3,7],[x+3,7],[x+3,13],[x-3,13]],0,[]);
  }
  const sheets=sector.finish().filter(m=>m.name==='campus-signs');
  assert.equal(sheets.length,3);
  assert.equal(labels.length,48);
  for(const [i,s] of labels.entries())assert.equal(s,'text'+(i%8));
  assert.equal(sheets.reduce((n,m)=>n+m.geometry.index.count,0),48*6);
  const camera=new T.OrthographicCamera(-25,25,10,-10,.1,100);
  for(const x of [-290,290,-290]){
    camera.position.set(x,2,50);camera.updateMatrixWorld();
    let count=0;
    for(const m of sheets){
      m.onBeforeRender(null,null,camera);
      if(m.geometry.drawRange.count)count++;
      m.onAfterRender();
      assert.equal(m.geometry.drawRange.count,Infinity);
    }
    assert.equal(count,2);
  }
});

test('high sign sheets follow the current sample count and retain the single-sample cutout',()=>{
  const ink=[];
  const document={createElement:()=>({getContext:()=>({
    measureText:()=>({width:80}),fillText(t,x,y){ink.push([this.fillStyle,x,y]);},fillRect(){}
  })})};
  const spec={style:'stone',custom:true,detail(c){
    c.face([[-1,0,0],[1,0,0],[1,3,0],[-1,3,0]],'#eee','paint');
    c.sign('정직한커피',0,2,0,1.12,.22,{paper:null,ink:'#393432',reliefInk:'#907f70'});
    c.sign('Roastery Cafe',0,1.8,0,.73,.078,{paper:null,ink:'#393432'});
  }};
  const window={THREE:T,KAIST_REALISM:{test:{'osm:1':spec}}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../campus-realism.js'),'utf8'),{window,document});
  const sector=window.KaistCampusFacades({scene:new T.Scene(),renderer:{shadowMap:{enabled:false}},
    tier:'high',signMaterial:params=>new T.MeshStandardMaterial(params),hAt:()=>0,onFrame:()=>{}});
  sector.add({osm:1,c:[0,0],h:5,fl:1},[[-3,-3],[3,-3],[3,3],[-3,3]],0,[]);
  const sheet=sector.finish().find(m=>m.name==='campus-signs');
  assert.deepEqual(ink,[['#907f70',9,32],['#393432',8,30],['#393432',104,30]]);
  assert.equal(sheet.geometry.index.count,12);
  const shader={uniforms:{},fragmentShader:T.ShaderLib.standard.fragmentShader};
  sheet.material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader,/if \(signCoverage\) gl_FragColor.a = inkCoverage/);
  assert.match(shader.fragmentShader,/#include <alphatest_fragment>/);
  const camera=new T.PerspectiveCamera();
  for(const target of [{samples:4},{samples:0},null,{samples:2}]){
    sheet.onBeforeRender({getRenderTarget:()=>target},null,camera);
    assert.equal(sheet.material.alphaToCoverage,target?.samples>1);
    assert.equal(shader.uniforms.signCoverage.value,target?.samples>1);
    assert.equal(sheet.material.transparent,false);
    sheet.onAfterRender();
  }
});

test('storefront runs trim only the invisible prefix and suffix in mesh space',()=>{
  const document={createElement:()=>({getContext:()=>({})})};
  const spec={style:'stone',custom:true,detail(c){
    const panel=[[-1,0,0],[1,0,0],[1,3,0],[-1,3,0]];
    c.face(panel,'#eee','paint');
    for(let j=0;j<4;j++)c.shopGlass(panel.map(([x,y,z])=>[x,y,z+.02*j]));
  }};
  const window={THREE:T,KAIST_REALISM:{test:{'osm:1':spec}}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../campus-realism.js'),'utf8'),{window,document});
  const sector=window.KaistCampusFacades({scene:new T.Scene(),renderer:{shadowMap:{enabled:false}},
    tier:'high',hAt:()=>0,onFrame:()=>{}});
  for(const x of [10,110,60])sector.add({osm:1,c:[x,10],h:5,fl:1},
    [[x-3,7],[x+3,7],[x+3,13],[x-3,13]],0,[]);
  const glass=sector.finish().find(m=>m.name==='district-glass-0,0');
  glass.position.x=8;glass.updateMatrixWorld();
  for(const [x,width,start,count] of [[118,5,24,24],[43,30,0,72],[180,5,0,0],[68,5,48,24]]){
    const camera=new T.OrthographicCamera(-width,width,8,-8,.1,100);
    camera.position.set(x,2,50);camera.updateMatrixWorld();
    glass.onBeforeRender(null,null,camera);
    assert.deepEqual(glass.geometry.drawRange,{start,count});
    glass.onAfterRender();
    assert.deepEqual(glass.geometry.drawRange,{start:0,count:Infinity});
  }
});
