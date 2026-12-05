/* ETAVERSE local avatar visual adapter. Existing player/collision/vehicle/save logic stays authoritative.
   Quaternius CC0 models; original integration code, existing WORLD Three.js loader. */
(function(){
 "use strict";
 const K=window.KRPG, T=window.THREE, L=(ko,en)=>window.I18N?.L(ko,en)||ko;
 if(!K||!T?.GLTFLoader)return;
 const ROOT=new URL("./avatar-assets/",document.currentScript.src);
 const KEY="etaverse.avatar.v1";
 const slots=["top","bottom","hair","skin","shoes"];
 const presets={
  hoodie:{file:"hoodie.glb",rev:"bdae92bf",label:["후드티","Hoodie"],colors:{top:"#533f71",bottom:"#344b5e",hair:"#4b2d17",skin:"#cead87",shoes:"#533f71"}},
  casual:{file:"casual.glb",rev:"dde65b29",label:["캐주얼 A","Casual A"],colors:{top:"#968d83",bottom:"#344b5e",hair:"#4b2d17",skin:"#cead87",shoes:"#803245"}},
  "casual-f":{file:"casual-f.glb",rev:"a67f4495",label:["캐주얼 B","Casual B"],colors:{top:"#e0e0e0",bottom:"#a76136",hair:"#b18a53",skin:"#cead87",shoes:"#555555"}}
 };
 const labels={top:["상의 색상","Top color"],bottom:["하의 색상","Bottom color"],hair:["헤어 색상","Hair color"],skin:["피부 색상","Skin tone"],shoes:["신발 색상","Shoe color"]};
 function normalize(raw){
  const outfit=raw&&Object.hasOwn(presets,raw.outfit)?raw.outfit:"hoodie",colors={};
  for(const k of slots){const x=raw?.colors?.[k];if(typeof x==="string"&&/^#[0-9a-f]{6}$/i.test(x))colors[k]=x.toLowerCase();}
  return {version:1,outfit,colors};
 }
 function saved(){try{return normalize(JSON.parse(localStorage.getItem(KEY)))}catch(_){return normalize(null)}}
 function partOf(o){for(let p=o;p;p=p.parent){const m=/(?:^|_)(body|feet|head|legs)(?:$|_)/i.exec(p.name);if(m)return m[1].toLowerCase();}return "";}
 function slotFor(o,mat){
  const n=mat.name||"",part=partOf(o);
  if(/^skin(?:_|$)/i.test(n))return "skin";
  if(/^hair(?:_|$)/i.test(n))return "hair";
  if(/^(eye|eyebrows|brown)$/i.test(n)&&part==="head")return null;
  if(part==="body")return "top";if(part==="legs")return "bottom";
  if(part==="feet"&&!/^white$/i.test(n))return "shoes";
  return null;
 }
 function materials(scene){
  const entries=[];
  scene.traverse(o=>{if(!o.isMesh)return;
   const list=Array.isArray(o.material)?o.material:[o.material];
   const clones=list.map(m=>{const c=m.clone();entries.push({material:c,slot:slotFor(o,m),base:m.color?.clone(),name:m.name});return c;});
   o.material=Array.isArray(o.material)?clones:clones[0];o.castShadow=true;o.receiveShadow=false;
   if(o.isSkinnedMesh)o.frustumCulled=false;
  });return entries;
 }
 function paint(record,profile){for(const e of record.colors){if(!e.base||!e.material.color)continue;e.material.color.copy(e.base);const hex=profile.colors[e.slot];if(hex){e.material.color.set(hex);if(/^skin_darker$/i.test(e.name))e.material.color.multiplyScalar(.72);}}}
 function destroy(record){if(!record)return;record.mixer.stopAllAction();record.mixer.uncacheRoot(record.model);record.wrapper.removeFromParent();const g=new Set(),m=new Set(),s=new Set();record.model.traverse(o=>{if(o.geometry)g.add(o.geometry);if(o.material)for(const a of Array.isArray(o.material)?o.material:[o.material])m.add(a);if(o.skeleton)s.add(o.skeleton);});g.forEach(x=>x.dispose());m.forEach(x=>x.dispose());s.forEach(x=>x.dispose());}
 K.onBuilt(()=>{
  const P=K.player,loader=new T.GLTFLoader(),classic=new URLSearchParams(location.search).get("avatar")==="classic";
  let profile=saved(),record=null,parent=null,figure=null,serial=0,status=classic?"classic":"loading",error="",pending=null;
  const actionName=()=>K.combat?.down?"Death":P.jumping?"Run":K.vehicles?.transition?"Interact":K.combat?.reacting?"Interact":P.speed>.15&&!K.vehicles?.active?(P.run?"Run":"Walk"):"Idle";
  function choose(r,name){
   if(!r.actions[name])name="Idle";if(r.name===name)return;
   const old=r.actions[r.name],next=r.actions[name];next.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play();
   if(old&&old!==next)old.crossFadeTo(next,.16,false);
   r.name=name;
  }
  function detach(){if(figure)figure.visible=true;record?.wrapper.removeFromParent();parent=figure=null;}
  function attach(){const host=P.mesh;if(host===parent&&figure)return;
   detach();if(!record||!host?.userData?.figure||!host.userData.legL)return;
   parent=host;figure=host.userData.figure;host.add(record.wrapper);
   record.wrapper.scale.setScalar(1.75/(record.height*Math.max(.001,host.scale.y)));
   record.wrapper.position.set(0,-record.minY*record.wrapper.scale.y,0);
   figure.visible=false;
  }
  async function load(p){
   const id=++serial,old=record;status="loading";error="";
   try{
    const asset=presets[p.outfit],url=new URL(asset.file,ROOT);url.searchParams.set("v",asset.rev);
    const gltf=await loader.loadAsync(url.href);
    const model=gltf.scene,clips=new Map(gltf.animations.map(c=>[c.name,c]));
    let skinCount=0;model.traverse(o=>{if(o.isSkinnedMesh)skinCount++;});
    if(!skinCount||!["Idle","Walk","Run"].every(k=>clips.has(k)))throw Error("missing skin or locomotion clips");
    model.updateMatrixWorld(true);
    const box=new T.Box3().setFromObject(model,true),height=box.max.y-box.min.y;
    if(!Number.isFinite(height)||height<1||height>3)throw Error("invalid character bounds");
    const wrapper=new T.Group();wrapper.name="etaverse-avatar";wrapper.add(model);
    const mixer=new T.AnimationMixer(model),actions={};
    for(const name of ["Idle","Walk","Run","Interact","Death"]){const c=clips.get(name);if(c){const a=mixer.clipAction(c);if(name==="Death"){a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;}actions[name]=a;}}
    const next={wrapper,model,mixer,actions,colors:materials(model),height,minY:box.min.y,skinCount,name:null,outfit:p.outfit};
    if(id!==serial){destroy(next);return false;}
    paint(next,p);choose(next,"Idle");mixer.update(0);
    detach();record=next;profile=p;attach();destroy(old);status="ready";
    return true;
   }catch(e){if(id===serial){status=record?"ready":"failed";error=String(e.message||e);console.warn("Avatar fallback:",error);}return false;}
  }
  function apply(raw){
   const p=normalize(raw);
   if(classic)return Promise.resolve(false);
   if(record&&record.outfit===p.outfit&&status!=="loading"){++serial;paint(record,p);profile=p;error="";return Promise.resolve(true);}
   pending=load(p);return pending;
  }
  function persist(){try{localStorage.setItem(KEY,JSON.stringify(profile));return true;}catch(_){return false;}}
  K.avatar={get status(){return status},get error(){return error},get profile(){return structuredClone(profile)},get clip(){return record?.name||null},get model(){return record?.model||null},get mixer(){return record?.mixer||null},get skinCount(){return record?.skinCount||0},get pending(){return pending},apply:async raw=>{const ok=await apply(raw);if(ok)persist();return ok;},open:()=>open()};
  K.onFrame(dt=>{
   if(!record)return;
   if(P.mesh!==parent)attach();
   if(!parent||!parent.visible)return;
   if(figure)figure.visible=false;
   choose(record,actionName());
   const action=record.actions[record.name];
   // Preserve the game's fast traversal speed; bound authored animation cadence.
   const speed=record.name==="Run"?Math.min(1.5,Math.max(.9,Math.abs(P.speed)/9)):record.name==="Walk"?Math.min(1.5,Math.max(.85,Math.abs(P.speed)/5)):1;
   action?.setEffectiveTimeScale(P.jumping?.75:speed);
   record.mixer.update(Math.min(.1,Math.max(0,Number(dt)||0)));
  });
  const dialog=document.createElement("dialog");dialog.id="avatar-wardrobe";dialog.setAttribute("aria-labelledby","avatar-wardrobe-title");
  dialog.style.cssText="box-sizing:border-box;width:min(420px,calc(100vw - 28px));max-height:84dvh;overflow:auto;padding:20px;border:1px solid #8391a4;border-radius:14px;background:var(--panel,#f6f8fb);color:var(--ink,#243047);font:14px system-ui";
  document.body.append(dialog);
  dialog.addEventListener("close",()=>P.clearInput?.());
  function el(tag,txt,parent=dialog){const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;}
  function open(){
   if(dialog.open)return;
   if(document.querySelector("dialog[open]"))return;
   P.clearInput?.();K.dock?.close?.();dialog.replaceChildren();
   const heading=el("h2",L("캐릭터 꾸미기","Character wardrobe"));heading.id="avatar-wardrobe-title";heading.style.margin="0 0 12px";
   el("p",L("캐릭터와 색상을 선택하면 게임에 적용됩니다.","Choose an outfit and colors to apply in the game."));
   const label=el("label",L("스타일","Style"));label.style.display="block";const select=el("select","",label);select.id="avatar-outfit";select.style.cssText="display:block;width:100%;padding:10px;margin:6px 0 14px;font:inherit";
   for(const [id,p] of Object.entries(presets)){const o=el("option",L(...p.label),select);o.value=id;}select.value=profile.outfit;
   const fields={};for(const slot of slots){const row=el("label",L(...labels[slot]));row.style.cssText="display:flex;align-items:center;justify-content:space-between;margin:8px 0";const input=el("input","",row);input.type="color";input.id="avatar-"+slot;input.style.cssText="width:68px;height:42px;padding:3px";fields[slot]=input;}
   let chosen={...profile.colors};function fill(){for(const k of slots)fields[k].value=chosen[k]||presets[select.value].colors[k];}
   for(const k of slots)fields[k].addEventListener("input",()=>{chosen[k]=fields[k].value;});
   select.addEventListener("change",()=>{chosen={...profile.colors};fill();});fill();
   const msg=el("p","");msg.setAttribute("role","status");msg.style.minHeight="1.5em";
   const bar=el("div","");bar.style.cssText="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap";
   const btn=(text,fn)=>{const b=el("button",text,bar);b.type="button";b.style.cssText="min-height:44px;padding:8px 13px;border:1px solid #8793a5;border-radius:8px;background:#e1e7ef;color:#202a39;font:inherit";b.onclick=fn;return b;};
   btn(L("기본 색상","Default colors"),()=>{chosen={};fill();});
   btn(L("닫기","Close"),()=>dialog.close());
   const save=btn(L("적용","Apply"),async()=>{save.disabled=true;msg.textContent=L("캐릭터 불러오는 중…","Loading character…");const ok=await apply({outfit:select.value,colors:chosen});save.disabled=false;if(ok){const stored=persist();if(stored)dialog.close();else msg.textContent=L("적용했지만 저장할 수 없습니다.","Applied, but storage is unavailable.");}else msg.textContent=L("불러오지 못했습니다. 기존 캐릭터를 유지합니다.","Could not load. Keeping the previous character.");});
   dialog.showModal();
  }
  if(K.dock?.section)K.dock.section("me",L("캐릭터","Character"),(grid,mk)=>grid.append(mk("dk-avatar","👕",L("꾸미기","Wardrobe"),open)));
  else {const b=document.createElement("button");b.id="dk-avatar";b.type="button";b.textContent=L("꾸미기","Wardrobe");b.onclick=open;document.getElementById("menu")?.append(b);}
  if(!classic)pending=load(profile);
 });
})();
