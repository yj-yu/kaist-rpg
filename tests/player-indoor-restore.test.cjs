// node tests/player-indoor-restore.test.cjs
const fs=require("node:fs"), assert=require("node:assert/strict");
const source=fs.readFileSync(require("node:path").join(__dirname,"..","player.js"),"utf8");
async function run(source,assert){
  // Actual spawn, restore, walking cancellation and frame save statements, without WebGL.
  const start=source.indexOf("    const spawn = findLanding("), end=source.indexOf("    /* 입력 */",start);
  const saveStart=source.indexOf("      K.followShadow(P.pos.x, P.pos.z);");
  const saveEnd=source.indexOf("\n    });",saveStart);
  const writerStart=source.indexOf("    function savePosition() {"), writerEnd=source.indexOf("    // A mobile background transition",writerStart);
  const moveStart=source.indexOf("      const distance = Math.hypot(P.pos.x - oldX, P.pos.z - oldZ);"),moveEnd=source.indexOf("\n    }",moveStart);
  assert(start>=0&&end>start&&saveStart>=0&&saveEnd>saveStart&&moveStart>=0&&moveEnd>moveStart&&writerStart>=0&&writerEnd>writerStart,"source sections");
  const init=new Function("K","P","hAt","findLanding","blocked","localStorage","location","URLSearchParams","X0","X1","Z0","Z1","Date",
    source.slice(start,end)+source.slice(writerStart,writerEnd)+"\nlet saveT=0,walkT=0;return {frame(dt){checkSpawn=false;const entry=K.vehicles.transition;"+source.slice(saveStart,saveEnd)+"},walk(x,z){const oldX=P.pos.x,oldZ=P.pos.z,seconds=1;P.pos.x=x;P.pos.z=z;"+source.slice(moveStart,moveEnd)+"}};");
  const saved={x:10,z:10,yaw:1.25},room={x:10,z:0,nx:0,nz:1,openings:[{x:0}]};
  const clock={now:()=>1_800_000_000_000};
  function scenario(data=saved){
    let finish,reject,store=JSON.stringify(data),writes=0;
    const deferred=new Promise((resolve,fail)=>{finish=resolve;reject=fail;});
    const P={pos:{x:0,z:0,set(x,y,z){Object.assign(this,{x,y,z});}},cam:{},yaw:0};
    // world.js populates both campus and neighborhood buildings before player setup.
    const buildings=[{b:{in:true},c:[10,10]},{b:{in:false},c:[-99,-99]}];
    const K={D:{},buildings,followShadow(){},combat:{down:false,recovering:false},vehicles:{active:null,transition:null},waterbirds:{possessed:false},
      interiors:{roomAt:(x,z)=>z>5?room:null,load:()=>deferred}};
    const api=init(K,P,()=>0,(x,z)=>[x,z],()=>false,{getItem:()=>store,setItem:(k,v)=>{assert.equal(k,"kaist.pos");store=v;writes++;}},{search:""},class {get(){return null;}},-100,100,-100,100,clock);
    return {P,K,api,finish,reject,read:()=>JSON.parse(store),writes:()=>writes};
  }
  let n=0;const check=(ok,msg)=>{assert(ok,msg);n++;};
  let t=scenario();check(t.P.pos.z===.8,"temporary fallback");
  t.api.frame(4);t.api.frame(4);check(t.writes()===0&&t.read().z===10,"slow room load must preserve original indoor save");
  t.finish(true);await Promise.resolve();check(t.P.pos.z===10&&t.P.yaw===saved.yaw,"restore after load");
  t.api.frame(4);check(t.writes()===1&&t.read().z===10&&t.read().t===clock.now(),"save resumes with a timestamp after success");
  t=scenario();t.api.walk(12,.8);t.api.walk(10,.8);t.finish(true);await Promise.resolve();
  check(t.P.pos.z===.8,"walk away and return cancels late restore");
  t.api.frame(4);check(t.writes()===1&&t.read().z===.8,"save resumes after walking");
  t=scenario();t.P.pos.x=20;t.api.frame(4);t.P.pos.x=10;t.finish(true);await Promise.resolve();
  check(t.P.pos.z===.8&&t.read().x===20,"external relocation cancels restore");
  t=scenario();t.P.respawn();t.P.pos.set(10,0,.8);t.finish(true);await Promise.resolve();check(t.P.pos.z===.8,"respawn cancels restore");
  for(const [name,change] of [["vehicle",s=>s.K.vehicles.active={}],["transition",s=>s.K.vehicles.transition={}],["down",s=>s.K.combat.down=true],["recovering",s=>s.K.combat.recovering=true],["goose",s=>s.K.waterbirds.possessed=true]]){
    t=scenario();change(t);t.finish(true);await Promise.resolve();check(t.P.pos.z===.8,name+" must not teleport");
  }
  t=scenario();t.finish(false);await Promise.resolve();t.api.frame(4);check(t.read().z===.8&&t.writes()===1,"failed load allows fallback save");
  t=scenario();t.reject(Error("asset unavailable"));await Promise.resolve();t.api.frame(4);check(t.read().z===.8&&t.writes()===1,"rejected load allows fallback save");
  t=scenario({x:20,z:2,yaw:0});t.api.frame(4);check(t.read().x===20&&t.read().z===2&&t.writes()===1,"outdoor save unchanged");
  const offCampus={x:-99,z:-99,yaw:.75};
  t=scenario({...offCampus,t:clock.now()-15*60_000+1});
  check(t.P.pos.x===offCampus.x&&t.P.pos.z===offCampus.z&&t.P.yaw===offCampus.yaw,"recent neighborhood save restores outdoors");
  for(const data of [offCampus,{...offCampus,t:clock.now()-15*60_000}]){
    t=scenario(data);
    check(t.P.pos.x===0&&t.P.pos.z===0,"expired or undated neighborhood save uses campus spawn");
  }
  return n;
}
module.exports=run;
if(require.main===module)run(source,assert).then(n=>console.log(n+" indoor restore checks passed")).catch(e=>{console.error(e);process.exitCode=1;});
