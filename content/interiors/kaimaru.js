// KAIST lists the north cafeteria and food court together at street level in N11.
// The counters and tables represent their public dining area within the mapped east wing.
export default function furnishKaimaru({box,glass,sign,picture,solid}) {
  const steel='#a2aba3';
  for(const side of [-1,1])glass(side*2.62,1.09,.025,1.39,2.04);
  glass(0,2.59,.023,6.64,.79);
  for(const u of [-1.88,0,1.88])box(u,2.60,.018,.05,.79,.09,steel);

  // White two-tops and green, red and dark chairs follow the university's food-court photographs.
  const shells=['#6c8652','#a0473e','#393e3e'];
  function diningTable(x,d,row,i){
    box(x,.75,d,.86,.063,1.57,'#ece9e1');
    for(const dz of [-.56,.56]){
      box(x,.365,d+dz,.078,.72,.078,'#858b81');
      box(x,.038,d+dz,.62,.052,.09,'#797f76');
    }
    for(const edge of [-1,1])for(const [j,seat] of [-.40,.40].entries()){
      const cx=x+edge*.69,cz=d+seat,tint=shells[(row+i+j+(edge>0?1:0))%3];
      box(cx,.444,cz,.38,.052,.38,tint);
      box(cx+edge*.18,.605,cz,.046,.33,.38,tint);
      for(const dz of [-.137,.137])for(const dx of [-.13,.13])
        box(cx+dx,.21,cz+dz,.03,.39,.03,'#73796e');
    }
  }
  for(const [row,x] of [-3.35,3.35].entries())
    for(const [i,d] of [2.75,6.15].entries())diningTable(x,d,row,i);
  for(const [row,x] of [3.40,6.24,10.61,13.45].entries())
    for(const [i,d] of [15.9,19.3,22.7,26.1].entries())diningTable(x,d,row,i);

  // A clear cross aisle takes diners around the mapped corner into the deeper hall.
  // A wall sign can be read before turning, with a separate tray-return rail on the left.
  box(-1.86,1.66,13.15,5.57,1.30,.11,'#81947c');
  sign('카이마루  │  식당 홀   →',-1.86,1.77,13.083,4.95,.42,{ink:'#f4f1df',paper:null});
  sign('배식대  ·  푸드코트',-1.86,1.35,13.083,3.41,.22,{ink:'#e2e7d6',paper:null});
  box(-5.00,.50,10.75,.96,.99,2.84,'#9e937c');
  box(-4.94,1.02,10.75,1.01,.072,2.97,steel);
  for(const d of [9.97,10.76,11.53]){
    box(-4.84,1.08,d,.62,.044,.60,'#677870');
    box(-4.83,1.11,d,.46,.030,.43,'#515e53');
  }

  // The central aisle opens onto a customer-side service apron across the back.
  // Keep counter coordinates local so the guard, pans and menus stay together.
  const counterX=8.43, counterD=30.64;
  function counterBox(x,y,d,...args){box(counterX+x,y,counterD+d,...args);}
  counterBox(0,.48,0,12.56,.95,.84,'#ac8860');
  for(let x=-6.16;x<6.2;x+=.36)counterBox(x,.48,-.43,.019,.85,.018,'#957757');
  counterBox(0,.094,-.42,12.61,.17,.08,'#70776d');
  counterBox(0,.99,0,12.60,.10,.90,steel);
  for(const x of [-4.5,-3.35,-2.20,-1.05,.1,1.25]){
    counterBox(x,1.057,0,1.0,.049,.51,'#d1d1be');
    counterBox(x,1.085,0,.87,.021,.42,'#748479');
  }
  for(const x of [-5.14,-1.66,1.85]){
    counterBox(x,1.28,-.24,.044,.56,.05,'#8b978c');
    counterBox(x,1.55,-.13,.045,.052,.26,'#8b978c');
  }
  glass(counterX-1.64,1.35,counterD-.23,6.94,.37);
  counterBox(-1.64,1.55,-.21,7.01,.045,.075,'#a9b0a4');
  for(const x of [3.93,5.06])for(let i=0;i<6;i++)
    counterBox(x,1.062+i*.027,-.04,.72,.023,.48,'#d1c9aa');
  // Open shop fronts have luminous menu panels over the pass, each set into a different fascia.
  // The former end of the small interior is now a freestanding service wall:
  // customers reach the western hall along its right-hand side.
  box(counterX,1.50,32.68,12.75,3.0,.16,'#cfc7b4');
  solid(2.04,14.82,32.60,32.76);
  const fronts=[
    {name:'북측 카페테리아',tint:'#779957',ink:'#f5f3e6',items:['식단 안내','배식']},
    {name:'카이마루',tint:'#ded9c7',ink:'#596355',items:['한식','식사']},
    {name:'푸드코트',tint:'#67513e',ink:'#f4e8c9',items:['주문','수령']}
  ];
  fronts.forEach(({name,tint,ink,items},i)=>{
    const x=counterX+(i-1)*4.28,d=32.49;
    box(x,2.56,d,4.26,.70,.13,tint);
    sign(name,x,2.62,d-.082,2.19,.32,{ink,paper:null});
    box(x,1.58,d,4.14,1.18,.07,'#a3aba4');
    box(x,1.87,d-.08,4.06,.50,.09,'#59615c');
    for(const [j,label] of items.entries()){
      const mx=x+(-.77+j*1.54);
      box(mx,1.87,d-.146,1.42,.40,.044,'#d8dfd4');
      sign(label,mx,1.89,d-.18,.94,.18,{ink:'#47595a',paper:null});
    }
    for(const off of [-.94,-.31,.73]){
      box(x+off,1.20,d-.22,.51,.38,.39,'#76837d');
      box(x+off,1.26,d-.423,.39,.18,.019,'#525e59');
    }
  });
  // The ceiling in the dining photographs has fans of fluorescent strips and recessed spots.
  const lightBanks=[[-3.40,2.22],[3.40,2.22],[.1,9.72],[9.25,10.28],
    [4.3,15.55],[12.35,15.55],[4.3,22.22],[12.35,22.22],[4.3,28.4],[12.35,28.4]];
  for(const [x,d] of lightBanks)for(let i=-2;i<=2;i++){
    const angle=(x<8?-1:1)*i*.13;
    box(x+i*.31,2.987,d,.105,.066,1.76,'#989d93',angle);
    box(x+i*.31,2.94,d,.074,.032,1.68,'#f6f1df',angle);
  }
  // An interior glazed screen separates seated diners from the route past the counter.
  // The opening at its south end and the clear cross aisle at 28 m carry through to the other wing.
  for(const d of [14.2,17.5,20.8,24.1]){
    box(8.42,3.00,d,.16,.035,.16,'#efe9d6');
    box(15.19,.41,d,.15,.82,3.29,'#aaa391');
    box(15.19,2.82,d,.15,.42,3.29,'#c5beac');
    glass(15.19,1.72,d,3.18,1.76,Math.PI/2);
    box(15.19,1.74,d-1.60,.09,1.91,.06,steel);
    box(15.19,1.14,d,.09,.05,3.24,steel);
    box(15.19,.84,d,.22,.068,3.29,'#9c9b85');
    solid(15.115,15.265,d-1.65,d+1.65);
  }

  // A water and condiment station occupies the passage outside the dining screen.
  box(20.91,.48,19.1,.86,.96,4.90,'#a89d86');
  box(20.91,1.005,19.10,.94,.073,4.98,steel);
  for(const d of [17.82,19.10,20.38]){
    box(20.93,1.27,d,.60,.49,.58,'#818e86');
    box(20.61,1.30,d,.046,.29,.46,'#465856');
    box(20.58,1.36,d,.056,.068,.14,'#aab3a6');
    box(20.57,1.12,d,.12,.044,.41,steel);
  }
  solid(20.42,21.39,16.59,21.61);
  box(18.73,2.82,34.4,4.35,.38,.10,'#6e836c');
  sign('북측 카페테리아  ↑',18.73,2.82,34.333,3.86,.23,{ink:'#f0f1db',paper:null});

  // The broad western hall opens beyond the mapped elbow. Dining islands use
  // continuous white tops and paired-bench seats as in KAIST's meal-service photos.
  function communalTable(x,d,row){
    box(x,.747,d,1.02,.067,3.65,'#ebe9dc');
    for(const dz of [-1.22,1.22]){
      box(x,.37,d+dz,.105,.72,.105,steel);
      box(x,.04,d+dz,.79,.06,.15,'#70796e');
    }
    for(const side of [-1,1]){
      const sx=x+side*.90,col=shells[(row+(side>0?1:0))%shells.length];
      box(sx,.44,d,.37,.075,3.27,col);
      for(const dz of [-1.18,1.18]){
        box(sx,.21,d+dz,.11,.41,.085,'#758175');
        box(sx,.045,d+dz,.35,.05,.16,'#758175');
      }
      box(sx+side*.16,.62,d,.053,.28,3.26,col);
    }
    solid(x-1.10,x+1.10,d-1.83,d+1.83);
  }
  const tableColumns=[-20.4,-15.2,-10.1,-5,5.2,10.45,15.8,20.75];
  for(const [j,x] of tableColumns.entries())for(const d of [47.4,54.1,63.3,70.2])communalTable(x,d,j);
  // Central and transverse aisles stay clear all the way to the meal counters.
  // Thin strips break up the large ceiling into the repeated light banks in the reference.
  for(const x of [-21.4,-12.5,-4.6,4.6,12.5,20.3])for(const d of [46.6,53.8,62.6,69.8,77.0]){
    for(const side of [-1,1]){
      box(x+side*.20,2.96,d,.10,.065,2.06,'#9c9f93',side*.085);
      box(x+side*.20,2.913,d,.071,.027,1.98,'#f1efdf',side*.085);
    }
  }
  // The university photographs show daylight at the dining perimeter. A continuous
  // high glazed strip sits inside the west wing's surveyed outer wall above the returns.
  const lite=document.createElement('canvas');lite.width=1024;lite.height=52;
  const gl=lite.getContext('2d'),daylight=gl.createLinearGradient(0,0,0,52);
  for(const [t,color] of [[0,'#c1d5da'],[.50,'#d1dcd3'],[.65,'#d7ded0'],[1,'#aab9a2']])daylight.addColorStop(t,color);
  gl.fillStyle=daylight;gl.fillRect(0,0,1024,52);
  picture(lite,-25.18,2.14,62.74,35.65,.95,Math.PI/2);
  for(const y of [1.63,2.64])box(-25.15,y,62.74,.16,.052,35.72,steel);
  for(let d=44.94;d<80.9;d+=2.97)box(-25.15,2.14,d,.14,.98,.054,steel);

  for(const [i,x] of [-14.7,-3.6,7.5].entries()){
    const d=80.25,w=9.55,finish=['#768e70','#b19976','#697875'][i];
    box(x,.48,d,w,.96,1.04,'#b09a78');
    box(x,.97,d,w+.14,.077,1.12,steel);
    box(x,.14,d-.546,w,.13,.068,'#818378');
    for(const off of [-3.50,-2.15,-.80,.55]){
      box(x+off,1.022,d,.96,.038,.61,'#d0d2be');
      box(x+off,1.048,d,.81,.018,.46,'#778880');
    }
    for(const off of [-4.34,-.86,1.45]){
      box(x+off,1.30,d-.30,.046,.61,.045,steel);
    }
    glass(x-1.45,1.37,d-.30,5.79,.38);
    box(x-1.45,1.588,d-.30,5.84,.041,.066,steel);
    for(let k=0;k<5;k++)box(x+3.15,1.036+.026*k,d-.03,.72,.020,.52,'#dfd9c4');
    box(x,1.46,83.65,w+.30,2.92,.21,'#ccc6b5');
    box(x,2.37,83.44,w+.26,.86,.21,finish);
    sign(['배식','북측 카페테리아','식기 수령'][i],x,2.40,83.31,6.25,.44,{ink:'#f4f0db',paper:null});
    const board=document.createElement('canvas');board.width=640;board.height=100;
    const ctx=board.getContext('2d'),labels=[['식판','수저','배식'],['밥','국','반찬'],['식판 수령','수저','식사 공간']][i];
    ctx.fillStyle='#d7d9ca';ctx.fillRect(0,0,640,100);
    labels.forEach((label,j)=>{
      const mx=14+j*211;ctx.fillStyle='#485952';ctx.fillRect(mx,8,192,84);
      ctx.fillStyle='#e6e8d8';ctx.fillRect(mx+5,13,182,74);
      ctx.strokeStyle='#73846e';ctx.lineWidth=3;ctx.beginPath();
      ctx.moveTo(mx+16,45);ctx.bezierCurveTo(mx+19,67,mx+53,67,mx+57,45);ctx.closePath();ctx.stroke();
      ctx.beginPath();ctx.moveTo(mx+17,42);ctx.lineTo(mx+58,42);ctx.stroke();
      ctx.fillStyle='#3d514b';ctx.font='600 22px system-ui,sans-serif';ctx.fillText(label,mx+69,54);
    });
    box(x,1.73,83.46,8.08,.95,.13,'#8a9486');
    picture(board,x,1.73,83.38,7.95,.84);
    solid(x-w/2-.07,x+w/2+.07,d-.56,83.79);
  }
  // Dish return is apart from the serving queue, so both the middle and end aisles connect.
  for(const d of [55.9,67.4]){
    box(-24.39,.55,d,.88,1.10,4.52,'#a69f8a');
    box(-24.37,1.14,d,.99,.083,4.64,steel);
    for(const dz of [-1.32,0,1.32]){
      box(-24.33,1.20,d+dz,.68,.039,.80,'#6d8177');
      box(-24.31,1.228,d+dz,.53,.026,.65,'#596b63');
    }
    solid(-24.89,-23.87,d-2.32,d+2.32);
  }
  sign('퇴식구',-25.10,1.91,55.9,2.44,.37,{ink:'#eef1df',paper:'#768976'},Math.PI/2);
  // A second waiting/return bench sits in the narrow service-side recess.
  box(24.6,.53,60.2,.72,1.06,5.3,'#a39780');
  box(24.6,1.10,60.2,.82,.08,5.4,steel);
  for(const d of [58.9,60.2,61.5])for(let i=0;i<6;i++)box(24.6,1.165+i*.027,d,.56,.02,.83,'#ddd6bd');
  solid(24.18,25.02,57.49,62.91);
}
