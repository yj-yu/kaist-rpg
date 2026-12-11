const assert=require("node:assert/strict");

module.exports=async({browser,base})=>{
 const page=await browser.newPage({viewport:{width:740,height:460}});
 try{
  await page.addInitScript(()=>{
   localStorage.setItem("kaist.worldLetter.v1","1");
   const raf=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=cb=>{
    if(cb.name==="frame"){window.riverFrame=cb;return 0;}
    return raf(cb);
   };
  });
  await page.goto(base+"?gfx=low&play=off",{waitUntil:"commit"});
  await page.waitForFunction(()=>window.__g?.campusStories?.status().ready,null,{timeout:120000});
  const r=await page.evaluate(()=>{
   const K=__g,P=K.player,V=K.vehicles;
   let now=performance.now();
   performance.now=()=>now;K.closeCard();K.renderer.render=()=>{};
   function frame(){window.riverFrame(now+=1000/60);}
   function key(type,code){
    const e=new KeyboardEvent(type,{code,bubbles:true});
    Object.defineProperty(e,"timeStamp",{value:now});document.body.dispatchEvent(e);
   }
   frame();
   function walk(points){
    const [start,...rest]=points;
    P.pos.set(start[0],K.walkHeightAt(...start),start[1]);P.clearInput();
    let last=P.pos.y,maxRise=0,gap=0,traversed=0;
    key("keydown","KeyW");
    for(const [x,z] of rest){
     let count=0;
     while(Math.hypot(x-P.pos.x,z-P.pos.z)>.2 && count++<1200){
      P.cam.yaw=Math.atan2(P.pos.x-x,P.pos.z-z);frame();
      maxRise=Math.max(maxRise,Math.abs(P.pos.y-last));last=P.pos.y;
      gap=Math.max(gap,K.walkHeightAt(P.pos.x,P.pos.z)-P.pos.y);
     }
     if(count>=1200)break;
     traversed++;
    }
    key("keyup","KeyW");frame();
    return {maxRise,gap,traversed};
   }
   const lower=[[-259.1,907.1],[-271.2,920.8],[-286.18,933.12]];
   const upper=[[-294.4,895],[-291.7,898.3],[-237.4,977.3],[-231.1,984.8]];
   const lowerOut=walk(lower),lowerBack=walk([...lower].reverse()),upperWalk=walk(upper);
   const car=V.fleet.find(v=>v.modelId==="avante");
   const [ax,az]=upper[1],[bx,bz]=upper[2],yaw=Math.atan2(bx-ax,bz-az);
   Object.assign(car,{x:ax,z:az,yaw,mode:"parked",speed:0,driver:false});
   car.occupant.visible=false;
   car.mesh.position.set(ax,K.walkHeightAt(ax,az)+.035,az);car.mesh.rotation.set(0,yaw,0);car.mesh.updateMatrixWorld(true);
   const rig=car.mesh.userData,door=car.mesh.localToWorld(new K.T.Vector3(rig.doorSide*(car.spec.width/2+.7),0,rig.handleZ));
   P.pos.set(door.x,K.walkHeightAt(door.x,door.z),door.z);frame();key("keydown","KeyE");key("keyup","KeyE");
   for(let i=0;i<120;i++)frame();
   const boarded=V.active===car;
   key("keydown","KeyW");
   let driveError=0;
   for(let i=0;i<600 && Math.hypot(car.x-ax,car.z-az)<65;i++){
    frame();
    if(Math.hypot(car.x-ax,car.z-az)>15)
     driveError=Math.max(driveError,Math.abs(car.mesh.position.y-K.walkHeightAt(car.x,car.z)));
   }
   key("keyup","KeyW");frame();
   return {lowerOut,lowerBack,upperWalk,boarded,driveError,driven:Math.hypot(car.x-ax,car.z-az)};
  });
  console.log("River crossing",r);
  for(const pass of [r.lowerOut,r.lowerBack]){
   assert.equal(pass.traversed,2);assert(pass.maxRise<.25);assert(pass.gap>2);
  }
  assert.equal(r.upperWalk.traversed,3);assert(r.upperWalk.gap<.2);
  assert(r.boarded && r.driven>60 && r.driveError<.55);
  // A full navigation exercises the normal page-exit save and spawn restore.
  for(const below of [true,false]){
   await page.reload({waitUntil:"commit"});
   await page.waitForFunction(()=>window.__g?.campusStories?.status().ready,null,{timeout:120000});
   const before=await page.evaluate(below=>{
    const K=__g,P=K.player,x=-274.2,z=923.3;
    let now=performance.now();K.renderer.render=()=>{};K.closeCard();window.riverFrame(now+=50);
    const upper=K.walkHeightAt(x,z), lower=K.walkHeightAt(x,z,K.hAt(x,z));
    P.pos.set(x,below?lower:upper,z);window.riverFrame(now+=50);
    return {upper,lower,y:P.pos.y};
   },below);
   assert(before.upper-before.lower>2);
   await page.reload({waitUntil:"commit"});
   await page.waitForFunction(()=>window.__g?.campusStories?.status().ready,null,{timeout:120000});
   const restored=await page.evaluate(()=>({y:__g.player.pos.y,saved:JSON.parse(localStorage.getItem("kaist.pos"))}));
   console.log("Reloaded river crossing", {below,from:before.y,to:restored.y});
   assert.equal(Number.isFinite(restored.saved.groundY),below);
   assert(Math.abs(restored.y-before.y)<.03,JSON.stringify({below,before,restored}));
  }
 }finally{await page.close();}
};
