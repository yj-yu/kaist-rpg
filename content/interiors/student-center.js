// W2 서맛골. KAIST's dining guide shows white four-seat tables, red and green chairs,
// light stone aisles, dark perimeter tile and staggered luminous ceiling coffers.
export default function furnishWestCafeteria({box,glass,sign,picture}) {
  const left=-1.66,right=7.60,transition=7.80,hallRight=11.8,back=18.2,ceiling=3.35;
  const steel='#99a1a0',stone='#c5c0b4',white='#e2e2d7';
  for(const x of [-1.235,1.235])glass(x,1.08,.018,.55,2.16);
  glass(0,2.495,.018,3.02,.67);
  // The entry leads along the stone aisle, with the places set back behind the swinging doors.
  for(const [edge,start,end] of [[right,0,transition],[hallRight,transition,back]]){
    const midDepth=(start+end)/2,length=end-start;
    for(const x of [left+.22,edge-.22])box(x,.006,midDepth,.44,.012,length,'#686965');
    for(let x=left+.44;x<edge;x+=.91)box(x,.008,midDepth,.012,.008,length,'#93958e');
    for(let d=.42;d<end;d+=.91)if(d>=start)box((left+edge)/2,.010,d,edge-left,.008,.012,'#93958e');
    for(const x of [left+.028,edge-.028])box(x,.079,midDepth,.054,.158,length,'#959893');
    for(let x=-.37;x<edge-.70;x+=1.97)for(let d=1.32;d<end;d+=2.40){
      if(d<start)continue;
      box(x,ceiling-.075,d,1.58,.15,1.43,stone);
      box(x,ceiling-.16,d,1.45,.045,1.30,white);
      box(x,ceiling-.187,d,1.00,.018,.26,'#fff6de');
    }
  }
  box((left+hallRight)/2,.079,back-.024,hallRight-left,.158,.046,'#959893');

  function chair(x,d,facing,color){
    const leg='#8e9796';
    for(const side of [-1,1]){
      const xx=x+.192*side;
      for(const end of [-1,1])box(xx,.227,d+end*.187,.027,.423,.027,leg);
      box(xx,.029,d,.030,.025,.396,steel);
      box(xx,.54,d-facing*.185,.03,.23,.031,leg);
    }
    box(x,.446,d,.432,.057,.43,color);
    box(x,.61,d-facing*.20,.436,.32,.052,color);
    box(x,.779,d-facing*.201,.406,.026,.057,color);
  }
  // On the official photograph opposing chairs sit at the long edges of each table.
  function table(x,d,color){
    box(x,.747,d,2.48,.067,.85,white);
    for(const xx of [-1.12,1.12])for(const dd of [-.335,.335])
      box(x+xx,.36,d+dd,.052,.71,.052,steel);
    for(const xx of [-.63,.63])for(const side of [-1,1])
      chair(x+xx,d+side*.598,-side,color);
  }
  table(5.02,2.31,'#ae3d37');
  table(5.02,5.16,'#527f4c');
  table(.01,6.39,'#b64b41');

  // Two banks of four-seat tables keep an aisle to both the serving counter and the tray return.
  for(const d of [9.7,12.6,15.5]){
    table(.05,d,'#b64b41');
    table(5.05,d,'#527f4c');
  }
  // Full-height serving canopy and sneeze guard, with inset pans along the counter.
  const lineX=10.10,lineD=13.36;
  box(lineX,.41,lineD,1.13,.82,6.45,'#b6b8ae');
  box(lineX,.862,lineD,1.30,.085,6.57,steel);
  for(const d of [10.30,12.34,14.38,16.42]){
    box(lineX-.24,1.233,d,.042,.69,.045,steel);
    box(lineX-.72,.828,d,.29,.048,.043,steel);
  }
  box(lineX,1.62,lineD,.82,.13,6.55,'#a5aeaa');
  box(lineX-.74,.854,lineD,.035,.034,6.55,steel);
  glass(lineX-.235,1.37,lineD,6.10,.44,-Math.PI/2);
  for(let d=10.72;d<16.16;d+=.75){
    box(lineX-.02,.913,d,.51,.029,.53,'#646e68');
    box(lineX-.02,.932,d,.43,.014,.45,'#8a9890');
    box(lineX+.12,.951,d,.067,.018,.13,'#c3cac0');
  }
  sign('배식',lineX,2.26,back-.04,1.39,.30,{ink:'#435b4c',paper:null});
  // On the turn into the wider dining room, a hanging sign remains visible from the entry.
  for(const x of [2.04,3.81])box(x,3.03,7.60,.019,.64,.019,steel);
  box(2.925,2.66,7.60,2.14,.34,.065,'#67806d');
  sign('서맛골   식사 공간',2.925,2.66,7.557,2.05,.27,{ink:'#fff8e7',paper:null});
  sign('출구   EXIT',2.925,2.66,7.643,2.05,.27,{ink:'#fff8e7',paper:null},Math.PI);

  // A continuous set of landscape prints follows the tables on the dining-room wall.
  const panorama=document.createElement('canvas');panorama.width=1024;panorama.height=224;
  const g=panorama.getContext('2d'),sky=g.createLinearGradient(0,0,0,190);
  sky.addColorStop(0,'#a2cbd3');sky.addColorStop(.72,'#e2dfbc');sky.addColorStop(1,'#adc1a6');
  g.fillStyle=sky;g.fillRect(0,0,1024,224);
  for(const [base,amplitude,col] of [[91,19,'#a6b9b0'],[113,24,'#829b91'],[134,28,'#6d8877']]){
    g.beginPath();g.moveTo(0,224);
    for(let x=0;x<=1024;x+=4)g.lineTo(x,base+amplitude*Math.sin(x*.013+base)+amplitude*.42*Math.sin(x*.031));
    g.lineTo(1024,224);g.closePath();g.fillStyle=col;g.fill();
  }
  g.fillStyle='#92ada5';g.fillRect(0,154,1024,70);
  // Reflections and changing leaf colours give each framed section a distinct crop.
  let seed=3291;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  for(let i=0;i<280;i++){
    const x=random()*1024,y=180+random()*44;
    g.fillStyle=i%3===0?'#b3c0ab':'#859e95';g.fillRect(x,y,4+random()*22,1);
  }
  for(let i=0;i<120;i++){
    const x=random()*1024,y=141+7*Math.sin(x*.013),h=8+random()*30;
    g.fillStyle=['#668169','#829267','#9c986c','#a8926a'][Math.floor(x/256)];
    g.beginPath();g.ellipse(x,y-h*.5,h*.34,h*.65,0,0,2*Math.PI);g.fill();
  }
  box(right-.044,1.80,3.95,.08,1.52,6.28,'#929388');
  picture(panorama,right-.091,1.80,3.95,6.18,1.39,-Math.PI/2);
  for(const d of [1.90,3.95,6.00])box(right-.098,1.80,d,.023,1.42,.045,'#ddded3');

  // Extend the photographic reference's framed landscape band along the second seating bank.
  box(left+.044,1.87,12.85,.079,1.49,7.26,'#929388');
  picture(panorama,left+.091,1.87,12.85,7.16,1.37,Math.PI/2);
  for(const d of [10.47,12.85,15.23])box(left+.098,1.87,d,.022,1.42,.048,'#ddded3');
  for(const [d,kor] of [[11.53,'일품'],[14.69,'일반식']]){
    box(hallRight-.032,1.93,d,.060,.64,1.53,'#90a193');
    sign(kor,hallRight-.071,2.00,d,1.45,.27,{ink:'#354f43',paper:null},-Math.PI/2);
    box(hallRight-.074,1.76,d,.018,.021,1.30,'#e0e6d6');
  }

  // Tray return hatch and its stainless-steel guide rails at the far end.
  box(3.27,1.49,back-.077,2.50,1.14,.14,'#a3a7a1');
  box(3.27,1.43,back-.157,2.26,.80,.035,'#474d4b');
  box(3.27,1.68,back-.185,2.23,.24,.025,'#747975');
  box(3.27,1.00,back-.176,2.53,.069,.34,steel);
  for(const z of [back-.22,back-.32])box(3.27,1.052,z,2.46,.031,.036,'#c6c9c0');
  sign('식기 반납',3.27,2.26,back-.091,1.15,.28,{ink:'#374740',paper:null});
  box(.40,2.04,back-.038,2.38,.91,.072,'#a99f88');
  sign('서맛골',.40,2.17,back-.083,2.20,.41,{ink:'#f6f3df',paper:'#657c6a'});
  sign('서측 학생식당',.40,1.80,back-.081,2.20,.25,{ink:'#435047',paper:'#e2ddc9'});
}
