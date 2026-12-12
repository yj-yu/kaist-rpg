/* Extend the existing world in its original metre coordinates and keep saved building indices stable. */
window.KaistDistrictMap = function (D, town) {
  if (!town) return D;
  const {cols,rows,left,top,bounds,dm}=town.grid;
  const original=D.hm.n, v=new Float32Array(cols*rows);
  let i=0;
  for (let z=0;z<rows;z++) for (let x=0;x<cols;x++) {
    v[z*cols+x]=x>=left && x<left+original && z>=top && z<top+original
      ? D.hm.v[(z-top)*original+x-left] : dm[i++]*.1;
  }
  D.hm={n:cols,rows,v,base:D.hm.base ?? Math.floor(Math.min(...D.hm.v))}; D.bounds=bounds;
  const buildings=new Map(D.b.filter(b=>b.osm).map(b=>[b.osm,b]));
  for (const b of town.b) {
    const elevation=window.KaistStreetElevations?.[b.osm];
    if(elevation){
      b.elevation=elevation;
      if(elevation.levels){b.fl=elevation.levels;b.h=elevation.height;b.hs="streetview-estimate";}
    }
    // elEPxH584ZQU3QQc6tgw9g. The shop corner projects 7.75 m from
    // the east jamb. Keep the rear wall and estimate the alley taper.
    if(b.osm==="04ebc37c-99b8-4416-949f-3dbc96a1bf41"){
      b.p[3]=[-1165.85,801.8];
      b.footprintSource="streetview-estimate";
    }
    // Nongdae-ro 3 (GqB6p0KOlFt1bYDmkYiHvw). The fascia continues
    // past the camera crop. Estimate its ends on the existing street line,
    // keeping the original rear and the pedestrian corner clear.
    if(b.osm==="83ecfb6b-bd25-44fd-997b-965b57a46362"){
      b.p=[[-668.94,1008.27],[-682.38,1013.59],...b.p.slice(2)];
      b.c=[-678.68,1005.715];
      b.footprintSource="streetview-estimate";
    }
    // Rodeo 19 faces a shop about five metres west of the panorama.
    // Keep the rear vertices and saved ID. Street line and storeys are estimates.
    if(b.osm==="6bbe93e2-e5f0-4cfd-abd2-d8ee594d2b66"){
      b.p=[b.p[0],b.p[1],[-977.2,856.55],[-977.2,867.2]];
      b.c=[-986,862];b.style="shop";b.fl=3;b.h=11.6;
      b.hs=b.footprintSource="streetview-estimate";
      b.shops=["올리브영"];
    }
    // Apz7Jma949k5bIL8ciZlKw shows an open drive between 25 and 27.
    // The corner ray meets the estimated wall 5.5 m along the original edge.
    // Retain the rear corner and taper the unmeasured part of the setback.
    if(b.osm===476612796){
      b.p=[[-172.68,742.64],[-180.12,733.01],...b.p.slice(2)];
      b.footprintSource="streetview-estimate";
    }
    // pscenyydX6cOpPRBH1mwNA: the west wall starts 3.96 m south
    // of the address box. Rear limit inferred from the visible corner.
    if(b.osm==="addr-3020012200104060001010898"){
      b.p=[[-833.6,882.16],b.p[1],b.p[2],[-842.2,882.16]];
      b.c=[-837.9,887.98];
      b.footprintSource="streetview-estimate";
    }
    const old=b.legacyIndex!=null ? D.b[b.legacyIndex] : buildings.get(b.osm);
    if (old && !old.in) {
      const id=old.osm;
      Object.assign(old,b,{osm:id ?? b.osm});
    } else if (!old) D.b.push(b);
  }
  D.r.push(...town.r);D.a.push(...town.a);D.districtStarts={gungroad:{x:-1162,z:796,yaw:-1.57},eoeunroad:{x:-468,z:834,yaw:-1.14},eoeun:{x:-463,z:833,yaw:.43},gung:{x:-973,z:791,yaw:2.32},rodeosouth:{x:-973,z:907,yaw:.53},eoeunalley:{x:-604,z:889,yaw:.55},gung18:{x:-1161.93,z:795.98,yaw:-.098},eoeun58:{x:-330.63,z:694.85,yaw:-2.14}};
  D.districtSigns=town.labels;D.districtFurniture=town.furniture;
  const map=window.KaistRoadData;
  // Thin deciduous planting seen along the front of the Annyeong Center plaza.
  map.planting.push({kind:"tree_row",height:3.45,spacing:7.2,p:[[-476.6,830.5],[-454.9,820.4]]});
  // Hanbit Naraegwan, NrCS1x_JasnDTFakpJfqsw. Projected trunk bases
  // assume a 2.5 m eye and level pavement. Height and species are estimates.
  for(const [x,z,height,widthScale] of [[-721.57,603.15,5.2,.44],[-721.87,604.5,11.2,.5],
    [-721.96,607.52,5.3,.49],[-720.99,612.89,5.8,.52]]){
    map.planting.push({kind:"tree_row",height,widthScale,spacing:1,p:[[x,z]]});
  }
  map.planting.push({kind:"shrub",height:1.61,p:Array.from({length:10},(_,i)=>
    [-720.2+.56*i,602.45+1.43*i])});
  function addNodes(list,more){
    const existing=new Set(list.map(n=>n.x+","+n.z));
    for(const item of more)if(!existing.has(item.x+","+item.z))list.push(item);
  }
  addNodes(map.crossings,town.crossings);addNodes(map.humps,town.humps);
  return D;
};
