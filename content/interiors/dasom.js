// W4-3 shared public lobby. KAIST lists the W4 shop and ATM. Furnishings and finishes are approximations.
export default function furnishDasom(room) {
  const {box,glass,sign,picture,solid}=room;
  const left=-4.20,right=6.80,lobby=6.55,back=15.60;
  const metal='#a8aaa3', skirting='#837f72', oak='#ad845d', walnut='#856444';
  const ink='#343c39', cream='#ded9ca';

  // Fixed sidelights continue the existing facade into the room. The four operable
  // panes are created by the door mechanism at the pair of openings between these.
  for(const [from,to,height] of [[left,-2.46,4.00],[-2.46,-1.8204,2.12],[0,.492,2.12],
    [2.0664,2.46,2.12],[2.46,right,4.00]]){
    glass((from+to)/2,height/2,.085,to-from,height);
  }
  glass(0,3.14,.085,4.92,1.72);

  // Large-format tile beyond the walk-off mat, edged with a narrow skirting.
  for(const [l,r,near,far] of [[left,right,0,lobby],[-4.05,3.38,lobby,back]]){
    for(let x=-3.82;x<r;x+=.90)box(x,.003,(near+far)/2,.009,.006,far-near,'#aaa697');
    for(let d=.25;d<far;d+=.90)if(d>=near)box((l+r)/2,.003,d,r-l,.006,.009,'#aaa697');
    for(const x of [l+.024,r-.024])box(x,.078,(near+far)/2,.045,.156,far-near,skirting);
  }
  box(.16,.012,1.04,4.66,.023,1.93,'#726f66');
  box(.16,.026,1.04,4.60,.012,1.87,'#4c4e49');
  for(let d=.16;d<1.94;d+=.065)box(.16,.034,d,4.54,.006,.014,'#5b5c54');
  box(-.335,.078,back-.027,7.43,.156,.05,skirting);

  // Indirect ceiling light and diffuser centres remain visible looking back through the entrance.
  for(const x of [-2.54,.12,2.78,5.44]){
    for(const d of [1.45,4.85,8.25,11.65,14.65]){
      if(d>lobby && x>3.38)continue;
      box(x,3.934,d,.32,.052,1.29,'#9b998e');
      box(x,3.899,d,.264,.025,1.22,'#fff1cf');
    }
  }

  for(const edge of [left+.026,right-.026]){
    // Scuff rail and its metal return above the waiting benches.
    box(edge,.99,lobby/2,.052,.166,lobby-.08,'#bdb1a0');
    box(edge,1.082,lobby/2,.058,.018,lobby-.08,'#a9a396');
  }

  // The shared study/lounge area ends at the timber notice wall.
  box(-.81,1.59,back-.07,6.52,3.18,.13,'#b89870');
  for(let x=-4.02;x<2.42;x+=.20)box(x,1.58,back-.143,.018,3.14,.012,walnut);
  box(-1.79,1.65,back-.168,2.75,1.23,.07,'#776d5b');
  box(-1.79,1.65,back-.214,2.65,1.13,.032,'#b8aa8c');
  // One printed notice surface keeps Korean lettering at its natural aspect at reading distance.
  const notices=document.createElement('canvas');
  notices.width=768;notices.height=304;
  const g=notices.getContext('2d');
  const papers=[
    {x:28,y:43,ink:'#4f6666',title:'생활관 안내',lines:['공동 현관','입주생 출입구','편의시설']},
    {x:211,y:64,ink:'#687452',title:'분리배출',lines:['종이류','유리 · 캔류','플라스틱']},
    {x:397,y:37,ink:'#83684e',title:'공용 공간',lines:['함께 쓰는 공간','자리 정리','조용한 이용']},
    {x:582,y:63,ink:'#516478',title:'편의시설',lines:['희망관 · 다솜관','매점','ATM']}
  ];
  for(const {x,y,ink,title,lines} of papers){
    g.fillStyle='#958a72';g.fillRect(x+2,y+3,140,191);
    g.fillStyle='#ebe7db';g.fillRect(x,y,140,191);
    g.fillStyle=ink;g.fillRect(x+11,y+14,118,29);g.fillStyle='#fbf8f0';
    g.font='600 16px system-ui,sans-serif';g.fillText(title,x+18,y+35);
    g.fillStyle='#58615b';g.font='13px system-ui,sans-serif';
    lines.forEach((t,i)=>g.fillText(t,x+16,y+71+i*29));
    g.fillStyle='#b5b3a6';g.fillRect(x+16,y+163,86,2);
    g.fillStyle='#706a5a';g.beginPath();g.arc(x+69,y+4,3,0,Math.PI*2);g.fill();
  }
  picture(notices,-1.79,1.65,back-.245,2.64,1.10);
  sign('생활관 게시판',-1.8,2.53,back-.17,2.22,.35,{ink,paper:cream});
  box(.91,1.78,back-.17,1.85,1.02,.06,'#e5ddcd');
  sign('희망관  ·  다솜관',.91,1.96,back-.214,1.67,.24,{ink,paper:null});
  sign('매점',.91,1.60,back-.214,.90,.19,{ink:'#4c655f',paper:null});

  // The public area ends at the resident access door. Its opaque lower panel,
  // wired glazing and reader belong to the fixed back wall.
  const access=4.66,wall=lobby-.045;
  box(access,1.11,wall-.029,1.61,2.22,.105,'#858a82');
  box(access,1.07,wall-.093,1.48,2.11,.066,'#9ca9a2');
  for(const t of [-.39,.39]){
    box(access+t,1.24,wall-.137,.65,1.52,.035,'#626f6c');
    box(access+t,1.24,wall-.161,.57,1.43,.022,'#82928c');
    for(const y of [1.08,1.13])box(access+t,y,wall-.175,.57,.015,.009,'#b0b5aa');
  }
  box(access,1.08,wall-.144,.038,2.10,.055,'#77817a');
  for(const t of [-.10,.10])box(access+t,1.00,wall-.205,.026,.28,.06,'#c2c5ba');
  box(access+1.03,1.38,wall-.07,.153,.246,.10,'#676e65');
  box(access+1.03,1.42,wall-.126,.106,.084,.018,'#3d4b49');
  box(access+1.03,1.442,wall-.139,.052,.015,.006,'#a9cb99');
  sign('입주생 출입구',access,2.49,wall-.110,1.46,.27,{ink:'#eae9dc',paper:'#637267'});

  // The benches hug the side walls and their footprints match the portal's solid rectangles.
  for(const [centre,d,side] of [[-3.81,2.95,-1],[6.38,3.26,1]]){
    const legs='#535951';
    for(const end of [-.76,.76]){
      box(centre,.222,d+end,.48,.40,.07,legs);
      box(centre,.048,d+end,.56,.044,.14,legs);
    }
    for(let i=-1;i<=1;i++)box(centre+i*.18,.474,d,.168,.10,1.96,i===0?oak:'#b08b65');
    const rail=centre+side*.258;
    for(const end of [-.76,.76])box(rail,.681,d+end,.044,.47,.055,legs);
    for(const y of [.715,.87])box(rail,y,d,.095,.126,1.96,oak);
  }

  // A recessed screen, keypad, cash slot and lower cabinet read separately at arm's length.
  const ax=6.15,ad=6.18,body='#babbb1',dark='#444a47';
  box(ax,.069,ad,1.01,.138,.72,'#646860');
  box(ax,.648,ad,.93,1.04,.67,body);
  box(ax,.69,ad-.347,.80,.75,.03,'#a2a59d');
  box(ax,1.50,ad+.05,.95,.79,.54,body);
  box(ax,1.44,ad-.235,.82,.62,.032,dark);
  box(ax,1.45,ad-.259,.63,.416,.021,'#496a71');
  box(ax,1.60,ad-.278,.59,.052,.008,'#93b9b8');
  for(const x of [-.19,.08])for(const y of [1.45,1.34])box(ax+x,y,ad-.279,.20,.069,.009,'#8eaba9');
  box(ax,1.05,ad-.332,.95,.115,.23,'#8e9289');
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(ax-.22+.08*i,1.115,ad-.294-.048*j,.052,.021,.032,dark);
  box(ax+.235,1.104,ad-.381,.188,.066,.04,'#606a60');
  box(ax+.235,1.11,ad-.41,.131,.018,.016,'#93b090');
  box(ax,.782,ad-.378,.42,.081,.027,dark);
  box(ax,.747,ad-.39,.44,.029,.047,metal);
  sign('ATM',ax,1.83,ad-.244,.75,.15,{ink:'#eeeeea',paper:'#536e67'});

  // The adjacent housing facade returns above this wall. Box out its upper reveal
  // as a continuous soffit so the outside green panel cannot poke into the study area.
  box(-3.66,3.62,(lobby+back)/2,.82,.82,back-lobby,'#d4cabc');
  box(-3.26,3.225,(lobby+back)/2,.040,.070,back-lobby,'#b8ac98');
  for(const d of [8.8,11.7,14.5])box(-3.67,3.198,d,.28,.018,.56,'#ecddc4');

  // Quiet study counter along the left wall, with three cushioned stools and wall reading lamps.
  box(-3.47,.755,10.65,.81,.071,3.64,'#b79b76');
  for(const d of [8.91,12.39])box(-3.47,.37,d,.62,.73,.07,oak);
  for(const d of [9.48,10.65,11.82]){
    box(-2.85,.444,d,.36,.095,.39,'#718a81');
    for(const x of [-2.99,-2.71])for(const dz of [-.15,.15])box(x,.212,d+dz,.035,.407,.036,'#6c746b');
    box(-4.02,1.58,d,.063,.26,.22,'#837c6c');
    box(-3.89,1.68,d,.28,.041,.045,metal);
    box(-3.76,1.64,d,.16,.10,.21,'#e0d0ad');
    box(-3.98,.99,d,.095,.141,.22,'#d1c8b4');
  }
  // Closed notebooks and power channels sit within reach of each individual task light.
  for(const [d,c] of [[9.42,'#9a775e'],[11.81,'#6c828c']]){
    box(-3.43,.800,d,.24,.024,.31,'#dfd8c7');
    box(-3.43,.815,d,.243,.007,.315,c);
    box(-3.51,.821,d,.018,.005,.31,'#515951');
  }
  box(-3.83,.808,10.65,.083,.029,3.34,'#8f8878');
  // Communal low table and opposite benches, with a clear route through the middle of the room.
  const tx=1.53,td=12.41;
  box(tx,.662,td,2.22,.061,.69,'#b09979');
  for(const dx of [-.93,.93])for(const dz of [-.25,.25])
    box(tx+dx,.326,td+dz,.059,.64,.059,'#59645d');
  for(const side of [-1,1]){
    const d=td+side*.631;
    box(tx,.444,d,2.18,.099,.43,'#81958a');
    for(const dx of [-.86,.86])box(tx+dx,.211,d,.10,.39,.31,'#626b60');
  }
  // Low periodical shelves with open sides rather than a solid cabinet behind the seats.
  const sx=3.05,sd=9.72;
  for(const d of [sd-1.12,sd+1.12])box(sx,.59,d,.47,1.14,.047,walnut);
  for(const h of [.09,.56,1.13])box(sx,h,sd,.48,.055,2.26,oak);
  for(const h of [.28,.76])for(let i=0;i<12;i++){
    const color=['#7d8e7b','#a0846c','#8398a7','#b8ac8c'][i%4];
    const z=sd-.95+i*.145;
    box(sx,h,z,.29,.29+(i%3)*.034,.114,color);
    box(sx-.149,h+.032,z,.008,.016,.078,'#d8d1b7');
  }
  for(const x of [-.70,.70])box(x,3.39,lobby,.020,1.12,.020,metal);
  box(0,2.77,lobby,1.90,.30,.058,'#746e5e');
  sign('학생 공용공간',0,2.77,lobby-.035,1.80,.245,{ink:'#f1ecda',paper:null});
  sign('공동 현관',0,2.77,lobby+.035,1.80,.245,{ink:'#f1ecda',paper:null},Math.PI);


  // Retain the resident access lobby and the notice board as partitions. The broad
  // opening beyond the ATM now leads into the long shared ground-floor wing.
  box(5.09,1.92,lobby+.054,3.40,3.84,.10,'#d6cfbf');solid(3.37,6.81,lobby,lobby+.12);
  box(-.81,1.72,back+.073,6.62,3.44,.14,'#c1ae91');solid(-4.15,2.53,back,back+.16);
  box(-3.96,1.60,10.66,.14,3.20,3.84,'#daced0');solid(-4.04,-3.88,8.73,12.59);

  // The W4-3 shop has refrigerated cases and two-sided low gondolas separated by an aisle.
  const shopX=23.52,caseD=24.87,caseColor='#96a8a1';
  box(shopX,.014,19.42,15.46,.023,13.61,'#b8b3a1');
  for(let x=shopX-7.30;x<shopX+7.70;x+=.79)box(x,.031,19.42,.012,.008,13.58,'#989889');
  for(let d=12.98;d<26.21;d+=.79)box(shopX,.031,d,15.44,.008,.012,'#989889');
  box(shopX,1.55,26.06,13.46,3.10,.18,'#ccc4af');solid(16.73,30.31,25.95,26.17);
  box(shopX,2.62,25.91,7.36,.57,.10,'#667b62');
  sign('다솜관 매점',shopX,2.62,25.841,7.03,.46,{ink:'#fbf7e7',paper:null});
  const products=['#bcc899','#c19d69','#809eae','#bb8071','#e0ca98','#a5b1a0'];
  for(const x of [18.60,20.03,21.46,22.89]){
    box(x,1.08,caseD,1.40,2.16,.68,caseColor);solid(x-.71,x+.71,caseD-.36,caseD+.36);
    box(x,1.11,caseD-.353,1.21,1.72,.034,'#4e625d');
    for(let j=0;j<3;j++){
      const h=.43+.45*j;
      for(let n=0;n<5;n++){
        box(x-.45+n*.223,h+.119,caseD-.39,.140,.221,.028,products[(n+2*j)%products.length]);
        box(x-.45+n*.223,h+.214,caseD-.406,.118,.019,.010,'#dfd7b8');
      }
      box(x,h-.041,caseD-.39,1.18,.047,.047,'#9da9a0');
    }
    glass(x,1.13,caseD-.42,1.16,1.65);
    box(x+.53,1.08,caseD-.47,.028,.43,.044,'#b9c1b5');
  }
  for(const [x,d] of [[17.98,16.62],[17.98,20.36],[24.52,16.62],[24.52,20.36]]){
    box(x,.58,d,3.78,1.16,.11,'#8c9285');solid(x-1.98,x+1.98,d-.47,d+.47);
    for(const h of [.13,.59,1.05]){
      box(x,h,d,3.93,.062,.88,'#b8b7a4');
      for(let n=0;n<9;n++)for(const side of [-1,1]){
        const cx=x-1.64+n*.41,hh=.19+.037*((n+Math.round(h*10))%3);
        box(cx,h+.04+hh/2,d+side*.22,.238,hh,.215,products[(n+Math.round(h*8))%products.length]);
        box(cx,h+.115,d+side*.333,.198,.044,.009,'#e7dec7');
      }
    }
  }
  box(28.83,.48,17.54,3.35,.96,1.08,oak);box(28.83,1.00,17.54,3.49,.08,1.18,'#c9c5af');
  solid(27.05,30.61,16.93,18.15);box(29.25,1.29,17.62,.48,.36,.071,'#556362');

  // Residents can collect deliveries near the shop, or follow the public corridor beyond it.
  const lockerX=11.65,lockerD=4.68;
  box(lockerX,1.12,lockerD,4.82,2.24,.62,'#b1b0a2');solid(9.21,14.09,lockerD-.33,lockerD+.33);
  for(let j=0;j<4;j++)for(let i=0;i<7;i++){
    const x=lockerX-2.04+i*.68,y=.33+j*.52;
    box(x,y,lockerD+.326,.642,.485,.025,j===3?'#899e8d':'#c3c2af');
    box(x+.237,y+.024,lockerD+.346,.060,.029,.014,'#778074');
  }
  sign('택배 보관',lockerX,2.47,lockerD+.35,2.16,.30,{ink:'#536752',paper:'#e8e3cd'},Math.PI);

  function commonTable(x,d,col){
    box(x,.746,d,2.35,.075,1.02,oak);
    for(const dx of [-.94,.94])for(const dd of [-.39,.39])box(x+dx,.354,d+dd,.064,.69,.064,'#6d7367');
    for(const side of [-1,1])for(const dx of [-.60,.60]){
      const z=d+side*.70;box(x+dx,.438,z,.45,.083,.42,col);
      box(x+dx,.631,z+side*.199,.445,.33,.050,col);
      for(const a of [-.165,.165])for(const b of [-.16,.16])box(x+dx+a,.21,z+b,.032,.385,.032,'#717a70');
    }
    solid(x-1.19,x+1.19,d-.94,d+.94);
  }
  for(const [x,d] of [[11.90,22.09],[29.58,11.76],[34.85,20.78],[39.36,25.33],[38.44,30.92],[33.36,34.35],[20.35,30.92],[23.37,39.29]])
    commonTable(x,d,'#7f9585');

  // At the far end, low book stacks frame the shared reading tables and an accessible aisle.
  for(const [x,d] of [[24.35,34.61],[29.59,34.61],[19.68,38.91]]){
    for(const a of [-1.65,1.65])box(x+a,.689,d,.055,1.35,.62,walnut);
    for(const y of [.10,.65,1.32])box(x,y,d,3.35,.065,.64,oak);
    for(const y of [.31,.87])for(let i=0;i<16;i++)
      box(x-1.47+i*.188,y,d,.113,.32+.027*(i%4),.38,products[(i*5)%products.length]);
    solid(x-1.69,x+1.69,d-.33,d+.33);
  }
  for(const [x,d] of [[9.1,9.9],[13.0,14.3],[16.6,18.6],[22,13.3],[23.1,22.8],[29.5,23.2],[34.8,19.6],[37.4,25.6],[42,28.5],[31.45,30.0],[24.6,30.3],[20,34.3],[23.4,39.0],[23.8,43.0]]){
    box(x,3.91,d,1.39,.082,.26,'#a8a89b');box(x,3.85,d,1.28,.028,.21,'#f6edd6');
  }

}
