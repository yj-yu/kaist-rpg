/* Play the arcade in existing public lobbies. No extra 3D assets. */
(function(){
"use strict";
const K=window.KRPG,A=window.KaistArcadeRules,L=(a,b)=>I18N.L(a,b),P=a=>L(...a);
const LEDGER="campus-arcade:v1";
K.onBuilt(()=>{
 const R=K.rpg,entries=new Map(K.interiors.entries.map(e=>[e.id,e]));
 const buildings=new Map(K.buildings.filter(B=>B.b.in&&B.b.d).map(B=>[B.b.d,B]));
 const room=()=>{const p=K.player?.pos;return p?K.interiors.roomAt(p.x,p.z):null;};
 const available=()=>!K.vehicles?.active&&!K.vehicles?.transition&&!K.combat?.down&&!K.combat?.recovering&&!K.waterbirds?.gooseStatus?.()?.active&&!K.waterbirds?.possessed&&!K.gooseCinema?.active;
 const outdoor=g=>g.room.startsWith("outdoor:");
 const at=g=>{if(!available())return false;const e=room();if(!outdoor(g))return e?.id===g.room&&e.status==="ready";const B=buildings.get(g.site),p=K.player?.pos;return !!B&&!!p&&!e&&K.distToBuilding(B,p.x,p.z)<=8;};
 const ledger=()=>R.state.done[LEDGER]||{};
 const labLabel=l=>l.precision==="hub"?l.site+" · "+L("학과 안내 거점 (개별 연구실 위치 미확인)","Department hub (lab location unverified)"):l.officialSite+(l.floor?" "+l.floor+L("층","F"):"")+(l.room?" "+l.room+L("호",""):"")+(l.precision==="office"?L(" · 공개 사무실 위치 (실험실 미확인)"," · published office (lab room unverified)"):l.precision==="listed"?L(" · 공개 연구 위치"," · published research location"):l.precision==="building"?L(" · 건물만 공개"," · building only"):L(" · 공개 연구실 위치"," · published lab location"))+(l.officialSite!==l.site?L(" / 게임 지도 "+l.site," / game map "+l.site):"");
 const describeGame=g=>{if(!g)return undefined;const e=entries.get(g.room),B=buildings.get(g.site),o=e?.openings?.[0];const point=e&&o?[e.x+e.nz*o.x+e.nx*.8,e.z-e.nx*o.x+e.nz*.8]:B?.c;
  const club=g.club?A.clubById.get(g.club):null,lab=g.lab?A.labById.get(g.lab):null;
  return {...g,clubInfo:club,labInfo:lab,title:P(g.title),hint:P(g.hint),building:B,point,exists:outdoor(g)?!!B:!!e,outdoor:outdoor(g),near:at(g),clears:Number(ledger().clears?.[g.id])||0,location:[g.site,(I18N.lang==="en"&&e?.venue?.[1])||e?.venue?.[0]||(I18N.lang==="en"&&B?.b.en)||B?.b.n].filter(Boolean).join(" ")+(g.room==="museum"?L(" / 박물관 E9-1"," / Museum E9-1"):"")+(club?" / "+P(club.name)+" / "+P(club.room):"")+(lab?" / "+P(lab.name)+" / "+labLabel(lab):"")};};
 const list=()=>A.games.map(describeGame);
 const labList=()=>A.labs.map(l=>({...l,name:P(l.name),department:P(l.department),field:P(l.field),location:labLabel(l),building:buildings.get(l.site),point:buildings.get(l.site)?.c,near:at(A.byId.get(l.game.id)),game:describeGame(A.byId.get(l.game.id))}));
 const clubList=()=>{return A.clubs.map(c=>({...c,name:P(c.name),activity:P(c.activity),roomLabel:P(c.room),building:buildings.get(c.site),point:buildings.get(c.site)?.c,near:at(A.byId.get(c.games[0].id)),games:c.games.map(g=>describeGame(A.byId.get(g.id)))}));};
 const $=id=>document.getElementById(id),el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
 const btn=(label,fn,cls)=>{const n=el("button",label,cls);n.type="button";n.addEventListener("click",fn);return n;};
 let panel=null,session=null,timer=null,last=0,seen=-1,phase="",credited=false;
 function makePanel(){
  if(panel)return panel;
  panel=el("dialog",null,"ka-arcade");panel.id="ka-arcade";panel.setAttribute("aria-label",L("캠퍼스 미니게임","Campus arcade"));document.body.append(panel);
  panel.addEventListener("close",()=>{if(!panel.open)cleanup();});panel.addEventListener("cancel",()=>{session?.abort();cleanup();});
  panel.addEventListener("keydown",e=>{
   if(session?.state.status!=="playing"||e.repeat)return;
   const s=session.state;
   if(["maze","sokoban","club-snake","lab-route"].includes(s.type)){const i=["ArrowUp","ArrowRight","ArrowDown","ArrowLeft"].indexOf(e.key);if(i>=0){e.preventDefault();input(i);}}
   else if(s.type==="timing"&&e.code==="Space"&&e.target.tagName!=="BUTTON"){e.preventDefault();input(0);}
   else if(["reaction","catch","rhythm"].includes(s.type)&&["1","2","3","4"].includes(e.key)){e.preventDefault();input(Number(e.key)-1);}
  });
  return panel;
 }
 function cleanup(){if(timer!==null){clearInterval(timer);timer=null;}session=null;seen=-1;phase="";K.player?.clearInput?.();}
 function close(){if(panel?.open)panel.close();cleanup();}
 function mayOpen(){return available()&&!document.querySelector("dialog[open]");}
 function openRoom(){
  const e=room();if(!e||e.status!=="ready"||!mayOpen())return false;
  const games=list().filter(g=>g.room===e.id);if(!games.length)return false;
  K.player.clearInput?.();K.closeCard?.();const d=makePanel();
  d.replaceChildren(el("h2",L("🎮 캠퍼스 오락실","🎮 Campus arcade")),el("p",games[0].location+" / "+L("창작 실내 체험","Fictional indoor activities")));
  for(const g of games){const box=el("section",null,"ka-game-row");box.append(el("h3",g.icon+" "+g.title),el("p",g.hint),el("small",L("첫 성공 ","First win ")+g.first+" XP / "+L("반복 ","Repeat ")+g.repeat+" XP"),btn(L("플레이","Play"),()=>begin(g.id),"ka-primary"));d.append(box);}
  d.append(btn(L("닫기","Close"),close));d.showModal();return true;
 }
 function openGame(id){const g=A.byId.get(id);if(!g||!at(g)||!mayOpen())return false;K.player.clearInput?.();K.closeCard?.();makePanel().showModal();return begin(id);}
 function begin(id){
  const g=A.byId.get(id);if(!panel?.open||!g||!at(g))return false;
  if(timer!==null)clearInterval(timer);session=A.create(id);credited=false;seen=-1;phase="";last=performance.now();
  panel.replaceChildren(el("h2",g.icon+" "+P(g.title)),el("p",P(g.hint)));if(g.club){const c=A.clubById.get(g.club);panel.append(el("small",P(c.name)+" · "+c.site+" "+P(c.room)+" / "+L("가상 동아리 체험","Fictional club activity")));}
  if(g.lab){const l=A.labById.get(g.lab);panel.append(el("small",P(l.name)+" · "+P(l.field)+" / "+labLabel(l)+" / "+L("가상 연구 체험","Fictional research activity")));}
  const head=el("div",null,"ka-head");head.id="ka-game-head";const score=el("strong");score.id="ka-score";const time=el("span");time.id="ka-time";head.append(score,time);
  const board=el("div",null,"ka-board");board.id="ka-game-board";const msg=el("p",null,"ka-result");msg.id="ka-result";msg.setAttribute("aria-live","polite");
  panel.append(head,board,msg,btn(L("나가기","Exit"),close));
  render();timer=setInterval(pulse,50);return true;
 }
 function pulse(){
  if(!session||!panel?.open){cleanup();return;}
  if(!at(session.game)||document.hidden){session.abort();render();return;}
  const now=performance.now(),dt=Math.min(1,Math.max(0,(now-last)/1000));last=now;session.tick(dt);render();
 }
 function input(v){if(!session||!panel?.open||!at(session.game))return;pulse();if(session?.state.status==="playing"){session.action(v);render();}}
 function pay(){
  if(credited||!session||session.state.status!=="won"||!at(session.game))return 0;
  credited=true;const g=session.game,day=K.clock?.day??0,out=A.reward(ledger(),g.id,day);R.state.done[LEDGER]=out.ledger;
  R.addXP(out.xp,P(g.title));K.emit("arcadeWin",{id:g.id,site:g.site,room:g.room,xp:out.xp});return out.xp;
 }
 function render(){
  if(!session||!panel?.open)return;const {state:s,game:g}=session,head=$("ka-score"),time=$("ka-time"),board=$("ka-game-board"),msg=$("ka-result");
  if(!head||!time||!board)return;
  head.textContent=L("성공 ","Score ")+s.score+"/"+s.goal+(s.moves!=null?L(" · 이동 "," · moves ")+s.moves:s.attempts?L(" · 시도 "," · attempts ")+s.attempts:"");
  time.textContent=Math.max(0,Math.ceil(s.limit-s.time))+" s";
  if(s.status!=="playing"){
   if(timer!==null){clearInterval(timer);timer=null;}
   if(phase==="finished")return;phase="finished";const won=s.status==="won";
   const before=won&&outdoor(g)&&K.campusStories?.status().active;
   const xp=won?pay():0;
   msg.textContent=won?(xp?L("성공! +","Cleared! +")+xp+" XP":L("성공! 오늘의 반복 XP 한도에 도달했어요.","Cleared! Daily repeat XP limit reached.")):L("이번 도전은 끝났어요. 다시 도전해 보세요.","Round over. Try again.");
   board.replaceChildren(el("div",won?"🏆":"↻","ka-celebrate"),btn(L("다시 도전","Play again"),()=>begin(g.id),"ka-primary"),btn(L("다른 게임","Other games"),()=>{close();if(g.lab)K.gwanakUI?.openLab?.(g.lab);else if(g.club)K.gwanakUI?.openMenu("clubs");else if(outdoor(g))K.gwanakUI?.openMenu("arcade");else openRoom();}));
   if(before?.game===g.id){
    const next=K.campusStories.status().active;
    if(next?.id===before.id&&next.step===before.step+1&&next.building===before.building&&!next.game){
     const talk=btn(L("결과 보고: ","Report back to ")+next.npc,()=>{
      const current=K.campusStories.status().active;
      if(current?.id!==next.id||current.step!==next.step||!at(g))return;
      close();
      K.openCard(next.building,R.visit(next.building));
      // Building cards attach their story controls after the visit listeners finish.
      queueMicrotask(()=>document.querySelector("#campus-story-card button")?.focus());
     },"ka-primary");
     board.querySelector("button").before(talk);
    }
   }
   return;
  }
  const reveal=s.revealUntil!=null&&s.time<s.revealUntil;
  const mode=s.type==="sequence"||s.type==="order"?(reveal?"reveal":"input"):s.type;
  const changed=seen!==s.revision||phase!==mode;
  if(changed){seen=s.revision;phase=mode;redrawBoard(board,s,g,reveal);}
  if(s.type==="rhythm"){const n=s.notes.find(n=>!n.hit&&!n.miss),m=$("ka-rhythm-meter"),l=$("ka-rhythm-label");if(m)m.value=n?Math.max(0,Math.min(1,1-(n.at-s.time)/.85)):0;if(l)l.textContent=n?["←","↓","↑","→"][n.lane]+"  "+(n.at-s.time>.25?L("준비","Ready"):L("지금!","NOW!")):L("완료","Done");}
  if(s.type==="timing"){const fill=$("ka-meter-fill");if(fill)fill.style.left=((s.time/s.period)%1*100)+"%";}
  if(s.type==="reaction"||s.type==="catch"){const p=$("ka-round-meter");if(p)p.value=Math.min(1,(s.time-s.roundStart)/s.duration);}
 }
 function redrawBoard(board,s,g,reveal){
  // Keep keyboard navigation inside the live board when its controls are rebuilt.
  const index=Array.from(board.querySelectorAll("button")).indexOf(document.activeElement);
  board.replaceChildren();draw(board,s,g,reveal);
  if(index<0)return;
  const controls=Array.from(board.querySelectorAll("button"));
  const next=controls.slice(index).find(b=>!b.disabled)||controls.slice(0,index).find(b=>!b.disabled);
  next?.focus({preventScroll:true});
 }
 function draw(board,s,g,reveal){
  const note=t=>board.append(el("p",t,"ka-note"));
  const group=(labels,n,disabled=()=>false)=>{const grid=el("div",null,"ka-grid");grid.style.setProperty("--cols",String(n));labels.forEach((x,i)=>{const b=btn(x,()=>input(i));b.disabled=disabled(i);grid.append(b);});board.append(grid);return grid;};
  const buttons=(items,cols)=>{const grid=el("div",null,"ka-grid");grid.style.setProperty("--cols",String(cols));for(const [label,v,disabled,selected] of items){const b=btn(String(label),()=>input(v));b.disabled=!!disabled;if(selected)b.classList.add("ka-selected");grid.append(b);}board.append(grid);return grid;};
  const submit=(label,v)=>board.append(btn(label,()=>input(v),"ka-primary"));
  const arrows=()=>buttons(["↑","→","↓","←"].map((x,i)=>[x,i]),4);
  const boardCells=(labels,n)=>{const grid=el("div",null,"ka-maze");grid.style.setProperty("--cols",String(n));labels.forEach(x=>grid.append(el("span",x,x==="■"?"wall":"path")));board.append(grid);return grid;};
  if(s.type==="lab-logic"){
   note(L("두 목표 출력에 맞는 입력 조합을 선택하세요. AND=둘 다 1, OR=하나 이상 1, XOR=서로 다름.","Select inputs for both target outputs. AND=both 1, OR=at least one 1, XOR=different."));
   board.append(el("div","A "+s.ops[0]+" B = "+s.targets[0]+"  /  B "+s.ops[1]+" C = "+s.targets[1],"ka-memory"));
   buttons(Array.from({length:8},(_,i)=>["A="+((i>>2)&1)+" B="+((i>>1)&1)+" C="+(i&1),i]),2);return;
  }
  if(s.type==="lab-wave"){
   note(L("기준 파형과 후보를 더했을 때 절대값 합이 가장 작은 후보를 선택하세요.","Choose the phase whose sum with the reference has the smallest absolute residual."));
   board.append(el("div",L("기준 파형: ","Reference wave: ")+s.reference.join("  "),"ka-memory"));
   buttons(s.traces.map((row,i)=>[i*90+"° · "+row.join("  "),i]),1);return;
  }
  if(s.type==="lab-quantize"){
   note(L("입력 전압을 가장 가까운 정수 단계 0~7로 반올림하세요. 정확히 절반이면 위 단계입니다.","Round the input to its nearest integer code 0–7. At a half-step, round up."));
   board.append(el("div",L("가상 입력: ","Toy input: ")+s.voltage.toFixed(1)+" V","ka-memory"));
   group(Array.from({length:8},(_,i)=>String(i)),4);return;
  }
  if(s.type==="lab-energy"){
   const chosen=s.tasks.filter((_,i)=>(s.mask>>i)&1),cost=chosen.reduce((n,t)=>n+t.energy,0),value=chosen.reduce((n,t)=>n+t.value,0);
   note(L("에너지 한도: ","Energy budget: ")+cost+"/"+s.budget+" · "+L("현재 가치: ","Current value: ")+value);
   note(L("작업을 선택해 에너지 한도 내에서 가치 합을 최대화하세요.","Select tasks to maximize total value without exceeding the energy budget."));
   buttons(s.tasks.map((t,i)=>[t.label+" · "+L("에너지 ","Energy ")+t.energy+" / "+L("가치 ","Value ")+t.value,i,false,!!((s.mask>>i)&1)]),2);
   submit(L("배분 평가","Evaluate allocation"),6);note(L("남은 제출: ","Submissions left: ")+(3-s.attempts));return;
  }
  if(s.type==="lab-neuron"||s.type==="lab-filter"){
   const neural=s.type==="lab-neuron",names=neural?["w1","w2","b"]:["h0","h1","h2"],lo=neural?-2:0,hi=neural?2:4;
   if(neural){note(L("각 칸: 목표 → 예측 (x,y는 -1,0,1). w1*x + w2*y + b ≥ 0이면 1.","Each cell: target → prediction (x,y = -1,0,1). Output 1 when w1*x + w2*y + b ≥ 0."));boardCells(s.samples.map((p,i)=>p.label+"→"+s.predictions[i]),3);note(L("오분류: ","Misclassified: ")+s.loss+"/9");}
   else{note(L("입력 신호","Input signal"));boardCells(s.signal.map(String),5);note(L("목표 출력 / 현재 출력","Target / current output"));boardCells(s.target.map((v,i)=>(v/4)+" / "+(s.output[i]/4)),4);note(L("계수 합: ","Coefficient sum: ")+s.weights.reduce((n,v)=>n+v,0)+"/4 / "+L("제곱 오차(4배 출력): ","Squared error (scaled output): ")+s.loss);}
   for(let i=0;i<3;i++){note(names[i]+" = "+s.weights[i]);buttons([[names[i]+" −",2*i,s.weights[i]<=lo],[names[i]+" +",2*i+1,s.weights[i]>=hi]],2);}
   buttons([[L("모형 검증","Validate model"),6]],1);return;
  }
  if(s.type==="lab-spread"){
   const label=i=>String.fromCharCode(65+i);note(L("두 시작 노드와 직접 연결된 이웃이 활성화됩니다. 괄호는 노드 가중치입니다.","Two seeds activate themselves and direct neighbors. Parentheses show node weights."));
   for(let i=0;i<8;i++)note(label(i)+" ("+s.weights[i]+") → "+s.edges[i].map(label).join(", ")+(s.active.includes(i)?" ✓":""));
   note(L("시작 노드 ","Seeds ")+s.seeds.length+"/2 / "+L("활성 가중치 ","Activated weight ")+s.value+" / "+L("목표 ","Target ")+s.optimal);
   buttons(s.weights.map((w,i)=>[label(i)+" ("+w+")",i,s.seeds.length===2&&!s.seeds.includes(i),s.seeds.includes(i)]),4);buttons([[L("확산 검증","Validate diffusion"),8,s.seeds.length!==2]],1);return;
  }
  if(s.type==="lab-kinematics"){
   const d=["→","↑","←","↓"],p=s.pose,t=s.target,at=(x,y,q)=>q[0]===x&&q[1]===y;
   note(L("링크 길이: 2, 1. 두 번째 관절각은 첫 링크에 상대적입니다.","Link lengths: 2 and 1. The second joint angle is relative to the first link."));
   boardCells(Array.from({length:49},(_,i)=>{const x=i%7,y=Math.floor(i/7);if(at(x,y,p.end)&&at(x,y,t.end))return "◎";if(at(x,y,p.end))return d[p.dir];if(at(x,y,t.end))return "★";if(at(x,y,p.elbow))return "●";if(x===3&&y===3)return "■";if(at(x,y,[(3+p.elbow[0])/2,(3+p.elbow[1])/2]))return "○";return "·";}),7);
   note(L("관절각 ","Joint angles ")+s.joints.map(a=>a*90+"°").join(", ")+" / "+L("현재 ","Current ")+p.end.join(",")+d[p.dir]+" / "+L("목표 ","Target ")+t.end.join(",")+d[t.dir]);
   buttons([["J1 −90°",0],["J1 +90°",1],["J2 −90°",2],["J2 +90°",3]],2);buttons([[L("자세 검증","Validate pose"),4]],1);return;
  }
  if(s.type==="lab-track"){
   const t=s.targets[s.index],d=s.disturbances[s.index];boardCells(Array.from({length:9},(_,i)=>i===s.position&&i===t?"◎":i===s.position?"●":i===t?"★":"·"),9);
   note(L("단계 ","Step ")+(s.index+1)+"/8 / "+L("현재 위치 ","Position ")+s.position+" / "+L("다음 목표 ","Target ")+t+" / "+L("다음 외란 ","Disturbance ")+(d>0?"+":"")+d);
   buttons([-2,-1,0,1,2].map((v,i)=>[(v>0?"+":"")+v,i]),5);return;
  }
  if(s.type==="lab-register"){
   note(L("기준 점 패턴","Reference dot pattern"));boardCells(Array.from({length:25},(_,i)=>s.pattern.includes(i)?"●":"·"),5);
   note(L("이동한 점 패턴 · 남은 이동 ","Shifted dot pattern · Moves left ")+(s.budget-s.moves));boardCells(Array.from({length:25},(_,i)=>s.shifted.includes(i)?"●":"·"),5);
   arrows();return;
  }
  if(s.type==="lab-heat"){
   note(L("네 방향 이웃의 평균으로 중앙 온도를 복원하세요.","Recover the central temperature from its four neighbors."));boardCells(s.grid.map(v=>v===null?"?":String(v)),3);group(s.choices.map(v=>v+"°"),4);return;
  }
  if(s.type==="lab-signal"){
   note(L("기준 신호와 절대 편차의 합이 가장 작은 관측을 고르세요.","Choose the observation with the smallest total absolute deviation."));boardCells(s.reference.map(String),6);buttons(s.traces.map((row,i)=>[String.fromCharCode(65+i)+" · "+row.join("  "),i]),1);return;
  }
  if(s.type==="lab-assign"){
   note(L("자원 1–3을 작업 A–C에 하나씩 배정하세요. 비용의 합을 최소화하세요.","Assign resources 1–3 to jobs A–C, minimizing total cost."));
   boardCells(["","1","2","3",...s.cost.flatMap((row,i)=>[String.fromCharCode(65+i),...row.map(String)])],4);
   note(L("배정 ","Assignment ")+(s.chosen.map((j,i)=>String.fromCharCode(65+i)+"→"+(j+1)).join(" / ")||"—"));
   buttons([0,1,2].map(i=>[L("자원 ","Resource ")+(i+1),i,s.chosen.includes(i)||s.chosen.length===3]),3);buttons([[L("되돌리기","Undo"),4,!s.chosen.length],[L("평가","Evaluate"),3,s.chosen.length!==3]],2);return;
  }
  if(s.type==="lab-route"){
   note(L("장애물을 피해 목표까지 이동하세요. 남은 이동 ","Avoid obstacles and reach the goal. Moves left ")+(s.budget-s.moves));boardCells(s.grid.map((v,i)=>i===s.pos?"🤖":i===s.exit?"🎯":v?"■":"·"),6);arrows();return;
  }
  if(s.type==="lab-fusion"){
   note(L("시각 센서: ","Visual sensor: ")+s.shape+" / "+L("열 센서: ","Thermal sensor: ")+(s.thermal==="H"?L("높음","High"):L("낮음","Low")));note(L("두 관측을 동시에 만족하는 대상을 선택하세요.","Select the target satisfying both observations."));buttons(s.targets.map(([shape,t],i)=>[shape+" · "+(t==="H"?L("높음","High"):L("낮음","Low")),i]),2);return;
  }
  if(s.type==="lab-classify"){
   note(L("분류 경계: x + 2y ≥ ","Decision boundary: x + 2y ≥ ")+s.threshold+L("이면 B, 아니면 A"," → B; otherwise A"));board.append(el("div","x = "+s.features[0]+"   y = "+s.features[1],"ka-memory"));group(["A","B"],2);return;
  }
  if(s.type==="lab-parity"){
   note(L("각 검사 그룹의 합이 짝수여야 합니다. 실패한 그룹을 비교해 뒤집힌 비트를 고르세요.","Each check group must have even parity. Compare failed groups and choose the flipped bit."));
   note(["1,3,5,7","2,3,6,7","4,5,6,7"].map((x,i)=>"["+x+"] "+(s.checks[i]?L("홀수","Odd"):L("짝수","Even"))).join(" / "));
   buttons(s.bits.map((v,i)=>[(i+1)+": "+v,i]),7);return;
  }
  if(s.type==="lab-cache"){
   const label=p=>p===null?"—":String.fromCharCode(65+p),req=s.requests[s.index];note(L("요청 ","Request ")+(s.index+1)+"/"+s.requests.length+" · "+label(req));note(L("다음 요청 ","Next requests ")+s.requests.slice(s.index+1,s.index+3).map(label).join(" → "));note(L("적중이면 해당 슬롯, 미스면 교체할 슬롯을 선택하세요.","On a hit choose its slot; on a miss choose a replacement slot."));buttons(s.slots.map((p,i)=>[L("슬롯 ","Slot ")+(i+1)+": "+label(p),i,s.slots.includes(req)&&p!==req]),2);return;
  }
  if(s.type==="lab-seq"){
   const symbols=["◆","●","▲","◇","★"];note(L("반복 패턴을 찾아 빈칸의 기호를 선택하세요.","Infer the repeating pattern and fill the missing symbol."));boardCells(s.symbols.map(v=>v<0?"?":symbols[v]),5);group(symbols,5);return;
  }
  if(s.type==="curling"){
   note(L("횡풍 ","Crosswind ")+s.wind+" / "+L("표적 방향 ","Target lane ")+s.targetX+" / "+L("표적 거리 ","Target distance ")+s.targetP);
   note(L("방향 선택 (왼쪽 ↔ 오른쪽)","Choose direction (left ↔ right)"));
   buttons([-2,-1,0,1,2].map((v,i)=>[v,i,false,s.aim===v]),5);
   note(L("힘 선택","Choose power"));buttons([0,1,2,3,4,5,6].map(v=>[v,10+v,false,s.power===v]),4);
   submit(L("스톤 던지기","Throw stone"),20);return;
  }
  if(s.type==="nonogram"){
   const grid=el("div",null,"ka-nonogram");grid.append(el("span",""));
   for(const c of s.clues.cols)grid.append(el("span",c.join(" ")));
   for(let y=0;y<5;y++){grid.append(el("span",s.clues.rows[y].join(" ")));for(let x=0;x<5;x++){const i=y*5+x,b=btn(s.cells[i]?"■":"·",()=>input(i));b.classList.toggle("ka-filled",!!s.cells[i]);b.setAttribute("aria-label",L("칸 ","Cell ")+(y+1)+","+(x+1));grid.append(b);}}board.append(grid);submit(L("그림 확인","Check picture"),25);note(L("오답 기회 ","Checks left ")+(3-s.errors));return;
  }
  if(s.type==="match3"){const icons=["🍜","🍙","🥚","🥦","🍅"];buttons(s.cells.map((x,i)=>[icons[x],i,false,i===s.selected]),5);note(L("인접한 두 칸을 교환하세요. 매치 성공 시 새 식판 등장.","Swap adjacent tiles. Each match reveals a new tray."));return;}
  if(s.type==="scale"){note(L("목표 ","Target ")+s.target+" g / "+L("현재 ","Current ")+s.selected.reduce((n,i)=>n+s.weights[i],0)+" g");buttons(s.weights.map((w,i)=>[w+" g",i,false,s.selected.includes(i)]),3);submit(L("무게 확인","Weigh"),6);return;}
  if(s.type==="schedule"){note(L("같은 시간에 겹치지 않는 일정 3개 선택","Select 3 non-overlapping bookings"));buttons(s.intervals.map(([a,b],i)=>[a+":00–"+b+":00",i,false,s.selected.includes(i)]),2);submit(L("예약 확정","Confirm bookings"),6);return;}
  if(s.type==="sudoku"){buttons(s.cells.map((x,i)=>[x||"·",i,s.given.includes(i),i===s.selected]),4);buttons([1,2,3,4].map(x=>[x,x+16,s.selected<0]),4);return;}
  if(s.type==="hanoi"){const grid=el("div",null,"ka-grid");grid.style.setProperty("--cols","3");s.pegs.forEach((p,i)=>{const b=btn("",()=>input(i),"ka-peg");if(s.selected===i)b.classList.add("ka-selected");for(const disc of p.slice().reverse()){const d=el("span",String(disc),"ka-disc");d.style.width=(28+disc*15)+"%";b.append(d);}b.append(el("small",["A","B","C"][i]));grid.append(b);});board.append(grid);return;}
  if(s.type==="laser"){boardCells(Array.from({length:25},(_,i)=>i===10?"🔦":i===s.exit?"◎":s.mirrors.includes(i)?(s.tiles[s.mirrors.indexOf(i)]?"\\":"/"):s.beam.includes(i)?"✦":"·"),5);buttons(s.mirrors.map((i,j)=>[L("거울 ","Mirror ")+(j+1)+" "+(s.tiles[j]?"\\":"/"),j]),2);submit(L("검출 확인","Test detector"),2);return;}
  if(s.type==="sokoban"){boardCells(Array.from({length:36},(_,i)=>i===s.pos?"🤖":s.boxes.includes(i)?(s.targets.includes(i)?"✅":"📦"):s.targets.includes(i)?"◎":s.walls.includes(i)?"■":"·"),6);arrows();return;}
  if(s.type==="dock"){boardCells(Array.from({length:s.target+3},(_,i)=>i===s.pos?"🛰️":i===s.target?"🛟":"·"),Math.min(s.target+3,11));note(L("정거장 위치 ","Station ")+s.target+" / "+L("현재 위치 ","Position ")+s.pos+" / "+L("속도 ","Velocity ")+s.velocity);buttons([[L("역추력 −1","Reverse −1"),0],[L("관성 0","Coast 0"),1],[L("정추력 +1","Thrust +1"),2]],3);return;}
  if(s.type==="glider"){boardCells(Array.from({length:5},(_,i)=>i===s.pos?"🛩️":i===s.gate?"🚩":"·"),5);note(L("횡풍 ","Crosswind ")+s.wind+" / "+L("목표 레인 ","Gate ")+(s.gate+1));buttons([[L("좌회전","Left"),0],[L("직진","Straight"),1],[L("우회전","Right"),2]],3);return;}
  if(s.type==="code"){boardCells(Array.from({length:36},(_,i)=>i===s.pos?"🤖":i===s.exit?"🚩":s.walls.includes(i)?"■":"·"),6);note(L("명령 큐 ","Command queue ")+s.queue.map(i=>["↑","→","↓","←"][i]).join(" "));arrows();buttons([[L("한 칸 삭제","Undo"),4],[L("실행","Run"),5]],2);return;}
  if(s.type==="network"){note(L("경로 ","Route ")+s.path.map(i=>s.nodes[i]).join(" → ")+" / "+s.cost+"/"+s.budget);const lines=s.edges.map(([a,b,w])=>s.nodes[a]+"→"+s.nodes[b]+": "+w).join("  |  ");board.append(el("div",lines,"ka-memory"));buttons(s.nodes.map((x,i)=>{const e=s.edges.find(([a,b])=>a===s.node&&b===i);return [x+(e?" ("+e[2]+")":""),i,!e];}),3);return;}
  if(s.type==="rhythm"){const label=el("div","","ka-memory");label.id="ka-rhythm-label";const m=el("progress");m.id="ka-rhythm-meter";m.max=1;board.append(label,m);buttons(["← 1","↓ 2","↑ 3","→ 4"].map((x,i)=>[x,i]),4);return;}
  if(s.type==="mines"){buttons(s.counts.map((n,i)=>[s.open.includes(i)?String(n):"?",i,s.open.includes(i)]),5);note(L("0은 주변에 결함 없음. 숫자는 인접 결함 수. 한 번의 결함 클릭으로 실패.","0 means no adjacent defects. Numbers count neighbors. A defect ends the round."));return;}
  if(s.type==="fit"){buttons(s.cells.map((x,i)=>[x?["","A","B","C","D","E"][x]:"·",i,!!x]),4);buttons(s.pieces.map((p,i)=>[["A","B","C","D","E"][i],20+i,s.used.includes(i),s.piece===i]),5);const shape=session.helpers.rotate(s.pieces[s.piece],s.rotation);boardCells(Array.from({length:9},(_,i)=>shape.some(([x,y])=>x===i%3&&y===Math.floor(i/3))?"■":"·"),3);buttons([[L("회전","Rotate"),16],[L("최근 조각 취소","Undo last"),17]],2);return;}
  if(s.type==="club-snake"){
   boardCells(Array.from({length:36},(_,i)=>i===s.snake[0]?"🟦":s.snake.includes(i)?"◆":i===s.food?"✦":"·"),6);arrows();note(L("방향키 또는 버튼으로 이동. 몸과 벽에 닿지 마세요.","Use arrows or buttons. Avoid your body and walls."));return;
  }
  if(s.type==="club-balance"){
   const labels=Array.from({length:7},(_,i)=>i===s.value+3?"●":Math.abs(i-3)<=1?"◎":"·");boardCells(labels,7);note(L("현재 편차 ","Current error ")+s.value+" / "+L("다음 교란 ","Next disturbance ")+(s.drift>0?"+":"")+s.drift);
   buttons([[L("왼쪽 −1","Left −1"),0],[L("유지 0","Hold 0"),1],[L("오른쪽 +1","Right +1"),2]],3);note(L("중앙 세 칸에 8회 들어오면 성공.","Stay within the three center cells eight times."));return;
  }
  if(s.type==="club-cipher"){
   note(L("서로 다른 세 숫자 (0~5)","Three distinct digits (0–5)"));board.append(el("div",Array.from({length:3},(_,i)=>s.guess[i]??"□").join("  "),"ka-memory"));
   buttons([0,1,2,3,4,5].map(v=>[v,v,s.guess.includes(v)||s.guess.length>=3]),3);
   buttons([[L("삭제","Delete"),6,!s.guess.length],[L("추측 제출","Submit guess"),7,s.guess.length!==3]],2);
   for(const h of s.history){const p=el("p",h.digits.join(" ")+" → "+L("정확한 자리 ","Exact position ")+h.exact+" / "+L("다른 자리 ","Wrong position ")+h.present,"ka-note");board.append(p);}
   note(L("8회 중 ","Attempts ")+s.attempts+"/8");return;
  }
  if(s.type==="club-goal"){
   boardCells([0,1,2].map(i=>i===s.keeper?"🧤":"🥅"),3);
   note(L("골키퍼의 다음 움직임 ","Keeper next move ")+(s.shift>0?"→":"←")+L(" (끝에서는 반대 방향으로 이동)"," (bounces at edges)"));
   buttons([[L("왼쪽 슛","Left shot"),0],[L("가운데 슛","Center shot"),1],[L("오른쪽 슛","Right shot"),2]],3);
   if(s.lastShot!=null)note(s.lastShot===s.lastKeeper?L("선방!","Saved!"):L("골!","Goal!"));return;
  }
  if(s.type==="club-mix"){
   const names=g.club==="kaldi"?[L("물","Water"),L("원두","Beans"),L("시간","Time"),L("온도","Temperature")]:[L("보컬","Vocals"),L("기타","Guitar"),L("베이스","Bass"),L("드럼","Drums")];
   s.levels.forEach((v,i)=>{const row=el("div",null,"ka-mix-row");row.append(el("strong",names[i]),el("span",v+" / "+s.target[i]),btn("−",()=>input(i*2)),btn("+",()=>input(i*2+1)));row.children[2].disabled=v===0;row.children[3].disabled=v===5;board.append(row);});return;
  }
  if(s.type==="club-editor"){
   note(L("작업 흐름에 맞는 카드를 순서대로 누르세요.","Tap workflow cards in the correct order."));buttons(s.order.map(i=>[P(s.cards[i]),i,s.chosen.includes(i)]),1);
   note(s.chosen.map(i=>P(s.cards[i])).join(" → "));note(L("남은 실수 기회 ","Mistakes left ")+(3-s.errors));return;
  }
  if(s.type==="club-spot"){
   const icons=["◆","●","▲","◇","★","☀"];note(L("기준 그림","Reference"));boardCells(s.base.map(i=>icons[i]),4);
   note(L("달라진 칸을 고르세요.","Select the changed tiles."));buttons(s.candidate.map((v,i)=>[icons[v],i,s.found.includes(i),s.found.includes(i)]),4);return;
  }
  if(s.type==="club-debug"){
   note(L("목표 상태","Target state"));boardCells(s.target.map(v=>v?"1":"0"),7);note(L("현재 상태 — 스위치를 누르면 양옆도 반전","Current state — each switch toggles its neighbors"));
   buttons(s.bits.map((v,i)=>[v,i,false,v===s.target[i]]),7);return;
  }
  if(s.type==="club-sorteco"){
   board.append(el("div",P(s.items[s.attempts][0]),"ka-memory"));buttons([[L("종이","Paper"),0],[L("플라스틱","Plastic"),1],[L("일반 쓰레기","General waste"),2]],3);note(L("가상 분류 규칙입니다. 실제 배출은 현지 안내를 따르세요.","Fictional sorting rules. Follow local instructions for real waste."));return;
  }
  if(s.type==="club-tictac"){
   note(L("당신은 X, 상대는 O","You are X, opponent is O")+" · "+L("라운드 ","Round ")+s.round+"/3");if(s.lastRound)note(s.lastRound===1?L("이전 판: 승리","Previous round: win"):s.lastRound===2?L("이전 판: 패배","Previous round: loss"):L("이전 판: 무승부","Previous round: draw"));buttons(s.board.map((v,i)=>[v===1?"X":v===2?"O":"·",i,!!v]),3);return;
  }
  if(s.type==="timing"){
   const meter=el("div",null,"ka-meter"),zone=el("i",null,"ka-zone"),fill=el("i",null,"ka-meter-cursor");fill.id="ka-meter-fill";zone.style.left=s.low*100+"%";zone.style.width=(s.high-s.low)*100+"%";meter.append(zone,fill);board.append(meter,btn(g.id==="hoops"?L("슛!","Shoot!"):L("추출 정지","Stop extraction"),()=>input(0),"ka-primary"));note(L("7번의 기회 중 4번 성공","4 hits out of 7 attempts"));return;
  }
  if(s.type==="reaction"||s.type==="catch"){
   const progress=el("progress");progress.id="ka-round-meter";progress.max=1;progress.value=0;board.append(progress);
   const labels=[0,1,2].map(i=>s.type==="reaction"?(i===s.target?"🏸":"·"):(i===s.target?"🍙":i===s.goose?"🪿":"·"));
   const grid=group(labels,3,i=>s.type==="reaction"&&s.answered);if(s.type==="catch")grid.children[s.lane]?.classList.add("ka-selected");
   note(s.type==="catch"?L("식판 위치: ","Tray lane: ")+(s.lane+1)+L(" / 1~3으로 이동"," / move with 1–3"):L("셔틀콕 칸을 누르세요 (1~3)","Tap the shuttle lane (1–3)"));return;
  }
  if(s.type==="sequence"||s.type==="order"){
   const icons=s.type==="order"?A.foods:g.id==="flags"?["🌙","☀","🌸","🌿","✦","☁"]:g.club==="piast"?["도 C","레 D","미 E","파 F","솔 G","라 A"]:g.club==="lunatic"?["←","→","↑","↓","↗","↙"]:g.club==="kaimusic"?["♫","♩","♪","♬","◆","★"]:A.symbols;
   if(reveal){note(L("기억하세요!","Memorize!"));board.append(el("div",(s.type==="sequence"?s.sequence:s.order).map(i=>icons[i]).join("  "),"ka-memory"));}
   else{note(s.type==="sequence"?L("순서를 입력하세요 ","Repeat the sequence ")+(s.index+1)+"/"+s.sequence.length:L("주문에 들어간 재료를 선택하세요","Select the ordered ingredients"));group(icons,3,i=>s.type==="order"&&s.selected.includes(i));}
   note(L("실수 ","Mistakes ")+s.errors+"/3");return;
  }
  if(s.type==="sort"){note(L("오래된 연도부터 누르세요.","Tap the oldest year first."));group(s.books.map(String),3,i=>s.sorted.includes(i));note(s.sorted.map(i=>s.books[i]).join(" → "));return;}
  if(s.type==="classify"){board.append(el("div",P(A.docs[s.docs[s.attempts]][0]),"ka-memory"));group([L("행사","Events"),L("학업","Academics"),L("생활","Life")],3);return;}
  if(s.type==="pairs"){const icons=g.club==="mindfreak"?["♠","♥","♦","♣","★","☾"]:["🧦","🌙","🌸","🍓","⚙","🪿"];group(s.cards.map((x,i)=>s.matched.includes(i)||s.flipped.includes(i)?icons[x]:"?"),4,i=>s.matched.includes(i)||s.flipped.includes(i)||s.flipped.length===2);note(L("두 장씩 뒤집으세요.","Flip two cards at a time."));return;}
  if(s.type==="maze"){const grid=el("div",null,"ka-maze");grid.style.setProperty("--cols","7");s.grid.forEach((v,i)=>{const x=el("span",i===s.pos?(g.club==="boardom"?"🧙":"🍕"):i===s.exit?"🚪":v?"":"·",v?"wall":"path");grid.append(x);});board.append(grid);group(["↑","→","↓","←"],4);return;}
  if(s.type==="lights"){const grid=group(s.tiles.map(x=>x?"★":"·"),3);for(let i=0;i<9;i++)if(s.tiles[i])grid.children[i].classList.add("ka-lit");note(L("모든 별을 끄세요.","Turn off every star."));return;}
  if(s.type==="slide"){const blank=s.tiles.indexOf(0);group(s.tiles.map(x=>x?String(x):" "),3,i=>!A.adj(i,blank));note(L("빈 칸 옆 조각을 옮기세요.","Move a tile beside the blank."));}
 }
 function interact(){return openRoom();}
 function prompt(){const e=room();return e?.status==="ready"&&available()&&A.games.some(g=>g.room===e.id)?L("🎮 실내 미니게임","🎮 Indoor arcade"):null;}
 K.on("visit",({B})=>{const games=A.games.filter(g=>!g.club&&!g.lab&&outdoor(g)&&buildings.get(g.site)===B);if(!games.length)return;Promise.resolve().then(()=>{const card=$("card"),row=card?.querySelector(".row");if(!row||card.hidden)return;card.querySelector("#ka-outdoor-card")?.remove();const box=el("div",null,"fact");box.id="ka-outdoor-card";box.append(el("strong",L("🎮 야외 챌린지","🎮 Outdoor challenges")));for(const g of games){const b=btn(P(g.title),()=>openGame(g.id));b.dataset.gameId=g.id;box.append(b);}row.before(box);});});
 K.on("visit",({B})=>{
  const clubs=A.clubs.filter(c=>buildings.get(c.site)===B);if(!clubs.length)return;
  Promise.resolve().then(()=>{
   const card=$("card"),row=card?.querySelector(".row");if(!row||card.hidden)return;card.querySelector("#ka-club-card")?.remove();
   const box=el("section",null,"fact");box.id="ka-club-card";box.style.display="grid";box.style.gap="8px";
   box.append(el("strong",L("🏠 동아리 체험 안내","🏠 Club activity directory")));
   box.append(el("small",L("공개 방 번호는 안내 정보입니다. 실제 실내 복도·동아리방 3D 모델 없이 이 건물 앞에서 가상 체험을 시작합니다.","Published room labels are reference information. Activities start here at the building exterior, not in a modeled real club room.")));
   const select=el("select");select.setAttribute("aria-label",L("동아리 선택","Select club"));select.id="ka-club-select";
   for(const c of clubs){const o=el("option",P(c.name));o.value=c.id;select.append(o);}
   const details=el("div",null,"ka-club-detail");const refresh=()=>{const c=A.clubById.get(select.value);details.replaceChildren(el("b",P(c.name)+" / "+P(c.room)),el("p",P(c.activity)));
    const source=el("a",L("위치·활동 출처","Location/activity source"));source.href=c.source;source.target="_blank";source.rel="noopener noreferrer";details.append(source);
    if(c.precision==="fair"||c.precision==="reported")details.append(el("small",L("실제 동방 최신 위치는 미확인입니다.","Current dedicated room is not verified.")));
    for(const g of c.games){const b=btn(g.icon+" "+P(g.title),()=>openGame(g.id));b.dataset.gameId=g.id;b.disabled=!at(A.byId.get(g.id));details.append(b);}
    details.append(btn(L("동아리 스토리 보기","View club stories"),()=>K.gwanakUI?.openClub?.(c.id)));
   };select.onchange=refresh;box.append(select,details);refresh();row.before(box);
  });
 });
 K.on("visit",({B})=>{
  const labs=A.labs.filter(l=>buildings.get(l.site)===B);if(!labs.length)return;
  Promise.resolve().then(()=>{
   const card=$("card"),row=card?.querySelector(".row");if(!row||card.hidden)return;card.querySelector("#ka-lab-card")?.remove();
   const box=el("section",null,"fact");box.id="ka-lab-card";box.style.display="grid";box.style.gap="8px";
   box.append(el("strong",L("🧪 연구실 도감 · 가상 연구 체험","🧪 Research lab atlas · fictional activities")),el("small",L("공개 위치 자료를 안내합니다. 실제 실험실 내부가 아닌 해당 건물 앞 체험입니다.","Published locations are reference information; activities take place at the building exterior, not inside a real lab.")));
   const select=el("select");select.id="ka-lab-select";select.setAttribute("aria-label",L("연구실 선택","Choose research lab"));
   for(const l of labs){const o=el("option",P(l.department)+" / "+P(l.name));o.value=l.id;select.append(o);}
   const details=el("div",null,"ka-club-detail"),refresh=()=>{const l=A.labById.get(select.value),g=A.byId.get(l.game.id);details.replaceChildren(el("b",P(l.name)),el("p",P(l.field)),el("small",labLabel(l)));
    const a=el("a",L("연구실·위치 공개 자료","Public lab/location source"));a.href=l.source;a.target="_blank";a.rel="noopener noreferrer";details.append(a);
    if(l.homepage){const hs=l.homepageStatus==="read"?L("홈페이지 내용 확인","Homepage content reviewed"):l.homepageStatus==="partial"?L("홈페이지 일부만 확인 · 학과 자료 보완","Homepage partly readable; department source supplemented"):L("홈페이지 열람 불가 · 학과 공개 자료 사용","Homepage unavailable; department source used");const h=el("a",L("연구실 자체 홈페이지","Lab homepage"));h.href=l.homepage;h.target="_blank";h.rel="noopener noreferrer";details.append(el("small",hs),h);}
    const play=btn(g.icon+" "+P(g.title),()=>openGame(g.id));play.dataset.gameId=g.id;play.disabled=!at(g);details.append(play,btn(L("연구 스토리 및 상세 정보","Research story and details"),()=>K.gwanakUI?.openLab?.(l.id)));
   };select.onchange=refresh;box.append(select,details);refresh();row.before(box);
  });
 });
 K.arcade={list,clubs:clubList,labs:labList,labLabel,openRoom,openGame,interact,prompt,game:id=>describeGame(A.byId.get(id)),room,at:id=>{const g=A.byId.get(id);return !!g&&at(g);}};
});
})();
