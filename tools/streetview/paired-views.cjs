// Rebuild the fixed panel without committing capture files or private poses.
const fs=require('node:fs'),path=require('node:path');
const {shops,gameView}=require('./cap.js');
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
    const base=path.join(root,dir),file=path.join(base,'summary.json');
    if(!fs.existsSync(file)){counts[dir]=null;continue;}
    const found=new Set();
    for(const s of JSON.parse(fs.readFileSync(file,'utf8')).shots){
      const id=String(s.osm);
      if(!ids.has(id)||!s.panoId||s.kind==='synthetic-wall'||!s.edge||!/^[-_a-zA-Z0-9]+$/.test(s.name))continue;
      const jpg=path.join(base,s.name+'.jpg');
      if(!fs.existsSync(jpg)||!fs.statSync(jpg).isFile()||!fs.statSync(jpg).size)continue;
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
    const rows=files.get(String(id))||[];
    if(rows.length!==1)throw Error('Need one original for '+id+', found '+rows.length);
    const s=rows[0].shot;
    if(s.name!==t.name||s.pano!==s.panoId||s.fovAxis!=='vertical'||s.excludeFromVerifiedComparison||
      ![s.x,s.z,s.eye,s.bearing,s.pitch,s.fov].every(Number.isFinite))throw Error('Invalid camera '+id);
    return s;
  });
  return {shots};
}
if(require.main===module){
  const targets=shops(true),data=inventory('data/raw',targets);
  const {counts,total,union}=data;
  console.error(JSON.stringify({counts,total,union}));
  const result=panel(targets,data.files,process.argv.includes('--estimate'));
  process.stdout.write(JSON.stringify(result)+'\n');
}
module.exports={inventory,panel,cohorts};
