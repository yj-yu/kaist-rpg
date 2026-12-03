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
  }
  ok(s.status==="won","win "+g.id);ok(!round.action(0),"no post-win action");round.abort();ok(s.status==="won","cannot overwrite win");
 };
 ok(A.games.length===13,"13 games");ok(new Set(A.games.map(g=>g.room)).size===8,"8 indoor rooms");
 for(const game of A.games){
  ok(game.first>=12&&game.first<=18&&game.repeat>=3&&game.repeat<=5,"low XP "+game.id);
  for(let seed=1;seed<=12;seed++){const round=A.create(game.id,rng(seed));ok(!round.action(-99),"invalid input");solve(round);}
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
 return {checks,games:A.games.length,rooms:new Set(A.games.map(g=>g.room)).size,totalFirst,repeatCap:ledger.repeatXP,seeds:12};
}
console.log("Indoor arcade regression:",verifyArcade(root.KaistArcadeRules));
