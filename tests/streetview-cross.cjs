const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path'),os=require('node:os'),fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {shops,frameWall,gameView}=require('../tools/streetview/cap.js');
const {run,select,projectFrom}=require('../tools/streetview/cross-views.cjs');
const {inventory}=require('../tools/streetview/paired-views.cjs');
const buildings=new Map(shops(true).map(t=>[t.osm,t]));
const pairs=[
  [484476107,484476110,930,217],
  ['41e5283f-2a9a-4424-95bf-670bccacd426','1128e398-2ae8-4ffd-b682-cacb427f509f',1240,360]
];
function camera(t){
  const {pan:bearing,tilt:pitch,fov}=frameWall(t,t.x,t.z);
  return gameView({...t,bearing,pitch,fov,panoId:'fixture-'+t.osm,file:t.name+'.jpg'});
}
test('neighbouring photographs add only uncovered wall cells without steering either camera',()=>{
  for(const [id,source,direct,additional] of pairs){
    const target=buildings.get(id),shot=camera(buildings.get(source));
    const original=structuredClone(shot),main={shot:camera(target)};
    const result=select(target,[main,main,{shot}]);
    assert.equal(result.direct,direct);
    assert.equal(result.best.gain,additional);
    assert.equal(result.best.job.osm,id);
    assert.deepEqual(result.best.job.edge,target.edge);
    assert.equal(result.best.job.observed.pan,shot.bearing);
    assert.equal(result.best.job.observed.tilt,shot.pitch);
    assert.equal(result.best.job.observed.horizontalFov,shot.horizontalFov);
    assert.equal(result.best.job.source.file,shot.file);
    assert.equal(result.best.job.estimated.occlusionChecked,false);
    assert.equal(projectFrom(target,{...shot,bearing:shot.bearing+180}),null);
    assert.deepEqual(shot,original);
  }
});
test('secondary crops are private, idempotent and cannot increase direct coverage',t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'cross-walls-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const dir=path.join(root,'wide');
  fs.mkdirSync(dir);
  const targets=[buildings.get(484476107),buildings.get(484476110)];
  const shot=camera(targets[1]),file=path.join(dir,shot.file);
  const pixels=execFileSync('convert',['-size','1280x720','gradient:white-black','jpeg:-']);
  fs.writeFileSync(file,pixels);
  const summary=path.join(dir,'summary.json');
  const write=s=>fs.writeFileSync(summary,JSON.stringify({shots:[s]}));
  for(const change of [{kind:'map-estimate'},{fovAxis:'horizontal'},{excludeFromVerifiedComparison:true}]){
    write({...shot,...change});
    assert.equal(run(root,false,targets).rows[0].state,'no-candidate');
  }
  write(shot);
  const initial=fs.readFileSync(summary);
  const result=run(root,false,targets);
  assert.equal(result.originalIds,1);
  assert.equal(result.rows[0].state,'projected');
  const folder=path.join(dir,'private-review','cross-views',shot.name);
  const crop=path.join(folder,targets[0].osm+'-'+targets[0].edge.join('-')+'.webp');
  const bytes=fs.readFileSync(crop),meta=JSON.parse(fs.readFileSync(crop+'.json'));
  assert.equal(meta.approved,false);
  assert.equal(meta.estimated.manualReviewOnly,true);
  assert.equal(meta.estimated.sourceOsm,shot.osm);
  assert.equal(meta.source.origin,shot.panoId);
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.equal(run(root,false,targets).rows[0].state,'existing');
  assert.equal(inventory(root,targets).union,1);
  assert(!fs.existsSync(path.join(dir,'private-review','manifest.json')));
  assert.deepEqual(fs.readFileSync(summary),initial);
  assert.deepEqual(fs.readFileSync(file),pixels);
  fs.appendFileSync(file,'changed test fixture');
  assert.equal(run(root,false,targets).rows[0].state,'check-source');
  assert.deepEqual(fs.readFileSync(crop),bytes);
});

test("a wall crossing the image can have all four original corners out of frame",()=>{
  const project=require('../tools/streetview/project.cjs');
  const wall=buildings.get('7b41e3e7-f557-4f09-8995-e561479b511b');
  const {pan:bearing,tilt:pitch}=frameWall(wall,wall.x,wall.z);
  const shot=gameView({...wall,pitch,bearing,fov:60});
  assert.deepEqual(project(shot).estimated.rect,[.175,.1,.8,.9]);
  assert.equal(project({...shot,bearing:bearing+180}),null);
});
