/* Fictional daily research with a discovered Nupzuki companion.
   No new world meshes or persistent HUD. Progress is separate from existing saves;
   the reward marker is stored atomically with XP by rpg.addXP. */
(function(){
"use strict";
const K=window.KRPG,L=(a,b)=>I18N.L(a,b),KEY="kaist.nupzuki-research.v1",REWARD="nupzuki-research-last-day",XP=75;
K.onBuilt(()=>{
 const R=K.rpg,N=K.nupzuki;if(!N||!K.clock)return;
 const actors=new Map(N.actors.map(a=>[a.data[0],a]));
 const buildings=new Map(K.buildings.filter(B=>B.b.in&&B.b.d).map(B=>[B.b.d,B]));
 let state=null;
 const valid=s=>s&&Number.isSafeInteger(s.day)&&s.day>=0&&actors.has(s.partner)&&Array.isArray(s.targets)&&s.targets.length===2&&new Set(s.targets).size===2&&s.targets.every(id=>buildings.has(id)&&id!==actors.get(s.partner).data[1])&&Number.isInteger(s.step)&&s.step>=0&&s.step<=2;
 try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(valid(s))state=s;}catch(_){}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch(_){}};
 const day=()=>K.clock.day;
 const partner=()=>N.status().companion;
 const claimed=()=>Number.isSafeInteger(R.state.done[REWARD])&&R.state.done[REWARD]>=day();
 const active=()=>!!state&&state.day===day()&&!claimed();
 const available=()=>!K.vehicles?.active&&!K.vehicles?.transition&&!K.combat?.down&&!K.combat?.recovering&&!K.waterbirds?.possessed;
 const near=B=>!!B&&K.distToBuilding(B,K.player.pos.x,K.player.pos.z)<=10;
 const labels=[
  [L("성공한 결과만 남긴다","Keep only successful results"),false],
  [L("실험 조건과 모든 관측 결과를 기록한다","Record conditions and every observation"),true],
  [L("가장 예쁜 그래프만 남긴다","Keep only the prettiest graph"),false]
 ];
 const choices=()=>labels.map((_,i)=>labels[(i+day()%3)%3]);
 function describe(){
  const on=active(),B=on?buildings.get(state.targets[Math.min(state.step,1)]):null;
  const person=on?actors.get(state.partner):actors.get(partner());
  const name=person?L(person.data[2],person.data[3]):"";
  return {active:on,claimed:claimed(),partner:name,hasPartner:!!partner(),partnerReady:on&&partner()===state.partner,step:on?state.step:0,building:B,point:B?.c,location:B?[B.b.d,(I18N.lang==="en"&&B.b.en)||B.b.n].filter(Boolean).join(" "):"",near:near(B),canReport:on&&state.step===2&&near(B)&&partner()===state.partner&&available(),choices:choices().map(c=>c[0]),xp:XP};
 }
 function changed(){K.emit("nupzukiResearch",describe());}
 function start(){
  if(active()||claimed()||!available()||!Number.isSafeInteger(day())||day()<0)return false;
  const id=partner(),a=actors.get(id);if(!a)return false;
  const pool=[...new Set([...actors.values()].map(x=>x.data[1]))].filter(d=>d!==a.data[1]&&buildings.has(d)).sort();
  if(pool.length<2)return false;
  const index=day()%pool.length;
  state={day:day(),partner:id,targets:[pool[index],pool[(index+1)%pool.length]],step:0};save();changed();return true;
 }
 function visit({B}){
  if(!active()||state.step>=2||partner()!==state.partner||!available()||B.b.d!==state.targets[state.step]||!near(B))return false;
  state.step++;save();K.toast?.(state.step===2?L("관측 완료! 퀘스트 메뉴에서 연구 보고서를 제출하세요.","Observations complete! Submit your report in Quests."):L("첫 관측 완료. 다음 연구 장소로 이동하세요.","First observation complete. Visit the next site."),true);changed();return true;
 }
 function answer(i){
  if(!describe().canReport||!Number.isInteger(i)||i<0||i>=3)return false;
  if(!choices()[i][1]){K.toast?.(L("연구실의 기록은 실패한 실험도 포함해야 해요. 다시 생각해 보세요.","Lab records should include failed experiments. Try again."));return false;}
  R.state.done[REWARD]=day();R.addXP(XP,L("넙죽이 공동연구","Nupzuki research"));
  state=null;save();K.toast?.(L("공동연구 완료! +75 XP","Research complete! +75 XP"),true);changed();return true;
 }
 K.on("visit",visit);
 K.on("nupzukiCompanion",changed);
 let last=day(),elapsed=0;K.onFrame(dt=>{elapsed+=dt;if(elapsed<1)return;elapsed=0;if(day()!==last){last=day();changed();}});
 K.nupzukiResearch={status:describe,start,answer};
});
})();
