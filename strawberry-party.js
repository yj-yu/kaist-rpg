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
 const contestKey="strawberry-contest-v1";
 const lawn=stops[3];
 const contest=document.createElement("button");
 contest.type="button";contest.textContent=L("딸기왕 도전","Berry champion");
 panel.appendChild(contest);
 const meter=document.createElement("progress");meter.max=1;meter.value=0;meter.hidden=true;meter.style.width="100%";panel.appendChild(meter);
 const score=document.createElement("div");score.setAttribute("aria-live","polite");panel.appendChild(score);
 let round=null;
 function finishContest(win){
  round=null;meter.hidden=true;
  if(win && !R.state.done[contestKey]){
   R.state.done[contestKey]=1;R.addXP(60,L("딸기왕","Berry champion"));
  }
  score.textContent=win?L("딸기왕 달성!","Berry champion!"):L("다시 도전해 보세요.","Try again!");
  contest.textContent=L("다시 도전","Try again");
 }
 contest.addEventListener("click",()=>{
  if(!active||!done()||blocked()||distance(lawn)>12)return;
  if(!round){round={time:0,hits:0,beat:0};meter.hidden=false;score.textContent=L("막대가 70~95%일 때 누르세요. 5번 성공!","Tap at 70–95% on the meter. Land five hits!");contest.textContent=L("딸기 먹기!","Taste berry!");return;}
  if(round.beat>=.70&&round.beat<=.95){
   round.hits++;round.beat=0;
   if(round.hits>=5){finishContest(true);return;}
  }else{round.beat=0;}
  score.textContent=L("성공 ","Hits ")+round.hits+"/5";
 });
 // Lightweight instanced picnic props. Place only on walkable dry ground near the lawn.
 const props=new T.Group();props.visible=false;K.scene.add(props);
 const spots=[];
 for(const [dx,dz] of [[-5,-4],[4,-4],[-4,4],[4,5],[0,0]]){
  const x=lawn.c[0]+dx,z=lawn.c[1]+dz;
  if(K.buildingAt(x,z,true)||K.waterAt(x,z)!=null)continue;
  spots.push([x,K.walkHeightAt(x,z),z]);
 }
 function batch(geometry,color,positions){
  if(!positions.length){geometry.dispose();return;}
  const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color}),positions.length);
  const obj=new T.Object3D();
  positions.forEach((p,i)=>{obj.position.set(...p);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);});
  mesh.instanceMatrix.needsUpdate=true;props.add(mesh);
 }
 batch(new T.BoxGeometry(2,.035,1.6),0xd96885,spots.map(([x,y,z])=>[x,y+.03,z]));
 batch(new T.BoxGeometry(.56,.16,.4),0xc99864,spots.map(([x,y,z])=>[x,y+.14,z]));
 batch(new T.SphereGeometry(.085,8,6),0xda2346,spots.flatMap(([x,y,z])=>[-.17,0,.17].flatMap(dx=>[-.10,.10].map(dz=>[x+dx,y+.26,z+dz]))));
 function distance(s){return s.B?K.distToBuilding(s.B,P.pos.x,P.pos.z):Math.hypot(P.pos.x-s.c[0],P.pos.z-s.c[1]);}
 function blocked(){return !!(K.vehicles?.active||K.vehicles?.transition||K.combat?.down||K.combat?.recovering||K.waterbirds?.possessed);}
 function render(){
  panel.hidden=!active;
  contest.hidden=!done();
  contest.disabled=blocked()||distance(lawn)>12;
  if(!active&&round)finishContest(false);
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
 K.onFrame(dt=>{
  props.visible=distance(lawn)<95;
  if(round){
   if(!active||blocked()||distance(lawn)>12){finishContest(false);}
   else{round.time+=dt;round.beat=(round.beat+dt/1.4)%1;meter.value=round.beat;if(round.time>=15)finishContest(false);}
  }
  if(!active)return;elapsed+=dt;if(marker)marker.rotation.y+=dt;
  if(elapsed>=.2){elapsed=0;render();}
 });
 K.strawberryParty={status:()=>({step,active,done:done()})};
});
})();
