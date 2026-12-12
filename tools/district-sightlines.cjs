// Estimate which footprints occupy the pedestrian field of view. No
// claim about real-photo coverage, terrain, or occlusion by street props.
const fs=require("node:fs"),vm=require("node:vm");
const context={window:{KaistRoadData:{planting:[],crossings:[],humps:[]}}};
for(const file of ["street-elevations","district-map","district-road-survey"])
  vm.runInNewContext(fs.readFileSync(require.resolve("../"+file+".js"),"utf8"),context);
const city=context.window.KaistDistrictMap(require("../campus.json"),require("../content/districts/map.json"));
const buildings=city.b.filter(b=>b.district!=null);
const edges=[];
for(const b of city.b){
  for(let i=0;i<b.p.length;i++){
    const [x,z]=b.p[i],[u,v]=b.p[(i+1)%b.p.length];
    edges.push({b,x,z,u,v,dx:u-x,dz:v-z});
  }
}
const views=Object.values(context.window.KaistDistrictRoadSurvey.streets).flat();
const hit=new Map(buildings.map(b=>[b,{id:b.osm,district:b.district,address:b.address,forward:0,reverse:0}]));
const columns=384, focal=108/Math.tan(29*Math.PI/180);
for(const [station,[x,z,bearing]] of views.entries()){
  const near=edges.filter(e=>Math.max(e.x,e.u)>=x-80 && Math.min(e.x,e.u)<=x+80 &&
    Math.max(e.z,e.v)>=z-80 && Math.min(e.z,e.v)<=z+80);
  for(const direction of ["forward","reverse"]){
    const theta=(bearing+(direction==="reverse"?180:0))*Math.PI/180;
    const counts=new Map();
    for(let i=0;i<columns;i++){
      const a=theta+Math.atan((i+.5-columns/2)/focal);
      const rx=Math.sin(a),rz=-Math.cos(a);
      let closest=80,building=null;
      for(const e of near){
        const det=rx*e.dz-rz*e.dx;
        if(Math.abs(det)<1e-9)continue;
        const ax=e.x-x,az=e.z-z;
        const fraction=(ax*rz-az*rx)/det;
        if(fraction<0||fraction>1)continue;
        const distance=(ax*e.dz-az*e.dx)/det;
        if(distance>.1&&distance<closest){closest=distance;building=e.b;}
      }
      if(hit.has(building))counts.set(building,(counts.get(building)||0)+1);
    }
    for(const [b,n] of counts)if(n>=8){
      const row=hit.get(b);
      row[direction]++;
      if(direction==="forward" && n>(row.columns||0)){
        row.columns=n;
        row.camera="walk-"+String(station+1).padStart(3,"0");
      }
    }
  }
}
const rows=[...hit.values()];
// Optional local join. A photographed edge is evidence for that wall
// only. Keep camera IDs, coordinates and original images out of the report.
if(process.env.FRONTAGE_MANIFEST){
  const byId=new Map(buildings.map(b=>[String(b.osm),b]));
  if(byId.size!==rows.length)throw Error("Ambiguous building ID");
  for(const [building,row] of hit){
    row.edgeCount=building.p.length;
    row.photoEdges=[];
  }
  const {shots:references}=JSON.parse(fs.readFileSync(process.env.FRONTAGE_MANIFEST,"utf8"));
  for(const ref of references){
    const building=byId.get(String(ref.osm)), row=hit.get(building);
    if(!row || ref.district!==["eoeun","gung"][row.district])
      throw Error("Unmatched building "+ref.osm);
    if(ref.kind==="synthetic-wall"||ref.kind==="reverse"||ref.excludeFromVerifiedComparison)
      throw Error("Expected a photograph manifest");
    const [a,b]=ref.edge;
    if(!Number.isInteger(a)||a<0||a>=row.edgeCount||b!==(a+1)%row.edgeCount)
      throw Error("Invalid facade edge "+ref.osm);
    if(!Array.isArray(ref.mid)||ref.mid.length!==2||!ref.mid.every(Number.isFinite))
      throw Error("Missing edge midpoint "+ref.osm);
    const shift=Math.hypot(...ref.mid.map((v,i)=>v-(building.p[a][i]+building.p[b][i])/2));
    // A corrected footprint can move while the camera must stay fixed.
    // Flag changes beyond map rounding for manual review, never drop a view.
    if(shift>.1)(row.registrationReview??=[]).push({edge:a,midpointShiftM:shift});
    if(!row.photoEdges.includes(a))row.photoEdges.push(a);
  }
  for(const row of rows){
    row.unreferencedEdges=Array.from({length:row.edgeCount},(_,i)=>i)
      .filter(i=>!row.photoEdges.includes(i));
  }
}
const summary=[0,1].map(d=>{
  const group=rows.filter(b=>b.district===d);
  return {district:d,total:group.length,
    withPhoto:process.env.FRONTAGE_MANIFEST?group.filter(b=>b.photoEdges.length).length:undefined,
    review:process.env.FRONTAGE_MANIFEST?group.filter(b=>b.registrationReview).length:undefined,
    forward:group.filter(b=>b.forward).length,
    reverseOnly:group.filter(b=>!b.forward&&b.reverse).length,
    unseen:group.filter(b=>!b.forward&&!b.reverse).length};
});
// For footprints missed by the street headings, find an open normal
// from a wall midpoint. Prefer the recorded front over a side elevation.
const shots=[];
for(const [b,row] of hit){
  if(row.forward)continue;
  const walls=edges.filter(e=>e.b===b);
  const options=[];
  for(const [index,e] of walls.entries()){
    const length=Math.hypot(e.dx,e.dz);
    if(length<1)continue;
    const area=b.p.reduce((sum,[x,z],i)=>{
      const [u,v]=b.p[(i+1)%b.p.length];return sum+x*v-z*u;
    },0);
    const rx=Math.sign(area)*e.dz/length,rz=-Math.sign(area)*e.dx/length;
    for(const f of [.5,.24,.76]){
      const mx=e.x+e.dx*f,mz=e.z+e.dz*f;
      let space=16;
      for(const wall of edges){
        if(wall===e)continue;
        const det=rx*wall.dz-rz*wall.dx;
        if(Math.abs(det)<1e-9)continue;
        const ax=wall.x-mx,az=wall.z-mz;
        const t=(ax*rz-az*rx)/det,d=(ax*wall.dz-az*wall.dx)/det;
        if(t>=0&&t<=1&&d>=-.01)space=Math.min(space,d);
      }
      const distance=Math.min(space-.55,Math.max(5,length*.82));
      if(distance<1.25)continue;
      const x=mx+rx*distance,z=mz+rz*distance;
      options.push({x,z,bearing:Math.atan2(-rx,rz)*180/Math.PI,
        pitch:Math.min(30,Math.atan2(Math.min(6,(b.h||8)*.4)-1.65,distance)*180/Math.PI),
        edge:index,score:(distance<2.5?-16:0)+Math.min(12,length)*.4+distance+(index===b.front?6:0)-(f===.5?0:3)});
    }
  }
  options.sort((a,b)=>b.score-a.score);
  if(!options.length)continue;
  row.camera="wall-"+String(shots.length+1).padStart(3,"0");
  shots.push({name:row.camera,road:b.address||b.n||"건물 "+b.osm,osm:b.osm,district:b.district,
    eye:1.65,fov:65,kind:"synthetic-wall",excludeFromVerifiedComparison:true,options:options.slice(0,12)});
}
console.log(JSON.stringify({stations:views.length,summary,rows,shots},null,2));
