// KAIST lists the north cafeteria and food court together at street level in N11.
// The counters and tables represent their public dining area within the mapped east wing.
export default function furnishKaimaru({box,glass,sign}) {
  const warm='#b18c61',steel='#a2aba3',ink='#48514b';
  for(const side of [-1,1])glass(side*2.62,1.09,.025,1.39,2.04);
  glass(0,2.59,.023,6.64,.79);
  for(const u of [-1.88,0,1.88])box(u,2.60,.018,.05,.79,.09,steel);

  // White two-tops and green, red and dark chairs follow the university's food-court photographs.
  const shells=['#6c8652','#a0473e','#393e3e'];
  for(const side of [-1,1])for(const [row,u] of [2.65,4.54].entries()){
    const x=side*u;
    for(const [i,d] of [2.33,4.05].entries()){
      box(x,.75,d,.86,.063,1.57,'#ece9e1');
      for(const dz of [-.56,.56]){
        box(x,.365,d+dz,.078,.72,.078,'#858b81');
        box(x,.038,d+dz,.62,.052,.09,'#797f76');
      }
      for(const edge of [-1,1])for(const [j,seat] of [-.40,.40].entries()){
        const cx=x+edge*.69,cz=d+seat,tint=shells[(row+i+j+(edge===side?1:0))%3];
        box(cx,.444,cz,.38,.052,.38,tint);
        box(cx+edge*.18,.605,cz,.046,.33,.38,tint);
        for(const dz of [-.137,.137]){
          box(cx,.21,cz+dz,.03,.39,.03,'#73796e');
          box(cx+edge*.122,.21,cz+dz,.03,.39,.03,'#73796e');
        }
      }
    }
  }
  const counter=5.76;
  box(0,.48,counter,10.78,.95,.71,'#ac8860');
  for(let x=-5.2;x<5.3;x+=.36)box(x,.48,5.395,.019,.85,.018,'#957757');
  box(0,.094,5.385,10.85,.17,.08,'#70776d');
  box(0,.99,counter,10.86,.10,.76,steel);
  // Stainless pans, a tray rail and a clear sneeze guard mark the serving side.
  for(const x of [-3.72,-2.64,-1.56,-.48,.60]){
    box(x,1.057,counter,.92,.049,.49,'#d1d1be');
    box(x,1.085,counter,.82,.021,.40,'#748479');
  }
  for(const x of [-4.28,-1.66,1.12]){
    box(x,1.28,5.59,.044,.56,.05,'#8b978c');
    box(x,1.55,5.69,.045,.052,.26,'#8b978c');
  }
  glass(-1.58,1.35,5.61,5.37,.37);
  box(-1.58,1.55,5.62,5.45,.045,.075,'#a9b0a4');
  for(let i=0;i<6;i++)box(3.93,1.062+i*.027,5.71,.68,.023,.45,'#d1c9aa');
  // Open shop fronts have luminous menu panels over the pass, each set into a different fascia.
  const fronts=[
    {name:'북측 카페테리아',tint:'#779957',ink:'#f5f3e6',items:['식단 안내','배식']},
    {name:'카이마루',tint:'#ded9c7',ink:'#596355',items:['한식','식사']},
    {name:'푸드코트',tint:'#67513e',ink:'#f4e8c9',items:['주문','수령']}
  ];
  fronts.forEach(({name,tint,ink,items},i)=>{
    const x=(i-1)*3.54,d=6.60;
    box(x,2.56,d,3.52,.70,.13,tint);
    sign(name,x,2.62,d-.082,2.19,.32,{ink,paper:null});
    box(x,1.58,d,3.36,1.18,.07,'#a3aba4');
    box(x,1.87,d-.08,3.31,.50,.09,'#59615c');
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
  for(const x of [-3.91,3.91])for(let i=-2;i<=2;i++){
    const angle=(x<0?-1:1)*i*.13;
    box(x+i*.31,2.987,2.12,.105,.066,1.76,'#989d93',angle);
    box(x+i*.31,2.94,2.12,.074,.032,1.68,'#f6f1df',angle);
  }
  for(const x of [-4.5,-1.52,1.52,4.5])for(const d of [3.64,5.02])
    box(x,3.00,d,.14,.035,.14,'#efe9d6');
}
