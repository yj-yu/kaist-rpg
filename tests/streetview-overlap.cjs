const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {shops,gameView,frameWall}=require('../tools/streetview/cap.js');
const {pair,entry,roadStations,compare,run}=require('../tools/streetview/overlap.cjs');
const targets=shops(true);
const get=id=>targets.find(t=>t.osm===id);
const shot=t=>{
  const {pan:bearing,tilt:pitch,fov}=frameWall(t,t.x,t.z);
  return gameView({...t,bearing,pitch,fov,panoId:'fixture-'+t.osm,file:t.name+'.jpg'});
};
function rootFor(t){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'overlap-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  return root;
}
const jpeg=(color,...opts)=>execFileSync('convert',['-size','1280x720','xc:'+color,...opts,'jpeg:-']);
test('Eoeun upper-wall overlap is distinct from a proposed view of the door',()=>{
  const target=get(484476107),a=shot(target),b=shot(get(484476110));
  const sources=[{shot:a},{shot:b}];
  const p=pair(target,sources);
  assert.equal(p.count,279);
  assert.equal(p.rect[1],.6);
  assert.equal(pair(target,[{shot:a},{shot:{...b,panoId:a.panoId}}]),null);
  assert.equal(pair(target,[{shot:a},{shot:{...b,x:a.x,z:a.z}}]),null);
  const stations=roadStations(),original=structuredClone(target);
  for(const t of [target,get(1531059559),get('99e0ecdc-239d-46f2-9a00-85344c6da5b3')]){
    const v=entry(t,stations),[l,lo,r,hi]=v.rect;
    assert(v.excludeFromVerifiedComparison && v.kind==='map-estimate');
    assert(Math.hypot(t.x-v.x,t.z-v.z)>=2 && v.minDensity>0);
    assert(lo*t.height<=.30 && hi*t.height>=3.2 && r-l>=.7);
    assert(stations.some(s=>s.x===v.x && s.z===v.z && s.index===v.index && s.road===v.road));
  }
  assert.deepEqual(target,original);
});
test('a synthetic patch appears at the right wall cells despite exposure and reversed image y',t=>{
  const root=rootFor(t),a=path.join(root,'a.jpg'),b=path.join(root,'b.jpg');
  fs.writeFileSync(a,jpeg('#888888'));
  fs.writeFileSync(b,jpeg('#555555','-fill','white','-draw','rectangle 100,100 299,249'));
  const job={corners:[[100,100],[900,100],[900,700],[100,700]],size:[800,600],estimated:{rect:[0,0,1,1]}};
  const res=compare({width:8,height:6},{a:{job,source:{jpg:a}},b:{job,source:{jpg:b}},count:1600});
  assert.equal(res.suspectCells,100);
  assert.deepEqual(res.spans,Array.from({length:10},(_,i)=>[30+i,0,10]));
});
test('two independent sources are read only and repeated bytes never pass review',t=>{
  const root=rootFor(t),targets=[get(484476107),get(484476110)],paths=[];
  for(const [i,folder] of ['wide','rest'].entries()){
    const dir=path.join(root,folder),s=shot(targets[i]);
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify({shots:[s]}));
    paths.push(path.join(dir,s.file));
    fs.writeFileSync(paths[i],jpeg(i?'#aaaabb':'#888899'));
  }
  const bytes=paths.map(file=>fs.readFileSync(file));
  const report=run(root,false,targets);
  assert(report.manualReviewOnly && report.excludeFromVerifiedComparison);
  assert.equal(report.originalIds,2);
  assert.equal(report.rows[0].state,'needs-review');
  assert.equal(report.rows[0].suspectCells,0);
  paths.forEach((file,i)=>assert.deepEqual(fs.readFileSync(file),bytes[i]));
  fs.writeFileSync(paths[1],bytes[0]);
  assert.equal(run(root,false,targets).rows[0].state,'check-source');
  assert.equal(run(root,true,targets).rows[0].suspectCells,undefined);
});

test('indirect overlap checks retain two source identities without claiming a target capture',t=>{
  const target=get(476615324),near=[get(476615325),get(476615322)];
  const sources=near.map(n=>({shot:shot(n)}));
  assert.equal(pair(target,sources),null);
  assert.equal(pair(target,sources,true).count,1560);
  const [a,b]=sources.map(s=>s.shot);
  assert.equal(pair(target,[{shot:a},{shot:{...b,panoId:a.panoId}}],true),null);
  const root=rootFor(t),dir=path.join(root,'wide');
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify({shots:[a,b]}));
  fs.writeFileSync(path.join(dir,a.file),jpeg('#999'));
  fs.writeFileSync(path.join(dir,b.file),jpeg('#777'));
  const result=run(root,false,[target,...near],null,true);
  assert.equal(result.originalIds,2);
  assert(result.manualReviewOnly && result.excludeFromVerifiedComparison);
  const r=result.rows[0];
  assert.equal(r.state,'needs-review');
  assert(r.indirect);
  assert.deepEqual([r.firstSourceOsm,r.sourceOsm],near.map(n=>n.osm));
  assert.equal(r.suspectCells,0);
  const withDirect=[{shot:shot(get(484476107))},{shot:shot(get(484476110))}];
  assert.deepEqual(pair(get(484476107),withDirect,true),pair(get(484476107),withDirect));
});

test('both rectified previews match the same wall cells and refuse changed input',t=>{
  const {aligned}=require('../tools/streetview/overlap.cjs');
  const {sampling}=require('../tools/streetview/cross-views.cjs');
  const targets=[get(484476107),get(484476110)],root=rootFor(t);
  const sources=targets.map((target,i)=>{
    const s=shot(target),dir=path.join(root,i?'rest':'wide');
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify({shots:[s]}));
    fs.writeFileSync(path.join(dir,s.file),jpeg(i?'#888':'#777'));
    return {shot:s};
  });
  const p=pair(targets[0],sources),jobs=aligned(targets[0],p);
  assert.deepEqual(jobs[0].job.size,jobs[1].job.size);
  for(const [i,{job}] of jobs.entries()){
    const positions=new Map();
    sampling([p.a,p.b][i].job,targets[0],(k,d,x,y)=>positions.set(k,[x,y]));
    let cells=0;
    sampling(job,targets[0],(k,d,x,y)=>{
      const [a,b]=positions.get(k);
      assert(Math.hypot(a-x,b-y)<1e-8);
      cells++;
    });
    assert.equal(cells,p.count);
  }
  const inspect=()=>run(root,false,targets,null,false,true).rows[0];
  assert.deepEqual(inspect().previews,['projected','projected']);
  assert.deepEqual(inspect().previews,['existing','existing']);
  fs.writeFileSync(path.join(root,'wide',sources[0].shot.file),jpeg('#444'));
  assert.equal(inspect().state,'check-source');
});

test('third camera isolates an outlier and labels all-way disagreement ambiguous',t=>{
  const {reviewThree}=require('../tools/streetview/overlap.cjs');
  const root=rootFor(t),job={corners:[[100,100],[900,100],[900,700],[100,700]],size:[800,600],estimated:{rect:[0,0,1,1]}};
  const make=(name,bg,patch)=>{
    const jpg=path.join(root,name+'.jpg');
    fs.writeFileSync(jpg,jpeg(bg,'-fill',patch,'-draw','rectangle 100,100 299,249'));
    return {source:{jpg,shot:{osm:name}},job};
  };
  const a=make('a','#888','#888'),b=make('b','#777','#fff'),c=make('c','#999','#999');
  const triple={a,b,c,count:1600,rect:[0,0,1,1]};
  const inspect=()=>{
    const hashes=[a,b].map(v=>require('node:crypto').createHash('sha256').update(fs.readFileSync(v.source.jpg)).digest('hex'));
    return reviewThree({width:8,height:6},triple,hashes,false);
  };
  const r=inspect();
  assert.deepEqual(r.suspectByView.map(v=>v.cells),[0,100,0]);
  assert.equal(r.ambiguous,0);
  make('c','#999','#111');
  assert.equal(inspect().ambiguous,100);
  fs.copyFileSync(a.source.jpg,c.source.jpg);
  assert.throws(inspect,/Repeated/);
});

test('optional third station preserves the primary pair and private outputs',t=>{
  const {thirdView}=require('../tools/streetview/overlap.cjs');
  const targets=[520985064,520985065,520985063].map(get);
  const sources=targets.map(target=>({shot:shot(target)}));
  const p=pair(targets[0],sources);
  const q=thirdView(targets[0],p,sources);
  assert.equal(q.count,561);
  assert.equal(thirdView(targets[0],p,[{shot:{...q.c.source.shot,panoId:p.a.source.shot.panoId}}]),null);
  const root=rootFor(t),dir=path.join(root,'wide');
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify({shots:sources.map(v=>v.shot)}));
  for(const [i,{shot:s}] of sources.entries())fs.writeFileSync(path.join(dir,s.file),jpeg(['#555','#666','#777'][i]));
  const read=()=>run(root,false,targets,null,true,true,true).rows[0];
  const row=read();
  assert.equal(row.cells,p.count);
  assert.deepEqual(row.triple.previews,['projected','projected','projected']);
  assert.deepEqual(read().triple.previews,['existing','existing','existing']);
  assert.equal(run(root,true,targets,null,true,false,true).rows[0].triple.state,'map-estimate');
});

test('proposed third-angle surveys use two independent existing stations without replacing the target',()=>{
  const {surveyPlan}=require('../tools/streetview/overlap.cjs');
  const stations=roadStations();
  for(const id of [1531059559,'99e0ecdc-239d-46f2-9a00-85344c6da5b3',484476111]){
    const target=get(id),original=structuredClone(target);
    const {cameras,rect,cells}=surveyPlan(target,stations);
    assert.deepEqual(target,original);
    assert.equal(cameras.length,2);
    assert.equal(cells,Math.round((rect[2]-rect[0])*(rect[3]-rect[1])*1600));
    for(const v of cameras){
      assert(v.kind==='map-estimate' && v.excludeFromVerifiedComparison);
      assert(stations.some(s=>s.road===v.road && s.index===v.index && s.x===v.x && s.z===v.z));
      assert(Math.hypot(target.x-v.x,target.z-v.z)>=2);
    }
    assert.equal(surveyPlan(target,[cameras[0],cameras[0]]),null);
  }
  assert.equal(surveyPlan(get(484476107),stations),null);
});
