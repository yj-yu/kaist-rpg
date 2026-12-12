// Local triage only. A clear map ray cannot rule out trees, vehicles or stale footprints.
const fs=require("node:fs"),path=require("node:path");
const buildings=require("../../content/districts/map.json").b;
const walls=buildings.flatMap(b=>b.p.map(([x,z],i)=>{
  const [u,v]=b.p[(i+1)%b.p.length];
  return {osm:b.osm,i,x,z,dx:u-x,dz:v-z};
}));
function visibility(s,rect){
  // Projected u runs from edge[1] to edge[0], opposite the map segment.
  const start=rect ? 1-rect[2] : 0,end=rect ? 1-rect[0] : 1;
  if(!(start>=0 && start<end && end<=1))return 0;
  const edge=walls.find(w=>w.osm===s.osm&&w.i===s.edge[0]);
  if(!edge)return 0;
  const nearby=walls.filter(w=>w!==edge&&Math.hypot(w.x-s.x,w.z-s.z)<
    Math.hypot(s.mid[0]-s.x,s.mid[1]-s.z)+s.width+Math.hypot(w.dx,w.dz));
  let clear=0;
  for(let j=0;j<11;j++){
    const t=start+(end-start)*(j+.5)/11,rx=edge.x+t*edge.dx-s.x,rz=edge.z+t*edge.dz-s.z;
    const blocked=nearby.some(w=>{
      const det=rx*w.dz-rz*w.dx;
      if(Math.abs(det)<1e-9)return false;
      const x=w.x-s.x,z=w.z-s.z;
      const d=(x*w.dz-z*w.dx)/det,u=(x*rz-z*rx)/det;
      return d>.001&&d<.998&&u>=0&&u<=1;
    });
    if(!blocked)clear++;
  }
  return clear;
}
function createReview(dir,targets){
  const folder=path.join(dir,"private-review");
  fs.mkdirSync(folder,{recursive:true});
  const states=new Map();
  function update(s){
    const row={state:"pending",rays:0};
    states.set(s.name,row);
    if(!fs.existsSync(path.join(dir,s.file)))return;
    const file=path.join(folder,s.osm+"-"+s.edge.join("-")+".webp");
    row.state="no-projection";
    if(!fs.existsSync(file+".json")||!fs.existsSync(file))return;
    const meta=JSON.parse(fs.readFileSync(file+".json","utf8"));
    row.rays=visibility(s);
    const rect=meta.estimated?.rect;
    row.cropRays=rect ? visibility(s,rect) : row.rays;
    row.state=Math.min(row.rays,row.cropRays)<8?"check-occlusion":"candidate";
    if(row.state==="candidate")row.preview=meta;
  }
  function save(){
    const counts={},rows=[],preview=[];
    for(const {name,osm,district} of targets){
      const {state="pending",rays=0,cropRays=null,preview:wall}=states.get(name)||{};
      counts[state]=(counts[state]||0)+1;
      rows.push({osm,district,state,rays,cropRays});
      if(wall)preview.push(wall);
    }
    // Concurrent renderers must never read half-written JSON.
    for(const [file,data] of [[path.join(folder,"manifest.json"),preview],
      [path.join(dir,"review-status.json"),{counts,rows}]]){
      const tmp=file+"."+process.pid+".tmp";
      fs.writeFileSync(tmp,JSON.stringify(data,null,2));
      fs.renameSync(tmp,file);
    }
    return counts;
  }
  return {update,save};
}
function audit(dir){
  const read=f=>JSON.parse(fs.readFileSync(path.join(dir,f),"utf8"));
  const review=createReview(dir,read("targets.json"));
  for(const shot of read("summary.json").shots)review.update(shot);
  console.log(review.save());
}
if(require.main===module)audit(process.argv[2]);
module.exports={visibility,audit,createReview};
