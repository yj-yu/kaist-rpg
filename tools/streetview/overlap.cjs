// Independent occlusion-review hints only. No crops, masks or game metrics
// are written. A changed shop, shadow or misregistration can also disagree.
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const {shops,gameView,frameWall,gps}=require('./cap.js');
const {inventory}=require('./paired-views.cjs');
const {projectFrom,sampling,calibrated,save,transform,wallPoint}=require('./cross-views.cjs');

function pair(target,sources,allowIndirect=false){
  const direct=[],others=[];
  for(const source of sources){
    const s=source.shot,isDirect=String(s.osm)===String(target.osm);
    if(!isDirect && Math.hypot(target.mid[0]-s.x,target.mid[1]-s.z)>45)continue;
    const job=projectFrom(target,s);
    if(job)(isDirect?direct:others).push({source,job});
  }
  // Preserve the primary pair even when a different overlap is larger.
  // Two off-target views can support manual checks where it is absent.
  const primary=largestOverlap(direct,others);
  return primary || (allowIndirect ? largestOverlap(others,others) : null);
}
function largestOverlap(left,right){
  let best=null;
  for(const [i,a] of left.entries())for(const [j,b] of right.entries()){
    if(left===right && j<=i)continue;
    const p=a.source.shot,q=b.source.shot;
    if((p.panoId && p.panoId===q.panoId)||Math.hypot(p.x-q.x,p.z-q.z)<2)continue;
    const [l,u,r,v]=a.job.estimated.rect,[x,y,w,h]=b.job.estimated.rect;
    const rect=[Math.max(l,x),Math.max(u,y),Math.min(r,w),Math.min(v,h)];
    const cols=Math.round(40*(rect[2]-rect[0])),rows=Math.round(40*(rect[3]-rect[1]));
    const count=cols*rows;
    if(cols<4 || rows<4 || count<80 || count<=(best?.count||0))continue;
    best={a,b,rect,count};
  }
  return best;
}
function read(jpg){
  const input=fs.readFileSync(jpg);
  const sha=createHash('sha256').update(input).digest('hex');
  const convert=args=>execFileSync('convert',['jpeg:-',...args],{input,maxBuffer:4*1024*1024});
  if(convert(['-format','%wx%h','info:']).toString()!=='1280x720')throw Error('resolution');
  const rgb=convert(['-colorspace','sRGB','-depth','8','rgb:-']);
  if(rgb.length!==1280*720*3)throw Error('channels');
  return {sha,rgb};
}
function colours(job,target,rgb){
  const values=new Map();
  sampling(job,target,(i,ppm,x,y)=>{
    const u=Math.round(x),v=Math.round(y);
    if(u<1||v<1||u>=1279||v>=719)throw Error('outside source');
    const means=[0,0,0];
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      const k=3*((v+b)*1280+u+a);
      for(let c=0;c<3;c++)means[c]+=rgb[k+c]/9;
    }
    values.set(i,means);
  });
  return values;
}
function compare(target,{a,b,count}){
  const left=read(a.source.jpg),right=read(b.source.jpg);
  if(left.sha===right.sha)throw Error('duplicate photo');
  const A=colours(a.job,target,left.rgb),B=colours(b.job,target,right.rgb);
  const diff=[];
  for(const [i,p] of A)if(B.has(i))diff.push([i,p.map((v,c)=>v-B.get(i)[c])]);
  if(diff.length!==count)throw Error('incomplete overlap');
  // Estimate only a global exposure offset. Never compensate the photos
  // themselves or feed this diagnostic back into paired-views scoring.
  const median=[0,1,2].map(c=>diff.map(([,d])=>d[c]).sort((a,b)=>a-b)[Math.floor(count/2)]);
  const suspect=diff.filter(([,d])=>d.reduce((s,v,c)=>s+Math.abs(v-median[c]),0)>3*40);
  const spans=[];
  for(const [i] of suspect){
    const x=i%40,y=Math.floor(i/40),last=spans.at(-1);
    if(last && last[0]===y && last[2]===x)last[2]++;
    else spans.push([y,x,x+1]);
  }
  return {sourceHashes:[left.sha,right.sha],suspectCells:suspect.length,spans};
}
// Rectify the exact same physical patch on both sources for side-by-side
// inspection. Subdivide the projected quad in wall space, not image space.
function aligned(target,{a,b,rect}){
  const [l,lo,r,hi]=rect;
  const w=(r-l)*target.width,h=(hi-lo)*target.height;
  const scale=Math.min(80,1024/Math.max(w,h));
  const size=[Math.round(w*scale),Math.round(h*scale)];
  if(Math.min(...size)<16)return null;
  const corners=[[l,hi],[r,hi],[r,lo],[l,lo]];
  return [a,b].map(({job,source})=>{
    const [x,y,X,Y]=job.estimated.rect;
    if(l<x || lo<y || r>X || hi>Y)throw Error('Outside review rectangle');
    const matrix=transform(job);
    const points=corners.map(([u,v])=>{
      const point=wallPoint(matrix,(u-x)/(X-x),(Y-v)/(Y-y));
      if(!point)throw Error('Invalid projection');
      return point;
    });
    return {source,job:{...job,corners:points,size,estimated:{...job.estimated,
      rect,wallFraction:(r-l)*(hi-lo),overlapOnly:true,sourceOsm:source.shot.osm}}};
  });
}
function roadStations(){
  const context={window:{}};
  require('node:vm').runInNewContext(fs.readFileSync(require.resolve('../../district-road-survey.js'),'utf8'),context);
  return Object.entries(context.window.KaistDistrictRoadSurvey.streets)
    .flatMap(([road,list])=>list.map(([x,z],index)=>({road,index,x,z})));
}
// Re-aim a NEW survey from a different known road station. Never treat
// this pose as the one recorded in a neighbouring photograph.
const footprints=new Map(require('../../content/districts/map.json').b.map(b=>[b.osm,b.p]));
function entry(target,stations){
  const [a,b]=target.edge.map(i=>footprints.get(target.osm)[i]);
  const nx=(b[1]-a[1])/target.width,nz=(a[0]-b[0])/target.width;
  const height=Math.min(3.2,target.height);
  let best=null;
  for(const {x,z,road,index} of stations){
    const dx=x-target.mid[0],dz=z-target.mid[1],distance=Math.hypot(dx,dz);
    if(distance>30||distance<3||Math.hypot(x-target.x,z-target.z)<2||
       dx*nx+dz*nz<distance*.5)continue;
    const {pan:bearing,tilt:pitch,fov}=frameWall({...target,height},x,z);
    // A wider angle can retain the near jamb on an oblique approach.
    for(const angle of fov<100?[fov,100]:[fov]){
      const pose=gameView({...target,x,z,...gps(x,z),bearing,pitch,fov:angle,
        kind:'map-estimate',excludeFromVerifiedComparison:true});
      const job=projectFrom(target,pose);
      if(!job)continue;
      const [l,lo,r,hi]=job.estimated.rect;
      if(lo*target.height>.30 || hi*target.height<height || r-l<.70)continue;
      let minDensity=Infinity;
      sampling(job,target,(i,value)=>{
        if((Math.floor(i/40)+.5)*target.height/40<=height)minDensity=Math.min(value,minDensity);
      });
      if(!Number.isFinite(minDensity)||minDensity<=0)continue;
      const score=(r-l)*minDensity;
      if(!best||score>best.score)best={road,index,x,z,bearing,pitch,horizontalFov:angle,
        rect:job.estimated.rect,minDensity,score,kind:'map-estimate',excludeFromVerifiedComparison:true};
    }
  }
  return best;
}
function run(root,estimate=false,targets=shops(true),stations=null,allowIndirect=false,align=false){
  const data=estimate?null:inventory(root,targets);
  const sources=estimate?targets.map(t=>{
    const {pan:bearing,tilt:pitch,fov}=frameWall(t,t.x,t.z);
    return {shot:gameView({...t,bearing,pitch,fov,kind:'map-estimate',excludeFromVerifiedComparison:true})};
  }):[...data.files.values()].flat().filter(({shot})=>calibrated(shot));
  const rows=targets.map(t=>{
    const row={osm:t.osm,district:t.district,state:'no-pair'};
    if(estimate && stations)row.entry=entry(t,stations);
    const p=pair(t,sources,allowIndirect);
    if(!p)return row;
    if(String(p.a.source.shot.osm)!==String(t.osm)){
      row.indirect=true;
      row.firstSourceOsm=p.a.source.shot.osm;
    }
    Object.assign(row,{sourceOsm:p.b.source.shot.osm,rect:p.rect,cells:p.count});
    if(estimate)row.state='map-estimate';
    else{
      try{
        Object.assign(row,compare(t,p),{state:'needs-review'});
        if(align){
          const jobs=aligned(t,p);
          row.previews=jobs?jobs.map((view,i)=>{
            view.job.source={...view.job.source,sha256:row.sourceHashes[i]};
            const folder='overlap/'+p.rect.map(n=>Math.round(n*40)).join('-');
            return save(view,folder);
          }):'too-small';
        }
      }
      catch{row.state='check-source';}
    }
    return row;
  });
  return {originalIds:data?.union??null,manualReviewOnly:true,excludeFromVerifiedComparison:true,rows};
}
module.exports={run,pair,compare,entry,roadStations,aligned};
if(require.main===module){
  const [mode,root='data/raw']=process.argv.slice(2);
  if(!['--estimate','--review'].includes(mode))throw Error('Use --estimate or --review');
  const report=run(root,mode==='--estimate',shops(true),mode==='--estimate' && process.argv.includes('--entries')?roadStations():null,process.argv.includes('--indirect'),process.argv.includes('--align'));
  console.log(JSON.stringify(report));
  if(report.rows.some(r=>r.state==='check-source'))process.exitCode=1;
}
