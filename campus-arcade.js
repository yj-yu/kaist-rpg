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
 const list=()=>A.games.map(g=>{const e=entries.get(g.room),B=buildings.get(g.site),o=e?.openings?.[0];const point=e&&o?[e.x+e.nz*o.x+e.nx*.8,e.z-e.nx*o.x+e.nz*.8]:B?.c;
  return {...g,title:P(g.title),hint:P(g.hint),building:B,point,exists:outdoor(g)?!!B:!!e,outdoor:outdoor(g),near:at(g),clears:Number(ledger().clears?.[g.id])||0,location:[g.site,(I18N.lang==="en"&&e?.venue?.[1])||e?.venue?.[0]||(I18N.lang==="en"&&B?.b.en)||B?.b.n].filter(Boolean).join(" ")+(g.room==="museum"?L(" / 박물관 E9-1"," / Museum E9-1"):"")};});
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
   if(["maze","sokoban"].includes(s.type)){const i=["ArrowUp","ArrowRight","ArrowDown","ArrowLeft"].indexOf(e.key);if(i>=0){e.preventDefault();input(i);}}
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
  panel.replaceChildren(el("h2",g.icon+" "+P(g.title)),el("p",P(g.hint)));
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
   if(phase==="finished")return;phase="finished";const won=s.status==="won",xp=won?pay():0;
   msg.textContent=won?(xp?L("성공! +","Cleared! +")+xp+" XP":L("성공! 오늘의 반복 XP 한도에 도달했어요.","Cleared! Daily repeat XP limit reached.")):L("이번 도전은 끝났어요. 다시 도전해 보세요.","Round over. Try again.");
   board.replaceChildren(el("div",won?"🏆":"↻","ka-celebrate"),btn(L("다시 도전","Play again"),()=>begin(g.id),"ka-primary"),btn(L("다른 게임","Other games"),()=>{close();if(outdoor(g))K.gwanakUI?.openMenu("arcade");else openRoom();}));return;
  }
  const reveal=s.revealUntil!=null&&s.time<s.revealUntil;
  const mode=s.type==="sequence"||s.type==="order"?(reveal?"reveal":"input"):s.type;
  const changed=seen!==s.revision||phase!==mode;
  if(changed){seen=s.revision;phase=mode;board.replaceChildren();draw(board,s,g,reveal);}
  if(s.type==="rhythm"){const n=s.notes.find(n=>!n.hit&&!n.miss),m=$("ka-rhythm-meter"),l=$("ka-rhythm-label");if(m)m.value=n?Math.max(0,Math.min(1,1-(n.at-s.time)/.85)):0;if(l)l.textContent=n?["←","↓","↑","→"][n.lane]+"  "+(n.at-s.time>.25?L("준비","Ready"):L("지금!","NOW!")):L("완료","Done");}
  if(s.type==="timing"){const fill=$("ka-meter-fill");if(fill)fill.style.left=((s.time/s.period)%1*100)+"%";}
  if(s.type==="reaction"||s.type==="catch"){const p=$("ka-round-meter");if(p)p.value=Math.min(1,(s.time-s.roundStart)/s.duration);}
 }
 function draw(board,s,g,reveal){
  const note=t=>board.append(el("p",t,"ka-note"));
  const group=(labels,n,disabled=()=>false)=>{const grid=el("div",null,"ka-grid");grid.style.setProperty("--cols",String(n));labels.forEach((x,i)=>{const b=btn(x,()=>input(i));b.disabled=disabled(i);grid.append(b);});board.append(grid);return grid;};
  const buttons=(items,cols)=>{const grid=el("div",null,"ka-grid");grid.style.setProperty("--cols",String(cols));for(const [label,v,disabled,selected] of items){const b=btn(String(label),()=>input(v));b.disabled=!!disabled;if(selected)b.classList.add("ka-selected");grid.append(b);}board.append(grid);return grid;};
  const submit=(label,v)=>board.append(btn(label,()=>input(v),"ka-primary"));
  const arrows=()=>buttons(["↑","→","↓","←"].map((x,i)=>[x,i]),4);
  const boardCells=(labels,n)=>{const grid=el("div",null,"ka-maze");grid.style.setProperty("--cols",String(n));labels.forEach(x=>grid.append(el("span",x,x==="■"?"wall":"path")));board.append(grid);return grid;};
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
   const icons=s.type==="order"?A.foods:g.id==="flags"?["🌙","☀","🌸","🌿","✦","☁"]:A.symbols;
   if(reveal){note(L("기억하세요!","Memorize!"));board.append(el("div",(s.type==="sequence"?s.sequence:s.order).map(i=>icons[i]).join("  "),"ka-memory"));}
   else{note(s.type==="sequence"?L("순서를 입력하세요 ","Repeat the sequence ")+(s.index+1)+"/"+s.sequence.length:L("주문에 들어간 재료를 선택하세요","Select the ordered ingredients"));group(icons,3,i=>s.type==="order"&&s.selected.includes(i));}
   note(L("실수 ","Mistakes ")+s.errors+"/3");return;
  }
  if(s.type==="sort"){note(L("오래된 연도부터 누르세요.","Tap the oldest year first."));group(s.books.map(String),3,i=>s.sorted.includes(i));note(s.sorted.map(i=>s.books[i]).join(" → "));return;}
  if(s.type==="classify"){board.append(el("div",P(A.docs[s.docs[s.attempts]][0]),"ka-memory"));group([L("행사","Events"),L("학업","Academics"),L("생활","Life")],3);return;}
  if(s.type==="pairs"){const icons=["🧦","🌙","🌸","🍓","⚙","🪿"];group(s.cards.map((x,i)=>s.matched.includes(i)||s.flipped.includes(i)?icons[x]:"?"),4,i=>s.matched.includes(i)||s.flipped.includes(i)||s.flipped.length===2);note(L("두 장씩 뒤집으세요.","Flip two cards at a time."));return;}
  if(s.type==="maze"){const grid=el("div",null,"ka-maze");grid.style.setProperty("--cols","7");s.grid.forEach((v,i)=>{const x=el("span",i===s.pos?"🍕":i===s.exit?"🚪":v?"":"·",v?"wall":"path");grid.append(x);});board.append(grid);group(["↑","→","↓","←"],4);return;}
  if(s.type==="lights"){const grid=group(s.tiles.map(x=>x?"★":"·"),3);for(let i=0;i<9;i++)if(s.tiles[i])grid.children[i].classList.add("ka-lit");note(L("모든 별을 끄세요.","Turn off every star."));return;}
  if(s.type==="slide"){const blank=s.tiles.indexOf(0);group(s.tiles.map(x=>x?String(x):" "),3,i=>!A.adj(i,blank));note(L("빈 칸 옆 조각을 옮기세요.","Move a tile beside the blank."));}
 }
 function interact(){return openRoom();}
 function prompt(){const e=room();return e?.status==="ready"&&available()&&A.games.some(g=>g.room===e.id)?L("🎮 실내 미니게임","🎮 Indoor arcade"):null;}
 K.on("visit",({B})=>{const games=A.games.filter(g=>outdoor(g)&&buildings.get(g.site)===B);if(!games.length)return;Promise.resolve().then(()=>{const card=$("card"),row=card?.querySelector(".row");if(!row||card.hidden)return;card.querySelector("#ka-outdoor-card")?.remove();const box=el("div",null,"fact");box.id="ka-outdoor-card";box.append(el("strong",L("🎮 야외 챌린지","🎮 Outdoor challenges")));for(const g of games)box.append(btn(P(g.title),()=>openGame(g.id)));row.before(box);});});
 K.arcade={list,openRoom,openGame,interact,prompt,game:id=>list().find(g=>g.id===id),room,at:id=>{const g=A.byId.get(id);return !!g&&at(g);}};
});
})();
