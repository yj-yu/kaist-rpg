// Estimate visible wall rectangles from a calibrated camera. No guessed fill.
const fs=require("node:fs"),path=require("node:path");
const buildings=new Map(require("../../content/districts/map.json").b.map(b=>[b.osm,b]));
function propose(r){return fit(r);}
function fit(r,visible,blocked){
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
  // Each image boundary is a half-plane on the wall in homogeneous
  // coordinates. Skip the grid only when all corners fail the SAME
  // boundary, even when the camera plane cuts through the facade.
  let reject=31;
  for(const [px,pz] of [left,right]){
    const dx=px-x,dz=pz-z;
    const across=f*(dx*Math.cos(pan)+dz*Math.sin(pan));
    const along=dx*Math.sin(pan)-dz*Math.cos(pan);
    for(const dy of [-eye,height-eye]){
      const depth=along*Math.cos(tilt)+dy*Math.sin(tilt);
      const up=f*(dy*Math.cos(tilt)-along*Math.sin(tilt));
      reject&=(depth<.5?1:0)|(across< -637*depth-1e-8?2:0)|(across>637*depth+1e-8?4:0)|
        (up>357*depth+1e-8?8:0)|(up< -330*depth-1e-8?16:0);
    }
  }
  if(reject)return null;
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
  // A supplementary crop must not bridge an obstruction. Probe each
  // grid cell at 1/4 and 3/4 width and count misses with a prefix sum.
  const misses=[0];
  if(visible)for(let i=0;i<steps;i++){
    const clear=visible((i+.25)/steps)&&visible((i+.75)/steps)&&
      !blocked?.some(([start,end])=>start<(i+1)/steps&&end>i/steps);
    misses.push(misses[i]+Number(!clear));
  }
  let best=null;
  // Retain the original 40% width, 20% height and 25% area minima.
  // On ties prefer the crop nearest the centre of the building.
  for(let a=0;a<=24;a++)for(let b=steps;b>=a+16;b--){
    if(visible&&misses[b]!==misses[a])continue;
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
// Manual review only. Never change the primary crop or its occlusion score.
propose.section=function(r,primary=propose(r),ray){
  if(!primary)return null;
  const {sightline,visibility}=require("./review-batch.cjs");
  const visible=ray||sightline(r);
  const primaryRays=visibility(r,primary.estimated.rect,visible);
  if(primaryRays===11)return null;
  // Projected horizontal coordinates run opposite the map edge.
  const job=fit(r,u=>visible(1-u));
  if(!job||visibility(r,job.estimated.rect,visible)!==11)return null;
  Object.assign(job.estimated,{primaryRays,sectionRays:11,manualReviewOnly:true});
  return job;
};
// Recover an additional manual-only view when a gap between the
// original probes concealed a footprint. Keep the first two crops intact.
propose.detail=function(r,primary,section,visible){
  if(!primary)return null;
  const {sightline,visibility}=require("./review-batch.cjs");
  visible=visible||sightline(r);
  const spans=visible.blockedSpans?.();
  if(!spans?.length)return null;
  const blocked=spans.map(([a,b])=>[1-b,1-a]);
  const previous=section||primary;
  const [left,,right]=previous.estimated.rect;
  if(!blocked.some(([a,b])=>a<right&&b>left))return null;
  const job=fit(r,u=>visible(1-u),blocked);
  if(!job||visibility(r,job.estimated.rect,visible)!==11)return null;
  Object.assign(job.estimated,{manualReviewOnly:true,blocked,sectionRays:11,
    previousRays:visibility(r,previous.estimated.rect,visible)});
  return job;
};
// For a second camera require continuous clearance even when the
// original eleven rays happen to miss a narrow intervening footprint.
propose.clearCrop=function(camera){
  const full=propose(camera);
  if(!full)return null;
  const {sightline,visibility}=require("./review-batch.cjs");
  const visible=sightline(camera),spans=visible.blockedSpans?.();
  if(!spans)return null;
  const job=spans.length?fit(camera,u=>visible(1-u),spans.map(([a,b])=>[1-b,1-a])):full;
  if(!job||visibility(camera,job.estimated.rect,visible)!==11)return null;
  Object.assign(job.estimated,{manualReviewOnly:true,sectionRays:11});
  return job;
};
module.exports=propose;
// Secondary survey suggestions only. Never replace a capture or the
// fixed benchmark pose. Search known road stations, not arbitrary offsets.
function alternateStation(t,stations){
  const {gameView,frameWall}=require("./cap.js");
  const {sightline,visibility}=require("./review-batch.cjs");
  const distance=p=>Math.hypot(p.x-t.mid[0],p.z-t.mid[1]);
  const nearby=stations.filter(p=>distance(p)<=45&&Math.hypot(p.x-t.x,p.z-t.z)>1)
    .sort((a,b)=>distance(a)-distance(b)).slice(0,8);
  let best=null;
  for(const {x,z,road,index} of nearby){
    const {pan:bearing,tilt:pitch,fov}=frameWall(t,x,z);
    const camera=gameView({...t,x,z,bearing,pitch,fov,kind:"map-estimate"});
    const visible=sightline(camera);
    if(visibility(camera,null,visible)!==11||visible.blockedSpans()?.length!==0)continue;
    const job=propose(camera);
    if(!job||job.estimated.wallFraction<.5)continue;
    if(!best||best.wallFraction<job.estimated.wallFraction){
      best={road,index,x,z,bearing,pitch,horizontalFov:fov,wallFraction:job.estimated.wallFraction,
        kind:"map-estimate",excludeFromVerifiedComparison:true};
    }
  }
  return best;
}
propose.alternateStation=alternateStation;
function forecast(alternates=false){
  const stations=[];
  if(alternates){
    const context={window:{}};
    require("node:vm").runInNewContext(fs.readFileSync(path.join(__dirname,"../../district-road-survey.js"),"utf8"),context);
    for(const [road,rows] of Object.entries(context.window.KaistDistrictRoadSurvey.streets)){
      rows.forEach(([x,z],index)=>stations.push({road,index,x,z}));
    }
  }
  const {shops,gameView,frameWall}=require("./cap.js");
  const {visibility,sightline}=require("./review-batch.cjs");
  const rows=shops(true).map(t=>{
    const {pan:bearing,tilt:pitch,fov}=frameWall(t,t.x,t.z);
    const r=gameView({...t,bearing,pitch,fov,kind:"map-estimate"});
    const visible=sightline(r),primary=propose(r);
    const section=propose.section(r,primary,visible);
    const detail=propose.detail(r,primary,section,visible);
    const row={osm:t.osm,district:t.district,road:t.road,stationKnown:t.stationKnown,
      rays:visibility(r,null,visible),cropRays:primary?visibility(r,primary.estimated.rect,visible):null,
      primary:primary?.estimated.rect??null,manualSection:section?.estimated.rect??null,detailSection:detail?.estimated.rect??null};
    if(alternates&&(!primary||row.rays<8||row.cropRays<8))
      row.alternate=alternateStation(t,stations);
    return row;
  });
  return {kind:"map-estimate",excludeFromVerifiedComparison:true,rows};
}
if(require.main===module&&process.argv[2]==="--estimate"){
  console.log(JSON.stringify(forecast(process.argv.includes("--alternates"))));
}else if(require.main===module){
  const dir=process.argv[2],{shots}=JSON.parse(fs.readFileSync(path.join(dir,"summary.json")));
  const jobs=shots.map(propose).filter(Boolean);
  fs.writeFileSync(path.join(dir,"jobs.json"),JSON.stringify(jobs,null,2));
  console.log(jobs.length,"of",shots.length,"projected");
}
