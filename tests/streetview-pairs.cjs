const test=require('node:test'), assert=require('node:assert/strict');
const os=require('node:os'),fs=require('node:fs'),path=require('node:path');
const {inventory,panel,cohorts}=require('../tools/streetview/paired-views.cjs');
const targets=require('../tools/streetview/cap.js').shops(true);
test('map estimates keep the complete paired panel separate from verified captures',()=>{
  const {shots}=panel(targets,new Map(),true);
  assert.deepEqual(shots.map(s=>s.osm),cohorts.flat());
  assert.equal(new Set(shots.map(s=>s.name)).size,13);
  assert(shots.every(s=>s.excludeFromVerifiedComparison && !s.pano && s.name.startsWith('estimate-')));
  assert.throws(()=>panel(targets,new Map()),/Need one original/);
});
test('count original IDs once and reject ambiguous or incomplete camera sets',t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'district-panel-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const rows=cohorts.flat().map(id=>({...targets.find(t=>t.osm===id),panoId:'p',pano:'p',fovAxis:'vertical'}));
  const scan=()=>inventory(root,targets);
  assert.deepEqual(scan().counts,{wide:null,rest:null});
  for(const [dir,shots] of [['wide',rows.slice(0,4)],['rest',rows.slice(3)]]){
    const base=path.join(root,dir);
    fs.mkdirSync(base);
    fs.writeFileSync(path.join(base,'summary.json'),JSON.stringify({shots}));
    for(const s of shots)fs.writeFileSync(path.join(base,s.name+'.jpg'),'fixture');
  }
  assert.equal(scan().total,1208);
  assert.equal(scan().union,13);
  assert.throws(()=>panel(targets,scan().files),/found 2/);
  fs.unlinkSync(path.join(root,'rest',rows[3].name+'.jpg'));
  assert.deepEqual(panel(targets,scan().files).shots,rows);
  fs.truncateSync(path.join(root,'wide',rows[0].name+'.jpg'));
  assert.equal(scan().union,12);
  assert.throws(()=>panel(targets,scan().files),/found 0/);
});

test('temporary panel links are removed even on failure and render exclusions are rejected',t=>{
  const {withReferences,verifyRenders}=require('../tools/streetview/paired-views.cjs');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'panel-render-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const jpg=path.join(dir,'source.jpg'),file=path.join(dir,'summary.json');
  fs.writeFileSync(jpg,'source');
  const ref={name:'camera',osm:12,panoId:'abc'};
  const render={...ref,insideBuilding:false,y:3};
  let tmp;
  assert.throws(()=>withReferences([ref],new Map([['12',[{jpg}]]]),root=>{
    tmp=root;
    assert.equal(fs.realpathSync(path.join(root,'camera.jpg')),fs.realpathSync(jpg));
    throw Error('scorer failed');
  }),/scorer failed/);
  assert(!fs.existsSync(tmp));
  assert.equal(fs.readFileSync(jpg,'utf8'),'source');
  const check=(s,gfx='high')=>{
    fs.writeFileSync(file,JSON.stringify({gfx,shots:[s]}));
    verifyRenders(dir,[ref]);
  };
  check(render);
  assert.throws(()=>check(render,'low'));
  for(const change of [{kind:'map-estimate'},{osm:1},{insideBuilding:true},{y:null},
                        {panoId:'other'},{excludeFromVerifiedComparison:true}])
    assert.throws(()=>check({...render,...change}));
});
