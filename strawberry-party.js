/* 딸기파티: 실제 캠퍼스 전통에서 영감을 받은 창작 배달 퀘스트. */
(function(){
"use strict";
const K=window.KRPG,L=(ko,en)=>I18N.L(ko,en);
K.onBuilt(()=>{
 const R=K.rpg,P=K.player,T=K.T;
 const sites=[
 {d:"N11",ko:"카이마루에서 딸기 상자 받기",en:"Collect berries at the cafeteria"},
 {d:"E13",ko:"연구실 간식 배달",en:"Deliver snacks to the research center"},
 {d:"N3",ko:"친구들에게 딸기 나누기",en:"Share berries with friends"},
 {c:[80,85],ko:"중앙도서관 앞 딸기파티",en:"Library lawn strawberry picnic"}
 ];
 const stops=sites.map(s=>({...s,B:s.d?K.buildings.find(b=>b.b.d===s.d):null}));
 if(stops.some(s=>s.d&&!s.B))return;
 const key="strawberry-party-v1",saveKey="kaist.strawberry.v1",done=()=>!!R.state.done[key];
 let step=0;
 try{const n=JSON.parse(localStorage.getItem(saveKey));if(Number.isInteger(n)&&n>=0&&n<4)step=n;}catch(e){}
 const btn=document.createElement("button");btn.type="button";btn.textContent=L("🍓 딸파","🍓 Party");document.getElementById("menu").appendChild(btn);
 const panel=document.createElement("div");panel.hidden=true;panel.style.cssText="background:#fff4f5;color:#812d46;padding:8px;border-radius:8px;font-size:13px;max-width:220px;pointer-events:auto";
 document.getElementById("overview").appendChild(panel);
 const status=document.createElement("div"),action=document.createElement("button");action.type="button";panel.append(status,action);
 let active=false,marker=null,elapsed=0;
 function distance(s){return s.B?K.distToBuilding(s.B,P.pos.x,P.pos.z):Math.hypot(P.pos.x-s.c[0],P.pos.z-s.c[1]);}
 function blocked(){return !!(K.vehicles?.active||K.vehicles?.transition||K.combat?.down||K.combat?.recovering||K.waterbirds?.possessed);}
 function render(){
  panel.hidden=!active;
  if(done()){status.textContent=L("딸기파티 완료! 봄을 배달하는 사람","Party complete! Spring Courier");action.hidden=true;return;}
  const s=stops[step],d=Math.ceil(distance(s));
  const line=(step+1)+"/4 "+L(s.ko,s.en)+" ("+d+"m)";
  if(status.textContent!==line)status.textContent=line;
  action.textContent=step===0?L("딸기 받기","Collect berries"):step===3?L("피크닉 열기","Start picnic"):L("딸기 전달","Deliver berries");
  action.hidden=false;action.disabled=d>12||blocked();
 }
 function placeMarker(){
  if(marker){K.scene.remove(marker);marker.geometry.dispose();marker.material.dispose();marker=null;}
  if(done()||!active)return;
  const s=stops[step],c=s.B?s.B.c:s.c;
  marker=new T.Mesh(new T.ConeGeometry(.8,1.6,8),new T.MeshBasicMaterial({color:0xf34d75}));
  marker.position.set(c[0],K.hAt(c[0],c[1])+(s.B?(s.B.b.h||8)+3:2),c[1]);marker.rotation.z=Math.PI;K.scene.add(marker);
 }
 btn.addEventListener("click",()=>{active=!active;render();placeMarker();if(active&&!done())K.toast?.(L("딸기 농가를 돕는 캠퍼스 배달을 시작해요!","Start a campus delivery supporting strawberry growers!"));});
 action.addEventListener("click",()=>{
  if(!active||done()||distance(stops[step])>12||blocked())return;
  const messages=[
   ["딸기 상자 수령! 연구실로 배달해 주세요.","Strawberries collected! Deliver them to the lab."],
   ["연구실 배달 완료. 다음은 친구들!","Lab delivery complete. Next: friends!"],
   ["딸기를 나눴어요. 이제 잔디밭으로!","Berries shared. Head to the lawn!"],
   ["벚꽃 아래 딸기파티! 봄을 배달하는 사람","Strawberry picnic! Spring Courier"]
  ];
  K.toast?.(L(...messages[step]),true);
  if(step===3){
   R.state.done[key]=1;
   R.addXP(120,L("딸기파티","Strawberry Party"));
   try{localStorage.removeItem(saveKey);}catch(e){}
  }else{
   step++;
   try{localStorage.setItem(saveKey,JSON.stringify(step));}catch(e){}
  }
  render();placeMarker();
 });
 K.onFrame(dt=>{if(!active)return;elapsed+=dt;if(marker)marker.rotation.y+=dt; if(elapsed>=.2){elapsed=0;render();}});
 K.strawberryParty={status:()=>({step,active,done:done()})};
});
})();
