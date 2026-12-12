// node tests/building-card-proximity.test.cjs
// Exercise the deployed UI frame and world distance code without a WebGL renderer.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
function run(ui,world,campus,assert){
 const start=ui.indexOf("        const P = K.player; let best = null, bd = 6;");
 const end=ui.indexOf("        updateDriveControl();",start);
 const geomStart=world.indexOf("const CELL = 20");
 const geomEnd=world.indexOf("K.districtMeshes",geomStart);
 assert.ok(start>=0&&end>start&&geomStart>=0&&geomEnd>geomStart,"source sections");
 const frame=new Function("K","cardB","closeCard","let near=null;\n"+ui.slice(start,end)+"\nreturn near;");
 const geometry=new Function("K","blds","clamp","campusFacades",world.slice(geomStart,geomEnd));
 const K={player:{pos:{x:0,z:0}}};
 const blds=campus.b.map(b=>({b,p:b.p,holes:b.holes||[],box:[
  Math.min(...b.p.map(p=>p[0])),Math.min(...b.p.map(p=>p[1])),
  Math.max(...b.p.map(p=>p[0])),Math.max(...b.p.map(p=>p[1]))]}));
 geometry(K,blds,(x,a,b)=>Math.max(a,Math.min(b,x)),{blocksWalk:()=>true});
 const aerospace=blds.find(B=>B.b.d==="N7-2");
 const nuclear=blds.find(B=>B.b.d==="N7-1");
 assert.ok(aerospace&&nuclear);
 let n=0;
 const check=(value,expected,msg)=>{assert.equal(value,expected,msg);n++;};
 function step(B,x,z){
  Object.assign(K.player.pos,{x,z});let closed=0;
  const near=frame(K,B,()=>closed++);
  return {near,closed};
 }
 // Real campus.json footprints. The adjacent building is slightly closer at
 // this exterior point, but both buildings are within the six-metre E range.
 const x=-219.9,z=-223.8;
 check(K.buildingAt(x,z),null,"outside both footprints");
 check(K.distToBuilding(aerospace,x,z)<=6,true,"selected building in range");
 let t=step(aerospace,x,z);
 check(t.near,nuclear,"nearest building has changed");
 check(t.closed,0,"an open aerospace card must remain usable next to N7-1");
 t=step(nuclear,x,z);check(t.closed,0,"nearest card stays open");
 t=step(aerospace,-219.6,-248.4);check(t.near,aerospace,"ordinary nearby building");check(t.closed,0,"ordinary card stays open");
 t=step(aerospace,x,z+6);check(t.closed,1,"leaving selected building range closes card");
 t=step(null,x,z+6);check(t.closed,0,"help or already closed card is unaffected");
 // Deterministic boundaries and nearest-selection jitter, independent of OSM edits.
 const synthetic={player:{pos:{x:0,z:0}},buildingsNear:()=>[nuclear,aerospace],
  distToBuilding:B=>B===aerospace?6:2};
 let closed=0;check(frame(synthetic,aerospace,()=>closed++),nuclear,"nearest remains unchanged");
 check(closed,0,"exactly six metres is still in range");
 synthetic.distToBuilding=B=>B===aerospace?6.001:2;
 frame(synthetic,aerospace,()=>closed++);check(closed,1,"just outside range closes card");
 return n;
}
module.exports=run;
if(require.main===module){
 const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
 console.log(run(read("ui.js"),read("world.js"),JSON.parse(read("campus.json")),assert)+" building card checks passed");
}
