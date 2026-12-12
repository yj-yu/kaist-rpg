// Actual game boot and authored GLB locomotion/wardrobe smoke, not a joint-only test.
const assert=require("node:assert/strict");

async function checkPeerRigLifecycle(source,netSource){
 const a=source.indexOf("  function candidates(){"),b=source.indexOf("  function animateCrowd(",a);
 const n=netSource.indexOf("    function removePeer("),m=netSource.indexOf("    function updateCabSeats(",n);
 if(a<0||b<0||n<0||m<0)throw Error("peer lifecycle functions not found");
 const run=new Function("assert",`return (async()=>{
  const rigs=new Set(),dressed=new Map(),loading=new Map(),peers=new Map(),wanted=new Set(),handlers={},releases=[];
  let resolveMake,rejectMake,now=0,attempts=0;
  const performance={now:()=>now};
  const make=()=>new Promise((resolve,reject)=>{attempts++;resolveMake=resolve;rejectMake=reject;}),paint=(inst,look)=>{if(inst.failPaint)throw Error("fixture paint failed");inst.painted=look;},play=()=>{},wearProps=()=>{},fit=(inst,h)=>{inst.fitHeight=h;},setAnchor=(host,inst)=>{host.userData.anchor=inst;},setAvatarShadows=inst=>{if(inst.failAttach)throw Error("fixture attach failed");};
  const release=inst=>releases.push(inst),lookOf=c=>c.obj.pose?.look||{style:[]},sameParts=(a,b)=>a.head===b.head,low=false;
  const T={Vector3:class{x=0;z=0;distanceTo(){return 1;}copy(v){this.x=v.x;this.z=v.z;}}},scratch=new T.Vector3(),cam={position:{}},P={mesh:{}};
  let ticks=0;const tick=()=>ticks++,sit=()=>{},seatAmount=()=>0;
  const scene={visible:true,remove(g){g.parent=null;},add(){}},K={scene,net:{peers},combat:{pedestrians:[]},on(n,f){handlers[n]=f;},emit(n,x){handlers[n]?.(x);}};
  const shown=o=>{for(let p=o;p;p=p.parent){if(!p.visible)return false;if(p===scene)return true;}return false;};
  const budget={peer:6,other:4,crowd:10},range={peer:140,other:90,crowd:60},clearProxy=()=>{};
  const add=id=>{const group={parent:scene,visible:true},mesh={parent:group,visible:true,scale:{y:1.75/1.87},userData:{figure:{visible:true}},getWorldPosition(){},add(){}};
   const peer={id,mesh,group,pose:{},unregister(){},label:{material:{map:{dispose(){}},dispose(){}}}};
   rigs.add(mesh);peers.set(id,peer);return peer;};
  `+source.slice(a,b)+netSource.slice(n,m)+`
  // A remote user seated in a vehicle can still have a visible mesh for one frame.
  const car=add("car");car.pose.vehicle="sedan";assert.equal(candidates().length,0,"vehicle peer must not be treated as a local NPC");
  assert.equal(rigs.has(car.mesh),false,"peer should not occupy the NPC registry");
  removePeer(car);assert.equal(peers.size,0);
  // Depart before the first candidate scan (the mesh is still parented to the detached group).
  const quick=add("quick");removePeer(quick);assert.equal(quick.mesh.parent,quick.group);assert.equal(rigs.has(quick.mesh),false,"departed peer must not leak into the rig registry");
  // Depart while an outfit is still loading. Its result must be released, never attached.
  const pending=add("pending"),c=candidates()[0];assert.equal(c.kind,"peer");wanted.add(c.key);dress(c);assert.equal(loading.has(c.key),true);
  removePeer(pending);assert.equal(wanted.has(c.key),false);const late={};resolveMake(late);await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.has(c.key),false);assert.equal(loading.has(c.key),false);assert.equal(releases.includes(late),true);
  // A live dressed peer is returned immediately when it leaves, not on the next scan.
  const live=add("live"),l=candidates()[0];wanted.add(l.key);dress(l);const inst={wrapper:{}};resolveMake(inst);await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.has(l.key),true);assert.equal(l.host.userData.figure.visible,false);assert(Math.abs(inst.fitHeight*l.host.scale.y-1.75)<1e-9,"peer fit must cancel the classic host scale");removePeer(live);
  assert.equal(dressed.has(l.key),false);assert.equal(l.host.userData.figure.visible,true);assert.equal(releases.includes(inst),true);assert.equal(wanted.size,0);
  // A peer may enter a vehicle or change clothes before the next 400 ms candidate scan.
  const rider=add("rider"),rc=candidates()[0];wanted.add(rc.key);dress(rc);
  rider.pose.vehicle="sedan";const riding={wrapper:{}};resolveMake(riding);await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.has(rc.key),false,"a completed load must not dress a seated peer");
  assert.equal(releases.includes(riding),true);assert.equal(loading.has(rc.key),false);removePeer(rider);
  const change=add("change");change.pose.look={head:"old",color:"blue"};
  const cc=candidates()[0];wanted.add(cc.key);dress(cc);change.pose.look={head:"new",color:"red"};
  const stale={wrapper:{}};resolveMake(stale);await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.has(cc.key),false,"a superseded outfit must not flash on screen");
  assert.equal(releases.includes(stale),true);assert.equal(cc.host.userData.figure.visible,true);assert.equal(loading.has(cc.key),false);
  dress(cc);change.pose.look={head:"new",color:"green"};const current={wrapper:{}};resolveMake(current);await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.has(cc.key),true,"same parts should reuse the completed skeleton");
  assert.equal(current.painted.color,"green","latest colors must be applied");
  assert.equal(dressed.get(cc.key).lookKey,JSON.stringify(change.pose.look));removePeer(change);
  assert.equal(rigs.size,0);assert.equal(peers.size,0);assert.equal(loading.size,0);
  // A failed GLB must leave the classic rig visible and allow a later retry,
  // not request the same broken outfit on every 400 ms candidate scan.
  const failed=add("failed"),fc=candidates()[0];wanted.add(fc.key);
  const before=attempts;dress(fc);rejectMake(Error("fixture unavailable"));
  await Promise.resolve();await Promise.resolve();await Promise.resolve();
  assert.equal(loading.has(fc.key),false);assert.equal(dressed.has(fc.key),false);
  assert.equal(fc.host.userData.figure.visible,true);
  for(let i=0;i<24;i++){now+=400;dress(fc);}
  assert.equal(attempts,before+1,"failed outfit must back off across candidate scans");
  now=10000;dress(fc);assert.equal(attempts,before+2,"retry after cooldown");
  const recovered={wrapper:{}};resolveMake(recovered);await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.has(fc.key),true);assert.equal(fc.host.userData.figure.visible,false);
  removePeer(failed);assert.equal(releases.includes(recovered),true);
  assert.equal(loading.size,0);assert.equal(dressed.size,0);assert.equal(peers.size,0);
  // A peer changing away from a failed outfit should recover immediately,
  // without recoloring or alternating failed outfits defeating the cooldown.
  const swap=add("retry-swap"),sw=candidates()[0];wanted.add(sw.key);
  swap.pose.look={head:"bad-a",color:"red"};const start=now,prior=attempts;
  dress(sw);rejectMake(Error("fixture A unavailable"));await Promise.resolve();await Promise.resolve();await Promise.resolve();
  swap.pose.look={head:"bad-a",color:"blue"};now+=400;dress(sw);
  assert.equal(attempts,prior+1,"recoloring failed parts must still back off");
  swap.pose.look={head:"bad-b",color:"blue"};dress(sw);
  assert.equal(attempts,prior+2,"changing failed parts must allow immediate recovery");
  rejectMake(Error("fixture B unavailable"));await Promise.resolve();await Promise.resolve();await Promise.resolve();
  swap.pose.look={head:"bad-a",color:"green"};now+=400;dress(sw);
  assert.equal(attempts,prior+2,"alternating failed parts must preserve the first cooldown");
  swap.pose.look={head:"good",color:"green"};dress(sw);assert.equal(attempts,prior+3);
  const good={wrapper:{}};resolveMake(good);await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.get(sw.key).inst,good);assert.equal(sw.host.userData.figure.visible,false);
  undress(sw.key);swap.pose.look={head:"bad-b"};dress(sw);
  assert.equal(attempts,prior+3,"a successful different outfit must not erase failed-part cooldown");
  now=start+10000;swap.pose.look={head:"bad-a"};dress(sw);
  assert.equal(attempts,prior+4,"expired failure may retry");const goodAgain={wrapper:{}};resolveMake(goodAgain);
  await Promise.resolve();await Promise.resolve();assert.equal(dressed.get(sw.key).inst,goodAgain);
  removePeer(swap);assert.equal(loading.size,0);assert.equal(dressed.size,0);
  // A pedestrian entering a car or disappearing during loading must not briefly render twice.
  const person={position:{distanceTo(){return 1;}},driver:false};
  K.combat.pedestrians.push(person);const pc=candidates()[0];wanted.add(pc.key);dress(pc);
  person.driver=true;const driverRig={wrapper:{}};resolveMake(driverRig);await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.has(person),false,"do not attach a pedestrian after it starts driving");
  assert.equal(!!person.avatarDressed,false);assert.equal(releases.includes(driverRig),true);assert.equal(loading.has(person),false);
  person.driver=false;dress(pc);K.combat.pedestrians.splice(0);const goneRig={wrapper:{}};resolveMake(goneRig);await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.has(person),false,"do not attach a removed pedestrian");assert.equal(releases.includes(goneRig),true);
  K.combat.pedestrians.push(person);dress(pc);const activeRig={wrapper:{}};resolveMake(activeRig);await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.has(person),true);assert.equal(person.avatarDressed,true);
  assert.equal(validCandidate(dressed.get(person)),true);person.driver=true;
  assert.equal(validCandidate(dressed.get(person)),false,"active driver must be undressed before animation");
  undress(person);assert.equal(person.avatarDressed,false);assert.equal(releases.includes(activeRig),true);wanted.delete(person);K.combat.pedestrians.splice(0);
  // A visible remote proxy should not keep a dressed on-foot rig after vehicle entry.
  const seated=add("seated"),sc=candidates()[0];wanted.add(sc.key);dress(sc);const seatedRig={wrapper:{}};resolveMake(seatedRig);await Promise.resolve();await Promise.resolve();
  assert.equal(validCandidate(dressed.get(sc.key)),true);seated.pose.vehicle="sedan";assert.equal(validCandidate(dressed.get(sc.key)),false);
  undress(sc.key);assert.equal(sc.host.userData.figure.visible,true);assert.equal(releases.includes(seatedRig),true);removePeer(seated);
  const hidden=add("hidden"),hc=candidates()[0];rigs.add(hidden.mesh);peers.delete(hidden.id);hc.kind="other";hc.obj=hidden.mesh;
  wanted.add(hc.key);dress(hc);hidden.mesh.visible=false;const hiddenRig={wrapper:{}};resolveMake(hiddenRig);await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.has(hc.key),false,"do not attach a hidden local NPC");assert.equal(releases.includes(hiddenRig),true);assert.equal(loading.has(hc.key),false);

  // Moving through the campus or changing rooms while GLBs are slow must not
  // accumulate a new full batch of remote skeleton builds on every scan.
  const obsolete=[];const batchStart=attempts;
  for(let i=0;i<budget.peer;i++){
   const p=add("slow-"+i),c=candidates()[0];wanted.add(c.key);dress(c);
   obsolete.push({resolve:resolveMake,reject:rejectMake});removePeer(p);
  }
  assert.equal(attempts,batchStart+budget.peer);
  const newcomer=add("new-room"),nc=candidates()[0];wanted.add(nc.key);dress(nc);
  assert.equal(attempts,batchStart+budget.peer,"obsolete pending peers must still occupy their load budget");
  assert.equal(loading.has(nc.key),false);
  // Peers must not starve the independent pedestrian budget.
  const passer={position:{distanceTo(){return 1;}},driver:false};
  K.combat.pedestrians.push(passer);const pass=candidates().find(c=>c.key===passer);wanted.add(pass.key);dress(pass);
  assert.equal(attempts,batchStart+budget.peer+1);const passerRig={wrapper:{}};resolveMake(passerRig);
  await Promise.resolve();await Promise.resolve();assert.equal(dressed.has(passer),true);undress(passer);
  K.combat.pedestrians.splice(0);wanted.delete(passer);
  const discarded={wrapper:{}};obsolete.shift().resolve(discarded);
  await Promise.resolve();await Promise.resolve();assert.equal(releases.includes(discarded),true);
  dress(nc);assert.equal(attempts,batchStart+budget.peer+2,"a completed stale load frees one slot");
  const fresh={wrapper:{}};resolveMake(fresh);await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.get(nc.key).inst,fresh);removePeer(newcomer);
  for(const job of obsolete)job.reject(Error("obsolete load failed"));
  await Promise.resolve();await Promise.resolve();await Promise.resolve();
  assert.equal(loading.size,0,"failed obsolete builds also free their slots");
  const next=add("after-failure"),nextC=candidates()[0];wanted.add(nextC.key);dress(nextC);
  assert.equal(attempts,batchStart+budget.peer+3);resolveMake({wrapper:{}});
  await Promise.resolve();await Promise.resolve();assert.equal(dressed.has(nextC.key),true);removePeer(next);
  assert.equal(loading.size,0);assert.equal(dressed.size,0);

  // A built rig may fail during attachment (e.g. after a graphics error).
  // It must not leave an invisible classic proxy or leak a skeleton.
  const broken=add("attach-failure"),bc=candidates()[0];wanted.add(bc.key);
  const failRig={wrapper:{},failAttach:true};dress(bc);resolveMake(failRig);
  await Promise.resolve();await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.has(bc.key),false);
  assert.equal(loading.has(bc.key),false);
  assert.equal(bc.host.userData.figure.visible,true,"failed attachment must keep the classic figure");
  assert.equal(bc.host.userData.anchor,null,"failed attachment must restore the classic anchor");
  assert.equal(releases.filter(r=>r===failRig).length,1,"return the failed rig exactly once");
  const failCount=attempts;dress(bc);assert.equal(attempts,failCount,"failed attachment must back off");
  now+=10000;dress(bc);const retried={wrapper:{}};resolveMake(retried);
  await Promise.resolve();await Promise.resolve();assert.equal(dressed.get(bc.key).inst,retried);
  assert.equal(bc.host.userData.figure.visible,false);removePeer(broken);

  const failedWalker={position:{distanceTo(){return 1;}},driver:false};
  K.combat.pedestrians.push(failedWalker);const wc=candidates()[0];wanted.add(wc.key);dress(wc);
  const badWalkerRig={wrapper:{},failAttach:true};resolveMake(badWalkerRig);
  await Promise.resolve();await Promise.resolve();await Promise.resolve();
  assert.equal(!!failedWalker.avatarDressed,false,"failed crowd rig must keep the classic crowd visible");
  assert.equal(dressed.has(wc.key),false);assert.equal(loading.has(wc.key),false);
  assert.equal(releases.filter(r=>r===badWalkerRig).length,1);
  K.combat.pedestrians.splice(0);wanted.delete(wc.key);

  // An already attached remote rig can fail during a color-only update.
  const recolor=add("recolor"),other=add("unaffected");
  recolor.pose.look={head:"old",color:"red"};other.pose.look={head:"other",color:"red"};
  const cc2=candidates().find(c=>c.obj===recolor),oc=candidates().find(c=>c.obj===other);
  wanted.add(cc2.key);wanted.add(oc.key);
  dress(cc2);const colorRig={wrapper:{},parts:{head:"old"}};resolveMake(colorRig);
  await Promise.resolve();await Promise.resolve();
  dress(oc);const otherRig={wrapper:{},parts:{head:"other"}};resolveMake(otherRig);
  await Promise.resolve();await Promise.resolve();
  const rec=dressed.get(cc2.key),otherRec=dressed.get(oc.key);
  recolor.pose.look={head:"old",color:"blue"};
  animateRig(rec,.05);assert.equal(colorRig.painted.color,"blue");assert.equal(dressed.get(cc2.key),rec);
  colorRig.failPaint=true;recolor.pose.look={head:"old",color:"green"};
  animateRig(rec,.05);
  assert.equal(dressed.has(cc2.key),false,"failed remote recolor must restore the classic figure");
  assert.equal(cc2.host.userData.figure.visible,true);assert.equal(cc2.host.userData.anchor,null);
  assert.equal(releases.filter(x=>x===colorRig).length,1);
  const priorTicks=ticks;animateRig(otherRec,.05);assert.equal(ticks,priorTicks+1,"other peers keep animating");
  const recolorAttempts=attempts;dress(cc2);assert.equal(attempts,recolorAttempts,"failed recolor must back off");
  recolor.pose.look={head:"old",color:"yellow"};now+=400;dress(cc2);assert.equal(attempts,recolorAttempts);
  recolor.pose.look={head:"new",color:"green"};dress(cc2);assert.equal(attempts,recolorAttempts+1);
  const fixed={wrapper:{},parts:{head:"new"}};resolveMake(fixed);await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.get(cc2.key).inst,fixed);assert.equal(cc2.host.userData.figure.visible,false);
  undress(cc2.key);recolor.pose.look={head:"old",color:"green"};dress(cc2);assert.equal(attempts,recolorAttempts+1);
  now+=10000;dress(cc2);assert.equal(attempts,recolorAttempts+2);
  const retryRig={wrapper:{},parts:{head:"old"}};resolveMake(retryRig);await Promise.resolve();await Promise.resolve();
  assert.equal(dressed.get(cc2.key).inst,retryRig);removePeer(recolor);removePeer(other);
  assert.equal(dressed.size,0);assert.equal(loading.size,0);

 })();`);
 await run(assert);
}

async function checkWardrobeSave(source){
 const pStart=source.indexOf("function persist(){"),pEnd=source.indexOf("const playerClip",pStart);
 const start=source.indexOf("async()=>{ok.disabled=true;const done=await apply(draft);"),end=source.indexOf(',"aw-ok");',start);
 if(pStart<0||pEnd<0||start<0||end<0)throw Error("wardrobe save not found");
 const run=new Function("assert",`return (async()=>{
  const KEY="profile",INTRO="intro",profile={head:"new"},draft=profile,L=(ko,en)=>en;
  let fail="",saved="old",marker="",wavePending=0,done=true;
  const localStorage={setItem(k,v){if(k===fail)throw Error("quota");if(k===KEY)saved=v;else marker=v;}};
  const apply=async()=>done,dialog={open:true,returnValue:"",close(v){this.open=false;this.returnValue=v;}},ok={disabled:false,isConnected:true},msg={textContent:""};
  `+source.slice(pStart,pEnd)+"\nconst confirm="+source.slice(start,end)+`;
  fail=KEY;await confirm();assert.equal(dialog.open,true,"failed profile write must leave wardrobe open");assert.equal(saved,"old");assert.equal(wavePending,0);assert.equal(ok.disabled,false);assert.match(msg.textContent,/Could not save/);
  fail=INTRO;await confirm();assert.equal(dialog.open,false,"optional marker failure must not misreport a successful save");assert.equal(saved,JSON.stringify(profile));assert.equal(dialog.returnValue,"ok");assert.equal(wavePending,1.6);assert.equal(marker,"");
  dialog.open=true;wavePending=0;done=false;fail="";await confirm();assert.equal(dialog.open,true);assert.equal(wavePending,0);assert.match(msg.textContent,/Could not load/);
 })();`);
 await run(assert);
}

function checkDriverProxyLifecycle(source){
 // Run the production driver-seat frame branch and pool release.
 const start=source.indexOf(" function release(inst){"),end=source.indexOf("\n function play(",start);
 const helperStart=source.indexOf(" function clearDriverSeat(inst){");
 const a=source.indexOf("    const V=K.vehicles,car="),b=source.indexOf("    const name=playerFrameClip",a);
 if([start,end,a,b].some(i=>i<0))throw Error("driver seat functions not found");
 const run=new Function("assert",`
 const pool=new Map(),restoreSeat=()=>{},restoreStride=()=>{},restoreLookHead=()=>{},wearProps=()=>{},dropOwnedAppearance=()=>{},play=()=>{},tick=()=>{},sit=()=>{},dt=.05;
 const K={vehicles:{}},host={};let player;
 const makeCar=()=>{const mesh={scale:{y:1},userData:{seat:{x:0,y:1.6,z:0}},add(w){w.parent=this;}};
  return {mesh,mode:"player",type:"sedan",occupant:{visible:true,children:[{visible:true},{visible:false}]}};};
 const makeRig=()=>({key:"rig",height:1.75,minY:0,wrapper:{parent:host,position:{set(){}},scale:{y:1},rotation:{set(){}},removeFromParent(){this.parent=null;}},mixer:{stopAllAction(){},uncacheRoot(){}},pieces:[]});
 const fit=()=>{},attachPlayer=p=>{p.wrapper.parent=host;};
 `+source.slice(helperStart<0?start:helperStart,end)+`
 const frame=()=>{`+source.slice(a,b)+`};
 const car=makeCar();player=makeRig();K.vehicles.active=car;
 frame();assert.equal(player.wrapper.parent,car.mesh);assert.equal(car.occupant.children[0].visible,false);
 release(player);assert.equal(car.occupant.children[0].visible,true,"outfit swap must restore old driver immediately");
 assert.equal(car.occupant.children[1].visible,false,"previously hidden proxy parts stay hidden");
 assert.equal(player.seatCar,null,"pooled rigs cannot keep a vehicle reference");
 assert.equal(player.driverVisibility,null,"pooled rigs cannot keep proxy references");
 player=pool.get("rig").pop();K.vehicles.active=car;frame();assert.equal(player.wrapper.parent,car.mesh,"reused outfit must be reattached");
 const added={visible:true};car.occupant.children.push(added);frame();assert.equal(added.visible,false);
 K.vehicles.active=null;frame();assert.equal(player.wrapper.parent,host);assert.equal(added.visible,true);
 assert.equal(car.occupant.children[0].visible,true);assert.equal(car.occupant.children[1].visible,false);assert.equal(player.seatCar,null);
 const car2=makeCar();K.vehicles.active=car;frame();K.vehicles.active=car2;frame();
 assert.equal(car.occupant.children[0].visible,true);assert.equal(car2.occupant.children[0].visible,false);assert.equal(player.wrapper.parent,car2.mesh);
 player.wrapper.parent=host;frame();assert.equal(player.wrapper.parent,car2.mesh);
 K.vehicles.passenger={};frame();assert.equal(car2.occupant.children[0].visible,true);assert.equal(car2.occupant.children[1].visible,false);assert.equal(player.wrapper.parent,host);
 K.vehicles.passenger=null;K.vehicles.active=null;K.vehicles.transition={vehicle:car,phase:"close"};frame();assert.equal(player.wrapper.parent,car.mesh);
 K.vehicles.transition=null;frame();assert.equal(player.wrapper.parent,host);assert.equal(car.occupant.children[0].visible,true);
 `);
 run(assert);
}

function checkAvatarRelease(source){
 const start=source.indexOf(" function clearDriverSeat(inst){"),end=source.indexOf("\n function play(",start);
 if(start<0||end<0)throw Error("avatar release not found");
 const helper=source.slice(source.indexOf(" function dropOwnedAppearance("),source.indexOf(" function paint("));
 const restore=source.slice(source.indexOf(" function restoreSeat("),source.indexOf(" function sit("))+source.slice(source.indexOf(" function restoreLookHead("),source.indexOf(" function lookHead("))+source.slice(source.indexOf(" function restoreStride("),source.indexOf(" function aim("));
 const pool=new Map(),release=new Function("pool","wearProps",helper+restore+source.slice(start,end)+"\nreturn release;")(pool,()=>{});
 let disposed=0,uncached=0;
 const make=(key,withHair)=>({key,clip:"walk",model:{},mixer:{stopAllAction(){},uncacheRoot(){uncached++;}},wrapper:{removeFromParent(){},rotation:{set(){}},position:{set(){}}},pieces:[{mesh:{skeleton:{dispose(){disposed++;}}}},...(withHair?[{mesh:{isMesh:true}}]:[]),{mesh:{skeleton:{dispose(){disposed++;}}}}]});
 for(let i=0;i<4;i++)release(make("hair",true));
 assert.equal(pool.get("hair").length,4);assert.equal(disposed,0);
 release(make("hair",true)); // a swapped hairstyle is a plain Mesh, without a skeleton
 assert.equal(pool.get("hair").length,4);assert.equal(disposed,2);assert.equal(uncached,1);
 for(let i=0;i<5;i++)release(make("plain",false));
 assert.equal(pool.get("plain").length,4);assert.equal(disposed,4);assert.equal(uncached,2);
 // A long walk or repeated outfit changes create many distinct keys.
 // Four per key alone did not cap retained skeletons and mixers.
 for(let i=0;i<80;i++)release(make("outfit-"+i,true));
 assert.equal([...pool.values()].reduce((n,l)=>n+l.length,0),24,"total idle rig budget");
 assert.equal(pool.size,18,"only accepted outfit keys should be retained");
 assert.equal(disposed,132);assert.equal(uncached,66);
 // Empty buckets left by a pool hit must not grow without bound.
 pool.get("hair").splice(0);release(make("new-look",true));
 assert(!pool.has("hair"));assert.equal(pool.get("new-look").length,1);
 assert.equal([...pool.values()].reduce((n,l)=>n+l.length,0),21);

}

function checkOwnedAppearance(source){
 const paintStart=source.indexOf(" function paint(inst,p){"),helperStart=source.indexOf(" function dropOwnedAppearance("),end=source.indexOf("\n // 캐릭터 하나에 소품",paintStart);
 if(paintStart<0||end<0)throw Error("avatar paint not found");
 let tieDisposed=0,badgeDisposed=0,sharedDisposed=0,detached=0;
 const shared={dispose(){sharedDisposed++;}};
 const group=children=>({children,removeFromParent(){detached++;}});
 const tieGroup=()=>group([1,2,3].map(()=>({geometry:{dispose(){tieDisposed++;}},material:shared})));
 const varsityBadge=()=>group([{geometry:shared,material:{map:shared,dispose(){badgeDisposed++;}}}]);
 const code=source.slice(helperStart<0?paintStart:helperStart,end);
 const paint=new Function("hairHexOf","tieGroup","varsityBadge","schoolColor",code+"\nreturn paint;")(()=>"#111111",tieGroup,varsityBadge,()=>"#123456");
 const inst={pieces:[],headFrame:{uuid:"head",add(){}},chestSpot:{},chestBone:{add(){}},model:{getObjectByName(){return null;}}};
 const p={colors:{top:"#112233"},tie:1,varsity:true,face:0};
 paint(inst,p);assert.equal(tieDisposed,0);assert.equal(badgeDisposed,0);
 paint(inst,p);assert.equal(detached,0,"unchanged appearance must retain its attachments");
 paint(inst,{...p,tie:2,colors:{top:"#223344"}});assert.equal(tieDisposed,3,"old hairstyle geometry must be released");assert.equal(badgeDisposed,1,"old patch material must be released");
 paint(inst,{...p,tie:0,varsity:false});assert.equal(tieDisposed,6);assert.equal(badgeDisposed,2);assert.equal(inst.tieObj,null);assert.equal(inst.badge,null);assert.equal(sharedDisposed,0,"shared geometry/material/texture must survive");
 for(let i=0;i<40;i++){paint(inst,{...p,tie:1,varsity:true});paint(inst,{...p,tie:0,varsity:false});}
 assert.equal(tieDisposed,126);assert.equal(badgeDisposed,42);assert.equal(sharedDisposed,0);
 const releaseStart=source.indexOf(" function clearDriverSeat(inst){"),releaseEnd=source.indexOf("\n function play(",releaseStart);
 const pool=new Map([["same",[{}, {}, {}, {}]]]);
 const restore=source.slice(source.indexOf(" function restoreSeat("),source.indexOf(" function sit("))+source.slice(source.indexOf(" function restoreLookHead("),source.indexOf(" function lookHead("))+source.slice(source.indexOf(" function restoreStride("),source.indexOf(" function aim("));
 const release=new Function("pool","wearProps",source.slice(helperStart,paintStart)+restore+source.slice(releaseStart,releaseEnd)+"\nreturn release;")(pool,()=>{});
 const spare={...inst,key:"spare",tieObj:tieGroup(),badge:varsityBadge(),mixer:{stopAllAction(){},uncacheRoot(){}},wrapper:{removeFromParent(){},rotation:{set(){}},position:{set(){}}}};
 release(spare);assert.equal(tieDisposed,126,"pooled attachment remains owned by pooled rig");assert.equal(badgeDisposed,42);
 const rejected={...spare,key:"same",tieObj:tieGroup(),badge:varsityBadge()};
 release(rejected);assert.equal(tieDisposed,129);assert.equal(badgeDisposed,43);assert.equal(rejected.tieObj,null);assert.equal(rejected.badge,null);assert.equal(sharedDisposed,0);
}
function checkCameraPointerOwnership(source){
 const a=source.indexOf('    const cv = K.renderer.domElement; let drag'),b=source.indexOf('    cv.addEventListener("wheel"',a);
 if(a<0||b<0)throw Error("camera pointer handlers not found");
 const run=new Function("assert",`const handlers={},captures=[],P={cam:{yaw:0}};let punches=0,tilts=0,fail=false;
 const cv0={addEventListener(n,f){handlers[n]=f;},setPointerCapture(id){if(fail)throw Error("inactive pointer");captures.push(id);}};
 const K={renderer:{domElement:cv0}},tilt=()=>tilts++,punch=()=>punches++;
 `+source.slice(a,b)+`
 const send=(type,id,x=0,opts={})=>handlers[type]?.({pointerId:id,pointerType:"mouse",button:0,clientX:x,clientY:0,...opts});
 send("pointerdown",1);send("pointerdown",2,100,{pointerType:"pen"});
 assert.equal(captures.join(","),"1","another pointer cannot steal camera ownership");
 send("lostpointercapture",2);assert.equal(drag?.id,1,"unrelated capture loss cannot cancel a drag");
 send("pointermove",2,300);assert.equal(P.cam.yaw,0);
 send("pointermove",1,20);assert.equal(P.cam.yaw,-.1);assert.equal(tilts,1);
 send("pointerup",2);assert.equal(drag?.id,1);assert.equal(punches,0);
 send("pointerup",1,20);assert.equal(drag,null);assert.equal(punches,0,"drag is not a punch");
 send("pointerdown",3);send("pointercancel",3);assert.equal(drag,null);send("pointerup",3);assert.equal(punches,0,"cancelled press is not a punch");
 send("pointerdown",4);send("lostpointercapture",4);assert.equal(drag,null);send("pointerup",4);assert.equal(punches,0);
 fail=true;send("pointerdown",5);assert.equal(drag,null,"capture failure must not latch the camera");fail=false;
 send("pointerdown",6);send("pointerup",6);assert.equal(punches,1,"fresh click still punches");assert.equal(drag,null);
 send("pointerdown",7,0,{pointerType:"touch"});send("pointerdown",8,0,{button:2});assert.equal(drag,null);
 assert.equal(captures.join(","),"1,3,4,6");
 `);run(assert);
}

function checkStickCaptureFailure(source){
 const a=source.indexOf('    stick.addEventListener("pointerdown"'),b=source.indexOf("    const tp = new Map()",a);
 if(a<0||b<0)throw Error("joystick handlers not found");
 const run=new Function("assert",`const handlers={},captures=[],knob={style:{transform:""}};
 let sid=null,sv={x:0,y:0},fail=true,inputs=0;
 const stick={addEventListener(n,f){handlers[n]=f;},setPointerCapture(id){if(fail)throw Error("inactive pointer");captures.push(id);},getBoundingClientRect(){return {left:0,top:0,width:100,height:100};}};
 const recordInput=()=>inputs++;
 `+source.slice(a,b)+`
 const send=(type,id,x=50,y=0)=>handlers[type]({pointerId:id,button:0,clientX:x,clientY:y,timeStamp:0});
 assert.doesNotThrow(()=>send("pointerdown",1),"failed capture must not throw");
 assert.equal(sid,null,"failed capture must not own the joystick");assert.equal(inputs,0);assert.equal(knob.style.transform,"");
 assert.equal(sv.x,0);assert.equal(sv.y,0);
 fail=false;send("pointerdown",2);assert.equal(sid,2);assert.equal(sv.y,-1);assert.equal(inputs,1);
 send("pointerdown",3);send("pointermove",3,100,50);send("pointercancel",3);assert.equal(sid,2);assert.equal(sv.y,-1);
 send("pointermove",2,100,50);assert.equal(sv.x,1);assert.equal(sv.y,0);
 send("lostpointercapture",2);assert.equal(sid,null);assert.equal(sv.x,0);assert.equal(sv.y,0);assert.equal(knob.style.transform,"");
 send("pointerdown",4);send("pointerup",4);assert.equal(sid,null);assert.equal(captures.join(","),"2,4");
 `);run(assert);
}

function checkTouchCameraGestures(source){
 const a=source.indexOf("    const tp = new Map(); let pinch = 0;"),b=source.indexOf("    function clearInput()",a);
 if(a<0||b<0)throw Error("touch camera handlers not found");
 const run=new Function("assert",`const handlers={},P={cam:{yaw:0}},zooms=[],tilts=[];let freeLook=0;
 const cv={addEventListener(n,f){handlers[n]=f;}},zoom=f=>zooms.push(f),tilt=y=>tilts.push(y);
 `+source.slice(a,b)+`
 const t=(identifier,clientX,clientY=0)=>({identifier,clientX,clientY});
 const send=(type,...changedTouches)=>handlers[type]({changedTouches});
 const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,actual+" != "+expected);
 send("touchstart",t(1,0));send("touchmove",t(1,10));near(P.cam.yaw,-.06);assert.equal(tilts.length,1);
 send("touchstart",t(2,110));send("touchmove",t(2,130));near(zooms[0],100/120);
 send("touchstart",t(3,200));send("touchmove",t(1,20),t(2,140),t(3,220,10));
 near(P.cam.yaw,-.06);assert.equal(tilts.length,1,"extra fingers must not rotate the camera");assert.equal(zooms.length,1);
 assert.equal(tp.get(1).x,20);assert.equal(tp.get(2).x,140);
 send("touchend",t(3,220));near(pinch,120);
 send("touchmove",t(2,160));assert.equal(zooms.length,2);near(zooms[1],120/140);
 send("touchcancel",t(2,160));assert.equal(pinch,0);
 send("touchmove",t(1,30));near(P.cam.yaw,-.12);assert.equal(tilts.length,2);
 send("touchstart",t(4,30));assert.equal(pinch,0);send("touchmove",t(4,40));assert.equal(zooms.length,2);near(pinch,10);
 send("touchmove",t(4,50));near(zooms[2],.5);
 send("touchmove",t(4,30));assert.equal(pinch,0);
 send("touchmove",t(4,10));assert.equal(zooms.length,3,"crossing fingers resets the zoom baseline");near(pinch,20);
 send("touchend",t(99,0));near(pinch,20);
 tp.clear();pinch=0;send("touchmove",t(1,500),t(4,500));near(P.cam.yaw,-.12);assert.equal(zooms.length,3);assert.equal(tp.size,0);
 send("touchstart",t(5,0));send("touchmove",t(5,10));near(P.cam.yaw,-.18);send("touchend",t(5,10));assert.equal(tp.size,0);
 `);run(assert);
}

function checkVehicleControlCapture(source){
 const a=source.indexOf('    const fleetKeys ='),b=source.indexOf('    function punch()',a);
 const c=source.indexOf('    const strike ='),d=source.indexOf('    const tp =',c);
 if([a,b,c,d].some(x=>x<0))throw Error("vehicle control handlers not found");
 const check=new Function("assert",`const vehicle={modelId:"roadster"},special={lift:false,boost:false};let roofToggles=0;
 const K={vehicles:{active:vehicle,transition:null,setSpecial(c,on){special[c]=on;if(c==="roof"&&on)roofToggles++;}}};
 const make=(fleet)=>({dataset:{fleet},events:{},style:{},fail:false,captures:[],contains(target){return target===this;},addEventListener(n,f){(this.events[n]??=[]).push(f);},setPointerCapture(id){if(this.fail)throw Error("inactive pointer");this.captures.push(id);},fire(n,id,button=0,detail=1){for(const f of this.events[n]||[])f({pointerId:id,button,detail,clientX:50,clientY:10,timeStamp:0});},getBoundingClientRect(){return {left:0,top:0,width:100,height:100};}});
 const strikeEl=make(),lift=make("lift"),boost=make("boost"),roof=make("roof"),act=make(),stick=make(),knob={style:{}};
 const jumpEl=make(),tryJump=()=>{};
 let sid=null,sv={x:0,y:0};const touchy=true,docEvents={},document={getElementById(id){return id==="b-punch"?strikeEl:id==="b-jump"?jumpEl:act;},querySelectorAll(){return [lift,boost,roof];},addEventListener(n,f){docEvents[n]=f;}};
 let punches=0,interactions=0;
 const punch=()=>{punches++;},interact=()=>{interactions++;},recordInput=()=>{};
 `+source.slice(a,b)+source.slice(c,d)+`
 // A failed capture must not throw from the DOM event handler, acquire control, or stop retry.
 strikeEl.fail=true;strikeEl.fire("pointerdown",10);assert.equal(touchBrake,false);assert.equal(brakePointer,null);
 strikeEl.fail=false;strikeEl.fire("pointerdown",11,2);assert.equal(touchBrake,false);assert.equal(strikeEl.captures.length,0);
 strikeEl.fire("pointerdown",12);assert.equal(touchBrake,true);assert.equal(brakePointer,12);
 strikeEl.fire("pointercancel",13);assert.equal(touchBrake,true);strikeEl.fire("lostpointercapture",12);assert.equal(touchBrake,false);assert.equal(brakePointer,null);
 for(const [name,el] of [["lift",lift],["boost",boost]]){
  el.fail=true;el.fire("pointerdown",20);assert.equal(special[name],false);assert.equal(fleetTouch.has(name),false);
  el.fail=false;el.fire("pointerdown",21,2);assert.equal(special[name],false);assert.equal(el.captures.length,0);
  el.fire("pointerdown",22);assert.equal(special[name],true);assert.equal(fleetTouch.get(name).id,22);
  el.fire("pointerup",23);assert.equal(special[name],true);el.fire("lostpointercapture",22);assert.equal(special[name],false);assert.equal(fleetTouch.has(name),false);
  el.fire("pointerdown",24);assert.equal(special[name],true);
  K.vehicles.transition={};syncFleetSpecials(vehicle,K.vehicles.transition);assert.equal(special[name],false);assert.equal(fleetTouch.has(name),false);K.vehicles.transition=null;
 }
 // The roof toggle is a discrete action, unlike the held lift/boost controls.
 const car={modelId:"sl63"},other={modelId:"sl63"};
 K.vehicles.active=car;
 roof.fire("pointerdown",40);roof.fire("pointerup",40);actionPresses.clear();roof.fire("click",40);
 assert.equal(roofToggles,0,"late roof click after input clear must be ignored");
 roof.fire("pointerdown",41);roof.fire("pointerup",41);K.vehicles.active=other;roof.fire("click",41);
 assert.equal(roofToggles,0,"a click from the previous car must not toggle the current one");
 K.vehicles.active=car;roof.fire("pointerdown",42);roof.fire("pointerup",42);K.vehicles.transition={};roof.fire("click",42);
 assert.equal(roofToggles,0,"roof must not change during transition");
 roof.fire("click",0,0,0);assert.equal(roofToggles,0,"keyboard activation during transition is blocked");
 K.vehicles.transition=null;roof.fire("pointerdown",43);roof.fire("pointercancel",43);roof.fire("click",43);
 assert.equal(roofToggles,0,"cancelled pointer cannot toggle roof");
 roof.fire("pointerdown",44,2);roof.fire("pointerup",44,2);roof.fire("click",44,2);
 assert.equal(roofToggles,0,"secondary button cannot toggle roof");
 roof.fire("pointerdown",45);roof.fire("pointerup",45);roof.fire("lostpointercapture",45);roof.fire("click",45);
 assert.equal(roofToggles,1,"normal physical click toggles once");roof.fire("click",45);assert.equal(roofToggles,1,"duplicate click ignored");
 roof.fire("click",0,0,0);assert.equal(roofToggles,2,"native keyboard activation still toggles");
 K.vehicles.active=vehicle;roof.fire("click",0,0,0);assert.equal(roofToggles,2,"other model cannot toggle");
 K.vehicles.active=null;roof.fire("click",0,0,0);assert.equal(roofToggles,2,"no vehicle cannot toggle");
 K.vehicles.active=car;
 // A mouse release over a different element never reaches the pressed button.
 roof.fire("pointerdown",51);
 docEvents.pointerup?.({type:"pointerup",pointerId:51,target:act});
 roof.fire("pointerdown",52);roof.fire("pointerup",52);roof.fire("click",52);
 assert.equal(roofToggles,3,"release outside must not lock the next physical press");
 roof.fire("pointerdown",53);
 docEvents.pointercancel?.({type:"pointercancel",pointerId:53,target:act});
 roof.fire("pointerdown",54);roof.fire("pointerup",54);roof.fire("click",54);
 assert.equal(roofToggles,4,"cancel outside must unlock the next press");
 roof.fire("pointerdown",55);
 docEvents.pointerup?.({type:"pointerup",pointerId:99,target:act});
 docEvents.pointerup?.({type:"pointerup",pointerId:55,target:roof});
 roof.fire("pointerup",55);roof.fire("click",55);
 assert.equal(roofToggles,5,"inside release and unrelated pointer must preserve a normal click");
 // The same mobile button changes from brake to punch after exiting.
 K.vehicles.active=vehicle;strikeEl.fire("pointerdown",60);
 K.vehicles.active=null;syncTouchBrake(null,null);
 strikeEl.fire("pointerup",60);strikeEl.fire("click",60);
 assert.equal(punches,0,"a brake press must not punch after exit");
 strikeEl.fire("pointerdown",61);strikeEl.fire("pointerup",61);strikeEl.fire("click",61);
 assert.equal(punches,1,"fresh foot punch still works");
 K.vehicles.active=vehicle;strikeEl.fire("click",0,0,0);
 assert.equal(punches,1,"native brake activation must not punch");
 K.vehicles.active=null;strikeEl.fire("click",0,0,0);
 assert.equal(punches,2,"native foot activation still works");
 // The interaction button must not turn an old boarding intent into an exit.
 act.fire("pointerdown",62);K.vehicles.active=vehicle;act.fire("pointerup",62);act.fire("click",62);
 assert.equal(interactions,0,"foot press cannot exit a newly boarded vehicle");
 act.fire("pointerdown",63);K.vehicles.active=other;act.fire("pointerup",63);act.fire("click",63);
 assert.equal(interactions,0,"old vehicle press cannot exit another vehicle");
 act.fire("pointerdown",64);act.fire("pointerup",64);act.fire("click",64);
 assert.equal(interactions,1,"fresh exit action still works");
 K.vehicles.transition={};act.fire("click",0,0,0);
 assert.equal(interactions,1,"transition blocks native interaction");
 K.vehicles.transition=null;K.vehicles.active=null;K.waterbirds={possessed:false};
 strikeEl.fire("pointerdown",65);K.waterbirds.possessed=true;strikeEl.fire("pointerup",65);strikeEl.fire("click",65);
 assert.equal(punches,2,"foot press cannot honk in goose mode");
 strikeEl.fire("pointerdown",66);strikeEl.fire("pointerup",66);strikeEl.fire("click",66);
 assert.equal(punches,3,"fresh goose action still works");
 act.fire("pointerdown",67);K.waterbirds.possessed=false;act.fire("pointerup",67);act.fire("click",67);
 assert.equal(interactions,1,"goose mission press cannot become foot interaction");
 act.fire("click",0,0,0);assert.equal(interactions,2,"native foot interaction still works");
 K.vehicles.active=vehicle;
 stick.fire("pointerdown",30,2);assert.equal(sid,null);assert.equal(stick.captures.length,0);
 stick.fail=true;stick.fire("pointerdown",31);assert.equal(sid,null);
 stick.fail=false;stick.fire("pointerdown",32);assert.equal(sid,32);assert.equal(sv.y,-.8);
 stick.fire("pointercancel",32);assert.equal(sid,null);assert.equal(sv.y,0);
 `);
 check(assert);
}


function checkKeyboardBrakeOwnership(source){
 const a=source.indexOf('    const fleetKeys ='),b=source.indexOf('    function punch()',a);
 const c=source.indexOf('    function tryJump()',b),d=source.indexOf('    const cv =',c);
 const brake=source.match(/K\.vehicles\.drive\(dt, clamp\(input\.x\), clamp\(-input\.z\), (.*)\);/);
 if([a,b,c,d].some(i=>i<0)||!brake)throw Error("keyboard brake handlers not found");
 const run=new Function("assert",`
 const car={modelId:"sl63"},other={modelId:"sedan"},roadster={modelId:"roadster"};
 const special={};const K={vehicles:{active:car,transition:null,setSpecial(k,v){special[k]=v;}},combat:{},emit(){}};
 const P={jumping:false},card={hidden:true},document={querySelector(){return null;}};
 const keys={},handlers={};let jumpVelocity=0,touchBrake=false;
 const addEventListener=(name,fn)=>{handlers[name]=fn;};
 const recordInput=()=>{},interact=()=>{},toggleGoose=()=>{},punch=()=>{};
 `+source.slice(a,b)+source.slice(c,d)+`
 const press=(repeat=false)=>handlers.keydown({code:"Space",repeat,target:{matches:()=>false,closest:()=>null},preventDefault(){},timeStamp:0});
 const release=()=>handlers.keyup({code:"Space",timeStamp:0});
 const braking=vehicle=>!!(`+brake[1]+`);
 press();assert.equal(braking(car),true,"fresh Space brakes the current car");
 K.vehicles.active=null;K.vehicles.transition={};syncFleetSpecials(null,K.vehicles.transition);
 assert.equal(keys.Space,true,"physical key remains held");
 K.vehicles.transition=null;K.vehicles.active=other;syncFleetSpecials(other,null);
 assert.equal(braking(other),false,"held Space from previous car must not brake a newly boarded car");
 press(true);assert.equal(braking(other),false,"autorepeat must not acquire a new car");
 release();press();assert.equal(braking(other),true,"fresh press brakes the new car");
 release();assert.equal(braking(other),false);
 K.vehicles.active=roadster;press();assert.equal(braking(roadster),false,"roadster Space is lift, not brake");assert.equal(special.lift,true);
 release();assert.equal(special.lift,false);
 K.vehicles.active=null;press();assert.equal(jumpVelocity,5.2,"foot Space still jumps");
 K.vehicles.active=car;syncFleetSpecials(car,null);assert.equal(braking(car),false,"foot Space must not brake");
 touchBrake=true;assert.equal(braking(car),true,"touch brake unchanged");
 `);
 run(assert);
}

function checkPlayerControlInput(source){
 const start=source.indexOf('    Object.defineProperty(P, "hasControlInput"'),end=source.indexOf("\n    // Chat and other",start);
 if(start<0||end<0)throw Error("player control input getter not found");
 const check=new Function("assert",`const P={},keys={},tp=new Map();let sid=null,drag=null;
 `+source.slice(start,end)+`
 assert.equal(P.hasControlInput,false);
 for(const key of ["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowLeft","ArrowDown","ArrowRight"]){
  keys[key]=true;assert.equal(P.hasControlInput,true,key);keys[key]=false;assert.equal(P.hasControlInput,false);
 }
 keys.KeyW=keys.KeyS=true;assert.equal(P.hasControlInput,true,"opposing directions remain held");keys.KeyW=keys.KeyS=false;
 sid=0;assert.equal(P.hasControlInput,true,"stationary joystick contact");sid=null;
 drag={id:1};assert.equal(P.hasControlInput,true,"mouse camera contact");drag=null;
 tp.set(0,{});assert.equal(P.hasControlInput,true,"touch camera contact");tp.clear();
 assert.equal(P.hasControlInput,false);keys.KeyL=true;assert.equal(P.hasControlInput,false,"unrelated keys do not defer intro");
 `);
 check(assert);
}

function checkAvatarIntro(source){
 const a=source.indexOf("  function open(first){"),b=source.indexOf("\n  if(K.dock?.section)",a);
 const c=source.indexOf("  function firstRunTick(dt){"),d=source.indexOf("\n\n  if(classic)return;",c);
 if([a,b,c,d].some(x=>x<0))throw Error("avatar intro handlers not found");
 const run=new Function("assert",`const K={vehicles:{},waterbirds:{},gooseCinema:{},combat:{}},P={cam:{yaw:1,dist:8},yaw:2,pos:{x:0,z:0},speed:0,clearInput(){}};
 const SSL=[],parts=new Map([["x",{}]]),classic=false,INTRO="intro",L=(a,b)=>a;
 let draft=null,before=null,camBefore=null,styleBefore=null,rollbackProfile=null,profile={head:"old"},initialProfile=null,status="ready",firstRun=true,waited=0,marks=0,opens=0;
 const localStorage={setItem(k,v){assert.equal(k,INTRO);assert.equal(v,"1");marks++;}};
 let chatVisible=false,socialVisible=false,inviteVisible=false,dockVisible=false,noteWriteVisible=false,noteCardVisible=false,noteReplyVisible=false;
 const document={activeElement:null,querySelector(selector){return selector==="#campus-chat:not([hidden])"?(chatVisible?{}:null):selector==="#campus-social:not([hidden])"?(socialVisible?{}:null):selector==="#dk-panel:not([hidden])"?(dockVisible?{}:null):selector==="#campus-note-write:not([hidden]), #campus-note:not([hidden]) .cn-reform:not([hidden])"?(noteWriteVisible||noteCardVisible&&noteReplyVisible?{}:null):(dialog.open?dialog:null);},getElementById(id){return id==="loading"?null:id==="cf-invite"?(inviteVisible?{}:null):{hidden:id==="card"};}};
 const dialog={open:false,returnValue:"",querySelector(){return {};},showModal(){this.open=true;opens++;}};
 const structuredClone=p=>({...p}),normalize=structuredClone,stageOpen=()=>{},render=()=>{};
 `+source.slice(a,b)+source.slice(c,d)+`
 const cases=[[P,"hasControlInput",true],[P,"speed",7.5],[P,"jumping",true],[K.vehicles,"active",{}],[K.vehicles,"transition",{}],[K.waterbirds,"possessed",{}],[K.gooseCinema,"active",true],[K.combat,"down",true],[K.combat,"recovering",true]];
 for(const [obj,key,val] of cases){obj[key]=val;firstRunTick(1);assert.equal(dialog.open,false,"intro must not interrupt "+key);assert.equal(firstRun,true);assert.equal(waited,0);delete obj[key];}
 // The non-native play-mode dialog can own the UI even when its input is not focused.
 firstRunTick(.79);K.play={asking:true};firstRunTick(.02);
 assert.equal(dialog.open,false,"startup mode choice must not be covered by wardrobe");
 assert.equal(waited,0);assert.equal(firstRun,true);assert.equal(marks,0);
 firstRunTick(1);open(false);
 assert.equal(dialog.open,false,"manual wardrobe must also defer while startup choice is pending");
 assert.equal(waited,0);assert.equal(firstRun,true);assert.equal(marks,0);
 K.play.asking=false;firstRunTick(.7);
 assert.equal(dialog.open,false,"require a fresh idle interval after mode choice");
 K.play.asking=true;firstRunTick(.01);K.play.asking=false;assert.equal(waited,0);
 // A stationary punch or hit reaction can start just before the idle deadline.
 firstRunTick(.79);K.combat.reacting=true;firstRunTick(.02);
 assert.equal(dialog.open,false,"intro must not cancel an ongoing punch or hit reaction");assert.equal(waited,0);assert.equal(firstRun,true);assert.equal(marks,0);
 firstRunTick(.5);assert.equal(dialog.open,false,"remain deferred throughout combat reaction");assert.equal(waited,0);
 K.combat.reacting=false;firstRunTick(.7);assert.equal(dialog.open,false,"require a fresh idle interval after combat");
 K.combat.reacting=true;firstRunTick(.01);K.combat.reacting=false;assert.equal(waited,0);
 // Chat is non-modal; on mobile its panel can be open without input focus.
 firstRunTick(.7);chatVisible=true;firstRunTick(.2);
 assert.equal(dialog.open,false,"intro must not steal chat focus");assert.equal(waited,0);assert.equal(firstRun,true);
 firstRunTick(1);assert.equal(dialog.open,false,"intro must not cover open mobile chat");
 chatVisible=false;
 // The friends/social panel is non-modal, and friend requests and room invites share
 // an expiring alertdialog. They must remain actionable even with no text input focus.
 firstRunTick(.79);socialVisible=true;firstRunTick(.02);
 assert.equal(dialog.open,false,"intro must not cover the open friends panel");
 assert.equal(waited,0);assert.equal(firstRun,true);assert.equal(marks,0);
 firstRunTick(1);assert.equal(dialog.open,false);
 socialVisible=false;firstRunTick(.79);inviteVisible=true;firstRunTick(.02);
 assert.equal(dialog.open,false,"intro must not cover a pending friend request or room invitation");
 assert.equal(waited,0);assert.equal(firstRun,true);assert.equal(marks,0);
 firstRunTick(1);assert.equal(dialog.open,false);
 inviteVisible=false;firstRunTick(.79);
 assert.equal(dialog.open,false,"require a fresh idle interval after the invitation closes");
 socialVisible=true;firstRunTick(.01);socialVisible=false;assert.equal(waited,0);
 firstRunTick(.79);dockVisible=true;firstRunTick(.02);
 assert.equal(dialog.open,false,"intro must not dismiss the open category menu");
 assert.equal(waited,0);assert.equal(firstRun,true);assert.equal(marks,0);
 firstRunTick(1);assert.equal(dialog.open,false);
 dockVisible=false;firstRunTick(.79);assert.equal(dialog.open,false,"require a fresh idle interval after menu closes");
 dockVisible=true;firstRunTick(.01);dockVisible=false;assert.equal(waited,0);
 // Notes defer focus by 30ms. The visible form, not just activeElement,
 // must block the automatic wardrobe in the intervening animation frame.
 firstRunTick(.79);noteWriteVisible=true;firstRunTick(.02);
 assert.equal(dialog.open,false,"intro must not cover the note composer before its delayed focus");
 assert.equal(waited,0);assert.equal(firstRun,true);assert.equal(marks,0);
 firstRunTick(1);assert.equal(dialog.open,false);
 noteWriteVisible=false;firstRunTick(.79);assert.equal(dialog.open,false,"fresh idle interval after note closes");
 noteCardVisible=true;noteReplyVisible=true;firstRunTick(.02);
 assert.equal(dialog.open,false,"intro must not cover the note reply before its delayed focus");
 assert.equal(waited,0);assert.equal(firstRun,true);assert.equal(marks,0);
 firstRunTick(1);assert.equal(dialog.open,false);
 noteCardVisible=false;firstRunTick(.4);assert.equal(waited,.4,"hidden parent must not block intro");
 noteCardVisible=true;noteReplyVisible=false;firstRunTick(.39);
 assert.equal(dialog.open,false);assert.equal(waited,.79,"passive note card must not block intro");
 noteWriteVisible=true;firstRunTick(.01);noteWriteVisible=false;noteCardVisible=false;assert.equal(waited,0);
 for(const selector of ["input","textarea","select","[contenteditable=true]"]){
  document.activeElement={closest(s){return s.includes(selector)?this:null;}};
  firstRunTick(1);assert.equal(dialog.open,false,"intro must not interrupt "+selector);assert.equal(waited,0);assert.equal(firstRun,true);
 }
 document.activeElement=null;
 firstRunTick(.7);P.hasControlInput=true;firstRunTick(.2);
 assert.equal(dialog.open,false,"a held control against a wall must defer the wardrobe");assert.equal(waited,0);
 P.hasControlInput=false;
 firstRunTick(.5);assert.equal(dialog.open,false);P.speed=7.5;firstRunTick(.5);P.speed=0;
 firstRunTick(.5);assert.equal(dialog.open,false,"require a fresh idle interval");firstRunTick(.4);
 assert.equal(dialog.open,true);assert.equal(firstRun,false);assert.equal(marks,1);assert.equal(opens,1);
 // Manual opening before the delayed prompt must not trigger a second modal on close.
 dialog.open=false;camBefore=null;firstRun=true;waited=.7;open(false);
 assert.equal(dialog.open,true);assert.equal(firstRun,false);assert.equal(marks,2);
 dialog.open=false;camBefore=null;if(firstRun)firstRunTick(1);assert.equal(opens,2);
 `);
 run(assert);
}

async function checkWardrobeClose(source){
 const closeStart=source.indexOf('  dialog.addEventListener("close",()=>{'),closeEnd=source.indexOf("\n  function el(",closeStart);
 const openStart=source.indexOf("  function open(first){"),openEnd=source.indexOf("\n  if(K.dock?.section)",openStart);
 if(closeStart<0||closeEnd<0||openStart<0||openEnd<0)throw Error("wardrobe handlers not found");
 // Execute the real handlers with the browser's deferred close event modeled explicitly.
 const run=new Function("assert","clone",
 `return (async()=>{const K={},P={cam:{yaw:1,dist:8},yaw:2,pos:{x:0,z:0},clearInput(){}},SSL=[],parts=new Map([["x",{}]]),classic=false;
 let firstRun=false,draft=null,before=null,camBefore=null,styleBefore=null,rollbackProfile=null,profile={color:"old"},initialProfile=null,status="loading",closeHandler,stage=false,clears=0,restores=0;
 const document={querySelector(){return null;}};
 const dialog={open:false,returnValue:"",addEventListener(_,f){closeHandler=f;},showModal(){this.open=true;},close(v){this.open=false;this.returnValue=v;}};
 const structuredClone=clone,normalize=clone,stageOpen=()=>{stage=true;},stageClose=()=>{stage=false;clears++;},render=()=>{},setStyle=()=>{};
 let delayed=false;const queue=[];
 const apply=p=>{restores++;if(!delayed){profile=clone(p);return Promise.resolve(true);}
  return new Promise(resolve=>queue.push({p:clone(p),finish(ok){if(ok)profile=clone(p);resolve(ok);}}));};
 `+source.slice(closeStart,closeEnd)+source.slice(openStart,openEnd)+`
 open();assert.equal(dialog.open,true);assert.equal(P.cam.yaw,2);assert.equal(P.cam.dist,6);
 profile={color:"draft"};dialog.close("cancel");open();
 assert.equal(dialog.open,false,"reopen must wait for previous close event");
 closeHandler();await Promise.resolve();assert.equal(P.cam.yaw,1);assert.equal(P.cam.dist,8);assert.equal(profile.color,"old");assert.equal(stage,false);assert.equal(clears,1);
 open();assert.equal(dialog.open,true);assert.equal(stage,true);profile={color:"new"};dialog.close("ok");closeHandler();
 assert.equal(profile.color,"new");assert.equal(restores,1);assert.equal(P.cam.yaw,1);assert.equal(P.cam.dist,8);assert.equal(clears,2);
 closeHandler();assert.equal(clears,2,"duplicate close must not clean up again");
 open();assert.equal(dialog.open,true);closeHandler();assert.equal(stage,true);assert.equal(dialog.open,true);
 dialog.close("cancel");closeHandler();await Promise.resolve();assert.equal(stage,false);assert.equal(restores,2);assert.equal(P.cam.yaw,1);assert.equal(P.cam.dist,8);
 // A manual open while the initial saved character GLB is pending must keep the saved baseline.
 initialProfile={color:"saved"};profile=null;open();
 assert.equal(draft.color,"saved","show the saved outfit even before its GLB resolves");
 profile={color:"preview"};dialog.close("cancel");closeHandler();await Promise.resolve();
 assert.equal(profile.color,"saved","cancel must restore the initial saved outfit");assert.equal(restores,3);
 // Once a live profile exists, it takes precedence over the startup snapshot.
 profile={color:"confirmed"};open();assert.equal(draft.color,"confirmed");
 profile={color:"another"};dialog.close("cancel");closeHandler();await Promise.resolve();assert.equal(profile.color,"confirmed");assert.equal(restores,4);
 // A slow GLB rollback can outlast the native close event. Reopen before
 // the model returns, then cancel again without accepting either draft.
 delayed=true;open();profile={color:"draft-one"};dialog.close("cancel");closeHandler();
 assert.equal(queue.length,1);assert.equal(queue[0].p.color,"confirmed");assert.equal(profile.color,"draft-one");
 open();assert.equal(dialog.open,true);assert.equal(draft.color,"confirmed","reopening during rollback must not promote a cancelled draft");
 assert.equal(before.color,"confirmed");profile={color:"draft-two"};dialog.close("cancel");closeHandler();
 assert.equal(queue.length,2);assert.equal(queue[1].p.color,"confirmed");
 queue[0].finish(false);await Promise.resolve();
 open();assert.equal(draft.color,"confirmed","stale rollback completion must not clear a newer target");
 queue[1].finish(true);await Promise.resolve();assert.equal(profile.color,"confirmed");
 dialog.close("ok");closeHandler();delayed=false;profile={color:"fresh"};open();
 assert.equal(draft.color,"fresh","completed rollback must not override a newer live profile");
 // Failed rollback must not make an unconfirmed appearance the next baseline.
 delayed=true;profile={color:"cancelled"};dialog.close("cancel");closeHandler();
 assert.equal(queue[2].p.color,"fresh");queue[2].finish(false);await Promise.resolve();
 open();assert.equal(draft.color,"fresh","failed restoration must retain the confirmed baseline");
 profile={color:"another-cancelled"};dialog.close("cancel");closeHandler();
 assert.equal(queue[3].p.color,"fresh","cancel again must retry the original confirmed look");
 queue[3].finish(false);await Promise.resolve();
 open();assert.equal(draft.color,"fresh");
 // An explicit successful confirmation replaces even a failed rollback target.
 profile={color:"accepted"};dialog.close("ok");closeHandler();
 open();assert.equal(draft.color,"accepted","successful confirmation supersedes failed rollback");

 })();`);
 await run(assert,p=>JSON.parse(JSON.stringify(p)));
}

function checkLocalReaction(source,combatSource){
 const a=source.indexOf("  const playerClip="),b=source.indexOf("\n",a);
 const g=combatSource.indexOf("      get avatarReaction()"),h=combatSource.indexOf("\n      get hp()",g);
 const u=combatSource.indexOf("    const unavailable ="),v=combatSource.indexOf("\n",u);
 if([a,b,u,v].some(i=>i<0))throw Error("local reaction functions not found");
 const getter=g<0?"":combatSource.slice(g,h);
 const run=new Function("assert",`
 const P={speed:0,run:false,jumping:false};
 const K={vehicles:{active:null,transition:null}};
 let hp=100,swing=0,leftHand=false,hurtTime=0,landing=null;
 `+combatSource.slice(u,v)+`
 K.combat={get down(){return hp<=0;},get reacting(){return swing>0||hurtTime>0;},
 `+getter+`};
 `+source.slice(a,b)+`
 assert.equal(playerClip(),"idle");
 swing=.36;leftHand=true;assert.equal(playerClip(),"punchL","local left punch must not use the generic interact clip");
 leftHand=false;assert.equal(playerClip(),"punchR","local right punch must match the solver");
 hurtTime=.24;assert.equal(playerClip(),"punchR","an active punch takes priority over a simultaneous hit");
 swing=0;assert.equal(playerClip(),"hit","damage has its own authored clip");
 hurtTime=0;assert.equal(playerClip(),"idle");
 P.speed=4;assert.equal(playerClip(),"walk");
 P.speed=12;P.run=true;assert.equal(playerClip(),"run");
 swing=.36;assert.equal(playerClip(),"punchR");
 P.jumping=true;assert.equal(playerClip(),"run","keep the existing jump priority");
 P.jumping=false;K.vehicles.transition={};assert.equal(playerClip(),"interact");
 K.vehicles.transition=null;K.vehicles.active={};assert.equal(K.combat.avatarReaction,null);
 K.vehicles.active=null;landing={};assert.equal(K.combat.avatarReaction,null);
 landing=null;hp=0;assert.equal(playerClip(),"death");assert.equal(K.combat.avatarReaction,null);
 hp=100;swing=0;P.speed=0;assert.equal(playerClip(),"idle");
 `);
 run(assert);
}

function checkWardrobeWave(source){
 const a=source.indexOf("  const playerClip="),b=source.indexOf("  /* 멀티:",a);
 const c=source.indexOf("  K.onFrame(dt=>{",b),d=source.indexOf("   if((choose-=dt)<=0)",c);
 if(a<0||b<0||c<0||d<0)throw Error("avatar frame functions not found");
 // Actual frame callback, with only movement and mode state mocked.
 const run=new Function("assert",`const player={},playerHost={visible:true,position:{y:0},userData:{figure:{visible:true}}};
 const P={mesh:playerHost,pos:{y:0},speed:0,run:false,jumping:false,hasControlInput:false};
 let wavePending=0,frame,played=null,seated=0;
 const K={combat:{},vehicles:{},waterbirds:{},gooseCinema:{},onFrame(f){frame=f;}};
 const classic=false,parts=new Map([["part",{}]]),wrapNet=()=>{},attachPlayer=()=>{},tick=()=>{},sit=(_,s)=>{seated=s;},seatAmount=()=>0;
 ${(source.match(/^ const gaitRate=.*$/m)||[""])[0]}
 const play=(_,name)=>{played=name;};
 `+source.slice(a,b)+source.slice(c,d)+`});
 const reset=()=>{Object.assign(P,{speed:0,run:false,jumping:false,hasControlInput:false});K.combat={};K.vehicles={};K.waterbirds={};K.gooseCinema={};playerHost.visible=true;wavePending=1.6;played=null;};
 const step=()=>{played=null;frame(.05);return played;};
 reset();assert.equal(step(),"wave","idle confirmation retains the greeting");
 assert.equal(wavePending>0,true);
 for(const [setup,expected] of [
  [()=>{P.speed=2;},"walk"],[()=>{P.speed=4;},"run"],[()=>{P.speed=9;P.run=true;},"run"],
  [()=>{P.jumping=true;},"run"],[()=>{K.vehicles.transition=true;},"interact"],
  [()=>{K.combat.down=true;},"death"],[()=>{K.combat.reacting=true;},"interact"],
  [()=>{P.hasControlInput=true;},"idle"],[()=>{K.vehicles.active=true;},"idle"],
  [()=>{K.waterbirds.possessed=true;},"idle"],[()=>{K.gooseCinema.active=true;},"idle"],
  [()=>{K.combat.recovering=true;},"idle"],[()=>{playerHost.visible=false;},null]
 ]){
  reset();setup();assert.equal(step(),expected,"greeting must not override gameplay");
  assert.equal(wavePending,0,"interruption cancels rather than pauses the greeting");
  reset();wavePending=0;assert.equal(step(),"idle");
 }
 reset();for(let i=0;i<33;i++)step();assert.equal(step(),"idle","uninterrupted greeting expires");
 // A social greeting or wardrobe confirmation must not lift the player off a bench.
 reset();K.avatar={perch:{y:.46}};player.wrapper={position:{y:0},rotation:{z:0},scale:{y:1}};player.minY=0;player.bones={};
 assert.equal(step(),"idle","a greeting cannot override a seated player");
 assert.equal(seated,1,"keep the seated skeletal overlay");assert.equal(player.perched,true);assert.equal(wavePending,0);
 assert.equal(step(),"idle","do not resume a cancelled greeting on the next frame");assert.equal(seated,1);
 `);
 run(assert);
}

function checkInterruptedAirMotion(source,assert){
 const a=source.indexOf("  const playerClip="),b=source.indexOf("  /* 멀티:",a);
 const c=source.indexOf("  K.onFrame(dt=>{",b),d=source.indexOf("   if((choose-=dt)<=0)",c);
 if([a,b,c,d].some(i=>i<0))throw Error("avatar frame functions not found");
 const run=new Function("assert",`
 let frame,samples=[],checks=0,wavePending=0;
 const playerHost={visible:true,position:{y:0},scale:{y:1},userData:{figure:{visible:true}}};
 const P={mesh:playerHost,pos:{x:0,y:0,z:0},speed:0,run:false,jumping:false,yaw:0};
 const player={bones:{},minY:0,wrapper:{parent:playerHost,scale:{y:1},position:{set(){},y:0},rotation:{set(){},z:0}}};
 const K={combat:{},vehicles:{},avatar:{},onFrame(f){frame=f;}};
 const classic=false,parts=new Map([["part",{}]]),wrapNet=()=>{},attachPlayer=p=>{p.wrapper.parent=playerHost;p.seatCar=null;};
 const fit=()=>{},hideDriverProxy=()=>{},clearDriverSeat=p=>{p.seatCar=null;},seatAmount=()=>0,sit=()=>{};
 const play=(p,n)=>{p.clip=n;},tick=p=>samples.push({clip:p.clip,lift:p.lift,dip:p.dip,amp:p.strideAmp,lookAt:p.lookAt,lookYaw:p.lookYaw});
 ${(source.match(/^ const gaitRate=.*$/m)||[""])[0]}
 `+source.slice(a,b)+source.slice(c,d)+`});
 const eq=(a,b,msg)=>{assert.equal(a,b,msg);checks++;};
 const car={mode:"player",type:"sedan",mesh:{scale:{y:1},userData:{seat:{x:0,y:1.6,z:0}},add(w){w.parent=this;}},occupant:{visible:true}};
 const reset=()=>{K.combat={};K.vehicles={};K.avatar={};P.jumping=false;P.speed=0;P.run=false;Object.assign(player,{seatCar:null,perched:false,lastYaw:0,strideAmp:1.5,wasAir:true,airT:.2,land:.12,dip:.05,lift:.13});player.wrapper.parent=playerHost;samples=[];};
 const cleared=label=>{const s=samples.at(-1);eq(s.lift,0,label+" sampled lift");eq(s.dip,0,label+" sampled dip");eq(s.amp,1,label+" sampled stride");eq(player.wasAir,false,label+" air history");eq(player.land,0,label+" landing history");eq(player.airT,undefined,label+" frozen run phase");};
 reset();P.jumping=true;K.combat.down=true;frame(.05);cleared("death during jump");eq(samples.at(-1).clip,"death");frame(.05);cleared("death held");
 P.jumping=false;K.combat.down=false;frame(.05);eq(player.land,0,"recovery must not fake a landing");
 reset();Object.assign(player,{lookAt:{x:6,y:1.55,z:0},lookYaw:.8,idleT:8,glanceAt:10,glance:.75});K.vehicles.active=car;playerHost.visible=false;frame(.05);cleared("drive after jump");eq(samples.at(-1).clip,"idle");
 const neutral=label=>{eq(samples.at(-1).lookAt,null,label+" clears stale target");eq(samples.at(-1).lookYaw,0,label+" clears previous head turn before sampling");eq(player.idleT,0,label+" resets standing idle clock");eq(player.glanceAt,0,label+" clears scheduled glance");eq(player.glance,0,label+" clears glance direction");};
 neutral("driver");frame(.05);neutral("driver held");
 K.vehicles.active=null;playerHost.visible=true;frame(.05);eq(player.land,0,"exit must not fake a landing");
 reset();Object.assign(player,{lookAt:{x:-6,y:1.55,z:0},lookYaw:-.8,idleT:8,glanceAt:10,glance:-.75});K.avatar.perch={y:.5};frame(.05);cleared("perch after jump");eq(samples.at(-1).clip,"idle");neutral("bench");frame(.05);neutral("bench held");
 K.avatar.perch=null;frame(.05);eq(player.land,0,"standing must not fake a landing");
 reset();Object.assign(player,{wasAir:false,land:0,dip:0,lift:0,strideAmp:1});P.jumping=true;frame(.05);eq(player.wasAir,true,"real jump remains tracked");eq(player.lift>0,true);P.jumping=false;frame(.05);eq(player.land>0,true,"real landing remains tracked");eq(player.dip>0,true);return checks;
 `);
 return run(assert);
}

function checkCrowdReaction(source,combatSource){
 const a=source.indexOf("  function animateCrowd("),b=source.indexOf("  K.avatarCrowd=",a);
 const c=combatSource.indexOf("        onHit(amount) {"),d=combatSource.indexOf("\n      };",c);
 const e=combatSource.indexOf("    function knockDown("),f=combatSource.indexOf("\n    // Test the whole distance",e);
 const g=combatSource.indexOf("    function renderPerson("),h=combatSource.indexOf("    const obstructed =",g);
 const j=combatSource.indexOf("    function updatePerson("),k=combatSource.indexOf("    K.combat =",j);
 if([a,b,c,d,e,f,g,h,j,k].some(i=>i<0))throw Error("crowd reaction functions not found");
 const run=new Function("assert",`
 let replica=false,played;
 const K={ambient:{replica:()=>replica}},play=(inst,clip,rate)=>{played={clip,rate};},tick=()=>{};
 ${(source.match(/^ const gaitRate=.*$/m)||[""])[0]}
 const vec=(x=0,y=0,z=0)=>({x,y,z,copy(v){this.x=v.x;this.y=v.y;this.z=v.z;}});
 const person={position:vec(),stature:1,yaw:0,hp:60,maxHp:60,flinch:0,prone:0,anger:0,windup:0,rest:0};
 const actor={`+combatSource.slice(c,d)+`};
 const P={pos:vec()},batches=[];K.avatarCrowd=()=>true;
 `+combatSource.slice(e,f)+combatSource.slice(g,h)+combatSource.slice(j,k)+source.slice(a,b)+`
 const r={obj:person,inst:{height:1.75,minY:0,wrapper:{scale:{setScalar(){}},position:vec(),rotation:{set(){}}}},last:vec(),speed:0,first:true};
 const frame=()=>{animateCrowd(r,.05);return played.clip;};
 assert.equal(frame(),"idle");
 actor.onHit(10);assert.equal(person.hp,50);assert.equal(person.flinch,.23);
 assert.equal(frame(),"hit","a nonfatal pedestrian hit must animate on the authored avatar");
 person.windup=.15;person.jabbing=true;
 assert.equal(frame(),"hit","the short flinch is visible even during an NPC punch");
 person.flinch=0;assert.equal(frame(),"punchR","NPC punch resumes after flinch");
 person.windup=0;person.jabbing=false;
 person.position.x=.15;assert.equal(frame(),"walk");
 actor.onHit(10);person.position.x=.30;assert.equal(frame(),"hit","moving pedestrians still react to damage");
 person.flinch=0;person.position.x=.45;assert.equal(frame(),"walk");
 person.impact={};assert.equal(frame(),"hit","vehicle impact retains its reaction");
 person.impact=null;actor.onHit(60);assert.equal(person.hp,0);assert.equal(person.flinch,0);assert.equal(frame(),"death","knockdown retains priority");
 person.prone=0;person.hp=60;person.flinch=.23;replica=true;
 r.speed=0;r.last.copy(person.position);assert.equal(frame(),"idle","a stale host-local flinch cannot persist on a replica");
 replica=false;person.flinch=0;assert.equal(frame(),"idle");
 // Authority can change halfway through a local NPC attack. The replica update
 // intentionally does not advance its old windup timer; only netJab drives the visual attack.
 person.windup=.15;person.netJab=0;replica=true;
 assert.equal(updatePerson(person,0,.05),true);assert.equal(person.windup,.15);assert.equal(person.jabbing,false);
 assert.equal(frame(),"idle","a frozen host-local windup must not animate a replica");
 person.netJab=1;updatePerson(person,0,.05);assert.equal(frame(),"punchR","synchronized NPC jab remains visible");
 person.netJab=0;updatePerson(person,0,.05);assert.equal(frame(),"idle","replica stops attacking when netJab ends");
 person.position.x+=.15;updatePerson(person,0,.05);assert.equal(frame(),"walk","replica resumes locomotion");
 replica=false;assert.equal(frame(),"punchR","local windup remains supported");
 `);
 run(assert);
}


function checkCrowdGreeting(source){
 const a=source.indexOf("  function animateCrowd("),b=source.indexOf("  K.avatarCrowd=",a);
 if(a<0||b<0)throw Error("crowd greeting function not found");
 const run=new Function("assert",`
 let now=1000,played,known=true;
 const performance={now:()=>now},K={regulars:{level:()=>known?2:0},vehicles:{active:null}};
 const play=(inst,clip)=>{played=clip;},tick=()=>{},gaitRate=()=>1;
 const vec=(x=0,y=0,z=0)=>({x,y,z,copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this;},set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}});
 const P={pos:vec()},lookNpc=vec();
 `+source.slice(a,b)+`
 const fresh=()=>({obj:{index:1,position:vec(),stature:1,yaw:0},inst:{height:1.75,minY:0,wrapper:{scale:{setScalar(){}},position:vec(),rotation:{set(){}}}},last:vec(),speed:0,first:true});
 const frame=r=>{animateCrowd(r,.05);return played;};
 for(const interruption of ["hit","death","punch","walk","run","ride","distance","unknown"]){
  const r=fresh();now=1000;P.pos.x=0;K.vehicles.active=null;known=true;
  assert.equal(frame(r),"wave");now+=50;assert.equal(frame(r),"wave");
  if(interruption==="hit")r.obj.flinch=.2;
  if(interruption==="death")r.obj.prone=1;
  if(interruption==="punch")r.obj.jabbing=true;
  if(interruption==="walk")r.speed=1;
  if(interruption==="run")r.speed=6;
  if(interruption==="ride")K.vehicles.active={};
  if(interruption==="distance")P.pos.x=8;
  if(interruption==="unknown")known=false;
  now+=50;
  assert.equal(frame(r),({hit:"hit",death:"death",punch:"punchR",walk:"walk",run:"run",ride:"idle",distance:"idle",unknown:"idle"})[interruption],interruption+" interrupts greeting");
  assert.equal(r.waveUntil,0,interruption+" clears pending greeting");
  r.obj.flinch=0;r.obj.prone=0;r.obj.jabbing=false;r.speed=0;K.vehicles.active=null;P.pos.x=0;known=true;now+=50;
  assert.equal(frame(r),"idle",interruption+" must not replay old greeting");
  P.pos.x=13;assert.equal(frame(r),"idle");P.pos.x=0;
  assert.equal(frame(r),"wave","new encounter may greet again");
  now+=1700;assert.equal(frame(r),"idle","normal greeting expires");
 }
 `);
 run(assert);
}

function checkPeerLocomotion(source){
 const a=source.indexOf("  function animateRig("),b=source.indexOf("  function animateCrowd(",a);
 if(a<0||b<0)throw Error("peer locomotion function not found");
 const g=source.match(/^ const gaitRate=.*$/m);if(!g)throw Error("gait rate helper not found");
 const airHelper=source.match(/^ const airPose=.*$/m);if(!airHelper)throw Error("air pose helper not found");
 const run=new Function("assert",`
 const scratch={x:0,z:0},seatAmount=h=>h.seat||0,lookOf=()=>({}),sameParts=()=>true,paint=()=>{},undress=()=>{},tick=inst=>{played.lift=inst.lift;played.amp=inst.strideAmp;played.airT=inst.airT;},sit=()=>{};
 const performance={now:()=>0};
 ${g[0]}
 ${airHelper[0]}
 let played;
 const play=(inst,clip,rate)=>{played={clip,rate};};
 `+source.slice(a,b)+`
 const step=(kind,reported,rendered,{hp=100,seat=0,armR=0,armL=0,punch=null,airborne=false,wave=0,inst={actions:{run:{time:.1,setEffectiveTimeScale(){}}}}}={})=>{
  const host={seat,userData:{figure:{visible:true},avatarPunch:punch,avatarAirborne:airborne,avatarWave:wave,armR:{rotation:{x:armR}},armL:{rotation:{x:armL}}},getWorldPosition(v){v.x=rendered*.05;v.z=0;}};
  const rec={host,kind,obj:{hp,pose:{speed:reported}},inst,last:{x:0,z:0,copy(v){this.x=v.x;this.z=v.z;}},speed:rendered,first:false,lookKey:"{}"};
  animateRig(rec,.05);assert.equal(host.userData.figure.visible,false);played.wave=host.userData.avatarWave;return played;
 };
 assert.equal(step("peer",7.5,7.5).clip,"run","normal KAIST movement is shown as a jog, matching the local player");
 assert.ok(step("peer",7.5,11).rate<=1.35,"interpolation spikes must not turn a jog into a sprint");
 assert.equal(step("peer",14,6).clip,"run","interpolation lag must not turn a sprint into walking");
 assert.equal(step("peer",-14,6).clip,"run");
 assert.equal(step("peer",0,0).clip,"idle");
 assert.equal(step("peer",14,0).clip,"idle","no displacement means no gait");
 assert.equal(step("peer",undefined,7.5).clip,"run","older pose fallback");
 assert.equal(step("peer",2,2).clip,"walk","slow movement keeps the walk clip");
 assert.equal(step("peer",NaN,14).clip,"run");
 assert.ok(step("peer",9,7).rate<=1.35);
 assert.equal(step("peer",14,14,{hp:0}).clip,"death");
 assert.equal(step("peer",14,14,{seat:1}).clip,"idle");
 assert.equal(step("peer",14,14,{armR:-.8,punch:"punchR"}).clip,"punchR","IK angle alone cannot identify a swing");
 assert.equal(step("peer",14,14,{armL:-.8,punch:"punchL"}).clip,"punchL");
 assert.equal(step("peer",14,14,{armR:2}).clip,"run","a stale arm angle must not impersonate a network swing");
 assert.equal(step("peer",14,14,{hp:0,punch:"punchL"}).clip,"death");
 assert.equal(step("peer",14,14,{seat:1,punch:"punchR"}).clip,"idle");
 for(const punch of ["punchL","punchR"]){
  const airborne=step("peer",0,0,{airborne:true,punch});
  assert.equal(airborne.clip,"run","airborne peer uses the same clip priority as local player");
  assert.equal(airborne.rate,.75);
  assert.equal(step("peer",0,0,{punch}).clip,punch,"a grounded swing still animates");
 }
 assert.equal(step("peer",0,0,{hp:0,airborne:true,punch:"punchL"}).clip,"death");
 assert.equal(step("peer",0,0,{seat:1,airborne:true,punch:"punchR"}).clip,"idle");
 // A received greeting during an interrupted pose must not play on the next idle frame.
 for(const [options,speed,expected] of [[{seat:1},0,"idle"],[{hp:0},0,"death"],[{airborne:true},0,"run"],[{punch:"punchR"},0,"punchR"],[{},7.5,"run"]]){
  const interrupted=step("peer",speed,speed,{...options,wave:1600});
  assert.equal(interrupted.clip,expected);
  assert.equal(interrupted.wave,0,"interrupted peer greeting must be discarded");
  assert.equal(step("peer",0,0,{wave:interrupted.wave}).clip,"idle","no delayed wave after returning to idle");
 }
 const greeting=step("peer",0,0,{wave:1600});
 assert.equal(greeting.clip,"wave");assert.equal(greeting.wave,1600);
 assert.equal(step("other",0,0,{wave:1600}).clip,"wave","NPC greeting is unchanged");
 assert.equal(step("other",14,14,{armR:2}).clip,"punchR");
 assert.equal(step("other",14,14,{armL:2}).clip,"punchL");
 assert.equal(step("other",7.5,7.5).clip,"run","local NPC behavior must remain unchanged");
 assert.equal(step("other",0,3).clip,"walk");
 // Game speed is several times the authored stride speed: play near the cap and widen the stride.
 assert.equal(step("peer",7.5,7.5).rate,1.35);
 assert.equal(step("peer",14,14).rate,1.7);
 assert.ok(step("peer",1.2,1.2).rate<1.1,"slow peers keep the authored cadence");
 // Transition from a real airborne overlay on the same remote rig.
 for(const mode of [{hp:0},{seat:1}]){
  const inst={actions:{run:{time:.1,setEffectiveTimeScale(){}}}};
  const frame=opts=>step("peer",0,0,{inst,...opts});
  assert.equal(frame({airborne:true}).lift,.075);
  assert.ok(Math.abs(frame({airborne:true}).lift-.1125)<1e-9);
  assert.ok(inst.airT!==undefined);
  inst.strideAmp=1.4;
  const fixed=frame({...mode,airborne:true});
  assert.equal(fixed.lift,0,"death or seating must clear the jump lift before skeletal sampling");
  assert.equal(fixed.amp,1,"death or seating must not stretch the legs");
  assert.equal(fixed.airT,undefined);
  assert.equal(frame({}).lift,0,"no stale lift on standing up");
  assert.equal(frame({airborne:true}).lift,.075,"a new jump still lifts the feet");
  assert.equal(frame({}).lift,.0375,"ordinary landing still decays smoothly");
 }
 `);
 run(assert);
}


function checkVehicleReleasePose(source){
 const a=source.indexOf("    function carPose("),b=source.indexOf("    function finishClaim(",a);
 const c=source.indexOf("      releaseVehicle(key, car) {"),d=source.indexOf("\n    };",c);
 if([a,b,c,d].some(i=>i<0))throw Error("vehicle release pose functions not found");
 const run=new Function("assert",`
 const sent=[],P={pos:{x:12,y:2,z:8},yaw:1,speed:0};
 const car={x:10,z:8,yaw:.5,speed:8,hp:90,modelId:"roadster",alt:0,mesh:{position:{y:2.035},rotation:{x:0,z:0}}};
 const K={vehicles:{fleet:[car],active:null,transition:null,passenger:null,networkId:()=>"car-1"}};
 const id="local",claims={"car-1":id},state="online",WebSocket={OPEN:1};
 const socket={readyState:1,send:data=>sent.push(JSON.parse(data))};
 let lastPose="";
 const send=m=>{socket.send(JSON.stringify(m));return true;};
 `+source.slice(a,b)+"\nconst net={"+source.slice(c,d)+"};"+`
 net.releaseVehicle("car-1",car);
 assert.deepEqual(sent.map(m=>m.t),["pose","release"],"send the foot pose before clearing the server's vehicle flag");
 assert.equal(sent[0].vehicle,null);assert.equal(sent[0].x,12);assert.equal(sent[0].y,2);
 assert.equal(sent[0].z,8);assert.equal(sent[0].speed,0);
 assert.equal(sent[1].pose.x,10);assert.equal(sent[1].pose.speed,8);
 assert.equal(sent[1].pose.vehicle,"roadster");assert.equal(sent[1].vehicleId,"car-1");
 assert.equal(claims["car-1"],undefined);
 // A late or unrelated claim release must not publish a false foot pose.
 sent.length=0;claims["car-1"]=id;K.vehicles.active=car;net.releaseVehicle("car-1",car);
 assert.deepEqual(sent.map(m=>m.t),["release"]);
 sent.length=0;claims["car-1"]=id;K.vehicles.active=null;K.vehicles.transition={vehicle:car};net.releaseVehicle("car-1",car);
 assert.deepEqual(sent.map(m=>m.t),["release"]);
 sent.length=0;net.releaseVehicle("car-1",car);assert.equal(sent.length,0,"non-owned claims are ignored");
 `);
 run(assert);
}

function checkPeerMotionReset(source,netSource){
 const a=source.indexOf("  function animateRig("),b=source.indexOf("  function animateCrowd(",a);
 const n=netSource.indexOf("    function updatePeers("),m=netSource.indexOf("    function separateSpawn(",n);
 const p=netSource.indexOf("    function renderPeer("),q=netSource.indexOf("    function carPose(",p);
 const h=netSource.indexOf("    function receive("),j=netSource.indexOf("    function connect(",h);
 if([a,b,n,m,p,q,h,j].some(i=>i<0))throw Error("peer motion reset functions not found");
 const run=new Function("assert",`
 const vec=(x=0,y=0,z=0)=>({x,y,z,set(a,b,c){this.x=a;this.y=b;this.z=c;},copy(v){this.set(v.x,v.y,v.z);}});
 const rot=()=>({x:0,set(){}});
 const mesh={position:vec(),rotation:rot(),userData:{figure:{visible:true},legL:{rotation:rot()},legR:{rotation:rot()},armL:{rotation:rot()},armR:{rotation:rot()}},getWorldPosition(v){v.copy(this.position);}};
 let punches=0;
 const T={Vector3:class{constructor(x,y,z){Object.assign(this,{x,y,z});}}};
 const P={pos:vec()},K={vehicles:{fleet:[]},combat:{resetPunchPose(){mesh.userData.armL.rotation.x=mesh.userData.armR.rotation.x=0;},posePunch(m,left,k){punches++;if(k>0)m.userData[left?"armL":"armR"].rotation.x=-.8*k;}},walkHeightAt:()=>0,emit(){}},peers=new Map();
 const peer={id:"peer",name:"Peer",group:{visible:true},mesh,label:{position:vec()},position:vec(),hp:100,yaw:0,gait:0,swingTime:0,proxy:null,proxyKind:"",pose:{x:0,y:0,z:0,yaw:0,speed:0,hp:100}};
 peers.set(peer.id,peer);
 const id="local",state="online",updateCabSeats=()=>{},status=()=>({}),scratch=vec(),seatAmount=()=>0,lookOf=()=>({}),sameParts=()=>true,paint=()=>{},undress=()=>{},tick=()=>{},sit=()=>{};
 ${(source.match(/^ const gaitRate=.*$/m)||[""])[0]}
 let played;
 const play=(inst,clip,rate)=>{played={clip,rate};};
 `+netSource.slice(n,m)+netSource.slice(p,q)+netSource.slice(h,j)+source.slice(a,b)+`
 const rec={host:mesh,kind:"peer",obj:peer,inst:{},last:vec(),speed:0,first:true,lookKey:"{}"};
 const pose=(x,speed,hp=100)=>({id:"peer",name:"Peer",x,y:0,z:0,yaw:0,speed,hp});
 const frame=()=>{renderPeer(peer,.05);animateRig(rec,.05);return played.clip;};
 updatePeers([pose(0,0)]);assert.equal(frame(),"idle");
 updatePeers([pose(.5,14)]);assert.equal(frame(),"run");
 const before=rec.speed;
 updatePeers([pose(30,0)]);
 // If the avatar callback runs first, it must not consume the correction before the mesh has moved.
 animateRig(rec,.05);assert.equal(mesh.position.x<1,true);assert.equal(rec.motionReset,undefined);
 assert.equal(frame(),"idle","a server position snap must not become a walk animation");
 assert.equal(rec.speed,0);assert.equal(rec.last.x,30);assert.equal(peer.motionReset,1);
 updatePeers([pose(30.5,14)]);assert.equal(frame(),"run","motion resumes immediately after a correction");
 assert.equal(peer.motionReset,1,"normal updates must not reset the gait");
 updatePeers([pose(31,0,0)]);assert.equal(frame(),"death");
 updatePeers([pose(31.5,0,100)]);assert.equal(frame(),"idle","even a short respawn correction must clear the old gait");
 assert.equal(rec.speed,0);assert.equal(peer.motionReset,2);
 updatePeers([pose(32,7.5)]);assert.equal(frame(),"run");
 // A stationary jump must not show the idle clip on the authored remote model.
 updatePeers([pose(50,0)]);assert.equal(frame(),"idle");
 updatePeers([{...pose(50,0),y:1}]);assert.equal(frame(),"run","stationary remote jump uses local airborne fallback");
 assert.equal(played.rate,.75);assert.equal(mesh.userData.avatarAirborne,true);
 updatePeers([pose(50,0)]);assert.equal(frame(),"idle","landing restores idle");assert.equal(mesh.userData.avatarAirborne,false);
 K.walkHeightAt=()=>5;updatePeers([{...pose(50,0),y:5}]);assert.equal(frame(),"idle","standing on raised ground is not airborne");
 updatePeers([{...pose(50,7.5),y:6}]);assert.equal(frame(),"run");assert.equal(played.rate,.75);
 updatePeers([{...pose(50,0,0),y:6}]);assert.equal(frame(),"death","death overrides airborne fallback");assert.equal(mesh.userData.avatarAirborne,false);
 // Network interpolation lags the sampled x/z. Grounded uphill travel is not a jump.
 K.walkHeightAt=x=>.5*(x-50);
 updatePeers([pose(50,0)]);assert.equal(frame(),"idle");
 updatePeers([{...pose(51.5,7.5),y:.75}]);assert.equal(frame(),"run");assert.notEqual(played.rate,.75,"grounded uphill peer must jog, not jump");
 assert.equal(mesh.userData.avatarAirborne,false);
 assert.equal(mesh.position.x<51.5,true,"exercise interpolation lag");
 // Conversely, on a downhill slope the lag must not conceal a real jump.
 K.walkHeightAt=x=>-.5*(x-70);
 updatePeers([pose(70,0)]);assert.equal(frame(),"idle");
 updatePeers([{...pose(71.5,7.5),y:-.30}]);assert.equal(frame(),"run","downhill jump remains airborne");
 assert.equal(played.rate,.75);assert.equal(mesh.userData.avatarAirborne,true);
 updatePeers([{...pose(71.5,0),y:-.75}]);frame();assert.equal(mesh.userData.avatarAirborne,false,"downhill landing clears air-state");
 // A health event may kill and revive a peer between rendered frames.
 K.walkHeightAt=()=>0;updatePeers([pose(0,0)]);frame();
 receive({t:"swing",id:"peer"});assert.equal(peer.swingTime,.36);
 assert.equal(frame(),peer.left?"punchL":"punchR","normal visible punches still animate with IK shoulder angles below the old threshold");
 assert.equal(mesh.userData.avatarPunch,peer.left?"punchL":"punchR");
 receive({t:"health",id:"peer",hp:0});assert.equal(peer.swingTime,0,"death must cancel an unfinished swing");
 receive({t:"swing",id:"peer"});assert.equal(peer.swingTime,0,"a dead peer cannot start a swing");
 receive({t:"health",id:"peer",hp:100});updatePeers([pose(0,0)]);
 const count=punches;assert.equal(frame(),"idle","revived peer must not replay the old punch");assert.equal(punches,count);
 // State snapshots can convey the same transitions without a separate health message.
 receive({t:"swing",id:"peer"});updatePeers([pose(0,0,0)]);assert.equal(peer.swingTime,0);
 updatePeers([pose(0,0)]);assert.equal(frame(),"idle");
 // Boarding and leaving a vehicle before the next render must also discard an old swing.
 receive({t:"swing",id:"peer"});updatePeers([{...pose(0,0),vehicle:"sedan",vehicleId:1}]);
 assert.equal(peer.swingTime,0,"boarding cancels the punch before rendering");
 updatePeers([pose(0,0)]);assert.equal(frame(),"idle");
 // The server can send health before the first new pose after respawn.
 updatePeers([pose(0,0)]);frame();
 receive({t:"health",id:"peer",hp:0});frame();
 const previousReset=peer.motionReset;
 receive({t:"health",id:"peer",hp:100});frame();
 updatePeers([pose(1.2,0)]);
 assert.equal(frame(),"idle","health-before-pose short respawn must not look like walking");
 assert.equal(peer.motionReset,previousReset+1,"next live pose consumes pending respawn reset");
 assert.equal(rec.speed,0);
 assert.equal(rec.last.x,1.2);
 updatePeers([pose(1.2,0)]);assert.equal(frame(),"idle");assert.equal(peer.motionReset,previousReset+1);
 updatePeers([pose(1.6,7.5)]);assert.equal(frame(),"run","actual movement after respawn resumes normally");
 // Also handle death and recovery in the same render interval, with no dead pose.
 receive({t:"health",id:"peer",hp:0});
 receive({t:"health",id:"peer",hp:100});
 updatePeers([pose(2.5,0)]);assert.equal(frame(),"idle");assert.equal(peer.motionReset,previousReset+2);
 // Nonfatal health changes must not snap a moving peer.
 receive({t:"health",id:"peer",hp:80});
 updatePeers([pose(3,7.5,80)]);assert.equal(frame(),"hit","remote nonfatal damage must show the authored hit clip");assert.equal(peer.motionReset,previousReset+2);
 const remaining=peer.hurtTime;
 receive({t:"health",id:"peer",hp:80});
 updatePeers([pose(3,7.5,80)]);
 assert.equal(peer.hurtTime,remaining,"duplicate health and pose must not restart the reaction");
 for(let i=0;i<6;i++){updatePeers([pose(3.4+i*.4,7.5,80)]);frame();}
 assert.equal(played.clip,"run","normal locomotion resumes after the hit");
 // Restore a stationary peer for the visibility cases below.
 updatePeers([pose(50,0)]);frame();
 updatePeers([pose(0,0)]);frame();
 // A vehicle-to-foot pose is a change of origin, not a walking displacement.
 const dismountReset=peer.motionReset;
 updatePeers([{...pose(6,8),vehicle:"sedan",vehicleId:1}]);
 renderPeer(peer,.05);assert.equal(mesh.visible,false);
 updatePeers([{...pose(8,8),vehicle:"sedan",vehicleId:1}]);
 renderPeer(peer,.05);assert.equal(peer.motionReset,dismountReset,"normal driving remains interpolated");
 updatePeers([pose(9.5,0)]);
 assert.equal(frame(),"idle","a stationary driver must not walk through the vehicle on exit");
 assert.equal(peer.position.x,9.5);assert.equal(mesh.position.x,9.5);
 assert.equal(rec.last.x,9.5);assert.equal(rec.speed,0);assert.equal(peer.motionReset,dismountReset+1);
 updatePeers([pose(9.9,7.5)]);assert.equal(frame(),"run","walking after exit resumes normally");
 // Taxi riders use the same vehicle-to-foot transition, even between two render frames.
 updatePeers([{...pose(10,0),vehicle:"cybercab",vehicleId:null,rideId:"car-1"}]);
 updatePeers([pose(11.2,0)]);
 assert.equal(frame(),"idle");assert.equal(rec.last.x,11.2);assert.equal(peer.motionReset,dismountReset+2);
 updatePeers([pose(50,0)]);frame();updatePeers([pose(0,0)]);frame();
 // A peer outside the render radius still advances the punch clock.
 receive({t:"swing",id:"peer"});P.pos.x=200;
 renderPeer(peer,.1);assert.equal(peer.group.visible,false);assert(Math.abs(peer.swingTime-.26)<1e-9);
 renderPeer(peer,.1);renderPeer(peer,.1);renderPeer(peer,.1);assert.equal(peer.swingTime,0,"hidden punches expire");
 P.pos.x=0;assert.equal(frame(),"idle","returning to view cannot replay the expired swing");
 receive({t:"swing",id:"peer"});assert.equal(frame(),peer.left?"punchL":"punchR","fresh swing after returning to view");
 const firstSide=peer.left;for(let i=0;i<9;i++)frame();assert.equal(mesh.userData.avatarPunch,null,"expired swing clears the authored clip");assert.equal(played.clip,"idle");
 receive({t:"swing",id:"peer"});assert.equal(peer.left,!firstSide);assert.equal(frame(),peer.left?"punchL":"punchR","opposite swing uses the correct authored clip");
 receive({t:"health",id:"peer",hp:0});assert.equal(frame(),"death");assert.equal(mesh.userData.avatarPunch,null);
 // A late swing while driving/riding must not survive a dismount before the next render.
 updatePeers([pose(0,0)]);assert.equal(frame(),"idle");
 for(const vehicle of [{vehicle:"sedan",vehicleId:1},{vehicle:"cybercab",vehicleId:null,rideId:"car-1"}]){
  updatePeers([{...pose(0,0),...vehicle}]);
  const side=peer.left;
  receive({t:"swing",id:"peer"});
  assert.equal(peer.swingTime,0,"a seated peer cannot start a pedestrian swing");
  assert.equal(peer.left,side,"ignored swing must not change the next punch side");
  // No render between the late packet and the dismount pose.
  updatePeers([pose(0,0)]);assert.equal(frame(),"idle","dismount must not replay a seated swing");
  receive({t:"swing",id:"peer"});assert.equal(peer.left,!side);assert.equal(frame(),peer.left?"punchL":"punchR","a fresh on-foot swing still plays");
  for(let i=0;i<9;i++)frame();
 }
 // Defensive cleanup if a pending swing exists in the previous seated pose.
 updatePeers([{...pose(0,0),vehicle:"sedan",vehicleId:1}]);peer.swingTime=.2;
 updatePeers([pose(0,0)]);assert.equal(peer.swingTime,0);assert.equal(frame(),"idle");
 // A remote hit can arrive as a health event or as a pose-only change.
 updatePeers([pose(0,0)]);assert.equal(frame(),"idle");
 receive({t:"hit",to:"peer",from:"other",hp:90});assert.equal(frame(),"hit");
 assert.equal(mesh.userData.avatarHit,true);
 receive({t:"swing",id:"peer"});assert.equal(frame(),peer.left?"punchL":"punchR","active punches retain priority");
 for(let i=0;i<8;i++)frame();
 updatePeers([pose(0,0,80)]);assert.equal(frame(),"hit","pose-only damage also animates");
 P.pos.x=200;for(let i=0;i<3;i++)renderPeer(peer,.1);
 assert.equal(peer.hurtTime,0);P.pos.x=0;assert.equal(frame(),"idle","hidden hit cannot replay");
 receive({t:"health",id:"peer",hp:70});assert.equal(frame(),"hit");
 updatePeers([{...pose(0,0,70),vehicle:"sedan",vehicleId:1}]);assert.equal(peer.hurtTime,0);
 receive({t:"health",id:"peer",hp:60});assert.equal(peer.hurtTime,0,"vehicle damage is not a pedestrian hit");
 updatePeers([pose(0,0,60)]);assert.equal(frame(),"idle");
 receive({t:"health",id:"peer",hp:50});assert.equal(frame(),"hit");
 receive({t:"health",id:"peer",hp:0});assert.equal(peer.hurtTime,0);assert.equal(frame(),"death");
 receive({t:"health",id:"peer",hp:100});updatePeers([pose(0,0)]);assert.equal(frame(),"idle","respawn clears damage reaction");


 `);
 run(assert);
}

async function checkPlayerRigSwap(source){
 const start=source.indexOf("  function attachPlayer("),end=source.indexOf("  function apply(raw)",start);
 const anchorStart=source.indexOf(" function setAnchor("),anchorEnd=source.indexOf("\n",anchorStart);
 if(start<0||end<0||anchorStart<0||anchorEnd<0)throw Error("player rig swap functions not found");
 const run=new Function("assert",`return (async()=>{
  const host=()=>({scale:{y:1},userData:{figure:{visible:true},legL:{}},add(w){w.parent=this;if(w.failAttach)throw Error("fixture local attach failed");}});
  const inst=name=>({parts:{name},wrapper:{parent:null,removeFromParent(){this.parent=null;}},mixer:{update(){}},headFrame:{name},hatFrame:{name},bodyFrame:{name},backFrame:{name}});
  const a=host(),b=host(),P={mesh:a},released=[];
  let player=inst("old"),playerHost=null,profile=null,status="",error="",resolveMake;const requests=[];const console={warn(){}};
  const fit=()=>{},paint=(x,p)=>{if(x.failPaint)throw Error("fixture local paint failed");x.painted=p;},play=()=>{},sendLook=()=>{},sameParts=(a,b)=>a?.name===b?.name;
  const make=()=>new Promise((resolve,reject)=>{resolveMake=resolve;requests.push({resolve,reject});});
  const release=x=>{x.wrapper.removeFromParent();released.push(x);};
  `+source.slice(anchorStart,anchorEnd)+"\n"+source.slice(start,end)+`
  attachPlayer();const first=player;
  assert.equal(a.userData.figure.visible,false);assert.equal(a.userData.propAnchor,first.headFrame);
  // An outfit loads while the game switches the underlying collision/appearance host.
  const changing=wear({name:"new"});P.mesh=b;const second=inst("new");resolveMake(second);
  assert.equal(await changing,true);
  assert.equal(a.userData.figure.visible,true,"old host must regain its fallback figure");
  for(const key of ["propAnchor","hatAnchor","bodyAnchor","backAnchor"])assert.equal(a.userData[key],null,"old host must not retain an anchor to a pooled rig");
  assert.equal(b.userData.figure.visible,false);assert.equal(b.userData.propAnchor,second.headFrame);
  assert.equal(second.wrapper.parent,b);assert.equal(first.wrapper.parent,null);assert.equal(released[0],first);
  // Same host replacement must still attach the new rig, not return early.
  const again=wear({name:"third"});const third=inst("third");resolveMake(third);
  assert.equal(await again,true);assert.equal(third.wrapper.parent,b);assert.equal(b.userData.propAnchor,third.headFrame);
  assert.equal(b.userData.figure.visible,false);assert.equal(released[1],second);
  // An incompatible temporary host must not keep the previous human proxy hidden.
  const last=wear({name:"fourth"});P.mesh={userData:{}};const fourth=inst("fourth");resolveMake(fourth);
  assert.equal(await last,true);assert.equal(b.userData.figure.visible,true);assert.equal(b.userData.propAnchor,null);
  assert.equal(fourth.wrapper.parent,null);assert.equal(released[2],third);
  P.mesh=a;attachPlayer();assert.equal(a.userData.figure.visible,false);assert.equal(a.userData.propAnchor,fourth.headFrame);assert.equal(fourth.wrapper.parent,a);
  const count=requests.length;
  const red=wear({name:"fifth",color:"red"}),blue=wear({name:"fifth",color:"blue"}),confirm=wear({name:"fifth",color:"green"});
  assert.equal(requests.length,count+1,"same pending local parts must share a single build");
  const fifth=inst("fifth");requests[count].resolve(fifth);
  assert.equal(await red,false);assert.equal(await blue,false);assert.equal(await confirm,true);
  assert.equal(player,fifth);assert.equal(profile.color,"green");assert.equal(fifth.painted.color,"green");
  assert.equal(released.filter(x=>x===fifth).length,0);
  // Cancel to the currently attached model while a shared build is pending.
  const sixA=wear({name:"sixth"}),sixB=wear({name:"sixth",color:"yellow"});
  assert.equal(await wear({name:"fifth",color:"green"}),true);
  const sixth=inst("sixth");requests[count+1].resolve(sixth);
  assert.equal(await sixA,false);assert.equal(await sixB,false);
  assert.equal(released.filter(x=>x===sixth).length,1,"superseded shared rig released exactly once");
  assert.equal(player,fifth);
  // A different request must not be erased by an earlier failed shared request.
  const failA=wear({name:"missing"}),failB=wear({name:"missing",color:"red"});
  const seven=wear({name:"seventh"});requests[count+2].reject(Error("old failure"));
  assert.equal(await failA,false);assert.equal(await failB,false);assert.equal(status,"loading");
  const sevenConfirm=wear({name:"seventh",color:"blue"});
  assert.equal(requests.length,count+4);
  const seventh=inst("seventh");requests[count+3].resolve(seventh);
  assert.equal(await seven,false);assert.equal(await sevenConfirm,true);
  assert.equal(player,seventh);assert.equal(profile.color,"blue");
  // A failed current build must remain retryable.
  const bad=wear({name:"eighth"});requests[count+4].reject(Error("retry"));
  assert.equal(await bad,false);assert.equal(status,"ready");assert.equal(error,"retry");
  const retry=wear({name:"eighth"});assert.equal(requests.length,count+6);
  const eighth=inst("eighth");requests[count+5].resolve(eighth);
  assert.equal(await retry,true);assert.equal(player,eighth);assert.equal(error,"");

  // A GLB that finishes building can still fail while painting or attaching.
  // Keep the previous confirmed rig/profile, including the fallback and anchors.
  const paintFail=wear({name:"bad-paint"}),badPaint=inst("bad-paint");badPaint.failPaint=true;resolveMake(badPaint);
  assert.equal(await paintFail,false);assert.equal(player,eighth);assert.equal(profile.name,"eighth");
  assert.equal(released.filter(x=>x===badPaint).length,1,"failed new rig must be returned");
  assert.equal(eighth.wrapper.parent,a);assert.equal(a.userData.figure.visible,false);
  assert.equal(a.userData.propAnchor,eighth.headFrame);assert.equal(status,"ready");
  const attachFail=wear({name:"bad-attach"}),badAttach=inst("bad-attach");badAttach.wrapper.failAttach=true;resolveMake(badAttach);
  assert.equal(await attachFail,false);assert.equal(player,eighth,"failed attach must not replace the current player");
  assert.equal(profile.name,"eighth");assert.equal(a.userData.propAnchor,eighth.headFrame);
  assert.equal(a.userData.figure.visible,false);assert.equal(eighth.wrapper.parent,a);
  assert.equal(badAttach.wrapper.parent,null);assert.equal(released.filter(x=>x===badAttach).length,1);
  assert.equal(released.filter(x=>x===eighth).length,0);assert.equal(status,"ready");
  const recover=wear({name:"bad-attach"}),recovered=inst("bad-attach");resolveMake(recovered);
  assert.equal(await recover,true);assert.equal(player,recovered);assert.equal(a.userData.propAnchor,recovered.headFrame);
  assert.equal(a.userData.figure.visible,false);assert.equal(released.filter(x=>x===eighth).length,1);

 })();`);
 await run(assert);
}

function checkChatComposition(source){
 const a=source.indexOf('    // IME confirmation is not a chat send'),fallback=source.indexOf('    input.addEventListener("keydown"'),b=source.indexOf('    const opt = document.createElement("label")',fallback);
 if(fallback<0||b<0)throw Error("chat input handlers not found");
 const check=new Function("assert",`const handlers={},form={append(){}},input={value:"한글",addEventListener(n,f){handlers[n]=f;},blur(){blurs++;handlers.blur?.();}};
 let sends=0,closes=0,blurs=0;const say=()=>sends++,toggle=open=>{if(!open)closes++;},document={createElement(){return {};}},L=(a,b)=>a;
 `+source.slice(a<0?fallback:a,b)+`
 const key=(name,opts={})=>{const e={key:name,stopped:false,prevented:false,stopPropagation(){this.stopped=true;},preventDefault(){this.prevented=true;},...opts};handlers.keydown(e);assert.equal(e.stopped,true);return e;};
 const submit=()=>{let prevented=false;form.onsubmit({preventDefault(){prevented=true;}});assert.equal(prevented,true);};
 const type=n=>handlers[n]?.();
 type("compositionstart");assert.equal(key("Enter").prevented,true,"IME Enter must not submit");
 submit();assert.equal(sends,0,"a submit during composition must not send");
 assert.equal(key("Escape").prevented,false,"native IME cancellation remains available");assert.equal(closes,0);assert.equal(blurs,0);
 type("compositionend");assert.equal(key("Enter").prevented,false);submit();assert.equal(sends,1);
 assert.equal(key("Enter",{isComposing:true}).prevented,true);assert.equal(key("Enter",{keyCode:229}).prevented,true);
 key("Escape",{isComposing:true});key("Escape",{keyCode:229});assert.equal(closes,0);
 type("compositionstart");type("blur");assert.equal(key("Enter").prevented,false);submit();assert.equal(sends,2,"blur resets a cancelled composition");
 key("Escape");assert.equal(closes,1);assert.equal(blurs,1);
 `);check(assert);
}

function checkCardInputRelease(uiSource,playerSource){
 const a=uiSource.indexOf("  let cardB = null;"),b=uiSource.indexOf("  /* 미니맵:",a);
 const c=uiSource.indexOf("  function openShuttleMap()"),d=uiSource.indexOf('    for(const button of $("card").querySelectorAll',c);
 const e=playerSource.indexOf("    function clearInput()"),f=playerSource.indexOf("    P.clearInput=clearInput;",e);
 if([a,b,c,d,e,f].some(i=>i<0))throw Error("card or input functions not found");
 const run=new Function("assert",`
 let sid=null,drag=null,pinch=0,touchBrake=false,footInput=null,jumpHeight=0,jumpVelocity=0;
 const keys={},fleetKeyVehicles={},fleetTouch=new Map(),actionPresses=new Map(),tp=new Map(),changes=[],special={};
 let clears=0;
 const resetStick=()=>{sid=null;},resetBrake=()=>{touchBrake=false;},readInput=()=>({x:keys.KeyD?1:0,z:keys.KeyW?-1:0});
 const card={hidden:true,innerHTML:""},button={},stick={hidden:false};
 const $=id=>({"card":card,"c-close":button,"stick":stick})[id];
 const K={interiors:{entries:[]},shuttleJob:{stops:[{name:"정류장",en:"Stop"}]},vehicles:{setSpecial(c,on){special[c]=on;}}};
 const I18N={lang:"ko"},L=(ko,en)=>ko,esc=String,KIND={};
 `+playerSource.slice(e,f)+`
 K.player={clearInput(){assert.equal(card.hidden,true,"release controls before hiding the joystick");clears++;clearInput();}};
 `+uiSource.slice(a,b)+uiSource.slice(c,d)+` }
 const B={b:{n:"건물"},floors:1};
 for(const open of [()=>openCard(B),help,openShuttleMap]){
  card.hidden=true;keys.KeyW=true;fleetKeyVehicles.Space={};fleetTouch.set("lift",{});actionPresses.set({},{});sid=1;drag={};tp.set(1,{});pinch=100;touchBrake=true;changes.push({});jumpHeight=0;jumpVelocity=5.2;
  open();assert.equal(card.hidden,false);assert.equal(keys.KeyW,undefined,"held keyboard must be cleared");
  assert.equal(sid,null,"held joystick must be cleared");assert.equal(drag,null);assert.equal(tp.size,0);assert.equal(pinch,0);
  assert.equal(touchBrake,false);assert.equal(fleetTouch.size,0);assert.equal(fleetKeyVehicles.Space,undefined);assert.equal(actionPresses.size,0);assert.equal(changes.length,0);assert.equal(footInput.z,0);
  assert.equal(special.lift,false);assert.equal(special.boost,false);
  assert.equal(jumpVelocity,0,"a queued jump must be discarded when the card takes control");
  button.onclick();assert.equal(card.hidden,true);
 }
 assert.equal(clears,3);
 for(const velocity of [3,0,-3]){jumpHeight=.6;jumpVelocity=velocity;clearInput();assert.equal(jumpHeight,.6,"preserve an in-flight jump height");assert.equal(jumpVelocity,velocity,"preserve an in-flight jump velocity");}
 jumpHeight=0;jumpVelocity=5.2;clearInput();assert.equal(jumpVelocity,0,"focus or visibility input release must cancel takeoff");
 `);run(assert);
}

checkCardInputRelease(...["ui.js","player.js"].map(file=>require("node:fs").readFileSync(require("node:path").join(__dirname,"..",file),"utf8")));
checkChatComposition(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-chat.js"),"utf8"));
const avatarSource=require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-avatar.js"),"utf8");
checkWardrobeWave(avatarSource);
console.log("Interrupted avatar air motion regression:",checkInterruptedAirMotion(avatarSource,assert),"checks");
checkLocalReaction(avatarSource,require("node:fs").readFileSync(require("node:path").join(__dirname,"../combat.js"),"utf8"));
checkCrowdGreeting(avatarSource);
checkCrowdReaction(avatarSource,require("node:fs").readFileSync(require("node:path").join(__dirname,"../combat.js"),"utf8"));
checkPeerLocomotion(avatarSource);
checkPeerMotionReset(avatarSource,require("node:fs").readFileSync(require("node:path").join(__dirname,"../net.js"),"utf8"));
checkPeerWaveTransitions(avatarSource,require("node:fs").readFileSync(require("node:path").join(__dirname,"../net.js"),"utf8"),assert);
checkVehicleReleasePose(require("node:fs").readFileSync(require("node:path").join(__dirname,"../net.js"),"utf8"));
checkAvatarIntro(avatarSource);
checkVehicleControlCapture(require("node:fs").readFileSync(require("node:path").join(__dirname,"../player.js"),"utf8"));
checkPlayerControlInput(require("node:fs").readFileSync(require("node:path").join(__dirname,"../player.js"),"utf8"));
 checkKeyboardBrakeOwnership(require("node:fs").readFileSync(require("node:path").join(__dirname,"../player.js"),"utf8"));
checkCameraPointerOwnership(require("node:fs").readFileSync(require("node:path").join(__dirname,"../player.js"),"utf8"));
checkStickCaptureFailure(require("node:fs").readFileSync(require("node:path").join(__dirname,"../player.js"),"utf8"));
checkTouchCameraGestures(require("node:fs").readFileSync(require("node:path").join(__dirname,"../player.js"),"utf8"));
checkAvatarRelease(avatarSource);
checkDriverProxyLifecycle(avatarSource);
function checkAccessoryGeometry(avatar,style){
 const a=style.indexOf("  const mats = new Map();"),b=style.indexOf("  function wear(id)",a);
 const c=avatar.indexOf(" function wearProps("),d=avatar.indexOf(" function release(",c);
 if([a,b,c,d].some(i=>i<0))throw Error("accessory functions not found");
 const run=new Function("assert",`
  let checks=0;const eq=(a,b,msg)=>{assert.equal(a,b,msg);checks++;};
  class Group{
   constructor(){this.children=[];this.userData={};this.parent=null;}
   add(o){o.removeFromParent();o.parent=this;this.children.push(o);}
   remove(o){this.children=this.children.filter(c=>c!==o);o.parent=null;}
   removeFromParent(){if(this.parent)this.parent.remove(this);}
   traverse(f){f(this);for(const c of this.children)c.traverse(f);}
  }
  class Geometry{constructor(){this.disposals=0;}dispose(){this.disposals++;}}
  class Material{constructor(){this.disposals=0;}dispose(){this.disposals++;}}
  class Mesh extends Group{constructor(geometry,material){super();Object.assign(this,{geometry,material,isMesh:true,position:{set(){}},scale:{set(){}},rotation:{set(){}}});}}
  const T=new Proxy({Group,Mesh,MeshStandardMaterial:Material},{get:(o,k)=>o[k]||Geometry});
  const SLOTS=["hat","face","neck","back","outer"],st={hat:"cap"};
  const ITEMS=[{id:"cap",slot:"hat"},{id:"beanie",slot:"hat"},{id:"glasses",slot:"face"},{id:"backpack",slot:"back"},{id:"labcoat",slot:"outer",outer:{c:"#fff",t:.013}}].map(i=>({...i,need:()=>true}));
  const item=id=>ITEMS.find(i=>i.id===id),C=()=>"#123456",C2=()=>"#654321",anchorFor=(ud,slot)=>ud?.[slot]||ud?.hat;
  const host=new Group(),K={T,player:{mesh:{userData:{hat:host}}}};
  `+style.slice(a,b)+`
  K.style={make,item,disposeProp:typeof disposeProp==="function"?disposeProp:undefined};
  `+avatar.slice(c,d)+`
  const resources=g=>g.children.map(m=>m.geometry),verify=(geos,n)=>{for(const g of geos)eq(g.disposals,n,"owned geometry disposal count");};
  apply();const first=worn.hat,firstGeos=resources(first),shared=first.children[0].material;
  eq(first.parent,host);apply();eq(worn.hat,first);verify(firstGeos,0);
  st.hat="beanie";apply();eq(first.parent,null);verify(firstGeos,1);eq(shared.disposals,0);
  const second=worn.hat,secondGeos=resources(second),otherHost=new Group();
  K.player.mesh.userData.hat=otherHost;apply();eq(second.parent,null);verify(secondGeos,1);eq(worn.hat.parent,otherHost);
  st.hat="cap";apply();eq(worn.hat.children[0].material,shared,"new accessories reuse the undisposed shared material");
  const last=worn.hat,lastGeos=resources(last);st.hat="";apply();eq(last.parent,null);verify(lastGeos,1);eq(shared.disposals,0);
  const inst={headFrame:new Group(),hatFrame:new Group(),backFrame:new Group(),bodyFrame:new Group()};
  wearProps(inst,["cap","glasses","backpack","labcoat"],false);
  const props=inst.props.slice(),geos=props.flatMap(resources),materials=props.flatMap(g=>g.children.map(m=>m.material));
  eq(props.length,4);eq(props[3].userData.outer.c,"#fff");eq(props[0].children[0].castShadow,false);verify(geos,0);
  wearProps(inst,["cap","glasses","backpack","labcoat"],false);eq(inst.props[0],props[0]);verify(geos,0);
  // Changing outfits and releasing a preview/crowd rig use this same path.
  wearProps(inst,["beanie"],true);for(const prop of props)eq(prop.parent,null);verify(geos,1);
  for(const material of materials)eq(material.disposals,0);
  const current=inst.props[0],currentGeos=resources(current);wearProps(inst,[],true);eq(current.parent,null);verify(currentGeos,1);
  eq(inst.props.length,0);wearProps(inst,[],true);verify(currentGeos,1);eq(shared.disposals,0);
  return checks;
 `);return run(assert);
}

function checkPaintRetry(source){
 const a=source.indexOf(" function dropOwnedAppearance("),b=source.indexOf("\n // 캐릭터 하나에 소품",a);
 if(a<0||b<0)throw Error("paint functions not found");
 let checks=0;const eq=(actual,expected,msg)=>{assert.equal(actual,expected,msg);checks++;};
 let fail="",disposed=0;
 function once(kind){if(fail===kind){fail="";throw Error("fixture "+kind);}}
 const group=(kind,value)=>({kind,value,parent:null,children:[{geometry:{dispose(){disposed++;}},material:{dispose(){disposed++;}}}],removeFromParent(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;}}});
 const bone=kind=>({uuid:kind,children:[],add(g){once(kind);g.parent=this;this.children.push(g);}});
 const head=bone("faceAttach"),hair=bone("tieAttach"),chest=bone("badgeAttach");
 const paint=new Function("hairHexOf","faceGroup","tieGroup","varsityBadge","schoolColor","colorOfPart","isSkin","paintFor","isEyeMat","hideMat",source.slice(a,b)+"\nreturn paint;")(
  ()=>"#111111",(_,v)=>{once("face");return group("face",v);},v=>group("tie",v),()=>group("badge",true),()=>"#123456",
  {head:"hair",top:"top",legs:"legs"},()=>false,(s,hex)=>{once(s.name);return {name:s.name,hex};},()=>false,{});
 const material=name=>({name}),piece=(slot,name)=>({slot,src:[material(name)],main:0,mesh:{visible:true,material:null}});
 const inst={headId:"head",headFrame:hair,chestSpot:{},chestBone:chest,spot:{},model:{getObjectByName:()=>head},pieces:[piece("head","Hair"),piece("top","shirt"),piece("legs","pants")]};
 const base={face:0,tie:0,varsity:false,colors:{hair:"#111111",top:"#224466",legs:"#333333"}};
 const p={...base,face:1,tie:2,varsity:true,colors:{...base.colors,top:"#557799",legs:"#666666"}};
 paint(inst,base);
 function failThenRetry(kind,key,verify){
  fail=kind;assert.throws(()=>paint(inst,p),/fixture/);checks++;
  eq(inst[key],"","failed "+kind+" must not be cached as complete");
  paint(inst,p);verify();
  const saved=[inst.faceObj,inst.tieObj,inst.badge,inst.pieces[1].mesh.material];paint(inst,p);
  eq(inst.faceObj,saved[0]);eq(inst.tieObj,saved[1]);eq(inst.badge,saved[2]);eq(inst.pieces[1].mesh.material,saved[3]);
  paint(inst,base);eq(head.children.length,0);eq(hair.children.length,0);eq(chest.children.length,0);
 }
 failThenRetry("face","faceKey",()=>{eq(head.children.length,1);eq(inst.faceObj.value,1);});
 failThenRetry("faceAttach","faceKey",()=>{eq(head.children.length,1);eq(inst.faceObj.value,1);});
 failThenRetry("tieAttach","tieKey",()=>{eq(hair.children.length,1);eq(inst.tieObj.value,2);});
 failThenRetry("badgeAttach","look",()=>{eq(chest.children.length,1);eq(inst.badge.value,true);});
 failThenRetry("pants","look",()=>{eq(inst.pieces[1].mesh.material.hex,p.colors.top);eq(inst.pieces[2].mesh.material.hex,p.colors.legs);});
 // A partial paint followed by reverting the edit must restore all materials.
 fail="pants";assert.throws(()=>paint(inst,p),/fixture/);checks++;
 eq(inst.pieces[1].mesh.material.hex,p.colors.top);
 paint(inst,base);eq(inst.pieces[1].mesh.material.hex,base.colors.top);eq(inst.pieces[2].mesh.material.hex,base.colors.legs);
 eq(head.children.length,0);eq(hair.children.length,0);eq(chest.children.length,0);
 return checks;
}

checkPaintRetry(avatarSource);
checkOwnedAppearance(avatarSource);
checkAccessoryGeometry(avatarSource,require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-style.js"),"utf8"));
async function checkPooledShadows(source){
 const a=source.indexOf(" function setAvatarShadows("),b=source.indexOf(" async function make(profile){"),end=source.indexOf("\n  const body=bodies.get(profile.body);",b);
 // Run the actual pool-hit path, without any GLB loading or a mock implementation of the fix.
 if(b<0||end<0)throw Error("avatar pool path not found");
 let checks=0;
 for(const tier of ["low","mid","high"])for(const previous of [false,true])for(const shell of [false,true]){
  const inst={pieces:[{mesh:{castShadow:previous}},{mesh:{castShadow:previous}}],shells:shell?[{castShadow:previous}]:[]};
  const pool=new Map([["same",[inst]]]),K={tier};
  const make=new Function("pool","partsKey","K",source.slice(a<0?b:a,end)+"\n }\nreturn make;")(pool,()=>"same",K);
  const reused=await make({});assert.equal(reused,inst);checks++;
  for(const mesh of [...inst.pieces.map(pc=>pc.mesh),...inst.shells]){assert.equal(mesh.castShadow,tier!=="low","reused avatar inherited old owner's shadow setting");checks++;}
  assert.equal(pool.get("same").length,0);checks++;
 }
 // Verify the role budget also covers already-created outer clothing.
 const helperEnd=source.indexOf("\n async function make(",a);
 const setShadows=new Function(source.slice(a,helperEnd)+"\nreturn setAvatarShadows;")();
 const inst={pieces:[{mesh:{castShadow:true}}],shells:[{castShadow:true}]};
 for(const enabled of [false,true,false]){setShadows(inst,enabled);assert.equal(inst.pieces[0].mesh.castShadow,enabled);assert.equal(inst.shells[0].castShadow,enabled);checks+=2;}
 return checks;
}
// Real Chromium keyboard navigation of the production startup component, isolated
// from the network and world so the test does not join a public room.
// Both startup and multiplayer name commits must use the active passport implementation.
function checkPassportNameCommit(travel,play,menu){
 const pick=play.slice(play.indexOf("  function pick(mode)"),play.indexOf("  // 지금 이 캠퍼스에 몇 명"));
 const save=menu.slice(menu.indexOf("  function saveName(n)"),menu.indexOf("  let composing"));
 assert(pick.includes("function pick(mode)")&&save.includes("function saveName(n)"));
 const run=new Function("assert",`
 const initial={id:"kept-id",name:"이전닉",color:"#123456",stamps:{kaist:{first:1,n:3}},xp:{kaist:42},since:1};
 for(const hub of [false,true]){
  const map=new Map([["univ.passport.v1",JSON.stringify(initial)]]);
  const localStorage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
  const built=[],listeners={};const S={id:"kaist",short:["KAIST","KAIST"]},K={onBuilt:f=>built.push(f),onFrame(){},on(){},net:{cleanName:v=>String(v||"").trim()||"학생"}};
  const window={KRPG:K,SCHOOL:S},I18N={L:a=>a},location={hostname:"localhost",search:"",href:"http://localhost/"},addEventListener=()=>{};
  const URLSearchParams=class{get(){return null;}},navigator={webdriver:true},document={getElementById:()=>field};
  if(hub)window.Passport={xp(){},stamp(){return this.get();},get:()=>JSON.parse(map.get("univ.passport.v1")),set(o){const p={...this.get(),...o};map.set("univ.passport.v1",JSON.stringify(p));return p;}};
  `+travel+`
  const field={value:"이전닉",addEventListener:(n,f)=>listeners[n]=f},nameIn={value:"새닉"},$=()=>field;let mode;const choose=v=>{mode=v;};
  `+pick+save+`
  pick("solo");assert.equal(mode,"solo");assert.equal(field.value,"새닉");assert.equal(K.travel.passport().name,"새닉");assert.equal(map.get("kaist.net.name"),"새닉");
  nameIn.value="";pick("multi");assert.equal(mode,"multi");assert.equal(K.travel.passport().name,"학생");
  saveName("다른닉");assert.equal(K.travel.passport().name,"다른닉");assert.equal(map.get("kaist.net.name"),"다른닉");
  const p=K.travel.passport();for(const k of ["id","color","stamps","xp","since"])assert.deepEqual(p[k],initial[k]);
  field.value="다른닉";built.forEach(f=>f());
  // Blurring an uncommitted draft (including a rejected rename or closing the dialog) must not save it.
  field.value="취소닉";listeners.change?.();assert.equal(K.travel.passport().name,"다른닉");assert.equal(map.get("kaist.net.name"),"다른닉");
  saveName("승인닉");assert.equal(K.travel.passport().name,"승인닉");assert.equal(map.get("kaist.net.name"),"승인닉");
 }
 `);
 run(assert);
}

function checkVolatilePassport(source) {
 const create = new Function("mode", "initial", `
  let blockedRead=mode==="blocked", blockedWrite=mode!=="normal";
  const KEY="univ.passport.v1", map=new Map(initial?[[KEY,JSON.stringify(initial)]]:[]);
  const localStorage={getItem:k=>{if(blockedRead)throw Error("denied");return map.get(k)||null;},setItem:(k,v)=>{if(blockedWrite)throw Error("quota");map.set(k,v);}};
  const built=[], K={onBuilt:f=>built.push(f),onFrame(){},on(){},net:{cleanName:v=>String(v||"").trim()||"학생"},rpg:{state:{xp:64}}};
  const window={KRPG:K,SCHOOL:{id:"kaist",short:["KAIST","KAIST"]}}, I18N={L:a=>a}, location={hostname:"localhost",search:"",href:"http://localhost/"}, navigator={webdriver:true}, document={getElementById:()=>null};
  const URLSearchParams=class{get(){return null;}},addEventListener=()=>{};
  `+source+`
  built.forEach(f=>f());
  return {travel:K.travel,allowWrites(){blockedWrite=false;blockedRead=false;},stored:()=>JSON.parse(map.get(KEY)||"null"),installHub(){window.Passport={xp(){throw Error("unusable hub");},get(){throw Error("unusable hub");},set(){throw Error("unusable hub");}};}};
 `);
 const initial={id:"keep-id",name:"이전닉",color:"#123456",stamps:{kaist:{first:1,n:3}},xp:{kaist:42},since:1};
 for(const mode of ["blocked","readonly"]){
  const x=create(mode,mode==="readonly"?initial:null), p=x.travel.passport();
  assert.equal(x.travel.passport().id,p.id,"storage denial must not generate a new friend identity on each read");
  assert.equal(x.travel.passport().color,p.color);
  assert.equal(p.stamps.kaist.n,mode==="readonly"?4:1);
  assert.equal(p.xp.kaist,64);
  x.travel.setName("새닉");assert.equal(x.travel.passport().name,"새닉","explicit name must remain for this page even if persistence fails");
  assert.equal(x.travel.passport().id,p.id);
  assert.deepEqual(x.travel.passport().stamps,p.stamps);
  assert.deepEqual(x.travel.passport().xp,p.xp);
  const detached=x.travel.passport();detached.name="draft";assert.equal(x.travel.passport().name,"새닉","read result must not mutate the stored session");
  if(mode==="readonly"){assert.equal(p.id,initial.id);assert.equal(p.color,initial.color);assert.deepEqual(x.stored(),initial);}
  x.installHub();assert.equal(x.travel.local,true,"late hub must not replace a working in-memory passport with broken storage");
  assert.equal(x.travel.passport().name,"새닉");
  x.allowWrites();x.travel.setName("복구닉");assert.equal(x.stored().name,"복구닉");assert.equal(x.stored().id,p.id);assert.deepEqual(x.stored().stamps,p.stamps);assert.deepEqual(x.stored().xp,p.xp);
 }
 const normal=create("normal",initial);
 normal.travel.setName("저장닉");assert.equal(normal.travel.passport().name,"저장닉");assert.equal(normal.stored().id,initial.id);assert.equal(normal.stored().stamps.kaist.n,4);assert.equal(normal.stored().xp.kaist,64);
 const damaged=[
  {data:[],visits:1},
  {data:{...initial,stamps:[],xp:[]},visits:1,keep:true},
  {data:{...initial,stamps:{kaist:"broken",snu:{first:2,n:5}},xp:{kaist:42,snu:100}},visits:1,keep:true,other:true},
  {data:{...initial,stamps:{kaist:{first:1,n:"broken"},snu:{first:2,n:5}},xp:{kaist:42,snu:100}},visits:1,keep:true,other:true}
 ];
 for(const c of damaged)for(const mode of ["normal","readonly"]){
  const x=create(mode,c.data),p=x.travel.passport();
  assert.equal(Array.isArray(p),false);
  assert.equal(Array.isArray(p.stamps),false);
  assert.equal(Array.isArray(p.xp),false);
  assert.equal(p.stamps.kaist.n,c.visits,"damaged stamp must not abort boot or disappear during JSON roundtrip");
  assert(Number.isFinite(p.stamps.kaist.first)&&p.stamps.kaist.first>0);
  assert.equal(p.xp.kaist,64);
  assert.equal(p.level,2);
  if(c.keep){assert.equal(p.id,initial.id);assert.equal(p.name,initial.name);assert.equal(p.color,initial.color);}
  if(c.other){assert.deepEqual(p.stamps.snu,c.data.stamps.snu);assert.equal(p.xp.snu,100);}
  x.travel.setName("복구닉");assert.equal(x.travel.passport().name,"복구닉");assert.equal(x.travel.passport().id,p.id);
  x.allowWrites();x.travel.setName("저장닉");assert.equal(x.stored().name,"저장닉");assert.equal(x.stored().id,p.id);
  assert.equal(x.stored().stamps.kaist.n,1);assert.equal(x.stored().xp.kaist,64);
 }
}

async function checkCampusListRetry(source) {
 const start=source.indexOf("  function fetchGames()"),end=source.indexOf("  let lastXP",start);
 assert(start>=0&&end>start,"production campus list loader not found");
 const create=new Function("replies",`
  let games=null,me=null,gamesRequest=null,calls=0;
  const S={id:"kaist"},HUB="https://example.invalid/";
  const fetch=()=>{calls++;return replies.shift()();};
 `+source.slice(start,end)+`
  return {fetchGames,get calls(){return calls;},get me(){return me;}};
 `);
 const list=[{id:"kaist",lat:36.37,lon:127.36},{id:"snu",lat:37.46,lon:126.95}];
 const success=()=>Promise.resolve({ok:true,json:()=>Promise.resolve({games:list})});
 const failures=[
  ()=>Promise.reject(Error("offline")),
  ()=>Promise.resolve({ok:false,status:503}),
  ()=>Promise.resolve({ok:true,json:()=>Promise.reject(Error("bad JSON"))}),
  ()=>Promise.resolve({ok:true,json:()=>Promise.resolve({games:{}})}),
  ()=>Promise.resolve({ok:true,json:()=>Promise.resolve({games:[null]})})
 ];
 for(const failure of failures){
  const x=create([failure,success]);
  assert.deepEqual(await x.fetchGames(),[],"failed hub fetch should return a safe fallback");
  assert.equal(x.me,null);
  assert.deepEqual(await x.fetchGames(),list,"reopening travel should retry after a temporary hub failure");
  assert.equal(x.calls,2);
  assert.equal(x.me,list[0]);
  assert.deepEqual(await x.fetchGames(),list);
  assert.equal(x.calls,2,"successful list should be cached");
 }
 let resolve;
 const y=create([()=>new Promise(r=>{resolve=r;})]);
 const first=y.fetchGames(),second=y.fetchGames();
 assert.equal(y.calls,1,"prefetch and opening travel must share a request");
 assert.equal(first,second);
 resolve({ok:true,json:()=>Promise.resolve({games:list})});
 assert.deepEqual(await first,list);assert.deepEqual(await second,list);
 assert.equal(y.me,list[0]);assert.equal(y.calls,1);
}

async function checkTravelArrivalRecovery(source) {
 const start=source.indexOf('    if (from && from !== S.id) {'),end=source.indexOf('    if (query.get("autojoin")',start);
 assert(start>=0&&end>start,"production arrival handler not found");
 const run=new Function("raw","from","readonly",`
  const S={id:"kaist",short:["KAIST","KAIST"]}, L=a=>a;
  let stored=raw, xp=0, notices=0, writes=0;
  const localStorage={getItem:()=>stored,setItem:(k,v)=>{if(readonly)throw Error("quota");stored=v;writes++;}};
  const fetchGames=()=>Promise.resolve([{id:"snu"}]),gname=g=>g.id;
  const K={toast(){notices++;},rpg:{addXP(n){xp+=n;}}};
  `+source.slice(start,end)+`
  return Promise.resolve().then(()=>({stored,xp,notices,writes}));
 `);
 for(const raw of ["null","[]","[1]","42","false",JSON.stringify("bad"),"{broken"]){
  const first=await run(raw,"snu",false);
  assert.equal(first.xp,30,"damaged arrival data must not suppress first visit");
  assert.equal(first.notices,1);
  assert.equal(first.writes,1);
  assert(Number.isFinite(JSON.parse(first.stored).snu));
  const again=await run(first.stored,"snu",false);
  assert.equal(again.xp,0,"a repaired arrival map must prevent repeat rewards");
  assert.equal(again.writes,0);
 }
 const prior=JSON.stringify({uw:123});
 const valid=await run(prior,"snu",false);
 assert.equal(valid.xp,30);assert.equal(JSON.parse(valid.stored).uw,123);
 assert.equal((await run(valid.stored,"snu",false)).xp,0);
 const hub=await run("null","hub",false);
 assert.equal(hub.xp,0);assert.equal(hub.writes,0);assert.equal(hub.notices,1);
 const same=await run("null","kaist",false);
 assert.equal(same.xp,0);assert.equal(same.notices,0);
 const denied=await run("null","snu",true);
 assert.equal(denied.xp,30);assert.equal(denied.notices,1);assert.equal(denied.writes,0);
}

function checkDirectPassportName(source){
 const start=source.indexOf("  function commitPassportName("),end=source.indexOf("  function open()",start);
 assert(start>=0&&end>start,"production passport name commit not found");
 const create=new Function(`
  let state="offline",allowed=true,name="이전닉",stored="이전닉",renames=[],events=[],field={value:name,disabled:false};
  const S={id:"kaist"},PP=()=>({set:o=>{name=o.name;}}),localStorage={setItem:(k,v)=>{if(k!=="kaist.net.name")throw Error(k);stored=v;}},$name=()=>field;
  const K={net:{status:()=>({state}),cleanName:v=>String(v).replace(/[<>]/g,"").trim()||"학생",rename:n=>{renames.push(n);if(!allowed)return false;state="connecting";return true;}},emit:(...args)=>events.push(args)};
 `+source.slice(start,end)+`
  return {commitPassportName,renames,events,field,status:(s,a=true)=>{state=s;allowed=a;},get saved(){return [name,stored];}};
 `);
 const p=create();
 assert.equal(p.commitPassportName(" <새닉> "),true);
 assert.deepEqual(p.saved,["새닉","새닉"]);assert.equal(p.field.value,"새닉");assert.deepEqual(p.events,[["passportName","새닉"]]);assert.deepEqual(p.renames,[]);
 for(const state of ["connecting","retrying","online"]){
  p.status(state,false);assert.equal(p.commitPassportName("거절닉"),false);assert.deepEqual(p.saved,["새닉","새닉"]);assert.equal(p.field.value,"새닉");assert.equal(p.events.length,1);
 }
 assert.deepEqual(p.renames,["거절닉"]);
 p.status("online");p.field.disabled=true;assert.equal(p.commitPassportName("승인닉"),true);assert.deepEqual(p.saved,["승인닉","승인닉"]);assert.deepEqual(p.renames,["거절닉","승인닉"]);assert.deepEqual(p.events[1],["passportName","승인닉"]);assert.equal(p.field.value,"새닉");
 p.status("offline");p.field.disabled=false;assert.equal(p.commitPassportName(""),true);assert.deepEqual(p.saved,["학생","학생"]);assert.equal(p.field.value,"학생");
}

async function checkStartupFocus(browser){
 const startupCSS=require("node:fs").readFileSync(require("node:path").join(__dirname,"../ui.css"),"utf8");
 const source=require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-play.js"),"utf8");
 // Include the real window-capture listener, which runs before the startup dialog's own capture handler.
 const adapter=require("node:fs").readFileSync(require("node:path").join(__dirname,"../gwanak-ui-adapter.js"),"utf8");
 const marker=adapter.indexOf("// Legacy controls remain available");
 const start=adapter.indexOf(' addEventListener("keydown",e=>{',marker),end=adapter.indexOf(" },true);",start);
 assert(marker>=0&&start>marker&&end>start,"production HUD keyboard listener not found");
 const hudKeys=adapter.slice(start,end+" },true);".length);
 for(const mobile of [false,true]){
  const page=await browser.newPage(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:800}});
  try{
   await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><div id="hud"><button id="behind">Game action</button><div id="card" hidden></div></div><input id="mp-name">');
   await page.addStyleTag({content:startupCSS});
   await page.evaluate(()=>{
    window.I18N={L:(a,b)=>a};window.KAIST_SERVER="wss://example.invalid/ws";
    window.SCHOOL={id:"kaist",short:["KAIST","KAIST"]};
    window.fetch=()=>Promise.resolve({ok:false});
    window.KRPG={onBuilt:f=>f(window.K)};
    window.K={player:{clearInput(){}},toast(){},emit(){},net:{status:()=>({state:"offline"}),join(o){window.startupJoined=o.name;return true;}},travel:{passport:()=>({name:"이전닉"})}};
    document.getElementById("mp-name").value="이전닉";
    Object.defineProperty(navigator,"webdriver",{value:false});
   });
   const netSource=require("node:fs").readFileSync(require("node:path").join(__dirname,"../net.js"),"utf8");
   const cleanName=netSource.split("\n").find(l=>l.includes("const cleanName = "));
   assert(cleanName,"production nickname sanitizer not found");
   await page.addScriptTag({content:`(()=>{${cleanName}\nK.net.cleanName=cleanName;})()`});
   await page.addScriptTag({content:source});
   await page.addScriptTag({content:`(()=>{const K=window.K,$=id=>document.getElementById(id),hud=$("hud"),menu={open:false},map={open:false,close(){window.shortcuts.push("closeMap");this.open=false;}};window.shortcuts=[];
    function openMenu(tab){window.shortcuts.push(tab);menu.open=true;}function closeMenu(){window.shortcuts.push("closeMenu");menu.open=false;}function openMap(){window.shortcuts.push("map");map.open=true;}
    ${hudKeys}})();`});
   const name=page.locator("#campus-play input"),multi=page.locator('#campus-play [data-mode="multi"]');
   const focused=()=>page.evaluate(()=>document.activeElement.dataset.mode||(document.activeElement.closest("#campus-play")?"name":"outside"));
   assert.equal(await focused(),"name");
   if(mobile){
    const card=page.locator("#campus-play .cp-card");
    for(const viewport of [{width:844,height:320},{width:320,height:240}]){
     await page.setViewportSize(viewport);
     const bounds=await card.boundingBox();
     assert(bounds.y>=0&&bounds.y+bounds.height<=viewport.height+1,"startup card must fit a short viewport");
     const scroll=await card.evaluate(c=>({range:c.scrollHeight-c.clientHeight,touch:getComputedStyle(c).touchAction}));
     assert(scroll.range>0&&scroll.touch==="pan-y","short startup card must allow vertical touch scrolling");
     for(const control of [multi,page.locator('#campus-play [data-mode="solo"]'),name]){
      await control.scrollIntoViewIfNeeded();
      const rect=await control.boundingBox();
      assert(rect.y>=bounds.y-1&&rect.y+rect.height<=bounds.y+bounds.height+1,"startup control must be reachable inside scrolling card");
     }
    }
    await page.setViewportSize({width:390,height:844});
    await name.focus();
   }
   await multi.focus();await page.keyboard.press("Shift+Tab");assert.equal(await focused(),"name","reverse Tab escaped the startup dialog");
   await name.focus();
   for(const [key,want] of [["Tab","multi"],["Tab","solo"],["Tab","name"],["Shift+Tab","solo"],["Shift+Tab","multi"],["Shift+Tab","name"]]){
    await page.keyboard.press(key);assert.equal(await focused(),want,"startup keyboard focus");
   }
   assert.deepEqual(await page.evaluate(()=>window.shortcuts),[],"HUD shortcuts must not interrupt startup Tab navigation");
   await multi.focus();
   for(const key of ["m","q"]){await page.keyboard.press(key);assert.deepEqual(await page.evaluate(()=>window.shortcuts),[],"startup choice must block game shortcuts");}
   await name.fill("한글닉");
   await name.evaluate(n=>{
    n.dispatchEvent(new CompositionEvent("compositionstart",{bubbles:true}));
    n.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true,cancelable:true,isComposing:true}));
   });
   assert.equal(await page.locator("#campus-play").count(),1,"IME Enter must not choose a mode");
   // Some IMEs cancel on blur without a compositionend event reaching this input.
   await multi.focus();await name.focus();
   // Empty input must replace a previous nickname; format controls must be removed just as in net.join.
   await name.fill(mobile?"":"한\u200b글닉");
   await page.keyboard.press("Enter");
   assert.equal(await page.locator("#campus-play").count(),0,"cancelled composition must not block normal Enter");
   const expectedName=mobile?"학생":"한글닉";
   assert.equal(await page.locator("#mp-name").inputValue(),expectedName);
   assert.equal(await page.evaluate(()=>window.startupJoined),expectedName,"startup join must use the canonical nickname");
   await page.locator("#behind").focus();
   for(const key of ["Tab","q","m"])await page.keyboard.press(key);
   assert.deepEqual(await page.evaluate(()=>window.shortcuts),["char","quests","map"],"game shortcuts must resume after choosing a mode");
   // Reopen the real startup component with a fresh session choice. Escape from
   // its focused nickname must match the buttons, but IME cancellation must not.
   await page.evaluate(()=>{
    try{sessionStorage.removeItem("univ.play.asked");}catch(e){}
    window.escapeModes=[];window.escapeJoins=0;
    K.emit=(event,mode)=>{if(event==="playMode")window.escapeModes.push(mode);};
    K.net.join=()=>{window.escapeJoins++;return true;};
   });
   await page.addScriptTag({content:source});
   assert.equal(await focused(),"name");
   await name.fill("한글별명");
   await name.evaluate(n=>{
    n.dispatchEvent(new CompositionEvent("compositionstart",{bubbles:true}));
    n.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true,cancelable:true,isComposing:true}));
   });
   assert.equal(await name.count(),1,"IME Escape must not select solo");
   await name.evaluate(n=>{
    n.dispatchEvent(new CompositionEvent("compositionend",{bubbles:true}));
    n.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true,cancelable:true,keyCode:229}));
   });
   assert.equal(await name.count(),1,"IME keyCode 229 Escape must not select solo");
   assert.deepEqual(await page.evaluate(()=>window.escapeModes),[]);
   await page.keyboard.press("Escape");
   assert.equal(await name.count(),0,"Escape from the focused nickname must select solo");
   assert.deepEqual(await page.evaluate(()=>window.escapeModes),["solo"]);
   assert.equal(await page.evaluate(()=>window.escapeJoins),0,"Escape must not join a multiplayer room");
   assert.equal(await page.locator("#mp-name").inputValue(),"한글별명");
  }finally{await page.close();}
 }
}

function checkChatIdentity(source){
 const identityStart=source.indexOf("  const myName ="),identityEnd=source.indexOf("  const sname =",identityStart);
 const connectStart=source.indexOf("  function connect()"),connectEnd=source.indexOf("  // 내 이름이 불린 말",connectStart);
 const eventsStart=source.indexOf('  K.on("netStatus", s => { renderTabs();'),eventsEnd=source.lastIndexOf("})();");
 assert(identityStart>=0&&identityEnd>identityStart&&connectStart>=0&&connectEnd>connectStart&&eventsStart>=0&&eventsEnd>eventsStart,"production chat functions not found");
 const visibleStart=source.indexOf("  const visible ="),visibleEnd=source.indexOf("  function setStatus",visibleStart);
 assert(visibleStart>=0&&visibleEnd>visibleStart,"production chat filter not found");
 const create=new Function(`
  let ws=null,retry=0,retryTimer=0,state="offline",name="이전닉",draft="이전닉",committed="이전닉",stored=null,storageDenied=false,room="",socket,tab="all";
  const muted=new Set(),history=[{school:"kaist",room:"plaza",text:"old"},{school:"kaist",room:"f-23456",text:"new"},{school:"other",room:"plaza",text:"other"}];
  let shown=[],renders=0;
  const render=()=>{shown=history.filter(visible).map(m=>m.text);renders++;};
  const handlers={},messages=[],opened=[];
  const I18N={L:(a,b)=>a};
    const cleanName = value => [...String(value ?? "").replace(/[\\p{C}<>]/gu,"").trim()].slice(0,12).join("") || I18N.L("학생","Student");
  const K={net:{cleanName,get online(){return state==="online";},status:()=>({state,name,room})},on:(n,f)=>handlers[n]=f,emit:n=>{if(n==="chatOpen")opened.push(messages.length);}};
  const L=(a,b)=>a,S={id:"kaist"},$=id=>id==="mp-name"?{value:draft}:null,passport=()=>({name:committed}),localStorage={getItem:key=>{if(storageDenied)throw Error("blocked");return key==="kaist.net.name"?stored:null;}};
  const endpoint=()=>({searchParams:{set(){}}}),clearTimeout=()=>{},setTimeout=()=>{},setStatus=()=>{},renderTabs=()=>{},receive=()=>{};
  class WebSocket{constructor(){socket=this;this.readyState=0;}send(raw){messages.push(JSON.parse(raw));}}
 `+source.slice(identityStart,identityEnd)+source.slice(connectStart,connectEnd)+source.slice(visibleStart,visibleEnd)+source.slice(eventsStart,eventsEnd)+`
  return {messages,opened,connect,open(){socket.readyState=1;socket.onopen();},
   view(t){tab=t;render();},get shown(){return shown;},get renders(){return renders;},
   online(n,r){name=n;draft=n;room=r;state="online";handlers.netStatus({state});},
   solo(n){name=n;draft=n;committed=n;state="offline";room="";handlers.playMode?.("solo");},
   edit(n){draft=n;},saved(n,p,denied=false){stored=n;committed=p;storageDenied=denied;},get identity(){return myName();},
   passportName(n){committed=n;handlers.passportName?.(n);},connecting(){state="connecting";},retrying(){state="retrying";},
   offline(){state="offline";room="";handlers.netStatus({state});}};
 `);
 const last=x=>x.messages[x.messages.length-1];
 const hello=(name,room)=>({t:"hello",name,room});
 // A room welcome can arrive before the separate chat connection opens.
 const early=create();early.connect();early.online("새닉","f-12345");
 assert.deepEqual(early.messages,[],"no send while the chat socket is connecting");
 early.open();assert.deepEqual(last(early),hello("새닉","f-12345"),"chat must publish current room and name when its socket opens");
 assert.deepEqual(early.opened,[1],"identity must be current before chatOpen listeners send");
 // The normal order, room changes, rename and leaving still use the existing protocol.
 const late=create();late.connect();late.open();
 assert.deepEqual(last(late),hello("이전닉",""));
 late.online("다온","plaza");assert.deepEqual(last(late),hello("다온","plaza"));
 late.online("다온","f-23456");assert.deepEqual(last(late),hello("다온","f-23456"));
 late.online("새이름","f-23456");assert.deepEqual(last(late),hello("새이름","f-23456"));
 late.offline();assert.deepEqual(last(late),{t:"hello",room:""});
 // Solo choice has no room welcome, and can occur on either side of chat open.
 const soloEarly=create();soloEarly.connect();soloEarly.solo("혼자닉");soloEarly.open();
 assert.deepEqual(last(soloEarly),hello("혼자닉",""));
 const soloLate=create();soloLate.connect();soloLate.open();soloLate.solo("혼자닉");
 assert.deepEqual(last(soloLate),hello("혼자닉",""));
 // Uncommitted input must not leak into a new chat socket or its hello.
 const cancelled=create();cancelled.edit("취소닉");cancelled.connect();cancelled.open();
 assert.deepEqual(last(cancelled),hello("이전닉",""),"offline cancelled edit must not become chat identity");
 cancelled.edit("미확정닉");cancelled.connect();cancelled.open();
 assert.deepEqual(last(cancelled),hello("이전닉",""),"reconnect ignores pending multiplayer input");
 cancelled.solo("승인닉");assert.deepEqual(last(cancelled),hello("승인닉",""));
 cancelled.edit("다른입력");assert.equal(cancelled.identity,"승인닉");
 cancelled.online("서버닉","plaza");cancelled.edit("거절닉");assert.equal(cancelled.identity,"서버닉");
 const legacy=create();legacy.saved("저장닉","");legacy.edit("미확정");assert.equal(legacy.identity,"저장닉");
 legacy.saved("학교닉","여권닉");assert.equal(legacy.identity,"여권닉");
 legacy.saved(null,"",true);assert.equal(legacy.identity,"학생","unavailable storage must not promote a draft");
 legacy.saved(null," <한글닉> ");assert.equal(legacy.identity,"한글닉","offline name uses canonical sanitizer");
 // An explicit passport save updates an already connected chat without a room join.
 const changed=create();changed.connect();changed.open();changed.passportName("여권새닉");
 assert.deepEqual(last(changed),hello("여권새닉",""));
 changed.connecting();const pending=changed.messages.length;changed.passportName("접속닉");
 assert.equal(changed.messages.length,pending,"do not publish a pending room rename");
 changed.retrying();changed.passportName("재접속닉");assert.equal(changed.messages.length,pending);
 changed.online("서버확정","plaza");assert.deepEqual(last(changed),hello("서버확정","plaza"));
 // Room-only messages already on screen must refresh without waiting for another chat packet.
 const view=create();view.connect();view.open();view.online("다온","plaza");view.view("room");
 assert.deepEqual(view.shown,["old"]);const before=view.renders;
 view.online("다온","plaza");assert.equal(view.renders,before,"peer count updates must not redraw unchanged room history");
 view.online("다온","f-23456");assert.deepEqual(view.shown,["new"],"room switch must immediately remove old room messages");
 view.offline();assert.deepEqual(view.shown,[],"leaving must immediately clear the room view");
 view.online("다온","plaza");assert.deepEqual(view.shown,["old"],"rejoining refreshes room history");
 view.view("all");const allBefore=view.renders;view.offline();assert.equal(view.renders,allBefore,"all-campus history is independent of room changes");
 assert.deepEqual(view.shown,["old","new","other"]);
}

function checkChatSendFailure(source){
 const section=(start,end)=>{const a=source.indexOf(start),b=source.indexOf(end,a);assert(a>=0&&b>a,"production chat send handler found");return source.slice(a,b);};
 const handler=prefix=>{const line=source.split("\n").find(s=>s.trimStart().startsWith(prefix));assert(line,"production handler found: "+prefix);return line;};
 const create=new Function(`
 let ws=null,fail=false,blurred=0,renders=0;
 const input={value:"한글 초안",blur(){blurred++;}},hb={},q={blur(){}},m={id:42},hearted=new Set(),ko="안녕하세요",en="Hi";
 const statuses=[],sent=[],L=(a,b)=>a,setStatus=t=>statuses.push(t),render=()=>renders++;
 const socket={readyState:1,send(raw){if(fail)throw Error("socket send failed");sent.push(JSON.parse(raw));}};
 `+section("  const send =","  // Room or nickname")+section("  function say()","  function autoJoin()")+handler("hb.onclick =")+handler("q.onclick =")+`
 return {input,hb,q,hearted,statuses,sent,say,send,connect(){ws=socket;},fail(v){fail=v;},disconnect(){ws=null;},get blurred(){return blurred;},get renders(){return renders;}};
 `);
 const x=create();
 x.hb.onclick();assert(!x.hearted.has(42),"offline heart must remain retryable");assert.equal(x.renders,0);
 x.say();assert.equal(x.input.value,"한글 초안");assert.equal(x.blurred,0);
 x.q.onclick();assert.equal(x.sent.length,0);assert.equal(x.statuses.length,3);
 x.connect();x.fail(true);
 x.say();assert.equal(x.input.value,"한글 초안","failed send must preserve draft");assert.equal(x.blurred,0);
 x.hb.onclick();assert(!x.hearted.has(42));assert.equal(x.renders,0);
 x.q.onclick();assert.equal(x.sent.length,0);assert.equal(x.statuses.length,6);
 x.fail(false);x.say();assert.equal(x.input.value,"");assert.equal(x.blurred,1);
 x.hb.onclick();x.hb.onclick();assert(x.hearted.has(42));assert.equal(x.renders,1);
 x.q.onclick();assert.deepEqual(x.sent,[{t:"say",text:"한글 초안"},{t:"heart",id:42},{t:"say",text:"안녕하세요"}]);
 x.disconnect();assert.equal(x.send({t:"hello"}),false);
}

function checkFriendSendFailure(source,chatSource){
 const section=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,"production friend send section");return s.slice(i,j);};
 const handler=source.split("\n").find(l=>l.includes('form.onsubmit')&&l.includes('t: "dm"'));
 assert(handler,"production DM form handler");
 const helper=source.includes("  function sendFriendMessage(")?section(source,"  function sendFriendMessage(","  function dmBox("):"";
 const make=new Function(`
 let ws=null,fail=false,now=100000;
 const input={value:"한글 쪽지"},form={},f={pid:"friend01"},L=(a,b)=>a,notices=[],sent=[],dmDrafts=new Map([[f.pid,input.value]]);
 const socket={readyState:1,send(raw){if(fail)throw Error("closed during send");sent.push(JSON.parse(raw));}};
 const Date={now:()=>now},K={chat:{get open(){return !!ws&&ws.readyState===1;},send:m=>send(m)},toast:t=>notices.push(t)};
 `+section(chatSource,"  const send =","  // Room or nickname")+helper+handler+
 section(source,"  let lastInv =","  let card =")+`
 return {input,form,f,invite,sent,notices,connect(){ws=socket;},disconnect(){ws=null;},fail(v){fail=v;},advance(ms){now+=ms;},setDraft(v){input.value=v;dmDrafts.set(f.pid,v);},get draft(){return dmDrafts.get(f.pid)||"";}};
 `);
 const submit=x=>x.form.onsubmit({preventDefault(){}});
 const x=make();
 submit(x);assert.equal(x.input.value,"한글 쪽지");assert.equal(x.draft,"한글 쪽지");assert.equal(x.notices.length,1);
 x.connect();x.fail(true);submit(x);
 assert.equal(x.input.value,"한글 쪽지","socket send failure must keep typed DM");assert.equal(x.draft,"한글 쪽지");assert.equal(x.sent.length,0);assert.equal(x.notices.length,2);
 x.fail(false);submit(x);assert.equal(x.input.value,"");assert.equal(x.draft,"");assert.deepEqual(x.sent,[{t:"dm",to:"friend01",text:"한글 쪽지"}]);
 x.setDraft("   ");submit(x);assert.equal(x.sent.length,1);
 const y=make();y.connect();y.fail(true);y.invite(y.f);assert.equal(y.sent.length,0);assert.equal(y.notices.length,1);
 y.fail(false);y.invite(y.f);assert.equal(y.sent.length,1,"failed invite must not start cooldown");assert.equal(y.sent[0].inv,1);
 y.invite(y.f);assert.equal(y.sent.length,1);assert.equal(y.notices.length,2);
 y.advance(30000);y.invite(y.f);assert.equal(y.sent.length,2);
 y.disconnect();y.advance(30000);y.invite(y.f);assert.equal(y.sent.length,2);assert.equal(y.notices.length,3);
 y.connect();y.invite(y.f);assert.equal(y.sent.length,3);
}

function checkFriendRequestFailure(source,netSource){
 const section=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,"friend request regression source found");return s.slice(i,j);};
 const make=new Function(`
 let state="online",mode="closed",sent=[],notices=[];
 const socket={get readyState(){return mode==="closed"?3:1;},send(raw){if(mode==="throw")throw Error("closed during send");sent.push(JSON.parse(raw));}};
 const WebSocket={OPEN:1},L=(a,b)=>a,me=()=>({id:"friend01"}),document={createElement:()=>({})};
 const K={net:{get online(){return state==="online";},`+
 netSource.split("\n").find(l=>l.includes('social: m => state === "online"')).trim()+`},toast:t=>notices.push(t)};
 `+section(netSource,"    function send(message)","    function setHost(")+section(source,"  const asked =","  function askCard(")+`
 const row={append(b){this.button=b;}};
 K.peerActions[0](row,"peer1",{name:"친구"});
 return {row,sent,notices,asked,mode(v){mode=v;},state(v){state=v;},rerender(){const r={append(b){this.button=b;}};K.peerActions[0](r,"peer1",{name:"친구"});return r.button;}};
 `);
 const x=make(),b=x.row.button;
 assert.equal(b.disabled,false);
 b.onclick();assert.equal(b.disabled,false,"closed socket must not disable friend request");assert.equal(x.asked.size,0);assert.equal(x.sent.length,0);assert.equal(x.notices.length,1);
 x.mode("throw");assert.doesNotThrow(()=>b.onclick());assert.equal(b.disabled,false);assert.equal(x.asked.size,0);assert.equal(x.notices.length,2);
 x.state("offline");b.onclick();assert.equal(b.disabled,false);assert.equal(x.notices.length,3);
 x.state("online");x.mode("ok");b.onclick();assert.equal(b.disabled,true);assert.equal(x.asked.size,1);assert.deepEqual(x.sent,[{kind:"friendAsk",to:"peer1",pid:"friend01",t:"social"}]);assert.equal(x.notices.length,4);
 b.onclick();assert.equal(x.sent.length,1);assert.equal(x.rerender().disabled,true);
}

function checkFriendAcceptanceFailure(source,netSource){
 const section=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,"friend acceptance regression source found");return s.slice(i,j);};
 const start=source.includes("  function sendFriendOk(")?"  function sendFriendOk(":"  function askCard(";
 const make=new Function(
 'let state="online",mode="closed",sent=[],notices=[],friends=[],card=null,cardT=0;'+
 'const asked=new Set(),paired=new Set(),events={},PID=/^[a-z0-9]{6,24}$/,me=()=>({id:"friend01"}),L=(a,b)=>a,clean=s=>s;'+
 'const add=(pid,name)=>{if(!friends.some(f=>f.pid===pid))friends.push({pid,name});return true;};'+
 'const element=()=>({children:[],setAttribute(){},append(...c){this.children.push(...c);},remove(){this.removed=true;}});'+
 'const document={createElement:element,body:element()},setTimeout=()=>1,clearTimeout=()=>{};'+
 'const WebSocket={OPEN:1},socket={get readyState(){return mode==="closed"?3:1;},send(raw){if(mode==="throw")throw Error("closed during send");sent.push(JSON.parse(raw));}};'+
 'const K={net:{get online(){return state==="online";},'+netSource.split("\n").find(l=>l.includes('social: m => state === "online"')).trim()+'},toast:t=>notices.push(t),on:(e,f)=>events[e]=f};'+
 section(netSource,"    function send(message)","    function setHost(")+section(source,start,'  K.on("chatOpen", share);')+
 'return {receive:m=>events.netSocial(m),get card(){return card;},friends,paired,sent,notices,mode(v){mode=v;},state(v){state=v;}};');
 const msg={kind:"friendAsk",id:"peer1",pid:"friend02",name:"친구"};
 const x=make();x.receive(msg);const c=x.card,yes=c.children[1];
 yes.onclick();assert.equal(x.card,c,"failed acceptance must leave card available");assert.equal(x.friends.length,0);assert.equal(x.paired.size,0);assert.equal(x.sent.length,0);
 x.mode("throw");assert.doesNotThrow(()=>yes.onclick());assert.equal(x.card,c);assert.equal(x.notices.length,2);
 x.mode("ok");x.state("offline");yes.onclick();assert.equal(x.card,c);assert.equal(x.sent.length,0);
 x.state("online");yes.onclick();assert.equal(x.card,null);assert.equal(x.friends.length,1);assert(x.paired.has("peer1"));assert.deepEqual(x.sent,[{kind:"friendOk",to:"peer1",pid:"friend01",t:"social"}]);
 yes.onclick();assert.equal(x.sent.length,1,"closed card must not send twice");
 x.mode("throw");assert.doesNotThrow(()=>x.receive(msg));assert(x.card,"failed automatic acceptance must offer a retry");
 const oldCard=x.card;x.receive({...msg,id:"peer2",pid:"friend03"});oldCard.children[1].onclick();assert.equal(x.sent.length,1);assert.equal(x.friends.length,1);assert.notEqual(x.card,oldCard);
 x.card.children[2].onclick();assert.equal(x.card,null);
 x.mode("ok");x.receive(msg);assert.equal(x.card,null);assert.equal(x.sent.length,2,"existing friend still receives automatic acceptance");
 x.receive({...msg,pid:"friend01"});assert.equal(x.card,null);assert.equal(x.sent.length,2);
}

function checkChatAutoPreference(source){
 const a=source.indexOf("  const PREF ="),b=source.indexOf("  const query =",a);
 const c=source.indexOf("  function toggle("),d=source.indexOf("  function say(",c);
 const e=source.indexOf('    const cb = '),f=source.indexOf("    opt.append(cb",e);
 assert(a>=0&&b>a&&c>=0&&d>c&&e>=0&&f>e,"chat preference handlers found");
 const make=new Function(`
 let value="auto", autoCheck, joins=0, ws={}, unread=0;
 const panel={hidden:true},input={focus(){}},K={mobileUI:{touch:()=>true}};
 const showBadge=()=>{},render=()=>{},connect=()=>{},setTimeout=()=>{},autoJoin=()=>joins++;
 const localStorage={getItem:()=>value,setItem:(k,v)=>{value=v;}};
 const document={createElement:()=>({checked:false})};
 `+source.slice(a,b)+source.slice(c,d)+source.slice(e,f)+`
 return {cb,toggle,save:v=>{value=v;},get value(){return value;},get joins(){return joins;}};
 `);
 const m=make();
 assert.equal(m.cb.checked,true);
 m.save("off");m.toggle(true);
 assert.equal(m.cb.checked,false,"solo selection must be reflected the first time chat opens");
 m.cb.checked=true;m.cb.onchange();assert.equal(m.value,"auto");assert.equal(m.joins,1);
 m.toggle(false);m.save("off");m.toggle(true);
 assert.equal(m.cb.checked,false,"leaving multiplayer must be reflected when chat reopens");
 m.toggle(false);m.save("auto");m.toggle(true);assert.equal(m.cb.checked,true);
 m.cb.checked=false;m.cb.onchange();assert.equal(m.value,"off");assert.equal(m.joins,1);
}

async function checkChatScroll(browser){
 const fs=require("node:fs"),path=require("node:path");
 const source=fs.readFileSync(path.join(__dirname,"../campus-chat.js"),"utf8"),css=fs.readFileSync(path.join(__dirname,"../ui.css"),"utf8");
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:800},hasTouch:mobile});
  try{
   await page.setContent('<div id="hud"></div>');
   await page.addStyleTag({content:css});
   await page.evaluate(()=>{window.I18N={L:(a,b)=>a};window.SCHOOL={id:"kaist",short:["KAIST","KAIST"]};window.KRPG={mobileUI:{touch:()=>true},onBuilt:f=>f(),on:()=>{},emit:()=>{},addButton:()=>null};});
   const netSource=fs.readFileSync(path.join(__dirname,"../net.js"),"utf8");
   const cleanName=netSource.split("\n").find(l=>l.includes("const cleanName = "));
   assert(cleanName,"production nickname sanitizer not found");
   // The standalone chat DOM omits net.js boot; use its real sanitizer, not a permissive stub.
   await page.addScriptTag({content:`(()=>{${cleanName}\nKRPG.net={cleanName,online:false};})()`});
   await page.addScriptTag({content:source});
   const result=await page.evaluate(()=>{
    const c=KRPG.chat,msg=i=>({id:i,school:"kaist",room:"plaza",name:"tester",text:"Message "+i+" "+"test ".repeat(12)});
    c.toggle(true);c.receive({t:"history",list:Array.from({length:60},(_,i)=>msg(i+1))});
    const box=document.querySelector(".cc-list"),bottom=()=>box.scrollHeight-box.clientHeight-box.scrollTop;
    const anchor=()=>Array.from(box.querySelectorAll(".cc-m")).find(r=>r.getBoundingClientRect().bottom>box.getBoundingClientRect().top);
    box.scrollTop=350;
    const before=anchor().textContent,offset=anchor().getBoundingClientRect().top-box.getBoundingClientRect().top;
    c.receive({t:"chat",...msg(61)});
    const preserved=before===anchor().textContent&&Math.abs(anchor().getBoundingClientRect().top-box.getBoundingClientRect().top-offset)<=2;
    box.scrollTop=box.scrollHeight;c.receive({t:"chat",...msg(62)});const follows=bottom()<=1;
    box.scrollTop=100;c.setTab("school");const tab=bottom()<=1;
    box.scrollTop=100;c.toggle(false);c.toggle(true);const reopen=bottom()<=1;
    return {preserved,follows,tab,reopen};
   });
   assert.deepEqual(result,{preserved:true,follows:true,tab:true,reopen:true},"chat scrolling "+(mobile?"mobile":"desktop"));
  }finally{await page.close();}
 }
}


async function checkPortraitToasts(browser){
 const fs=require("node:fs"),path=require("node:path"),read=n=>fs.readFileSync(path.join(__dirname,"..",n),"utf8");
 const css=["ui.css","gwanak-menus.css","campus-dock.css","gwanak-hud.css","gwanak-quest-tracker.css","gwanak-kaist-theme.css"].map(read).join("\n");
 const source=read("gwanak-ui-adapter.js"),a=source.indexOf(" const syncToasts=()=>{"),b=source.indexOf(" const syncTracker=()=>{",a);
 assert(a>=0&&b>a,"toast layout observer found");
 const html='<meta name="viewport" content="width=device-width,initial-scale=1"><div id="hud"><div id="overview"><div id="stat"><div class="gk-status-head">KAIST Online</div><div id="lvl">Lv.1 0 XP</div><div class="xp"></div><div id="title">새내기 발견 0</div><div class="vitals">HP <progress value="100" max="100"></progress> 100/100</div></div><div id="shuttle-shift"><strong>OLEV 셔틀 운전 알바</strong><div>학생식당 402 m</div></div></div><section id="gk-mini-panel"><div class="gk-mini-head">캠퍼스 <button>지도 크게</button></div><canvas id="mini" width="180" height="180"></canvas><div id="gk-time"><div class="gk-clock">08:20</div><div class="gk-time-controls"><button>Ⅱ</button><button>−</button><button>×1</button><button>+</button></div></div></section><section id="qn-tracker" class="panel" style="top:280px;right:12px;position:fixed"><div class="qh"><b>🎯 목표</b></div></section><div id="toasts"><div class="toast gold">👕 새 소품이 열렸다: 롱 패딩 (👕 꾸미기)</div></div></div>';
 for(const [width,height] of [[390,844],[320,568],[560,900],[1280,800],[844,390]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<900});
  try{
   await page.setContent("<style>"+css+"\n.toast{animation:none}</style>"+html);
   await page.addScriptTag({content:'{const hud=document.getElementById("hud"),overview=document.getElementById("overview");'+source.slice(a,b)+'}'});
   const measure=()=>page.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),t=r(".toast"),o=r("#overview"),m=r("#gk-mini-panel"),q=r("#qn-tracker"),overlap=(x,y)=>x.left<y.right&&x.right>y.left&&x.top<y.bottom&&x.bottom>y.top;return {top:t.top,ob:o.bottom,right:t.right,ow:overlap(t,o),mw:overlap(t,m),qw:overlap(t,q),center:(t.left+t.right)/2};});
   if(width<=560&&height>width){
    const check=async()=>{const v=await measure();assert(v.top>=v.ob+7&&!v.ow&&!v.mw&&!v.qw&&v.right<=width,"portrait toast overlaps HUD: "+JSON.stringify(v));};
    await check();
    await page.evaluate(()=>document.getElementById("shuttle-shift").style.height="120px");
    await page.waitForFunction(()=>document.querySelector(".toast").getBoundingClientRect().top>=document.getElementById("overview").getBoundingClientRect().bottom+7);
    await check();
   }else{const v=await measure();assert(Math.abs(v.center-width/2)<1&&v.top===12,"desktop/landscape toast unchanged");}
  }finally{await page.close();}
 }
}

// Exercise the actual shipped male/female GLB clips with Three's real mixer.
// Interact contains repeated quaternion samples, which must not accumulate seating bends.
function checkHeadLookOverlay(source,T,assert){
 const start=source.indexOf(" const qa=new T.Quaternion()"),end=source.indexOf(" // 앉음 정도.",start),tickLine=source.split("\n").find(line=>line.includes(" const tick=(inst,dt)=>"));
 const releaseStart=source.indexOf(" function clearDriverSeat("),releaseEnd=source.indexOf("\n function play(",releaseStart);
 const pool=new Map();
 const {tick,release}=new Function("T","reshape","hatHair","outerShell","pool","wearProps",source.slice(start,end)+"\n"+tickLine+"\n"+source.slice(releaseStart,releaseEnd)+"\nreturn {tick,release};")(T,()=>{},()=>{},()=>{},pool,()=>{});
 let checks=0;
 const equal=(actual,expected,label)=>{const angle=actual.clone().normalize().angleTo(expected.clone().normalize());assert(angle<1e-5,label+" angle "+angle);checks++;};
 for(const yaw of [0,.8,-1.4])for(const side of [-1,1]){
  const wrapper=new T.Group(),model=new T.Group(),head=new T.Bone();head.name="Head";model.add(head);wrapper.add(model);wrapper.rotation.y=yaw;
  const base=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.18);
  head.quaternion.copy(base);
  const track=new T.QuaternionKeyframeTrack("Head.quaternion",[0,1],[...base.toArray(),...base.toArray()]);
  const mixer=new T.AnimationMixer(model);mixer.clipAction(new T.AnimationClip("constant",1,[track])).play();
  const inst={wrapper,model,mixer,key:"rig-"+yaw+"-"+side,pieces:[],lookAt:wrapper.localToWorld(new T.Vector3(2*side,0,3))};
  for(let i=0;i<90;i++){
   tick(inst,i%7===0?0:1/60);
   const expected=base.clone().premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.abs(inst.lookYaw)<1e-3?0:inst.lookYaw));
   equal(head.quaternion,expected,"constant track frame "+i);
  }
  // A nearby target (or a fading NPC gaze) must never rotate the authored Death pose.
  assert(Math.abs(inst.lookYaw)>.1,"precondition: gaze active");checks++;
  inst.clip="death";
  for(let i=0;i<60;i++){
   if(i===15)inst.lookAt=null;
   if(i===30)inst.lookAt=wrapper.localToWorld(new T.Vector3(-2*side,0,3));
   tick(inst,i%7===0?0:1/60);
   equal(head.quaternion,base,"death keeps authored head pose "+i);
   assert.equal(inst.lookYaw,0,"death clears residual gaze");checks++;
   assert.equal(inst.headPose.active,false,"death has no additive head overlay");checks++;
  }
  inst.clip="idle";inst.lookAt=wrapper.localToWorld(new T.Vector3(2*side,0,3));tick(inst,.1);
  assert(Math.abs(inst.lookYaw)>.1,"gaze resumes after recovery");checks++;
  inst.lookAt=null;for(let i=0;i<180;i++)tick(inst,1/60);
  equal(head.quaternion,base,"return to authored pose");
  inst.lookAt=wrapper.localToWorld(new T.Vector3(2*side,0,3));tick(inst,.1);
  release(inst);equal(head.quaternion,base,"pool release restores authored pose");
  assert.equal(inst.lookAt,undefined);assert.equal(inst.lookYaw,0);assert.equal(inst.headPose.active,false);checks+=3;
 }
 return checks;
}

// The stride IK stores the sampled animation pose. Returning a running rig
// must clear that overlay before the mixer restores the original binding.
function checkStridePoolRelease(source,T,assert){
 const get=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
 const pool=new Map(),defs=get(" function clearDriverSeat(inst){","\n function play(")+get(" function restoreSeat("," function sit(")+get(" function restoreLookHead("," function lookHead(")+get(" function restoreStride("," function aim(");
 const {release,restoreStride}=new Function("pool","wearProps",defs+"\nreturn {release,restoreStride};")(pool,()=>{});
 let checks=0;
 for(const [i,sign] of [1,-1,1,-1,1].entries()){
  const wrapper=new T.Group(),model=new T.Group(),hip=new T.Bone(),foot=new T.Bone(),leg=new T.Bone();
  hip.name="Hip";foot.name="Foot";leg.name="Leg";model.add(hip,foot,leg);wrapper.add(model);
  hip.position.y=.5;foot.position.z=.1;const rest=leg.quaternion.clone();
  const mixer=new T.AnimationMixer(model),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.4*sign);
  const clip=new T.AnimationClip("run",1,[new T.VectorKeyframeTrack("Hip.position",[0,1],[0,1,0,0,1,0]),new T.VectorKeyframeTrack("Foot.position",[0,1],[0,0,.3*sign,0,0,.3*sign]),new T.QuaternionKeyframeTrack("Leg.quaternion",[0,1],[...q.toArray(),...q.toArray()])]);
  mixer.clipAction(clip).play();mixer.update(.2);
  const inst={wrapper,model,mixer,key:"stride-"+i,pieces:[],strideAmp:1.5,airT:.6,strideState:{active:true,saved:[[hip,hip.position.clone()],[foot,foot.position.clone()],[leg,leg.quaternion.clone()]]}};
  hip.position.y-=.2;foot.position.z+=.2;leg.quaternion.identity();
  release(inst);
  assert.equal(inst.strideState.active,false,"returned rig has no active stride overlay");checks++;
  assert.equal(inst.strideAmp,1);checks++;assert.equal(inst.airT,undefined);checks++;
  assert.equal(pool.get(inst.key).pop(),inst,"same rig reused");checks++;
  restoreStride(inst); // next tick must not overwrite the restored binding
  assert.equal(hip.position.y,.5,"rest hip preserved");checks++;
  assert.equal(foot.position.z,.1,"rest foot preserved");checks++;
  assert(leg.quaternion.angleTo(rest)<1e-6,"rest leg preserved");checks++;
 }
 return checks;
}

function checkPoolMotionHistory(source,assert){
 const get=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i);if(i<0||j<0)throw Error("avatar motion functions not found");return source.slice(i,j);};
 const pool=new Map(),defs=get(" function clearDriverSeat(inst){","\n function play(")+get(" function restoreSeat("," function sit(")+get(" function restoreLookHead("," function lookHead(")+get(" function restoreStride("," function aim(");
 const release=new Function("pool","wearProps",defs+"\nreturn release;")(pool,()=>{});
 const frame=new Function("player","P","dt","clip","v","w",get("if(w){let dy=P.yaw","}\n    }\n   }\n   if((choose"));
 let checks=0;
 for(const state of [{wasAir:true,land:0},{wasAir:false,land:.14}]){
  const wrapper={rotation:{z:0,set(x,y,z){this.z=z;}},position:{set(){}},removeFromParent(){}};
  const player={key:"reuse",pieces:[],wrapper,mixer:{stopAllAction(){}},...state,lastYaw:Math.PI,perched:true,idleT:8,glanceAt:10,glance:.75};
  release(player);assert.equal(pool.get("reuse").pop(),player);checks++;
  const P={yaw:0,jumping:false};
  frame(player,P,.016,"run",10,wrapper);
  assert.equal(player.dip,0,"reused rig must not land from a previous owner's jump");checks++;
  assert.equal(wrapper.rotation.z,0,"reused rig must not lean from a previous owner's heading");checks++;
  assert.equal(player.land,0);checks++;assert.equal(player.perched,false);checks++;
  assert.equal(player.idleT,0);checks++;assert.equal(player.glance,0);checks++;assert.equal(player.glanceAt,0);checks++;
  P.jumping=true;frame(player,P,.016,"run",1,wrapper);assert.equal(player.wasAir,true);checks++;
  P.jumping=false;P.yaw=.1;frame(player,P,.016,"run",10,wrapper);
  assert(player.dip>0,"new landing still bends the knees");checks++;
  assert(wrapper.rotation.z<0,"new turn still leans");checks++;
 }
 return checks;
}

async function checkSeatAnimation(source){
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,".."),T=require(path.join(root,"three.min.js"));
 const priorWindow=global.window,priorProgress=global.ProgressEvent;
 global.window={THREE:T};global.ProgressEvent??=class{constructor(type,options){this.type=type;Object.assign(this,options);}};
 try{
  require(path.join(root,"avatar-gltf-loader.js"));
  const start=source.indexOf(" const qa=new T.Quaternion()"),end=source.indexOf(" // 앉음 정도.",start),tickLine=source.split("\n").find(line=>line.includes(" const tick=(inst,dt)=>"));
  assert(start>=0&&end>start&&tickLine,"seating and tick functions");
  const {sit,tick,bend}=new Function("T","reshape","hatHair","outerShell",source.slice(start,end)+"\n"+tickLine+"\nreturn {sit,tick,bend};")(T,()=>{},()=>{},()=>{});
  const names=["UpperLegL","LowerLegL","UpperLegR","LowerLegR"];let checks=0;
  for(const body of ["m","f"]){
   const bytes=fs.readFileSync(path.join(root,"avatar-assets","anims-"+body+".glb"));
   const base=await new Promise((resolve,reject)=>new T.GLTFLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),"",resolve,reject));
   for(const clip of ["Interact","Idle"]){
    const make=()=>{const model=base.scene.clone(true),wrapper=new T.Group(),bones={};wrapper.add(model);model.traverse(o=>bones[o.name]=o);const mixer=new T.AnimationMixer(model);mixer.clipAction(base.animations.find(c=>c.name===clip)).play();const legRig=Object.fromEntries(["L","R"].map(side=>[side,{u:bones["UpperLeg"+side],l:bones["LowerLeg"+side],f:bones["Foot"+side]}]));return {wrapper,bones,mixer,legRig};};
    const inst=make(),ref=make();
    const footRelative=rig=>{rig.wrapper.updateMatrixWorld(true);return ["L","R"].map(side=>{const {l,f}=rig.legRig[side];return new T.Matrix4().copy(l.matrixWorld).invert().multiply(f.matrixWorld);});};
    // Decomposing the slightly nonuniform authored scale can introduce tiny shear error.
    const compareFeet=(expected,label)=>{const actual=footRelative(inst);for(let j=0;j<2;j++){const d=Math.max(...actual[j].elements.map((v,i)=>Math.abs(v-expected[j].elements[i])));assert(d<1e-4,body+"/"+clip+" "+label+" foot/shin separation "+d);checks++;}};
    const compare=label=>{for(const name of names){
     const q=inst.bones[name].quaternion.toArray(),r=ref.bones[name].quaternion.toArray();
     const d=Math.min(q.reduce((s,v,i)=>s+(v-r[i])**2,0),q.reduce((s,v,i)=>s+(v+r[i])**2,0));
     assert(d<1e-10,body+"/"+clip+" "+label+" "+name+" quaternion drift "+d);checks++;
    }};
    for(let i=0;i<150;i++){
     const dt=i%17===0?0:1/60,amount=i<120?1:i<135?.4:0;
     tick(inst,dt);ref.mixer.update(dt);compare("base "+i);
     const expected=footRelative(ref);compareFeet(expected,"base "+i);
     sit(inst,amount);compareFeet(expected,"seat "+i);const saved=names.map(name=>ref.bones[name].quaternion.clone());
     if(amount>.01){ref.wrapper.updateMatrixWorld(true);for(const side of ["L","R"]){bend(ref.bones["UpperLeg"+side],-1.5*amount,ref);bend(ref.bones["LowerLeg"+side],1.55*amount,ref);}}
     compare("seat "+i);sit(inst,amount);compare("repeat "+i);compareFeet(expected,"repeat "+i);
     names.forEach((name,j)=>ref.bones[name].quaternion.copy(saved[j]));
    }
   }
  }
  console.log("Actual GLB seating regression:",checks,"checks");
 }finally{
  if(priorWindow===undefined)delete global.window;else global.window=priorWindow;
  if(priorProgress===undefined)delete global.ProgressEvent;else global.ProgressEvent=priorProgress;
 }
}

async function checkAuthoredDeathHost(source){
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,".."),T=require(path.join(root,"three.min.js"));
 const priorWindow=global.window,priorProgress=global.ProgressEvent;
 global.window={THREE:T};global.ProgressEvent??=class{constructor(type,options){this.type=type;Object.assign(this,options);}};
 try{
  require(path.join(root,"avatar-gltf-loader.js"));
  const a=source.indexOf(" function alignDeathHost("),b=source.indexOf(" // 앉은 자세",a);
  assert(a>=0&&b>a,"death host alignment helper");
  const align=new Function(source.slice(a,b)+"\nreturn alignDeathHost;")();
  const c=source.indexOf("if(w){let dy=P.yaw"),d=source.indexOf("}\n    }\n   }\n   if((choose",c);
  assert(c>=0&&d>c,"local post-animation frame");
  const frame=new Function("player","P","dt","clip","v","w",source.slice(c,d));
  let checks=0;
  for(const body of ["m","f"]){
   const bytes=fs.readFileSync(path.join(root,"avatar-assets","anims-"+body+".glb"));
   const g=await new Promise((r,j)=>new T.GLTFLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),"",r,j));
   const make=()=>{const model=g.scene.clone(true),host=new T.Group(),wrapper=new T.Group();host.add(wrapper);wrapper.add(model);
    const mixer=new T.AnimationMixer(model),death=mixer.clipAction(g.animations.find(c=>c.name==="Death"));
    death.setLoop(T.LoopOnce,1);death.clampWhenFinished=true;death.play();mixer.update(1.06);
    wrapper.scale.setScalar(.9);wrapper.position.y=.027;
    return {host,wrapper,model,minY:-.03};};
   const ref=make(),inst=make(),bones=["Head","Hips","UpperLegL","LowerLegR","FootL"];
   for(const yaw of [0,1.2,-2.3])for(const scale of [1,.8,1.4])for(const roll of [0,.4,1.45]){
    ref.host.rotation.set(0,yaw,0,"YXZ");ref.host.scale.setScalar(scale);ref.host.updateMatrixWorld(true);
    inst.host.rotation.set(0,yaw,roll,"YXZ");inst.host.scale.setScalar(scale);
    const lift=.22*roll/1.45;inst.host.position.y=lift;
    align(inst,inst.host,true,lift);
    frame(inst,{yaw,jumping:false},1/60,"death",0,inst.wrapper);
    inst.host.updateMatrixWorld(true);
    for(const n of bones){
     const p=inst.model.getObjectByName(n).getWorldPosition(new T.Vector3()),q=ref.model.getObjectByName(n).getWorldPosition(new T.Vector3());
     assert(p.distanceTo(q)<1e-6,body+" authored death double-tilt: "+n);checks++;
    }
    align(inst,inst.host,false,0);
    assert(Math.abs(inst.wrapper.position.y-.027)<1e-9&&inst.wrapper.position.x===0&&inst.wrapper.rotation.z===0,"standing offset restored");checks++;
   }
  }
  console.log("Actual GLB death host regression:",checks,"checks");
 }finally{
  if(priorWindow===undefined)delete global.window;else global.window=priorWindow;
  if(priorProgress===undefined)delete global.ProgressEvent;else global.ProgressEvent=priorProgress;
 }
}

// The logical contact happens before the unretimed authored punch extends.
async function checkPunchTiming(source){
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,".."),T=require(path.join(root,"three.min.js"));
 const priorWindow=global.window,priorProgress=global.ProgressEvent;
 global.window={THREE:T};global.ProgressEvent??=class{constructor(type,options){this.type=type;Object.assign(this,options);}};
 try{
  require(path.join(root,"avatar-gltf-loader.js"));
  const a=source.indexOf(" const punchClips="),b=source.indexOf(" async function make(",a);
  const p=source.indexOf(" function play("),q=source.indexOf(" // The authored Death clip",p);
  assert(a>=0&&b>a&&p>=0&&q>p,"punch timing helpers");
  assert(source.includes("mixer.clipAction(/^punch/.test(k)?retimePunchClip(c):c)"),"live avatar uses retimed clips");
  const retime=new Function(source.slice(a,b)+"\nreturn retimePunchClip;")();
  const play=new Function("alignDeathHost",source.slice(p,q)+"\nreturn play;")(()=>{});
  let checks=0;
  for(const body of ["m","f"]){
   const bytes=fs.readFileSync(path.join(root,"avatar-assets","anims-"+body+".glb"));
   const base=await new Promise((r,j)=>new T.GLTFLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),"",r,j));
   for(const side of ["L","R"]){
    const original=base.animations.find(c=>c.name===(side==="L"?"Punch_Left":"Punch_Right")),fixed=retime(original);
    const create=clip=>{const model=base.scene.clone(true),mixer=new T.AnimationMixer(model),actions={idle:mixer.clipAction(base.animations.find(c=>c.name==="Idle"))};
     actions["punch"+side]=mixer.clipAction(clip);actions["punch"+side].setLoop(T.LoopOnce,1);
     const inst={actions,mixer,clip:null};play(inst,"idle");mixer.update(.5);return {model,inst};};
    const old=create(original),now=create(fixed);
    const contact=obj=>{play(obj.inst,"punch"+side);obj.inst.mixer.update(.14);obj.model.updateMatrixWorld(true);
     return obj.model.getObjectByName("Wrist"+side).getWorldPosition(new T.Vector3()).sub(obj.model.getObjectByName("Chest").getWorldPosition(new T.Vector3())).z;};
    assert(contact(old)<0,"original punch is still winding up at contact");
    assert(contact(now)>.30,body+"/"+side+" must extend at gameplay impact");checks+=2;
    assert.equal(fixed.duration,.36);assert(original.duration>.8);assert.equal(retime(original),fixed);
    assert.notEqual(fixed.tracks[0].times,original.tracks[0].times);checks+=4;
    for(let i=0;i<fixed.tracks.length;i++){
     const x=fixed.tracks[i],y=original.tracks[i];assert.equal(x.times.length,y.times.length);assert.deepEqual(x.values,y.values);
     for(let j=1;j<x.times.length;j++)assert(x.times[j]>=x.times[j-1]);checks+=x.times.length+1;
    }
    now.inst.mixer.update(.20);assert(now.inst.actions["punch"+side].time>.33);checks++;
    play(now.inst,"idle");now.inst.mixer.update(.2);assert.equal(now.inst.clip,"idle");checks++;
   }
  }
  console.log("Actual GLB punch timing regression:",checks,"checks");
 }finally{
  if(priorWindow===undefined)delete global.window;else global.window=priorWindow;
  if(priorProgress===undefined)delete global.ProgressEvent;else global.ProgressEvent=priorProgress;
 }
}


// Use the actual classic host factory, authored GLBs and local/peer attachment paths.
async function checkPeerHeight(source){
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,".."),T=require(path.join(root,"three.min.js"));
 const priorWindow=global.window,priorProgress=global.ProgressEvent;
 global.window={THREE:T};global.ProgressEvent??=class{constructor(type,options){this.type=type;Object.assign(this,options);}};
 try{
  require(path.join(root,"avatar-gltf-loader.js"));
  const ps=fs.readFileSync(path.join(root,"player.js"),"utf8"),a=ps.indexOf("    function sculpt("),b=ps.indexOf("    K.makeStudent =",a);
  const p=source.indexOf("  function attachPlayer("),q=source.indexOf("  let loads=",p),d=source.indexOf("  function dress(c){"),e=source.indexOf("  function undress(key)",d);
  const fitLine=source.split("\n").find(x=>x.includes(" function fit(inst,h)"));
  assert(a>=0&&b>a&&p>=0&&q>p&&d>=0&&e>d&&fitLine,"actual avatar attachment functions");
  const makeStudent=new Function("T",ps.slice(a,b)+"\nreturn makeStudent;")(T);
  const attach=new Function("T","localHost","peerHost","localInst","remoteInst",fitLine+"\n"+
   "const P={mesh:localHost},player=localInst;let playerHost=null;"+
   "const setAnchor=()=>{},dressRetry=new WeakMap(),dressed=new Map(),loading=new Map(),wanted=new Set([peerHost]),budget={peer:6};"+
   "const make=()=>Promise.resolve(remoteInst),lookOf=()=>({style:[]}),validCandidate=()=>true,sameParts=()=>true,paint=()=>{},play=()=>{},wearProps=()=>{},release=()=>{},setAvatarShadows=()=>{},low=false;\n"+
   source.slice(p,q)+source.slice(d,e)+
   "attachPlayer();dress({host:peerHost,key:peerHost,obj:{},kind:'peer'});return async()=>{await Promise.resolve();await Promise.resolve();if(!dressed.has(peerHost))throw Error('peer did not attach');};");
  let checks=0;
  for(const body of ["m","f"]){
   const bytes=fs.readFileSync(path.join(root,"avatar-assets","anims-"+body+".glb"));
   const base=await new Promise((r,j)=>new T.GLTFLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),"",r,j));
   for(const clip of ["Idle","Walk","Run"]){
    const make=()=>{const model=base.scene.clone(true),wrapper=new T.Group(),mixer=new T.AnimationMixer(model);wrapper.add(model);mixer.clipAction(base.animations.find(c=>c.name===clip)).play();return {model,wrapper,mixer,height:1.75,minY:-.03};};
    const local=makeStudent(),peer=makeStudent();local.rotation.y=peer.rotation.y=.72;local.position.set(7,2,-3);peer.position.copy(local.position);
    const scene=new T.Group(),group=new T.Group();scene.add(local,group);group.add(peer);
    const li=make(),ri=make();await attach(T,local,peer,li,ri)();scene.updateMatrixWorld(true);
    const s=ri.wrapper.getWorldScale(new T.Vector3()).y,l=li.wrapper.getWorldScale(new T.Vector3()).y;
    assert(Math.abs(s-l)<1e-8,body+"/"+clip+" peer rendered scale differs from local");checks++;
    for(let i=0;i<20;i++){li.mixer.update(1/30);ri.mixer.update(1/30);scene.updateMatrixWorld(true);
     for(const n of ["Head","Hips","UpperLegL","LowerLegR","FootL","WristR"]){
      const a=li.model.getObjectByName(n).getWorldPosition(new T.Vector3()),b=ri.model.getObjectByName(n).getWorldPosition(new T.Vector3());
      assert(a.distanceTo(b)<1e-7,body+"/"+clip+" peer world joint mismatch "+n);checks++;
     }
    }
   }
  }
  console.log("Actual GLB peer height and motion parity:",checks,"checks");
 }finally{
  if(priorWindow===undefined)delete global.window;else global.window=priorWindow;
  if(priorProgress===undefined)delete global.ProgressEvent;else global.ProgressEvent=priorProgress;
 }
}

async function checkInitialManifestRetry(source,manifest=require("node:fs").readFileSync(require("node:path").join(__dirname,"../avatar-assets/manifest.json"),"utf8")){
 if(typeof manifest==="string")manifest=JSON.parse(manifest);
 const a=source.indexOf("  function open(first){"),b=source.indexOf("\n  if(K.dock?.section)",a);
 const c=source.indexOf("  if(classic)return;\n  function loadInitialAvatar(){",b),d=source.lastIndexOf("\n });");
 const reg=source.indexOf(" function register(def={}){"),regEnd=source.indexOf("\n function firstPreset(",reg);
 if([a,b,c,d,reg,regEnd].some(i=>i<0))throw Error("initial avatar handlers missing");
 const badUrl={...manifest,parts:[{...manifest.parts[0],id:"qa-invalid-order"}, {...manifest.parts[1],file:"http://["}]};
 const incomplete={...manifest,parts:manifest.parts.filter(p=>p.slot==="head")};
 // Network failure, partial registration and missing slots must all recover.
 for(const [label,bad] of [["503",null],["partial registration",badUrl],["missing slots",incomplete],["stalled headers",null],["stalled body",null]]){
 const run=new Function("assert","manifest","bad","label",`return (async()=>{
 const parts=new Map(),bodies=new Map(),presets=new Map(),PARTS=["head","top","legs","feet"];
 let order=[];
 const K={toast(){toasts++;}},L=(a,b)=>b,classic=false,KEY="look",BLACK_HAIR="#1d1b1a";
 const dialog={open:false},document={querySelector(){return null;}},window={},console={warn(){}};
 let camBefore=null,status="loading",error="",pending=null,initialProfile=null,clipNames={},everyday=null,unlocks={},calls=0,toasts=0,wears=0,unblock;
 // Model the production URL resolver throwing for a malformed asset URL.
 const url=x=>{if(x==="http://[")throw TypeError("Invalid URL");return x;};
 const localStorage={getItem(){return '{"body":"f","colors":{"hair":"#123456"}}';}};
 const normalize=p=>p;
 const wear=async p=>{wears++;assert.equal(p.body,"f");assert.equal(p.colors.hair,"#123456");status="ready";return true;};
 const timers=new Map();let timerId=0,aborts=0;
 const setTimeout=(fn,ms)=>{assert.equal(ms,15000);timers.set(++timerId,fn);return timerId;};
 const clearTimeout=id=>timers.delete(id);
 class AbortController{constructor(){this.signal={aborted:false};}abort(){this.signal.aborted=true;aborts++;this.signal.onabort?.();}}
 const stall=signal=>new Promise((resolve,reject)=>{if(signal)signal.onabort=()=>reject(Error("aborted"));});
 const fetch=(url,options)=>{calls++;const signal=options?.signal;
   if(calls===1){
    if(label==="stalled headers")return stall(signal);
    if(label==="stalled body")return Promise.resolve({ok:true,json:()=>stall(signal)});
    return Promise.resolve(bad?{ok:true,json:async()=>bad}:{ok:false,status:503});
   }
   return new Promise(resolve=>{unblock=()=>resolve({ok:true,json:async()=>manifest});});};
 `+source.slice(reg,regEnd)+source.slice(a,b)+source.slice(c,d)+`
 if(label.startsWith("stalled")){
  await Promise.resolve();await Promise.resolve();
  assert.equal(timers.size,1,"stalled manifest must have a deadline");
  for(const cb of timers.values())cb();
 }
 assert.equal(await pending,false,label);
 assert.equal(timers.size,0,"failure must clear the timer");
 assert.equal(aborts,label.startsWith("stalled")?1:0);
 assert.equal(status,"failed");assert.equal(parts.size,0,label+" must not leave partial parts");
 assert.equal(bodies.size,0);assert.equal(presets.size,0);assert.deepEqual(order,[]);
 assert.deepEqual(clipNames,{});assert.deepEqual(unlocks,{});assert.equal(everyday,null);
 assert.equal(wears,0);assert.equal(calls,1);
 open(true);assert.equal(calls,1,"automatic prompt must not retry");
 open(false);assert.equal(calls,2,"manual Wardrobe must retry the failed manifest");
 assert.equal(status,"loading");assert.equal(error,"");const attempt=pending;
 open(false);assert.equal(calls,2,"duplicate clicks must share the same attempt");assert.equal(pending,attempt);
 assert.equal(toasts,2);assert.equal(dialog.open,false);
 unblock();assert.equal(await attempt,true);assert.equal(status,"ready");assert.equal(wears,1);assert.equal(timers.size,0,"success must clear the timer");
 assert.equal(initialProfile.body,"f");assert.equal(parts.size,manifest.parts.length);assert.equal(dialog.open,false);
 assert.deepEqual(order,manifest.parts.map(p=>p.id),"retry must preserve network part indices");
 assert.deepEqual([...bodies.keys()],Object.keys(manifest.bodies));
 assert.equal(presets.size,manifest.presets.length);
 })();`);
 await run(assert,manifest,bad,label);
 }
}

async function checkInitialModelRetry(source){
 const a=source.indexOf("  function open(first){"),b=source.indexOf("\n  if(K.dock?.section)",a);
 const c=source.indexOf("  let loads=0;"),d=source.indexOf("  function persist(){",c);
 if([a,b,c,d].some(i=>i<0))throw Error("initial GLB retry handlers missing");
 const run=new Function("assert","clone",`return (async()=>{
 const parts=new Map([["saved",{}],["alternate",{}]]),classic=false,SSL=[],INTRO="intro";
 const K={play:{},toast(){}},P={cam:{yaw:1,dist:8},yaw:2,pos:{x:0,z:0}};
 const document={querySelector(){return null;}},dialog={open:false,showModal(){this.open=true;}};
 const structuredClone=clone,normalize=clone,stageOpen=()=>{},render=()=>{},L=(a,b)=>b;
 let firstRun=false,camBefore=null,styleBefore=null,before=null,draft=null,rollbackProfile=null;
 let profile=null,initialProfile={head:"saved",colors:{hair:"#123456"}},status="failed",error="fixture unavailable",pending=null,player=null;
 let attempts=0,attaches=0,looks=0,resolveMake,rejectMake;
 const make=p=>{attempts++;return new Promise((resolve,reject)=>{resolveMake=()=>resolve({parts:p,mixer:{update(){}}});rejectMake=()=>reject(Error("fixture unavailable"));});};
 const sameParts=(a,b)=>a?.head===b.head,paint=()=>{},play=()=>{},release=()=>{},attachPlayer=()=>attaches++,sendLook=()=>looks++,console={warn(){}};
 `+source.slice(c,d)+source.slice(a,b)+`
 open(false);
 assert.equal(attempts,1,"opening Wardrobe after initial GLB failure must retry the actual player");
 assert.equal(status,"loading");assert.equal(error,"");assert.equal(dialog.open,true);
 assert.deepEqual(draft,initialProfile);assert.deepEqual(before,initialProfile);
 assert.equal(profile,null);assert.equal(looks,0);const attempt=pending;
 open(false);assert.equal(attempts,1,"an open modal cannot start another retry");assert.equal(pending,attempt);
 resolveMake();assert.equal(await attempt,true);assert.equal(status,"ready");assert.deepEqual(profile,initialProfile);
 assert.equal(attaches,1);assert.equal(looks,1);
 // A permanently missing part must not prevent opening the editor and choosing another.
 dialog.open=false;camBefore=null;player=null;profile=null;status="failed";
 open(false);assert.equal(attempts,2);assert.equal(dialog.open,true);
 rejectMake();assert.equal(await pending,false);assert.equal(status,"failed");assert.equal(profile,null);
 assert.equal(dialog.open,true);assert.equal(attaches,1);assert.equal(looks,1);
 const alternative=apply({head:"alternate",colors:{hair:"#123456"}});
 resolveMake();assert.equal(await alternative,true);assert.equal(status,"ready");
 assert.equal(profile.head,"alternate");assert.equal(attaches,2);assert.equal(looks,2);
 // Normal wardrobe opening must not retry a healthy player.
 dialog.open=false;camBefore=null;open(false);assert.equal(attempts,3);assert.equal(draft.head,"alternate");
 })();`);
 await run(assert,p=>JSON.parse(JSON.stringify(p)));
}

function checkPreviewLifecycle(source){
 const a=source.indexOf("  const stage={"),b=source.indexOf("  function preview()",a);
 if(a<0||b<0)throw Error("wardrobe stage lifecycle missing");
 const run=new Function("assert",`
 let fail=true,removed=0,geom=0,mat=0,disposed=0,lost=0,cancelled=0;
 const hint={textContent:"Drag the preview to turn it."},dialog={querySelector:()=>hint};
 const document={createElement(){const handlers={};return {setAttribute(){},remove(){removed++;},addEventListener(type,fn){handlers[type]=fn;},emit(type){handlers[type]?.();}};}},L=(a,b)=>b;
 const K={},devicePixelRatio=1,performance={now:()=>0},requestAnimationFrame=()=>1,cancelAnimationFrame=()=>cancelled++;
 const T={WebGLRenderer:class{constructor(){if(fail)throw Error("fixture context unavailable");}setPixelRatio(){}dispose(){disposed++;}forceContextLoss(){lost++;}},
 Scene:class{add(){}},HemisphereLight:class{},DirectionalLight:class{position={set(){}};},
 Mesh:class{constructor(g,m){this.geometry=g;this.material=m;this.rotation={};}},
 CircleGeometry:class{dispose(){geom++;}},MeshBasicMaterial:class{dispose(){mat++;}},
 PerspectiveCamera:class{position={set(){}};lookAt(){}}};
 `+source.slice(a,b)+`
 stageOpen();assert.equal(stage.renderer,null);assert.equal(stage.canvas,null,"failed WebGL must not leave a blank canvas");assert.equal(removed,1);
 stageClose();assert.equal(stage.scene,null);assert.equal(stage.camera,null);
 fail=false;stageOpen();assert(stage.renderer);assert(stage.canvas);assert(stage.floor);const first=stage.canvas;
 stageClose();assert.equal(geom,1);assert.equal(mat,1);assert.equal(disposed,1);assert.equal(lost,1);
 assert.equal(stage.scene,null);assert.equal(stage.camera,null);assert.equal(stage.floor,null);assert.equal(stage.canvas,null);
 stageClose();assert.equal(geom,1);assert.equal(mat,1);
 stageOpen();assert.notEqual(stage.canvas,first);stageClose();assert.equal(geom,2);assert.equal(mat,2);assert.equal(disposed,2);assert.equal(lost,2);
 // A live preview context loss must cancel its animation and pending model swap,
 // release only the preview resources and leave the existing wardrobe usable.
 stageOpen();const failedCanvas=stage.canvas,token=stage.token,frames=cancelled;
 stage.drag={id:1,x:0};failedCanvas.emit("webglcontextlost");
 assert.equal(stage.canvas,null,"lost preview must remove its canvas");assert.equal(stage.renderer,null);
 assert.equal(stage.scene,null);assert.equal(stage.camera,null);assert.equal(stage.floor,null);
 assert.equal(stage.drag,null);assert.equal(stage.token,token+1);assert.equal(cancelled,frames+1);
 assert.equal(geom,3);assert.equal(mat,3);assert.equal(disposed,3);assert.equal(lost,2);
 assert(hint.textContent.includes("Preview unavailable"));
 failedCanvas.emit("webglcontextlost");assert.equal(disposed,3);assert.equal(stage.token,token+1);
 stageOpen();const recovered=stage.canvas;assert.notEqual(recovered,failedCanvas);
 failedCanvas.emit("webglcontextlost");assert.equal(stage.canvas,recovered);assert(stage.renderer);
 stageClose();assert.equal(geom,4);assert.equal(mat,4);assert.equal(disposed,4);assert.equal(lost,3);
 `);run(assert);
}

async function checkPreviewLoadFeedback(source){
 const a=source.indexOf("  const stage={"),b=source.indexOf("  function preview()",a);
 if(a<0||b<0)throw Error("wardrobe stage lifecycle missing");
 const run=new Function("assert",`
 let released=0,failPaint=false,failAdd=false;const requests=[],hint={textContent:""},returned=new Map();
 const dialog={querySelector:()=>hint},L=(a,b)=>b,K={};
 const sameParts=(a,b)=>a.id===b.id,paint=(inst,p)=>{if(failPaint)throw Error("paint failure");inst.painted=p;},wearProps=()=>{},fit=()=>{},play=()=>{};
 const release=inst=>{released++;returned.set(inst,(returned.get(inst)||0)+1);},make=p=>new Promise((resolve,reject)=>requests.push({p,resolve,reject}));
 const console={warn(){}},cancelAnimationFrame=()=>{};
 `+source.slice(a,b)+`
 const model=id=>({parts:{id},wrapper:{parent:null,removeFromParent(){this.parent=null;},position:{},scale:{y:1}},clip:"idle"});
 const attach=()=>{stage.renderer={dispose(){}};stage.scene={add(w){w.parent=this;if(failAdd)throw Error("attach failure");}};hint.textContent=previewHint();};
 const flush=async()=>{await Promise.resolve();await Promise.resolve();await Promise.resolve();};
 return (async()=>{
  attach();stageShow({id:"a"});const initialLoading=hint.textContent;
  requests[0].resolve(model("a"));await flush();assert.equal(stage.inst.parts.id,"a");assert(hint.textContent.includes("Drag"));
  stageShow({id:"b"});stageShow({id:"c"});requests[1].reject(Error("old failure"));await flush();
  const afterStaleFailure=hint.textContent;
  requests[2].reject(Error("current failure"));await flush();
  assert(hint.textContent.includes("previous look"),"current GLB failure must disclose stale preview");
  assert(initialLoading.includes("Updating preview"));assert(afterStaleFailure.includes("Updating preview"),"stale failure must not replace current loading status");
  assert.equal(stage.inst.parts.id,"a");assert(stage.renderer);
  stageShow({id:"a"});assert(hint.textContent.includes("Drag"));assert.equal(requests.length,3);
  stageShow({id:"d"});requests[3].resolve(model("d"));await flush();
  assert.equal(stage.inst.parts.id,"d");assert.equal(released,1);assert(hint.textContent.includes("Drag"));
  stageShow({id:"e"});stageClose();attach();stageShow({id:"f"});
  requests[4].reject(Error("closed failure"));await flush();assert(hint.textContent.includes("Updating preview"));
  requests[5].resolve(model("f"));await flush();assert.equal(stage.inst.parts.id,"f");assert(hint.textContent.includes("Drag"));
  // Same skeleton, repeated edits before the GLB settles: do not build a rig per edit.
  const before=requests.length;
  stageShow({id:"g",color:"red"});stageShow({id:"g",color:"blue"});stageShow({id:"g",color:"green"});
  assert.equal(requests.length,before+1,"same pending parts must share a preview build");
  assert(hint.textContent.includes("Updating preview"));
  requests[before].resolve(model("g"));await flush();
  assert.equal(stage.inst.parts.id,"g");assert.equal(stage.inst.painted.color,"green","latest color must win");
  assert(hint.textContent.includes("Drag"));
  stageShow({id:"h"});stageShow({id:"g",color:"yellow"});
  assert.equal(stage.inst.painted.color,"yellow");assert(hint.textContent.includes("Drag"));
  const stale=requests[before+1];stale.resolve(model("h"));await flush();
  assert.equal(stage.inst.parts.id,"g");assert.equal(stage.inst.painted.color,"yellow");
  stageShow({id:"i"});requests[before+2].reject(Error("retry"));await flush();
  assert(hint.textContent.includes("previous look"));
  stageShow({id:"i",color:"pink"});assert.equal(requests.length,before+4,"failed pending parts must be retryable");
  requests[before+3].resolve(model("i"));await flush();assert.equal(stage.inst.painted.color,"pink");
  stageShow({id:"j"});const retired=requests[before+4];stageClose();attach();stageShow({id:"j",color:"white"});
  assert.equal(requests.length,before+6,"reopened preview must not reuse a closed stage request");
  retired.resolve(model("j"));await flush();assert(hint.textContent.includes("Updating preview"));
  requests[before+5].resolve(model("j"));await flush();assert.equal(stage.inst.painted.color,"white");
  // A loaded GLB can still fail while preparing or attaching its preview.
  const good=stage.inst;
  failPaint=true;stageShow({id:"k"});const badPaint=model("k");requests.at(-1).resolve(badPaint);await flush();failPaint=false;
  assert.equal(stage.inst,good,"paint failure must preserve the last good preview");
  assert.equal(good.wrapper.parent,stage.scene);assert.equal(returned.get(badPaint),1,"failed paint rig must be returned once");
  assert(hint.textContent.includes("previous look"));assert.equal(stage.request,null);
  failAdd=true;stageShow({id:"k"});const badAdd=model("k");requests.at(-1).resolve(badAdd);await flush();failAdd=false;
  assert.equal(stage.inst,good,"attach failure must preserve the last good preview");
  assert.equal(good.wrapper.parent,stage.scene);assert.equal(badAdd.wrapper.parent,null);assert.equal(returned.get(badAdd),1);
  assert(hint.textContent.includes("previous look"));assert.equal(stage.request,null);
  failPaint=true;stageShow({id:"j",color:"black"});failPaint=false;
  assert.equal(stage.inst,good);assert(hint.textContent.includes("previous look"));
  stageShow({id:"j",color:"gold"});assert.equal(good.painted.color,"gold");assert(hint.textContent.includes("Drag"));
  stageShow({id:"k"});const recovered=model("k");requests.at(-1).resolve(recovered);await flush();
  assert.equal(stage.inst,recovered);assert.equal(returned.get(good),1);assert.equal(returned.get(recovered),undefined);assert(hint.textContent.includes("Drag"));
 })();
 `);await run(assert);
}

async function checkGltfTransferRetry(source){
 const a=source.indexOf(" const loader=new T.GLTFLoader(),files=new Map();"),b=source.indexOf(" const isSkin=",a);
 if(a<0||b<0)throw Error("GLB loader fixture not found");
 const run=new Function("assert","URL",`return (async()=>{
  const ROOT=new URL("https://example.test/kaist/avatar-assets/"),u=ROOT.href+"body.glb?v=qa";
  let calls=0,parses=0,legacy=0,mode="headers",nextTimer=0,lastSignal,failParse=false;
  const timers=new Map(),setTimeout=(fn,ms)=>{assert.equal(ms,30000);timers.set(++nextTimer,fn);return nextTimer;},clearTimeout=id=>timers.delete(id);
  const AbortController=class{constructor(){this.signal={aborted:false,callback:null};}abort(){this.signal.aborted=true;this.signal.callback?.();}};
  const blocked=signal=>new Promise((resolve,reject)=>{signal.callback=()=>reject(Error("aborted"));});
  const bytes=new ArrayBuffer(8),decoded={scene:{}};
  const fetch=async(url,options)=>{calls++;lastSignal=options.signal;assert.equal(url,u);assert.equal(options.credentials,"same-origin");
   if(mode==="headers")return blocked(lastSignal);
   return {ok:mode!=="http",status:503,arrayBuffer:()=>mode==="body"?blocked(lastSignal):Promise.resolve(bytes)};
  };
  const T={GLTFLoader:class{loadAsync(){legacy++;return new Promise(()=>{});}async parseAsync(data,path){parses++;assert.equal(data,bytes);assert.equal(path,ROOT.href);if(failParse)throw Error("decode");return decoded;}},LoaderUtils:{extractUrlBase:x=>x.slice(0,x.lastIndexOf("/")+1)}};
  `+source.slice(a,b)+`
  const flush=async()=>{for(let i=0;i<8;i++)await Promise.resolve();};
  const expire=()=>{assert.equal(timers.size,1,"pending GLB needs one real transfer deadline");[...timers.values()][0]();};
  const first=fetchGltf(u);assert.equal(fetchGltf(u),first,"in-flight requests share one transfer");
  await flush();expire();await assert.rejects(first,/aborted/);
  assert.equal(lastSignal.aborted,true);assert.equal(timers.size,0);assert.equal(files.has(u),false);assert.equal(parses,0);
  mode="body";const second=fetchGltf(u);await flush();expire();await assert.rejects(second,/aborted/);
  assert.equal(lastSignal.aborted,true);assert.equal(files.has(u),false);assert.equal(timers.size,0);assert.equal(parses,0);
  mode="http";await assert.rejects(fetchGltf(u),/503/);assert.equal(files.has(u),false);assert.equal(timers.size,0);
  mode="ok";failParse=true;await assert.rejects(fetchGltf(u),/decode/);assert.equal(files.has(u),false);assert.equal(timers.size,0);
  failParse=false;const retry=fetchGltf(u);assert.equal(await retry,decoded);assert.equal(fetchGltf(u),retry);assert.equal(await fetchGltf(u),decoded);
  assert.equal(calls,5);assert.equal(parses,2);assert.equal(timers.size,0);assert.equal(lastSignal.aborted,false);
  const external="https://cdn.example.test/custom.glb";assert.equal(fetchGltf(external),fetchGltf(external));assert.equal(legacy,1);assert.equal(calls,5);
 })();`);await run(assert,URL);
}

function checkLookDelivery(source){
 const a=source.indexOf("  let wrapped=null,lastSent="),b=source.indexOf('  K.on?.("levelup"',a);
 if(a<0||b<0)throw Error("look delivery handlers not found");
 const run=new Function("assert",`const timers=new Map(),handlers={},calls=[];let timerId=0,mode="false",profile={id:"a"};
 const setTimeout=(fn,ms)=>{assert.equal(ms,1000);timers.set(++timerId,fn);return timerId;},clearTimeout=id=>timers.delete(id);
 let worn=["hat"],home="kaist";const K={net:{online:true,look(list,home){calls.push([list.join(","),home]);if(mode==="throw")throw Error("socket closed");return mode==="ok";}},on(name,fn){handlers[name]=fn;},style:{worn:()=>worn},travel:{home:()=>home}};
 const classic=false,isCode=x=>x.startsWith("av:"),encode=(p,list)=>["av:"+p.id,...list];
 `+source.slice(a,b)+`
 const fire=()=>{assert.equal(timers.size,1);const [id,fn]=timers.entries().next().value;timers.delete(id);fn();};
 sendLook();assert.equal(lastSent,"","failed send must not mark look delivered");assert.equal(calls.length,1);assert.equal(timers.size,1);
 mode="ok";fire();assert.equal(lastSent,"av:a,hat");assert.equal(calls.length,2);assert.equal(timers.size,0);
 sendLook();assert.equal(calls.length,2,"successful look is deduplicated");
 profile={id:"b"};mode="throw";assert.doesNotThrow(()=>sendLook(),"network exception must not fail local outfit");assert.equal(lastSent,"av:a,hat");assert.equal(timers.size,1);
 profile={id:"c"};mode="ok";sendLook();assert.equal(lastSent,"av:c,hat");assert.equal(timers.size,0);assert.equal(calls.at(-1)[0],"av:c,hat");assert.equal(calls.at(-1)[1],"kaist");
 mode="false";profile={id:"d"};sendLook();assert.equal(timers.size,1);K.net.online=false;handlers.netStatus();assert.equal(timers.size,0);assert.equal(lastSent,"");
 K.net.online=true;mode="ok";handlers.netStatus();assert.equal(lastSent,"av:d,hat");assert.equal(calls.at(-1)[0],"av:d,hat");
 profile={id:"e"};mode="false";let count=calls.length;sendLook();fire();fire();fire();assert.equal(calls.length,count+4);assert.equal(timers.size,0,"persistent failure must not poll forever");
 profile={id:"f"};mode="ok";sendLook();assert.equal(lastSent,"av:f,hat");assert.equal(timers.size,0);
 // campus-social sends on the style event without going through sendLook().
 worn=["glasses"];assert.equal(K.net.look(worn,home),true);assert.equal(lastSent,"av:f,glasses");
 worn=["hat"];sendLook();assert.equal(calls.at(-1)[0],"av:f,hat","returning to a previously sent outfit must update peers");
 worn=["glasses"];mode="throw";assert.doesNotThrow(()=>K.net.look(worn,home),"style event must not throw on a closed socket");
 assert.equal(timers.size,1);mode="ok";fire();assert.equal(lastSent,"av:f,glasses");
 home="other";sendLook();assert.equal(calls.at(-1)[1],"other","same outfit in a different home must be sent");
 profile={id:"g"};mode="false";sendLook();fire();fire();fire();assert.equal(timers.size,0);
 profile={id:"f"};sendLook();assert.equal(timers.size,0);
 profile={id:"g"};sendLook();assert.equal(timers.size,1,"a new selection after reverting gets a fresh retry budget");
 mode="ok";fire();assert.equal(lastSent,"av:g,glasses");assert.equal(timers.size,0);
 // Peer count updates are not reconnects, and cannot reset the retry budget.
 count=calls.length;handlers.netStatus({state:"online",count:2});handlers.netStatus({state:"online",count:3});
 assert.equal(calls.length,count,"peer count changes must not resend a delivered look");
 profile={id:"h"};mode="false";sendLook();const scheduled=[...timers.keys()][0];
 K.net.look(worn,home);handlers.netStatus({state:"online",count:4});
 assert.equal(calls.length,count+1,"duplicate events must not consume retries");
 assert.equal([...timers.keys()][0],scheduled,"duplicate events must keep the original deadline");
 fire();handlers.netStatus({state:"online",count:5});fire();fire();
 assert.equal(calls.length,count+4);assert.equal(timers.size,0);
 handlers.netStatus({state:"online",count:6});assert.equal(calls.length,count+4,"peer churn must not restart exhausted retries");
 K.net.online=false;handlers.netStatus({state:"retrying"});K.net.online=true;mode="ok";handlers.netStatus({state:"online",count:1});
 assert.equal(lastSent,"av:h,glasses");assert.equal(calls.length,count+5,"actual reconnect must send the latest look");

 `);run(assert);
}

function checkSocialLookStatus(source){
 const a=source.indexOf("  const sendLook = () =>"),b=source.indexOf("  let lookTimer = 0;",a);
 if(a<0||b<a)throw Error("social look handlers not found");
 const run=new Function("assert",`const timers=new Map(),handlers={},calls=[];let id=0;
 const setTimeout=(fn,ms)=>{assert.equal(ms,300);timers.set(++id,fn);return id;},clearTimeout=i=>timers.delete(i);
 const net=()=>({look:(list,home)=>calls.push([list,home])}),K={on:(name,fn)=>handlers[name]=fn,style:{worn:()=>["hat"]},travel:{home:()=>"kaist"}};
 `+source.slice(a,b)+`
 const status=(state,count)=>handlers.netStatus({state,count});
 const fire=()=>{assert.equal(timers.size,1);const [id,fn]=timers.entries().next().value;timers.delete(id);fn();};
 status("online",1);status("online",2);assert.equal(timers.size,1,"peer joins must not queue extra look sends");
 fire();assert.equal(calls.length,1);status("online",3);assert.equal(timers.size,0);
 handlers.style();assert.equal(calls.length,2,"explicit style still sends");
 status("retrying",0);status("online",1);assert.equal(timers.size,1);status("offline",0);assert.equal(timers.size,0,"disconnect cancels delayed send");
 status("online",1);fire();assert.equal(calls.length,3,"reconnect sends again");
 `);run(assert);
}

function checkPoseBackpressure(source){
 const a=source.indexOf("    function publishPose("),b=source.indexOf("    function finishClaim(",a);
 if(a<0||b<0)throw Error("pose publisher not found");
 const run=new Function("assert",`const WebSocket={OPEN:1},sent=[];
 let state="online",lastPose="";
 const socket={readyState:1,bufferedAmount:0,send(message){sent.push(JSON.parse(message));this.bufferedAmount+=message.length;}};
 const P={pos:{x:0,y:2,z:3},yaw:0,speed:5},K={vehicles:{active:null},interiors:{doorPose:()=>null}};
 const carPose=car=>({x:car.x,y:2,z:3,vehicle:"car",vehicleId:"v1"});
 `+source.slice(a,b)+`
 publishPose();assert.equal(sent.length,1);assert.equal(sent[0].x,0);
 publishPose();assert.equal(sent.length,1,"unchanged pose stays deduplicated");
 const original=lastPose;socket.bufferedAmount=64*1024;
 for(let i=1;i<=600;i++){P.pos.x=i;publishPose();}
 assert.equal(sent.length,1,"blocked uplink must not enqueue 600 stale movement poses");
 assert.equal(lastPose,original,"skipped poses must not be marked sent");
 assert.equal(socket.bufferedAmount,64*1024,"routine movement cannot grow a blocked queue");
 socket.bufferedAmount=0;publishPose();
 assert.equal(sent.length,2);assert.equal(sent[1].x,600,"draining sends the newest position, not the stale backlog");
 publishPose();assert.equal(sent.length,2);
 socket.bufferedAmount=64*1024-1;P.pos.x=601;publishPose();assert.equal(sent.length,3);
 P.pos.x=602;publishPose();assert.equal(sent.length,3,"at most one routine pose crosses the high-water mark");
 K.vehicles.active={x:700};publishPose();assert.equal(sent.length,3);
 publishPose(true);assert.equal(sent.length,4);assert.equal(sent[3].vehicleId,"v1","forced driving pose is preserved");
 K.vehicles.active=null;publishPose(true);assert.equal(sent.length,5);assert.equal(sent[4].vehicle,null,"forced release foot pose is preserved");
 assert.equal(sent[4].x,602);
 socket.bufferedAmount=0;publishPose();assert.equal(sent.length,5);
 P.pos.x=603;state="offline";publishPose(true);assert.equal(sent.length,5);
 state="online";socket.readyState=2;publishPose(true);assert.equal(sent.length,5);
 socket.readyState=1;publishPose();assert.equal(sent.length,6);assert.equal(sent[5].x,603);
 `);run(assert);
}

async function checkCampusPresence(source,URLImpl=URL){
 const a=source.indexOf("  // 지금 이 캠퍼스에 몇 명 있는지"),b=source.lastIndexOf("});");
 if(a<0||b<a)throw Error("campus presence block not found");
 const run=new Function("SERVER","location","URL","fetch","document","api","multi","S","L",source.slice(a,b));
 const sample=async({endpoint="wss://example.test/ws?room=old#hash",mounted=false,closed=false,ok=true,data={schools:{kaist:3},n:7}}={})=>{
  const requests=[],note={textContent:"default"},api={asking:true};
  let resolve;
  const fetch=(url,options)=>{requests.push([url,options.cache]);return new Promise(r=>{resolve=r;});};
  run(()=>endpoint,{href:"http://localhost:8900/"},URLImpl,fetch,{body:{contains:()=>mounted}},api,{querySelector:()=>note},{id:"kaist"},(ko,en)=>en);
  assert.equal(requests.length,1,"presence is fetched once");
  if(closed)api.asking=false;
  resolve({ok,json:()=>Promise.resolve(data)});
  for(let i=0;i<8;i++)await Promise.resolve();
  return {url:requests[0][0],cache:requests[0][1],text:note.textContent};
 };
 let result=await sample();
 assert.equal(result.text,"3 here now, 7 across all campuses","fast response before chooser mounts must be retained");
 assert.equal(result.url,"https://example.test/presence");assert.equal(result.cache,"no-store");
 result=await sample({mounted:true});assert.equal(result.text,"3 here now, 7 across all campuses");
 result=await sample({mounted:true,closed:true});assert.equal(result.text,"default","closed chooser ignores late response");
 result=await sample({endpoint:"http://localhost:8900/ws"});assert.equal(result.url,"http://localhost:8900/presence");
 result=await sample({endpoint:"ws://localhost:8900/ws"});assert.equal(result.url,"http://localhost:8900/presence");
 result=await sample({endpoint:"https://example.test/ws"});assert.equal(result.url,"https://example.test/presence");
 result=await sample({data:{schools:{},n:7}});assert.equal(result.text,"7 playing across campuses. Be the first one here");
 result=await sample({data:{schools:{},n:0}});assert.equal(result.text,"Jump straight into this campus plaza");
 result=await sample({ok:false});assert.equal(result.text,"default");
}


function checkFriendRoomIdentity(source){
 const i=source.indexOf("  let travelAttempt = 0;"),j=source.indexOf("  async function copyInvite(",i);
 assert(i>=0&&j>i,"production friend room entry found");
 const section=source.slice(i,j);
 function run(state,active,draft,passport,room="friend-room",hasNet=true,endpoint="",accept=true){
  const calls=[],notices=[];
  const K={toast:x=>notices.push(x),net:hasNet?{status:()=>({state,name:active,endpoint}),join:x=>{calls.push(x);return accept;}}:null};
  const fields={"mp-name":{value:draft},"mp-server":{value:"wss://example.test/ws"}};
  const go=new Function("K","$","S","me","L",section+";return goTo")(K,id=>fields[id],{id:"kaist"},()=>({name:passport}),(a,b)=>a);
  const result=go("kaist",room);return {calls,notices,result};
 }
 for(const state of ["online","connecting","retrying"]){
  const x=run(state,"현재 닉네임","미적용 이름","여권 이름");
  assert.equal(x.calls.length,1);
  assert.deepEqual(x.calls[0],{room:"friend-room",name:"현재 닉네임",endpoint:"wss://example.test/ws"});
  const live=run(state,"현재 닉네임","미적용 이름","여권 이름","friend-room",true,"wss://active.test/ws");
  assert.deepEqual(live.calls[0],{room:"friend-room",name:"현재 닉네임",endpoint:"wss://active.test/ws"},"friend travel must retain the active server");
  assert.equal(live.result,true);
 }
 for(const state of ["offline","error"]){
  const x=run(state,"이전 이름","  새 이름  ","여권 이름");
  assert.equal(x.calls[0].name,"새 이름");
  assert.equal(run(state,"이전 이름"," ","여권 이름").calls[0].name,"여권 이름");
  assert.equal(run(state,"이전 이름","새 이름","여권 이름","friend-room",true,"wss://old.test/ws").calls[0].endpoint,"wss://example.test/ws");
 }
 assert.equal(run("online","","새 이름","여권 이름").calls[0].name,"새 이름");
 const absent=run("online","현재 닉네임","미적용 이름","여권 이름","");
 assert.equal(absent.calls.length,0);assert.equal(absent.notices.length,1);
 assert.equal(run("offline","","","","friend-room",false).calls.length,0);
 assert.equal(absent.result,false);
 const invalid=run("offline","","","여권 이름","friend-room",true,"",false);
 assert.equal(invalid.result,false);assert.equal(invalid.notices.length,1);
 const a=source.indexOf("  function inviteCard("),b=source.indexOf('  K.on("friendDm"',a);
 assert(a>=0&&b>a);
 const fixture=new Function(`
  let card=null,cardT=0,accept=false;const calls=[];
  const S={id:"kaist"},L=(a,b)=>a,schoolName=x=>x,goTo=(s,r)=>{calls.push([s,r]);return accept;};
  const document={body:{append(){}},createElement(){return {children:[],setAttribute(){},append(...x){this.children.push(...x);},remove(){this.removed=true;}};}};
  const setTimeout=()=>1,clearTimeout=()=>{};
  ${source.slice(a,b)}
  return {inviteCard,get card(){return card;},calls,accept:()=>{accept=true;}};
 `)();
 fixture.inviteCard("친구","kaist","room1");const old=fixture.card;
 fixture.inviteCard("친구","kaist","room2");const current=fixture.card;
 old.children[1].onclick();old.children[2].onclick();
 assert.equal(fixture.card,current,"a stale invitation must not dismiss the current card");
 assert.equal(fixture.calls.length,0);
 current.children[1].onclick();assert.equal(fixture.card,current,"a refused join keeps the invitation");
 assert.deepEqual(fixture.calls,[["kaist","room2"]]);
 fixture.accept();current.children[1].onclick();assert.equal(fixture.card,null);
 assert.deepEqual(fixture.calls,[["kaist","room2"],["kaist","room2"]]);
}

async function checkFriendTravelRetry(source) {
 const section=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i);assert(i>=0&&j>i);return source.slice(i,j);};
 const loader=section("  function loadGames(","  const schoolName");
 const go=section("  let travelAttempt = 0;","  async function copyInvite(");
 const invite=section("  function inviteCard(",'  K.on("friendDm"');
 function fixture(){
  const notices=[],visits=[],requests=[];let leaves=0;
  const build=new Function("fetch","URL","K","document",`
   let games=null, gamesRequest=null, card=null, cardT=0;
   const HUB="https://example.test/",S={id:"kaist"},L=(a,b)=>a,schoolName=x=>x,$=()=>null,me=()=>({name:"친구"});
   const setTimeout=()=>1,clearTimeout=()=>{};
   ${loader.replace("  let gamesRequest = null;","")}
   ${go}
   ${invite}
   return {loadGames,goTo,inviteCard,get card(){return card;}};
  `);
  const fetch=()=>new Promise((resolve,reject)=>requests.push({resolve,reject}));
  const joins=[];
  const K={toast:x=>notices.push(x),net:{online:true,leave(){leaves++;},join(x){joins.push(x);return true;}},travel:{travelTo:x=>visits.push(x)}};
  const document={body:{append(){}},createElement(){return {children:[],setAttribute(){},append(...x){this.children.push(...x);},remove(){this.removed=true;}};}};
  const f=build(fetch,URL,K,document);
  return {f,notices,visits,requests,joins,get leaves(){return leaves;}};
 }
 const list=[{id:"postech",url:"https://example.test/postech/"}];
 const ok={ok:true,json:async()=>({games:list})};
 const x=fixture();
 const p=x.f.loadGames(),q=x.f.loadGames();
 assert.equal(x.requests.length,1,"prefetch and visit share the in-flight request");
 x.requests[0].reject(Error("offline"));assert.deepEqual(await p,[]);assert.deepEqual(await q,[]);
 const retry=x.f.loadGames();assert.equal(x.requests.length,2,"network failure must not poison campus list");
 x.requests[1].resolve({ok:false,status:503});assert.deepEqual(await retry,[]);
 const malformed=x.f.loadGames();x.requests[2].resolve({ok:true,json:async()=>({games:{}})});assert.deepEqual(await malformed,[]);
 const recover=x.f.loadGames();x.requests[3].resolve(ok);assert.deepEqual(await recover,list);
 assert.deepEqual(await x.f.loadGames(),list);assert.equal(x.requests.length,4);
 const y=fixture();y.f.inviteCard("친구","postech","room2");
 const card=y.f.card,button=card.children[1];
 button.onclick();button.onclick();assert.equal(y.f.card,card,"pending cross-campus lookup keeps invite");
 assert.equal(button.disabled,true);assert.equal(y.requests.length,1);
 y.requests[0].reject(Error("offline"));for(let i=0;i<12;i++)await Promise.resolve();
 assert.equal(y.f.card,card);assert.equal(button.disabled,false);assert.equal(y.leaves,0);
 button.onclick();y.requests[1].resolve(ok);for(let i=0;i<12;i++)await Promise.resolve();
 assert.equal(y.f.card,null);assert.equal(y.leaves,1);assert.equal(y.visits.length,1);
 assert.equal(y.visits[0].url,"https://example.test/postech/?room=room2&autojoin=1");
 const z=fixture();z.f.inviteCard("친구","postech","old");z.f.card.children[1].onclick();
 z.f.inviteCard("친구","postech","new");const current=z.f.card;
 z.requests[0].resolve(ok);for(let i=0;i<12;i++)await Promise.resolve();
 assert.equal(z.f.card,current);assert.equal(z.leaves,0);assert.equal(z.visits.length,0);
 current.children[1].onclick();current.children[2].onclick();for(let i=0;i<12;i++)await Promise.resolve();
 assert.equal(z.f.card,null);assert.equal(z.leaves,0);assert.equal(z.visits.length,0);
 // Two explicit choices may await the same campus-list request.
 const a=fixture(),first=a.f.goTo("postech","old"),second=a.f.goTo("postech","new");
 assert.equal(a.requests.length,1);
 a.requests[0].resolve(ok);
 assert.equal(await first,false,"superseded visit must not leave the current room");
 assert.equal(await second,true);
 assert.equal(a.leaves,1);assert.equal(a.visits.length,1);
 assert.equal(a.visits[0].url,"https://example.test/postech/?room=new&autojoin=1");
 // A local-room choice must also invalidate pending cross-campus travel.
 const b=fixture(),pending=b.f.goTo("postech","old");
 assert.equal(b.f.goTo("kaist","local"),true);
 b.requests[0].resolve(ok);assert.equal(await pending,false);
 assert.equal(b.joins.length,1);assert.equal(b.joins[0].room,"local");
 assert.equal(b.leaves,0);assert.equal(b.visits.length,0);
 // Superseding an invitation via the friend list must preserve the new choice.
 const c=fixture();c.f.inviteCard("친구","postech","old");const invited=c.f.card;
 invited.children[1].onclick();const chosen=c.f.goTo("postech","new");
 c.requests[0].resolve(ok);assert.equal(await chosen,true);
 for(let i=0;i<12;i++)await Promise.resolve();
 assert.equal(c.visits.length,1);assert.equal(c.visits[0].url,"https://example.test/postech/?room=new&autojoin=1");
 assert.equal(c.f.card,invited);assert.equal(invited.children[1].disabled,false);
}


// Exercise the actual travel adapter as well as the friend-room lookup.
async function checkFriendTravelFailure(friendsSource, travelSource) {
 const section=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j);};
 const go=section(friendsSource,"  let travelAttempt = 0;","  async function copyInvite(");
 const travel=section(travelSource,"  function travelTo(","  // A passport edit");
 function fixture(){
  const visits=[],notices=[],events=[];let fail=true;
  const K={net:{online:true,status:()=>({room:"my-room"}),leave(){events.push("leave");this.online=false;}},toast:x=>notices.push(x)};
  const local={travel(id,url){events.push("navigation");if(fail)throw Error("navigation failed");visits.push({id,url});}};
  const build=new Function("URL","K","local",`
   const PP=()=>local,syncXP=()=>{},S={id:"kaist"},L=(a,b)=>a;
   const loadGames=async()=>[{id:"postech",url:"https://example.test/postech/"}];
   ${travel}
   K.travel={travelTo};
   ${go}
   return {goTo,travelTo};
  `);
  const api=build(URL,K,local);
  return {api,K,visits,events,notices,allow(){fail=false;}};
 }
 const x=fixture();
 assert.equal(await x.api.goTo("postech","friend-room"),false);
 assert.equal(x.K.net.online,true,"failed navigation must keep current room connected");
 assert.deepEqual(x.events,["navigation"]);assert.equal(x.notices.length,1);
 x.allow();assert.equal(await x.api.goTo("postech","friend-room"),true);
 assert.deepEqual(x.events,["navigation","navigation","leave"]);
 assert.equal(x.visits[0].url,"https://example.test/postech/?room=friend-room&autojoin=1");
 const y=fixture();y.allow();
 assert.equal(await y.api.goTo("postech",""),true);
 assert.equal(y.visits[0].url,"https://example.test/postech/","friend without a room must not inherit our room");
 const z=fixture();z.allow();z.api.travelTo({id:"postech",url:"https://example.test/postech/"});
 assert.equal(z.visits[0].url,"https://example.test/postech/?room=my-room&autojoin=1","ordinary campus travel keeps current room");
}

function checkFriendInputFocus(source){
 const fixture=new Function("source",`
  const events={},timers=[],storage=new Map(),doc={activeElement:null};
  class El {
   constructor(tag){this.tagName=tag;this.children=[];this.value="";this.className="";this.handlers={};}
   append(...items){for(const x of items){this.children.push(x);if(x instanceof El)x.parent=this;}}
   contains(x){return this===x||this.children.some(c=>c instanceof El&&c.contains(x));}
   replaceChildren(){if(this.contains(doc.activeElement))doc.activeElement=null;this.children=[];}
   addEventListener(n,fn){this.handlers[n]=fn;}
   setAttribute(){}
   closest(sel){for(let p=this;p;p=p.parent)if(p.className.split(" ").includes(sel.slice(1)))return p;return null;}
   focus(){doc.activeElement=this;}
   find(fn){if(fn(this))return this;for(const c of this.children){if(c instanceof El){const v=c.find(fn);if(v)return v;}}return null;}
   querySelector(sel){return this.find(x=>x.tagName==="input"&&x.closest(".cf-dm"));}
  }
  const panel=new El("div");doc.body=new El("body");doc.body.append(panel);
  doc.createElement=tag=>new El(tag);doc.createTextNode=t=>t;doc.getElementById=id=>id==="campus-social"?panel:null;
  const K={onBuilt:f=>f(K),on:(n,f)=>events[n]=f,travel:{passport:()=>({id:"mycode01"})},toast(){},net:{online:false},chat:{open:true,send:()=>true}};
  new Function("window","document","I18N","localStorage","location","URLSearchParams","setTimeout","clearTimeout",source)({KRPG:K,SCHOOL:{id:"kaist",short:["KAIST","KAIST"]}},doc,{L:(a,b)=>a}, {getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}, {hostname:"localhost",search:""}, class{get(){return null;}},f=>timers.push(f),()=>{});
  const box=panel.children[0],code=()=>box.find(x=>x.tagName==="input"&&!x.closest(".cf-dm")&&x.placeholder==="친구 코드"),mail=(i=0)=>box.children.filter(x=>x instanceof El&&x.className.includes("cf-row"))[i]?.find(x=>x.className==="cf-mail"),dm=()=>box.querySelector(".cf-dm input");
  const focus=x=>x.focus(),blur=()=>{doc.activeElement=null;box.handlers.focusout?.();while(timers.length)timers.shift()();},edit=(x,v)=>{x.value=v;x.oninput?.();};
  return {K,events,box,code,mail,dm,focus,blur,edit,active:()=>doc.activeElement,submit:x=>x.parent.onsubmit({preventDefault(){}})};
 `)(source);
 const x=fixture;
 x.K.friends.add("friend01","친구",true);
 const code=x.code();x.focus(code);x.edit(code,"friend02");
 x.events.friendsWhere([["friend01","새 이름","kaist","plaza"]]);
 assert.equal(x.code(),code,"presence must not replace the focused friend code input");
 assert.equal(x.active(),code);assert.equal(code.value,"friend02");
 x.events.netStatus();assert.equal(x.code(),code);
 x.blur();assert.notEqual(x.code(),code);assert.equal(x.code().value,"friend02","draft survives deferred refresh");
 assert.equal(x.K.friends.list[0].name,"새 이름");
 x.submit(x.code());assert.equal(x.code().value,"");assert.equal(x.K.friends.list.length,2);
 x.mail().onclick();const dm=x.dm();x.focus(dm);x.edit(dm,"한글 입력 중");
 x.events.friendDm({from:"friend01",name:"친구",text:"안녕"});
 x.events.friendDmSent({to:"friend01",text:"이전",ok:true});
 x.events.netStatus();assert.equal(x.dm(),dm,"incoming messages must not interrupt a focused IME input");
 assert.equal(x.active(),dm);assert.equal(dm.value,"한글 입력 중");
 x.blur();assert.notEqual(x.dm(),dm);assert.equal(x.dm().value,"한글 입력 중");assert.equal(x.K.friends.dms.get("friend01").length,2);
 x.mail(0).onclick();assert.equal(x.dm(),null);
 x.mail(0).onclick();assert.equal(x.dm().value,"한글 입력 중","closing a DM must preserve unsent text");
 x.mail(1).onclick();assert.equal(x.dm().value,"","another recipient must not inherit text");
 x.edit(x.dm(),"두 번째 친구");x.mail(0).onclick();assert.equal(x.dm().value,"한글 입력 중");
 x.K.chat.send=()=>false;x.submit(x.dm());assert.equal(x.dm().value,"한글 입력 중");
 x.K.chat.send=()=>true;x.submit(x.dm());assert.equal(x.dm().value,"");
 x.mail(1).onclick();assert.equal(x.dm().value,"두 번째 친구","sending to first friend must not clear second draft");
 x.mail(0).onclick();assert.equal(x.dm().value,"");
 x.K.friends.remove("friend02");x.K.friends.add("friend02","친구",true);
 x.mail(1).onclick();assert.equal(x.dm().value,"","removed friend must not keep stale draft");
}

async function checkFriendInputBrowser(browser){
 const source=require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-friends.js"),"utf8");
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:800},hasTouch:mobile});
  try{
   await page.setContent('<div id="campus-social"></div><button id="outside">Outside</button>');
   await page.evaluate(()=>{const events={};window.I18N={L:(a,b)=>a};window.SCHOOL={id:"kaist",short:["KAIST","KAIST"]};window.KRPG={onBuilt:f=>f(KRPG),on:(n,f)=>events[n]=f,emit:(n,v)=>events[n]?.(v),travel:{passport:()=>({id:"mycode01"})},toast(){},net:{online:false},chat:{open:true,send:()=>true}};});
   await page.addScriptTag({content:source});
   await page.evaluate(()=>KRPG.friends.add("friend01","친구",true));
   const code=page.locator('input[aria-label="친구 코드"]');
   await code.fill("friend02");await code.focus();
   assert(await page.evaluate(()=>{const e=document.activeElement;KRPG.emit("friendsWhere",[["friend01","새 이름","kaist","plaza"]]);KRPG.emit("netStatus");return e===document.activeElement&&e.isConnected&&e.value==="friend02";}),"friend code focus survives presence");
   await page.locator("#outside").click();
   await page.waitForFunction(()=>document.querySelector(".cf-row").textContent.includes("새 이름"));
   assert.equal(await code.inputValue(),"friend02");
   await page.locator(".cf-mail").first().click();
   const dm=page.locator(".cf-dm input");await dm.fill("한글 입력 중");await dm.focus();
   assert(await page.evaluate(()=>{const e=document.activeElement;e.dispatchEvent(new CompositionEvent("compositionstart",{bubbles:true,data:"한"}));KRPG.emit("friendDm",{from:"friend01",text:"안녕"});KRPG.emit("netStatus");return e===document.activeElement&&e.isConnected&&e.value==="한글 입력 중";}),"DM composition keeps the same focused DOM node");
   await dm.evaluate(e=>e.dispatchEvent(new CompositionEvent("compositionend",{bubbles:true,data:"한글"})));
   await page.locator("#outside").click();await page.waitForFunction(()=>document.querySelector(".cf-dm-log").textContent.includes("안녕"));
   assert.equal(await dm.inputValue(),"한글 입력 중");
   await page.evaluate(()=>KRPG.friends.add("friend02","다른 친구",true));
   await page.locator(".cf-mail").first().click();assert.equal(await dm.count(),0);
   await page.locator(".cf-mail").first().click();assert.equal(await dm.inputValue(),"한글 입력 중");
   await page.locator(".cf-mail").nth(1).click();assert.equal(await dm.inputValue(),"");
   await dm.fill("다른 친구 쪽지");
   await page.locator(".cf-mail").first().click();assert.equal(await dm.inputValue(),"한글 입력 중");
   await dm.press("Enter");assert.equal(await dm.inputValue(),"");
   await page.locator(".cf-mail").nth(1).click();assert.equal(await dm.inputValue(),"다른 친구 쪽지");
   const joined=await page.evaluate(()=>{
    document.body.insertAdjacentHTML("beforeend",'<input id="mp-name"><input id="mp-server">');
    document.getElementById("mp-name").value="미적용 이름";
    document.getElementById("mp-server").value="wss://example.test/ws";
    let call;
    KRPG.net.status=()=>({state:"online",name:"현재 닉네임",endpoint:"wss://active.test/ws"});
    KRPG.net.join=x=>{call=x;return true;};
    KRPG.friends.goTo("kaist","friend-room");
    return call;
   });
   assert.deepEqual(joined,{room:"friend-room",name:"현재 닉네임",endpoint:"wss://active.test/ws"});
   await page.evaluate(()=>{
    KRPG.net.join=()=>false;
    KRPG.emit("friendDm",{from:"friend01",text:"같이 놀아요",inv:"friend-room",school:"kaist"});
   });
   const invitation=page.locator("#cf-invite");
   await invitation.getByRole("button",{name:"같이 놀기"}).click();
   assert(await invitation.isVisible(),"a locally rejected join keeps the invitation");
   await page.evaluate(()=>{KRPG.net.join=()=>true;});
   await invitation.getByRole("button",{name:"같이 놀기"}).click();
   assert.equal(await invitation.count(),0);
  }finally{await page.close();}
 }
}


async function checkLandscapeHint(browser){
 const path=require("node:path");
 for(const viewport of [{width:844,height:390},{width:667,height:375}]){
  const page=await browser.newPage({viewport,hasTouch:true,isMobile:true});
  try{
   await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><div id="hud"><div id="hint"></div><div id="stick"></div><button id="b-act">E</button><button id="b-jump">Jump</button><button id="b-punch">Punch</button></div>');
   for(const name of ["ui.css","gwanak-menus.css","campus-dock.css","gwanak-hud.css","gwanak-quest-tracker.css","gwanak-kaist-theme.css","campus-arcade.css"])await page.addStyleTag({path:path.join(__dirname,"..",name)});
   const cases=[
    ["","Ⓔ  KAIST International Research and Education Cooperation Building  (new) | 🪿 Goose button: ready"],
    ["","Ⓔ  한국과학기술원 국제연구교육협력센터  (처음) | 🪿 거위 버튼: 빙의 가능"],
    ["gk-goose-hint","Flock 5/5 | Captured 10\nF recruit / E mission / G return | Supplies 3/3\nWhich campus research building should the flock visit next?\nF change / E submit"]
   ];
   for(const [kind,message] of cases){
    const layout=await page.evaluate(([kind,message])=>{
     const h=document.querySelector("#hint");h.className=kind;h.textContent=message;
     const r=h.getBoundingClientRect();
     const overlap=["#stick","#b-act","#b-jump","#b-punch"].filter(s=>{const q=document.querySelector(s).getBoundingClientRect();return r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top;});
     return {touch:matchMedia("(pointer:coarse)").matches,inside:r.left>=0&&r.right<=innerWidth,overflow:h.scrollWidth>h.clientWidth,overlap};
    },[kind,message]);
    assert.deepEqual(layout,{touch:true,inside:true,overflow:false,overlap:[]},"landscape hint must leave the touch controls clear: "+JSON.stringify(viewport));
   }
  }finally{await page.close();}
 }
}

async function checkPortraitHint(browser){
 const path=require("node:path");
 for(const viewport of [{width:390,height:844},{width:360,height:640},{width:320,height:680},{width:430,height:932}]){
  const page=await browser.newPage({viewport,hasTouch:true,isMobile:true});
  try{
   await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><div id="hud"><div id="hint"></div><div id="stick"></div><button id="b-act">E</button><button id="b-jump">Jump</button><button id="b-punch">Punch</button></div>');
   for(const name of ["ui.css","gwanak-menus.css","campus-dock.css","gwanak-hud.css","gwanak-quest-tracker.css","gwanak-kaist-theme.css","campus-arcade.css"])await page.addStyleTag({path:path.join(__dirname,"..",name)});
   for(const message of ["Ⓔ  현대 이언텍 건너기","Ⓔ KAIST International Research and Education Cooperation Building (new) | 🪿 Goose button: ready","Ⓔ  한국과학기술원 국제연구교육협력센터  (처음) | 🪿 거위 버튼: 빙의 가능","A".repeat(120)]){
    const layout=await page.evaluate(message=>{
     const h=document.querySelector("#hint");h.textContent=message;
     const r=h.getBoundingClientRect();
     const overlap=["#stick","#b-act","#b-jump","#b-punch"].filter(s=>{const q=document.querySelector(s).getBoundingClientRect();return r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top;});
     return {inside:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,clear:r.right<=innerWidth/2-30,overflow:h.scrollWidth>h.clientWidth,overlap};
    },message);
    assert.deepEqual(layout,{inside:true,clear:true,overflow:false,overlap:[]},"portrait hint must leave the central avatar and controls clear: "+JSON.stringify(viewport));
   }
   const centered=await page.evaluate(()=>{
    const h=document.querySelector("#hint");h.className="gk-goose-hint";h.textContent="Flock 5/5 | Captured 10\nF recruit / E mission / G return";
    const r=h.getBoundingClientRect();return Math.abs((r.left+r.right)/2-innerWidth/2)<1;
   });
   assert(centered,"the larger goose mission hint keeps its existing central layout");
  }finally{await page.close();}
 }
}

function checkPeerWaveTransitions(avatarSource,netSource,assert){
 const a=avatarSource.indexOf('  K.on?.("peerEmote"'),b=avatarSource.indexOf("  const css=",a);
 const n=netSource.indexOf("    function updatePeers("),m=netSource.indexOf("    function separateSpawn(",n);
 const h=netSource.indexOf("    function receive("),j=netSource.indexOf("    function connect(",h);
 if([a,b,n,m,h,j].some(i=>i<0))throw Error("peer wave transition functions not found");
 const run=new Function("assert",`
  const id="local",state="online",handlers={},peers=new Map();
  let now=1000;
  const performance={now:()=>now},K={net:{peers},vehicles:{},on(k,f){handlers[k]=f;},emit(){}};
  const updateCabSeats=()=>{},status=()=>({});
  const pos={x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z});}};
  const peer={id:"peer",name:"Peer",mesh:{userData:{}},position:pos,hp:100,pose:{},swingTime:0};
  peers.set(peer.id,peer);
 `+avatarSource.slice(a,b)+netSource.slice(n,m)+netSource.slice(h,j)+`
  const wave=()=>peer.mesh.userData.avatarWave;
  const emote=(e=0,id="peer")=>handlers.peerEmote({e,id});
  const pose=(hp=100,extra={})=>updatePeers([{id:"peer",name:"Peer",x:0,y:0,z:0,yaw:0,speed:0,hp,...extra}]);
  const health=hp=>receive({t:"health",id:"peer",hp});
  pose();emote();assert.equal(wave(),2600,"normal on-foot greeting");
  now+=50;emote(1);assert.equal(wave(),2600,"other emotes do not change greeting");
  emote(0,"unknown");assert.equal(wave(),2600);
  pose(90);assert.equal(wave(),2600,"ordinary pose retains greeting until the animation processes it");
  for(const vehicle of [{vehicle:"sedan",vehicleId:1},{vehicle:"cybercab",rideId:"car-1",vehicleId:null},{vehicle:"shuttle"}]){
   pose();emote();assert.equal(wave(),now+1600);
   pose(100,vehicle);assert.equal(wave(),0,"boarding cancels a greeting even without a rendered frame");
   emote();assert.equal(wave(),0,"a seated peer cannot start a pedestrian greeting");
   pose();assert.equal(wave(),0,"exit must not resurrect a greeting");
   now+=50;emote();assert.equal(wave(),now+1600,"fresh greeting after dismount");
   pose(100,vehicle);peer.mesh.userData.avatarWave=now+1600;
   pose();assert.equal(wave(),0,"dismount defensively clears any residual greeting");
  }
  emote();pose(0);assert.equal(wave(),0,"dead pose cancels greeting");
  emote();assert.equal(wave(),0,"dead peer cannot greet");
  pose();assert.equal(wave(),0,"respawn pose must not replay greeting");
  emote();assert.equal(wave(),now+1600);
  health(0);assert.equal(wave(),0,"death notification before next frame cancels greeting");
  emote();assert.equal(wave(),0);
  health(100);emote();assert.equal(wave(),0,"wait for the replacement pose after respawn");
  pose();assert.equal(wave(),0);
  emote();assert.equal(wave(),now+1600,"fresh greeting after replacement pose");
 `);
 run(assert);
}

function checkBenchInterruption(source,assert){
 let checks=0;
 const eq=(a,b,m)=>{assert.equal(a,b,m);checks++;};
 const fixture=()=>{
  let now=100,frame,rest,clears=0;
  const P={pos:{x:0,y:0,z:.5},yaw:0,speed:0,clearInput(){clears++;}};
  const K={player:P,avatar:{status:"ready",perch:null},vehicles:{},combat:{},waterbirds:{},gooseCinema:{},
   streetFurniture:{list:{benches:[{x:0,z:0,y:0,yaw:0}]}},
   onBuilt:f=>f(),on:(name,f)=>{if(name==="propAction")rest=f;},onFrame:f=>{frame=f;}};
  new Function("window","performance",source)({KRPG:K},{now:()=>now});
  return {K,P,rest:()=>rest({kind:"rest"}),frame:()=>frame(),advance:n=>{now+=n;},clears:()=>clears};
 };
 const cases=[["jump",f=>{f.P.jumping=true;}],["vehicle",f=>{f.K.vehicles.active={};}],["vehicle transition",f=>{f.K.vehicles.transition={};}],
  ["down",f=>{f.K.combat.down=true;}],["recovering",f=>{f.K.combat.recovering=true;}],
  ["goose possession",f=>{f.K.waterbirds.possessed=true;}],["goose cinematic",f=>{f.K.gooseCinema.active=true;}]];
 for(const [name,interrupt] of cases){
  const f=fixture();f.rest();eq(f.K.avatar.perch?.y,.46,name+" initial seat");f.frame();eq(f.K.avatar.perch?.y,.46,name+" stable seat");
  interrupt(f);f.frame();eq(f.K.avatar.perch,null,name+" releases seat");
  const g=fixture();interrupt(g);g.rest();eq(g.K.avatar.perch,null,name+" must not enter a seat");
  eq(g.P.pos.z,.5,name+" must not teleport");eq(g.clears(),0,name+" must not consume input");
 }
 for(const interrupt of [f=>{f.P.hasControlInput=true;},f=>{f.P.pos.x+=1;},f=>f.advance(20001)]){
  const f=fixture();f.rest();eq(f.K.avatar.perch?.y,.46,"normal seat");interrupt(f);f.frame();eq(f.K.avatar.perch,null,"normal exit");
 }
 return checks;
}

module.exports=async({browser,base,out})=>{
 console.log("Bench interruption regression:",checkBenchInterruption(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-bench-sit.js"),"utf8"),assert),"checks");
 await checkLandscapeHint(browser);
 await checkPortraitHint(browser);
 checkFriendRoomIdentity(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-friends.js"),"utf8"));
 await checkFriendTravelRetry(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-friends.js"),"utf8"));
 await checkFriendTravelFailure(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-friends.js"),"utf8"),require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-travel.js"),"utf8"));
 checkFriendInputFocus(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-friends.js"),"utf8"));
 await checkFriendInputBrowser(browser);
 await checkCampusPresence(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-play.js"),"utf8"));
 checkPoseBackpressure(require("node:fs").readFileSync(require("node:path").join(__dirname,"../net.js"),"utf8"));
 checkLookDelivery(avatarSource);
 checkSocialLookStatus(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-social.js"),"utf8"));
 await checkGltfTransferRetry(avatarSource);
 checkPreviewLifecycle(avatarSource);
 await checkPreviewLoadFeedback(avatarSource);
 await checkWardrobeClose(avatarSource);
 await checkInitialModelRetry(avatarSource);
 await checkInitialManifestRetry(avatarSource);
 console.log("Head look overlay regression:",checkHeadLookOverlay(avatarSource,require("../three.min.js"),assert),"checks");
 console.log("Stride pool release regression:",checkStridePoolRelease(avatarSource,require("../three.min.js"),assert),"checks");
 console.log("Pool motion history regression:",checkPoolMotionHistory(avatarSource,assert),"checks");
 await checkSeatAnimation(avatarSource);
 await checkAuthoredDeathHost(avatarSource);
 await checkPunchTiming(avatarSource);
 await checkPeerHeight(avatarSource);
 await checkPortraitToasts(browser);
 checkChatSendFailure(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-chat.js"),"utf8"));
 checkFriendSendFailure(...["campus-friends.js","campus-chat.js"].map(file=>require("node:fs").readFileSync(require("node:path").join(__dirname,"..",file),"utf8")));
 checkFriendRequestFailure(...["campus-friends.js","net.js"].map(file=>require("node:fs").readFileSync(require("node:path").join(__dirname,"..",file),"utf8")));
 checkFriendAcceptanceFailure(...["campus-friends.js","net.js"].map(file=>require("node:fs").readFileSync(require("node:path").join(__dirname,"..",file),"utf8")));
 checkChatAutoPreference(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-chat.js"),"utf8"));
 await checkChatScroll(browser);
 checkChatIdentity(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-chat.js"),"utf8"));
 checkPassportNameCommit(...["campus-travel.js","campus-play.js","multiplayer-menu.js"].map(file=>require("node:fs").readFileSync(require("node:path").join(__dirname,"..",file),"utf8")));
 checkVolatilePassport(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-travel.js"),"utf8"));
 await checkTravelArrivalRecovery(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-travel.js"),"utf8"));
 checkDirectPassportName(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-travel.js"),"utf8"));
 await checkCampusListRetry(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-travel.js"),"utf8"));
 await checkStartupFocus(browser);
 await checkPeerRigLifecycle(avatarSource,require("node:fs").readFileSync(require("node:path").join(__dirname,"../net.js"),"utf8"));
 await checkWardrobeSave(avatarSource);
 await checkPlayerRigSwap(avatarSource);
 await checkPooledShadows(require("node:fs").readFileSync(require("node:path").join(__dirname,"../campus-avatar.js"),"utf8"));
 for(const mobile of [false,true]){
  const name=mobile?"mobile":"desktop";
  const page=await browser.newPage(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:800},deviceScaleFactor:1.25});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const assetRequests=[],site=new URL(base),stamp="qa-avatar-cache";
  page.on("request",request=>{
   const u=new URL(request.url());
   if(u.origin===site.origin&&u.pathname.startsWith(site.pathname+"avatar-assets/")&&/\.(json|glb)$/.test(u.pathname))assetRequests.push(u);
  });
  // Match the Pages HTML stamp on this local served fixture, without altering production HTML.
  await page.route(u=>u.origin===site.origin&&u.pathname===site.pathname,async route=>{
   const response=await route.fetch(),html=await response.text(),tag='<script src="campus-avatar.js"></script>';
   assert(html.includes(tag),"avatar script tag missing from served HTML");
   await route.fulfill({response,body:html.replace(tag,'<script src="campus-avatar.js?v='+stamp+'"></script>')});
  });
  let manifestAttempts=0;
  if(!mobile)await page.route(u=>u.origin===site.origin&&u.pathname===site.pathname+"avatar-assets/manifest.json",async route=>{
   if(++manifestAttempts===1)return route.fulfill({status:503,body:"temporary QA outage"});
   return route.continue();
  });
  try{
   await page.addInitScript(()=>{localStorage.setItem("kaist.worldLetter.v1","1");if(!sessionStorage.getItem("avq")){sessionStorage.setItem("avq","1");localStorage.removeItem("etaverse.avatar.v1");}});
   await page.goto(base+"?gfx=low&server=off&weather=off", {waitUntil:"commit"});
   if(!mobile){
    await page.waitForFunction(()=>window.__g?.avatar?.status==="failed"&&!document.getElementById("hud").hidden,null,{timeout:150000});
    const fallback=await page.evaluate(()=>({visible:__g.player.mesh.userData.figure.visible,parts:__g.avatar.parts.length}));
    assert.deepEqual(fallback,{visible:true,parts:0},"temporary manifest failure must keep the classic figure");
    await page.evaluate(()=>{__g.closeCard?.();for(const d of document.querySelectorAll("dialog[open]"))d.close();__g.avatar.open();__g.avatar.open();});
   }
   await page.waitForFunction(()=>window.__g?.avatar?.status==="ready"&&!document.getElementById("hud").hidden,null,{timeout:150000});
   if(!mobile)assert.equal(manifestAttempts,2,"manual Wardrobe retry must recover without duplicate requests");
   const info=await page.evaluate(()=>{const k=__g,a=k.avatar,p=k.player;return {skinCount:a.skinCount,clip:a.clip,hidden:!p.mesh.userData.figure.visible,attached:a.model.parent.parent===p.mesh,profile:a.profile};});
   assert(info.skinCount>=4&&info.clip==="Idle"&&info.hidden&&info.attached,JSON.stringify(info));
   assert(assetRequests.some(u=>u.pathname.endsWith("/manifest.json")),"manifest request missing");
   assert(assetRequests.some(u=>u.pathname.endsWith(".glb")),"GLB request missing");
   assert(assetRequests.every(u=>u.searchParams.get("v")===stamp),"unstamped initial avatar request: "+assetRequests.map(u=>u.href).join(", "));
   console.log(name,"versioned avatar requests",assetRequests.length);
   await page.evaluate(()=>{__g.closeCard?.();for(const d of document.querySelectorAll("dialog[open]"))d.close();document.activeElement?.blur();__g.player.cam.dist=5;});
   await page.waitForTimeout(700);
   await page.evaluate(()=>{__g.closeCard?.();document.activeElement?.blur();});
   // Credits and the default action dock must remain separately visible and clickable.
   await page.waitForFunction(()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--gk-credits-h"))>0);
   const creditsLayout=await page.evaluate(()=>{
    const c=document.getElementById("attr"),dock=document.getElementById("hx-bar"),a=c.getBoundingClientRect(),d=dock.getBoundingClientRect();
    return {links:c.querySelectorAll("a[href]").length,inside:a.left>=0&&a.right<=innerWidth+1&&a.bottom<=innerHeight+1,gap:a.top-d.bottom,dockWidth:d.width,moved:dock.classList.contains("pn-moved")};
   });
   assert(creditsLayout.links>=5&&creditsLayout.inside&&creditsLayout.dockWidth>0&&!creditsLayout.moved&&creditsLayout.gap>=3,"attribution and dock overlap: "+JSON.stringify(creditsLayout));
   // Actual chat DOM with the network disabled: exercise IME event flags and form guarding.
   const ime=await page.evaluate(()=>{
    const panel=document.getElementById("campus-chat"),input=panel.querySelector(".cc-form input"),form=input.form,status=panel.querySelector(".cc-status");
    const key=(name,opts={})=>{const e=new KeyboardEvent("keydown",{key:name,bubbles:true,cancelable:true,...opts});input.dispatchEvent(e);return e.defaultPrevented;};
    panel.hidden=false;input.focus();input.value="한글";status.hidden=true;
    input.dispatchEvent(new CompositionEvent("compositionstart",{bubbles:true}));
    const enter=key("Enter");form.requestSubmit();const blocked=status.hidden;
    key("Escape");const kept=!panel.hidden&&input.value==="한글";
    input.dispatchEvent(new CompositionEvent("compositionend",{bubbles:true}));
    const normal=!key("Enter");form.requestSubmit();const submitted=!status.hidden;
    key("Escape");const closed=panel.hidden;input.value="";status.hidden=true;
    return {enter,blocked,kept,normal,submitted,closed};
   });
   assert.deepEqual(ime,{enter:true,blocked:true,kept:true,normal:true,submitted:true,closed:true},"chat composition must not send or close prematurely");
   // A Space press and a card opening can happen before the next animation frame.
   const pendingJump=await page.evaluate(()=>{
    const k=__g;document.activeElement?.blur();k.closeCard();k.player.clearInput();
    document.body.dispatchEvent(new KeyboardEvent("keydown",{key:" ",code:"Space",bubbles:true,cancelable:true}));
    const queued=k.player.jumping;k.openCard(k.buildings[0]);
    const cancelled=!k.player.jumping;k.closeCard();
    document.body.dispatchEvent(new KeyboardEvent("keyup",{key:" ",code:"Space",bubbles:true}));
    return {queued,cancelled};
   });
   assert.deepEqual(pendingJump,{queued:true,cancelled:true},"card opening cancels a queued jump without starting an airborne pose");
   const releaseCardInput=()=>page.evaluate(()=>{
    const k=__g,wasHeld=k.player.hasControlInput;
    k.openCard(k.buildings[0]);
    const result={wasHeld,cardOpen:!document.getElementById("card").hidden,cleared:!k.player.hasControlInput};
    k.closeCard();return result;
   });
   if(mobile){
    // An inactive pointer has no capture. A later real touch must still move.
    const latched=await page.locator("#stick").evaluate(el=>{
     el.dispatchEvent(new PointerEvent("pointerdown",{pointerId:777777,pointerType:"touch",button:0,bubbles:true}));
     return __g.player.hasControlInput;
    });
    assert.equal(latched,false,"inactive pointer must not latch joystick ownership");
    const b=await page.locator("#stick").boundingBox();assert(b,"mobile joystick");
    const cdp=await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height*.17),id:1}]});
    try{await page.waitForFunction(()=>__g.player.hasControlInput,null,{timeout:10000});await page.waitForFunction(()=>["Walk","Run"].includes(__g.avatar.clip),null,{timeout:30000});await page.screenshot({path:out+"/avatar-"+name+"-move.png"});assert.deepEqual(await releaseCardInput(),{wasHeld:true,cardOpen:true,cleared:true},"opening a card must release held controls");}
    finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
   }else{
    await page.keyboard.down("w");try{await page.waitForFunction(()=>__g.player.hasControlInput,null,{timeout:10000});await page.waitForFunction(()=>__g.avatar.clip==="Run",null,{timeout:30000});await page.screenshot({path:out+"/avatar-walk.png"});await page.keyboard.down("Shift");try{await page.waitForFunction(()=>__g.avatar.clip==="Run",null,{timeout:30000});await page.screenshot({path:out+"/avatar-run.png"});assert.deepEqual(await releaseCardInput(),{wasHeld:true,cardOpen:true,cleared:true},"opening a card must release held controls");}finally{await page.keyboard.up("Shift");}}finally{await page.keyboard.up("w");}
   }
   await page.waitForFunction(()=>!__g.player.hasControlInput,null,{timeout:10000});
   // The same real wardrobe must not open while the startup play-mode choice owns the UI.
   const guarded=await page.evaluate(()=>{
    const play=__g.play,was=play.asking;
    try{play.asking=true;__g.avatar.open();return !document.getElementById("avatar-wardrobe").open;}
    finally{play.asking=was;}
   });
   assert(guarded,"mode choice must block manual wardrobe opening");
   // Deny only the optional preview WebGL context, not the main game renderer.
   const previewFailure=await page.evaluate(async()=>{
    const proto=HTMLCanvasElement.prototype,original=proto.getContext,d=document.getElementById("avatar-wardrobe");
    try{
     proto.getContext=function(type,...args){if(this.id==="avatar-preview"&&/webgl/i.test(type))return null;return original.call(this,type,...args);};
     __g.avatar.open();
     const result={opened:d.open,canvas:!!d.querySelector("#avatar-preview"),hint:d.querySelector(".aw-hint")?.textContent,canSave:!d.querySelector(".aw-ok")?.disabled};
     const closed=new Promise(resolve=>d.addEventListener("close",resolve,{once:true}));d.close("cancel");await closed;return result;
    }finally{proto.getContext=original;}
   });
   assert.equal(previewFailure.opened,true);assert.equal(previewFailure.canvas,false);assert(previewFailure.hint.includes("미리보기를 열 수 없습니다"));assert.equal(previewFailure.canSave,true);
   await page.evaluate(()=>{__g.player.clearInput();__g.avatar.open();});
   await page.locator("#avatar-wardrobe").waitFor({state:"visible"});
   // Rebuilding chips must preserve focus on the same control, including toggles.
   const varsity=page.locator('#avatar-wardrobe [data-aw-chip-focus="varsity:true"]');
   const noVarsity=page.locator('#avatar-wardrobe [data-aw-chip-focus="varsity:false"]');
   const hadVarsity=await page.evaluate(()=>!!__g.avatar.profile.varsity);
   await varsity.focus();await page.keyboard.press("Enter");
   assert(await varsity.evaluate(el=>el===document.activeElement),"varsity chip must retain focus");
   await page.waitForFunction(()=>__g.avatar.status==="ready"&&!!__g.avatar.profile.varsity);
   await noVarsity.focus();await page.keyboard.press("Space");
   assert(await noVarsity.evaluate(el=>el===document.activeElement),"off chip must retain focus");
   await page.waitForFunction(()=>__g.avatar.status==="ready"&&!__g.avatar.profile.varsity);
   if(hadVarsity){await varsity.click();await page.waitForFunction(()=>__g.avatar.status==="ready"&&!!__g.avatar.profile.varsity);}
   // A swatch rebuild must preserve keyboard focus in the correct color group.
   // Several groups share the same hex and the same original/custom labels.
   const shoeSwatches=page.locator("#avatar-wardrobe .aw-sw").nth(3);
   const originalShoes=await page.evaluate(()=>__g.avatar.profile.colors.shoes??null);
   const colorFocus=()=>page.evaluate(()=>({
    group:[...document.querySelectorAll("#avatar-wardrobe .aw-sw")].indexOf(document.activeElement.closest(".aw-sw")),
    label:document.activeElement.getAttribute("aria-label"),type:document.activeElement.type
   }));
   await shoeSwatches.getByRole("button",{name:"#f2f2f2",exact:true}).focus();
   await page.keyboard.press("Enter");
   assert.deepEqual(await colorFocus(),{group:3,label:"#f2f2f2",type:"button"});
   await page.waitForFunction(()=>__g.avatar.status==="ready"&&__g.avatar.profile.colors.shoes==="#f2f2f2");
   await shoeSwatches.getByRole("button",{name:"원래 색",exact:true}).focus();
   await page.keyboard.press("Space");
   assert.deepEqual(await colorFocus(),{group:3,label:"원래 색",type:"button"});
   await page.waitForFunction(()=>__g.avatar.status==="ready"&&!__g.avatar.profile.colors.shoes);
   const shoePicker=shoeSwatches.locator('input[type="color"]');
   await shoePicker.focus();
   await shoePicker.evaluate(e=>{e.value="#123456";e.dispatchEvent(new Event("change",{bubbles:true}));});
   assert.deepEqual(await colorFocus(),{group:3,label:"직접 고르기",type:"color"});
   await page.waitForFunction(()=>__g.avatar.status==="ready"&&__g.avatar.profile.colors.shoes==="#123456");
   if(originalShoes)await shoePicker.evaluate((e,hex)=>{e.value=hex;e.dispatchEvent(new Event("change",{bubbles:true}));},originalShoes);
   else await shoeSwatches.getByRole("button",{name:"원래 색",exact:true}).click();
   await page.waitForFunction(hex=>__g.avatar.status==="ready"&&(__g.avatar.profile.colors.shoes??null)===hex,originalShoes);
   // Closing immediately after confirming must not persist an abandoned draft.
   // Force the close/promise ordering in one browser task, rather than relying on timing.
   if(!mobile){
    const initial=await page.evaluate(()=>{window.__avatarRecolorModel=__g.avatar.model;window.__avatarRecolorMixer=__g.avatar.mixer;return {profile:__g.avatar.profile,stored:localStorage.getItem("etaverse.avatar.v1")};});
    await page.locator("#avatar-wardrobe").getByRole("button",{name:"#2f7d5b"}).first().click();
    await page.waitForFunction(()=>__g.avatar.status==="ready"&&__g.avatar.profile.colors.top==="#2f7d5b");
    assert(await page.evaluate(()=>__g.avatar.model===window.__avatarRecolorModel&&__g.avatar.mixer===window.__avatarRecolorMixer),"recolor must retain the live skeleton and mixer");
    await page.evaluate(()=>{const d=document.getElementById("avatar-wardrobe");d.querySelector(".aw-ok").click();d.close("cancel");});
    await page.waitForFunction(p=>!document.getElementById("avatar-wardrobe").open&&__g.avatar.status==="ready"&&JSON.stringify(__g.avatar.profile)===JSON.stringify(p),initial.profile);
    assert.equal(await page.evaluate(()=>localStorage.getItem("etaverse.avatar.v1")),initial.stored,"cancelled confirmation must not overwrite the saved look");
    assert(await page.evaluate(()=>{const same=__g.avatar.model===window.__avatarRecolorModel&&__g.avatar.mixer===window.__avatarRecolorMixer;delete window.__avatarRecolorModel;delete window.__avatarRecolorMixer;return same;}),"color-only cancel must retain the live skeleton and mixer");
    await page.evaluate(()=>__g.avatar.open());
    await page.locator("#avatar-wardrobe").waitFor({state:"visible"});
    // Native dialog.close() queues its close event. A same-task reopen must not overwrite rollback state.
    const closeRace=await page.evaluate(async()=>{
     const d=document.getElementById("avatar-wardrobe");
     const closed=new Promise(resolve=>d.addEventListener("close",resolve,{once:true}));
     d.close("cancel");__g.avatar.open();const premature=d.open;
     await closed;__g.avatar.open();return {premature,opened:d.open};
    });
    assert.deepEqual(closeRace,{premature:false,opened:true},"wardrobe must wait for previous close cleanup before reopening");
   }
   // Repeated native keyboard activation must retain the same step control after render().
   if(!mobile){
    const next=page.locator("#avatar-wardrobe").getByRole("button",{name:"눈썹 다음",exact:true});
    const prev=page.locator("#avatar-wardrobe").getByRole("button",{name:"눈썹 이전",exact:true});
    const initial=await page.evaluate(()=>__g.avatar.profile.brow);
    await next.focus();await page.keyboard.press("Enter");
    assert(await next.evaluate(el=>el===document.activeElement),"Enter must retain eyebrow step focus");
    await page.waitForFunction(v=>__g.avatar.profile.brow!==v,initial);
    const once=await page.evaluate(()=>__g.avatar.profile.brow);
    await page.keyboard.press("Space");
    assert(await next.evaluate(el=>el===document.activeElement),"Space must retain eyebrow step focus");
    await page.waitForFunction(v=>__g.avatar.profile.brow!==v,once);
    await prev.focus();await page.keyboard.press("Enter");await page.keyboard.press("Space");
    assert(await prev.evaluate(el=>el===document.activeElement),"reverse step must retain focus");
    await page.waitForFunction(v=>__g.avatar.profile.brow===v,initial);
   }
   // Paired bottoms/shoes must agree in the UI, preview and live profile.
   const wardrobe=page.locator("#avatar-wardrobe");
   const feetNext=wardrobe.getByRole("button",{name:"신발 다음",exact:true});
   const feetPrev=wardrobe.getByRole("button",{name:"신발 이전",exact:true});
   const feetLabel=wardrobe.locator(".aw-row").filter({has:page.getByRole("button",{name:"신발 다음",exact:true})}).locator(".aw-name"); // has는 바깥 줄 안에서 찾으므로 page에서 만든 로케이터를 넘긴다
   assert(await feetNext.isDisabled()&&await feetPrev.isDisabled(),"hoodie requires matching shoes");
   assert.equal(await feetLabel.textContent(),"후드티 1/1");
   await wardrobe.getByRole("button",{name:"캐주얼 A",exact:true}).click();
   await page.waitForFunction(()=>__g.avatar.status==="ready"&&__g.avatar.profile.legs==="m-casual2-legs");
   assert(await feetNext.isEnabled(),"other bottoms allow shoe selection");
   await wardrobe.getByRole("button",{name:"하의 이전",exact:true}).click();
   await page.waitForFunction(()=>__g.avatar.status==="ready"&&__g.avatar.profile.legs==="m-casualhoodie-legs");
   assert.equal(await page.evaluate(()=>__g.avatar.profile.feet),"m-casualhoodie-feet");
   assert.equal(await feetLabel.textContent(),"후드티 1/1","preview labels must reflect automatically repaired shoes");
   assert(await feetNext.isDisabled()&&await feetPrev.isDisabled());
   // Real wardrobe canvas: an extra finger must not take ownership or release the first drag.
   const captureOrder=await wardrobe.locator("#avatar-preview").evaluate(c=>{
    const captured=[],original=c.setPointerCapture;
    c.setPointerCapture=id=>captured.push(id);
    const send=(type,id,x)=>c.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:"touch",clientX:x,button:0,bubbles:true}));
    try{
     send("pointerdown",11,10);send("pointerdown",22,100);
     send("pointermove",22,200);send("pointercancel",22,200);
     send("pointerdown",33,300); // first finger still owns the preview
     send("lostpointercapture",11,10);
     send("pointerdown",44,40);send("pointerup",44,40);
     return captured;
    }finally{c.setPointerCapture=original;}
   });
   assert.deepEqual(captureOrder,[11,44],"wardrobe rotation belongs to one pointer until capture ends");
   // The renderer must not reset its backing buffer every frame at fractional DPR.
   // A CSS height-only change must update both buffer and projection.
   if(!mobile){
    const canvas=page.locator("#avatar-preview");
    await canvas.waitFor({state:"visible"});
    const original=await canvas.evaluate(c=>({height:c.style.height,w:c.clientWidth,h:c.clientHeight}));
    const correct=()=>{const c=document.getElementById("avatar-preview"),dpr=Math.min(2,devicePixelRatio||1);return !!c&&c.clientWidth>0&&c.clientHeight>0&&c.width===Math.floor(c.clientWidth*dpr)&&c.height===Math.floor(c.clientHeight*dpr);};
    await page.waitForFunction(correct,null,{timeout:30000});
    const mutations=await canvas.evaluate(c=>new Promise(resolve=>{
     let count=0,frames=0;const ob=new MutationObserver(rs=>{count+=rs.length;});
     ob.observe(c,{attributes:true,attributeFilter:["width","height"]});
     const tick=()=>{if(++frames<8)requestAnimationFrame(tick);else{count+=ob.takeRecords().length;ob.disconnect();resolve(count);}};requestAnimationFrame(tick);
    }));
    assert.equal(mutations,0,"unchanged preview must not resize the drawing buffer");
    await canvas.evaluate(c=>{c.style.height=(c.clientHeight-70)+"px";});
    assert.equal(await canvas.evaluate(c=>c.clientWidth),original.w,"height-only resize");
    await page.waitForFunction(correct,null,{timeout:30000});
    await page.screenshot({path:out+"/avatar-preview-resize.png"});
    await canvas.evaluate((c,h)=>{c.style.height=h;},original.height);
    await page.waitForFunction(correct,null,{timeout:30000});
   }
   await page.screenshot({path:out+"/avatar-"+name+"-wardrobe.png"});
   // 여성 선택, 헤어 두 번 넘기기, 상의 색 고르기 후 저장
   const femaleChip=page.locator("#avatar-wardrobe").getByRole("button",{name:"여성",exact:true});
   await femaleChip.focus();await page.keyboard.press("Enter");
   assert(await femaleChip.evaluate(el=>el===document.activeElement),"body chip must retain focus");
   await page.waitForFunction(()=>__g.avatar.status==="ready"&&__g.avatar.profile?.body==="f",null,{timeout:90000});
   for(let i=0;i<2;i++){await page.locator("#avatar-wardrobe").getByRole("button",{name:"얼굴 다음"}).click();await page.waitForFunction(()=>__g.avatar.status==="ready",null,{timeout:90000});}
   // 헤어 스타일(다른 옷 머리 모양)도 한 번 넘겨 본다: 이 얼굴이 머리를 바꿀 수 있을 때만 줄이 있다
   const hairBtn=page.locator("#avatar-wardrobe").getByRole("button",{name:"헤어 스타일 다음"});
   const canHair=await hairBtn.count();if(canHair){await hairBtn.click();await page.waitForFunction(()=>__g.avatar.status==="ready"&&!!__g.avatar.profile.hair,null,{timeout:90000});}
   await page.locator("#avatar-wardrobe").getByRole("button",{name:"#2f7d5b"}).first().click();
   await page.waitForFunction(()=>__g.avatar.status==="ready",null,{timeout:90000});
   await page.waitForTimeout(500);
   await page.screenshot({path:out+"/avatar-"+name+"-preview.png"});
   if(!mobile){
    const prior=await page.evaluate(()=>localStorage.getItem("etaverse.avatar.v1"));
    await page.evaluate(()=>{
     window.__avatarStorageSet=Storage.prototype.setItem;
     Storage.prototype.setItem=function(k,v){if(k==="etaverse.avatar.v1")throw new DOMException("Storage quota","QuotaExceededError");return window.__avatarStorageSet.call(this,k,v);};
    });
    try{
     await wardrobe.getByRole("button",{name:"이 모습으로",exact:true}).click();
     await page.waitForFunction(()=>document.querySelector("#avatar-wardrobe [role=status]")?.textContent.includes("외형을 저장하지 못했습니다"));
     assert(await wardrobe.isVisible(),"save failure must not close the wardrobe");
     assert(await wardrobe.getByRole("button",{name:"이 모습으로",exact:true}).isEnabled(),"save can be retried");
     assert.equal(await page.evaluate(()=>localStorage.getItem("etaverse.avatar.v1")),prior);
    }finally{await page.evaluate(()=>{Storage.prototype.setItem=window.__avatarStorageSet;delete window.__avatarStorageSet;});}
   }
   await page.locator("#avatar-wardrobe").getByRole("button",{name:"이 모습으로",exact:true}).click();
   await page.waitForFunction(()=>!document.getElementById("avatar-wardrobe").open,null,{timeout:90000});
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("etaverse.avatar.v1")));assert.equal(saved.body,"f");assert.equal(saved.colors.top,"#2f7d5b");assert(saved.head&&saved.head!=="f-casual-head",saved.head);
   // 다시 불러와도 그대로
   const codes=await page.evaluate(()=>__g.avatar.encode(__g.avatar.profile));const back=await page.evaluate(c=>__g.avatar.decode(c),codes);
   assert.equal(back.head,saved.head);if(canHair){assert(saved.hair,"hairstyle saved");assert.equal(back.hair,saved.hair,"hairstyle survives multiplayer code");}
   for(const c of codes)assert(/^[a-z0-9]{2,16}$/.test(c),"look code fits the server: "+c);assert.equal(back.colors.top.length,7);
   // 눈썹, 입, 볼, 머리 묶음도 멀티 값으로 오간다(외투 없이도 자리 유지)
   const face2=await page.evaluate(()=>{const A=__g.avatar,p={...A.profile,brow:4,mouth:7,cheek:2,tie:5},c=A.encode(p,[]),b=A.decode(c);return {c,b:[b.brow,b.mouth,b.cheek,b.tie]};});
   assert.deepEqual(face2.b,[4,7,2,5],"face extras survive: "+face2.c);for(const c of face2.c)assert(/^[a-z0-9]{2,16}$/.test(c),c);
   // A corrupt saved/remote look may contain valid IDs in the wrong slots.
   const mismatch=await page.evaluate(async()=>{
    const avatar=__g.avatar,p=avatar.profile;
    const manifest=await fetch("avatar-assets/manifest.json").then(r=>r.json());
    const base=manifest.presets.find(x=>x.body===p.body);
    const bad={...p,head:p.top,top:p.head};
    const repaired=avatar.decode(avatar.encode(bad));
    return {repaired,base,p};
   });
   assert.equal(mismatch.repaired.head,mismatch.base.head,"wrong-slot head must recover");
   assert.equal(mismatch.repaired.top,mismatch.base.top,"wrong-slot top must recover");
   assert.equal(mismatch.repaired.legs,mismatch.p.legs);
   assert.equal(mismatch.repaired.feet,mismatch.p.feet);
   assert.equal(mismatch.repaired.body,mismatch.p.body);
   assert.equal(mismatch.repaired.face,mismatch.p.face);
   assert.equal(mismatch.repaired.colors.top,back.colors.top);
   const crowd=await page.evaluate(()=>__g.avatar.dressed);console.log(name,"dressed others",JSON.stringify(crowd));
   const near=await page.evaluate(()=>__g.combat.pedestrians.filter(p=>!p.driver&&p.position.distanceTo(__g.camera.position)<20).length);
   if(near)assert(crowd.length>0,"nearby people use the new characters");
   await page.screenshot({path:out+"/avatar-"+name+"-custom.png"});
   assert.deepEqual(errors,[]);
   console.log(name,JSON.stringify(info),"wardrobe persisted");
   await page.reload({waitUntil:"commit"});await page.waitForFunction(()=>window.__g?.avatar?.status==="ready",null,{timeout:150000});
   const again=await page.evaluate(()=>__g.avatar.profile);assert.equal(again.body,"f");assert.equal(again.colors.top,"#2f7d5b");
   assert.equal(again.head,saved.head);
   if(!mobile){
    await page.evaluate(p=>localStorage.setItem("etaverse.avatar.v1",JSON.stringify({...p,head:p.top,top:p.head})),saved);
    await page.reload({waitUntil:"commit"});await page.waitForFunction(()=>window.__g?.avatar?.status==="ready",null,{timeout:150000});
    const recovered=await page.evaluate(()=>__g.avatar.profile);
    assert.equal(recovered.head,mismatch.base.head);
    assert.equal(recovered.top,mismatch.base.top);
    assert.equal(recovered.legs,saved.legs);
    assert.equal(recovered.feet,saved.feet);
    assert.equal(recovered.colors.top,saved.colors.top);
   }
   await page.waitForFunction(()=>window.__g?.avatar?.status==="ready"&&!document.getElementById("hud").hidden,null,{timeout:150000});
   const localPunch=await page.evaluate(async()=>{
    const k=window.__g;
    k.closeCard?.();for(const d of document.querySelectorAll("dialog[open]"))d.close();
    k.player.clearInput();
    if(!k.combat.punch())return {started:false};
    const reaction=k.combat.avatarReaction;
    const expected=reaction==="punchL"?"Punch_Left":reaction==="punchR"?"Punch_Right":null;
    return await new Promise(resolve=>{
     const deadline=performance.now()+15000;
     function sample(){
      if(expected&&k.avatar.clip===expected)return resolve({started:true,reaction,clip:k.avatar.clip});
      if(performance.now()>deadline||!k.combat.avatarReaction)return resolve({started:true,reaction,clip:k.avatar.clip});
      requestAnimationFrame(sample);
     }
     requestAnimationFrame(sample);
    });
   });
   assert(localPunch.started&&["punchL","punchR"].includes(localPunch.reaction)&&localPunch.clip===(localPunch.reaction==="punchL"?"Punch_Left":"Punch_Right"),"local authored punch: "+JSON.stringify(localPunch));
   console.log(name,"local authored punch",JSON.stringify(localPunch));
  }catch(e){await page.screenshot({path:out+"/avatar-"+name+"-failure.png"}).catch(()=>{});throw e;}finally{await page.close();}
 }
};
