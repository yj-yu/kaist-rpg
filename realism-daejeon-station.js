/* Daejeon Station, west plaza. All mesh dimensions below are image-based estimates. */
(() => {
  "use strict";

  const west = [-.921,.389];

  window.KaistDaejeonRealism = Object.freeze({
    "kr:80:273:229": {
      observation:{
        approved:true, source:"https://commons.wikimedia.org/wiki/File:Q20919_Daejeon_Station_A01.jpg",
        attribution:"*Youngjin, Wikimedia Commons",
        license:"CC-BY-SA-3.0",
        patch:{wall:"#677b83",trim:"#c5cbcb",glass:"#375e73",finish:"glass"},
        streetView:{lat:36.331935,lon:127.432731,pan:63,date:"2026-10-29"}
      },
      front:west,
      sign:{id:"realism:daejeon-station-west",label:"대전역",width:6.1,height:1.42,position:.80,
        elevation:10.64,ink:"#f5f4e9"},
      draw({height, length, panel, face, point, front:edge}) {
        // The west curtain wall is three unequal strips. The light fascia and red panel sit ahead of its mullions.
        panel(0,1,0,height,.03,0x677b83);
        panel(0,1,0,height*.10,.065,0x9d9b8e);
        const bands = [[.10,.30,0x263c47],[.34,.62,0x2c5267],[.67,.87,0x537589]];
        const panes = Math.round(length/2.38);
        for (const [bottom,top,glass] of bands) {
          panel(.024,.98,height*bottom,height*top,.081,glass);
          for (let i=1;i<panes;i++) {
            const left=(i+.065)/panes, right=(i+.935)/panes;
            const tone=[0x375d70,0x41677a,0x305264,0x3f6270,0x416475][(i*7)%5];
            if (bottom>.3) {
              panel(left,right,height*(top-.065),height*(top-.006),.09,tone);
              if (i%4!==1) panel(left,right,height*(bottom+.006),height*(bottom+.032),.093,0x263e4a);
            } else if (i%5===2) {
              panel(left,right,height*.178,height*.285,.095,0x39575e);
            }
          }
          for (let i=1;i<panes;i++) {
            const center=i/panes, half=.057/length;
            panel(center-half,center+half,height*bottom,height*top,.106,0x9eaeb1);
          }
        }
        panel(.014,.987,height*.295,height*.341,.18,0xc7cbc3);
        panel(.015,.986,height*.620,height*.650,.176,0xbdc4bf);
        panel(.04,.64,height*.645,height*.677,.207,0xad4038);

        // The plaza doors are recessed between sections of clear ground-floor glazing.
        for (const [left,right] of [[.112,.31],[.72,.93]]) {
          panel(left,right,.08,3.13,.119,0x25333a);
          for (let i=0;i<=5;i++) {
            const center=left+(right-left)*i/5;
            panel(center-.003,center+.003,.08,3.13,.145,0xb5b9ad);
          }
          panel(left,right,2.38,2.48,.15,0xa9aeaa);
        }
        face([point(.708,3.68,.13),point(.948,3.68,.13),
          point(.948,3.58,2.02),point(.708,3.58,2.02)],0xc2c4bb);
        face([point(.708,3.42,2.04),point(.948,3.42,2.04),
          point(.948,3.58,2.04),point(.708,3.58,2.04)],0xa5aba5,"wall");

        const low=height*.861, high=height*.954;
        // Project the broad eave over the west entrance and model its visible underside.
        face([point(0,high,0),point(1,high,0),point(1,high,2.8),point(0,high,2.8)],0xc5cbcb);
        face([point(0,low,2.8),point(1,low,2.8),point(1,high,2.8),point(0,high,2.8)],0xa8b1b0,"wall");
        face([point(0,low,2.8),point(1,low,2.8),point(1,low,0),point(0,low,0)],0xa9adab,"underside");
        for (let i=1;i<panes;i++) {
          const u=i/panes;
          face([point(u-.001,low,2.802),point(u+.001,low,2.802),
            point(u+.001,high,2.802),point(u-.001,high,2.802)],0x9fa8a8,"wall");
        }

        // The raised screened block is visible behind the canopy in the plaza frame.
        const [left,right,near,far]=[.63,.703,-7.9,-12.4];
        const screenTop=height+1.65;
        face([point(left,height,near),point(right,height,near),
          point(right,screenTop,near),point(left,screenTop,near)],0x9da9a7,"wall");
        face([point(left,height,near),point(left,screenTop,near),
          point(left,screenTop,far),point(left,height,far)],0x859390,{nx:-edge.ux,nz:-edge.uz});
        face([point(right,height,far),point(right,screenTop,far),
          point(right,screenTop,near),point(right,height,near)],0x879390,{nx:edge.ux,nz:edge.uz});
        face([point(left,height,far),point(left,screenTop,far),
          point(right,screenTop,far),point(right,height,far)],0x9a9fa0,{nx:-edge.nx,nz:-edge.nz});
        face([point(left,screenTop,near),point(right,screenTop,near),
          point(right,screenTop,far),point(left,screenTop,far)],0xb5b8b2);
        for (let h=height+.2;h<screenTop-.1;h+=.16)
          face([point(left,h,near+.005),point(right,h,near+.005),
            point(right,h+.038,near+.005),point(left,h+.038,near+.005)],0x7e8d91,"wall");
      }
    }
  });

  window.KaistDaejeonRealismFront = (points, profile) => {
    const winding=points.reduce((sum,[x,z],i)=>{
      const [ex,ez]=points[(i+1)%points.length];
      return sum+x*ez-z*ex;
    },0)>0 ? 1 : -1;
    let best;
    for (let i=0;i<points.length;i++) {
      const [x,z]=points[i], [ex,ez]=points[(i+1)%points.length];
      const length=Math.hypot(ex-x,ez-z);
      if (length<3) continue;
      const ux=(ex-x)/length, uz=(ez-z)/length, nx=winding*uz, nz=-winding*ux;
      if (profile.frontAt && Math.hypot((x+ex)/2-profile.frontAt[0],(z+ez)/2-profile.frontAt[1])>.25) continue;
      if (profile.front && nx*profile.front[0]+nz*profile.front[1]<.97) continue;
      if (best && best.length>=length) continue;
      best=winding>0 ? {x,z,length,ux,uz,nx,nz} : {x:ex,z:ez,length,ux:-ux,uz:-uz,nx,nz};
    }
    return best;
  };
})();
