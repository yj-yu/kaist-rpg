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
const [tile] = process.argv.slice(2);

function nearestRoad(building, roads) {
  let closest;
  const [x,z] = building.c;
  for (const road of roads) {
    if (road.t==="motorway" || road.sourceFlags & 1) continue;
    for (let i=1; i<road.p.length; i++) {
      const [ax,az]=road.p[i-1], [bx,bz]=road.p[i];
      const dx=bx-ax, dz=bz-az, denom=dx*dx+dz*dz;
      if (!denom) continue;
      const u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/denom));
      const px=ax+u*dx, pz=az+u*dz, distance=Math.hypot(x-px,z-pz);
      if (!closest || distance<closest.distance) closest={x:px,z:pz,distance};
    }
  }
  return closest?.distance <= 100 && closest.distance >= 3 ? closest : null;
}

function reviewLinks(key) {
  if (!tiles.has(key)) throw Error("Unknown Daejeon game tile: "+key);
  const [tx,tz]=key.split("_").map(Number);
  const roads=[];
  for (let dx=-1;dx<=1;dx++) for (let dz=-1;dz<=1;dz++) {
    const neighbor=(tx+dx)+"_"+(tz+dz);
    if (tiles.has(neighbor)) roads.push(...fromJSON("tiles/"+neighbor+".json").r);
  }
  const kx=111320*Math.cos(36.37*Math.PI/180);
  console.log("building,status,candidate_lat,candidate_lon,candidate_pan,local_review_url");
  for (const b of fromJSON("tiles/"+key+".json").b) {
    if (profiles[b.id]) { console.log([b.id,"reviewed_front_only","","","",""].join(",")); continue; }
    const road=nearestRoad(b,roads);
    if (!road) { console.log([b.id,"no_candidate","","","",""].join(",")); continue; }
    const lat=(36.37-road.z/110574).toFixed(6), lon=(127.361+road.x/kx).toFixed(6);
    const pan=((Math.atan2(b.c[0]-road.x,road.z-b.c[1])*180/Math.PI+360)%360).toFixed(1);
    const params=new URLSearchParams({lat,lon,pan});
    console.log([b.id,"candidate_only",lat,lon,pan,"http://localhost:8000/tools/review-daejeon-streetview.html?"+params].join(","));
  }
}

if (tile) reviewLinks(tile);
else {
  const found=new Map();
  let total=0;
  for (const key of overview.keys) {
    const entries=fromJSON("tiles/"+key+".json").b;
    total+=entries.length;
    for (const b of entries) if (profiles[b.id]) found.set(b.id,key);
  }
  if (total!==overview.counts.buildings || found.size!==Object.keys(profiles).length)
    throw Error("Published inventory or reviewed IDs do not agree");
  console.log(JSON.stringify({gameBuildings:total,reviewedFronts:found.size,
    buildingsWithoutReviewedFront:total-found.size,tiles:overview.keys.length,reviewed:Object.fromEntries(found)},null,2));
}

