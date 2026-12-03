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
 const at=g=>{const e=room();return available()&&e?.id===g.room&&e.status==="ready";};
 const ledger=()=>R.state.done[LEDGER]||{};
 const list=()=>A.games.map(g=>{const e=entries.get(g.room),B=buildings.get(g.site),o=e?.openings?.[0];const point=e&&o?[e.x+e.nz*o.x+e.nx*.8,e.z-e.nx*o.x+e.nz*.8]:B?.c;
  return {...g,title:P(g.title),hint:P(g.hint),building:B,point,exists:!!e,near:at(g),clears:Number(ledger().clears?.[g.id])||0,location:[g.site,(I18N.lang==="en"&&e?.venue?.[1])||e?.venue?.[0]||(I18N.lang==="en"&&B?.b.en)||B?.b.n].filter(Boolean).join(" ")+(g.room==="museum"?L(" / 박물관 E9-1"," / Museum E9-1"):"")};});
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
   if(s.type==="maze"){const i=["ArrowUp","ArrowRight","ArrowDown","ArrowLeft"].indexOf(e.key);if(i>=0){e.preventDefault();input(i);}}
   else if(s.type==="timing"&&e.code==="Space"&&e.target.tagName!=="BUTTON"){e.preventDefault();input(0);}
   else if(["reaction","catch"].includes(s.type)&&["1","2","3"].includes(e.key)){e.preventDefault();input(Number(e.key)-1);}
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
   board.replaceChildren(el("div",won?"🏆":"↻","ka-celebrate"),btn(L("다시 도전","Play again"),()=>begin(g.id),"ka-primary"),btn(L("다른 게임","Other games"),()=>{close();openRoom();}));return;
  }
  const reveal=s.revealUntil!=null&&s.time<s.revealUntil;
  const mode=s.type==="sequence"||s.type==="order"?(reveal?"reveal":"input"):s.type;
  const changed=seen!==s.revision||phase!==mode;
  if(changed){seen=s.revision;phase=mode;board.replaceChildren();draw(board,s,g,reveal);}
  if(s.type==="timing"){const fill=$("ka-meter-fill");if(fill)fill.style.left=((s.time/s.period)%1*100)+"%";}
  if(s.type==="reaction"||s.type==="catch"){const p=$("ka-round-meter");if(p)p.value=Math.min(1,(s.time-s.roundStart)/s.duration);}
 }
 function draw(board,s,g,reveal){
  const note=t=>board.append(el("p",t,"ka-note"));
  const group=(labels,n,disabled=()=>false)=>{const grid=el("div",null,"ka-grid");grid.style.setProperty("--cols",String(n));labels.forEach((x,i)=>{const b=btn(x,()=>input(i));b.disabled=disabled(i);grid.append(b);});board.append(grid);return grid;};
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
 K.arcade={list,openRoom,openGame,interact,prompt,game:id=>list().find(g=>g.id===id),room};
});
})();
