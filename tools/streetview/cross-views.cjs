// Reuse the visible part of a neighbouring camera without changing its pose.
// No network calls, no inferred fill, no modification of the comparison set.
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {shops,gameView,frameWall}=require('./cap.js');
const {inventory}=require('./paired-views.cjs');
const project=require('./project.cjs');
const {prepare}=require('../rectify-street.cjs');

function calibrated(s){
  return s.panoId && s.pano===s.panoId && !s.excludeFromVerifiedComparison &&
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
function select(target,sources){
  const covered=new Uint8Array(1600);
  for(const {shot} of sources)if(shot.osm===target.osm){
    const job=projectFrom(target,shot);
    if(job)cells(job,i=>{covered[i]=1;});
  }
  const direct=covered.reduce((a,b)=>a+b,0);
  let best=null;
  if(direct<1600)for(const source of sources){
    const {shot}=source;
    if(shot.osm===target.osm)continue;
    const dx=target.mid[0]-shot.x,dz=target.mid[1]-shot.z;
    if(Math.hypot(dx,dz)>45)continue;
    const job=projectFrom(target,shot);
    if(!job)continue;
    let gain=0;
    cells(job,i=>{gain+=1-covered[i];});
    if(!gain || (best && gain<=best.gain))continue;
    Object.assign(job.estimated,{sourceOsm:shot.osm,additionalWallFraction:gain/1600});
    best={source,job,gain};
  }
  return {direct,best};
}
function save(best){
  const {job,source:{jpg,shot}}=best;
  if(!calibrated(shot)||path.basename(jpg)!==job.source.file)throw Error('Invalid source');
  const {record,bake}=prepare(job,path.dirname(jpg));
  if(record.source.width!==1280||record.source.height!==720)throw Error('Incorrect source resolution');
  const dir=path.join(path.dirname(jpg),'private-review','cross-views',shot.name);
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
    const {direct,best}=select(target,sources);
    const row={osm,district,directCells:direct,extraCells:best?.gain||0,state:'no-candidate'};
    if(best){
      row.sourceOsm=best.source.shot.osm;
      if(estimate)row.state='map-estimate';
      else try{row.state=save(best);}catch{row.state='check-source';}
    }
    return row;
  });
  return {originalIds:data?.union??null,manualReviewOnly:true,excludeFromVerifiedComparison:true,rows};
}
module.exports={run,select,projectFrom};
if(require.main===module){
  const [mode,root='data/raw']=process.argv.slice(2);
  if(!['--estimate','--recover'].includes(mode))throw Error('Use --estimate or --recover');
  const result=run(root,mode==='--estimate');
  console.log(JSON.stringify(result));
  if(result.rows.some(row=>row.state==='check-source'))process.exitCode=1;
}
