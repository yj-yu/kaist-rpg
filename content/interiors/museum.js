// The public hall has pale exhibition walls, grey flooring, track lighting and low plinths.
// The framed prints and folded metal study are original pieces for the game.
function printStudy(blue) {
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=320;
  const p=canvas.getContext('2d');
  p.fillStyle=blue?'#d1d8ca':'#eee2c0';p.fillRect(0,0,384,320);
  if(blue){
    for(const [x,y,r,colour] of [[157,114,91,'#294556'],[177,142,76,'#657e72'],[150,172,61,'#386069']]){
      p.fillStyle=colour;p.beginPath();p.arc(x,y,r,0,2*Math.PI);p.fill();
    }
    p.fillStyle='#bd7853';p.fillRect(201,57,25,198);
    for(let i=0;i<6;i++){
      p.strokeStyle='#e1d7b5';p.lineWidth=1.5;p.beginPath();p.moveTo(38,252+i*4);
      p.bezierCurveTo(98,197,235,270,338,174+i*4);p.stroke();
    }
  }else{
    for(const [y,colour] of [[91,'#d6af78'],[133,'#c5835c'],[171,'#a25740'],[212,'#644e4e']]){
      p.fillStyle=colour;p.beginPath();p.moveTo(0,y+45);p.bezierCurveTo(87,y-57,202,y+74,384,y-11);
      p.lineTo(384,320);p.lineTo(0,320);p.fill();
    }
    p.fillStyle='#ebd3a2';p.beginPath();p.arc(254,75,27,0,2*Math.PI);p.fill();
  }
  let seed=blue?47:233;
  for(let i=0;i<6800;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const x=seed%384,y=(seed>>>12)%320;
    p.fillStyle=seed&1?'#fff9e11b':'#30221812';
    p.fillRect(x,y,1+(seed%4),1);
  }
  return canvas;
}

export default function museum({box,glass,sign,picture}) {
  const right=4.6,back=19.4,metal='#899693',rail='#4c514e';
  // Clear sidelights reveal the actual arcade outside as one moves along the lobby.
  for(const u of [-2.905,2.905])glass(u,1.16,.013,3.38,2.32);
  glass(0,2.66,.013,9.15,.56);
  for(const u of [-right,-2.92,2.92,right])box(u,1.50,.038,.052,2.98,.072,metal);
  for(const u of [-2.905,2.905])box(u,.078,.042,3.38,.12,.072,metal);
  box(0,2.39,.038,9.2,.055,.072,metal);

  // Tight joints in the polished floor and a shadow gap around the plaster walls.
  for(let x=-3.7;x<right;x+=1.20)box(x,.002,back/2,.008,.004,back,'#a5a398');
  for(let d=.58;d<back;d+=1.20)box(0,.002,d,right*2,.004,.008,'#a5a398');
  for(const x of [-4.578,4.578])box(x,.067,back/2,.046,.13,back,'#a9a89d');
  box(0,.067,back-.024,9.22,.13,.048,'#a9a89d');
  // Long dark ceiling tracks carry individual adjustable spot heads.
  for(const x of [-2.68,0,2.68]){
    box(x,3.018,back/2,.052,.054,back-.25,rail);
    for(const d of [1.4,3.65,6.0,7.76,10.2,12.9,15.6,18.4]){
      box(x,2.951,d,.048,.10,.048,'#696b66');
      box(x,2.870,d,.12,.094,.19,'#70726d');
      box(x,2.819,d,.092,.009,.14,'#fff2c9');
    }
  }

  // Soft pools from the ceiling tracks and the shadow at the cornice carry depth
  // across the pale plaster, even on graphics tiers without per-light shadows.
  const wash=document.createElement('canvas');wash.width=640;wash.height=240;
  const paint=wash.getContext('2d');
  paint.scale(1,.86);
  for(const cx of [83,255,430,557]){
    const glow=paint.createRadialGradient(cx,95,0,cx,95,96);
    glow.addColorStop(0,'rgba(255,241,214,.24)');glow.addColorStop(.58,'rgba(255,244,221,.11)');
    glow.addColorStop(1,'rgba(255,244,221,0)');
    paint.fillStyle=glow;paint.fillRect(cx-97,0,194,202);
  }
  paint.setTransform(1,0,0,1,0,0);
  const edge=paint.createLinearGradient(0,0,0,26);
  edge.addColorStop(0,'rgba(45,45,40,.16)');edge.addColorStop(1,'rgba(45,45,40,0)');
  paint.fillStyle=edge;paint.fillRect(0,0,640,26);
  picture(wash,0,1.525,back-.006,9.19,3.045);

  // Broad floating frames, set off the plaster so their edge and shadow line are visible.
  for(const side of [-1,1])box(side*3,1.5,8.41,3.2,3,.16,'#e3e0d5');
  for(const [x,blue] of [[-2.87,true],[2.87,false]]){
    box(x,1.62,8.28,1.64,1.39,.11,'#655f54');
    box(x,1.62,8.208,1.59,1.34,.035,'#ddd6c6');
    picture(printStudy(blue),x,1.62,8.186,1.40,1.165);
    box(x+.75,1.12,8.307,.24,.105,.028,'#d4cfc1');
  }
  sign('정문술홀',-2.87,2.78,8.31,1.76,.31,{ink:'#4d5350'});
  sign('Chung Moon Soul Hall',-2.87,2.51,8.31,1.89,.15,{ink:'#70716c'});

  // An original, freestanding folded metal study on the low island plinth.
  const px=-2.325,pd=4.675;
  box(px,.045,pd,1.60,.09,1.09,'#777a72');
  box(px,.29,pd,1.65,.44,1.15,'#e5e1d5');
  box(px,.518,pd,1.66,.027,1.15,'#f1ecdf');
  // Each open fan consists of a bent strip of equal-width folds; the rim
  // sweeps upward, leaving daylight visible between the two opposing profiles.
  for(const [offset,phase,rise,colours] of [[-.16,.18,1.08,['#515c59','#64716a']],
      [.20,2.98,.70,['#99816d','#ac9178']]]){
    for(let i=0;i<10;i++){
      const t=i/9,a=phase+2.83*t,h=.16+rise*Math.sin(Math.PI*(.12+.82*t));
      const x=px+offset+.37*Math.cos(a),d=pd+.33*Math.sin(a);
      box(x,.535+h/2,d,.126,h,.027,colours[i%2],a+Math.PI*.5);
    }
  }

  // A low slatted bench faces the island and leaves a clear return to the doors.
  for(const x of [2.06,3.70])box(x,.21,6.07,.10,.36,.48,'#64675e');
  for(let i=-2;i<=2;i++)box(2.88,.428,6.07+i*.12,2,.09,.106,'#a28b70');

  // A second exhibition bay holds an original suspended mobile above a square
  // plinth; varying hanging heights expose different silhouettes while walking.
  const mx=-2.60,md=13.15;
  box(mx,.057,md,1.72,.11,1.57,'#797971');
  box(mx,.28,md,1.78,.34,1.64,'#dedbd0');
  for(const [dx,dd,length,colour,angle] of [[-.42,.10,.85,'#637b7a',-.6],[.16,.31,1.04,'#ae845c',.38],
      [.43,-.22,1.32,'#79787a',-.31],[-.17,-.30,1.52,'#aa6456',.54]]){
    box(mx+dx,3.025-length/2,md+dd,.016,length,.016,'#696963');
    const level=3.025-length;
    box(mx+dx,level-.14,md+dd,.46,.28,.025,colour,angle);
    box(mx+dx+.02,level-.32,md+dd,.27,.08,.027,colour,angle);
  }
  // A long rear relief is assembled from folded strips with actual depth.
  const relief=['#516b69','#aab3a0','#c79070','#825b54'];
  box(.15,1.66,back-.088,5.72,1.68,.16,'#706a5e');
  box(.15,1.66,back-.184,5.58,1.53,.043,'#e4dcc7');
  for(let i=0;i<28;i++){
    const x=-2.42+i*.19,y=1.63+.16*Math.sin(i*.29);
    const h=.44+.55*(1+Math.sin(i*.47))*.5;
    box(x,y,back-.269,.14,h,.047,relief[Math.floor(i/7)],Math.sin(i*.31)*.47);
  }
  box(.15,.62,back-.071,1.39,.24,.083,'#cccbbf');
  sign('겹과 결',.15,.62,back-.122,1.24,.16,{ink:'#545850'});
  for(const x of [2.15,3.74])box(x,.227,15.32,.096,.39,.43,'#61645d');
  for(const d of [-.17,0,.17])box(2.95,.461,15.32+d,1.76,.083,.15,'#a78a69');
}
