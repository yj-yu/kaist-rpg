// KAIST Sports shows the ground-floor main arena. Gansam's interior photo documents
// the wood court and the banks of coloured seats. The entry gallery is a game-scale interpretation.
export default function furnishSports({box,glass,sign}) {
  const half=4.95,sideWidth=half-1.16,deep=9.1;
  const metal='#929e99',teal='#3a615f',oak='#b99565';
  for(const side of [-1,1]){
    glass(side*(half-sideWidth/2),1.12,.02,sideWidth-.07,2.15);
    for(const u of [2.45,3.70])box(side*u,1.49,.015,.043,2.96,.092,metal);
  }
  glass(0,2.62,.02,half*2-.08,.63);

  // A standing spectator can look through the railing into a slice of the arena.
  const barrier=6.23;
  box(0,.14,barrier,9.9,.28,.13,'#9da7a0');
  box(0,1.08,barrier,9.9,.065,.084,metal);
  for(let i=-4;i<=4;i++){
    box(i*1.1,.59,barrier,.046,.94,.066,'#697b73');
    glass(i*1.1+.0,.63,barrier+.025,1.04,.79);
  }
  box(0,.04,7.27,9.86,.079,2.0,oak);
  for(let i=0;i<12;i++)box(-4.53+i*.82,.081,7.26,.012,.006,1.99,'#94805f');
  box(0,.087,7.46,9.80,.008,.046,'#efebe0');
  box(2.27,.087,7.28,.046,.008,1.92,'#efebe0');

  // Shallow risers and individual seat shells read separately through the glazed rail.
  for(let row=0;row<3;row++){
    const d=7.99+row*.43,top=.24+row*.32;
    box(0,top/2,d,9.8,top,.44,'#b4b8ae');
    for(let i=0;i<14;i++){
      const x=-4.40+i*.68;
      const c=['#c39342','#c58c45','#ab6252','#5f8690'][Math.floor(i/4)];
      box(x,top+.13,d,.42,.08,.29,c);
      box(x,top+.24,d+.13,.43,.28,.058,c);
    }
  }
  for(let i=0;i<8;i++)box(-4.31+i*1.23,2.19,deep-.07,.95,1.22,.06,'#96aba8');
  box(0,1.73,deep-.15,9.8,.085,.10,'#707f78');

  // The rest bench sits alongside the access path and leaves the rail approachable.
  const bx=-4.43;
  for(const d of [2.57,4.47]){
    box(bx,.21,d,.62,.41,.077,'#697872');
    box(bx-.34,.60,d,.055,.66,.069,'#697872');
  }
  for(const off of [-.235,0,.235])box(bx+off,.453,3.53,.215,.088,2.43,oak);
  for(const y of [.68,.875])box(bx-.36,y,3.53,.08,.15,2.42,oak);
  box(3.75,1.65,6.22,1.64,1.10,.086,teal);
  sign('주경기장',3.75,1.88,6.163,1.34,.31,{ink:'#f1f0db',paper:null});
  sign('관람 안내',3.75,1.46,6.163,1.19,.18,{ink:'#d6e1ce',paper:null});
  for(const x of [-3.18,3.18])for(const d of [2.0,4.8]){
    box(x,2.94,d,.19,.11,1.45,'#65726c');
    box(x,2.875,d,.12,.023,1.35,'#ede9d1');
  }
}
