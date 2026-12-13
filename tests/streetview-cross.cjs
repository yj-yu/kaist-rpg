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

test('additional cameras contribute disjoint gains and keep the original first choice',()=>{
  for(const [osm,neighbors,expected] of [
    [520985064,[520985065,683038550,520985063],[471,19,17]],
    ['9b292b43-fa45-43a2-9cd0-20f69a98c6f2',
     ['c8638c5c-0b9a-48cb-bcbb-e98093b61927','7e254092-1d27-430c-8266-29d5ca7eab49'],[190,95]]
  ]){
    const target=buildings.get(osm);
    const sources=[osm,...neighbors,...neighbors].map(id=>({shot:camera(buildings.get(id))}));
    const {directRects,direct,selected,best}=select(target,sources);
    assert.equal(best.source.shot.osm,neighbors[0]);
    assert.deepEqual(selected.map(s=>s.gain),expected);
    const covered=new Set();
    // Test cell centres independently of the rectangular range iterator.
    const mark=([left,bottom,right,top])=>{
      for(let i=0;i<1600;i++){
        const x=(i%40+.5)/40,y=(Math.floor(i/40)+.5)/40;
        if(x>left && x<right && y>bottom && y<top)covered.add(i);
      }
    };
    directRects.forEach(mark);
    assert.equal(covered.size,direct);
    for(const {job,gain} of selected){
      const old=covered.size;
      mark(job.estimated.rect);
      assert.equal(covered.size-old,gain);
      assert(job.estimated.manualReviewOnly);
    }
  }
});

test('a changed supplementary source is reported without overwriting any sibling crop',t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'cross-stack-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const dir=path.join(root,'rest');
  fs.mkdirSync(dir);
  const targets=[520985064,520985065,683038550,520985063].map(id=>buildings.get(id));
  const shots=targets.map(camera);
  const pixels=execFileSync('convert',['-size','1280x720','gradient:white-black','jpeg:-']);
  for(const shot of shots)fs.writeFileSync(path.join(dir,shot.file),pixels);
  fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify({shots}));
  const first=run(root,false,targets).rows[0];
  assert.equal(first.directCells,1089);
  assert.equal(first.unionCells,1596);
  assert.deepEqual(first.views.map(v=>v.newCells),[471,19,17]);
  assert(first.views.every(v=>v.state==='projected'));
  const [target]=targets;
  const files=shots.slice(1).map(s=>path.join(dir,'private-review','cross-views',s.name,
    target.osm+'-'+target.edge.join('-')+'.webp'));
  const saved=files.map(file=>fs.readFileSync(file));
  fs.appendFileSync(path.join(dir,shots[2].file),'changed test fixture');
  const next=run(root,false,targets).rows[0];
  assert.equal(next.state,'check-source');
  assert.deepEqual(next.views.map(v=>v.state),['existing','check-source','existing']);
  files.forEach((file,i)=>assert.deepEqual(fs.readFileSync(file),saved[i]));
});
