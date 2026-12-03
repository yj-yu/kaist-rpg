// E9 street vestibule, based on Gansam's ground-level photographs: grey stone,
// full-height framed glass, communal oak tables and a white, timber-topped counter.
export default function library({box,glass,sign}) {
  const half=5.4,back=22.4,height=3.46,door=1.14,head=2.24;
  const metal='#a6aca7',shadow='#737975',oak='#b28b60',leaf='#e0ddd1';
  for(const side of [-1,1]){
    const bay=(half-door)/3;
    for(let i=0;i<3;i++){
      const x=side*(door+(i+.5)*bay);
      glass(x,head/2,.02,bay-.06,head-.07);
      glass(x,(height+head)/2,.02,bay-.06,height-head-.07);
      box(side*(door+i*bay),height/2,.036,.065,height,.11,metal);
    }
    box(side*half,height/2,.045,.12,height,.15,metal);
    box(side*(half+door)/2,.053,.036,half-door,.096,.11,metal);
  }
  glass(0,(head+height)/2,.02,door*2-.05,height-head-.07);
  box(0,head+.035,.035,half*2,.07,.115,metal);
  for(let x=-5.03;x<half;x+=.93)box(x,.003,back/2,.01,.006,back,shadow);
  for(let d=.34;d<back;d+=.66)box(0,.003,d,half*2,.006,.01,shadow);
  for(const x of [-half+.025,half-.025])box(x,.065,back/2,.05,.13,back,'#888b82');
  box(0,.065,back-.025,half*2,.13,.05,'#888b82');

  // Ground-floor information and reading tables are visible through the vestibule.
  const deskX=3.98;
  box(deskX,.08,6.1,2.10,.16,3.4,'#767973');
  box(deskX,.545,6.1,2.16,.80,3.44,'#e6e1d4');
  for(const d of [4.39,6.04])box(deskX,.55,d,2.10,.69,.016,'#d8d4c9');
  box(deskX,.968,6.10,2.27,.098,3.53,oak);
  for(const d of [5.01,6.91]){
    box(deskX+.33,1.046,d,.32,.055,.22,'#535955');
    box(deskX+.33,1.16,d,.065,.21,.055,'#535955');
    box(deskX+.33,1.32,d,.44,.26,.053,'#474b47');
  }
  sign('통합정보서비스센터',deskX,2.04,8.068,2.31,.29,{ink:'#354d4e'});
  sign('Information Service',deskX,1.78,8.068,1.96,.17,{ink:'#59625c'});
  const table=-3.96,tDepth=4.47;
  box(table,.734,tDepth,.98,.088,2.7,oak);
  for(const dx of [-.38,.38])for(const dd of [-1.21,1.21])
    box(table+dx,.345,tDepth+dd,.052,.69,.052,'#4f534b');
  for(const side of [-1,1])for(const offset of [-.82,.65]){
    const x=table+side*.73,d=tDepth+offset;
    box(x,.448,d,.40,.064,.43,'#a08260');
    box(x+side*.18,.652,d,.06,.38,.41,'#b08d63');
    for(const a of [-.15,.15])for(const b of [-.16,.16])box(x+a,.215,d+b,.034,.43,.034,'#4b534e');
  }
  for(const [offset,angle] of [[-.7,-.08],[.27,.11],[.61,-.04]]){
    box(table,.793,tDepth+offset,.255,.029,.32,leaf,angle);
    box(table,.809,tDepth+offset,.262,.008,.328,offset<0?'#41616e':'#a07e56',angle);
  }
  // The entrance vestibule opens into the reading room between two glazed
  // partitions. Continuous shelving along the rear wall leaves a full-width aisle.
  for(const side of [-1,1]){
    const x=side*3.475;
    box(x,.53,8.17,3.85,1.06,.14,'#dad9ce');
    for(let j=0;j<3;j++){
      const g=side*(1.55+(j+.5)*3.85/3);
      glass(g,2.24,8.17,3.85/3-.05,2.25);
      box(side*(1.55+j*3.85/3),2.24,8.17,.05,2.25,.074,metal);
    }
    box(x,1.08,8.17,3.85,.055,.15,metal);
  }
  // The low information counter keeps its identifier on an opaque transom.
  box(deskX,1.91,8.122,2.59,.64,.095,'#ece9df');
  sign('열람 공간',-3.31,1.94,8.08,1.86,.33,{ink:'#e6e8de',paper:'#556866'});

  for(const side of [-1,1]){
    const x=side*3.10,d=14;
    box(x,.742,d,1.12,.084,3.8,oak);
    for(const a of [-.47,.47])for(const b of [-1.76,1.76])
      box(x+a,.35,d+b,.052,.70,.052,'#4d5854');
    box(x,.92,d,.045,.28,3.49,'#b1b5a9');
    for(const a of [-1,1])for(const b of [-1.22,0,1.22]){
      const chair=x+a*.78,station=d+b;
      box(chair,.454,station,.40,.07,.429,'#ab8968');
      box(chair+a*.195,.654,station,.060,.39,.425,'#ba9a73');
      for(const leg of [-.155,.155])for(const foot of [-.157,.157])
        box(chair+leg,.213,station+foot,.031,.426,.031,'#535a53');
      box(x+a*.27,.793,station,.34,.017,.23,(b===0)?'#c8c8af':'#e0d7be',a*.07);
    }
  }
  // Face-out periodicals sit on a shallow wall-mounted display across from
  // the carrels. Its lip and covers stay inside the solid wall clearance.
  box(half-.025,1.49,14.12,.05,1.43,5.5,'#978267');
  box(half-.065,1.49,14.12,.037,1.34,5.41,'#d0c3a7');
  for(const [i,subject] of ['건축','과학','디자인','수학','환경','공학'].entries()){
    const d=12.17+i*.78,y=1.43+(i%2)*.045;
    const cover=['#456a70','#957457','#61705d'][i%3];
    box(half-.112,y,d,.068,.66,.48,cover);
    box(half-.149,y+.07,d,.01,.035,.39,'#d5c6aa');
    sign(subject,half-.154,y+.20,d,.405,.14,{ink:'#f1eddd'},-Math.PI/2);
  }
  box(half-.09,1.044,14.12,.17,.062,5.14,oak);
  sign('정기간행물',half-.100,2.03,14.12,1.49,.23,{ink:'#444b44'},-Math.PI/2);
  const spine=['#647b74','#a47957','#8b8b68','#527079','#a38e72','#786e71'];
  for(let bay=0;bay<6;bay++){
    const x=(bay-2.5)*1.65,d=22.15;
    box(x,1.02,d+.168,1.63,1.98,.08,'#9a7958');
    for(const edge of [-.8,.8])box(x+edge,1.03,d,.055,2.02,.47,oak);
    for(let row=0;row<5;row++){
      const shelf=.22+row*.355;
      box(x,shelf,d,1.61,.044,.47,oak);
      let cursor=x-.73;
      const count=7+(bay+row)%4;
      for(let i=0;i<count;i++){
        const seed=11*bay+7*row+i,w=.061+(seed%4)*.012,h=.19+(seed%5)*.023;
        box(cursor+w/2,shelf+.022+h/2,d-.04,w,h,.25,spine[seed%spine.length]);
        if(seed%3===0)box(cursor+w/2,shelf+.091,d-.168,w*.8,.017,.007,'#c4b99c');
        cursor+=w+.006;
      }
    }
  }
  sign('학술문화관  ·  도서관',0,2.72,back-.025,3.4,.39,{ink:'#4a5450'});
  for(const x of [-3.6,0,3.6])for(const d of [1.6,4.35,7.2,10.5,14,18,21]){
    box(x,height-.036,d,.17,.048,.57,'#8a8d86');
    box(x,height-.065,d,.13,.018,.51,'#fff2d8');
  }
}
