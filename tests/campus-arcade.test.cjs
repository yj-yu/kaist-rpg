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

   case "lab-logic":while(s.status==="playing"){const op=(a,b,k)=>k==="AND"?a&b:k==="OR"?a|b:a^b;const v=Array.from({length:8},(_,i)=>i).find(i=>op((i>>2)&1,(i>>1)&1,s.ops[0])===s.targets[0]&&op((i>>1)&1,i&1,s.ops[1])===s.targets[1]);ok(v!==undefined,"logic is satisfiable");act(v);}break;
   case "lab-wave":while(s.status==="playing"){const e=s.traces.map(row=>row.reduce((sum,x,i)=>sum+Math.abs(x+s.reference[i]),0));act(e.indexOf(Math.min(...e)));}break;
   case "lab-quantize":while(s.status==="playing")act(Math.floor(s.voltage+.5));break;
   case "lab-energy":{const sums=m=>s.tasks.reduce((a,t,i)=>[(m>>i)&1?a[0]+t.energy:a[0],(m>>i)&1?a[1]+t.value:a[1]],[0,0]);const best=Array.from({length:64},(_,i)=>i).filter(i=>sums(i)[0]<=s.budget).sort((a,b)=>sums(b)[1]-sums(a)[1])[0];for(let i=0;i<6;i++)if((best>>i)&1)act(i);act(6);}break;
   case "lab-neuron":{
    let target=null;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++)if(s.samples.every(p=>Number(a*p.x+b*p.y+c>=0)===p.label))target=[a,b,c];
    ok(!!target,"neuron solvable");for(let i=0;i<3;i++){const delta=target[i]-s.weights[i];for(let j=0;j<Math.abs(delta);j++)act(2*i+Number(delta>0));}ok(s.loss===0,"classification error zero");act(6);break;}
   case "lab-spread":{
    let best=-1,pair=null;for(let a=0;a<8;a++)for(let b=a+1;b<8;b++){const active=new Set([a,b,...s.edges[a],...s.edges[b]]),value=[...active].reduce((n,i)=>n+s.weights[i],0);if(value>best){best=value;pair=[a,b];}}
    ok(best===s.optimal,"diffusion optimum");act(pair[0]);act(pair[1]);ok(s.value===best,"diffusion coverage");act(8);break;}
   case "lab-kinematics":{
    const dirs=[[1,0],[0,-1],[-1,0],[0,1]];let pair=null;for(let a=0;a<4;a++)for(let b=0;b<4;b++){const dir=(a+b)%4,end=dirs[a].map((v,i)=>3+2*v+dirs[dir][i]);if(dir===s.target.dir&&end.every((v,i)=>v===s.target.end[i]))pair=[a,b];}
    ok(!!pair,"reachable pose");for(let i=0;i<2;i++){const delta=(pair[i]-s.joints[i]+4)%4;for(let j=0;j<delta;j++)act(2*i+1);}ok(s.aligned,"pose aligned");act(4);break;}
   case "lab-filter":{
    let target=null;for(let a=0;a<=4;a++)for(let b=0;b<=4-a;b++){const c=4-a-b;if(s.target.every((v,i)=>v===a*s.signal[i]+b*s.signal[i+1]+c*s.signal[i+2]))target=[a,b,c];}
    ok(!!target,"filter solvable");for(let i=0;i<3;i++)for(let j=0;j<target[i];j++)act(2*i+1);ok(s.loss===0,"filter matched");act(6);break;}
   case "lab-track":while(s.status==="playing"){const v=Math.max(0,Math.min(4,2+s.targets[s.index]-s.position-s.disturbances[s.index]));act(v);}break;
   case "lab-register":{const x=s.shifted[0]%5-s.pattern[0]%5,y=Math.floor(s.shifted[0]/5)-Math.floor(s.pattern[0]/5);for(let i=0;i<Math.abs(x);i++)act(x>0?3:1);for(let i=0;i<Math.abs(y);i++)act(y>0?0:2);}break;
   case "lab-heat":while(s.status==="playing")act(s.choices.indexOf((s.grid[1]+s.grid[3]+s.grid[5]+s.grid[7])/4));break;
   case "lab-signal":while(s.status==="playing"){const diffs=s.traces.map(row=>row.reduce((v,x,i)=>v+Math.abs(x-s.reference[i]),0));act(diffs.indexOf(Math.min(...diffs)));}break;
   case "lab-fusion":while(s.status==="playing")act(s.targets.findIndex(([x,y])=>x===s.shape&&y===s.thermal));break;
   case "lab-classify":while(s.status==="playing")act(s.features[0]+2*s.features[1]>=s.threshold?1:0);break;
   case "lab-seq":while(s.status==="playing"){const pattern=[2,3].find(p=>s.symbols.every((x,i)=>x<0||s.symbols.every((y,j)=>j%p!==i%p||y<0||x===y)));ok(pattern,"deducible sequence");act(s.symbols.find((x,i)=>x>=0&&i%pattern===s.hole%pattern));}break;
   case "lab-parity":while(s.status==="playing")act(s.checks.reduce((v,x,i)=>v+x*(1<<i),0)-1);break;
   case "lab-assign":{const pp=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],c=p=>p.reduce((v,j,i)=>v+s.cost[i][j],0);pp.sort((a,b)=>c(a)-c(b));pp[0].forEach(act);act(3);}break;
   case "lab-route":{const queue=[[s.pos,[]]],seen=new Set([s.pos]);let path;while(queue.length){const [p,a]=queue.shift();if(p===s.exit){path=a;break;}for(let i=0;i<4;i++){const j=round.helpers.step(p,i);if(j>=0&&!s.grid[j]&&!seen.has(j)){seen.add(j);queue.push([j,[...a,i]]);}}}ok(path&&path.length<=s.budget,"reachable research route");path.forEach(act);}break;
   case "lab-cache":while(s.status==="playing"){const hit=s.slots.indexOf(s.requests[s.index]),empty=s.slots.indexOf(null);if(hit>=0)act(hit);else if(empty>=0)act(empty);else{const rest=s.requests.slice(s.index+1),next=s.slots.map(p=>{const i=rest.indexOf(p);return i<0?Infinity:i;});act(next[0]>=next[1]?0:1);}}break;
   case "club-snake":{while(s.status==="playing"){const blocked=new Set(s.snake.slice(1)),queue=[[s.snake[0],[]]],seen=new Set([s.snake[0]]);let route;while(queue.length){const [p,a]=queue.shift();if(p===s.food){route=a;break;}for(let d=0;d<4;d++){const j=round.helpers.step(p,d);if(j>=0&&!blocked.has(j)&&!seen.has(j)){seen.add(j);queue.push([j,[...a,d]]);}}}ok(route&&route.length,"snake food reachable");route.forEach(act);}break;}
   case "club-balance":while(s.status==="playing")act(Math.max(0,Math.min(2,1-s.value-s.drift)));break;
   case "club-cipher":{const all=[];for(let a=0;a<6;a++)for(let b=0;b<6;b++)for(let c=0;c<6;c++)if(a!==b&&a!==c&&b!==c)all.push([a,b,c]);let pool=all.slice();const clue=(x,y)=>{const exact=x.filter((v,i)=>v===y[i]).length;return exact+":"+ (x.filter(v=>y.includes(v)).length-exact);};while(s.status==="playing"){ok(pool.length>0,"cipher candidate pool");let best=pool[0],min=Infinity;for(const guess of pool){const buckets=new Map();for(const candidate of pool){const k=clue(guess,candidate);buckets.set(k,(buckets.get(k)||0)+1);}const worst=Math.max(...buckets.values());if(worst<min){min=worst;best=guess;}}best.forEach(act);act(7);const h=s.history[s.history.length-1];pool=pool.filter(candidate=>clue(best,candidate)===h.exact+":"+h.present);}break;}
   case "club-goal":while(s.status==="playing")act((round.helpers.keeperLane()+1)%3);break;
   case "club-mix":for(let i=0;i<4;i++)while(s.status==="playing"&&s.levels[i]!==s.target[i])act(i*2+(s.levels[i]<s.target[i]?1:0));break;
   case "club-editor":for(let i=0;i<5;i++)act(i);break;
   case "club-spot":s.differences.forEach(act);break;
   case "club-debug":for(const i of s.scramble.slice())if(s.status==="playing")act(i);break;
   case "club-sorteco":while(s.status==="playing")act(s.items[s.attempts][1]);break;
   case "club-tictac":{const winner=round.helpers.winner;function minimax(board,turn){const w=winner(board);if(w)return w===1?1:w===2?-1:0;const vals=[];for(let i=0;i<9;i++)if(!board[i]){const b=board.slice();b[i]=turn;vals.push(minimax(b,3-turn));}return turn===1?Math.max(...vals):Math.min(...vals);}while(s.status==="playing"){let best=-1,score=-Infinity;for(let i=0;i<9;i++)if(!s.board[i]){const b=s.board.slice();b[i]=1;const x=minimax(b,2);if(x>score){best=i;score=x;}}ok(best>=0,"tictactoe playable");act(best);}break;}
  }
  ok(s.status==="won","win "+g.id);ok(!round.action(0),"no post-win action");round.abort();ok(s.status==="won","cannot overwrite win");
 };
 ok(A.games.length===382,"382 games");ok(new Set(A.games.filter(g=>!g.room.startsWith("outdoor:")).map(g=>g.room)).size===8,"8 indoor rooms");ok(A.games.filter(g=>!g.club&&!g.lab&&g.room.startsWith("outdoor:")).length===8,"8 outdoor stations");
 ok(A.clubs.length===46,"46 clubs");ok(A.clubs.every(c=>c.games.length===2&&c.games.every(g=>A.byId.get(g.id)?.club===c.id)),"two games per club");ok(A.clubs.filter(c=>c.precision==="fair").length===28,"unverified fair entries");
 ok(A.labs.length===261,"261 research lab records");ok(new Set(A.labs.map(l=>l.department[0])).size===19,"19 departments");ok(A.labs.filter(l=>l.precision==="hub").length===45,"45 department hubs");ok(A.labs.every(l=>A.byId.get(l.game.id)?.lab===l.id&&A.byId.get(l.game.id)?.site===l.site&&l.source.startsWith("https://")&&l.name.length===2),"lab game and source mapping");
 ok(new Set(A.clubs.map(c=>c.id)).size===A.clubs.length,"unique club IDs");ok(A.labs.slice(235).every(l=>l.source.startsWith("https://")&&(!l.homepage||["read","partial","unavailable"].includes(l.homepageStatus))),"additional lab evidence");ok(new Set(A.labs.map(l=>l.id)).size===A.labs.length,"unique lab IDs");ok(new Set(A.games.map(g=>g.id)).size===A.games.length,"unique game IDs");ok(A.labs.slice(148,235).every(l=>l.homepage?.startsWith("https://")&&["read","partial","unavailable"].includes(l.homepageStatus)),"new homepage evidence");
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

{

 // Execute the actual redraw path with a DOM fixture: removing a focused node
 // returns focus to the document, as it does in a browser.
 const source=read("campus-arcade.js");
 const start=source.indexOf(" function redrawBoard("),end=source.indexOf(" function draw(",start);
 const actual=new Function("document","draw",source.slice(start,end)+";return redrawBoard;");
 function verifyBoardFocus(make){
  const assert=require("node:assert/strict");
  const document={activeElement:null},outside={id:"outside"};
  const run=(active,disabled,expected)=>{
   const before=[{},{},{}],after=disabled.map((d,i)=>({disabled:d,focus(options){assert.equal(options.preventScroll,true);document.activeElement=this;},i}));
   document.activeElement=active===-1?outside:before[active];
   let current=before,draws=0;
   const board={querySelectorAll(selector){assert.equal(selector,"button");return current;},replaceChildren(){if(current.includes(document.activeElement))document.activeElement=null;current=[];}};
   const draw=()=>{draws++;current=after;};
   make(document,draw)(board,{}, {},false);
   assert.equal(draws,1);
   assert.equal(document.activeElement,expected===-1?outside:expected===null?null:after[expected]);
  };
  run(1,[false,false,false],1);
  run(1,[false,true,false],2);
  run(2,[false,true,true],0);
  run(-1,[false,false,false],-1);
  run(1,[true,true,true],null);
  run(1,[],null);
  return 6;
 }
 console.log("Arcade keyboard focus:",verifyBoardFocus(actual),"scenarios passed");

}
