// Rebuild the fixed panel without committing capture files or private poses.
const fs=require('node:fs'),path=require('node:path');
const {shops,gameView,loadCaptures,hasOriginal}=require('./cap.js');
const cohorts=[
  ['99e0ecdc-239d-46f2-9a00-85344c6da5b3',663363274,663363275,'04ebc37c-99b8-4416-949f-3dbc96a1bf41'],
  ['0adf9271-2b52-4120-b460-d6bd5be01c21'],
  [484476106,1531059559],
  [484476105,484476107],
  ['4f2fc6d9-faa7-49ba-8845-474bbe8204ed',492168258,484476111,'83ecfb6b-bd25-44fd-997b-965b57a46362']
];
function inventory(root,targets){
  const ids=new Set(targets.map(t=>String(t.osm))),files=new Map(),counts={};
  for(const dir of ['wide','rest']){
    const base=path.join(root,dir),{saved,present}=loadCaptures(base);
    if(!present){counts[dir]=null;continue;}
    const found=new Set();
    for(const s of saved.values()){
      const id=String(s.osm);
      if(!ids.has(id)||!hasOriginal(base,s))continue;
      const jpg=path.join(base,s.name+'.jpg');
      found.add(id);
      if(!files.has(id))files.set(id,[]);
      files.get(id).push({shot:s,jpg});
    }
    counts[dir]=found.size;
  }
  return {files,counts,total:ids.size,union:files.size};
}
function panel(targets,files,estimate=false){
  const byId=new Map(targets.map(t=>[String(t.osm),t]));
  const shots=cohorts.flat().map(id=>{
    const t=byId.get(String(id));
    if(!t)throw Error('Missing target '+id);
    if(estimate){
      const d=Math.hypot(t.mid[0]-t.x,t.mid[1]-t.z);
      const pitch=(Math.atan2(t.height-t.eye,d)+Math.atan2(-t.eye,d))/2/(Math.PI/180);
      return gameView({...t,kind:'map-estimate',name:'estimate-'+t.name,panoId:null,
        fov:100,pitch,excludeFromVerifiedComparison:true});
    }
    return original(t,files);
  });
  return {shots};
}
function original(t,files){
  const id=t.osm;
  const rows=files.get(String(id))||[];
  if(rows.length!==1)throw Error('Need one original for '+id+', found '+rows.length);
  const s=rows[0].shot;
  if(s.name!==t.name||s.pano!==s.panoId||s.fovAxis!=='vertical'||s.excludeFromVerifiedComparison||
    ['reverse','map-estimate','synthetic-wall'].includes(s.kind)||
    ![s.x,s.z,s.eye,s.bearing,s.pitch,s.fov].every(Number.isFinite))throw Error('Invalid camera '+id);
  return s;
}
// Independent, complete inventory. The historical 13-camera panel is
// always the prefix and continues to be scored separately by default.
function allPanel(targets,files){
  const fixed=cohorts.flat(),first=new Set(fixed.map(String));
  const byId=new Map(targets.map(t=>[String(t.osm),t]));
  const rest=[...byId.keys()].filter(id=>!first.has(id)).sort();
  if(targets.length!==1208||byId.size!==1208||rest.length+fixed.length!==1208)
    throw Error("Expected the complete 1208-building inventory");
  const shots=[...fixed.map(String),...rest].map(id=>{
    const t=byId.get(id),s=original(t,files);
    if(s.osm!==t.osm||s.district!==t.district||!s.panoId||
        !(s.fov>0&&s.fov<180&&s.eye>0&&Math.abs(s.pitch)<=90))
      throw Error('Invalid full-panel camera '+id);
    const referenceSha256=require('node:crypto').createHash('sha256')
      .update(fs.readFileSync(files.get(id)[0].jpg)).digest('hex');
    return {...s,referenceSha256};
  });
  return {shots};
}
// Extra game-only views for thresholds and street furniture below the
// fixed cameras. Keep all 13 original estimates in their original order.
function walkPanel(targets){
  const {shots}=panel(targets,new Map(),true);
  const byId=new Map(shots.map(s=>[s.osm,s]));
  const walks=['99e0ecdc-239d-46f2-9a00-85344c6da5b3',1531059559,484476107,
    '04ebc37c-99b8-4416-949f-3dbc96a1bf41',492168258,'83ecfb6b-bd25-44fd-997b-965b57a46362'];
  for(const id of walks){
    const s=byId.get(id);
    if(!s)throw Error('Missing walking view '+id);
    shots.push({...s,name:s.name+'-walk',eye:1.62,pitch:-9});
  }
  return {shots};
}
// Use the existing paired scorer on a private, short-lived set of links.
// No images are copied and neither source directory is written to.
function withReferences(shots,files,run){
  const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'paired-refs-'));
  try{
    for(const s of shots){
      const source=files.get(String(s.osm))[0].jpg;
      fs.symlinkSync(path.resolve(source),path.join(root,s.name+'.jpg'),'file');
    }
    fs.writeFileSync(path.join(root,'summary.json'),JSON.stringify({shots}),{mode:0o600});
    return run(root);
  }finally{
    fs.rmSync(root,{recursive:true,force:true});
  }
}
function verifyRenders(dir,shots){
  const render=JSON.parse(fs.readFileSync(path.join(dir,'summary.json'),'utf8'));
  if(render.gfx!=='high'||render.shots.length!==shots.length)throw Error('Expected full high-quality render set');
  const refs=new Map(shots.map(s=>[s.name,s]));
  for(const s of render.shots){
    const ref=refs.get(s.name);
    if(!ref||s.osm!==ref.osm||s.panoId!==ref.panoId||s.insideBuilding!==false||!Number.isFinite(s.y)||
      s.excludeFromVerifiedComparison||['map-estimate','reverse','synthetic-wall'].includes(s.kind))
      throw Error('Not a verified render: '+s.name);
    if(ref.referenceSha256&&s.referenceSha256!==ref.referenceSha256)
      throw Error('Changed full-panel source: '+s.name);
    refs.delete(s.name);
  }
}
if(require.main===module){
  const targets=shops(true),data=inventory('data/raw',targets);
  const {counts,total,union}=data;
  console.error(JSON.stringify({counts,total,union}));
  const args=process.argv.slice(2);
  if(args.indexOf('--all')>0)throw Error('--all must come first');
  const all=args[0]==='--all';
  if(all){
    args.shift();
    if(args.length&&args[0]!=='--compare')throw Error('--all requires actual photographs');
    if(union!==1208)throw Error('Incomplete full panel: '+union+'/1208 original file IDs');
  }
  const build=all?allPanel:panel;
  if(args[0]==='--compare'){
    if(args.length!==3)throw Error('Expected --compare BEFORE_DIR AFTER_DIR');
    const {shots}=build(targets,data.files);
    for(const dir of args.slice(1))verifyRenders(dir,shots);
    const child=withReferences(shots,data.files,root=>require('node:child_process').spawnSync(
      process.env.PYTHON||'python',[path.join(__dirname,'../compare-district-runs.py'),
        ...args.slice(1),root,all?'--all-buildings':'--fixed-panel'],{stdio:'inherit'}));
    if(child.error)throw child.error;
    process.exitCode=child.status??1;
  }else{
    if(args.includes('--walk')&&!args.includes('--estimate'))throw Error('--walk requires --estimate');
    const result=args.includes('--walk') ? walkPanel(targets) : build(targets,data.files,args.includes('--estimate'));
    process.stdout.write(JSON.stringify(result)+'\n');
  }
}
module.exports={inventory,panel,allPanel,walkPanel,cohorts,withReferences,verifyRenders};
