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
      draw({height, length, panel, face, point}) {
        // The west curtain wall is three unequal strips. The light fascia and red panel sit ahead of its mullions.
        panel(0,1,0,height,.03,0x677b83);
        panel(0,1,0,height*.10,.065,0x9d9b8e);
        const bands = [[.10,.30,0x263c47],[.34,.62,0x2c5267],[.67,.87,0x537589]];
        const panes = Math.round(length/2.38);
        for (const [bottom,top,glass] of bands) {
          panel(.024,.98,height*bottom,height*top,.081,glass);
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

        const low=height*.861, high=height*.954;
        // Project the broad eave over the west entrance and model its visible underside.
        face([point(0,high,0),point(1,high,0),point(1,high,2.8),point(0,high,2.8)],0xc5cbcb);
        face([point(0,low,2.8),point(1,low,2.8),point(1,high,2.8),point(0,high,2.8)],0xa8b1b0,"wall");
        face([point(0,low,2.8),point(1,low,2.8),point(1,low,0),point(0,low,0)],0xa9adab,"underside");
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
