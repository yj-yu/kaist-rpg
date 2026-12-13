// Private follow-up photos. Never add these to the wide/rest inventory,
// replace a fixed evaluation camera, or infer that a saved photo is clear.
const path=require('node:path');
const {shops,gps,loadCaptures,hasOriginal}=require('./cap.js');
const {inventory}=require('./paired-views.cjs');
const {calibrated,reviewCamera,projectFrom,save}=require('./cross-views.cjs');
const {run,roadStations,largestOverlap,compare,aligned,thirdView,reviewThree}=require('./overlap.cjs');

function proposals(targets,rows){
  const byId=new Map(rows.map(r=>[String(r.osm),r]));
  return targets.flatMap(t=>{
    const row=byId.get(String(t.osm));
    if(!row || row.triple)return [];
    const cameras=row.survey?.cameras || (row.entry?[row.entry]:[]);
    return cameras.map((v,i)=>({
      ...t,name:t.name+'-extra-'+(row.survey?'wall-'+i:'entrance'),
      kind:'supplement',excludeFromVerifiedComparison:true,
      pano:null,stationKnown:false,station:{road:v.road,index:v.index},
      x:v.x,z:v.z,...gps(v.x,v.z),bearing:v.bearing,pitch:v.pitch,fov:v.horizontalFov,
      aimHeight:row.survey?t.height:Math.min(t.height,3.2)
    }));
  });
}
function plan(targets=shops(true)){
  const rows=run(null,true,targets,roadStations(),true,false,true,true).rows;
  return proposals(targets,rows);
}
function primaries(root,targets){
  const data=inventory(root,targets);
  const eligible=new Map();
  for(const t of targets){
    const key=String(t.osm);
    const matches=(data.files.get(key)||[]).filter(({shot})=>shot.name===t.name && calibrated(shot));
    if(matches.length===1)eligible.set(key,matches[0]);
  }
  return eligible;
}
function check(target,primary,extras,align=false){
  const row={osm:target.osm,district:target.district,extras:extras.length,state:'no-supplement'};
  if(!primary)return {...row,state:'no-unique-primary'};
  if(!extras.length)return row;
  const view=source=>({source,job:projectFrom(target,source.shot)});
  const a=view(primary);
  if(!a.job)return {...row,state:'check-primary'};
  // Always reproject the snapped pose. Planned overlaps are not evidence.
  const valid=extras.filter(({shot})=>reviewCamera(shot) && shot.kind==='supplement' &&
    String(shot.osm)===String(target.osm) && Math.hypot(shot.x-target.mid[0],shot.z-target.mid[1])<=45);
  const pair=largestOverlap([a],valid.map(view).filter(v=>v.job));
  if(!pair)return {...row,state:'no-independent-overlap'};
  try{
    const result=compare(target,pair);
    Object.assign(row,{...result,cells:pair.count,source:pair.b.source.shot.name,state:'needs-review'});
    if(align){
      const jobs=aligned(target,pair);
      row.previews=jobs?jobs.map((v,i)=>{
        v.job.source={...v.job.source,sha256:result.sourceHashes[i]};
        const folder='supplement/'+row.source+'/'+pair.rect.map(n=>Math.round(n*40)).join('-');
        return save(v,folder);
      }):'too-small';
    }
    const triple=thirdView(target,pair,valid);
    if(triple)row.triple={source:triple.c.source.shot.name,cells:triple.count,
      ...reviewThree(target,triple,result.sourceHashes,align)};
  }catch{row.state='check-source';}
  return row;
}
function review(root,targets=shops(true),align=false){
  const folder=path.join(root,'supplement'),{saved}=loadCaptures(folder);
  const direct=primaries(root,targets),extra=new Map();
  for(const shot of saved.values()){
    if(!hasOriginal(folder,shot))continue;
    const id=String(shot.osm);
    if(!extra.has(id))extra.set(id,[]);
    extra.get(id).push({shot,jpg:path.join(folder,shot.name+'.jpg')});
  }
  const rows=targets.map(t=>check(t,direct.get(String(t.osm)),extra.get(String(t.osm))||[],align));
  return {manualReviewOnly:true,excludeFromVerifiedComparison:true,rows};
}
module.exports={proposals,plan,primaries,check,review};
if(require.main===module){
  const [mode,root='data/raw']=process.argv.slice(2);
  if(mode==='--plan')console.log(JSON.stringify({targets:plan()}));
  else if(mode==='--review'){
    const result=review(root,shops(true),process.argv.includes('--align'));
    console.log(JSON.stringify(result));
    if(result.rows.some(r=>r.state==='check-source'))process.exitCode=1;
  }else throw Error('Use --plan or --review');
}
