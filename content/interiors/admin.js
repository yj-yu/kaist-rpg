// Public reception at E14. The blue canopy and glazing follow the campus map
// photograph. Counter, seating and finishes approximate an administration lobby.
export default function administration({box,glass,sign,solid}) {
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

  // Visitors can pass behind the former lounge display into either office wing.
  // The two long sides are divided into consultation bays off a transverse hall.
  solid(-2.42,3.0,back-.18,back+.04);
  for(const side of [-1,1])solid(side===1?4.39:-4.50,side===1?4.50:-4.39,9.87,14.37);
  const front=1.12,far=19.7;
  for(const [l,r] of [[-40.92,-4.51],[4.51,37.09]]){
    for(let x=l+.6;x<r;x+=1.20)box(x,.003,(far+front)/2,.009,.006,far-front,'#a9a79d');
    for(let d=front+.6;d<far;d+=1.2)box((r+l)/2,.003,d,r-l,.006,.009,'#a9a79d');
    box((l+r)/2,.012,10.11,r-l,.017,2.52,'#bab7aa');
    for(const d of [8.84,11.38])box((l+r)/2,.022,d,r-l,.010,.036,'#918d80');
  }
  for(const x of [-28,-16,15,27]){
    for(const [start,end] of [[2.06,8.04],[12.17,18.70]]){
      const mid=(start+end)/2,len=end-start;
      box(x,.585,mid,.15,1.17,len,'#c6beab');
      glass(x,1.89,mid,len-.06,1.4,Math.PI/2);
      for(const z of [start,mid,end])box(x,1.83,z,.086,1.49,.062,metal);
      box(x,2.62,mid,.103,.071,len,metal);
      solid(x-.10,x+.10,start-.03,end+.03);
    }
  }
  function conferenceTable(x,d,w=4.55){
    box(x,.758,d,w,.088,1.29,walnut);
    for(const off of [-w*.34,w*.34])box(x+off,.367,d,.104,.734,1.00,'#7b786d');
    for(const side of [-1,1])for(const seat of [-.30,0,.30]){
      const cx=x+w*seat,cd=d+side*1.00;
      box(cx,.438,cd,.49,.095,.47,'#798883');
      box(cx,.688,cd+side*.20,.49,.43,.073,'#6c7d78');
      box(cx,.226,cd,.08,.37,.08,'#676c64');
      box(cx,.060,cd,.40,.05,.37,'#676c64');
    }
    for(const u of [-.22,.28])box(x+w*u,.813,d,.34,.016,.29,'#e2dcc9',u*.28);
    solid(x-w/2,x+w/2,d-1.24,d+1.24);
  }
  function consultationDesk(x,d){
    box(x,.12,d,3.44,.23,1.27,'#888377');
    box(x,.565,d,3.52,.69,1.32,'#c4bcaa');
    box(x,.952,d,3.68,.088,1.43,'#e3ddca');
    for(const u of [-1.32,-.79,-.26,.27,.80,1.33])
      box(x+u,.555,d-.669,.012,.64,.012,'#928c7e');
    for(const u of [-.76,.76]){
      box(x+u,1.023,d,.27,.040,.17,'#58615b');
      box(x+u,1.15,d,.058,.22,.059,'#505a53');
      box(x+u,1.30,d,.47,.27,.045,'#424a46');
    }
    solid(x-1.84,x+1.84,d-.72,d+.72);
  }
  for(const x of [-35.3,-22.0,-10.9]){consultationDesk(x,5.30);conferenceTable(x,15.6,3.75);}
  for(const x of [9.5,20.9,32.0]){conferenceTable(x,5.45);conferenceTable(x,15.55,5.6);}
  for(const [x,label] of [[-35.3,'방문 상담'],[-22.0,'부서 안내'],[20.9,'회의 공간']]){
    for(const u of [-.78,.78])box(x+u,3.10,8.12,.025,.50,.025,metal);
    box(x,2.69,8.12,2.48,.43,.067,blue);
    sign(label,x,2.69,8.077,2.28,.33,{ink:'#eeeee5'});
    sign(label,x,2.69,8.163,2.28,.33,{ink:'#eeeee5'},Math.PI);
  }
  // Suspended linear fittings mark the office bays; the wider aisle stays free.
  for(const x of [-35,-22,-10,9,21,32])for(const d of [4.8,10,15.8]){
    box(x,height-.033,d,2.35,.052,.27,silver);
    box(x,height-.071,d,2.22,.023,.21,'#fff1d8');
  }
}
