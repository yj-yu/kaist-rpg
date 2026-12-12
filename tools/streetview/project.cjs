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
  // A clipped facade can have a usable shopfront off centre. On the
  // positive-depth half-plane the image bounds are linear inequalities,
  // so the valid heights in each column form one interval. Intersect the
  // two endpoint intervals to get a rectangle entirely inside the frame.
  const steps=40;
  const columns=Array.from({length:steps+1},(_,i)=>{
    let bottom=steps+1,top=-1;
    for(let j=0;j<=steps;j++){
      const p=project(i/steps,j/steps);
      if(p&&p[0]>=3&&p[0]<=1277&&p[1]>=3&&p[1]<=690){
        bottom=Math.min(bottom,j);
        top=j;
      }
    }
    return {bottom,top};
  });
  let best=null;
  // Retain the original 40% width, 20% height and 25% area minima.
  // On ties prefer the crop nearest the centre of the building.
  for(let a=0;a<=24;a++)for(let b=steps;b>=a+16;b--){
    const bottom=Math.max(columns[a].bottom,columns[b].bottom);
    const top=Math.min(columns[a].top,columns[b].top);
    if(top-bottom<8)continue;
    const cells=(b-a)*(top-bottom),offset=Math.abs(a+b-steps);
    if(cells<400||best&&(cells<best.cells||cells===best.cells&&offset>=best.offset))continue;
    const u=a/steps,w=b/steps,low=bottom/steps,high=top/steps;
    const corners=[project(u,high),project(w,high),project(w,low),project(u,low)];
    if(!corners.every(([a,b],i)=>{
      const [c,d]=corners[(i+1)%4],[e,g]=corners[(i+2)%4];
      return (c-a)*(g-d)-(d-b)*(e-c)>1&&Math.hypot(c-a,d-b)>45;
    }))continue;
    best={cells,offset,area:cells/(steps*steps),corners,rect:[u,low,w,high]};
  }
  if(!best)return null;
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
