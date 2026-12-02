/* 딸기파티: PR #12의 4단계 배달과 타이밍 게임을 관악 퀘스트 메뉴에 이식.
   실제 축제에서 영감을 받은 창작. 기존 저장 키와 보상 ID 유지, 별도 상시 HUD 없음. */
(function(){
"use strict";
const K=window.KRPG,L=(ko,en)=>I18N.L(ko,en);
K.onBuilt(()=>{
 const R=K.rpg,P=K.player,saveKey="kaist.strawberry.v1",key="strawberry-party-v1",contestKey="strawberry-contest-v1";
 const sites=[
 {d:"N11",ko:"학생식당에서 딸기 상자 받기",en:"Collect berries at the cafeteria"},
 {d:"E13",ko:"연구실 간식 배달",en:"Deliver snacks to the research center"},
 {d:"N3",ko:"친구들에게 딸기 나누기",en:"Share berries with friends"},
 {ko:"중앙도서관 앞 딸기파티",en:"Library lawn strawberry picnic"}
 ];
 const stops=sites.map(s=>({...s,B:s.d?K.buildings.find(b=>b.b.in&&b.b.d===s.d):null}));
 if(stops.some(s=>s.d&&!s.B))return;
 // Use the existing lore's lawn coordinates, with a dry, walkable fallback.
 const lawn=stops[3];lawn.c=[[80,85],[88,96],[90,110],[76,112],[82,125]].find(([x,z])=>!K.buildingAt(x,z,true)&&K.waterAt(x,z)==null&&!P.blocked(x,z)&&Number.isFinite(K.walkHeightAt(x,z)));
 if(!lawn.c)return;
 let step=0,active=false;
 try{const n=JSON.parse(localStorage.getItem(saveKey));if(Number.isInteger(n)&&n>=0&&n<4){step=n;active=true;}}catch(_){}
 const done=()=>!!R.state.done[key],champion=()=>!!R.state.done[contestKey];
 const blocked=()=>!!(K.vehicles?.active||K.vehicles?.transition||K.combat?.down||K.combat?.recovering||K.waterbirds?.possessed);
 const distance=s=>s.B?K.distToBuilding(s.B,P.pos.x,P.pos.z):Math.hypot(P.pos.x-s.c[0],P.pos.z-s.c[1]);
 const emit=()=>K.emit("strawberry",status());
 const persist=()=>{try{localStorage.setItem(saveKey,JSON.stringify(step));}catch(_){}};
 function status(){
  const s=done()?lawn:stops[step],c=s.B?s.B.c:s.c;
  return {active:active&&!done(),done:done(),champion:champion(),step:done()?4:step,title:L(s.ko,s.en),building:s.B,point:c,near:distance(s)<=12&&!blocked(),xp:120};
 }
 function start(){if(active||done()||blocked())return false;active=true;persist();emit();return true;}
 function advance(){
  if(!active||done()||blocked()||distance(stops[step])>12)return false;
  const messages=[
   ["딸기 상자 수령! 연구실로 배달해 주세요.","Strawberries collected! Deliver them to the lab."],
   ["연구실 배달 완료. 다음은 친구들!","Lab delivery complete. Next: friends!"],
   ["딸기를 나눴어요. 이제 잔디밭으로!","Berries shared. Head to the lawn!"],
   ["딸기파티 완료! 봄을 배달하는 사람","Strawberry picnic! Spring Courier"]
  ];
  const message=L(...messages[step]);
  if(step===3){R.state.done[key]=1;active=false;R.addXP(120,L("딸기파티","Strawberry Party"));try{localStorage.removeItem(saveKey);}catch(_){}}
  else{step++;persist();}
  K.toast?.(message,true);emit();return true;
 }
 K.on("visit",({B})=>{if(active&&!done()&&stops[step].B&&R.key(stops[step].B)===R.key(B))advance();});
 // Picnic timing game, deliberately separate from the world HUD.
 const panel=document.createElement("dialog");panel.id="strawberry-contest";panel.className="gm-berry";
 panel.setAttribute("aria-label",L("딸기왕 도전","Berry champion challenge"));
 const heading=document.createElement("h2"),note=document.createElement("p"),meter=document.createElement("progress"),score=document.createElement("p"),hit=document.createElement("button"),close=document.createElement("button");
 heading.textContent=L("🍓 딸기왕 도전","🍓 Berry champion challenge");note.textContent=L("15초 안에 막대가 70~95%일 때 5번 눌러 보세요.","Tap at 70–95% on the meter five times within 15 seconds.");
 meter.max=1;meter.value=0;score.setAttribute("aria-live","polite");hit.type=close.type="button";close.textContent=L("닫기","Close");
 panel.append(heading,note,meter,score,hit,close);document.body.append(panel);
 let round=null;
 function finish(win){
  round=null;meter.value=0;hit.textContent=L("다시 도전","Try again");
  if(win&&!champion()){R.state.done[contestKey]=1;R.addXP(60,L("딸기왕","Berry champion"));emit();}
  score.textContent=win?L("딸기왕 달성!","Berry champion!"):L("다시 도전해 보세요.","Try again!");
 }
 function begin(){if(blocked()||!done()||distance(lawn)>12)return false;round={time:0,hits:0,beat:0};meter.value=0;score.textContent="0/5";hit.textContent=L("딸기 먹기!","Taste berry!");return true;}
 function openContest(){
  if(panel.open||document.querySelector("dialog[open]")||blocked()||!done()||distance(lawn)>12)return false;
  K.player.clearInput?.();K.closeCard?.();panel.showModal();return begin();
 }
 hit.onclick=()=>{
  if(!panel.open||blocked()||distance(lawn)>12)return;
  if(!round){begin();return;}
  if(round.beat>=.70&&round.beat<=.95)round.hits++;
  round.beat=0;meter.value=0;
  if(round.hits>=5)finish(true);else score.textContent=round.hits+"/5";
 };
 close.onclick=()=>panel.close();panel.addEventListener("close",()=>{round=null;});
 K.onFrame(dt=>{
  if(!round)return;
  if(!panel.open){round=null;return;}
  if(blocked()||distance(lawn)>12){finish(false);return;}
  if(!Number.isFinite(dt)||dt<0)return;
  round.time+=dt;if(round.time>=15){finish(false);return;}
  round.beat=(round.beat+dt/1.4)%1;meter.value=round.beat;
 });
 K.strawberryParty={status,start,advance,openContest};
});
})();
