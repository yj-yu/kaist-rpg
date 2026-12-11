/* Source-reviewed street elevations. Distances are estimates relative to mapped outlines. */
window.KaistDaejeonPhotoFacades = Object.freeze({
  "kr:79:274:344": {
    source:"https://sungsimdang.co.kr/31/15",
    front:[-.9059,.4235], kind:"bakery",
    wall:0x505557, trim:0x543d35,
    sign:{id:"kr:s:79:274:46",label:"SUNGSIMDANG",background:"#543d35",width:4.1,height:.28,aboveGround:3.24}
  },
  "kr:80:273:229": {
    source:"https://commons.wikimedia.org/wiki/File:Q20919_Daejeon_Station_A01.jpg",
    front:[-.921,.389], kind:"station",
    wall:0x677b83, trim:0xc5cbcb,
    sign:{id:"photo:daejeon-station",label:"대전역",background:"#31556b",width:5.2,
      height:1.12,aboveGround:10.6,position:.80,landmark:true}
  },
  "kr:78:275:18": {
    source:"https://commons.wikimedia.org/wiki/File:구_충남도청_정문.jpg",
    front:[.9087,-.4169], kind:"province",
    wall:0x9c7958, trim:0x60564f
  }
});

window.KaistDaejeonPhotoFront = (points, observation) => {
  const winding = points.reduce((sum,[x,z],i) => {
    const [nx,nz]=points[(i+1)%points.length];
    return sum+x*nz-z*nx;
  },0)>0 ? 1 : -1;
  let best;
  for (let i=0;i<points.length;i++) {
    const [x,z]=points[i], [ex,ez]=points[(i+1)%points.length];
    const length=Math.hypot(ex-x,ez-z);
    if (length<3) continue;
    const ux=(ex-x)/length, uz=(ez-z)/length, nx=winding*uz, nz=-winding*ux;
    const agreement=nx*observation.front[0]+nz*observation.front[1];
    if (agreement<.94 || (best && best.length>=length)) continue;
    // edgePanel expects x/z progressing along the outside-facing edge.
    best=winding>0 ? {x,z,length,ux,uz,nx,nz} :
      {x:ex,z:ez,length,ux:-ux,uz:-uz,nx,nz};
  }
  return best;
};
