// W2-1. The International Office directory places IRT in 102 and ISSS in 104.
// The game interprets their shared visitor foyer. Furniture and finishes are approximate.
export default function furnishInternationalCenter({box,glass,sign,picture}) {
  const left=-5.75,right=1.53,foyer=4.73,back=12.7,ceiling=3.12,mid=(left+right)/2;
  const timber='#a07e60',metal='#7f8986',blue='#36636c';
  for(const x of [-1.235,1.235])glass(x,1.08,.018,.55,2.16);
  glass(0,2.495,.018,3.02,.67);
  const tile='#a0988c';
  for(let x=left+.32;x<right;x+=.80)box(x,.004,foyer/2,.009,.007,foyer,tile);
  for(let d=.36;d<foyer;d+=.80)box(mid,.005,d,right-left,.007,.011,tile);
  for(const x of [left+.023,right-.023])box(x,.066,foyer/2,.045,.132,foyer,'#87877c');
  for(const x of [-4.72,-2.57,-.42,1.73])for(const d of [1.09,3.48,5.87,8.26,10.65]){
    if(x>right && d<foyer)continue;
    box(x,ceiling-.031,d,.23,.060,1.48,'#939389');
    box(x,ceiling-.068,d,.183,.018,1.34,'#fff4dc');
  }

  // A compact information desk with a lowered end for a seated visitor.
  box(-4.55,.39,3.86,1.99,.77,1.20,timber);
  box(-4.55,.815,3.86,2.09,.08,1.32,'#d0c9b9');
  box(-4.91,1.013,3.34,1.36,.32,.23,'#ae9378');
  box(-4.91,1.20,3.34,1.44,.07,.31,'#d8d1c0');
  for(let x=-5.48;x<-3.59;x+=.119)box(x,.40,3.257,.014,.70,.011,'#8a7057');
  box(-4.46,.888,3.83,.31,.052,.24,metal);
  box(-4.46,1.02,3.83,.057,.23,.053,metal);
  box(-4.46,1.25,3.83,.56,.33,.06,'#59615d');
  box(-4.46,1.25,3.868,.52,.29,.012,'#3f5556');

  // Upholstered waiting bench. The low underframe and feet are visible across the aisle.
  const seatX=-4.22,seatD=1.33;
  for(const end of [-.90,.90]){
    box(seatX+end,.19,seatD,.065,.34,.52,metal);
    box(seatX+end,.035,seatD,.16,.042,.58,metal);
  }
  box(seatX,.341,seatD,2.11,.12,.60,'#505856');
  for(const x of [seatX-.53,seatX+.53]){
    box(x,.451,seatD,1.03,.128,.61,'#728e87');
    box(x,.693,seatD-.29,1.03,.394,.092,'#66827c');
  }

  // Directory lettering is drawn in its own aspect ratio for both writing systems.
  const canvas=document.createElement('canvas');canvas.width=896;canvas.height=390;
  const g=canvas.getContext('2d');
  g.fillStyle='#d9d5c7';g.fillRect(0,0,896,390);
  g.fillStyle=blue;g.fillRect(0,0,896,98);g.fillStyle='#f8f6e8';
  g.font='600 49px system-ui,sans-serif';g.fillText('International Center',34,67);
  const rows=[[156,'102','국제협력팀','International Relations'],[296,'104','국제교원및학생지원팀','International Scholar and Student Services']];
  for(const [y,num,kor,eng] of rows){
    g.fillStyle='#647b74';g.fillRect(34,y-27,115,64);g.fillStyle='#f0efe1';g.font='600 38px system-ui,sans-serif';g.fillText(num,57,y+18);
    g.fillStyle='#394842';g.font='600 31px system-ui,sans-serif';g.fillText(kor,175,y+4);
    g.fillStyle='#515e58';g.font='24px system-ui,sans-serif';g.fillText(eng,175,y+44);
  }
  g.fillStyle='#aaa99e';g.fillRect(33,237,828,2);
  // A directory partition backs the reception desk while leaving a 2.4 m passage on its right.
  box(-3.325,1.42,foyer,4.85,2.84,.14,'#ddd8c9');
  box(-2.26,1.77,foyer-.093,2.62,1.20,.04,'#8b8171');
  picture(canvas,-2.26,1.77,foyer-.124,2.54,1.10);
  // Wood-finished wall behind the counter and a matte pinboard next to the visitors' seats.
  box(-4.60,1.43,foyer-.101,2.28,2.86,.066,'#baa58d');
  for(let x=-5.66;x<-3.46;x+=.16)box(x,1.43,foyer-.143,.013,2.83,.012,'#977d61');
  box(left+.034,1.66,2.07,.065,.97,2.18,'#887f70');
  box(left+.071,1.66,2.07,.018,.89,2.09,'#b1a58b');
  for(const [z,dark,label] of [[1.40,'#668580','Campus life'],[2.04,'#967c63','Exchange'],[2.69,'#75899a','Orientation']]){
    box(left+.088,1.62,z,.014,.59,.43,'#e0dcce');
    box(left+.100,1.80,z,.01,.12,.39,dark);
    for(const y of [1.62,1.56,1.50])box(left+.101,y,z,.012,.017,.29,'#b5ad9c');
    sign(label,left+.112,1.80,z,.38,.09,{ink:'#faf7eb',paper:null},Math.PI/2);
  }
  sign('안내   Information',-4.71,2.11,foyer-.159,1.79,.34,{ink:'#455b54',paper:null});

  // A small tiered rack holds real-sized folded guides instead of solid colour blocks on the wall.
  const rx=1.13,rd=3.17;
  box(rx,.099,rd,.58,.145,.44,metal);
  for(const xx of [rx-.238,rx+.238])box(xx,.68,rd+.16,.035,1.12,.040,metal);
  for(let i=0;i<3;i++){
    const y=.37+i*.30,d=rd-.105+i*.06;
    box(rx,y,d,.54,.06,.30,'#8b948f');
    for(const [j,col] of ['#8d6855','#658285','#929167'].entries()){
      const x=rx-.155+.155*j;
      box(x,y+.132,d,.135,.218,.028,col);
      box(x,y+.172,d-.020,.102,.020,.006,'#e2dac3');
    }
    box(rx,y+.072,d-.137,.54,.066,.024,'#a8afaa');
  }

  // Carpeted visitor lounge beyond reception. The timber transition strip is flush with the floor.
  const loungeLeft=-6.1,loungeRight=3.6,loungeMid=(loungeLeft+loungeRight)/2,loungeWidth=loungeRight-loungeLeft;
  box(loungeMid,.012,(back+foyer)/2,loungeWidth-.035,.018,back-foyer-.035,'#879489');
  for(let d=foyer+.46;d<back;d+=.49)box(loungeMid,.023,d,loungeWidth-.04,.005,.010,'#7e8e82');
  box(-.92,.016,foyer,6.75,.030,.07,'#a49378');
  for(const x of [loungeLeft+.025,loungeRight-.025])box(x,.076,(foyer+back)/2,.049,.154,back-foyer,'#8b887c');

  function sofa(x,d,length,across){
    function part(a,y,b,w,h,t,col){
      if(across)box(x+a,y,d-b,w,h,t,col);
      else box(x+b,y,d+a,t,h,w,col);
    }
    for(const a of [-length/2+.16,length/2-.16])for(const b of [-.22,.22])
      part(a,.129,b,.066,.207,.066,'#746c5b');
    part(0,.284,0,length,.103,.63,'#59665f');
    for(const a of [-.25*length,.25*length]){
      part(a,.427,0,length*.48,.19,.64,'#83998e');
      part(a,.674,-.291,length*.48,.40,.109,'#788e81');
    }
    for(const a of [-length/2+.04,length/2-.04])part(a,.534,0,.08,.23,.68,'#75897e');
  }
  sofa(-5.50,7.94,2.47,false);
  sofa(-4.275,10.54,2.43,true);
  box(-4.29,.401,7.91,.76,.072,1.64,'#bca682');
  for(const x of [-4.57,-4.01])for(const d of [7.25,8.57])box(x,.20,d,.043,.36,.043,metal);
  for(const [x,d,c] of [[-4.18,8.14,'#63818a'],[-4.41,7.61,'#a47b62']]){
    box(x,.449,d,.24,.022,.331,c);box(x,.463,d,.17,.005,.024,'#dfdaca');
  }

  // Two-sided forms desk for visiting students, with four chairs and space to pass at both ends.
  const tx=1.88,td=8.65;
  box(tx,.747,td,.86,.065,2.73,'#bca582');
  for(const dx of [-.33,.33])for(const dz of [-1.20,1.20])box(tx+dx,.365,td+dz,.052,.71,.052,metal);
  for(const side of [-1,1])for(const dz of [-.70,.70]){
    const x=tx+side*.63,d=td+dz;
    for(const dx of [-.16,.16])for(const z of [-.16,.16])box(x+dx,.224,d+z,.031,.415,.031,metal);
    box(x,.452,d,.42,.065,.43,'#809298');
    box(x+side*.193,.65,d,.056,.34,.42,'#75878e');
    box(tx+side*.16,.791,d,.215,.012,.285,'#dfdaca');
  }
  // From the lounge the return direction is visible on the back of the actual desk partition.
  box(-3.28,1.83,foyer+.085,2.65,1.02,.032,'#b8beac');
  sign('접수 · 안내',-3.28,2.00,foyer+.110,2.44,.35,{ink:'#3f625d',paper:null},Math.PI);
  sign('Visitor reception',-3.28,1.64,foyer+.110,2.44,.27,{ink:'#54665c',paper:null},Math.PI);
  // Framed orientation guides make a readable reference point above the waiting seats.
  for(const [i,english,korean,tone] of [[0,'Arrivals','도착 안내','#749394'],[1,'Exchange','국제 교류','#ad8a70'],[2,'Campus life','캠퍼스 생활','#879b76']]){
    const d=6.79+i*1.18;
    box(loungeLeft+.033,1.70,d,.065,1.13,.79,'#8f8779');
    box(loungeLeft+.074,1.70,d,.017,1.05,.70,'#e4dfcd');
    box(loungeLeft+.089,1.91,d,.009,.49,.61,tone);
    sign(english,loungeLeft+.104,1.45,d,.63,.17,{ink:'#445a55',paper:null},Math.PI/2);
    sign(korean,loungeLeft+.104,1.29,d,.59,.12,{ink:'#646b5f',paper:null},Math.PI/2);
    for(let j=0;j<3;j++)box(loungeLeft+.096,1.81+j*.052,d-.09+j*.068,.007,.027,.26,tone==='#ad8a70'?'#dec29d':'#bfd3bf');
  }

  // A bilingual campus orientation board can be read from either seating group.
  box(-1.12,1.84,back-.041,4.87,1.63,.081,'#9a8f79');
  box(-1.12,1.84,back-.095,4.76,1.52,.032,'#e1decb');
  sign('방문자 라운지',-2.22,2.13,back-.119,2.06,.42,{ink:'#486b66',paper:null});
  sign('Visitor Lounge',-2.22,1.68,back-.119,2.02,.36,{ink:'#58695e',paper:null});
  for(const [j,kor,eng] of [[0,'캠퍼스 안내','Campus information'],[1,'교환학생','Student exchange'],[2,'오리엔테이션','Orientation']]){
    const d=2.23-.382*j;
    box(.15,d,back-.120,1.87,.331,.021,'#b7c1ad');
    sign(kor,.15,d+.051,back-.136,1.82,.166,{ink:'#3c534c',paper:null});
    sign(eng,.15,d-.09,back-.136,1.82,.120,{ink:'#54605a',paper:null});
  }

}
