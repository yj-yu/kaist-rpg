const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname,"..");
const directory = path.join(root,"content","daejeon");
const fromJSON = name => JSON.parse(fs.readFileSync(path.join(directory,name),"utf8"));
const overview = fromJSON("index.json");
const tiles = new Set(overview.keys);
const window = {};
vm.runInNewContext(fs.readFileSync(path.join(root,"daejeon-photo-facades.js"),"utf8"),{window});
const profiles = window.KaistDaejeonPhotoFacades;
const [command,...args] = process.argv.slice(2);
const boundaries=JSON.parse(fs.readFileSync(path.join(root,"data","daejeon","priority-regions.geojson"),"utf8")).features;
const lonScale=111320*Math.cos(36.37*Math.PI/180);
const toLocal=([lon,lat])=>[(lon-127.361)*lonScale,(36.37-lat)*110574];

function shape(feature) {
  const polygons=feature.geometry.type==="Polygon" ? [feature.geometry.coordinates] : feature.geometry.coordinates;
  return polygons.map(polygon=>polygon.map(ring=>{
    const points=ring.map(toLocal);
    const xs=points.map(point=>point[0]), zs=points.map(point=>point[1]);
    return {points,box:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]};
  }));
}

function insideRing({points,box},x,z) {
  if (x<box[0] || z<box[1] || x>box[2] || z>box[3]) return false;
  let inside=false;
  for (let i=1;i<points.length;i++) {
    const [ax,az]=points[i-1], [bx,bz]=points[i];
    if ((az>z)!==(bz>z) && x<ax+(bx-ax)*(z-az)/(bz-az)) inside=!inside;
  }
  return inside;
}

function insideShape(polygons,[x,z]) {
  return polygons.some(([outer,...holes])=>insideRing(outer,x,z) && !holes.some(ring=>insideRing(ring,x,z)));
}

function viewEdges(lat,lon,heading) {
  if (![lat,lon,heading].every(Number.isFinite)) throw Error("Usage: --view latitude longitude heading");
  const [x,z]=toLocal([lon,lat]);
  const yaw=heading*Math.PI/180, dx=Math.sin(yaw), dz=-Math.cos(yaw);
  const tx=Math.floor(x/overview.tileSize), tz=Math.floor(z/overview.tileSize);
  const hits=[];
  for (let ox=-1;ox<=1;ox++) for (let oz=-1;oz<=1;oz++) {
    const key=(tx+ox)+"_"+(tz+oz);
    if (!tiles.has(key)) continue;
    const data=fromJSON("tiles/"+key+".json");
    for (const b of data.b) {
      const p=b.p;
      const winding=p.reduce((area,[ax,az],i)=>{
        const [bx,bz]=p[(i+1)%p.length];
        return area+ax*bz-az*bx;
      },0)>0 ? 1 : -1;
      for (let i=0;i<p.length;i++) {
        const [ax,az]=p[i], [bx,bz]=p[(i+1)%p.length];
        const ex=bx-ax, ez=bz-az, width=Math.hypot(ex,ez), cross=dx*ez-dz*ex;
        if (width<1 || Math.abs(cross)<1e-6 || cross*winding>=0) continue;
        const u=((ax-x)*dz-(az-z)*dx)/cross;
        const distance=((ax-x)*ez-(az-z)*ex)/cross;
        if (u<0 || u>1 || distance<1 || distance>250) continue;
        hits.push({id:b.id,tile:key,distance:+distance.toFixed(1),edge:[p[i],p[(i+1)%p.length]],
          front:[+(winding*ez/width).toFixed(5),+(-winding*ex/width).toFixed(5)],
          height:b.h,floors:b.fl,signs:(data.s||[]).filter(s=>s.b===b.id).map(s=>s.name)});
      }
    }
  }
  return hits.sort((a,b)=>a.distance-b.distance);
}

function nearestRoad(building, roads) {
  let closest;
  const [x,z] = building.c;
  for (const road of roads) {
    if (road.t==="motorway" || road.sourceFlags) continue;
    for (let i=1; i<road.p.length; i++) {
      const [ax,az]=road.p[i-1], [bx,bz]=road.p[i];
      const dx=bx-ax, dz=bz-az, denom=dx*dx+dz*dz;
      if (!denom) continue;
      const u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/denom));
      const px=ax+u*dx, pz=az+u*dz, distance=Math.hypot(x-px,z-pz);
      if (distance<3 || distance>100) continue;
      if (!closest || distance<closest.distance) closest={x:px,z:pz,distance};
    }
  }
  return closest;
}

function reviewLinks(key) {
  if (!tiles.has(key)) throw Error("Unknown Daejeon game tile: "+key);
  const [tx,tz]=key.split("_").map(Number);
  const roads=[];
  for (let dx=-1;dx<=1;dx++) for (let dz=-1;dz<=1;dz++) {
    const neighbor=(tx+dx)+"_"+(tz+dz);
    if (tiles.has(neighbor)) roads.push(...fromJSON("tiles/"+neighbor+".json").r);
  }
  console.log("building,status,lat,lon,pan,local_review_url");
  const row=(id,status,lat,lon,pan,tilt=0)=>{
    const params=new URLSearchParams({lat,lon,pan,tilt});
    console.log([id,status,lat,lon,pan,"http://localhost:8000/tools/review-daejeon-streetview.html?"+params].join(","));
  };
  for (const b of fromJSON("tiles/"+key+".json").b) {
    const profile=profiles[b.id];
    if (profile?.streetView) {
      const {lat,lon,pan,tilt}=profile.streetView;
      row(b.id,"streetview_front",lat,lon,pan,tilt);
      continue;
    }
    if (profile) { console.log([b.id,"source_photo_front","","","",""].join(",")); continue; }
    const road=nearestRoad(b,roads);
    if (!road) { console.log([b.id,"no_candidate","","","",""].join(",")); continue; }
    const lat=(36.37-road.z/110574).toFixed(6), lon=(127.361+road.x/lonScale).toFixed(6);
    const pan=((Math.atan2(b.c[0]-road.x,road.z-b.c[1])*180/Math.PI+360)%360).toFixed(1);
    row(b.id,"candidate_only",lat,lon,pan);
  }
}

if (command==="--view") console.log(JSON.stringify(viewEdges(...args.map(Number)).slice(0,12),null,2));
else if (command && command!=="--regions") reviewLinks(command);
else {
  const found=new Map();
  let total=0;
  const [city,...districts]=boundaries.map(feature=>({id:feature.properties.id,shape:shape(feature),
    buildings:0,streetViewFronts:0,tiles:new Set()}));
  const remainder={id:"outside-priority-regions",buildings:0,streetViewFronts:0,tiles:new Set()};
  for (const key of overview.keys) {
    const entries=fromJSON("tiles/"+key+".json").b;
    total+=entries.length;
    for (const b of entries) {
      if (profiles[b.id]) found.set(b.id,key);
      if (!insideShape(city.shape,b.c)) continue;
      city.buildings++;
      const district=districts.find(region=>insideShape(region.shape,b.c)) || remainder;
      district.buildings++;
      if (profiles[b.id]?.streetView) {
        city.streetViewFronts++;
        district.streetViewFronts++;
      } else district.tiles.add(key);
    }
  }
  if (total!==overview.counts.buildings || found.size!==Object.keys(profiles).length)
    throw Error("Published inventory or reviewed IDs do not agree");
  console.log(JSON.stringify({gameBuildings:total,reviewedFronts:found.size,
    streetViewFronts:Object.values(profiles).filter(profile=>profile.streetView).length,
    buildingsWithoutReviewedFront:total-found.size,tiles:overview.keys.length,reviewed:Object.fromEntries(found),
    daejeonByBuildingCenter:{buildings:city.buildings,streetViewFronts:city.streetViewFronts},
    ...(command==="--regions" && {regions:[...districts,remainder].map(({id,buildings,streetViewFronts,tiles})=>
      ({id,buildings,streetViewFronts,tilesWithUncheckedBuildings:[...tiles]}))})},null,2));
}

