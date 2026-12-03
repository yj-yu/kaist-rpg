// Public reception at E14. The blue canopy and glazing follow the campus map
// photograph. Counter, seating and finishes approximate an administration lobby.
export default function administration({box,glass,sign}) {
  const half=4.5,back=17.8,height=3.37,head=2.24,door=1.17;
  const metal='#b3bab3',walnut='#8a6e53',blue='#324c75',silver='#b2b1a5';
  for(const s of [-1,1]){
    const bay=(half-door)/2;
    for(let i=0;i<2;i++){
      const x=s*(door+bay*(i+.5));
      glass(x,head/2,.018,bay-.07,head-.07);
      glass(x,(height+head)/2,.018,bay-.07,height-head-.07);
      box(s*(door+bay*i),height/2,.026,.065,height,.10,metal);
    }
    box(s*(door+half)/2,.07,.026,half-door,.13,.10,metal);
  }
  glass(0,(height+head)/2,.018,door*2-.06,height-head-.07);
  box(0,head+.027,.032,half*2,.061,.107,metal);
  for(let x=-4.12;x<half;x+=.81)box(x,.003,back/2,.009,.006,back,'#a3a198');
  for(let d=.32;d<back;d+=.81)box(0,.003,d,half*2,.006,.009,'#a3a198');
  box(0,.014,.99,2.65,.023,1.73,'#686e68');
  for(let d=.16;d<1.82;d+=.076)box(0,.030,d,2.57,.013,.019,'#535a54');
  for(const s of [-1,1]){
    box(s*(half-.026),.083,back/2,.051,.166,back,'#97968c');
    for(const d of [1.45,4.16,6.45,9.50,12.50,15.70]){
      box(s*2.39,height-.042,d,.51,.062,.54,silver);
      box(s*2.39,height-.080,d,.446,.021,.476,'#fff0d6');
    }
  }
  // The free-standing reception back wall and directory flank a 2.9 m route
  // to the visitor area. Their solid footprints leave the centre passage open.
  const screen=7.30;
  for(const side of [-1,1])box(side*2.975,1.58,screen,3.05,3.16,.2,'#dad8cc');
  box(-2.975,1.57,screen-.105,3.03,3.08,.065,'#ac926f');
  for(let i=0;i<18;i++)box(-4.40+i*.163,1.57,screen-.143,.014,3.04,.018,'#8f7659');
  box(-2.975,2.02,screen-.172,2.64,.92,.045,blue);
  sign('KAIST  본관',-2.975,2.14,screen-.202,2.45,.37,{ink:'#f0f1e8'});
  sign('Main Administration Building',-2.975,1.85,screen-.202,2.47,.20,{ink:'#d9e1de'});
  const cx=-3.305,cd=5.69;
  box(cx,.091,cd,1.86,.18,2.36,'#79776f');
  box(cx,.523,cd,1.87,.74,2.35,'#b5b3a6');
  box(cx,.93,cd,1.95,.105,2.46,'#ebe7d6');
  for(let d=4.57;d<6.84;d+=.38)box(cx+.942,.525,d,.018,.71,.013,'#949389');
  box(cx-.16,1.028,cd+.30,.31,.076,.19,'#656962');
  box(cx-.16,1.14,cd+.30,.061,.18,.057,'#585d58');
  box(cx-.16,1.28,cd+.30,.47,.26,.05,'#485451');
  box(cx+.56,1.044,cd-.77,.29,.116,.11,blue);
  sign('안내',cx+.56,1.05,cd-.833,.25,.10,{ink:'#eeeeea'});
  // Public directory lists the administrative offices without guessing floor numbers.
  box(2.96,1.62,screen-.14,2.25,1.59,.13,'#767b74');
  box(2.96,1.62,screen-.195,2.17,1.51,.038,'#efede2');
  sign('본관 부서 안내',2.96,2.12,screen-.224,1.86,.28,{ink:blue});
  for(const [i,text] of ['교무처','연구처','기획처','행정처'].entries()){
    const y=1.83-i*.223;
    box(2.96,y-.116,screen-.220,1.91,.012,.01,silver);
    sign(text,2.96,y,screen-.224,1.60,.196,{ink:'#424c49'});
  }
  // Three joined seats with distinct pads, rear rails and two floor supports.
  for(const d of [2.72,4.32])box(3.94,.22,d,.44,.44,.083,'#616962');
  box(3.94,.357,3.54,.18,.112,2.04,'#636963');
  for(const d of [2.84,3.54,4.24]){
    box(3.94,.478,d,.56,.12,.65,'#798983');
    box(4.17,.706,d,.11,.43,.65,'#83918a');
    box(4.22,.90,d,.05,.045,.65,silver);
  }

  // Opposing upholstered benches with timber arms form the visitor lounge.
  // Its writing counter is at the far left, leaving the middle aisle accessible.
  for(const side of [-1,1]){
    const x=side*3.96,d=12.15;
    box(x,.20,d,.67,.30,3.43,'#655f53');
    for(let seat=0;seat<5;seat++){
      const station=d+(seat-2)*.66;
      box(x,.471,station,.75,.195,.633,'#84918a');
      box(x+side*.305,.759,station,.14,.45,.635,'#718179');
    }
    for(const offset of [-1.74,1.74]){
      box(x,.49,d+offset,.77,.48,.074,walnut);
      box(x,.743,d+offset,.78,.055,.098,'#aa8e6a');
    }
  }
  // Felt-lined timber panels behind each bench follow the joints between seats.
  for(const side of [-1,1]){
    for(let n=0;n<7;n++){
      const d=10.2+n*.64;
      box(side*4.47,1.22,d,.052,2.12,.628,n%2?'#c1b8a6':'#c7bfaf');
      for(const y of [.35,1.02,1.7])
        box(side*4.435,y,d,.023,.019,.61,'#aba391');
    }
    box(side*4.43,2.31,12.12,.07,.041,4.49,'#938a79');
  }
  sign('현관 · 출구',2.92,1.68,screen+.112,1.20,.25,{ink:'#526465'},Math.PI);
  const host=-3.295,desk=16.39;
  box(host,.755,desk,1.89,.075,1.34,walnut);
  for(const side of [-.84,.84])box(host+side,.36,desk,.080,.72,1.15,'#81786b');
  for(const u of [-.49,.07]){
    box(host+u,.808,desk-.16,.37,.014,.28,'#e3dfcf',-.08);
    box(host+u,.819,desk-.17,.27,.007,.013,'#7e8380',-.08);
  }
  box(host+.56,.869,desk+.30,.27,.15,.23,blue);
  box(host+.56,.948,desk+.30,.24,.018,.20,'#dce0d7');
  // Horizontal acoustic battens and the visit information sign anchor the far wall.
  box(.28,1.49,back-.074,5.38,2.98,.14,'#bcab90');
  for(let i=0;i<13;i++)
    box(.28,.19+i*.215,back-.153,5.30,.038,.041,'#9c8a70');
  box(.28,1.77,back-.194,3.46,1.32,.058,blue);
  sign('방문객 대기 공간',.28,1.96,back-.232,3.11,.35,{ink:'#f4f1e7'});
  sign('Visitor Lounge',.28,1.57,back-.232,2.48,.23,{ink:'#d9e2e2'});
}
