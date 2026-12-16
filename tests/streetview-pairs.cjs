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

test('a fresh remaining run can start without wide and a durable index fills missing summaries',t=>{
  const {remaining}=require('../tools/streetview/cap.js');
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'resume-panel-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const dir=path.join(root,'wide');
  assert.equal(remaining(undefined,dir).length,1208);
  assert.throws(()=>remaining(path.join(dir,'override.json')),/ENOENT/);
  fs.mkdirSync(dir);
  const [first,second]=targets;
  const saved={...first,panoId:'one',pitch:7};
  fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify({shots:[saved]}));
  const index=path.join(dir,'index.jsonl');
  fs.writeFileSync(index,[{...first,panoId:'one'},{...second,panoId:'two'}].map(s=>JSON.stringify(s)).join('\n')+'\n');
  for(const target of [first,second])fs.writeFileSync(path.join(dir,target.name+'.jpg'),'fixture');
  const data=inventory(root,targets);
  assert.equal(data.union,2);
  assert.equal(data.files.get(String(first.osm))[0].shot.pitch,7);
  assert.equal(data.files.get(String(second.osm))[0].shot.pano,'two');
  assert.equal(remaining(undefined,dir).length,1206);
  fs.truncateSync(path.join(dir,second.name+'.jpg'));
  assert.equal(remaining(undefined,dir).length,1207);
  fs.unlinkSync(path.join(dir,'summary.json'));
  assert.equal(inventory(root,targets).union,1);
});

test('supplementary low-angle street views cannot replace any fixed frame',()=>{
  const {walkPanel}=require('../tools/streetview/paired-views.cjs');
  const {shots}=walkPanel(targets);
  const fixed=panel(targets,new Map(),true).shots;
  assert.deepEqual(shots.slice(0,13),fixed);
  assert.equal(new Set(shots.map(s=>s.name)).size,19);
  for(const s of shots.slice(13)){
    const parent=fixed.find(f=>f.osm===s.osm);
    assert.deepEqual(s,{...parent,name:parent.name+'-walk',eye:1.62,pitch:-9});
    assert(!s.pano && s.excludeFromVerifiedComparison);
  }
});

test('complete panel preserves the 13-camera prefix and pins every source digest',t=>{
  const {allPanel,verifyRenders}=require('../tools/streetview/paired-views.cjs');
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'district-full-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const jpg=path.join(root,'fixture.jpg');
  fs.writeFileSync(jpg,'synthetic fixture');
  const files=new Map(targets.map(s=>[String(s.osm),[{jpg,shot:{
    ...s,panoId:s.name,pano:s.name,fovAxis:'vertical'
  }}]]));
  const {shots}=allPanel(targets,files);
  assert.equal(shots.length,1208);
  assert.equal(new Set(shots.map(s=>s.osm)).size,1208);
  assert.deepEqual(shots.slice(0,13).map(({referenceSha256,...s})=>s),panel(targets,files).shots);
  assert.deepEqual(allPanel([...targets].reverse(),files).shots,shots);
  const render=shots.map(s=>({...s,insideBuilding:false,y:1.75}));
  fs.writeFileSync(path.join(root,'summary.json'),JSON.stringify({gfx:'high',shots:render}));
  verifyRenders(root,shots);
  const last=String(shots.at(-1).osm),[original]=files.get(last);
  const other=path.join(root,'changed.jpg');
  fs.writeFileSync(other,'different fixture');
  files.set(last,[{...original,jpg:other}]);
  assert.throws(()=>verifyRenders(root,allPanel(targets,files).shots),/Changed full-panel source/);
  files.set(last,[original,original]);
  assert.throws(()=>allPanel(targets,files),/found 2/);
  files.delete(last);
  assert.throws(()=>allPanel(targets,files),/found 0/);
  assert.throws(()=>allPanel(targets.slice(0,-1),files),/1208/);
});
