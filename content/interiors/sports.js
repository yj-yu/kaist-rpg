// KAIST's ground-floor main arena and Gansam's published interior photograph
// inform the maple floor, coloured stands, clerestory, trusses and concourse.
export default function furnishSports({box,glass,sign}) {
  const metal='#929e99',oak='#b99565',teal='#3a615f';
  for(const side of [-1,1]){
    glass(side*3.055,1.12,.02,3.72,2.15);
    for(const u of [2.45,3.70])box(side*u,1.49,.015,.043,2.96,.092,metal);
  }
  glass(0,2.62,.02,9.82,.63);
  // The concourse stays under the low porch before it opens into the high hall.
  box(0,3.08,2.15,9.9,.16,4.3,'#aeb7ae');
  box(0,6.1,.06,9.9,6.2,.12,'#b7c1b9');
  for(const x of [-3.18,3.18])for(const d of [1.0,3.35]){
    box(x,2.94,d,.19,.11,1.35,'#65726c');
    box(x,2.875,d,.12,.023,1.27,'#ede9d1');
  }
  for(const d of [2.57,4.47]){
    box(-4.43,.21,d,.62,.41,.077,'#697872');
    box(-4.77,.60,d,.055,.66,.069,'#697872');
  }
  for(const off of [-.235,0,.235])box(-4.43+off,.453,3.53,.215,.088,2.43,oak);
  for(const y of [.68,.875])box(-4.79,y,3.53,.08,.15,2.42,oak);

  // A central viewing rail keeps a clear passage around either end to the sideline.
  const barrier=6.24;
  box(-11.425,.14,barrier,27.35,.28,.13,'#a5afa9');
  box(-11.425,1.08,barrier,27.35,.065,.084,metal);
  const bays=18,pitch=27.35/bays;
  for(let i=0;i<=bays;i++){
    const x=-25.1+i*pitch;
    box(x,.60,barrier,.052,.96,.066,'#697b73');
    if(i<bays)glass(x+pitch/2,.64,barrier+.025,pitch-.07,.77);
  }
  box(.68,1.40,barrier,2.90,1.0,.09,teal);
  sign('주경기장',.68,1.58,barrier-.055,2.35,.31,{ink:'#f1f0db',paper:null});
  sign('코트 출입  →',.68,1.23,barrier-.055,2.31,.20,{ink:'#dde5d7',paper:null});

  // A regulation 28 x 15 m court, plus run-off to the walls and the first stand.
  const cx=-10.8,cd=15.95;
  box(cx,.017,cd,32.4,.034,18.1,'#c19e6f');
  for(let j=0;j<30;j++){
    const d=cd-8.75+j*.59;
    box(cx,.036,d,32.36,.005,.012,'#b79971');
    for(let x=cx-14+(j%3)*.87;x<cx+16;x+=3.44)box(x,.036,d+.28,.014,.005,.55,'#bba079');
  }
  function stripe(x1,d1,x2,d2,tint='#ece8d8',width=.052) {
    box((x1+x2)/2,.049,(d1+d2)/2,Math.hypot(x2-x1,d2-d1),.008,width,tint,Math.atan2(d2-d1,x2-x1));
  }
  function arc(x,d,r,a,b){
    const n=Math.ceil(Math.abs(b-a)*r/.35);
    for(let i=0;i<n;i++){
      const lo=a+(b-a)*i/n,hi=a+(b-a)*(i+1)/n;
      stripe(x+r*Math.cos(lo),d+r*Math.sin(lo),x+r*Math.cos(hi),d+r*Math.sin(hi));
    }
  }
  for(const dir of [-1,1]){
    const end=cx+dir*14,basket=end-dir*1.575,throwX=end-dir*5.8;
    stripe(cx-14,cd+dir*7.5,cx+14,cd+dir*7.5);
    stripe(end,cd-7.5,end,cd+7.5);
    for(const s of [-1,1])stripe(end,cd+s*2.45,throwX,cd+s*2.45);
    stripe(throwX,cd-2.45,throwX,cd+2.45);
    arc(throwX,cd,1.8,dir<0?-Math.PI/2:Math.PI/2,dir<0?Math.PI/2:1.5*Math.PI);
    const angle=Math.asin(6.60/6.75),start=dir<0?-angle:Math.PI-angle;
    arc(basket,cd,6.75,start,start+2*angle);
    const x3=basket-dir*Math.sqrt(6.75**2-6.6**2);
    for(const s of [-1,1])stripe(end,cd+s*6.6,x3,cd+s*6.6);
    // Cantilever post behind the baseline, regulation rim and transparent backboard.
    const post=end+dir*1.99,board=end-dir*1.20;
    box(post,.98,cd,.71,1.96,1.06,teal);
    box(post,2.64,cd,.20,1.36,.20,'#8e9990');
    box((post+board)/2,3.28,cd,Math.abs(post-board),.15,.20,'#8e9990');
    glass(board,3.50,cd,1.80,1.05,Math.PI/2);
    for(const y of [2.975,4.025])box(board,y,cd,.07,.052,1.80,'#e5e4d8');
    for(const s of [-1,1]){
      box(board,3.50,cd+s*.90,.07,1.05,.052,'#e5e4d8');
      box(board-dir*.05,3.34,cd+s*.29,.04,.44,.028,'#eeeadb');
    }
    for(const y of [3.12,3.56])box(board-dir*.05,y,cd,.04,.029,.60,'#eeeadb');
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
      const vx=Math.cos(a),vd=Math.sin(a),wx=Math.cos(b),wd=Math.sin(b);
      box(basket+.115*(vx+wx),3.05,cd+.115*(vd+wd),.093,.035,.025,'#b65e34',Math.atan2(wd-vd,wx-vx));
      if(i%2===0)box(basket+.197*vx,2.91,cd+.197*vd,.016,.25,.016,'#e6e0c9');
    }
  }
  stripe(cx,cd-7.5,cx,cd+7.5);arc(cx,cd,1.8,0,Math.PI*2);

  // Coloured seat blocks terrace up from the far side of the playing floor.
  for(let row=0;row<6;row++){
    const d=26.88+row*.82,top=.32+row*.39;
    box(-11.05,top/2,d,30.5,top,.84,'#b4b8ae');
    for(let i=0;i<40;i++){
      if(i===11 || i===28)continue;
      const x=-25.75+i*.75;
      const c=['#c9a346','#c18b42','#a96250','#56849a'][Math.floor(i/10)];
      box(x,top+.15,d,.49,.09,.40,c);
      box(x,top+.30,d+.178,.49,.33,.065,c);
    }
  }
  // The university's arena photo shows a maple stage under a deep striped proscenium.
  // It occupies the wall beside the low concourse, with the sideline circulation in front.
  const stageX=-15.65,stageD=4.41,wood='#b28e60';
  box(stageX,.27,stageD+.15,18.35,.54,.53,wood);
  box(stageX,.56,stageD+.17,18.48,.052,.55,'#c7a875');
  for(let i=0;i<9;i++){
    const y=.80+i*.44;
    box(stageX,y,stageD,18.42,.44,.12,i%2===0?'#b79668':'#c3a477');
  }
  box(stageX,2.70,stageD+.09,10.60,1.73,.08,'#e5debd');
  sign('류근철 스포츠컴플렉스',stageX,2.78,stageD+.15,8.70,.58,
    {ink:'#477593',paper:null},Math.PI);
  sign('KAIST',stageX,2.24,stageD+.15,4.12,.29,{ink:'#5c83a1',paper:null},Math.PI);
  for(let i=0;i<7;i++)box(stageX,4.86+i*.45,stageD+.10,19.20,.449,.37,i%2?'#d7c4a3':'#c7ac86');
  for(const side of [-1,1])for(let i=0;i<10;i++){
    box(stageX+side*9.05,.69+i*.44,stageD+.12,1.07,.44,.42,i%2?'#ceb793':'#b99569');
  }

  // Cantilevered galleries sit above the circulation strip behind each basket.
  for(const [edge,dir] of [[-29,1],[7.3,-1]]){
    box(edge+dir*1.08,3.52,17.59,2.16,.43,23.1,'#d3cdb5');
    for(let row=0;row<3;row++){
      const x=edge+dir*(1.77-row*.65),top=3.77+row*.40;
      box(x,top-.11,17.59,.67,.22,22.95,'#b5b2a5');
      for(let seat=0;seat<32;seat++){
        if(seat===10 || seat===21)continue;
        const d=6.91+seat*.70;
        const tone=row%2?'#c7823b':'#bb793a';
        box(x,top+.19,d,.36,.075,.44,tone);
        box(x-dir*.158,top+.31,d,.062,.296,.44,tone);
      }
    }
    for(const h of [3.89,4.34])box(edge+dir*2.16,h,17.59,.065,.059,23.06,metal);
    for(let i=0;i<15;i++)box(edge+dir*2.15,4.06,6.08+i*1.64,.055,.67,.055,metal);
    for(const d of [8.15,13.47,20.6,25.9]){
      box(edge+dir*.052,1.22,d,.096,2.43,1.42,'#959d92');
      box(edge+dir*.109,1.19,d,.041,2.34,1.30,'#768780');
      box(edge+dir*.136,1.35,d,.015,1.59,1.00,'#687e78');
    }
  }
  // High clerestory panes behind the stands and transverse roof trusses.
  for(let i=0;i<14;i++){
    const x=-27.68+i*2.55;
    box(x,5.95,31.72,2.37,2.15,.07,'#9eb5b3');
    box(x,5.96,31.66,2.36,.056,.066,metal);
  }
  for(let x=-28.3;x<7;x+=.83)box(x,9.08,17.99,.10,.23,26.96,'#b3a489');
  for(const d of [6.2,12.2,18.2,24.2,30.2]){
    for(const y of [8.40,9.02])box(-10.85,y,d,36.12,.10,.14,metal);
    for(let j=0;j<18;j++){
      const x=-27.85+j*2.0;
      box(x,8.70,d,.077,.68,.10,metal);
      // Alternating diagonal webs tie the upper and lower chords together.
      box(x+1,8.71,d,Math.hypot(2,.62),.082,.105,metal,0,(j%2?-1:1)*Math.atan2(.62,2));
    }
    for(const x of [-24,-11,2]){
      box(x,8.28,d,.94,.16,.32,'#75847a');
      box(x,8.182,d,.86,.046,.28,'#e6e3c9');
    }
  }
}
