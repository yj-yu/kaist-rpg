// Apply the same legacy mask, transition terrain and DEM sampler used by the city player.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { gunzipSync } = require("node:zlib");
const root = path.resolve(__dirname, "..");
const mask = require("../daejeon-city-mask.js");
const context = vm.createContext({ window: {}, document: { baseURI: "file:///" }, URL });
const json = file => JSON.parse(fs.readFileSync(path.join(root, file)));
for (const file of ["campus-road-data.js", "district-map.js", "campus-water.js", "campus-grades.js", "daejeon-terrain.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context);
}
const api = context.window;
const game = api.KaistDistrictMap(json("campus.json"), json("content/districts/map.json"));
const grades = api.KaistTerrainGrades(game);
const bytes = gunzipSync(fs.readFileSync(path.join(root, "content/city/daejeon-dem.bin.gz")));
const dem = api.KaistCityTerrain.decode(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
const height = dem.bind({bounds: game.bounds, hAt: grades.hAt, D: game, BASE: grades.base});
function profile(route) {
  const points = route.points;
  const parts = mask.clipRoad(points);
  if (parts.length !== 1 || JSON.stringify(parts[0]) !== JSON.stringify(points)) return null;
  let min = Infinity, max = -Infinity, maxGrade = 0;
  for (let i=1; i<points.length; i++) {
    const [a,b] = points.slice(i-1,i+1);
    const length = Math.hypot(b[0]-a[0], b[1]-a[1]), steps = Math.ceil(length/2);
    let previous;
    for (let j=0; j<=steps; j++) {
      const f=j/steps, x=a[0]+(b[0]-a[0])*f, z=a[1]+(b[1]-a[1])*f;
      if (!dem.contains(x,z) || mask.coversPoint([x,z])) return null;
      const ground = height(x,z) + grades.base;
      if (!Number.isFinite(ground)) return null;
      min = Math.min(min,ground); max = Math.max(max,ground);
      if (j) maxGrade = Math.max(maxGrade,Math.abs(ground-previous)/(length/steps));
      previous = ground;
    }
  }
  if (maxGrade > .25) return null;
  return {groundMinM:+min.toFixed(2), groundMaxM:+max.toFixed(2), maxSampledGrade:+maxGrade.toFixed(4)};
}
if (require.main === module) {
  const proposed=JSON.parse(fs.readFileSync(0,"utf8"));
  const places=Object.entries(proposed).map(([id,options])=>{
    for(const place of options){
      const measured=profile(place.route);
      if(measured){Object.assign(place.route,measured);return place;}
    }
    throw Error("All proposed routes crossed the mask or failed DEM checks for "+id);
  });
  process.stdout.write(JSON.stringify(places));
}
module.exports={profile};
