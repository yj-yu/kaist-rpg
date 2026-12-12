// 200 m south from the Gung-dong Rodeo intersection. These are camera recipes,
// not 30 independent photos. Run node tests/rodeo-cameras.cjs to audit coverage.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = {window:{}};
for(const file of ["district-road-survey.js","street-elevations.js"]){
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,"..",file),"utf8"),source);
}
const {KaistDistrictRoadSurvey:{streets},KaistStreetElevations:elevations}=source.window;
const main="대학로151번길", cross="궁동로18번길", startZ=796.4;
const stations=[];
for(const road of [main,cross]){
  for(const [x,z,bearing,profile,pano,date] of streets[road]){
    if(z<startZ || z>startZ+200 || Math.abs(x+972.3)>12)continue;
    if(road===cross && z>startZ+2)continue;
    stations.push({road,x,z,bearing,profile,pano,date,stationM:+(z-startZ).toFixed(1)});
  }
}
stations.sort((a,b)=>a.z-b.z || a.x-b.x);
const views=[];
// World position is rounded to 0.1 m in the survey. Invert the projection in
// tools/streetview/capture.cjs. These coordinates are not original EXIF GPS.
const kx=111320*Math.cos(36.37*Math.PI/180);
const horizontalFov=80;
const fov=2*Math.atan(Math.tan(horizontalFov*Math.PI/360)*9/16)*180/Math.PI;
function add(station,kind,bearing,pitch,building){
  const {x,z,pano}=station;
  views.push({
    ...station,kind,building,bearing,pitch,horizontalFov,fov,
    lat:+(36.37-z/110574).toFixed(6),lon:+(127.361+x/kx).toFixed(6),
    coordinates:"inverse-game-projection",eye:2.5,eyeEstimated:true,
    time:null,weather:null,excludeFromVerifiedComparison:kind==="reverse",
    url:`https://map.naver.com/p?p=${pano},${bearing},${pitch},${horizontalFov},Float`,
    name:"rodeo-"+String(views.length+1).padStart(2,"0")
  });
}
// Use the road and facade viewer presets documented by district-road-survey.js
// and docs/realism/kaist-surroundings/gung-east.md. Eye height follows
// tools/streetview/gameshot.cjs. Never infer a camera from a building centroid.
for(const s of stations)add(s,"road",s.bearing,0);
for(const s of stations){
  for(const [building,e] of Object.entries(elevations)){
    if(e.pano===s.pano && e.date===s.date && Number.isFinite(e.heading)){
      add(s,"facade",e.heading,10,building);
    }
  }
}
// Additional directions looking south along the same two existing panoramas.
// They are requested angles, not separately recorded observations.
const onRoad=stations.filter(s=>s.road===main);
for(const s of [onRoad[0],onRoad.at(-1)])add(s,"reverse", +((s.bearing+180)%360).toFixed(1),0);
assert.equal(new Set(views.map(v=>v.url)).size,views.length,"Repeated panorama and viewing angle");
assert.ok(views.length>=30,"Check changes to the surveyed camera set");
module.exports=views;
if(require.main===module){
  console.log(JSON.stringify({
    views:views.length,panoramas:new Set(views.map(v=>v.pano)).size,
    mainRoad:onRoad.length,intersection:stations.length-onRoad.length,
    facadeAngles:views.filter(v=>v.kind==="facade").length,
    additionalAngles:views.filter(v=>v.kind==="reverse").length,
    lastMainRoadStationM:onRoad.at(-1).stationM
  }));
}
