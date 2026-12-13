// Re-use calibrated originals. The 40-row grid here covers just the lowest
// 3.2 m, so its counts must never be added to full-wall coverage.
const {shops,gameView,frameWall}=require('./cap.js');
const project=require('./project.cjs');
const {sightline}=require('./review-batch.cjs');
const {inventory}=require('./paired-views.cjs');
const {select,projectFrom,calibrated,save}=require('./cross-views.cjs');

function entrance(target,sources){
  const {directRects,selected,detail}=select(target,sources);
  const height=Math.min(3.2,target.height),ratio=height/target.height;
  if(!(height>0))return null;
  const covered=new Uint8Array(1600);
  // The original preview can be larger than its clearCrop replacement.
  // Treat even a partly hidden primary rectangle as previously submitted.
  for(const {shot} of sources)if(String(shot.osm)===String(target.osm)){
    const camera={...shot,osm:target.osm,edge:target.edge,mid:target.mid,width:target.width,height:target.height};
    const primary=project(camera);
    if(!primary)continue;
    const ray=sightline(camera),section=project.section(camera,primary,ray);
    const detailSection=project.detail(camera,primary,section,ray);
    for(const job of [primary,section,detailSection])if(job)directRects.push(job.estimated.rect);
  }
  // Count only complete cells. Conservatively suppress a proposed gain
  // even if the old crop covered just part of the cell.
  for(const [l,b,r,t] of [...directRects,...selected.map(s=>s.job.estimated.rect),
    ...(detail?[detail.job.estimated.rect]:[])]){
    const first=Math.floor(b*40/ratio+1e-8),end=Math.min(40,Math.ceil(t*40/ratio-1e-8));
    for(let y=first;y<end;y++)for(let x=Math.round(40*l);x<Math.round(40*r);x++)
      covered[40*y+x]=1;
  }
  if(covered.every(Boolean))return null;
  let best=null;
  for(const source of sources){
    const {shot}=source;
    if(Math.hypot(shot.x-target.mid[0],shot.z-target.mid[1])>45)continue;
    // Fit a second rectangle on the same wall plane, with identical pose,
    // lens and eye. The roof need not be in frame for a useful shop crop.
    const job=projectFrom({...target,height},shot);
    if(!job||Math.min(...job.size)<16)continue;
    const est=job.estimated,[l,b,r,t]=est.rect;
    if(b*height>.30 || t*height<Math.min(2.1,height))continue;
    const spans=[];
    let gain=0;
    for(let y=Math.round(40*b);y<Math.round(40*t);y++){
      for(let x=Math.round(40*l);x<Math.round(40*r);x++){
        if(covered[40*y+x])continue;
        gain++;
        const last=spans.at(-1);
        if(last && last[0]===y && last[2]===x)last[2]++;
        else spans.push([y,x,x+1]);
      }
    }
    if(gain<=(best?.gain||0))continue;
    // Preserve the full-wall coordinate convention in the private record.
    // Marginal coverage depends on other captures, so it stays out of it.
    Object.assign(est,{height:target.height,bandHeight:height,bandRect:est.rect,
      rect:[l,b*ratio,r,t*ratio],wallFraction:est.wallFraction*ratio,sourceOsm:shot.osm});
    best={source,job,gain,spans};
  }
  return best;
}
function run(root,estimate=false,targets=shops(true)){
  const data=estimate?null:inventory(root,targets);
  const sources=estimate?targets.map(t=>{
    const {pan:bearing,tilt:pitch,fov}=frameWall(t,t.x,t.z);
    return {shot:gameView({...t,bearing,pitch,fov,kind:'map-estimate',excludeFromVerifiedComparison:true})};
  }):[...data.files.values()].flat().filter(({shot})=>calibrated(shot));
  const rows=targets.map(t=>{
    const row={osm:t.osm,district:t.district,state:'no-candidate'};
    const best=entrance(t,sources);
    if(!best)return row;
    const {rect,bandHeight,bandRect,sourceOsm}=best.job.estimated;
    Object.assign(row,{sourceOsm,rect,bandHeight,bandRect,spans:best.spans,newBandCells:best.gain});
    if(estimate)row.state='map-estimate';
    else{
      try{row.state=save(best,'entrances');}
      catch{row.state='check-source';}
    }
    return row;
  });
  return {originalIds:data?.union??null,manualReviewOnly:true,excludeFromVerifiedComparison:true,rows};
}
module.exports={run,entrance};
if(require.main===module){
  const [mode,root='data/raw']=process.argv.slice(2);
  if(!['--estimate','--recover'].includes(mode))throw Error('Use --estimate or --recover');
  const report=run(root,mode==='--estimate');
  console.log(JSON.stringify(report));
  if(report.rows.some(row=>row.state==='check-source'))process.exitCode=1;
}
