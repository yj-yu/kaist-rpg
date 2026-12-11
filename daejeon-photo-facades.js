/* Source-reviewed street elevations. Distances are estimates relative to mapped outlines. */
window.KaistDaejeonPhotoFacades = Object.freeze({
  "kr:71:269:71": {
    source:"https://www.daejeon.go.kr/drh/DrhContentsHtmlView.do?menuSeq=1845",
    streetView:{date:"2026-11-11",lat:36.349067,lon:127.385330,pan:350},
    front:[.0701,.9975], kind:"cityHall",
    wall:0xd2d0c4, trim:0xc5cbc4, height:23, floors:5,
    tower:{height:98, floors:21, bounds:[
      [2097,2129,2124,2163.6],
      [2124,2135,2133,2157.6],
      [2133,2129.2,2161,2163.8]
    ]}
  },
  "kr:63:272:49": {
    source:"https://www.jbnews.com/news/articleView.html?idxno=1448152",
    streetView:{date:"2026-10-29",lat:36.337032,lon:127.334435,pan:125},
    front:[-.7687,-.6396], kind:"cityMuseum",
    wall:0xc1c5c7, trim:0xd3d6d5, floors:3,
    hiddenSigns:["kr:s:63:272:0"],
    sign:{id:"photo:daejeon-city-museum",label:"대전시립박물관",lettering:"#25373c",
      width:10.8,height:1.6,aboveGround:8.7,position:.23,landmark:true}
  },
  "kr:79:272:274": {
    source:"https://archive.much.go.kr/data/01/folderView.do?jobdirSeq=1300",
    front:[-.53,-.848], kind:"hanbat",
    wall:0x8e5745, trim:0x3f3730, floors:2, height:8.6,
    faces:[
      {at:[6065.35,3633.4],role:"wing"},
      {at:[6085.85,3613.35],role:"portal"},
      {at:[6112.4,3605.6],role:"wing"}
    ]
  },
  "kr:73:264:7": {
    source:"https://commons.wikimedia.org/wiki/File:Daejeon_Convention_Center_I.jpg",
    streetView:{date:"2026-11-03",lat:36.374267,lon:127.391696,pan:357},
    front:[.0034,.99999], kind:"conventionCenter",
    wall:0xc8c8be, trim:0xddddcf, floors:4,
    faces:[
      {at:[2797.2,-524.2],role:"east"},
      {at:[2715.1,-509],role:"west"}
    ],
    sign:{id:"photo:daejeon-convention-center",label:"DCC 대전컨벤션센터",lettering:"#e2e3da",
      colors:[["D","#3456a2"],["CC","#da935f"],[" 대전컨벤션센터","#eee9d9"]],
      width:18,height:2.4,aboveGround:22.1,position:.74,landmark:true}
  },
  "kr:79:274:344": {
    source:"https://sungsimdang.co.kr/31/15",
    front:[-.9059,.4235], kind:"bakery",
    wall:0x505557, trim:0x543d35,
    sign:{id:"kr:s:79:274:46",label:"SUNGSIMDANG",background:"#543d35",width:4.1,height:.28,aboveGround:3.24}
  },
  "kr:80:273:229": {
    source:"https://commons.wikimedia.org/wiki/File:Q20919_Daejeon_Station_A01.jpg",
    streetView:{date:"2026-10-29",lat:36.331935,lon:127.432731,pan:63},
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
