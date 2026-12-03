// W4-3 shared public lobby. KAIST lists the W4 shop and ATM. Furnishings and finishes are approximations.
export default function furnishDasom(room) {
  const {box,glass,sign,picture}=room;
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

}
