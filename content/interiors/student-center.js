// W2 서맛골. KAIST's dining guide shows white four-seat tables, red and green chairs,
// light stone aisles, dark perimeter tile and staggered luminous ceiling coffers.
export default function furnishWestCafeteria({box,glass,sign,picture}) {
  const left=-1.66,right=7.60,back=7.80,ceiling=3.35;
  const steel='#99a1a0',stone='#c5c0b4',white='#e2e2d7';
  for(const x of [-1.235,1.235])glass(x,1.08,.018,.55,2.16);
  glass(0,2.495,.018,3.02,.67);
  // The entry leads along the stone aisle, with the places set back behind the swinging doors.
  const mid=(left+right)/2;
  for(const x of [left+.22,right-.22])box(x,.006,back/2,.44,.012,back,'#686965');
  for(let x=left+.44;x<right;x+=.91)box(x,.008,back/2,.012,.008,back,'#93958e');
  for(let d=.42;d<back;d+=.91)box(mid,.010,d,right-left,.008,.012,'#93958e');
  for(const x of [left+.028,right-.028])box(x,.079,back/2,.054,.158,back,'#959893');
  box(mid,.079,back-.024,right-left,.158,.046,'#959893');
  for(const x of [-.37,1.60,3.57,5.54])for(const d of [1.32,3.72,6.12]){
    box(x,ceiling-.075,d,1.58,.15,1.43,stone);
    box(x,ceiling-.16,d,1.45,.045,1.30,white);
    box(x,ceiling-.187,d,1.00,.018,.26,'#fff6de');
  }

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
