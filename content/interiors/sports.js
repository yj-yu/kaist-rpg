// KAIST's ground-floor main arena and Gansam's published interior photograph
// inform the maple floor, coloured stands, clerestory, trusses and concourse.
export default function furnishSports({box,glass,sign,picture,solid}) {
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
    // The lower gallery wall now leads through to the rest of the enclosed ground floor.
    // Leave a pair of full-height paths under the cantilever behind each baseline.
    for(const [a,b] of [[6.04,7.02],[9.28,19.45],[21.75,29.14]]){
      box(edge,1.68,(a+b)/2,.19,3.36,b-a,'#c5c8b8');
      solid(edge-.095,edge+.095,a,b);
    }
    for(const d of [8.15,20.60]){
      box(edge,2.87,d,.22,1.04,2.30,'#d3cdb5');
      for(const s of [-1,1])box(edge,1.15,d+s*1.13,.24,2.30,.058,metal);
    }
  }
  // An actual wall backs the raised seating and supports its high windows.
  // The public circulation wraps around both ends to the rooms on the other side.
  box(-11.05,4.60,31.79,30.50,9.20,.14,'#bcc4b8');
  solid(-26.30,4.20,31.72,31.86);
  // High clerestory panes behind the stands and transverse roof trusses.
  for(let i=0;i<12;i++){
    const x=-25.06+i*2.54;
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

  // KAIST lists both table tennis and the martial-arts/gymnastics studio on this floor.
  // Their equipment and studio finishes follow its official facility photographs.
  const courtLeft=-56.5,courtRight=-32.25;
  box((courtLeft+courtRight)/2,.012,16.55,courtRight-courtLeft,.024,25.70,'#9caaa1');
  for(const x of [-50.6,-38.7])for(const d of [8.5,16.7,24.9]){
    // A 2.74 x 1.525 m folding table with two 76 cm-high playing halves.
    for(const side of [-1,1]){
      box(x,.745,d+side*.688,1.525,.032,1.365,'#356972');
      box(x,.705,d+side*.687,1.50,.062,1.36,'#446164');
      box(x,.767,d+side*1.36,1.515,.008,.018,'#eeecdd');
      box(x,.767,d+side*.69,.016,.008,1.35,'#eeecdd');
      for(const u of [-.64,.64]){
        box(x+u,.368,d+side*.99,.043,.70,.045,'#535b56');
        box(x+u,.048,d+side*.99,.073,.078,.12,'#55574f');
      }
    }
    for(const u of [-.75,.75]){
      box(x+u,.767,d,.018,.008,2.73,'#eeecdd');
      box(x+u*1.13,.814,d,.028,.222,.028,'#606b65');
    }
    box(x,.838,d,1.68,.137,.022,'#51666a');
    box(x,.912,d,1.72,.013,.026,'#ecebdf');
    for(let j=-7;j<=7;j++)box(x+j*.103,.84,d-.013,.009,.12,.005,'#869897');
    solid(x-.78,x+.78,d-1.37,d+1.37);
  }
  // A low ceiling and timber nosing distinguish this enclosed room from the high arena.
  box(-44.37,3.47,16.55,24.37,.17,25.8,'#d3d6ca');
  box(-44.37,1.69,3.67,24.37,3.38,.13,'#c3cbbe');
  solid(-56.55,-32.18,3.60,3.74);
  box(-56.52,1.69,16.55,.13,3.38,25.80,'#c3cbbe');
  solid(-56.59,-56.45,3.65,29.45);
  for(const [a,b] of [[-56.52,-35.38],[-32.85,-32.16]]){
    box((a+b)/2,1.69,29.43,b-a,3.38,.13,'#c3cbbe');
    solid(a,b,29.36,29.50);
  }
  for(const [a,b] of [[3.7,6.4],[10.2,18.8],[22.5,29.42]]){
    box(-32.21,1.69,(a+b)/2,.15,3.38,b-a,'#c1c9bc');
    solid(-32.29,-32.13,a,b);
  }
  for(const x of [-51,-38])for(const d of [7.8,16.3,24.8]){
    box(x,3.334,d,.29,.055,2.33,'#eff0df');
  }
  sign('탁구장',-43.96,2.47,3.751,3.8,.49,{ink:'#e8eee2',paper:'#426a6c'},Math.PI);
  sign('탁구장',-32.09,2.13,14.1,2.1,.39,{ink:'#ebede4',paper:'#536f66'},Math.PI/2);

  // The studio photograph shows a clear wood floor, mirror, timber rail and linear lights.
  const studioX=-30.15,studioD=38.95,studioW=20.8,studioL=10.45;
  box(studioX,.025,studioD,studioW,.050,studioL,'#be9b69');
  for(let d=33.94;d<44.05;d+=.47)box(studioX,.054,d,studioW-.12,.008,.014,'#a58c6b');
  box(studioX,3.28,studioD,studioW+.2,.14,studioL+.2,'#d1ccbb');
  box(studioX,1.60,44.19,studioW,3.2,.15,'#cbc5b7');
  solid(-40.55,-19.75,44.11,44.27);
  for(const x of [-40.55,-19.75]){
    box(x,1.60,studioD,.14,3.20,studioL,'#cbc5b7');
    solid(x-.07,x+.07,33.70,44.19);
  }
  // Silvered glazing catches the ceiling, opposite wall and timber floor. Paint one
  // continuous horizon across every pane so there are no repeated per-pane highlights.
  const mirror=document.createElement('canvas');mirror.width=1536;mirror.height=136;
  const m=mirror.getContext('2d'),silver=m.createLinearGradient(0,0,0,136);
  for(const [t,c] of [[0,'#c7c9b7'],[.24,'#c6cbbd'],[.45,'#b0b9b0'],[.64,'#a5ac9d'],
    [.66,'#c4ae86'],[1,'#c5aa80']])silver.addColorStop(t,c);
  m.fillStyle=silver;m.fillRect(0,0,1536,136);
  m.fillStyle='#e8e7d0';
  for(let x=53;x<1536;x+=186){m.beginPath();m.moveTo(x,9);m.lineTo(x+34,9);m.lineTo(x+52,15);m.lineTo(x+21,15);m.fill();}
  m.fillStyle='#939f95';m.fillRect(529,39,138,49);m.fillStyle='#cad2c5';m.fillRect(533,43,62,31);m.fillRect(601,43,62,31);
  picture(mirror,studioX,1.51,44.05,20.32,1.76);
  for(let i=0;i<=9;i++)box(studioX-10.16+i*20.32/9,1.51,44.025,.029,1.76,.026,'#adb0a5');
  const clock=document.createElement('canvas');clock.width=clock.height=128;
  const g=clock.getContext('2d');g.translate(64,64);
  g.fillStyle='#778078';g.beginPath();g.arc(0,0,61,0,Math.PI*2);g.fill();
  g.fillStyle='#ede9d7';g.beginPath();g.arc(0,0,56,0,Math.PI*2);g.fill();
  g.strokeStyle='#4c5e55';g.lineWidth=3;
  for(let i=0;i<12;i++){g.beginPath();g.moveTo(0,-47);g.lineTo(0,-53);g.stroke();g.rotate(Math.PI/6);}
  g.lineWidth=5;g.beginPath();g.moveTo(-21,11);g.lineTo(0,0);g.lineTo(16,-36);g.stroke();
  picture(clock,studioX,2.79,44.059,.39,.39);
  box(studioX,.61,43.99,20.62,.073,.13,'#ae8c62');
  box(studioX,2.41,44.01,20.68,.067,.095,'#a6865f');
  for(const x of [-37.4,-30.1,-23.0])for(const d of [36.75,41.1])box(x,3.18,d,.21,.051,1.60,'#f4edce');
  for(const [a,b] of [[-40.55,-29.3],[-26.3,-19.75]]){
    box((a+b)/2,1.58,33.70,b-a,3.16,.13,'#cec6b4');
    solid(a,b,33.63,33.77);
  }
  box(-27.8,2.82,33.70,3.0,.69,.16,'#c5bea9');
  sign('무예실 · 체조실',-27.8,2.79,33.59,2.69,.36,{ink:'#495c52',paper:'#e0decf'});

  // Wall bars and a low stretching barre leave the sprung floor clear for practice.
  for(const x of [-39.87,-38.17,-36.47]){
    for(const u of [-.72,.72])box(x+u,1.28,34.01,.073,2.46,.16,oak);
    for(let j=0;j<8;j++)box(x,.44+j*.23,34.10,1.44,.047,.059,oak);
  }
  solid(-40.63,-35.70,33.83,34.14);
  for(const d of [36.6,41.7])box(-40.34,.67,d,.32,.089,.069,metal);
  box(-40.20,.73,39.14,.061,.066,5.55,oak);
  solid(-40.55,-40.15,36.37,41.92);

  // Benches and open equipment cubbies mark the public corridor at the arc of the outer wall.
  for(const [x,d] of [[12.35,7.6],[10.45,19.1],[-20.6,47.1]]){
    box(x,.44,d,3.0,.102,.53,oak);
    for(const u of [-1.12,1.12])box(x+u,.20,d,.094,.40,.45,'#6e766c');
    solid(x-1.50,x+1.50,d-.27,d+.27);
  }
  box(15.0,1.02,4.31,6.4,2.04,.76,'#a79273');
  for(let i=0;i<7;i++)for(let j=0;j<3;j++){
    const x=12.31+i*.89,y=.41+j*.59;
    box(x,y,4.706,.80,.49,.035,'#726b57');
    box(x,y-.23,4.755,.80,.047,.14,'#b4a58a');
  }
  sign('운동용품',15,1.98,4.724,2.0,.22,{ink:'#4c574f',paper:null},Math.PI);
  solid(11.8,18.2,3.93,4.83);

}
