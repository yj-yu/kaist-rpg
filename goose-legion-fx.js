/* QUACKIST visual effects. Fictional golden legion crest and feather-like particles.
   Reuses the current bird and terrain; no changes to campus geometry or camera. */
(function(){
"use strict";
const K=window.KRPG;
K.onBuilt(()=>{
 const T=K.T, reduced=matchMedia("(prefers-reduced-motion: reduce)");
 const low=K.tier==="low",count=low?12:32;
 const group=new T.Group();group.name="goose-legion-fx";group.visible=false;K.scene.add(group);
 const ringMaterial=new T.MeshBasicMaterial({color:0xffd68a,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
 const ring=new T.Mesh(new T.RingGeometry(.84,1,low?24:48),ringMaterial);
 ring.rotation.x=-Math.PI/2;group.add(ring);
 const featherMaterial=new T.MeshBasicMaterial({color:0xfff0c5,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
 const feather=new T.InstancedMesh(new T.PlaneGeometry(.09,.22),featherMaterial,count);
 feather.frustumCulled=false;group.add(feather);
 const obj=new T.Object3D();
 const seeds=Array.from({length:count},(_,i)=>({
  a:i*2.399963229728653,r:1.2+(i%7)*.25,h:.35+(i%5)*.18,v:.5+(i%4)*.14
 }));
 const vignette=document.createElement("div");vignette.id="goose-legion-vignette";
 vignette.hidden=true;
 vignette.setAttribute("aria-hidden","true");
 vignette.style.cssText="position:fixed;inset:0;z-index:18;pointer-events:none;background:radial-gradient(ellipse at center,transparent 34%,rgba(15,9,22,.52) 100%);opacity:0";
 document.body.appendChild(vignette);
 let effect=null;
 function stop(){effect=null;group.visible=false;vignette.hidden=true;vignette.style.opacity="0";}
 K.on("gooseLegion",()=>{
  const bird=K.waterbirds?.possessed;
  if(reduced.matches||!bird||!K.gooseCinema?.active)return;
  effect={bird,t:0};ring.visible=false;feather.visible=false;group.visible=true;vignette.hidden=false;
 });
 K.onFrame(dt=>{
  if(!effect)return;
  if(reduced.matches||!K.gooseCinema?.active||K.waterbirds?.possessed!==effect.bird||K.combat.down||document.hidden){stop();return;}
  effect.t+=dt;
  const t=effect.t,p=effect.bird.position;
  const ground=p.y; // possessed bird already resolves water versus bridge height
  group.position.set(p.x,ground+.055,p.z);
  const reveal=Math.max(0,Math.min(1,(t-3.35)/.35));
  const fade=Math.max(0,Math.min(1,(5.5-t)/.65));
  const opacity=reveal*fade;
  vignette.style.opacity=String(Math.min(1,.35+t*.16)*fade);
  ring.visible=opacity>0;
  feather.visible=opacity>0;
  ring.scale.setScalar(1.5+Math.max(0,t-3.5)*2.4);
  ringMaterial.opacity=.55*opacity;
  featherMaterial.opacity=.9*opacity;
  if(!feather.visible)return;
  for(let i=0;i<count;i++){
   const s=seeds[i],age=Math.max(0,t-3.3);
   const a=s.a+age*s.v,r=s.r+age*.55;
   obj.position.set(Math.cos(a)*r,s.h+age*.8,Math.sin(a)*r);
   obj.rotation.set(.45+Math.sin(age*2+s.a),-a,age*1.4+s.a);
   obj.scale.setScalar(.7+(i%3)*.23);obj.updateMatrix();feather.setMatrixAt(i,obj.matrix);
  }
  feather.instanceMatrix.needsUpdate=true;
 });
});
})();
