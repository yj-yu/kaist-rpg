// E9 street vestibule, based on Gansam's ground-level photographs: grey stone,
// full-height framed glass, communal oak tables and a white, timber-topped counter.
export default function library({box,glass,sign,solid}) {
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
  sign('학술문화관  ·  도서관',0,2.72,back-.070,3.4,.39,{ink:'#4a5450'});
  for(const x of [-3.6,0,3.6])for(const d of [1.6,4.35,7.2,10.5,14,18,21]){
    box(x,height-.036,d,.17,.048,.57,'#8a8d86');
    box(x,height-.065,d,.13,.018,.51,'#fff2d8');
  }

  // Keep the periodical rack and circulation sign self-supporting now that
  // adjoining aisles open on both sides of the original entrance hall.
  box(half+.04,1.15,14.12,.13,2.30,5.55,'#d7d7ce');
  solid(half-.18,half+.11,11.35,16.9);
  box(0,2.60,back-.01,5.25,1.17,.09,'#d9d9ce');
  for(const x of [-2.57,2.57])box(x,1.52,back-.01,.08,3.05,.09,metal);
  solid(-2.64,2.64,back-.07,back+.06);

  function readingTable(x,d,computers=false){
    const length=4.25;
    box(x,.76,d,length,.105,1.28,oak);
    for(const u of [-1.91,1.91])for(const v of [-.49,.49])
      box(x+u,.355,d+v,.065,.71,.065,'#59605a');
    for(const seat of [-1.38,0,1.38])for(const side of [-1,1]){
      const chair=d+side*.91;
      box(x+seat,.435,chair,.47,.085,.43,'#bf9d78');
      box(x+seat,.66,chair+side*.19,.47,.38,.06,'#ae8d68');
      box(x+seat,.214,chair,.10,.36,.10,'#59615c');
      box(x+seat,.054,chair,.37,.045,.32,'#59615c');
    }
    if(computers){
      for(const seat of [-1.38,0,1.38]){
        box(x+seat,.85,d,.30,.075,.24,'#575f58');
        box(x+seat,1.02,d,.07,.30,.07,'#5e665e');
        box(x+seat,1.21,d,.59,.36,.06,'#3c4742');
        box(x+seat,1.21,d-.036,.55,.31,.012,'#799591');
        box(x+seat,.829,d-.36,.48,.024,.17,'#656b63');
      }
    }else{
      box(x,.968,d,length-.35,.305,.052,'#b4baad');
      for(const u of [-1.38,0,1.38])box(x+u,.831,d-.33,.31,.025,.23,'#d5c8a9',u*.04);
    }
    solid(x-length/2,x+length/2,d-1.15,d+1.15);
  }
  // Reading islands run parallel to the long street wing. The cross aisle
  // leads from the information desk all the way to the pond-side seats.
  for(const x of [15,27,39,51,63,75,85]){
    for(const d of [9.6,15]){
      box(x,.014,d,8.6,.022,4.5,'#9d9c8e');
      readingTable(x,d);
    }
  }
  for(const d of [12,21,28])readingTable(-13.35,d,true);
  for(const x of [4.8,13.8])readingTable(x,37.65);
  readingTable(42,40.0);
  for(const d of [24,30])for(const x of [73.5,84])readingTable(x,d);
  readingTable(80.8,1.0);

  // The circular piers and broad white lintels repeat the framing visible
  // in the architect's atrium photographs. The main aisle runs between them.
  const columns=[12,30,48,66,87.4];
  for(const d of [17.7,22.6]){
    box(49.5,height-.18,d,80.1,.36,.56,'#deded5');
    for(const x of columns){
      for(const a of [0,Math.PI/4,Math.PI/2,3*Math.PI/4])
        box(x,height*.50,d,.48,height,.20,'#d6d3c4',a);
      solid(x-.25,x+.25,d-.25,d+.25);
    }
    box(49.5,.011,d,80.1,.022,.071,'#777d73');
  }
  // Differentiate the gallery floor from the study islands. A narrow trim
  // bounds each stone course and follows the direction of travel.
  for(let x=9.55;x<89.6;x+=1.42)box(x,.004,20.15,.016,.008,4.79,'#71766e');
  for(const d of [18.9,20.15,21.4])box(49.5,.004,d,80.1,.008,.015,'#71766e');
  // Clear study-room screens retain the long view past the desks. Visitors
  // reach the new room through the central opening as well as the side aisles.
  for(const [l,r] of [[67.7,77.9],[83.5,88.4]]){
    const d=22.6,w=r-l,m=(r+l)/2,n=Math.ceil(w/1.82),bay=w/n;
    box(m,.15,d,w,.30,.147,'#a7aba0');
    box(m,2.87,d,w,.068,.135,metal);
    for(let i=0;i<n;i++){
      const u=l+(i+.5)*bay;
      glass(u,1.56,d,bay-.045,2.52);
      for(const level of [.89,.94])
        box(u,level,d-.023,bay-.055,.022,.009,'#abb9ae');
    }
    for(let i=0;i<=n;i++)box(l+bay*i,1.55,d,.045,2.65,.078,metal);
    solid(l-.04,r+.04,d-.08,d+.08);
  }
  box(75.0,2.50,22.545,2.61,.48,.08,'#596d65');
  sign('그룹 열람석',75.0,2.50,22.496,2.40,.35,{ink:'#f2eeda'});
  // Double-sided stacks have deep shelves, distinct book blocks and a tall
  // end panel. They leave a continuous aisle on either side of every range.
  for(let range=0;range<9;range++){
    const x=5.8+range*7.6,d=28.45,len=6.1;
    const end='#8d785e';
    box(x,.11,d,.90,.22,len,'#766e60');
    box(x,.99,d,.046,1.70,len,oak);
    for(const edge of [-len/2,len/2])box(x,1.00,d+edge,.98,2.00,.075,end);
    for(let row=0;row<4;row++){
      const level=.23+row*.416;
      box(x,level,d,.94,.05,len,oak);
      for(let block=0;block<15;block++){
        const sd=d-len/2+.26+block*.38,seed=range*3+row*7+block*5;
        const h=.23+(seed%5)*.02;
        box(x,level+.026+h/2,sd,.69,h,.21+(seed%3)*.047,spine[seed%spine.length]);
      }
    }
    solid(x-.49,x+.49,d-len/2-.05,d+len/2+.05);
  }
  for(const [x,d,label] of [[-13.1,8.5,'자료 검색'],[28,20.8,'열람석'],[54.7,24.2,'자료 서가'],[78,20.7,'열람석']]){
    const y=2.72;
    for(const off of [-.78,.78])box(x+off,(height+y+.25)/2,d,.028,height-y-.25,.028,metal);
    box(x,y,d,2.36,.45,.077,'#576762');
    sign(label,x,y,d-.045,2.12,.35,{ink:'#f1ebd9'});
    sign(label,x,y,d+.045,2.12,.35,{ink:'#f1ebd9'},Math.PI);
  }
  for(const x of [-13,8,20,32,44,56,68,80,88]){
    for(const d of [8.4,17.8,23.5,31.2]){
      box(x,height-.035,d,2.56,.058,.18,'#90958b');
      box(x,height-.073,d,2.42,.021,.13,'#fff2d6');
    }
  }
  for(const [x,d] of [[4,38],[17,38],[42,41],[81,1]]){
    box(x,height-.045,d,2.55,.060,.18,'#91968b');
    box(x,height-.083,d,2.41,.019,.13,'#fff0cf');
  }
}
