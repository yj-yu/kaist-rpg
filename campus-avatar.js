/* 캐릭터 꾸미기와 캐릭터 묶음(character kit).
   - 플레이어, 멀티 상대, 가까운 보행자, 경찰, 셔틀 승객을 같은 스켈레탈 캐릭터로 그린다.
   - 부품식: 체형(뼈대와 동작 파일 하나) + 헤어, 상의, 하의, 신발 부품 넷 + 부위별 색. 목록은 avatar-assets/manifest.json.
     새 옷 = 같은 뼈대 GLB에서 tools/avatar_pack.mjs로 부품을 뽑아 manifest에 더하면 끝(코드 수정 없음).
     학교 전용 부품이나 추천 조합은 SCHOOL.avatar = {parts:[...], presets:[...]} 또는 K.avatar.register.
   - 처음 들어온 사람은 꾸미기 창이 먼저 열리고, 고른 모습은 이 기기에 저장되어 다음에도 그대로다.
   - 기존 관절 리그(K.makeStudent)는 충돌, 차 타기, 주먹 판정용으로 그대로 두고 보이는 몸만 바꾼다.
   - 거리와 개수 예산 안에서만 입히고, 먼 보행자는 기존 인스턴스 군중 그대로(그리기 호출 예산).
   - ?avatar=classic 이면 예전 모습. 원본 Quaternius CC0, 로더는 three.js r160 GLTFLoader(MIT). */
(function(){
 "use strict";
 const K=window.KRPG, T=window.THREE, L=(ko,en)=>window.I18N?.L(ko,en)||ko;
 if(!K||!T?.GLTFLoader)return;
 const ROOT=new URL("./avatar-assets/",document.currentScript.src);
 const KEY="etaverse.avatar.v1", INTRO="etaverse.avatar.intro";
 const PARTS=["head","top","legs","feet"], COLORS=["hair","top","bottom","shoes","skin"];
 const colorOfPart={head:"hair",top:"top",legs:"bottom",feet:"shoes"};
 const names={head:["헤어","Hair"],top:["상의","Top"],legs:["하의","Bottoms"],feet:["신발","Shoes"],hair:["머리 색","Hair color"],bottom:["하의 색","Bottoms color"],shoes:["신발 색","Shoe color"],skin:["피부","Skin"],topc:["상의 색","Top color"]};
 const SWATCH={
  hair:["#1d1b1a","#3a2618","#6b4426","#b18a53","#d9c27a","#8a8a8a","#b2443a","#5a6fb5"],
  top:["#f2f2f2","#2b2f36","#1a5fb4","#2f7d5b","#c0392b","#e9a23b","#8e5ab5","#d47fa6"],
  bottom:["#1f2430","#344b5e","#5d5a52","#7a6a55","#d8d2c4","#3c4a3a","#6b2d2d","#9aa7b8"],
  shoes:["#f2f2f2","#1d1d1d","#6b4426","#c0392b","#1a5fb4","#7a7a7a","#e9a23b","#2f7d5b"],
  skin:["#f6d7bd","#f1c9a5","#e0b48d","#cead87","#b98d66","#9c7150","#7a5238","#5b3a28"]
 };
 const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}return h;};
 const qs=new URLSearchParams(location.search),classic=qs.get("avatar")==="classic";

 /* ---------- 목록 ---------- */
 const bodies=new Map(),parts=new Map(),presets=new Map();let order=[],everyday=null,unlocks={};
 // 특별한 옷은 레벨로 열린다(manifest unlocks: 옷 이름 -> 레벨). 꾸미기 자체가 모으는 재미가 되게.
 const allOpen=new URLSearchParams(location.search).get("avatarall")==="1";
 const needOf=p=>unlocks[p?.outfit]||0, level=()=>K.rpg?.level?.()||1, locked=p=>!allOpen&&needOf(p)>level();
 let clipNames={idle:"Idle",walk:"Walk",run:"Run",interact:"Interact",death:"Death"};
 const url=f=>new URL(f,ROOT).href;
 function register(def={}){
  for(const [id,b] of Object.entries(def.bodies||{}))bodies.set(id,{id,...b,url:url(b.anims)});
  for(const p of def.parts||[]){if(!p.id||!p.file||!PARTS.includes(p.slot))continue;if(!parts.has(p.id))order.push(p.id);parts.set(p.id,{...p,url:url(p.file)});}
  for(const p of def.presets||[])if(p.id)presets.set(p.id,p);
  return true;
 }
 const listFor=(body,slot)=>order.map(id=>parts.get(id)).filter(p=>p.body===body&&p.slot===slot);
 function firstPreset(body){return [...presets.values()].find(p=>!body||p.body===body);}
 function normalize(raw){
  raw=raw&&typeof raw==="object"?raw:{};
  let base=presets.get(raw.outfit)||presets.get(raw.preset)||null; // v1 저장값(outfit)도 받는다
  let body=bodies.has(raw.body)?raw.body:base?.body||firstPreset()?.body||[...bodies.keys()][0];
  if(!base||base.body!==body)base=firstPreset(body)||{};
  const out={version:2,body,preset:presets.has(raw.preset)?raw.preset:base.id||null,colors:{}};
  for(const s of PARTS){const want=parts.get(raw[s]);out[s]=want&&want.body===body?want.id:(parts.get(base[s])?.body===body?base[s]:listFor(body,s)[0]?.id);}
  for(const k of COLORS){const x=raw.colors?.[k];if(typeof x==="string"&&/^#[0-9a-f]{6}$/i.test(x))out.colors[k]=x.toLowerCase();}
  return out;
 }
 const sameParts=(a,b)=>a&&b&&a.body===b.body&&PARTS.every(s=>a[s]===b[s]);
 // 멀티 상대에게 보내는 짧은 값 두 개(서버 look 칸: [a-z0-9]{2,16}, 셋까지):
 // av + 체형 + 부품 번호 넷(36진 두 자리) + 상의 색, aw + 하의, 머리, 피부, 신발 색. 색 없음은 zzz.
 const c3=h=>h?h.slice(1).match(/../g).map(x=>(parseInt(x,16)>>4).toString(16)).join(""):"zzz";
 const c6=s=>s==="zzz"?undefined:"#"+[...s].map(c=>c+c).join("");
 const idx=id=>order.indexOf(id).toString(36).padStart(2,"0");
 function encode(p){if(!p||PARTS.some(s=>order.indexOf(p[s])<0))return [];const c=p.colors;
  return ["av"+p.body+PARTS.map(s=>idx(p[s])).join("")+c3(c.top),"aw"+c3(c.bottom)+c3(c.hair)+c3(c.skin)+c3(c.shoes)];}
 function decode(list){
  const a=(list||[]).find(x=>/^av[a-z][0-9a-z]{8}([0-9a-f]{3}|zzz)$/.test(x)),b=(list||[]).find(x=>/^aw([0-9a-f]{3}|zzz){4}$/.test(x));
  if(!a)return null;const raw={body:a[2],colors:{top:c6(a.slice(11,14))}};
  PARTS.forEach((s,i)=>{raw[s]=order[parseInt(a.slice(3+i*2,5+i*2),36)];});
  if(b)["bottom","hair","skin","shoes"].forEach((k,i)=>{raw.colors[k]=c6(b.slice(2+i*3,5+i*3));});
  return normalize(raw);
 }
 // 저장된 것 없는 사람(보행자, 경찰, 아직 꾸미지 않은 상대): 씨앗 값으로 평상복 조합과 색을 고른다
 function seeded(seed,top){
  const h=hash(seed),bl=[...bodies.keys()],body=bl[h%bl.length],raw={body,colors:{top:top||undefined}};
  PARTS.forEach((s,i)=>{let l=listFor(body,s);const e=l.filter(p=>!everyday||everyday.includes(p.outfit));if(e.length)l=e;raw[s]=l[(h>>>(3+i*5))%l.length]?.id;});
  raw.colors.hair=SWATCH.hair[(h>>>23)%5];raw.colors.skin=SWATCH.skin[1+(h>>>26)%5];
  return normalize(raw);
 }

 /* ---------- 불러오기, 조립 ---------- */
 const loader=new T.GLTFLoader(),files=new Map();
 const fetchGltf=u=>{if(!files.has(u))files.set(u,loader.loadAsync(u).catch(e=>{files.delete(u);throw e;}));return files.get(u);};
 const isSkin=n=>/^skin/i.test(n||""),isFace=n=>/^(eye|eyes|eyebrows|brown)$/i.test(n||"");
 // 부품의 대표 재질: 피부와 눈을 뺀 것 중 가장 넓은 것(색을 바꾸면 이 재질만 바뀌고 장식은 남는다)
 function mainMaterial(mesh){
  const g=mesh.geometry,mats=Array.isArray(mesh.material)?mesh.material:[mesh.material];let best=-1,size=-1;
  const groups=g.groups.length?g.groups:[{start:0,count:g.index?g.index.count:g.attributes.position.count,materialIndex:0}];
  for(const gr of groups){const m=mats[gr.materialIndex];if(!m||isSkin(m.name)||isFace(m.name))continue;if(gr.count>size){size=gr.count;best=gr.materialIndex;}}
  return best;
 }
 const paints=new Map();
 function paintFor(src,hex,dark){const key=src.uuid+"|"+(hex||"")+(dark?"d":"");let m=paints.get(key);
  if(!m){m=src.clone();if(hex&&m.color){m.color.set(hex);if(dark)m.color.multiplyScalar(.72);}paints.set(key,m);}return m;}
 const pool=new Map(),measured=new Map();
 const partsKey=p=>p.body+":"+PARTS.map(s=>p[s]).join(",");
 async function make(profile){
  const key=partsKey(profile),spare=pool.get(key)?.pop();if(spare)return spare;
  const body=bodies.get(profile.body);
  const [base,...pg]=await Promise.all([fetchGltf(body.url),...PARTS.map(s=>fetchGltf(parts.get(profile[s]).url))]);
  if(!["idle","walk","run"].every(k=>base.animations.some(c=>c.name===clipNames[k])))throw Error("missing locomotion clips");
  const model=base.scene.clone(true),byName=new Map();model.traverse(o=>{if(o.name)byName.set(o.name,o);});
  const pieces=[];let skin=0;
  PARTS.forEach((slot,i)=>{
   pg[i].scene.traverse(src=>{
    if(!src.isSkinnedMesh)return;
    const mesh=new T.SkinnedMesh(src.geometry,src.material);mesh.name=src.name;
    mesh.position.copy(src.position);mesh.quaternion.copy(src.quaternion);mesh.scale.copy(src.scale);
    (byName.get(src.parent?.name)||model).add(mesh);
    const bones=src.skeleton.bones.map(b=>byName.get(b.name));
    if(bones.some(b=>!b))throw Error("bone mismatch in "+profile[slot]);
    mesh.bind(new T.Skeleton(bones,src.skeleton.boneInverses),src.bindMatrix);
    mesh.castShadow=K.tier!=="low";mesh.receiveShadow=false;mesh.frustumCulled=false;
    const src2=Array.isArray(src.material)?src.material:[src.material];
    pieces.push({mesh,src:src2,slot,main:mainMaterial(src)});skin++;
   });
  });
  if(!skin)throw Error("missing skin");
  if(!measured.has(profile.body)){model.updateMatrixWorld(true);const box=new T.Box3().setFromObject(model,true);measured.set(profile.body,{height:box.max.y-box.min.y,minY:box.min.y});}
  const {height,minY}=measured.get(profile.body);
  if(!Number.isFinite(height)||height<1||height>3)throw Error("invalid character bounds");
  const wrapper=new T.Group();wrapper.name="etaverse-avatar";wrapper.add(model);
  const mixer=new T.AnimationMixer(model),actions={};
  for(const [k,n] of Object.entries(clipNames)){const c=base.animations.find(x=>x.name===n);if(!c)continue;const a=mixer.clipAction(c);
   if(k==="death"){a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;}
   if(/^punch|^hit$|^wave$/.test(k)){a.setLoop(T.LoopOnce,1);}
   actions[k]=a;}
  const legBones={};for(const n of ["UpperLeg.L","UpperLeg.R","LowerLeg.L","LowerLeg.R"])legBones[n]=byName.get(n);
  return {key,body:profile.body,wrapper,model,mixer,actions,pieces,height,minY,skin,clip:null,look:"",bones:legBones};
 }
 function paint(inst,p){
  const key=JSON.stringify(p.colors);if(inst.look===key)return;inst.look=key;
  for(const pc of inst.pieces){
   const hex=p.colors[colorOfPart[pc.slot]],skinHex=p.colors.skin;
   const m=pc.src.map((s,i)=>isSkin(s.name)?paintFor(s,skinHex,/darker/i.test(s.name)):i===pc.main?paintFor(s,hex):s);
   pc.mesh.material=m.length>1?m:m[0];
  }
 }
 function release(inst){
  inst.mixer.stopAllAction();inst.clip=null;inst.wrapper.removeFromParent();
  const list=pool.get(inst.key)||[];if(list.length<4){list.push(inst);pool.set(inst.key,list);}
  else{inst.mixer.uncacheRoot(inst.model);for(const p of inst.pieces)p.mesh.skeleton.dispose();}
 }
 function play(inst,name,rate=1){
  if(!inst.actions[name])name="idle";
  const next=inst.actions[name];next.setEffectiveTimeScale(rate);
  if(inst.clip===name)return;
  const old=inst.actions[inst.clip];next.reset().setEffectiveWeight(1).play();
  if(old&&old!==next)old.crossFadeTo(next,.16,false);
  inst.clip=name;
 }
 // 앉은 자세(차, 셔틀 좌석): 원본 묶음에 앉기 동작이 없어 허벅지와 무릎만 캐릭터 옆축으로 접는다
 const qa=new T.Quaternion(),qp=new T.Quaternion(),ax=new T.Vector3();
 function bend(bone,angle,inst){
  if(!bone||!angle)return;
  inst.wrapper.getWorldQuaternion(qa);ax.set(1,0,0).applyQuaternion(qa);
  bone.parent.getWorldQuaternion(qp);ax.applyQuaternion(qp.invert());
  bone.quaternion.premultiply(qa.setFromAxisAngle(ax.normalize(),angle));bone.updateMatrixWorld(true);
 }
 function sit(inst,s){
  if(s<=.01)return;inst.wrapper.updateMatrixWorld(true);
  for(const side of ["L","R"]){bend(inst.bones["UpperLeg."+side],-1.5*s,inst);bend(inst.bones["LowerLeg."+side],1.55*s,inst);}
 }
 function seatAmount(rig){const y=rig.userData.legL?.position.y;return Number.isFinite(y)?Math.max(0,Math.min(1,(y-.36)/.70)):0;}
 function fit(inst,h){const s=h/inst.height;inst.wrapper.scale.setScalar(s);inst.wrapper.position.set(0,-inst.minY*s,0);}
 const shown=o=>{for(let p=o;p;p=p.parent){if(!p.visible)return false;if(p===K.scene)return true;}return false;};
 const rigs=new Set();
 function track(rig){if(rig?.userData?.figure&&rig.userData.legL)rigs.add(rig);return rig;}

 K.onBuilt(()=>{
  const P=K.player,cam=K.camera,low=K.tier==="low";
  const budget={peer:low?4:10,other:low?2:6,crowd:low?3:7},range={peer:90,other:45,crowd:low?26:38};
  let profile=null,status=classic?"classic":"loading",error="",pending=null,player=null,playerHost=null;
  const make0=K.makeStudent;if(typeof make0==="function")K.makeStudent=(...a)=>track(make0(...a));
  K.scene.traverse(o=>{if(o!==P.mesh)track(o);});

  /* 플레이어 */
  function attachPlayer(){
   const host=P.mesh;if(!player||host===playerHost&&player.wrapper.parent===host)return;
   if(playerHost?.userData?.figure)playerHost.userData.figure.visible=true;
   player.wrapper.removeFromParent();playerHost=null;
   if(!host?.userData?.figure||!host.userData.legL)return;
   host.add(player.wrapper);fit(player,1.75/Math.max(.001,host.scale.y));
   host.userData.figure.visible=false;playerHost=host;
  }
  let loads=0;
  async function wear(p){
   const id=++loads;status="loading";error="";
   try{
    const inst=sameParts(player,p)?player:await make(p);
    if(id!==loads){if(inst!==player)release(inst);return false;}
    paint(inst,p);
    if(inst!==player){play(inst,"idle");inst.mixer.update(0);const old=player;player=inst;playerHost=null;attachPlayer();if(old)release(old);}
    profile=p;status="ready";sendLook();return true;
   }catch(e){if(id===loads){status=player?"ready":"failed";error=String(e.message||e);console.warn("Avatar fallback:",error);}return false;}
  }
  function apply(raw){if(classic)return Promise.resolve(false);pending=wear(normalize(raw));return pending;}
  function persist(){try{localStorage.setItem(KEY,JSON.stringify(profile));localStorage.setItem(INTRO,"1");return true;}catch(_){return false;}}
  const playerClip=()=>K.combat?.down?"death":P.jumping?"run":K.vehicles?.transition?"interact":K.combat?.reacting?"interact":P.speed>.15&&!K.vehicles?.active?(P.run?"run":"walk"):"idle";

  /* 멀티: 내 모양을 look 칸에 실어 보낸다 */
  let wrapped=null,lastSent="";
  function wrapNet(){
   const n=K.net;if(!n?.look||wrapped===n)return;wrapped=n;const orig=n.look.bind(n);
   n.look=(list,home)=>{const code=profile&&!classic?encode(profile):[],rest=(Array.isArray(list)?list:[]).filter(x=>!/^a[vw]/.test(x));return orig([...code,...rest].slice(0,3),home);};
  }
  function sendLook(){wrapNet();const n=K.net;if(!n?.online||!profile)return;const code=encode(profile).join();if(code===lastSent)return;lastSent=code;n.look(K.style?.worn?.()||[],K.travel?.home?.());}
  K.on?.("netStatus",()=>{lastSent="";sendLook();});
  K.on?.("levelup",e=>{const opened=Object.entries(unlocks).filter(([,lv])=>lv===e?.level).map(([o])=>o);
   if(opened.length&&!classic)K.toast?.(L("새 옷이 열렸어요! 내 생활 → 꾸미기에서 입어 보세요.","New outfits unlocked! Try them in My life → Wardrobe."));});

  /* 다른 사람들 */
  const dressed=new Map(),loading=new Set(),scratch=new T.Vector3();let wanted=new Set(),choose=0;
  const colorHex=rig=>{const c=rig?.userData?.body?.material?.color;return c?"#"+c.getHexString():undefined;};
  function lookOf(c){
   if(c.kind==="peer")return decode(c.obj.pose?.look)||seeded(c.obj.id,colorHex(c.host));
   if(c.kind==="crowd")return seeded("p"+c.obj.index,"#"+c.obj.color.getHexString());
   return seeded(c.host.uuid,colorHex(c.host));
  }
  function candidates(){
   const out=[],cp=cam.position,peers=K.net?.peers;
   if(peers)for(const peer of peers.values()){const m=peer.mesh;if(!m||!shown(m)||peer.pose?.vehicle)continue;m.getWorldPosition(scratch);out.push({kind:"peer",key:m,host:m,obj:peer,d:scratch.distanceTo(cp)});}
   for(const rig of rigs){
    if(rig===P.mesh||out.some(o=>o.host===rig))continue;
    if(!rig.parent){if(!dressed.has(rig))rigs.delete(rig);continue;}
    if(!shown(rig))continue;rig.getWorldPosition(scratch);out.push({kind:"other",key:rig,host:rig,obj:rig,d:scratch.distanceTo(cp)});
   }
   K.combat?.pedestrians?.forEach((person,i)=>{if(person.driver)return;person.index??=i;out.push({kind:"crowd",key:person,host:null,obj:person,d:person.position.distanceTo(cp)});});
   return ["peer","other","crowd"].flatMap(k=>out.filter(o=>o.kind===k&&o.d<range[k]).sort((a,b)=>a.d-b.d).slice(0,budget[k]));
  }
  function dress(c){
   if(dressed.has(c.key)||loading.has(c.key))return;
   const look=lookOf(c);loading.add(c.key);
   make(look).then(inst=>{
    loading.delete(c.key);
    if(!wanted.has(c.key)){release(inst);return;}
    paint(inst,look);play(inst,"idle");
    const rec={inst,kind:c.kind,obj:c.obj,host:c.host,last:new T.Vector3(),speed:0,first:true,lookKey:JSON.stringify(look)};
    if(c.host){c.host.add(inst.wrapper);fit(inst,1.75);c.host.userData.figure.visible=false;}
    else{K.scene.add(inst.wrapper);c.obj.avatarDressed=true;}
    dressed.set(c.key,rec);
   }).catch(e=>{loading.delete(c.key);console.warn("Avatar crowd fallback:",e.message||e);});
  }
  function undress(key){
   const r=dressed.get(key);if(!r)return;dressed.delete(key);
   if(r.host?.userData?.figure)r.host.userData.figure.visible=true;
   if(r.kind==="crowd")r.obj.avatarDressed=false;
   release(r.inst);
  }
  function animateRig(r,dt){
   const host=r.host;host.getWorldPosition(scratch);
   if(r.first){r.last.copy(scratch);r.first=false;}
   const v=Math.hypot(scratch.x-r.last.x,scratch.z-r.last.z)/Math.max(dt,1e-3);r.last.copy(scratch);
   r.speed+=(Math.min(v,20)-r.speed)*Math.min(1,dt*6);
   const seat=seatAmount(host);host.userData.figure.visible=false;
   let clip="idle",rate=1;
   if(r.kind==="peer"&&r.obj.hp<=0)clip="death";
   else if(seat>.2)clip="idle";
   else if(Math.abs(host.userData.armR?.rotation.x||0)>1.2)clip="punchR";
   else if(Math.abs(host.userData.armL?.rotation.x||0)>1.2)clip="punchL";
   else if(r.speed>4.2){clip="run";rate=Math.min(1.5,Math.max(.85,r.speed/9));}
   else if(r.speed>.35){clip="walk";rate=Math.min(1.5,Math.max(.7,r.speed/4));}
   if(r.kind==="peer"){const look=lookOf(r),k=JSON.stringify(look);if(k!==r.lookKey){
    if(sameParts(look,{body:r.inst.body,...Object.fromEntries(r.inst.key.split(":")[1].split(",").map((id,i)=>[PARTS[i],id]))})){paint(r.inst,look);r.lookKey=k;}else{undress(host);return;}}}
   play(r.inst,clip,rate);r.inst.mixer.update(dt);sit(r.inst,seat);
  }
  function animateCrowd(r,dt){
   const p=r.obj,w=r.inst.wrapper;
   const s=1.75*(p.stature||1)/r.inst.height;w.scale.setScalar(s);w.position.copy(p.position);w.position.y-=r.inst.minY*s;w.rotation.set(0,p.yaw,0);
   const sp=Math.hypot(p.position.x-r.last.x,p.position.z-r.last.z)/Math.max(dt,1e-3);
   if(r.first){r.first=false;r.speed=0;}else r.speed+=(Math.min(sp,20)-r.speed)*Math.min(1,dt*6);
   r.last.copy(p.position);
   let clip="idle",rate=1;
   if(p.prone>0)clip="death";else if(p.impact)clip="hit";
   else if(p.jabbing||p.windup>0)clip="punchR";
   else if(r.speed>3.6){clip="run";rate=Math.min(1.4,Math.max(.85,r.speed/8));}
   else if(r.speed>.25){clip="walk";rate=Math.min(1.5,Math.max(.7,r.speed/2.4));}
   play(r.inst,clip,rate);r.inst.mixer.update(dt);
  }
  K.avatarCrowd=person=>!!person.avatarDressed;

  K.avatar={
   get status(){return status},get error(){return error},get profile(){return structuredClone(profile)},
   get clip(){return player?.clip==null?null:clipNames[player.clip]},get model(){return player?.model||null},get mixer(){return player?.mixer||null},
   get skinCount(){return player?.skin||0},get pending(){return pending},
   get parts(){return order.map(id=>{const p=parts.get(id);return {id,body:p.body,slot:p.slot,label:p.label};})},
   get presets(){return [...presets.values()].map(p=>({id:p.id,body:p.body,label:p.label}))},
   get dressed(){return [...dressed.values()].map(r=>({kind:r.kind,parts:r.inst.key,clip:r.inst.clip}))},
   register,encode,decode,normalize,
   apply:async raw=>{const ok=await apply(raw);if(ok)persist();return ok;},open:(first)=>open(first)
  };

  K.onFrame(dt=>{
   dt=Math.min(.1,Math.max(0,Number(dt)||0));
   if(classic||!parts.size)return;
   wrapNet();
   if(player){
    if(P.mesh!==playerHost)attachPlayer();
    if(playerHost&&playerHost.visible){
     playerHost.userData.figure.visible=false;
     const name=wavePending>0?"wave":playerClip(),speed=name==="run"?Math.min(1.5,Math.max(.9,Math.abs(P.speed)/9)):name==="walk"?Math.min(1.5,Math.max(.85,Math.abs(P.speed)/5)):1;
     wavePending=Math.max(0,wavePending-dt);
     play(player,name,P.jumping?.75:speed);player.mixer.update(dt);sit(player,seatAmount(playerHost));
    }
   }
   if((choose-=dt)<=0){choose=.4;
    const pick=candidates();wanted=new Set(pick.map(c=>c.key));
    for(const key of [...dressed.keys()])if(!wanted.has(key))undress(key);
    for(const c of pick)dress(c);
   }
   for(const [key,r] of dressed){
    if(r.kind==="crowd"){if(!K.combat?.pedestrians?.includes(r.obj)){undress(key);continue;}animateCrowd(r,dt);}
    else{if(!shown(r.host)){undress(key);continue;}animateRig(r,dt);}
   }
   if(firstRun)firstRunTick(dt);
  });

  /* ---------- 꾸미기 창 ---------- */
  let wavePending=0;
  const css=document.createElement("style");css.textContent=`
#avatar-wardrobe{box-sizing:border-box;margin:0;inset:auto 16px 16px auto;position:fixed;width:min(380px,calc(100vw - 24px));max-height:calc(100dvh - 32px);overflow:auto;padding:16px 16px 12px;border:1px solid #8391a4;border-radius:14px;background:var(--panel,#f6f8fbf2);color:var(--ink,#243047);font:14px system-ui;box-shadow:0 10px 30px #0004;backdrop-filter:blur(10px)}
#avatar-wardrobe::backdrop{background:transparent}
#avatar-wardrobe h2{margin:0 0 4px;font-size:18px}#avatar-wardrobe p{margin:0 0 10px;opacity:.8}
#avatar-wardrobe .aw-row{display:flex;align-items:center;gap:6px;margin:6px 0}#avatar-wardrobe .aw-row>b{flex:0 0 62px;font-weight:600}
#avatar-wardrobe .aw-step{flex:0 0 40px;height:40px;border:1px solid #8793a5;border-radius:8px;background:#e1e7ef;color:#202a39;font:inherit;font-size:16px}
#avatar-wardrobe .aw-name{flex:1;text-align:center;padding:9px 4px;border-radius:8px;background:#ffffff14;color:inherit;border:1px solid #8793a5;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#avatar-wardrobe .aw-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}
#avatar-wardrobe .aw-chip{min-height:36px;padding:6px 10px;border:1px solid #8793a5;border-radius:18px;background:#fff;color:#202a39;font:inherit}
#avatar-wardrobe .aw-chip[aria-pressed=true]{background:#1a5fb4;color:#fff;border-color:#1a5fb4}
#avatar-wardrobe .aw-sw{display:flex;flex-wrap:wrap;gap:4px;align-items:center;flex:1}
#avatar-wardrobe .aw-sw button{width:24px;height:24px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #8793a5;padding:0}
#avatar-wardrobe .aw-sw button[aria-pressed=true]{box-shadow:0 0 0 2px #1a5fb4}
#avatar-wardrobe .aw-sw input{width:26px;height:26px;padding:0;border:0;background:none}
#avatar-wardrobe .aw-bar{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:10px;position:sticky;bottom:-12px;background:inherit;padding:8px 0 4px}
#avatar-wardrobe .aw-bar button{min-height:44px;padding:8px 13px;border:1px solid #8793a5;border-radius:8px;background:#e1e7ef;color:#202a39;font:inherit}
#avatar-wardrobe .aw-bar .aw-ok{background:#1a5fb4;color:#fff;border-color:#1a5fb4;font-weight:600}
@media (max-width:640px),(max-height:520px){#avatar-wardrobe{inset:auto 8px 8px 8px;width:auto;max-height:44dvh}}`;
  document.head.append(css);
  const dialog=document.createElement("dialog");dialog.id="avatar-wardrobe";dialog.setAttribute("aria-labelledby","avatar-wardrobe-title");
  document.body.append(dialog);
  let draft=null,before=null,camBefore=null;
  dialog.addEventListener("close",()=>{
   P.clearInput?.();
   if(camBefore){P.cam.yaw=camBefore.yaw;P.cam.dist=camBefore.dist;camBefore=null;}
   if(dialog.returnValue!=="ok"&&before)apply(before); // 취소하면 원래대로
  });
  function el(tag,txt,parent){const e=document.createElement(tag);if(txt!=null)e.textContent=txt;parent?.append(e);return e;}
  function preview(){apply(draft);render();}
  function render(){
   dialog.replaceChildren();
   const heading=el("h2",L("내 캐릭터 꾸미기","Make your character"),dialog);heading.id="avatar-wardrobe-title";
   el("p",L("헤어, 옷, 신발과 색을 골라 보세요. 고른 모습은 이 기기에 저장되고 멀티 친구들에게도 보입니다.","Pick hair, clothes, shoes and colors. Your look is saved on this device and shown to friends in multiplayer."),dialog);
   // 추천 조합
   const chips=el("div",null,dialog);chips.className="aw-chips";
   for(const pr of presets.values()){const shutP=PARTS.some(s=>locked(parts.get(pr[s])));const b=el("button",(shutP?"🔒 ":"")+L(...pr.label),chips);b.type="button";b.className="aw-chip";b.disabled=shutP;if(shutP)b.title=L(`레벨 ${Math.max(...PARTS.map(s=>needOf(parts.get(pr[s]))))}에 열려요`,`Unlocks at level ${Math.max(...PARTS.map(s=>needOf(parts.get(pr[s]))))}`);b.setAttribute("aria-pressed",String(draft.preset===pr.id&&PARTS.every(s=>draft[s]===pr[s])));
    b.onclick=()=>{draft=normalize({...pr,preset:pr.id,colors:{}});preview();};}
   // 체형
   const brow=el("div",null,dialog);brow.className="aw-row";el("b",L("성별","Gender"),brow);const bchips=el("div",null,brow);bchips.className="aw-chips";bchips.style.margin="0";
   for(const [id,b] of bodies){const x=el("button",L(...(b.label||[id,id])),bchips);x.type="button";x.className="aw-chip";x.setAttribute("aria-pressed",String(draft.body===id));
    x.onclick=()=>{if(draft.body===id)return;draft=normalize({body:id,colors:draft.colors});preview();};}
   // 부품 넷
   for(const slot of PARTS){
    const row=el("div",null,dialog);row.className="aw-row";el("b",L(...names[slot]),row);
    const all=listFor(draft.body,slot),list=all.filter(p=>!locked(p)||p.id===draft[slot]),i=Math.max(0,list.findIndex(p=>p.id===draft[slot]));
    const step=d=>{draft={...draft,preset:null,[slot]:list[(i+d+list.length)%list.length].id};preview();};
    const prev=el("button","◀",row);prev.type="button";prev.className="aw-step";prev.setAttribute("aria-label",L(names[slot][0]+" 이전",`Previous ${names[slot][1].toLowerCase()}`));prev.onclick=()=>step(-1);
    const nm=el("span",`${L(...(list[i]?.label||["",""]))} ${i+1}/${list.length}`,row);nm.className="aw-name";
    const next=el("button","▶",row);next.type="button";next.className="aw-step";next.setAttribute("aria-label",L(names[slot][0]+" 다음",`Next ${names[slot][1].toLowerCase()}`));next.onclick=()=>step(1);
   }
   // 아직 잠긴 옷 안내
   const shut=[...new Set(order.map(id=>parts.get(id)).filter(p=>p.body===draft.body&&locked(p)).map(p=>p.outfit))];
   if(shut.length){const need=Math.min(...shut.map(o=>unlocks[o]));el("p",L(`🔒 특별한 옷 ${shut.length}벌은 레벨을 올리면 열려요(다음: 레벨 ${need}).`,`🔒 ${shut.length} special outfits unlock as you level up (next: level ${need}).`),dialog).style.margin="4px 0 8px";}
   // 색
   for(const k of COLORS){
    const row=el("div",null,dialog);row.className="aw-row";el("b",L(...(k==="top"?names.topc:names[k])),row);
    const sw=el("div",null,row);sw.className="aw-sw";
    const orig=el("button","",sw);orig.type="button";orig.title=L("원래 색","Original color");orig.setAttribute("aria-label",orig.title);orig.style.background="conic-gradient(#e33,#ec3,#3c6,#38e,#a3e,#e33)";orig.setAttribute("aria-pressed",String(!draft.colors[k]));
    orig.onclick=()=>{const c={...draft.colors};delete c[k];draft={...draft,colors:c};preview();};
    for(const hex of SWATCH[k]){const b=el("button","",sw);b.type="button";b.style.background=hex;b.setAttribute("aria-label",hex);b.setAttribute("aria-pressed",String(draft.colors[k]===hex));
     b.onclick=()=>{draft={...draft,colors:{...draft.colors,[k]:hex}};preview();};}
    const pick=el("input",null,sw);pick.type="color";pick.value=draft.colors[k]||"#888888";pick.setAttribute("aria-label",L("직접 고르기","Custom color"));
    pick.onchange=()=>{draft={...draft,colors:{...draft.colors,[k]:pick.value.toLowerCase()}};preview();};
   }
   const msg=el("p",status==="loading"?L("캐릭터 불러오는 중…","Loading character…"):status==="failed"?L("불러오지 못했습니다. 다른 부품을 골라 보세요.","Could not load. Try another part."):"",dialog);msg.setAttribute("role","status");msg.style.minHeight="1.2em";msg.style.margin="6px 0 0";
   pending?.then(()=>{if(dialog.open&&msg.isConnected)msg.textContent=status==="failed"?L("불러오지 못했습니다. 다른 부품을 골라 보세요.","Could not load. Try another part."):"";});
   const bar=el("div",null,dialog);bar.className="aw-bar";
   const btn=(text,fn,cls)=>{const b=el("button",text,bar);b.type="button";if(cls)b.className=cls;b.onclick=fn;return b;};
   btn(L("무작위","Random"),()=>{const bl=[...bodies.keys()],body=bl[Math.floor(Math.random()*bl.length)],raw={body,colors:{}};for(const s of PARTS){const l=listFor(body,s).filter(p=>!locked(p));raw[s]=l[Math.floor(Math.random()*l.length)]?.id;}draft=normalize(raw);for(const k of COLORS)if(Math.random()<.6)draft.colors[k]=SWATCH[k][Math.floor(Math.random()*SWATCH[k].length)];draft.preset=null;preview();});
   btn(L("취소","Cancel"),()=>dialog.close("cancel"));
   const ok=btn(L("이 모습으로","Use this look"),async()=>{ok.disabled=true;const done=await apply(draft);ok.disabled=false;
    if(done){persist();wavePending=1.6;dialog.close("ok");}else msg.textContent=L("불러오지 못했습니다. 다른 부품을 골라 보세요.","Could not load. Try another part.");},"aw-ok");
  }
  function open(first){
   if(dialog.open||!parts.size||classic)return;
   if(document.querySelector("dialog[open]"))return;
   P.clearInput?.();K.dock?.close?.();K.closeCard?.();
   before=profile?structuredClone(profile):null;draft=normalize(profile||{});
   // 캐릭터 얼굴이 보이게 카메라를 앞으로 돌린다(닫으면 원래대로)
   camBefore={yaw:P.cam.yaw,dist:P.cam.dist};P.cam.yaw=P.yaw;P.cam.dist=Math.max(4.2,Math.min(6,P.cam.dist));
   dialog.returnValue="";render();
   if(first)dialog.querySelector("h2").textContent=L("어서 오세요! 먼저 내 캐릭터를 만들어요","Welcome! First, make your character");
   dialog.showModal();
  }
  if(K.dock?.section)K.dock.section("me",L("캐릭터","Character"),(grid,mk)=>grid.append(mk("dk-avatar","👕",L("꾸미기","Wardrobe"),()=>open())));
  else {const b=document.createElement("button");b.id="dk-avatar";b.type="button";b.textContent=L("꾸미기","Wardrobe");b.onclick=()=>open();document.getElementById("menu")?.append(b);}

  // 처음 온 사람: 화면이 뜨고 안내 카드를 닫으면 꾸미기 창을 먼저 연다(자동 검사 브라우저는 ?avatarintro=1일 때만)
  let firstRun=false,waited=0;
  try{firstRun=!localStorage.getItem(INTRO)&&!localStorage.getItem(KEY)&&(!navigator.webdriver||qs.get("avatarintro")==="1");}catch(_){}
  function firstRunTick(dt){
   if(status!=="ready"||document.getElementById("loading")||document.getElementById("hud")?.hidden)return;
   if(!document.getElementById("card")?.hidden||document.querySelector("dialog[open]"))return;
   if((waited+=dt)<.8)return;
   firstRun=false;try{localStorage.setItem(INTRO,"1");}catch(_){}open(true);
  }

  if(classic)return;
  const school=window.SCHOOL?.avatar;
  pending=fetch(url("manifest.json")).then(r=>{if(!r.ok)throw Error("manifest "+r.status);return r.json();}).then(m=>{
   clipNames={...clipNames,...m.clips};everyday=m.everyday||null;unlocks={...(m.unlocks||{}),...(school?.unlocks||{})};
   register(m);if(school)register(school);
   if(!parts.size||!bodies.size)throw Error("no character parts");
   let saved=null;try{saved=JSON.parse(localStorage.getItem(KEY));}catch(_){}
   return wear(normalize(saved));
  }).catch(e=>{status="failed";error=String(e.message||e);console.warn("Avatar fallback:",error);return false;});
 });
})();
