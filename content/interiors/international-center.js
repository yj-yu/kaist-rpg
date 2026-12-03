// W2-1. The International Office directory places IRT in 102 and ISSS in 104.
// The game interprets their shared visitor foyer. Furniture and finishes are approximate.
export default function furnishInternationalCenter({box,glass,sign,picture,solid}) {
  const left=-5.75,right=1.53,foyer=4.73,back=12.7,ceiling=2.86,mid=(left+right)/2;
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

  // The entrance and its existing lounge are islands in the wider ground floor.
  // The old notice boards and skirting now attach to short partitions with passages at either end.
  box(left-.045,1.21,2.1,.09,2.42,3.66,'#d5d1c4');solid(left-.10,left, .27,3.94);
  box(loungeLeft-.034,1.32,7.88,.07,2.64,4.62,'#dfdcd1');solid(loungeLeft-.07,loungeLeft,5.57,10.19);
  box(-1.16,1.39,back+.036,5.18,2.78,.07,'#d7d4c7');solid(-3.75,1.43,back,back+.08);
  // The exterior brick tower occupies the west edge of this floor. Its solid footprint stays in place.
  solid(-11.9,-6.91,5.35,10.40);

  function label(text,x,h,d,w,ink='#e9eadc',reverse=false){
    box(x,h,d,w,.36,.06,'#526a66');
    sign(text,x,h,d+(reverse?.036:-.036),w-.09,.29,{ink,paper:null},reverse?Math.PI:0);
  }
  function seminarChair(x,d,reverse,color){
    const s=reverse?-1:1;
    for(const dx of [-.17,.17])for(const dz of [-.17,.17])box(x+dx,.223,d+dz,.029,.41,.029,metal);
    box(x,.443,d,.45,.065,.44,color);
    box(x,.670,d+s*.201,.45,.38,.045,color);
  }
  function lightRow(x,d,count,dx,dd){
    for(let i=0;i<count;i++){
      const a=x+dx*i,b=d+dd*i;
      box(a,ceiling-.046,b,1.18,.087,.34,'#9c9e92');
      box(a,ceiling-.096,b,1.08,.026,.27,'#fcf1d6');
    }
  }

  // The 101 multipurpose hall seats a small orientation session, with an open central aisle.
  box(18.08,.014,4.11,15.56,.025,9.24,'#979d91');
  box(18.24,.172,8.66,8.8,.34,1.12,'#ae9477');solid(13.83,22.66,8.09,9.23);
  box(18.24,1.54,9.28,9.12,2.78,.17,'#aaa897');solid(13.67,22.81,9.17,9.38);
  box(18.19,1.63,9.147,4.33,1.84,.084,'#565e5a');
  box(18.19,1.63,9.094,4.15,1.67,.024,'#d4d7cc');
  sign('교환학생 오리엔테이션',18.19,1.74,9.074,3.81,.38,{ink:'#496c70',paper:null});
  sign('International Student Orientation',18.19,1.20,9.074,3.74,.23,{ink:'#646e69',paper:null});
  box(14.67,.868,8.49,.72,1.06,.42,timber);box(14.67,1.424,8.49,.82,.070,.49,'#686a61');
  for(const d of [1.33,2.73,4.13,5.53]){
    for(const start of [13.16,19.34]){
      for(let n=0;n<4;n++)seminarChair(start+n*.94,d,true,'#788d83');
      solid(start-.225,start+3*.94+.225,d-.23,d+.23);
    }
  }
  lightRow(13.44,1.90,4,3.00,0);lightRow(13.44,6.56,4,3.00,0);
  for(const x of [11.19,13.03])box(x,1.10,8.75,.045,2.20,.045,metal);
  label('101   다목적홀',12.11,2.28,8.75,2.20);solid(11,13.22,8.71,8.80);

  // The curved east wing follows the approach to Café EAT. Its official photo shows a timber
  // fascia, dark-framed glazing and a long pale counter under the illuminated café lettering.
  const barX=46.79,barD=-11.52;
  // A continuous dark tile field follows the café's oblique glazed frontage.
  const angle=-.494,cos=Math.cos(angle),sin=Math.sin(angle),cafe=(a,b)=>[40+cos*a-sin*b,-6+sin*a+cos*b];
  function grout(a,b,w,t,ink){
    const [x,d]=cafe(a,b);box(x,.023,d,w,.009,t,ink,angle);
  }
  box(40,.012,-6,27.15,.021,10.65,'#aba79a',angle);
  for(let a=-13.09;a<13.56;a+=.76)grout(a,0,.014,10.63,'#86877f');
  for(let b=-4.98;b<5.31;b+=.76)grout(0,b,27.13,.014,'#86877f');
  box(barX,1.39,barD-1.77,8.03,2.77,.14,'#916e4f');solid(42.70,50.90,barD-1.86,barD-1.69);
  for(let d=-1.26;d<1.20;d+=.20)box(barX,1.34+d,barD-1.681,7.98,.014,.015,'#795e46');
  box(barX,2.43,barD-.98,8.03,.68,1.59,'#b18c60');
  box(barX,2.46,barD-.154,5.94,.41,.069,'#4c534f');
  sign('CAFE EAT',barX,2.46,barD-.108,5.80,.39,{ink:'#fff4d6',paper:null},Math.PI);
  box(barX,.465,barD+.11,7.69,.93,1.13,'#e1dcca');
  box(barX,.955,barD+.11,7.82,.064,1.22,'#777b75');solid(42.89,50.70,barD-.51,barD+.73);
  box(barX-.20,1.24,barD+.02,.78,.54,.38,'#777e7b');
  for(const x of [barX-.42,barX-.16])box(x,1.14,barD+.228,.115,.10,.10,'#e8e2d3');
  box(barX+1.50,1.19,barD+.01,.51,.35,.12,'#475858');
  box(barX+1.50,1.22,barD+.075,.43,.25,.012,'#719694');
  for(const x of [-3.51,-2.31,-1.11,.09,1.29,2.49,3.59])
    box(barX+x,.45,barD+.685,.021,.76,.009,'#bdbaad');
  box(barX,.115,barD+.685,7.68,.12,.027,'#969b93');
  box(barX-2.11,1.22,barD+.057,.45,.51,.35,'#555d57');
  box(barX-2.11,1.55,barD+.026,.26,.22,.23,'#756651');
  box(barX-2.11,1.69,barD+.026,.30,.052,.27,'#56544e');
  for(let n=0;n<5;n++){
    const x=barX+.57+(n%3)*.119,d=barD+.24+Math.floor(n/3)*.10;
    box(x,1.035,d,.082,.10,.081,'#c5bc9f');box(x,1.094,d,.084,.022,.083,'#ece5d4');
  }
  box(barX+2.99,1.035,barD+.16,.98,.067,.66,'#7f877d');
  for(const dx of [-.43,.43])for(const dd of [-.25,.25])box(barX+2.99+dx,1.248,barD+.16+dd,.024,.41,.024,'#8d9993');
  glass(barX+2.99,1.233,barD+.462,.90,.32);
  box(barX+2.99,1.465,barD+.16,.97,.036,.63,'#a8b4ac');
  for(const x of [-.30,-.10,.10,.30])box(barX+2.99+x,1.114,barD+.22,.145,.10,.182,'#c7ad7b');
  // A black steel display grid and pendant bulbs mark the café entrance in the reference photograph.
  const gridX=42.37;
  for(const d of [barD-1.64,barD+.01,barD+1.66]){
    box(gridX,1.34,d,.046,2.68,.046,'#4d5753');
    box(gridX+.72,2.27,d,.026,.68,.026,'#5d5f54');
    box(gridX+.72,1.878,d,.13,.12,.13,'#eed6a6');
  }
  box(gridX,2.67,barD,.061,.073,3.47,'#4d5753');solid(gridX-.028,gridX+.028,barD-1.68,barD+1.70);
  for(const y of [.41,1.22,2.03])box(gridX,y,barD,.24,.051,3.12,'#a28260');
  for(const [i,text] of [[-1,'COFFEE'],[0,'ESPRESSO'],[1,'SOUP']]){
    const x=barX+i*1.45;box(x,1.84,barD-1.66,.98,.36,.043,'#535955');
    sign(text,x,1.91,barD-1.631,.87,.115,{ink:'#e4e5d9',paper:null},Math.PI);
    for(const h of [1.81,1.75])box(x,h,barD-1.625,.66,.012,.009,'#a7ac9f');
  }
  for(let i=0;i<7;i++)box(barX,2.14+i*.085,barD-.177,8.02,.014,.013,'#9c7c57');
  for(const dx of [-3.31,-1.21,1.21,3.31]){
    box(barX+dx,2.00,barD-.56,.135,.09,.135,'#494e48');
    box(barX+dx,1.945,barD-.56,.085,.026,.085,'#fff1d5');
  }

  for(const [x,d] of [[29.5,-2.14],[33.25,-3.35],[36.93,-5.24],[40.32,-6.73],[45.42,-5.15],[49.18,-6.96],[53.19,-8.97]]){
    box(x,.748,d,1.57,.071,.78,'#9d8669');
    for(const dx of [-.62,.62])for(const dz of [-.28,.28])box(x+dx,.36,d+dz,.049,.72,.049,'#505d57');
    for(const side of [-1,1])for(const dx of [-.405,.405])seminarChair(x+dx,d+side*.57,side<0,'#61756a');
    solid(x-.79,x+.79,d-.81,d+.81);
  }
  // The café sign remains visible above these tables. Keep the centreline clear for customers queuing.
  for(const [x,d] of [[44.0,-8.5],[47.9,-15.75],[51,-13.8]]){
    box(x,.746,d,1.08,.06,.74,'#a88c67');
    box(x,.37,d,.11,.69,.11,'#505955');box(x,.073,d,.53,.064,.40,'#505955');
    for(const side of [-1,1])seminarChair(x+side*.29,d+side*.54,side<0,'#6d8070');
    solid(x-.55,x+.55,d-.78,d+.78);
  }
  for(const [x,d] of [[28.2,.70],[33.0,-1.52],[38.0,-3.75],[43.0,-5.75],[50.80,-11.20]])
    lightRow(x,d,1,0,0);

  // A staffed visitor service corridor leads into the western wing. Departments and room
  // numbers follow the International Office directory. Desk locations and furniture are interpreted.
  for(const [x,num,title] of [[-31.0,'102','국제협력팀'],[-22.4,'104','국제교원및학생지원팀']]){
    box(x,1.38,28.92,6.82,2.76,.15,'#c4b69e');solid(x-3.45,x+3.45,28.81,29.03);
    for(let u=x-3.26;u<x+3.26;u+=.30)box(u,1.37,28.833,.014,2.69,.010,'#b09c82');
    label(num+'   '+title,x,2.08,28.798,4.56);
    box(x,.44,26.52,4.57,.88,.84,timber);box(x,.918,26.52,4.69,.073,.96,'#ddd8c5');
    solid(x-2.35,x+2.35,26.02,27.02);
    for(const dx of [-1.14,1.14]){
      box(x+dx,1.027,26.61,.24,.13,.18,metal);box(x+dx,1.29,26.61,.57,.39,.062,'#64706c');
      box(x+dx,1.29,26.57,.51,.33,.021,'#495d5e');
    }
    sofa(x,22.45,2.41,true);solid(x-1.22,x+1.22,22.09,22.81);
    lightRow(x-1.84,24.42,2,3.63,0);lightRow(x-1.84,31.22,2,3.63,0);
  }
  // Conversation tables and built-in waiting benches occupy the fan-shaped far end.
  for(const [x,d] of [[-59.0,4.23],[-51.62,5.66],[-46.2,12.58],[-43.4,19.61],[-36.43,18.05],[-25.6,33.51]]){
    box(x,.72,d,2.2,.07,1.07,'#b8a180');
    for(const dx of [-.88,.88])for(const dz of [-.42,.42])box(x+dx,.352,d+dz,.05,.69,.05,metal);
    for(const side of [-1,1])for(const dx of [-.55,.55])seminarChair(x+dx,d+side*.73,side<0,'#7e8e82');
    solid(x-1.10,x+1.10,d-.98,d+.98);lightRow(x,d,1,0,0);
  }
  for(const [x,d] of [[-55.0,12.2],[-44.0,7.2],[-37.2,24.1],[-18.0,15.64]]){
    sofa(x,d,2.78,true);solid(x-1.42,x+1.42,d-.36,d+.36);
  }
  for(const [x,d] of [[-59.8,7.56],[-49.3,15.4],[-39.4,12.7],[-30.6,12.3],[-18.65,10.9]])
    lightRow(x,d,1,0,0);

}
