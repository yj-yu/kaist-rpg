// W2-1. The International Office directory places IRT in 102 and ISSS in 104.
// The game interprets their shared visitor foyer. Furniture and finishes are approximate.
export default function furnishInternationalCenter({box,glass,sign,picture}) {
  const left=-5.75,right=1.53,back=4.73,ceiling=3.12,mid=(left+right)/2;
  const timber='#a07e60',metal='#7f8986',blue='#36636c';
  for(const x of [-1.235,1.235])glass(x,1.08,.018,.55,2.16);
  glass(0,2.495,.018,3.02,.67);
  const tile='#a0988c';
  for(let x=left+.32;x<right;x+=.80)box(x,.004,back/2,.009,.007,back,tile);
  for(let d=.36;d<back;d+=.80)box(mid,.005,d,right-left,.007,.011,tile);
  for(const x of [left+.023,right-.023])box(x,.066,back/2,.045,.132,back,'#87877c');
  for(const x of [-4.72,-2.57,-.42])for(const d of [1.09,3.48]){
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
  box(-1.35,1.77,back-.057,3.45,1.55,.109,'#8b8171');
  picture(canvas,-1.35,1.77,back-.123,3.36,1.46);
  // Wood-finished wall behind the counter and a matte pinboard next to the visitors' seats.
  box(-4.60,1.43,back-.035,2.28,2.86,.066,'#baa58d');
  for(let x=-5.66;x<-3.46;x+=.16)box(x,1.43,back-.075,.013,2.83,.012,'#977d61');
  box(left+.034,1.66,2.07,.065,.97,2.18,'#887f70');
  box(left+.071,1.66,2.07,.018,.89,2.09,'#b1a58b');
  for(const [z,dark,label] of [[1.40,'#668580','Campus life'],[2.04,'#967c63','Exchange'],[2.69,'#75899a','Orientation']]){
    box(left+.088,1.62,z,.014,.59,.43,'#e0dcce');
    box(left+.100,1.80,z,.01,.12,.39,dark);
    for(const y of [1.62,1.56,1.50])box(left+.101,y,z,.012,.017,.29,'#b5ad9c');
    sign(label,left+.112,1.80,z,.38,.09,{ink:'#faf7eb',paper:null},Math.PI/2);
  }
  sign('안내   Information',-4.71,2.11,back-.089,1.79,.34,{ink:'#455b54',paper:null});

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
}
