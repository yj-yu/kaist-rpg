/* Campus story quests: fictional NPC dialogue at mapped building exteriors.
   No per-frame work, no meshes, no network state. Progress uses the existing RPG save. */
(function(){
"use strict";
const K=window.KRPG,L=(a,b)=>I18N.L(a,b),P=a=>L(a[0],a[1]);
const VERSION=document.currentScript?.src ? new URL(document.currentScript.src).search : "";
const PREFIX="campus-story:",CATS={life:["대학생활","Campus life"],class:["전공 수업","Classes"],research:["연구","Research"],lab:["연구실 체험","Research lab activities"],club:["동아리","Clubs"],clubroom:["동아리방 체험","Club room activities"],festival:["축제","Festivals"],history:["학교 역사","History"],mystery:["캠퍼스 괴담과 추리","Campus mysteries"],adventure:["모험과 소동","Adventures"],arcade:["미니게임 연계","Arcade adventures"]};
K.onBuilt(()=>{
 const R=K.rpg, S=R.state;
 const buildings=new Map();
 for(const B of K.buildings) if(B.b.in&&B.b.d){
  if(!buildings.has(B.b.d))buildings.set(B.b.d,B);
  if(B.b.osm)buildings.set(B.b.d+"@"+B.b.osm,B);
 }
 let quests=[],byId=new Map(),bySite=new Map(),ready=false;
 const saveKey="kaist.campus-stories.v1";
 const emptyProgress=()=>({active:null,step:0,decision:null});
 let state=emptyProgress();
 const paused=new Map();
 function readProgress(value){
  if(!value||typeof value.active!=="string"||!Number.isSafeInteger(value.step)||value.step<0)return null;
  const d=value.decision;
  return {active:value.active,step:value.step,decision:Array.isArray(d)&&d.length===2&&d.every(x=>typeof x==="string")?d:null};
 }
 try{
  const saved=JSON.parse(localStorage.getItem(saveKey)||"null");
  state=readProgress(saved)||emptyProgress();
  for(const value of Array.isArray(saved?.paused)?saved.paused:[]){
   const p=readProgress(value);
   if(p&&p.active!==state.active)paused.set(p.active,p);
  }
 }catch(_){}
 // Store the tracked story and bookmarks in the same write, including old single-story saves.
 const save=()=>{try{localStorage.setItem(saveKey,JSON.stringify({...state,paused:[...paused.values()]}));}catch(_){}};
 const done=q=>!!S.done[PREFIX+q.id];
 const unlocked=q=>q.requires.every(id=>byId.has(id)&&done(byId.get(id)));
 const active=()=>byId.get(state.active)||null;
 const reward=q=>40+q.steps.length*20;
 const available=()=>!K.vehicles?.active&&!K.vehicles?.transition&&!K.combat?.down&&!K.combat?.recovering&&!K.waterbirds?.possessed&&!K.waterbirds?.gooseStatus?.()?.active;
 const near=B=>!!B&&!!K.player?.pos&&K.distToBuilding(B,K.player.pos.x,K.player.pos.z)<=8;
 const location=B=>[B.b.d,(I18N.lang==="en"&&B.b.en)||B.b.n||B.b.d].join(" ");
 const clubLocation=(q,B)=>{const c=q?.club&&window.KaistArcadeRules?.clubById.get(q.club),l=q?.lab&&window.KaistArcadeRules?.labById.get(q.lab);return location(B)+(c&&B.b.d===c.site?" / "+P(c.name)+" / "+P(c.room):"")+(l&&B.b.d===l.site?" / "+P(l.name)+" / "+(K.arcade?.labLabel(l)||l.site):"");};
 const changed=()=>K.emit("campusStory",status());
 function status(){
  const q=active(),s=q?.steps[state.step],B=s&&buildings.get(s.site);
  return {ready,total:quests.length,paused:paused.size,completed:quests.filter(done).length,active:q?{id:q.id,title:P(q.title),npc:P(q.npc),step:state.step,total:q.steps.length,building:B,location:clubLocation(q,B),club:q.club||null,lab:q.lab||null,text:P(s.text),game:s.game||null,decision:state.decision?P(state.decision):null,xp:reward(q)}:null};
 }
 function list(category){
  return quests.filter(q=>!category||q.category===category).map(q=>{
   const bookmark=paused.get(q.id),stage=q.steps[bookmark?.step??0],building=buildings.get(stage.site);
   const decision=bookmark?.decision||S.done[PREFIX+"decision:"+q.id];
   return {id:q.id,category:q.category,club:q.club||null,lab:q.lab||null,title:P(q.title),npc:P(q.npc),
    intro:P(stage.text),done:done(q),unlocked:unlocked(q),active:state.active===q.id,pausedStep:bookmark?.step??null,
    requires:q.requires.map(id=>P(byId.get(id).title)),building,location:clubLocation(q,building),
    total:q.steps.length,xp:reward(q),decision:Array.isArray(decision)?P(decision):null};
  });
 }
 function start(id){
  const q=byId.get(id);if(!q||done(q)||!unlocked(q)||state.active||!available())return false;
  state=paused.get(id)||{active:id,step:0,decision:null};
  paused.delete(id);save();changed();return true;
 }
 function pause(){
  if(!active())return false;
  paused.set(state.active,state);state=emptyProgress();save();changed();return true;
 }
 function cancel(){if(!active())return false;state=emptyProgress();save();changed();return true;}
 // Deterministically alternate correct answer positions by quest and step.
 function choices(q,step){const s=q.steps[step];if(s.game)return [];if(!s.correct)return [step===q.steps.length-1?L("이야기 마무리","Finish the story"):L("이야기 계속","Continue the story")];
  const a=[P(s.correct),P(s.wrong)],flip=(q.id.split("").reduce((n,c)=>n+c.charCodeAt(0),0)+step)%2;return flip?a.reverse():a;}
 function answer(id,step,index,B){
  const q=active();if(!q||q.id!==id||state.step!==step||done(q)||!available())return false;
  const s=q.steps[step],target=buildings.get(s.site);if(B!==target||!near(target)||!Number.isInteger(index))return false;
  const opts=choices(q,step);if(index<0||index>=opts.length)return false;
  if(s.game)return false;
  const alternate=!!s.correct&&opts[index]!==P(s.correct);
  if(alternate&&!s.altEnding){K.toast?.(L("단서가 맞지 않아요. 다른 가능성을 생각해 보세요.","The clue does not fit. Try another possibility."));return false;}
  if(s.altEnding)state.decision=alternate?s.altEnding:s.ending;
  return advance(q,s,alternate?s.altEnding:s.ending);
 }
 function advance(q,s,outcome){
  const end=outcome?P(outcome):L("다음 장소에서 이야기가 이어집니다.","The story continues at the next location.");
  state.step++;
  if(state.step===q.steps.length){
   if(state.decision)S.done[PREFIX+"decision:"+q.id]=state.decision;state=emptyProgress();S.done[PREFIX+q.id]=1;R.addXP(reward(q),P(q.title));save();
   K.toast?.(L("스토리 완료: ","Story complete: ")+P(q.title)+" +"+reward(q)+" XP",true);
  }else{save();K.toast?.(L("다음 목표: ","Next objective: ")+clubLocation(q,buildings.get(q.steps[state.step].site)),true);}
  changed();return {ending:end,done:done(q)};
 }
 function load(data){
  if(!data||data.v!==1||!Array.isArray(data.quests))throw Error("Invalid story data");
  const pair=x=>Array.isArray(x)&&x.length===2&&x.every(t=>typeof t==="string"&&t.trim());
  const seen=new Set();
  for(const q of data.quests){
   if(typeof q.id!=="string"||!q.id||seen.has(q.id)||!Object.hasOwn(CATS,q.category)||(q.club&&(!window.KaistArcadeRules?.clubById.has(q.club)||q.category!=="clubroom"))||(q.category==="lab"&&(!q.lab||!window.KaistArcadeRules?.labById.has(q.lab)||q.steps?.some(s=>s.site!==window.KaistArcadeRules.labById.get(q.lab).site||s.game&&s.game!==window.KaistArcadeRules.labById.get(q.lab).game.id)))||(q.lab&&q.category!=="lab")||!pair(q.title)||!pair(q.npc)||!Array.isArray(q.requires)||!Array.isArray(q.steps)||q.steps.length<2||q.steps.some((s,i)=>!buildings.has(s.site)||!pair(s.text)||(s.game?(!window.KaistArcadeRules?.byId.has(s.game)||window.KaistArcadeRules.byId.get(s.game).site!==s.site||!pair(s.ending)||!!s.correct||!!s.wrong):s.correct||s.wrong?(!pair(s.correct)||!pair(s.wrong)||!pair(s.ending)||s.correct.some((a,k)=>a===s.wrong[k])||(s.altEnding&&!pair(s.altEnding))):(i>0&&!pair(s.ending)))))throw Error("Invalid quest "+q.id);
   seen.add(q.id);
  }
  const visited=new Set(),visiting=new Set(),lookup=new Map(data.quests.map(q=>[q.id,q]));
  function visit(q){if(visited.has(q.id))return;if(visiting.has(q.id))throw Error("Cyclic story prerequisites");visiting.add(q.id);for(const id of q.requires){if(!lookup.has(id))throw Error("Unknown story prerequisite "+id);visit(lookup.get(id));}visiting.delete(q.id);visited.add(q.id);}
  data.quests.forEach(visit);
  quests=data.quests;byId=lookup;bySite=new Map();
  for(const q of quests){const B=buildings.get(q.steps[0].site);if(!bySite.has(B))bySite.set(B,[]);bySite.get(B).push(q);}
  const valid=p=>{const q=byId.get(p.active);return q&&!done(q)&&unlocked(q)&&p.step<q.steps.length;};
  if(!valid(state))state=emptyProgress();
  for(const [id,p] of paused)if(!valid(p))paused.delete(id);
  save();
  ready=true;changed();
 }
 function attach(B,previousEnding){
  const card=document.getElementById("card"),row=card?.querySelector(".row");
  if(!row||card.hidden||!available()||!near(B)||!ready)return;
  card.querySelector("#campus-story-card")?.remove();
  const box=document.createElement("div");box.id="campus-story-card";box.className="fact";box.style.display="grid";box.style.gap="8px";
  const el=(tag,value)=>{const n=document.createElement(tag);n.textContent=value;return n;};
  const btn=(label,fn)=>{const b=el("button",label);b.type="button";b.addEventListener("click",fn);return b;};
  const q=active(),step=state.step,s=q?.steps[step];
  if(q&&buildings.get(s.site)===B){
   box.append(el("strong","📜 "+P(q.title)+" ("+(step+1)+"/"+q.steps.length+") "+L("[창작]","[fictional]")),el("p",P(q.npc)+": "+P(s.text)));
   if(previousEnding)box.prepend(el("p",previousEnding));
   if(state.decision&&P(state.decision)!==previousEnding)box.append(el("p",P(state.decision)));
   if(s.game){const g=K.arcade?.game(s.game);box.append(el("p",g?.outdoor?L("건물 옆에서 아래 챌린지를 시작해 성공하세요.","Start the outdoor challenge beside this building and win."):L("건물 내부로 들어가 E로 미니게임을 열고 성공하세요. 목표 패널의 지도에서 입구를 확인할 수 있습니다.","Enter the interior, press E to open the arcade, and win. The goal map shows the entrance.")));if(g?.outdoor&&g.near)box.append(btn(L("챌린지 시작","Start challenge"),()=>K.arcade.openGame(g.id)));}
   choices(q,step).forEach((label,i)=>box.append(btn(label,event=>{
    const focused=document.activeElement===event.currentTarget;
    const result=answer(q.id,step,i,B);
    if(!result)return;
    const next=!result.done&&buildings.get(q.steps[state.step].site);
    if(next===B){
     const nextBox=attach(B,s.ending?result.ending:null);
     if(focused)(nextBox?.querySelector("button")||nextBox?.querySelector("strong"))?.focus();
     return;
    }
    box.replaceChildren();
    if(s.ending||result.done)box.append(el("p",result.ending));
    if(next)box.append(el("p",L("다음 목적지: ","Next destination: ")+clubLocation(q,next)));
    if(focused){box.tabIndex=-1;box.focus();}
   })));
  }else{
   if(q)return;
   const candidates=[];
   for(const [id,bookmark] of paused){
    const quest=byId.get(id);
    if(buildings.get(quest.steps[bookmark.step].site)===B)candidates.push(quest);
   }
   candidates.push(...(bySite.get(B)||[]).filter(q=>!paused.has(q.id)&&!done(q)&&unlocked(q)));
   if(!candidates.length)return;
   box.append(el("strong",L("📜 이곳의 이야기 (창작)","📜 Stories here (fictional)")));
   const select=document.createElement("select");select.setAttribute("aria-label",L("이야기 선택","Choose a story"));
   for(const q of candidates){
    const o=el("option",(paused.has(q.id)?L("보류: ","Paused: "):"")+P(q.title));o.value=q.id;select.append(o);
   }
   const preview=el("p",""),startButton=btn("",()=>{if(start(select.value))attach(B);});
   const update=()=>{
    const quest=byId.get(select.value),bookmark=paused.get(quest.id);
    preview.textContent=P(quest.npc)+": "+P(quest.steps[bookmark?.step??0].text);
    startButton.textContent=bookmark?L("이어서 하기","Resume story"):L("퀘스트 수락","Accept quest");
   };
   select.addEventListener("change",update);update();box.append(select,preview,startButton);

  }
  box.querySelector("strong")?.setAttribute("tabindex","-1");
  row.before(box);return box;
 }
 K.on("visit",({B})=>{Promise.resolve().then(()=>attach(B));});
 K.on("arcadeWin",({id,site,room})=>{const q=active(),s=q?.steps[state.step],g=window.KaistArcadeRules?.byId.get(id);if(!q||done(q)||s?.game!==id||s.site!==site||g?.room!==room||!available()||!(K.arcade?.at?K.arcade.at(id):K.arcade?.room()?.id===room))return;advance(q,s,s.ending);});
 K.campusStories={status,list,start,pause,cancel,answer,choices:(id,step)=>{const q=byId.get(id);return q?.steps[step]?choices(q,step):[];},categories:CATS,load};
 fetch("content/campus-stories.json"+VERSION).then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(load).catch(e=>console.warn("campus stories",e));
});
})();
