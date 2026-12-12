// Local triage only. A clear map ray cannot rule out trees, vehicles or stale footprints.
const fs=require("node:fs"),path=require("node:path");
const buildings=require("../../content/districts/map.json").b;
const walls=buildings.flatMap(b=>b.p.map(([x,z],i)=>{
  const [u,v]=b.p[(i+1)%b.p.length];
  return {osm:b.osm,i,x,z,dx:u-x,dz:v-z};
}));
function visibility(s){
  const edge=walls.find(w=>w.osm===s.osm&&w.i===s.edge[0]);
  if(!edge)return 0;
  const nearby=walls.filter(w=>w!==edge&&Math.hypot(w.x-s.x,w.z-s.z)<
    Math.hypot(s.mid[0]-s.x,s.mid[1]-s.z)+s.width+Math.hypot(w.dx,w.dz));
  let clear=0;
  for(let j=0;j<11;j++){
    const t=(j+.5)/11,rx=edge.x+t*edge.dx-s.x,rz=edge.z+t*edge.dz-s.z;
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
function audit(dir){
  const read=f=>JSON.parse(fs.readFileSync(path.join(dir,f),"utf8"));
  const {shots}=read("summary.json"),targets=read("targets.json");
  const byId=new Map(shots.map(s=>[s.name,s])),rows=[],preview=[];
  const counts={};
  for(const t of targets){
    const s=byId.get(t.name);
    let state="pending",rays=0;
    if(s&&fs.existsSync(path.join(dir,s.file))){
      const file="private-review/"+s.osm+"-"+s.edge.join("-")+".webp";
      state="no-projection";
      if(fs.existsSync(path.join(dir,file+".json"))&&fs.existsSync(path.join(dir,file))){
        const r=read(file+".json");
        rays=visibility(s);
        state=rays<8?"check-occlusion":"candidate";
        if(state==="candidate")preview.push(r);
      }
    }
    counts[state]=(counts[state]||0)+1;
    rows.push({osm:t.osm,district:t.district,state,rays});
  }
  fs.writeFileSync(path.join(dir,"review-status.json"),JSON.stringify({counts,rows},null,2));
  fs.writeFileSync(path.join(dir,"private-review","manifest.json"),JSON.stringify(preview,null,2));
  console.log(counts);
}
if(require.main===module)audit(process.argv[2]);
module.exports={visibility,audit};
