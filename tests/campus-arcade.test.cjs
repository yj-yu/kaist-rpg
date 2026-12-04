const fs=require("node:fs"),path=require("node:path");const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");const root={};new Function("window",read("campus-arcade-rules.js"))(root);
function verifyArcade(A){
 let checks=0;const ok=(c,m)=>{if(!c)throw Error(m);checks++;};
 const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const solve=round=>{
  const {state:s,game:g}=round,act=v=>ok(round.action(v),"legal input "+g.id);
  switch(s.type){
   case "timing":for(let i=0;i<s.goal;i++){const target=(i+(s.low+s.high)/2)*s.period;round.tick(target-s.time);act(0);}break;
   case "reaction":for(let i=0;i<s.goal;i++){round.tick(.25);act(s.target);round.tick(s.duration-.25+.001);}break;
   case "catch":for(let i=0;i<s.goal;i++){act(s.target);round.tick(s.duration+.001);}break;
   case "sequence":while(s.status==="playing"){round.tick(s.revealUntil-s.time+.01);for(const v of s.sequence.slice())act(v);}break;
   case "order":while(s.status==="playing"){round.tick(s.revealUntil-s.time+.01);for(const v of s.order.slice())act(v);}break;
   case "sort":while(s.status==="playing"){const order=s.books.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]);for(const [,i] of order)act(i);}break;
   case "classify":while(s.status==="playing")act(A.docs[s.docs[s.attempts]][1]);break;
   case "pairs":for(let v=0;v<6;v++){const matches=s.cards.map((x,i)=>x===v?i:-1).filter(i=>i>=0);act(matches[0]);act(matches[1]);}break;
   case "maze":{const q=[[s.pos,[]]],visited=new Set([s.pos]);let route;while(q.length){const [pos,actions]=q.shift();if(pos===s.exit){route=actions;break;}const x=pos%7,y=Math.floor(pos/7);for(const [i,[dx,dy]] of [[0,-1],[1,0],[0,1],[-1,0]].entries()){const a=x+dx,b=y+dy,j=b*7+a;if(a<0||a>=7||b<0||b>=7||s.grid[j]||visited.has(j))continue;visited.add(j);q.push([j,[...actions,i]]);}}ok(route,"solvable maze");route.forEach(act);break;}
   case "lights":for(const i of s.scramble.slice().reverse()){if(s.status==="playing")act(i);}break;
   case "slide":for(const i of s.scramble.slice().reverse()){if(s.status==="playing")act(i);}break;
   case "curling":while(s.status==="playing"){act(s.targetX-s.wind+2);act(10+s.targetP);act(20);}break;
   case "nonogram":s.answer.forEach((v,i)=>{if(v)act(i);});act(25);break;
   case "match3":while(s.status==="playing"){const m=round.helpers.matchMove(s.cells);ok(m,"valid match available");m.forEach(act);}break;
   case "scale":while(s.status==="playing"){let mask=0;for(let k=1;k<64;k++)if(s.weights.reduce((sum,w,i)=>sum+((k>>i&1)?w:0),0)===s.target){mask=k;break;}ok(mask,"scale solvable");s.weights.forEach((w,i)=>{if(mask>>i&1)act(i);});act(6);}break;
   case "schedule":for(let i=0;i<6;i++)if(s.intervals[i][1]-s.intervals[i][0]===1)act(i);act(6);break;
   case "sudoku":s.solution.forEach((v,i)=>{if(!s.given.includes(i)){act(i);act(v+16);}});break;
   case "hanoi":{function go(n,a,b,c){if(!n)return;go(n-1,a,c,b);act(a);act(b);go(n-1,c,b,a);}go(4,0,2,1);}break;
   case "laser":s.tiles.forEach((v,i)=>{if(v)act(i);});act(2);break;
   case "sokoban":s.solution.forEach(act);break;
   case "dock":{const queue=[[0,0,[]]],seen=new Set(["0,0"]);let path;while(queue.length){const [p,v,a]=queue.shift();if(p===s.target&&v===0){path=a;break;}for(let i=0;i<3;i++){const nv=v+i-1,np=p+nv,k=np+","+nv;if(np<0||np>s.target+2||Math.abs(nv)>3||seen.has(k))continue;seen.add(k);queue.push([np,nv,[...a,i]]);}}ok(path,"dock solvable");path.forEach(act);}break;
   case "glider":while(s.status==="playing")act([0,1,2].find(i=>Math.max(0,Math.min(4,s.pos+i-1+s.wind))===s.gate));break;
   case "code":s.solution.forEach(act);act(5);break;
   case "network":[1,2,3,4,5].forEach(act);break;
   case "rhythm":for(const n of s.notes){if(s.status!=="playing")break;round.tick(n.at-s.time);act(n.lane);}break;
   case "mines":for(let i=0;i<25&&s.status==="playing";i++)if(!s.mines.includes(i)&&!s.open.includes(i))act(i);break;
   case "fit":{const h=round.helpers;const search=(cells,p)=>{if(p===5)return [];for(let rot=0;rot<4;rot++)for(let i=0;i<16;i++){const c=h.fitCells(i,h.rotate(s.pieces[p],rot));if(!c||c.some(j=>cells[j]))continue;const n=cells.slice();c.forEach(j=>n[j]=1);const a=search(n,p+1);if(a)return [[p,rot,i],...a];}return null;};const sol=search(Array(16).fill(0),0);ok(sol,"tile fit solvable");for(const [p,rot,i] of sol){act(20+p);for(let j=0;j<rot;j++)act(16);act(i);}}break;

  }
  ok(s.status==="won","win "+g.id);ok(!round.action(0),"no post-win action");round.abort();ok(s.status==="won","cannot overwrite win");
 };
 ok(A.games.length===29,"29 games");ok(new Set(A.games.filter(g=>!g.room.startsWith("outdoor:")).map(g=>g.room)).size===8,"8 indoor rooms");ok(A.games.filter(g=>g.room.startsWith("outdoor:")).length===8,"8 outdoor stations");
 for(const game of A.games){
  ok(game.first>=12&&game.first<=18&&game.repeat>=3&&game.repeat<=5,"low XP "+game.id);
  for(let seed=1;seed<=24;seed++){const round=A.create(game.id,rng(seed));ok(!round.action(-99),"invalid input");solve(round);}
  const timed=A.create(game.id,rng(17));timed.tick(timed.state.limit+1);ok(timed.state.status==="lost","timeout "+game.id);ok(!timed.action(0),"cannot revive timeout");
  const cancelled=A.create(game.id,rng(18));cancelled.abort();ok(cancelled.state.status==="lost","abort");
 }
 let ledger=null,totalFirst=0;
 for(const game of A.games){const res=A.reward(ledger,game.id,0);ledger=res.ledger;ok(res.first&&res.xp===game.first,"first win");totalFirst+=res.xp;}
 const firstGame=A.games[0],a=A.reward(ledger,firstGame.id,0),b=A.reward(a.ledger,firstGame.id,0),c=A.reward(b.ledger,firstGame.id,0);
 ok(a.xp===firstGame.repeat&&b.xp===firstGame.repeat&&c.xp===0,"per game repeat cap");ledger=c.ledger;
 for(const game of A.games)for(let i=0;i<5;i++){const res=A.reward(ledger,game.id,0);ledger=res.ledger;ok(ledger.repeatXP<=30,"global repeat cap");}
 const next=A.reward(ledger,firstGame.id,1);ok(next.xp===firstGame.repeat&&next.ledger.repeatXP===firstGame.repeat,"new game day");
 const rolled=A.reward(next.ledger,firstGame.id,0);ok(rolled.ledger.day===1&&rolled.ledger.repeatXP===firstGame.repeat*2,"no rollback reset");
 const none=A.reward(rolled.ledger,"invalid",1);ok(none.xp===0&&none.ledger===rolled.ledger,"unknown game no reward");
 return {checks,games:A.games.length,rooms:new Set(A.games.map(g=>g.room)).size,totalFirst,repeatCap:ledger.repeatXP,seeds:24};
}
console.log("Indoor arcade regression:",verifyArcade(root.KaistArcadeRules));
