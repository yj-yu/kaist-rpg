/* Daeheung-dong Cathedral. Elevation details and dimensions are image-based estimates unless cited. */
(() => {
  "use strict";
  const cathedral = {
    observation:{
      approved:true, source:"https://www.djjunggu.go.kr/prog/cultureAssets/tour/sub03_03_01/C01/view.do?cntNo=47",
      attribution:"대전 중구 국가등록문화유산 안내",
      patch:{wall:"#dad9ce",trim:"#c7c8be",glass:"#495956",finish:"stone"},
      streetView:[
        {date:"2026-11-03",lat:36.326757,lon:127.427035,pan:244.37},
        {date:"2026-11-02",lat:36.326346,lon:127.426655,pan:335.14}
      ]
    },
    faces:[
      {frontAt:[5893.95,4789.7],role:"entrance"},
      {frontAt:[5876.05,4813.15],role:"nave"}
    ],
    draw({height:H,front:edge,point,panel,face,role}) {
      const stone=0xd8d8d0, underside=0xa6a299;
      const at=point;
      if (role==="nave") {
        // The tall slit windows sit in recesses at the ends of the folded bays.
        const bays=10, start=.075, end=.91, pitch=(end-start)/bays;
        for (let i=0;i<bays;i++) {
          const a=start+i*pitch, b=a+pitch;
          const lower=1.8, upper=H-.33;
          panel(a,b,lower,upper,.045,0x936b58);
          panel(a,a+pitch*.15,lower+.1,upper-.10,.074,0x495956);
          const jamb=a+pitch*.16;
          face([at(jamb,lower,.072),at(jamb,upper,.072),
            at(b,upper,.80),at(b,lower,.8)],stone,"wall");
          face([at(b,lower,.08),at(b,upper,.08),
            at(b,upper,.80),at(b,lower,.80)],underside,{nx:edge.ux,nz:edge.uz});
          for (let y=lower+1;y<upper;y+=1.0)
            panel(a,a+pitch*.15,y,y+.045,.09,0xc0c2b9);
        }
        panel(0,1,H-.33,H,.86,0xdbdbd1);
        face([at(0,H,.045),at(1,H,.045),at(1,H,.86),at(0,H,.86)],stone);
      } else {
        const towerPanel=panel;
        for (const [a,b] of [[.07,.23],[.77,.93]]) {
          for (let bay=0;bay<5;bay++) {
            const x=a+(bay+.5)*(b-a)/5;
            panel(x-.008,x+.008,6.5,13,.055,0x30464e);
            for (let y=7.1;y<12.8;y+=.72)
              panel(x-.008,x+.008,y,y+.060,.067,0x888f8d);
            for (const [low,high] of [[.82,2.25],[2.68,4.06],[4.57,5.9]])
              panel(x-.010,x+.010,low,high,.062,0x3c494b);
          }
        }
        panel(.247,.753,0,5.5,.095,0xb5aca6);
        for (const [a,b] of [[.28,.37],[.43,.57],[.63,.72]]) {
          panel(a,b,.52,4.24,.14,0x433d38);
          panel(a-.009,a+.008,.52,4.24,.23,0x9e8e85);
          panel(b-.008,b+.009,.52,4.24,.23,0x9e8e85);
          panel((a+b)/2-.0015,(a+b)/2+.0015,.60,4.11,.166,0x292722);
        }
        for (const x of [.256,.376,.414,.587,.623,.741])
          panel(x,x+.018,.35,4.82,.26,0xbdaea7);
        // The front doors sit behind a stone landing and a short flight of shallow treads.
        const left=.253, right=.747, landing=.52;
        face([at(left,landing,.12),at(right,landing,.12),
          at(right,landing,2.57),at(left,landing,2.57)],0xaaa79c);
        for (let step=0;step<4;step++){
          const rise=landing/4, y=landing-step*rise;
          const start=2.57+step*.41, end=start+.41;
          face([at(left,y,start),at(right,y,start),at(right,y,end),at(left,y,end)],0xa6a49b);
          face([at(left,y-rise,end),at(right,y-rise,end),at(right,y,end),at(left,y,end)],0x888880,"wall");
        }
        for (let i=0;i<10;i++) {
          const a=.235+i*.053, b=a+.053;
          const y0=i%2 ? 5.15 : 5.57, y1=i%2 ? 5.57 : 5.15;
          const root0=at(a,y0,.025), root1=at(b,y1,.025);
          const tip0=at(a,y0-.13,2.6), tip1=at(b,y1-.13,2.6);
          face([root0,root1,tip1,tip0],stone);
          face([tip0,tip1,at(b,y1-.32,2.6),at(a,y0-.32,2.6)],underside,"wall");
        }
      
        const tiers=[
          [.283,.717,5.50,18.6,-4.3,.62],
          [.361,.639,18.6,27.15,-3.85,.62],
          [.412,.588,27.15,33.5,-3.2,.62],
          [.454,.546,33.5,37.2,-2.6,.62]
        ];
        const shaftPositions=[.307,.336,.379,.403,.445,.478,.522,.555,.597,.621,.664,.693];
        for (const [a,b,low,high,back,front] of tiers) {
          towerPanel(a,b,low,high,front,0xd6d7cd);
          face([at(a,low,back),at(a,high,back),at(b,high,back),at(b,low,back)],
            stone,{nx:-edge.nx,nz:-edge.nz});
          face([at(a,low,back),at(a,high,back),at(a,high,front),at(a,low,front)],
            stone,{nx:-edge.ux,nz:-edge.uz});
          face([at(b,low,front),at(b,high,front),at(b,high,back),at(b,low,back)],
            stone,{nx:edge.ux,nz:edge.uz});
          face([at(a,high,back),at(b,high,back),at(b,high,front),at(a,high,front)],stone);
          for (const x of shaftPositions.filter(x=>x>a+.017&&x<b-.017)) {
            const bottom=Math.max(low+.12,7.08);
            towerPanel(x-.009,x+.009,bottom,high-.22,front+.04,0x2b4149);
            towerPanel(x-.014,x-.010,low+.08,high-.04,front+.075,0xe0dfd3);
            if (low<7)
              towerPanel(x-.009,x+.009,5.7,6.85,front+.052,0xc5c4b8);
            const cadence=high>36 ? .23 : .85;
            for (let y=bottom+cadence;y<high-.28;y+=cadence)
              towerPanel(x-.009,x+.009,y,y+.055,front+.069,0x969e95);
          }
          if (low>14) for (const [x,normal] of [[a,-1],[b,1]]) {
            const inset=x+normal*.003, e={nx:normal*edge.ux,nz:normal*edge.uz};
            face([at(inset,low+.7,-2.9),at(inset,high-.55,-2.9),
              at(inset,high-.55,-1.9),at(inset,low+.7,-1.9)],0x42545b,e);
          }
        }
        const cross=0x53524b;
        for (const [a,b,low,high] of [[.493,.507,37.2,40],[.466,.534,39.16,39.6]]) {
          towerPanel(a,b,low,high,-.2,0x53524b);
          face([at(a,low,-.55),at(a,high,-.55),at(b,high,-.55),at(b,low,-.55)],
            cross,{nx:-edge.nx,nz:-edge.nz});
          face([at(a,low,-.55),at(a,high,-.55),at(a,high,-.2),at(a,low,-.2)],
            cross,{nx:-edge.ux,nz:-edge.uz});
          face([at(b,low,-.2),at(b,high,-.2),at(b,high,-.55),at(b,low,-.55)],
            cross,{nx:edge.ux,nz:edge.uz});
          face([at(a,high,-.55),at(b,high,-.55),at(b,high,-.2),at(a,high,-.2)],cross);
        }
      }
    }
  };
  window.KaistDaejeonRealism = Object.freeze({...window.KaistDaejeonRealism,"kr:79:275:58":cathedral});
})();
