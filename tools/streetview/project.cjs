// Estimate visible wall rectangles from a calibrated camera. No guessed fill.
const fs=require("node:fs"),path=require("node:path");
const buildings=new Map(require("../../content/districts/map.json").b.map(b=>[b.osm,b]));
function propose(r){
  const {osm,edge,eye,height,width,x,z}=r;
  if(r.fovAxis!=="vertical"||!edge||!buildings.has(osm))return null;
  const [right,left]=edge.map(i=>buildings.get(osm).p[i]);
  const pan=r.bearing*Math.PI/180,tilt=r.pitch*Math.PI/180;
  const f=360/Math.tan(r.fov*Math.PI/360);
  const project=(u,v)=>{
    const dx=left[0]+u*(right[0]-left[0])-x,dz=left[1]+u*(right[1]-left[1])-z;
    const dy=v*height-eye,along=dx*Math.sin(pan)-dz*Math.cos(pan);
    const depth=along*Math.cos(tilt)+dy*Math.sin(tilt);
    if(depth<.5)return null;
    return [640+f*(dx*Math.cos(pan)+dz*Math.sin(pan))/depth,
      360-f*(dy*Math.cos(tilt)-along*Math.sin(tilt))/depth];
  };
  // Keep the largest centred, unclipped rectangle. Exclude attribution strip.
  let best=null;
  for(let n=20;n>=8;n--){
    const u=.5-n/40,w=1-u;
    const valid=[];
    for(let k=0;k<=40;k++){
      const v=k/40;
      if([project(u,v),project(w,v)].every(p=>p&&p[0]>=3&&p[0]<=1277&&p[1]>=3&&p[1]<=690))valid.push(v);
    }
    if(valid.length<9)continue;
    const low=valid[0],high=valid.at(-1),area=(high-low)*(w-u);
    if(best&&area<=best.area)continue;
    const corners=[project(u,high),project(w,high),project(w,low),project(u,low)];
    if(!corners.every(([a,b],i)=>{
      const [c,d]=corners[(i+1)%4],[e,g]=corners[(i+2)%4];
      return (c-a)*(g-d)-(d-b)*(e-c)>1&&Math.hypot(c-a,d-b)>45;
    }))continue;
    best={area,corners,rect:[u,low,w,high]};
  }
  if(!best||best.area<.25)return null;
  const {corners,rect:[u,low,w,high]}=best;
  const W=width*(w-u),H=height*(high-low),scale=Math.min(80,1024/Math.max(W,H));
  return {osm,edge,referenceWidth:1280,corners,size:[Math.round(W*scale),Math.round(H*scale)],
    source:{file:r.name+".jpg",credit:"NAVER 거리뷰",origin:r.panoId,license:"Unverified, private review only",captured:r.photodate},
    observed:{lat:r.lat,lon:r.lon,pan:r.bearing,tilt:r.pitch,horizontalFov:r.horizontalFov},
    estimated:{eye,height,rect:best.rect,wallFraction:best.area,occlusionChecked:false}};
}
module.exports=propose;
if(require.main===module){
  const dir=process.argv[2],{shots}=JSON.parse(fs.readFileSync(path.join(dir,"summary.json")));
  const jobs=shots.map(propose).filter(Boolean);
  fs.writeFileSync(path.join(dir,"jobs.json"),JSON.stringify(jobs,null,2));
  console.log(jobs.length,"of",shots.length,"projected");
}
