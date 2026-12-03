// KAIST lists the north cafeteria and food court together at street level in N11.
// The counters and tables represent their public dining area within the mapped east wing.
export default function furnishKaimaru({box,glass,sign}) {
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
  for(const d of [14.2,17.5,20.8,24.1,27.4,30.6]){
    box(8.42,3.00,d,.16,.035,.16,'#efe9d6');
    // Full-height window returns and a continuous sill along the deep seating bay.
    box(15.19,1.61,d,.075,1.82,2.47,'#839999');
    box(15.14,1.13,d,.059,.052,2.42,'#acb6ab');
    box(15.14,1.63,d,.059,1.79,.041,'#acb6ab');
    box(15.11,.70,d,.21,.077,2.65,'#9c9b85');
  }
}
