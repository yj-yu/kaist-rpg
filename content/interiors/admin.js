// Public reception at E14. The blue canopy and glazing follow the campus map
// photograph. Counter, seating and finishes approximate an administration lobby.
export default function administration({box,glass,sign}) {
  const half=4.5,back=7.32,height=3.37,head=2.24,door=1.17;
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
    for(const d of [1.45,4.16,6.45]){
      box(s*2.39,height-.042,d,.51,.062,.54,silver);
      box(s*2.39,height-.080,d,.446,.021,.476,'#fff0d6');
    }
  }
  // Brushed directory letters sit on a wood backing behind the stone counter.
  box(-2.42,1.57,back-.087,3.95,3.08,.155,'#ac926f');
  for(let i=0;i<24;i++)box(-4.30+i*.165,1.57,back-.168,.014,3.04,.018,'#8f7659');
  box(-2.42,2.02,back-.20,2.90,.93,.070,blue);
  sign('KAIST  본관',-2.42,2.14,back-.244,2.61,.37,{ink:'#f0f1e8'});
  sign('Main Administration Building',-2.42,1.85,back-.244,2.69,.20,{ink:'#d9e1de'});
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
  box(1.03,1.62,back-.07,2.25,1.59,.13,'#767b74');
  box(1.03,1.62,back-.15,2.17,1.51,.038,'#efede2');
  sign('본관 부서 안내',1.03,2.12,back-.182,1.86,.28,{ink:blue});
  for(const [i,text] of ['교무처','연구처','기획처','행정처'].entries()){
    const y=1.83-i*.223;
    box(1.03,y-.116,back-.179,1.91,.012,.01,silver);
    sign(text,1.03,y,back-.190,1.60,.196,{ink:'#424c49'});
  }
  // Three joined seats with distinct pads, rear rails and two floor supports.
  for(const d of [2.72,4.32])box(3.94,.22,d,.44,.44,.083,'#616962');
  box(3.94,.357,3.54,.18,.112,2.04,'#636963');
  for(const d of [2.84,3.54,4.24]){
    box(3.94,.478,d,.56,.12,.65,'#798983');
    box(4.17,.706,d,.11,.43,.65,'#83918a');
    box(4.22,.90,d,.05,.045,.65,silver);
  }
}
