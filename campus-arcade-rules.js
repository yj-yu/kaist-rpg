/* Indoor arcade: pure game rules. No DOM, frame loop or save access. */
(function(root){
"use strict";
const G=[
 ["hoops","sports","N3","🏀","스컴 자유투","Sports Complex free throws","막대가 골든존에 들어오면 슛! 7번 중 4골.","Shoot in the golden zone. Score 4 of 7.", "timing",16,4],
 ["shuttle","sports","N3","🏸","셔틀콕 리턴","Shuttlecock return","셔틀콕이 나타난 칸을 빠르게 눌러 10번 중 7번 반환.","Tap the shuttle's lane quickly. Return 7 of 10.", "reaction",16,4],
 ["memory","library","E9","🔐","기억 암호","Memory cipher","기호 순서를 보고 기억해 3단계 암호를 재현.","Watch and repeat the symbol sequence for 3 rounds.", "sequence",16,4],
 ["shelf","library","E9","📚","서가 정렬","Shelf sorting","섞인 책의 연도를 오래된 순서대로 3번 정렬.","Sort books by year, oldest first, for 3 rounds.", "sort",14,3],
 ["orders","kaimaru","N11","🍱","학식 주문왕","Cafeteria order rush","잠깐 나타난 주문의 재료 3개를 골라 4건 완성.","Remember the three ingredients and fill 4 orders.", "order",16,4],
 ["tray","kaimaru","N11","🍙","식판 캐치","Tray catch","식판을 좌우로 움직여 음식 그림을 받아라. 거위 칸은 피하기.","Move the tray to catch food icons. Avoid the goose lane.", "catch",16,4],
 ["maze","student-center","W2","🍕","거위 피자 미로","Goose pizza maze","화살표로 피자를 움직여 7×7 미로 탈출.","Use arrows to move the pizza through a 7×7 maze.", "maze",18,5],
 ["coffee","student-center","W2","☕","황금 커피 추출","Golden coffee extraction","추출 게이지의 좁은 황금 구간을 7회 중 4회 맞히기.","Hit the narrow extraction zone 4 times in 7 attempts.", "timing",14,3],
 ["papers","admin","E14","📋","문서 폭풍","Paperwork storm","모의 서류 10개를 행사, 학업, 생활로 분류. 8개 이상 성공.","Sort 10 mock documents into events, academics or life. Get 8 right.", "classify",12,3],
 ["pairs","dasom","W4-3","🧦","양말 짝맞추기","Sock matching","12장 카드에서 6쌍을 찾기. 14회 안에 완료.","Find 6 pairs among 12 cards within 14 attempts.", "pairs",16,4],
 ["flags","international-center","W2-1","🌏","세계축제 문양 기억","World festival symbols","서로 다른 문양 순서를 3단계 기억.","Remember the symbol order across 3 rounds.", "sequence",16,4],
 ["lights","museum","E9","✨","별빛 회로","Starlight circuit","한 칸을 누르면 그 칸과 상하좌우가 반전. 모든 별을 끄기.","Tap a tile to toggle it and its neighbors. Turn all stars off.", "lights",18,5],
 ["slide","museum","E9","🧩","과학 모자이크","Science mosaic","빈 칸 옆 조각을 옮겨 1~8을 순서대로 정렬.","Slide adjacent tiles into the gap to arrange 1 through 8.", "slide",18,5]
].map(([id,room,site,icon,ko,en,hko,hen,type,first,repeat])=>({id,room,site,icon,title:[ko,en],hint:[hko,hen],type,first,repeat}));
const BY=new Map(G.map(g=>[g.id,g]));
const shuffled=(xs,rng)=>{const a=xs.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const nums=n=>Array.from({length:n},(_,i)=>i);
const adj=(i,j,n=3)=>Math.abs(i%n-j%n)+Math.abs(Math.floor(i/n)-Math.floor(j/n))===1;
const symbols=["◆","●","▲","■","★","☀"];
const foods=["🍚","🥚","🥦","🍅","🍗","🍙"];
const docs=[
 [["축제 부스 신청","Festival booth form"],0],[["공연 참가 신청","Performance entry"],0],[["동아리 박람회 안내","Club fair notice"],0],[["수강 계획표","Course plan"],1],[["강의 노트","Lecture notes"],1],[["연구 제안서","Research proposal"],1],[["기숙사 입주 안내","Dorm move-in guide"],2],[["분실물 접수","Lost property form"],2],[["생활관 세탁 안내","Laundry guide"],2],[["체육대회 신청","Sports day entry"],0],[["시험 일정표","Exam timetable"],1],[["식당 이용 안내","Cafeteria guide"],2]
];
function create(id,rng=Math.random){
 const g=BY.get(id);if(!g)throw Error("Unknown arcade game "+id);
 const s={id,type:g.type,time:0,limit:45,status:"playing",score:0,goal:1,attempts:0,errors:0,revision:0,last:-100};
 const finish=win=>{if(s.status!=="playing")return;s.status=win?"won":"lost";s.revision++;};
 const rev=()=>s.revision++;
 const choose=n=>Math.floor(rng()*n);
 const nextSequence=()=>{s.sequence=Array.from({length:3+s.score+(id==="flags"?1:0)},()=>choose(symbols.length));s.index=0;s.revealUntil=s.time+2.8+s.score*.4;rev();};
 const nextOrder=()=>{s.order=shuffled(nums(6),rng).slice(0,3);s.selected=[];s.revealUntil=s.time+2.2;rev();};
 const nextSort=()=>{s.books=shuffled(nums(26).map(i=>1995+i),rng).slice(0,5);s.sorted=[];rev();};
 const nextLane=()=>{s.target=choose(3);s.goose=(s.target+1+choose(2))%3;s.roundStart=s.time;s.answered=false;rev();};
 const cross=i=>{for(let j=0;j<9;j++)if(i===j||adj(i,j))s.tiles[j]=1-s.tiles[j];};
 const makeMaze=()=>{
  const n=7,grid=Array(n*n).fill(1),visited=new Set([8]),stack=[8];grid[8]=0;
  while(stack.length){const i=stack[stack.length-1],x=i%n,y=Math.floor(i/n);const opts=[[2,0],[-2,0],[0,2],[0,-2]].map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>a>=1&&a<=5&&b>=1&&b<=5&&!visited.has(b*n+a));if(!opts.length){stack.pop();continue;}const [a,b]=opts[choose(opts.length)],j=b*n+a;grid[j]=grid[(i+j)/2]=0;visited.add(j);stack.push(j);}
  s.grid=grid;s.pos=8;s.exit=40;s.moves=0;s.goal=1;
 };
 switch(s.type){
  case "timing":s.goal=4;s.max=7;s.limit=28;s.period=id==="coffee"?1.65:1.85;s.low=id==="coffee"?.73:.62;s.high=id==="coffee"?.90:.90;break;
  case "reaction":case "catch":s.goal=7;s.max=10;s.limit=24;s.duration=s.type==="catch"?1.65:1.5;s.lane=1;nextLane();break;
  case "sequence":s.goal=3;s.limit=55;nextSequence();break;
  case "order":s.goal=4;s.limit=50;nextOrder();break;
  case "sort":s.goal=3;s.limit=45;nextSort();break;
  case "classify":s.goal=8;s.max=10;s.limit=35;s.docs=shuffled(nums(docs.length),rng).slice(0,10);break;
  case "pairs":s.goal=6;s.limit=60;s.cards=shuffled([...nums(6),...nums(6)],rng);s.matched=[];s.flipped=[];s.hideAt=0;break;
  case "maze":s.limit=50;makeMaze();break;
  case "lights":s.limit=55;s.tiles=Array(9).fill(0);s.moves=0;s.scramble=shuffled(nums(9),rng).slice(0,3+choose(3));s.scramble.forEach(cross);if(!s.tiles.some(Boolean)){cross(4);s.scramble.push(4);}break;
  case "slide":s.limit=75;s.tiles=[1,2,3,4,5,6,7,8,0];s.moves=0;s.scramble=[];let blank=8,prev=-1;for(let j=0;j<14;j++){const options=nums(9).filter(i=>i!==prev&&adj(i,blank));const i=options[choose(options.length)];s.scramble.push(blank);[s.tiles[blank],s.tiles[i]]=[s.tiles[i],0];prev=blank;blank=i;}if(s.tiles.every((v,i)=>v===(i+1)%9)){const i=nums(9).find(i=>adj(i,blank));s.scramble.push(blank);[s.tiles[blank],s.tiles[i]]=[s.tiles[i],0];}break;
 }
 function completeLane(){if(s.type==="catch"&&s.lane===s.target)s.score++;if(s.type==="catch"&&s.lane===s.goose)s.errors++;s.attempts++;if(s.score>=s.goal)finish(true);else if(s.attempts>=s.max||s.score+s.max-s.attempts<s.goal)finish(false);else nextLane();}
 function tick(dt){
  if(s.status!=="playing"||!Number.isFinite(dt)||dt<=0)return;
  s.time+=dt;
  if(s.time>=s.limit){finish(false);return;}
  if((s.type==="reaction"||s.type==="catch")&&s.time-s.roundStart>=s.duration)completeLane();
  if(s.type==="pairs"&&s.flipped.length===2&&s.hideAt&&s.time>=s.hideAt){s.flipped=[];s.hideAt=0;rev();}
 }
 function mistake(reset){s.errors++;if(s.errors>=3)finish(false);else if(reset)reset();else rev();}
 function action(v){
  if(s.status!=="playing"||!Number.isInteger(v))return false;
  switch(s.type){
   case "timing":if(v!==0||s.time-s.last<.30)return false;s.last=s.time;s.attempts++;{const p=(s.time/s.period)%1;if(p>=s.low&&p<=s.high)s.score++;}if(s.score>=s.goal)finish(true);else if(s.attempts>=s.max||s.score+s.max-s.attempts<s.goal)finish(false);else rev();break;
   case "reaction":if(v<0||v>2||s.answered||s.time-s.roundStart<.12)return false;s.answered=true;if(v===s.target&&s.time-s.roundStart<=1.15)s.score++;if(s.score>=s.goal)finish(true);else rev();break;
   case "catch":if(v<0||v>2)return false;s.lane=v;rev();break;
   case "sequence":if(s.time<s.revealUntil||v<0||v>=6)return false;if(v!==s.sequence[s.index]){mistake(nextSequence);break;}s.index++;if(s.index===s.sequence.length){s.score++;if(s.score===s.goal)finish(true);else nextSequence();}else rev();break;
   case "order":if(s.time<s.revealUntil||v<0||v>=6||s.selected.includes(v))return false;if(!s.order.includes(v)){mistake(nextOrder);break;}s.selected.push(v);if(s.selected.length===3){s.score++;if(s.score===s.goal)finish(true);else nextOrder();}else rev();break;
   case "sort":if(v<0||v>=5||s.sorted.includes(v))return false;{const left=nums(5).filter(i=>!s.sorted.includes(i));const best=left.reduce((a,b)=>s.books[a]<s.books[b]?a:b);if(v!==best){mistake(nextSort);break;}}s.sorted.push(v);if(s.sorted.length===5){s.score++;if(s.score===s.goal)finish(true);else nextSort();}else rev();break;
   case "classify":if(v<0||v>2)return false;if(v===docs[s.docs[s.attempts]][1])s.score++;s.attempts++;if(s.score>=s.goal)finish(true);else if(s.attempts>=s.max||s.score+s.max-s.attempts<s.goal)finish(false);else rev();break;
   case "pairs":if(v<0||v>=12||s.matched.includes(v)||s.flipped.includes(v)||s.flipped.length===2)return false;s.flipped.push(v);if(s.flipped.length===2){s.attempts++;const [a,b]=s.flipped;if(s.cards[a]===s.cards[b]){s.matched.push(a,b);s.flipped=[];s.score++;if(s.score===6)finish(true);}else{s.hideAt=s.time+.75;}if(s.status==="playing"&&s.attempts>=14)finish(false);}rev();break;
   case "maze":{const n=7,x=s.pos%n,y=Math.floor(s.pos/n),d=[[0,-1],[1,0],[0,1],[-1,0]][v];if(!d)return false;const a=x+d[0],b=y+d[1],i=b*n+a;if(a<0||a>=n||b<0||b>=n||s.grid[i])return false;s.pos=i;s.moves++;if(i===s.exit){s.score=1;finish(true);}else rev();break;}
   case "lights":if(v<0||v>=9)return false;cross(v);s.moves++;if(!s.tiles.some(Boolean)){s.score=1;finish(true);}else if(s.moves>=14)finish(false);else rev();break;
   case "slide":{const blank=s.tiles.indexOf(0);if(v<0||v>=9||!adj(v,blank))return false;[s.tiles[blank],s.tiles[v]]=[s.tiles[v],0];s.moves++;if(s.tiles.every((n,i)=>n===(i+1)%9)){s.score=1;finish(true);}else if(s.moves>=70)finish(false);else rev();break;}
  }
  return true;
 }
 return {game:g,state:s,tick,action,abort:()=>finish(false)};
}
// First win per game, then up to two repeat rewards per simulated day; 30 repeat XP/day total.
function reward(ledger,id,day){
 const g=BY.get(id);if(!g||!Number.isSafeInteger(day)||day<0)return {xp:0,ledger};
 const prev=ledger&&typeof ledger==="object"?ledger:{};
 const d=Math.max(day,Number.isSafeInteger(prev.day)?prev.day:0);
 const l={day:d,repeatXP:d===prev.day?Math.max(0,Number(prev.repeatXP)||0):0,repeats:d===prev.day?{...prev.repeats}:{},clears:{...prev.clears}};
 const first=!l.clears[id];l.clears[id]=(Number(l.clears[id])||0)+1;
 let xp=0;if(first)xp=g.first;
 else if((l.repeats[id]||0)<2&&l.repeatXP+g.repeat<=30){xp=g.repeat;l.repeats[id]=(l.repeats[id]||0)+1;l.repeatXP+=xp;}
 return {xp,ledger:l,first};
}
root.KaistArcadeRules={games:G,byId:BY,create,reward,symbols,foods,docs,adj};
})(typeof window==="undefined"?globalThis:window);
