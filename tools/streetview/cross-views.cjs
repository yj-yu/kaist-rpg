// Reuse the visible part of a neighbouring camera without changing its pose.
// No network calls, no inferred fill, no modification of the comparison set.
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {shops,gameView,frameWall}=require('./cap.js');
const {inventory}=require('./paired-views.cjs');
const project=require('./project.cjs');
const {prepare}=require('../rectify-street.cjs');

function calibrated(s){
  return !s.excludeFromVerifiedComparison && s.kind!=='supplement' && reviewCamera(s);
}
function reviewCamera(s){
  const extra=s.kind==='supplement';
  if(extra && (s.excludeFromVerifiedComparison!==true ||
      !/^[-_a-zA-Z0-9]+-extra-(wall-[01]|entrance)$/.test(s.name)))return false;
  return (extra || !s.excludeFromVerifiedComparison) && s.panoId && s.pano===s.panoId &&
    !['map-estimate','synthetic-wall','reverse'].includes(s.kind) &&
    s.fovAxis==='vertical' && [s.x,s.z,s.bearing,s.pitch,s.fov,s.eye].every(Number.isFinite) &&
    s.fov>0 && s.fov<180 && s.eye>0 && Math.abs(s.pitch)<=90 &&
    (!s.file||s.file===s.name+'.jpg');
}
function projectFrom(target,shot){
  // Retain source GPS, eye, orientation, calibration and photo date.
  const {osm,edge,mid,width,height}=target;
  return project.clearCrop({...shot,osm,edge,mid,width,height});
}
// fit() uses a 40x40 grid. Count the union of existing clear rectangles
// once, including when both wide and rest contain a direct capture.
function cells(job,visit){
  const [l,b,r,t]=job.estimated.rect.map(v=>Math.round(v*40));
  for(let y=b;y<t;y++)for(let x=l;x<r;x++)visit(y*40+x);
}
// Estimate worst-axis source pixels per metre at each cell centre. A
// foreshortened sign can span many pixels vertically but very few across.
// Map the unit square to TL,TR,BR,BL and differentiate in wall metres.
function transform(job){
  const [[x,y],[a,b],[c,d],[e,f]]=job.corners;
  const det=(a-c)*(f-d)-(e-c)*(b-d);
  if(Math.abs(det)<1e-9)return;
  const sx=x-a+c-e,sy=y-b+d-f;
  const g=(sx*(f-d)-sy*(e-c))/det,h=((a-c)*sy-(b-d)*sx)/det;
  const ax=a-x+g*a,ay=b-y+g*b,bx=e-x+h*e,by=f-y+h*f;
  return {x,y,ax,ay,bx,by,g,h};
}
function wallPoint(t,u,v){
  if(!t)return null;
  const {x,y,ax,ay,bx,by,g,h}=t;
  const z=1+g*u+h*v;
  return z>0?[(x+ax*u+bx*v)/z,(y+ay*u+by*v)/z]:null;
}
function sampling(job,target,visit){
  const t=transform(job);
  if(!t)return;
  const {ax,ay,bx,by,g,h}=t;
  const [l,lo,r,hi]=job.estimated.rect,w=target.width*(r-l),height=target.height*(hi-lo);
  // Do not credit source detail lost when reducing to the review texture.
  const cap=Math.min(job.size[0]/w,job.size[1]/height);
  cells(job,i=>{
    const u=((i%40+.5)/40-l)/(r-l),v=(hi-(Math.floor(i/40)+.5)/40)/(hi-lo);
    const z=1+g*u+h*v;
    if(z<=0)return;
    const [X,Y]=wallPoint(t,u,v);
    const A=(ax-g*X)/(z*w),B=(bx-h*X)/(z*height);
    const C=(ay-g*Y)/(z*w),D=(by-h*Y)/(z*height);
    const largest=(Math.hypot(A+D,B-C)+Math.hypot(A-D,B+C))/2;
    if(largest>0)visit(i,Math.min(cap,Math.abs(A*D-B*C)/largest),X,Y);
  });
}
function select(target,sources){
  const covered=new Uint8Array(1600),directRects=[],density=new Float64Array(1600);
  const record=job=>sampling(job,target,(i,value)=>{density[i]=Math.max(density[i],value);});
  for(const {shot} of sources)if(shot.osm===target.osm){
    const job=projectFrom(target,shot);
    if(job){
      directRects.push(job.estimated.rect);
      record(job);
      cells(job,i=>{covered[i]=1;});
    }
  }
  const direct=covered.reduce((a,b)=>a+b,0);
  const choices=[];
  for(const source of sources){
    const {shot}=source;
    if(shot.osm===target.osm)continue;
    const dx=target.mid[0]-shot.x,dz=target.mid[1]-shot.z;
    if(Math.hypot(dx,dz)>45)continue;
    const job=projectFrom(target,shot);
    if(!job)continue;
    let gain=0;
    cells(job,i=>{gain+=1-covered[i];});
    Object.assign(job.estimated,{sourceOsm:shot.osm,additionalWallFraction:gain/1600});
    // Keep the amount over the direct sources in the immutable crop
    // metadata. Marginal gain depends on which other images are present.
    choices.push({source,job,gain});
  }
  // Keep the original maximum-gain result first. Select each subsequent
  // camera only for its still uncovered cells. Never blend the photographs.
  const selected=[];
  while(choices.length){
    let index=-1,gain=0;
    for(let i=0;i<choices.length;i++){
      let fresh=0;
      cells(choices[i].job,k=>{fresh+=1-covered[k];});
      if(fresh>gain){index=i;gain=fresh;}
    }
    if(index<0)break;
    const [choice]=choices.splice(index,1);
    cells(choice.job,k=>{covered[k]=1;});
    record(choice.job);
    selected.push({...choice,gain});
  }
  // Separate review of already covered cells. Never add these to unionCells.
  let detail=null;
  for(const {source,job} of choices){
    const spans=[];
    let improved=0;
    sampling(job,target,(i,value)=>{
      if(!(density[i]>0 && value>=1.5*density[i]))return;
      const x=i%40,y=Math.floor(i/40),last=spans.at(-1);
      if(last && last[0]===y && last[2]===x)last[2]++;
      else spans.push([y,x,x+1]);
      improved++;
    });
    if(improved>=80 && improved>(detail?.improved||0))detail={source,job,improved,spans};
  }
  return {direct,directRects,best:selected[0]||null,selected,detail};
}
function save(best,folder='cross-views'){
  const {job,source:{jpg,shot}}=best;
  if(!reviewCamera(shot)||path.basename(jpg)!==job.source.file)throw Error('Invalid source');
  const {record,bake}=prepare(job,path.dirname(jpg));
  if(record.source.width!==1280||record.source.height!==720)throw Error('Incorrect source resolution');
  const dir=path.join(path.dirname(jpg),'private-review',folder,shot.name);
  const file=path.join(dir,record.filename),meta=file+'.json';
  if(fs.existsSync(meta)){
    const prior=JSON.parse(fs.readFileSync(meta,'utf8'));
    const {textureSha256,...rest}=prior;
    if(JSON.stringify(rest)!==JSON.stringify(record)||
      createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==textureSha256)
      throw Error('Changed projection');
    return 'existing';
  }
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(file,bake(),{flag:'wx'});
  fs.writeFileSync(meta,JSON.stringify(record),{flag:'wx'});
  return 'projected';
}
function run(root,estimate=false,targets=shops(true)){
  const data=estimate?null:inventory(root,targets);
  const sources=estimate?targets.map(t=>{
    const {pan:bearing,tilt:pitch,fov}=frameWall(t,t.x,t.z);
    return {shot:gameView({...t,bearing,pitch,fov,kind:'map-estimate',excludeFromVerifiedComparison:true})};
  }):[...data.files.values()].flat().filter(({shot})=>calibrated(shot));
  const rows=targets.map(target=>{
    const {osm,district}=target;
    const {direct,directRects,best,selected,detail}=select(target,sources);
    const row={osm,district,directCells:direct,extraCells:best?.gain||0,state:'no-candidate',
      directRects,views:[],unionCells:direct};
    if(best)row.sourceOsm=best.source.shot.osm;
    for(const candidate of selected){
      const view={sourceOsm:candidate.source.shot.osm,rect:candidate.job.estimated.rect,
        newCells:candidate.gain,state:'map-estimate'};
      if(!estimate){
        try{view.state=save(candidate);}
        catch{view.state='check-source';}
      }
      row.views.push(view);
      row.unionCells+=candidate.gain;
    }
    if(detail){
      const view=row.detail={sourceOsm:detail.source.shot.osm,rect:detail.job.estimated.rect,
        improvedCells:detail.improved,spans:detail.spans,state:'map-estimate'};
      if(!estimate){
        try{view.state=save(detail,'cross-detail');}
        catch{view.state='check-source';}
      }
    }
    // These are geometric counts only. A rejected crop cannot be treated
    // as recovered simply because it had a nonzero estimated contribution.
    if(row.views.length)row.state=row.views.some(v=>v.state==='check-source')?
      'check-source':row.views[0].state;
    if(row.detail?.state==='check-source')row.state='check-source';
    else if(!best && row.detail)row.state=row.detail.state;
    return row;
  });
  return {originalIds:data?.union??null,manualReviewOnly:true,excludeFromVerifiedComparison:true,rows};
}
module.exports={run,select,projectFrom,sampling,calibrated,reviewCamera,save,transform,wallPoint};
if(require.main===module){
  const [mode,root='data/raw']=process.argv.slice(2);
  if(!['--estimate','--recover'].includes(mode))throw Error('Use --estimate or --recover');
  const result=run(root,mode==='--estimate');
  console.log(JSON.stringify(result));
  if(result.rows.some(row=>row.state==='check-source'))process.exitCode=1;
}
