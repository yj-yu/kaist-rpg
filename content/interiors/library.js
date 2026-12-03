// E9 street vestibule, based on Gansam's ground-level photographs: grey stone,
// full-height framed glass, communal oak tables and a white, timber-topped counter.
export default function library({box,glass,sign}) {
  const half=5.4,back=8.15,height=3.46,door=1.14,head=2.24;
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
  sign('통합정보서비스센터',deskX,2.04,back-.036,2.31,.29,{ink:'#354d4e'});
  sign('Information Service',deskX,1.78,back-.036,1.96,.17,{ink:'#59625c'});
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
  // Pale upper wall, black-framed interior windows and the timber edge facing the lobby.
  box(-1.29,2.45,back-.064,6.95,.95,.116,'#646e69');
  for(let k=0;k<6;k++){
    const x=-4.19+1.15*k;
    box(x,2.46,back-.13,1.10,.86,.034,k%3===0?'#74908c':'#809593');
    box(x,2.39,back-.153,1.09,.032,.018,'#4e5753');
  }
  sign('학술문화관  ·  도서관',-.84,1.60,back-.032,3.24,.35,{ink:'#4d5450'});
  for(const x of [-3.6,0,3.6])for(const d of [1.6,4.35,7.2]){
    box(x,height-.036,d,.17,.048,.57,'#8a8d86');
    box(x,height-.065,d,.13,.018,.51,'#fff2d8');
  }
}
