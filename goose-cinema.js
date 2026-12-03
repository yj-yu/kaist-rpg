/* QUACKIST: a short, skippable in-world camera sequence on first flock assembly. */
(function(){
"use strict";
const K=window.KRPG,L=(a,b)=>I18N.L(a,b);
K.onBuilt(()=>{
 const T=K.T,P=K.player,cam=K.camera;
 const overlay=document.createElement("div");
 overlay.hidden=true;
 overlay.style.cssText="position:fixed;inset:0;z-index:19;pointer-events:auto;color:white;font-family:system-ui,sans-serif";
 const top=document.createElement("div"),bottom=document.createElement("div");
 top.style.cssText="position:absolute;inset:0 0 auto;height:12%;background:linear-gradient(#000,#000d)";
 bottom.style.cssText="position:absolute;inset:auto 0 0;height:25%;background:linear-gradient(transparent,#000 72%);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:3vh;box-sizing:border-box;text-align:center";
 const chapter=document.createElement("small");chapter.style.cssText="color:#eac778;letter-spacing:.25em;font-size:12px";
 const line=document.createElement("strong");line.style.cssText="font-size:clamp(22px,5vw,48px);text-shadow:0 2px 8px #000;margin:8px 12px";
 const skip=document.createElement("button");skip.type="button";skip.textContent=L("건너뛰기","Skip");skip.style.cssText="pointer-events:auto;background:#222;color:#fff;border:1px solid #aaa;border-radius:6px;padding:6px 14px";
 bottom.append(chapter,line,skip);overlay.append(top,bottom);document.body.appendChild(overlay);
 let shot=null,played=false;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const target=new T.Vector3(),desired=new T.Vector3();
 function finish(){
  if(!shot)return;
  if(document.activeElement===skip)skip.blur();
  shot=null;overlay.hidden=true;document.body.classList.remove("gk-goose-cinema");K.gooseCinema.active=false;P.clearInput?.();
 }
 function start(){
  if(played||shot||!K.waterbirds?.possessed)return;
  played=true;
  P.clearInput?.();shot={t:0,bird:K.waterbirds.possessed};
  K.gooseCinema.active=true;overlay.hidden=false;document.body.classList.add("gk-goose-cinema");skip.focus({preventScroll:true});
  chapter.textContent="QUACKIST";
  line.textContent=L("석림지, 평화롭던 어느 날...","At the pond, on a peaceful day...");
 }
 skip.addEventListener("click",finish);
 addEventListener("keydown",e=>{
  if(!shot)return;
  if(e.code==="Escape"){e.preventDefault();e.stopImmediatePropagation();finish();return;}
  if(e.code==="Tab"){e.preventDefault();e.stopImmediatePropagation();skip.focus({preventScroll:true});return;}
  if(e.target===skip&&(e.code==="Enter"||e.code==="Space")){e.stopImmediatePropagation();return;}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  e.preventDefault();e.stopImmediatePropagation();
 },true);
 overlay.addEventListener("pointerdown",e=>{if(shot)e.stopPropagation();});
 K.gooseCinema={active:false,start,finish};
 K.on("gooseLegion",start);
 K.onFrame(dt=>{
  if(!shot)return;
  if(K.waterbirds?.possessed!==shot.bird||K.combat.down||document.hidden||document.querySelector("dialog[open]")){finish();return;}
  shot.t+=dt;
  if(shot.t>=5.5){finish();return;}
  const p=shot.bird.position,yaw=P.yaw;
  const t=shot.t,phase=t<1.8?0:t<3.5?1:2;
  const captions=[L("석림지, 평화롭던 어느 날...","At the pond, on a peaceful day..."),L("한 마리의 거위가 고개를 들었다.","One goose raised its head."),L("나는 군단이다!","I AM THE LEGION!")];
  if(line.textContent!==captions[phase])line.textContent=captions[phase];
  if(reduced.matches)return;
  const angle=yaw+(.95-t*.30),dist=phase===0?7:phase===1?3.4:9;
  target.set(p.x,p.y+.65,p.z);
  desired.set(p.x+Math.sin(angle)*dist,p.y+(phase===0?3.2:phase===1?1.1:3.8),p.z+Math.cos(angle)*dist);
  desired.y=Math.max(desired.y,K.walkHeightAt(desired.x,desired.z)+.6);
  if(K.buildingAt(desired.x,desired.z,true))return;
  cam.position.copy(desired);cam.lookAt(target);
 });
});
})();
