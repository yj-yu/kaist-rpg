/* Fan-game departmental mascot collection. Original procedural models; no shop photographs or logos. */
(function(){
"use strict";
const K=window.KRPG,L=(a,b)=>I18N.L(a,b);
const DATA=[
 ["shop","E9","브랜드샵","Brand shop","KAIST","좋아하는 장소를 찾아 새로운 이야기를 만들어 봐!","Find a favorite place and make a new story!",0x1788ca],
 ["ise","E2-2","산업및시스템공학","Industrial & Systems Engineering","ISE","작은 개선이 큰 차이를 만들어.","Small improvements make a big difference.",0x385898],
 ["civil","W1-2","건설및환경공학","Civil & Environmental Engineering","CEE","모두가 걷기 좋은 길을 만들자.","Let’s build paths everyone can enjoy.",0x457c46],
 ["math","E6-1","수리과학","Mathematics","MATH","모든 문제에는 멋진 증명의 가능성이 있어.","Every problem is a chance for an elegant proof.",0x5447ac],
 ["physics","E6-2","물리학","Physics","PHYS","중력은 넙죽이도 피해 갈 수 없어.","Even I cannot escape gravity.",0x264b89],
 ["bio","E6-3","생명과학","Biology","BIO","작은 세포에도 커다란 세계가 있어.","Even a tiny cell holds a whole world.",0x268354],
 ["chem","E6-4","화학","Chemistry","CHEM","오늘의 실험은 호기심부터 시작해.","Today's experiment begins with curiosity.",0x8c4790],
 ["cbe","W1-3","생명화학공학","Chemical Engineering","CBE","좋은 공정은 작은 실험에서 시작하지.","Great processes start with small experiments.",0x227a65],
 ["materials","W1-1","신소재공학","Materials Science","MSE","새로운 소재로 내일을 만들자.","Let's build tomorrow with new materials.",0x596575],
 ["design","N25","산업디자인","Industrial Design","ID","사람들이 좋아하는 물건을 상상해 봐.","Imagine something people will love.",0xe17139],
 ["mech","N7-3","기계공학","Mechanical Engineering","ME","거위 로봇도 설계할 수 있겠지?","Could we design a robot goose?",0x266596],
 ["aero","N7-2","항공우주공학","Aerospace","AE","다음 연구 목표는 별까지!","Next research goal: the stars!",0x4051a7]
];
K.onBuilt(()=>{
 const T=K.T,P=K.player,R=K.rpg;
 const actors=[],key="nupzuki-collection-v1",seen=()=>R.state.done[key]||{};
 if(!R.state.done[key]||typeof R.state.done[key]!=="object"||Array.isArray(R.state.done[key]))R.state.done[key]={};
 const companionKey="nupzuki-companion-v1";
 let companion=null,chosen=null;
 try{chosen=localStorage.getItem(companionKey);}catch(_){}
 function choose(id){
  const a=actors.find(a=>a.data[0]===id);
  if(id!==null&&(!a||!seen()[id]))return false;
  if(companion){K.scene.remove(companion);companion=null;}
  chosen=id;
  if(a&&id){companion=a.model.clone(true);companion.scale.setScalar(.85);companion.visible=false;K.scene.add(companion);}
  try{if(id)localStorage.setItem(companionKey,id);else localStorage.removeItem(companionKey);}catch(_){}
  K.emit("nupzukiCompanion",id);
  return true;
 }
 const blue=new T.MeshStandardMaterial({color:0x16a7db,roughness:.72});
 const white=new T.MeshStandardMaterial({color:0xf9fcff,roughness:.87});
 const black=new T.MeshStandardMaterial({color:0x11263a,roughness:.4});
 const sphere=new T.SphereGeometry(1,16,12);
 function part(g,mat,x,y,z,sx,sy,sz){
  const m=new T.Mesh(sphere,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);g.add(m);return m;
 }
 function makeMascot(label,color){
  const g=new T.Group();
  part(g,blue,0,.95,0,.57,.28,.27);
  for(const x of [-.23,.23]){
   part(g,white,x,.99,.228,.115,.115,.042);
   part(g,black,x,.99,.261,.081,.081,.025);
  }
  part(g,white,0,.43,0,.27,.28,.19);
  for(const sign of [-1,1]){
   part(g,white,sign*.25,.49,0,.14,.10,.13);
   part(g,blue,sign*.36,.47,0,.10,.09,.10);
   part(g,blue,sign*.115,.14,0,.105,.15,.12);
  }
  const c=document.createElement("canvas");c.width=128;c.height=64;
  const ctx=c.getContext("2d");ctx.fillStyle="#f9fcff";ctx.fillRect(0,0,128,64);
  ctx.fillStyle="#"+color.toString(16).padStart(6,"0");ctx.font="bold 30px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(label,64,32);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const shirt=new T.Mesh(new T.PlaneGeometry(.36,.18),new T.MeshBasicMaterial({map:tex}));shirt.position.set(0,.44,.194);g.add(shirt);
  return g;
 }
 function anchor(B){
  for(let r=2;r<=90;r+=2){
   for(let i=0;i<32;i++){
    const a=i*Math.PI/16,x=B.c[0]+Math.cos(a)*r,z=B.c[1]+Math.sin(a)*r;
    if(K.distToBuilding(B,x,z)>6||K.buildingAt(x,z,true)||K.waterAt(x,z)!=null||K.roadAt(x,z)||P.blocked(x,z))continue;
    const y=K.walkHeightAt(x,z);if(!Number.isFinite(y))continue;return [x,y,z];
   }
  }
  return null;
 }
 for(const data of DATA){
  const B=K.buildings.find(b=>b.b.d===data[1]);if(!B)continue;
  const pos=anchor(B);if(!pos)continue;
  const model=makeMascot(data[4],data[7]);model.position.set(...pos);
  if(data[0]==="shop")model.scale.setScalar(1.6);
  model.visible=false;K.scene.add(model);actors.push({data,model});
 }
 if(chosen&&!choose(chosen))choose(null);
 const menu=document.getElementById("menu"),btn=document.createElement("button");btn.id="b-nupzuki";btn.type="button";btn.textContent="🟦";btn.title=L("넙죽이 도감","Neopjuki collection");btn.setAttribute("aria-label",btn.title);menu.appendChild(btn);
 const panel=document.createElement("dialog");panel.id="nupzuki-book";panel.style.cssText="width:min(420px,88vw);max-height:80dvh;overflow:auto;border:1px solid #92cee8;border-radius:14px;background:#f4fbff;color:#183a55;padding:18px;font:14px/1.5 system-ui";
 document.body.appendChild(panel);
 const title=document.createElement("h2"),details=document.createElement("div"),close=document.createElement("button");
 close.type="button";close.textContent=L("닫기","Close");close.onclick=()=>panel.close();panel.append(title,details,close);
 function open(){
  if(panel.open||document.querySelector("dialog[open]"))return;
  K.player?.clearInput?.();K.closeCard?.();details.replaceChildren();
  title.textContent=L("넙죽이 도감","Nupzuki collection")+" "+actors.filter(a=>seen()[a.data[0]]).length+"/"+actors.length;
  for(const {data} of actors){
   const p=document.createElement("p");p.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:8px";
   const name=document.createElement("span");name.textContent=(seen()[data[0]]?"✓ ":"○ ")+L(data[2],data[3])+" ("+data[1]+")";p.append(name);
   if(seen()[data[0]]){const b=document.createElement("button");b.type="button";b.textContent=chosen===data[0]?L("돌려보내기","Dismiss"):L("동행","Invite");b.onclick=()=>{choose(chosen===data[0]?null:data[0]);panel.close();open();};p.append(b);}
   details.appendChild(p);
  }
  const note=document.createElement("p");note.textContent=L("학과별 의상과 대사는 비공식 게임용 창작입니다.","Department outfits and dialogue are unofficial fan-game creations.");details.appendChild(note);
  panel.showModal();
 }
 btn.onclick=open;
 const hint=document.createElement("button");hint.id="gk-nupzuki-hint";hint.type="button";hint.hidden=true;hint.style.cssText="position:absolute;left:50%;bottom:22%;transform:translateX(-50%);pointer-events:auto;background:#d9f4ff;color:#123b5b;border:1px solid #5eb6d8;border-radius:10px;padding:9px 14px;z-index:8";
 document.getElementById("hud").appendChild(hint);
 let nearest=null;
 function eligible(){return !K.vehicles?.active&&!K.vehicles?.transition&&!K.combat?.down&&!K.combat?.recovering&&!K.waterbirds?.possessed&&!document.querySelector("dialog[open]")&&document.getElementById("card").hidden;}
 function meet(){
  if(!nearest||!eligible()||nearest.model.position.distanceTo(P.pos)>5)return;
  const d=nearest.data,s=seen();
  if(!s[d[0]]){s[d[0]]=1;R.addXP(15,L("넙죽이 친구 발견","Met a Nupzuki friend"));}
  K.toast?.(L(d[2],d[3])+": "+L(d[5],d[6]),true);
 }
 hint.onclick=meet;
 addEventListener("keydown",e=>{if(e.code==="KeyJ"&&!e.repeat&&!e.target.matches?.("input,textarea,select,[contenteditable=true]")&&!document.querySelector("dialog[open]"))open();});
 function safe(x,z){return !P.blocked(x,z)&&K.waterAt(x,z)==null&&Number.isFinite(K.walkHeightAt(x,z));}
 function updateCompanion(dt){
  if(!companion)return;
  if(K.vehicles?.active||K.vehicles?.transition||K.combat?.down||K.combat?.recovering||K.waterbirds?.possessed){companion.visible=false;return;}
  const p=companion.position;let target=null;
  for(const angle of [0,.7,-.7,1.4,-1.4,2.1,-2.1,Math.PI]){
   const a=P.yaw+angle,x=P.pos.x-Math.sin(a)*2.2,z=P.pos.z-Math.cos(a)*2.2;
   if(safe(x,z)){target=[x,z];break;}
  }
  if(!target){companion.visible=false;return;}
  const [x,z]=target,d=Math.hypot(x-p.x,z-p.z);
  if(!companion.visible||d>18){p.set(x,K.walkHeightAt(x,z),z);companion.visible=true;return;}
  if(d>.16){const step=Math.min(d,Math.min(dt,.1)*Math.max(3,Number(P.speed)||0)*1.25),nx=p.x+(x-p.x)*step/d,nz=p.z+(z-p.z)*step/d;
   if(safe(nx,nz)){companion.rotation.y=Math.atan2(nx-p.x,nz-p.z);p.set(nx,K.walkHeightAt(nx,nz),nz);}
   else{companion.visible=false;}
  }
 }
 let elapsed=0;
 K.onFrame(dt=>{
  updateCompanion(dt);
  elapsed+=dt;if(elapsed<.15)return;elapsed=0;
  nearest=null;let best=5;
  for(const a of actors){
   const d=a.model.position.distanceTo(P.pos);
   a.model.visible=d<85;
   if(d<20)a.model.rotation.y=Math.atan2(P.pos.x-a.model.position.x,P.pos.z-a.model.position.z);
   if(d<best){best=d;nearest=a;}
  }
  hint.hidden=!nearest||!eligible();
  if(!hint.hidden)hint.textContent=L("넙죽이에게 인사","Greet Nupzuki")+" ("+L(nearest.data[2],nearest.data[3])+")";
 });
 K.nupzuki={actors,open,meet,choose,get companion(){return companion;},status:()=>({total:actors.length,collected:actors.filter(a=>seen()[a.data[0]]).length,companion:chosen})};
});
})();
