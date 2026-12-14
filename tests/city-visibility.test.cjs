const {test}=require("node:test");
const assert=require("node:assert/strict");
const T=require("../three.min.js");
global.window={};global.location={search:""};
require("../city-visibility.js");

function sector(indexed=true){
  const pos=[];
  for(let i=0;i<1500;i++){
    const x=[0,-95,95][i%3];
    pos.push(x,0,0,x+1,0,0,x,1,0);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  if(indexed)g.setIndex(Array.from({length:pos.length/3},(_,i)=>i));
  const m=new T.Mesh(g,new T.MeshStandardMaterial());
  m.position.set(175,0,10);m.updateMatrixWorld();
  return m;
}
function draw(mesh,depth,x=175,reversed=false){
  const cam=new T.PerspectiveCamera(50,1,.1,4000);
  cam._reversedDepth=reversed;cam.updateProjectionMatrix();
  cam.position.set(x,0,10+depth);cam.updateMatrixWorld();
  mesh.onBeforeRender({domElement:{height:400}},null,cam);
  const g=mesh.geometry,{start,count}=g.drawRange;
  const indices=g.index.array.slice(start,start+count);
  mesh.onAfterRender();
  assert.deepEqual(g.drawRange,{start:0,count:Infinity});
  return indices;
}
test("tight camera spans are transformed, reversible, and leave all triangles available for picking",()=>{
  for(const indexed of [false,true]){
    const mesh=sector(indexed);
    let before=0,after=0;
    mesh.onBeforeRender=()=>before++;
    mesh.onAfterRender=()=>after++;
    window.KaistDrawRanges(T,mesh);
    for(const reversed of [false,true]){
      const seen=draw(mesh,32,175,reversed);
      assert.equal(seen.length,1500);
      for(let i=0;i<seen.length;i+=3){
        assert.equal(seen[i]%9,0);
        assert.equal(seen[i+1],seen[i]+1);assert.equal(seen[i+2],seen[i]+2);
      }
      assert.equal(draw(mesh,32,800,reversed).length,0);
      assert.equal(draw(mesh,400,175,reversed).length,4500);
    }
    assert.equal(before,6);assert.equal(after,6);
    assert.equal(new Set(mesh.geometry.index.array).size,4500);
  }
});
test("only marked trim can drop beyond 700 m, and coming closer restores it",()=>{
  const mesh=sector();
  window.KaistDrawRanges(T,mesh,[3000,4500]);
  assert.equal(draw(mesh,680).length,4500);
  const distant=draw(mesh,900);
  assert.equal(distant.length,3000);assert(distant.every(i=>i<3000));
  assert.equal(draw(mesh,680).length,4500);
});
